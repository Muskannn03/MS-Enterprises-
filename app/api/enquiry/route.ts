const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_PER_IP = 5;
const RATE_LIMIT_MAX_GLOBAL = 40;
const MAX_TRACKED_IPS = 2000;
const FETCH_TIMEOUT_MS = 8000;

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const IP_RE = /^[0-9a-fA-F:.]{2,64}$/;

const FIELD_LIMITS = {
  name: 100,
  phone: 30,
  email: 154,
  product: 120,
  quantity: 200,
  message: 2000,
  website: 200,
} as const;

type FieldName = keyof typeof FIELD_LIMITS;

const rateBuckets = new Map<string, number[]>();
let globalTimestamps: number[] = [];

const reply = (
  message: string,
  status = 200,
  extraHeaders?: Record<string, string>
) =>
  Response.json(
    { message },
    {
      status,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        ...extraHeaders,
      },
    }
  );

function sanitizeIp(raw: string | null): string | null {
  if (!raw) return null;
  const candidate = raw.trim().slice(0, 64);
  return IP_RE.test(candidate) ? candidate : null;
}

function getClientIp(req: Request): string {
  // Prefer platform-set single-IP headers before comma-separated X-Forwarded-For
  const vercelIp = sanitizeIp(req.headers.get("x-vercel-forwarded-for")?.split(",")[0] ?? null);
  if (vercelIp) return vercelIp;
  const cfIp = sanitizeIp(req.headers.get("cf-connecting-ip"));
  if (cfIp) return cfIp;
  const realIp = sanitizeIp(req.headers.get("x-real-ip"));
  if (realIp) return realIp;
  const forwarded = sanitizeIp(req.headers.get("x-forwarded-for")?.split(",")[0] ?? null);
  if (forwarded) return forwarded;
  return "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  // Global burst limit prevents spoofed-IP rotation from draining email quota
  globalTimestamps = globalTimestamps.filter((t) => t > cutoff);
  if (globalTimestamps.length >= RATE_LIMIT_MAX_GLOBAL) {
    const oldest = globalTimestamps[0] ?? now;
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)),
    };
  }

  // Prune expired buckets when map grows large to keep memory bounded
  if (rateBuckets.size >= MAX_TRACKED_IPS) {
    for (const [key, stamps] of rateBuckets) {
      const recent = stamps.filter((t) => t > cutoff);
      if (recent.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, recent);
    }
  }

  const existing = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (existing.length >= RATE_LIMIT_MAX_PER_IP) {
    const oldest = existing[0] ?? now;
    rateBuckets.set(ip, existing);
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)),
    };
  }

  existing.push(now);
  globalTimestamps.push(now);
  rateBuckets.set(ip, existing);
  return { allowed: true, retryAfterSec: 0 };
}

function isAllowedOrigin(req: Request): boolean {
  // Block cross-site browser requests explicitly marked by Fetch Metadata
  const fetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;

  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients / same-origin requests without Origin

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }
  if (parsedOrigin.protocol !== "https:" && parsedOrigin.protocol !== "http:") {
    return false;
  }

  // Match explicitly configured site origin if provided
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSite) {
    try {
      if (parsedOrigin.origin === new URL(configuredSite).origin) return true;
    } catch {
      // Ignore malformed env URL and fall through to Host comparison
    }
  }

  // Compare against request Host (avoid trusting arbitrary spoofed X-Forwarded-Host)
  const host = req.headers.get("host")?.trim();
  if (!host) return false;
  return parsedOrigin.host === host;
}

function isJsonContentType(header: string | null): boolean {
  if (!header) return false;
  const mediaType = header.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json";
}

async function readJsonWithLimit(
  req: Request
): Promise<Record<string, unknown> | null | "too_large"> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return "too_large";
    }
  }

  if (!req.body) return null;
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => undefined);
      return "too_large";
    }
    chunks.push(value);
  }

  if (total === 0) return null;

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let rawText: string;
  try {
    rawText = new TextDecoder("utf-8", { fatal: true }).decode(combined);
  } catch {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getOwnString(obj: Record<string, unknown>, key: FieldName): string {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) return "";
  const val = obj[key];
  return typeof val === "string" ? val : "";
}

function cleanSingleLine(value: string, maxLen: number): string {
  return value.replace(/[\x00-\x1F\x7F]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function cleanMultiLine(value: string, maxLen: number): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\x00-\x09\x0B-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  if (!email || email.length > FIELD_LIMITS.email) return false;
  if (email.includes("..") || /[\s,;<>"]/.test(email)) return false;
  return EMAIL_RE.test(email);
}

function isValidPhone(phone: string): boolean {
  if (!phone || !/^[+]?[\d\s()-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 20;
}

export async function POST(req: Request) {
  if (!isAllowedOrigin(req)) {
    return reply("Forbidden origin.", 403);
  }

  if (!isJsonContentType(req.headers.get("content-type"))) {
    return reply("Content-Type must be application/json.", 415);
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return reply("Too many enquiries. Please try again later.", 429, {
      "Retry-After": String(limit.retryAfterSec),
    });
  }

  const body = await readJsonWithLimit(req);
  if (body === "too_large") {
    return reply("Request payload is too large.", 413);
  }
  if (!body) {
    return reply("Invalid request.", 400);
  }

  const field = (k: FieldName) => {
    const raw = getOwnString(body, k);
    return k === "message"
      ? cleanMultiLine(raw, FIELD_LIMITS[k])
      : cleanSingleLine(raw, FIELD_LIMITS[k]);
  };

  // Silent honeypot success for bots
  if (field("website")) {
    return reply("Enquiry sent.");
  }

  const name = field("name");
  const phone = field("phone");
  const email = field("email");
  const product = field("product");
  const quantity = field("quantity");
  const message = field("message");

  if (!name || !isValidPhone(phone) || !isValidEmail(email)) {
    return reply("Enter your name, a valid phone number and a valid email.", 400);
  }

  const { RESEND_API_KEY: key, ENQUIRY_TO: toRaw, ENQUIRY_FROM: fromRaw } = process.env;
  const to = toRaw?.trim() ?? "";
  const from = fromRaw?.trim() ?? "";
  if (!key?.trim() || !to || !from) {
    return reply("Online enquiries are not set up yet. Please try again later.", 503);
  }

  const emailText = [
    `name: ${name}`,
    `phone: ${phone}`,
    `email: ${email}`,
    `product: ${product}`,
    `quantity: ${quantity}`,
    `message: ${message}`,
  ].join("\n");

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${key.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      reply_to: email,
      subject: `Blinds enquiry from ${name}`,
      text: emailText,
    }),
  }).catch(() => null);

  return r?.ok
    ? reply("Enquiry sent. We will contact you.")
    : reply("Your enquiry was not sent. Please try again.", 502);
}
