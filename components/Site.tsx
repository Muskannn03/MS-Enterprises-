"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, MotionConfig, useInView } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Clock,
  Eye,
  Handshake,
  Layers,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { products, type Product } from "@/data/products";
import Visual, { textures } from "./Visual";

const nav = ["About", "Products", "Applications", "Gallery", "Reviews", "Contact"];
const galleryNames = [
  "Clear PVC Monsoon Blinds",
  "Heavy-Duty Monsoon Balcony Blinds",
  "Translucent Roller Blinds",
  "Roller Zebra Blinds",
  "Ladder-Tape Wooden Blinds",
  "PVC Vertical Blinds",
  "Bamboo Roller Blinds",
  "Classic Roman Blinds",
  "Custom Printed Roller Blinds",
];
const gallery = galleryNames
  .map((name) => {
    const item = products.find((p) => p.name === name);
    if (!item) return undefined;
    if (name === "Clear PVC Monsoon Blinds") {
      return { ...item, image: "/images/monsoon-blinds-clear.jpg" };
    }
    if (name === "Heavy-Duty Monsoon Balcony Blinds") {
      return { ...item, image: "/images/monsoon-blinds-heavy-v2.jpg" };
    }
    return item;
  })
  .filter((p): p is Product => Boolean(p));
const waRaw = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP || "919920142480").replace(/\D/g, "");
const wa = waRaw.length >= 7 && waRaw.length <= 15 ? waRaw : "";
const categories = ["All", "Monsoon", "Bamboo", "Curtain Tracks", "Honeycomb", "Insect Screen", "Motorised", "Outdoor", "Panel Track", "Pleated", "Printed Roller", "PVC", "Roller", "Roller Motorised", "Roman", "Roman Motorised", "Sheer", "Skylight", "Venetian", "Vertical", "Wooden", "Wooden Manual", "Wooden Motorised", "Zebra"] as const;
const videoCategories = new Set(["Roller", "Roller Motorised", "Printed Roller", "Zebra", "Wooden", "Wooden Manual", "Wooden Motorised", "Venetian", "Bamboo", "PVC", "Vertical", "Motorised", "Roman", "Roman Motorised", "Pleated", "Panel Track", "Outdoor", "Curtain Tracks", "Skylight", "Insect Screen", "Sheer", "Monsoon", "Honeycomb"]);

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Stat({ n, suffix = "", label }: { n: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const t0 = performance.now();
    let id = 0;
    const tick = (t: number) => {
      const p = Math.min((t - t0) / 800, 1);
      setVal(Math.round(n * p));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [inView, n]);

  return (
    <div ref={ref} className="border-t border-taupe/40 pt-4">
      <p className="font-display text-4xl md:text-5xl text-brown">
        {val}
        {suffix}
      </p>
      <p className="text-sm text-ink/75 mt-1">{label}</p>
    </div>
  );
}

function LazyVideo({
  src,
  poster,
  alt,
  className = "aspect-[4/3]",
  eager = false,
}: {
  src: string;
  poster?: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activated, setActivated] = useState(eager);

  useEffect(() => {
    if (eager) {
      videoRef.current?.play().catch(() => undefined);
    }
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setActivated(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setActivated(true);
          videoRef.current?.play().catch(() => undefined);
        } else {
          videoRef.current?.pause();
        }
      },
      { rootMargin: "250px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [eager]);

  return (
    <div ref={wrapRef} className={`relative ${className} overflow-hidden bg-sand/30`}>
      {activated ? (
        <video
          ref={videoRef}
          src={src}
          {...(poster ? { poster } : {})}
          preload={eager ? "auto" : "metadata"}
          autoPlay
          loop
          muted
          playsInline
          aria-label={alt}
          className="w-full h-full object-cover"
        />
      ) : poster ? (
        <img
          src={poster}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
      ) : null}
    </div>
  );
}

export default function Site() {
  const heroBlindRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let pausedAt = 0;
    const t0 = performance.now();
    let hiddenOffset = 0;

    const tick = (t: number) => {
      const el = heroBlindRef.current;
      if (el) {
        const elapsed = (t - t0 - hiddenOffset) / 1000;
        const pct = 50 + 50 * Math.sin(elapsed * 1.1);
        el.style.height = `${pct}%`;
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        pausedAt = performance.now();
        cancelAnimationFrame(raf);
      } else {
        if (pausedAt) {
          hiddenOffset += performance.now() - pausedAt;
          pausedAt = 0;
        }
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  const [filter, setFilter] = useState<string>("All");
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<Product | null>(null);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [fbStars, setFbStars] = useState(5);
  const [fbSent, setFbSent] = useState(false);
  const [fbError, setFbError] = useState("");
  const [userOrigin, setUserOrigin] = useState<string>("");
  const [locBusy, setLocBusy] = useState(false);
  const [locMsg, setLocMsg] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  const storeLat = 19.1993333;
  const storeLng = 72.8665278;
  const storeMapsUrl =
    "https://www.google.com/maps/place/19%C2%B011'57.6%22N+72%C2%B051'59.5%22E/@19.1993333,72.8665278,17z/data=!3m1!4b1!4m4!3m3!8m2!3d19.1993333!4d72.8665278";
  const directionsUrl = userOrigin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(userOrigin)}&destination=${storeLat},${storeLng}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&destination=${storeLat},${storeLng}&travelmode=driving`;
  const mapEmbedUrl = userOrigin
    ? `https://maps.google.com/maps?saddr=${encodeURIComponent(userOrigin)}&daddr=${storeLat},${storeLng}&output=embed`
    : `https://maps.google.com/maps?q=${storeLat},${storeLng}&z=16&output=embed`;

  const useMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocMsg("Location is not supported by your browser. Click Get Directions to open Google Maps.");
      return;
    }
    setLocBusy(true);
    setLocMsg("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
        setUserOrigin(coords);
        setLocMsg("Showing directions from your current location.");
        setLocBusy(false);
      },
      () => {
        setLocMsg("Location permission was denied. Click Get Directions to enter your start point in Google Maps.");
        setLocBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    const d = dialog.current;
    if (view && d && !d.open) d.showModal();
    if (!view && d?.open) d.close();
  }, [view]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const enquire = (name: string) => {
    setPick(name);
    setView(null);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const payload = Object.fromEntries(new FormData(f));
    const name = String(payload.name ?? "").trim();
    const phone = String(payload.phone ?? "").trim();
    const email = String(payload.email ?? "").trim();
    const phoneDigits = phone.replace(/\D/g, "");
    if (!name || !/^[+]?[\d\s()-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 20 || !email) {
      setStatus("Enter your name, a valid phone number and a valid email.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const r = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => null);
      setStatus(
        r.ok
          ? "Thank you — your enquiry has been sent. We will respond shortly."
          : data?.message || "Please check your details and try again."
      );
      if (r.ok) {
        f.reset();
        setPick("");
      }
    } catch {
      setStatus("Could not send right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const filteredProducts = useMemo(
    () => products.filter((p) => filter === "All" || p.category === filter),
    [filter]
  );
  const groupedCategories = useMemo(
    () =>
      categories
        .filter((c) => c !== "All" && (filter === "All" || filter === c))
        .map((c) => {
          const raw = products.filter((p) => p.category === c);
          const items = [...raw].sort((a, b) => a.name.localeCompare(b.name));
          return { category: c, lead: raw[0], items };
        })
        .filter((g) => g.lead),
    [filter]
  );

  return (
    <MotionConfig reducedMotion="user">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-b border-taupe/25">
        <nav className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 py-2.5 flex items-center justify-between gap-4">
          <a href="#home" className="flex items-center gap-3 leading-none">
            <img
              src="/images/logo.png"
              alt="M S Enterprises Logo"
              width={502}
              height={349}
              fetchPriority="high"
              decoding="async"
              className="h-11 w-auto object-contain"
            />
            <span className="flex flex-col">
              <span className="font-display text-2xl font-semibold tracking-tight text-ink">
                M S Enterprises
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-brown/80 mt-0.5">
                Est. 2003 • Mumbai
              </span>
            </span>
          </a>

          <ul
            className={`${
              open ? "flex" : "hidden"
            } md:flex flex-col md:flex-row md:items-center gap-6 absolute md:static top-full inset-x-0 bg-ivory md:bg-transparent p-6 md:p-0 border-b md:border-none border-taupe/25 shadow-lg md:shadow-none`}
          >
            {nav.map((n) => (
              <li key={n}>
                <a
                  href={`#${n.toLowerCase()}`}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-ink/80 hover:text-brown transition-colors"
                >
                  {n}
                </a>
              </li>
            ))}
            <li className="md:hidden pt-2">
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="btn w-full"
              >
                Get a Quote
              </a>
            </li>
          </ul>

          <div className="flex items-center gap-3">
            <a href="#contact" className="hidden md:inline-flex btn !py-2.5 !px-5">
              Get a Quote
            </a>
            <button
              aria-label="Toggle menu"
              aria-expanded={open}
              className="md:hidden p-2 text-ink hover:text-brown"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section id="home" className="wrap grid md:grid-cols-2 gap-10 lg:gap-14 items-center min-h-[calc(100vh-4.5rem)] !py-8 md:!py-12">
          <Reveal>
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-sand/80 text-brown text-xs font-medium uppercase tracking-widest mb-6">
              <MapPin size={13} /> Mumbai&apos;s Trusted Blind Specialists
            </span>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.96] tracking-tight text-ink">
              Transform Your Windows.{" "}
              <span className="italic text-brown">Redefine Your Space.</span>
            </h1>
            <p className="my-7 text-base sm:text-lg text-ink/80 max-w-md leading-relaxed">
              Premium window blinds &amp; shading solutions crafted for homes, offices,
              commercial buildings, and industrial spaces.
            </p>
            <div className="flex flex-wrap gap-3">
              <a className="btn" href="#products">
                Explore Products <ArrowRight size={16} />
              </a>
              <a className="btn-outline" href="#contact">
                Request a Quote
              </a>
            </div>
          </Reveal>

          {/* Interactive Window Simulator */}
          <div className="bg-white p-4 sm:p-5 shadow-xl border border-taupe/20">
            <div className="relative h-[24rem] sm:h-[27rem] border-[8px] border-ivory overflow-hidden bg-gradient-to-b from-[#9ec4d6] via-[#d7e5e4] to-[#f2e7cf]">
              <svg
                viewBox="0 0 400 320"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full"
              >
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9bc2d4" />
                    <stop offset="60%" stopColor="#dce7e2" />
                    <stop offset="100%" stopColor="#f3e7cf" />
                  </linearGradient>
                </defs>
                <rect width="400" height="320" fill="url(#skyGrad)" />
                <circle cx="305" cy="72" r="28" fill="#fff6d6" opacity="0.9" />
                <ellipse cx="110" cy="78" rx="46" ry="14" fill="#ffffff" opacity="0.65" />
                <ellipse cx="140" cy="74" rx="30" ry="11" fill="#ffffff" opacity="0.7" />
                <ellipse cx="255" cy="105" rx="38" ry="11" fill="#ffffff" opacity="0.5" />
                <path d="M0 225 Q95 175 190 215 T400 205 L400 320 L0 320 Z" fill="#9fb0a1" opacity="0.65" />
                <path d="M0 250 Q120 210 240 245 T400 235 L400 320 L0 320 Z" fill="#7c917e" opacity="0.8" />
                <path d="M0 278 Q150 252 290 275 T400 268 L400 320 L0 320 Z" fill="#5e715f" />
              </svg>
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-white/90 shadow-sm" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-white/90 shadow-sm" />
              <div
                ref={heroBlindRef}
                className="absolute top-0 inset-x-0 border-b-[10px] border-brown shadow-md will-change-[height]"
                style={{ height: "46%", background: textures.Zebra }}
              />
            </div>
            <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-wider text-ink/70">
              <span>Zebra Blinds • Light &amp; Privacy Control</span>
              <span className="font-medium text-brown">Custom-Fitted in Mumbai</span>
            </div>
          </div>
        </section>

        {/* About & Proprietor */}
        <section id="about" className="bg-sand/60 border-y border-taupe/25">
          <div className="wrap grid md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-5 flex flex-col items-center md:items-start">
              <div className="bg-white p-3 shadow-lg border border-taupe/20 w-full max-w-sm">
                <img
                  src="/images/owner.jpg"
                  alt="Ambujkishor Mahendra Prasad Mandal — Proprietor, M S Enterprises"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[3/4] object-cover object-top"
                />
                <div className="pt-3 pb-1 px-1">
                  <p className="font-display text-xl text-ink">
                    Ambujkishor Mahendra Prasad Mandal
                  </p>
                  <p className="text-xs uppercase tracking-widest text-brown mt-0.5">
                    Proprietor • M S Enterprises
                  </p>
                </div>
              </div>
            </div>

            <Reveal className="md:col-span-7">
              <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
                About Our Company
              </span>
              <h2 className="mt-2">Crafted for light, privacy &amp; durability.</h2>
              <p className="mb-4 text-ink/85 leading-relaxed">
                Established in 2003, M S Enterprises is a Mumbai proprietorship that
                manufactures, supplies, and retails window blinds and shading solutions
                for homes, offices, commercial spaces, and industrial environments.
              </p>
              <p className="text-ink/85 leading-relaxed">
                Our focus is product quality, customer satisfaction, and transparent
                business practices—offering a wide range that balances function,
                durability, and architectural appearance.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-10">
                <div className="border-t border-taupe/40 pt-4">
                  <p className="font-display text-4xl md:text-5xl text-brown">2003</p>
                  <p className="text-sm text-ink/75 mt-1">Established</p>
                </div>
                <Stat n={23} suffix="+" label="Years of experience" />
                <Stat n={120} suffix="+" label="Product categories" />
                <Stat n={85} suffix="%" label="Response rate" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Products */}
        <section id="products" className="wrap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
                Product Catalogue
              </span>
              <h2 className="mt-2 mb-0">Our blinds &amp; shades</h2>
            </div>
            <p className="text-sm text-ink/70 max-w-sm">
              Showing {filteredProducts.length} of {products.length} bespoke window
              shading solutions.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-12">
            {categories.map((c) => {
              const active = filter === c;
              return (
                <button
                  key={c}
                  aria-pressed={active}
                  onClick={() => setFilter(c)}
                  className={`px-4 py-2 text-sm font-medium transition-colors border ${
                    active
                      ? "bg-brown text-ivory border-brown"
                      : "bg-white/60 text-ink/80 border-taupe/35 hover:border-brown"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedCategories.map(({ category, lead, items }) => {
              const isSpeciality = category === "Monsoon";
              return (
              <motion.article
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={category}
                className={`group bg-white p-4 transition-shadow ${
                  isSpeciality
                    ? "sm:col-span-2 lg:col-span-3 grid md:grid-cols-12 md:gap-8 md:p-6 md:items-center border border-brown/35 shadow-md hover:shadow-lg"
                    : "flex flex-col border border-taupe/25 shadow-sm hover:shadow-md"
                }`}
              >
                <div className={isSpeciality ? "md:col-span-7" : ""}>
                  <div className="relative">
                    {videoCategories.has(category) ? (
                      <LazyVideo
                        src={`/videos/${category.toLowerCase().replace(/\s+/g, "-")}-blinds.mp4`}
                        poster={isSpeciality ? undefined : lead.image || `/images/${category.toLowerCase().replace(/\s+/g, "-")}-blinds.jpg`}
                        alt={`${category} Blinds`}
                        eager={isSpeciality}
                      />
                    ) : (
                      <Visual p={lead} className="aspect-[4/3]" />
                    )}
                    <span className="absolute top-3 left-3 bg-ivory/95 px-2.5 py-1 text-[11px] uppercase tracking-wider font-medium text-brown">
                      {isSpeciality ? "Monsoon • Our Speciality" : category}
                    </span>
                  </div>
                </div>
                <div className={isSpeciality ? "md:col-span-5 flex flex-col justify-between h-full" : "flex flex-col flex-1"}>
                  <div>
                    {isSpeciality && (
                      <span className="inline-block mt-4 md:mt-0 text-[11px] uppercase tracking-[0.2em] text-brown font-medium">
                        Signature Speciality
                      </span>
                    )}
                    <h3 className={`font-display text-ink ${isSpeciality ? "text-3xl md:text-4xl mt-1.5" : "text-2xl mt-4"}`}>
                      {category} Blinds
                    </h3>
                    <p className={`my-2 text-ink/75 leading-relaxed ${isSpeciality ? "text-base mt-3" : "text-sm"}`}>
                      {lead.text}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3 mb-4">
                      {items.map((item) => (
                        <span
                          key={item.name}
                          className="text-xs px-2.5 py-1 bg-ivory border border-taupe/30 text-ink/80 text-left select-none"
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-4 items-center pt-4 mt-auto border-t border-taupe/20">
                    <button
                      className="text-sm font-medium text-brown hover:underline underline-offset-4"
                      onClick={() => setView(lead)}
                    >
                      View Details
                    </button>
                    <button
                      className="btn !py-2 !px-4 ml-auto text-xs"
                      onClick={() => enquire(`${category} Blinds`)}
                    >
                      Enquire Now
                    </button>
                  </div>
                </div>
              </motion.article>
              );
            })}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-brown text-ivory">
          <div className="wrap">
            <span className="text-xs uppercase tracking-[0.2em] text-sand/80 font-medium">
              The M S Enterprises Standard
            </span>
            <h2 className="mt-2 text-ivory">Why choose us</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
              {(
                [
                  [Layers, "Wide product range", "Roller, zebra, wooden, Venetian, bamboo, PVC & vertical blinds."],
                  [BadgeCheck, "Quality-focused products", "Durable mechanisms and fabrics selected for Indian conditions."],
                  [Building2, "Residential & commercial", "Tailored shading for apartments, offices, and industrial spaces."],
                  [Handshake, "Customer-oriented service", "Guided selection, measurement, and responsive support."],
                  [Eye, "Transparent practices", "Clear specifications, honest pricing, and registered GSTIN."],
                  [Clock, "Industry experience", "Serving Mumbai clients reliably since 2003."],
                ] as const
              ).map(([Icon, title, desc]) => (
                <li
                  key={title}
                  className="border border-taupe/30 bg-ink/15 p-6 flex flex-col gap-3"
                >
                  <Icon className="text-sand" size={22} aria-hidden />
                  <h3 className="font-display text-2xl text-ivory">{title}</h3>
                  <p className="text-sm text-ivory/75 leading-relaxed">{desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Applications */}
        <section id="applications" className="wrap">
          <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
            Applications
          </span>
          <h2 className="mt-2">Where our blinds work</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-10">
            {(
              [
                ["Living Rooms", "Zebra", "/images/app-living-rooms.jpg", ""],
                ["Bedrooms", "Roller", "/images/app-bedrooms.jpg", ""],
                ["Offices", "Vertical", "/images/app-offices.jpg", ""],
                ["Commercial Buildings", "Venetian", "/images/app-commercial.jpg", ""],
                ["Restaurants", "Wooden", "/images/app-restaurants.jpg", ""],
                ["Balconies & Verandas", "Bamboo", "/images/app-balconies.jpg", ""],
                ["Industrial Spaces", "PVC", "/images/app-industrial.jpg", ""],
              ] as const
            ).map(([name, cat, img, note], i) => (
              <Reveal key={name} className={i === 0 ? "col-span-2" : ""}>
                {img ? (
                  <div className="group relative h-48 sm:h-56 flex items-end overflow-hidden border border-taupe/25">
                    <img
                      src={img}
                      alt={`${name} — ${cat} blinds`}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="relative z-10 w-full bg-gradient-to-t from-ink/70 to-transparent p-4">
                      <p className="inline-block bg-ivory px-3.5 py-1.5 font-display text-xl text-ink shadow-sm">
                        {name}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className="group relative h-48 sm:h-56 flex items-end overflow-hidden border border-taupe/30"
                    style={{ background: textures[cat] }}
                  >
                    <div className="w-full bg-gradient-to-t from-ink/70 to-transparent p-4">
                      <p className="inline-block bg-ivory px-3.5 py-1.5 font-display text-xl text-ink shadow-sm">
                        {name}
                      </p>
                      <p className="text-xs text-ivory/90 mt-1.5 drop-shadow-sm">{note}</p>
                    </div>
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </section>

        {/* Gallery */}
        <section id="gallery" className="wrap !pt-0">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
                Visual Showcase
              </span>
              <h2 className="mt-2 mb-0">Gallery</h2>
            </div>
            <p className="text-sm text-ink/70 hidden sm:block">
              Click any swatch to inspect details
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {gallery.map((p) => {
              const isHeavyMonsoon = p.name === "Heavy-Duty Monsoon Balcony Blinds";
              return (
                <button
                  key={p.name}
                  className="group relative text-left border border-taupe/25 overflow-hidden bg-white p-2 shadow-sm hover:shadow-md transition-shadow"
                  aria-label={`Enlarge ${p.name}`}
                  onClick={() => setView(p)}
                >
                  <div className="relative">
                    <Visual p={p} className="aspect-square" />
                    {isHeavyMonsoon && (
                      <span className="absolute top-2.5 left-2.5 bg-ivory/95 px-2.5 py-1 text-[10px] uppercase tracking-wider font-medium text-brown shadow-sm">
                        Our Speciality
                      </span>
                    )}
                  </div>
                  <p className="mt-2 px-1 text-xs font-medium text-ink/80 truncate">
                    {p.name}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Reviews & Feedback */}
        <section id="reviews" className="bg-sand/60 border-y border-taupe/25">
          <div className="wrap max-w-5xl !py-12 md:!py-14 grid md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 text-center md:text-left">
              <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
                Trust &amp; Feedback
              </span>
              <h2 className="mt-1 !mb-2 !text-3xl md:!text-4xl">Customer rating</h2>
              <div className="inline-flex items-center gap-1.5 text-brown my-1">
                {[...Array(4)].map((_, i) => (
                  <Star key={i} size={18} fill="currentColor" />
                ))}
                <Star size={18} className="text-taupe" />
              </div>
              <p className="font-display text-4xl md:text-5xl text-ink mt-1">4.0 / 5</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const name = String(fd.get("fbName") ?? "").trim();
                const message = String(fd.get("fbMessage") ?? "").trim();
                if (!name || !message) {
                  setFbSent(false);
                  setFbError("Please enter your name and feedback message.");
                  return;
                }
                setFbError("");
                setFbSent(true);
                e.currentTarget.reset();
              }}
              className="md:col-span-7 bg-white border border-taupe/30 p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-2xl text-ink">Share your feedback</p>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={n === fbStars}
                      aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      onClick={() => {
                        setFbStars(n);
                        setFbSent(false);
                        setFbError("");
                      }}
                      className="p-0.5 text-brown hover:scale-110 transition-transform"
                    >
                      <Star
                        size={18}
                        fill={n <= fbStars ? "currentColor" : "none"}
                        className={n <= fbStars ? "text-brown" : "text-taupe"}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  name="fbName"
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Your name *"
                  className="field text-sm"
                  onChange={() => setFbSent(false)}
                />
                <input
                  name="fbCity"
                  type="text"
                  maxLength={80}
                  placeholder="Area / City (optional)"
                  className="field text-sm"
                />
              </div>
              <textarea
                name="fbMessage"
                rows={2}
                required
                maxLength={500}
                placeholder="Tell us about your blinds or installation experience *"
                className="field text-sm"
                onChange={() => setFbSent(false)}
              />
              <div className="flex flex-wrap items-center gap-4">
                <button type="submit" className="btn !py-2 !px-5 text-xs">
                  Submit Feedback
                </button>
                {fbError && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {fbError}
                  </p>
                )}
                {fbSent && (
                  <p role="status" className="text-xs text-brown font-medium">
                    Thank you for your {fbStars}-star feedback! Reviews are moderated before being published.
                  </p>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="wrap grid md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-5">
            <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
              Get In Touch
            </span>
            <h2 className="mt-2">Request a quote</h2>
            <p className="text-ink/80 leading-relaxed mb-8">
              Share your window dimensions, blind preference, or project requirements
              and our team will get back to you promptly.
            </p>

            <div className="space-y-4 text-sm border-t border-taupe/35 pt-6">
              <div>
                <p className="font-medium text-ink">M S Enterprises</p>
                <p className="text-ink/75 leading-relaxed">
                  Room No. D/560/20-24, Society Chawl, Hanuman Nagar,
                  <br />
                  Akurli Road, Kandivali East, Mumbai, Maharashtra (Code: 27)
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-brown">Proprietor</p>
                <p className="text-ink">Ambujkishor Mahendra Prasad Mandal</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-brown">Mobile</p>
                  <a href="tel:+919920142480" className="text-ink hover:text-brown transition-colors">
                    +91 9920142480
                  </a>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-brown">Email</p>
                  <a
                    href="mailto:msenterprises85@gmail.com"
                    className="text-ink hover:text-brown transition-colors break-all"
                  >
                    msenterprises85@gmail.com
                  </a>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-sand/70 text-xs font-medium text-brown">
                <ShieldCheck size={15} /> GSTIN/UIN: 27BJZPM8079C1ZF
              </div>
            </div>

            {wa ? (
              <a
                className="btn mt-8"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/${wa}?text=${encodeURIComponent(
                  `Hello M S Enterprises, I would like a quote${pick ? ` for ${pick}` : ""}.`
                )}`}
              >
                <MessageCircle size={17} /> Enquire on WhatsApp
              </a>
            ) : (
              <button className="btn mt-8" disabled>
                <MessageCircle size={17} /> WhatsApp number coming soon
              </button>
            )}
          </div>

          <form
            onSubmit={submit}
            className="md:col-span-7 bg-white border border-taupe/30 p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="grid sm:grid-cols-2 gap-5">
              <label className="block text-xs uppercase tracking-wider text-ink/75">
                Full Name *
                <input
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Your name"
                  className="field mt-1 text-sm"
                />
              </label>
              <label className="block text-xs uppercase tracking-wider text-ink/75">
                Phone Number *
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel"
                  maxLength={30}
                  placeholder="+91 98XXX XXXXX"
                  className="field mt-1 text-sm"
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <label className="block text-xs uppercase tracking-wider text-ink/75">
                Email Address *
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={154}
                  placeholder="you@example.com"
                  className="field mt-1 text-sm"
                />
              </label>
              <label className="block text-xs uppercase tracking-wider text-ink/75">
                Product Interested In
                <select
                  name="product"
                  value={pick}
                  onChange={(e) => setPick(e.target.value)}
                  className="field mt-1 text-sm bg-white"
                >
                  <option value="">Not sure yet</option>
                  <optgroup label="Categories">
                    {categories
                      .filter((c) => c !== "All")
                      .map((c) => {
                        const label = `${c} Blinds`;
                        return (
                          <option key={label} value={label}>
                            {label}
                          </option>
                        );
                      })}
                  </optgroup>
                  <optgroup label="Specific Styles">
                    {products.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            </div>

            <label className="block text-xs uppercase tracking-wider text-ink/75">
              Quantity / Requirements
              <input
                name="quantity"
                maxLength={200}
                placeholder="e.g., 4 windows, approx. 5ft x 4ft"
                className="field mt-1 text-sm"
              />
            </label>

            <label className="block text-xs uppercase tracking-wider text-ink/75">
              Message
              <textarea
                name="message"
                rows={3}
                maxLength={2000}
                placeholder="Tell us about your space or preferred blind style..."
                className="field mt-1 text-sm"
              />
            </label>

            <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button className="btn" disabled={busy}>
                {busy ? "Sending…" : "Send Enquiry"}
              </button>
              {status && (
                <p role="status" className="text-sm text-brown font-medium">
                  {status}
                </p>
              )}
            </div>
          </form>

          <div className="md:col-span-12 bg-white border border-taupe/30 p-4 sm:p-6 shadow-sm mt-2">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] text-brown font-medium">
                  Visit Our Location
                </span>
                <h3 className="font-display text-2xl sm:text-3xl text-ink mt-1">
                  Find us in Kandivali East
                </h3>
                <p className="text-xs text-ink/65 mt-1">
                  19°11&apos;57.6&quot;N 72°51&apos;59.5&quot;E • Akurli Road, Kandivali East, Mumbai
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={useMyLocation}
                  disabled={locBusy}
                  className="btn-outline !py-2.5 !px-4 text-xs"
                >
                  <MapPin size={15} /> {locBusy ? "Locating…" : "Use My Location"}
                </button>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn !py-2.5 !px-4 text-xs"
                >
                  <Navigation size={15} /> Get Directions
                </a>
                <a
                  href={storeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-brown hover:underline underline-offset-4 px-2"
                >
                  Open in Maps
                </a>
              </div>
            </div>
            {locMsg && (
              <p role="status" className="text-xs text-brown font-medium mb-3">
                {locMsg}
              </p>
            )}
            <div className="w-full h-72 sm:h-96 overflow-hidden border border-taupe/25 bg-sand/30">
              <iframe
                key={mapEmbedUrl}
                title="M S Enterprises Location Map — Kandivali East, Mumbai"
                src={mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-ink text-ivory border-t border-taupe/20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ivory/75">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="M S Enterprises Logo"
              width={502}
              height={349}
              loading="lazy"
              decoding="async"
              className="h-9 w-auto object-contain bg-ivory rounded-md px-1.5 py-1"
            />
            <div>
              <span className="font-display text-xl text-ivory">M S Enterprises</span>
              <span className="mx-2 text-taupe">•</span>
              <span>Kandivali East, Mumbai, Maharashtra</span>
            </div>
          </div>
          <p className="text-xs text-ivory/65">Designed by Aamakya Technologies</p>
        </div>
      </footer>

      {/* Product Lightbox Modal */}
      <dialog
        ref={dialog}
        onClose={() => setView(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setView(null);
        }}
        className="w-[min(92vw,38rem)] bg-ivory p-6 border border-taupe/40 shadow-2xl backdrop:bg-ink/75 backdrop:backdrop-blur-sm"
      >
        {view && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-1 bg-sand text-brown text-xs uppercase tracking-wider font-medium">
                {view.category}
              </span>
              <button
                autoFocus
                aria-label="Close"
                className="p-1.5 text-ink/70 hover:text-ink"
                onClick={() => setView(null)}
              >
                <X size={20} />
              </button>
            </div>
            <Visual p={view} className="aspect-[4/3]" />
            <h3 className="font-display text-3xl mt-5 text-ink">{view.name}</h3>
            <p className="my-3 text-ink/80 leading-relaxed">{view.text}</p>
            <div className="pt-3 flex gap-3">
              <button className="btn" onClick={() => enquire(view.name)}>
                Enquire Now <ArrowRight size={16} />
              </button>
              <button className="btn-outline" onClick={() => setView(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </MotionConfig>
  );
}
