const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MAX_TRACKED_IPS = 2000;
const FETCH_TIMEOUT_MS = 8000;

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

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
        "Cache-Control": "no-store",
        ...extraHeaders,
      },
    }
  );

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  // Prune expired buckets when map grows large to keep memory bounded
  if (rateBuckets.size >= MAX_TRACKED_IPS) {
    for (const [key, stamps] of rateBuckets) {
      const recent = stamps.filter((t) => t > cutoff);
      if (recent.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, recent);
    }
  }

  const existing = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (existing.length >= RATE_LIMIT_MAX) {
    const oldest = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateBuckets.set(ip, existing);
    return { allowed: false, retryAfterSec };
  }

  existing.push(now);
  rateBuckets.set(ip, existing);
  return { allowed: true, retryAfterSec: 0 };
}

function isAllowedOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients / same-origin requests without Origin
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host && (parsed.protocol === "https:" || parsed.protocol === "http:");
  } catch {
    return false;
  }
}

async function readJsonWithLimit(req: Request): Promise<Record<string, unknown> | null | "too_large"> {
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

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const rawText = new TextDecoder("utf-8", { fatal: false }).decode(combined);
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function cleanSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\x00-\x1F\x7F]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function cleanMultiLine(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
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

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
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

  const field = (k: FieldName) =>
    k === "message"
      ? cleanMultiLine(body[k], FIELD_LIMITS[k])
      : cleanSingleLine(body[k], FIELD_LIMITS[k]);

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

  const { RESEND_API_KEY: key, ENQUIRY_TO: to, ENQUIRY_FROM: from } = process.env;
  if (!key || !to || !from) {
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
      Authorization: `Bearer ${key}`,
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
