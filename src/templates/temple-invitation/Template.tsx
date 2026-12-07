"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { MapPin, Phone, Check, X, Sparkles, Clock, Navigation } from "lucide-react";
import {
  TemplateData,
  getVenueMapUrls,
  getTemplateTimelineEvents,
} from "@/lib/templates";
import CreatedByVarnam from "@/components/CreatedByVarnam";
import TempleScratchDate from "./TempleScratchDate";

const DEFAULT_GALLERY_IMAGES = [
  "/images/temple-invitation/gallery-1.png",
  "/images/temple-invitation/gallery-2.png",
  "/images/temple-invitation/gallery-5.png",
  "/images/temple-invitation/gallery-4.png",
  "/images/temple-invitation/gallery-3.png",
  "/images/temple-invitation/gallery-6.png",
  "/images/temple-invitation/gallery-1.png",
  "/images/temple-invitation/gallery-5.png",
  "/images/temple-invitation/gallery-2.png",
];

const PROGRAM_VENUE_IMAGES = [
  "/images/temple-invitation/couple-bg.png",
  "/images/temple-invitation/program-bg.png",
  "/images/temple-invitation/date-bg.png",
  "/images/temple-invitation/invite-bg.png",
];

// Exact organic hanging photo positions from the Figma design (1440 x 1799 canvas)
const GALLERY_FRAME_POSITIONS = [
  "inset-[28.39%_84.72%_56.61%_0]",
  "inset-[41.78%_66.81%_43.22%_17.92%]",
  "inset-[24.28%_54.51%_60.72%_30.21%]",
  "inset-[31.67%_31.46%_53.33%_53.26%]",
  "inset-[59.83%_85.07%_25.17%_-0.35%]",
  "inset-[58.44%_31.11%_26.56%_53.61%]",
  "inset-[13.94%_18.19%_71.06%_66.53%]",
  "inset-[37.89%_0.21%_47.11%_84.51%]",
  "inset-[67.33%_0.42%_17.67%_84.31%]",
];

// Subtle GPU-accelerated ambient golden temple sparkles
const TempleSparklesOverlay = () => {
  const sparkles = [
    { id: 1, left: "9%", delay: "0s", duration: "13s", size: 6, anim: "anim-falling-petal-1" },
    { id: 2, left: "24%", delay: "3.1s", duration: "15s", size: 5, anim: "anim-falling-petal-2" },
    { id: 3, left: "44%", delay: "1.4s", duration: "12s", size: 7, anim: "anim-falling-petal-1" },
    { id: 4, left: "63%", delay: "4.2s", duration: "14s", size: 5, anim: "anim-falling-petal-2" },
    { id: 5, left: "79%", delay: "2.0s", duration: "16s", size: 6, anim: "anim-falling-petal-1" },
    { id: 6, left: "91%", delay: "5.0s", duration: "13.5s", size: 5, anim: "anim-falling-petal-2" },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
      {sparkles.map((s) => (
        <div
          key={s.id}
          style={{
            left: s.left,
            width: s.size,
            height: s.size,
            animationDuration: s.duration,
            animationDelay: s.delay,
          }}
          className={`absolute rounded-full bg-gradient-to-tr from-[#d4a325] via-[#fff5c8] to-[#f5d061] opacity-70 shadow-[0_0_10px_rgba(255,222,125,0.85)] ${s.anim}`}
        />
      ))}
    </div>
  );
};

function getHeroNameSizeStyle(name: string): string {
  const len = name.trim().length;
  if (len > 16) return "text-[clamp(22px,5.8cqw,84px)]";
  if (len > 11) return "text-[clamp(26px,7.5cqw,108px)]";
  if (len > 8) return "text-[clamp(32px,8.8cqw,126px)]";
  return "text-[clamp(36px,10.2cqw,148px)]";
}

function getCouplePairSizeStyle(combined: string): string {
  const len = combined.trim().length;
  if (len > 28) return "text-[clamp(14px,3.1cqw,40px)]";
  if (len > 20) return "text-[clamp(16px,3.8cqw,52px)]";
  return "text-[clamp(18px,4.4cqw,64px)]";
}

function findScrollableAncestor(el: HTMLElement | null): HTMLElement | null {
  let curr = el?.parentElement || null;
  while (curr) {
    const style = window.getComputedStyle(curr);
    const overflowY = style.overflowY;
    if ((overflowY === "auto" || overflowY === "scroll") && curr.scrollHeight > curr.clientHeight) {
      return curr;
    }
    curr = curr.parentElement;
  }
  return null;
}

function buildGoogleCalendarUrl(
  title: string,
  startDate: Date,
  location: string,
  details: string
): string {
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(startDate)}/${fmt(endDate)}`,
    location,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function TempleInvitationTemplate({
  data,
  isPreview = false,
}: {
  data: TemplateData;
  isPreview?: boolean;
}) {
  const heroRef = useRef<HTMLElement>(null);

  // Dynamic values from Editor / Database with clean defaults
  const bride = (data.bride_name || "Ananya").trim();
  const groom = (data.groom_name || "Arjun").trim();
  const familyNames = (data.family_names || "The Sundararajan & Ranganathan Families").trim();
  const quote = (
    data.quote ||
    "Two souls united in sacred harmony, embarking on an eternal journey of love, grace, and lifelong companionship."
  ).trim();
  const customMessage = (
    data.custom_message ||
    "Together with our families, we joyfully invite you to grace our wedding ceremony with your presence and heartfelt blessings."
  ).trim();
  const weddingVenue = (
    data.wedding_venue || "Sri Kapaleeshwarar Temple Mandapam, Mylapore, Chennai - 600004"
  ).trim();
  const rsvpPhone = (data.rsvp_phone || "").trim();

  // Timeline events (Wedding, Reception, and any custom events from editor)
  const timelineEvents = useMemo(
    () => getTemplateTimelineEvents(data, weddingVenue),
    [data, weddingVenue]
  );

  // Auto-cycle program every 2 seconds
  const [activeProgramIdx, setActiveProgramIdx] = useState(0);
  const safeProgramIdx =
    timelineEvents.length > 0 ? activeProgramIdx % timelineEvents.length : 0;
  const activeEvent = timelineEvents[safeProgramIdx] || timelineEvents[0];

  useEffect(() => {
    if (timelineEvents.length <= 1) return;
    const timer = setTimeout(() => {
      setActiveProgramIdx((prev) => (prev + 1) % timelineEvents.length);
    }, 4500);
    return () => clearTimeout(timer);
  }, [safeProgramIdx, timelineEvents.length]);

  const activeEventMapUrl = useMemo(
    () =>
      getVenueMapUrls(
        data.gmap_coordinates,
        activeEvent?.venue || weddingVenue,
        weddingVenue
      ).searchUrl,
    [data.gmap_coordinates, activeEvent?.venue, weddingVenue]
  );

  // Wedding Date formatting
  const dateObj = useMemo(() => {
    const parsed = data.wedding_date
      ? new Date(data.wedding_date)
      : new Date(Date.now() + 95 * 86400000);
    return isNaN(parsed.getTime())
      ? new Date(Date.now() + 95 * 86400000)
      : parsed;
  }, [data.wedding_date]);

  const formattedWeekday = dateObj.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
  const formattedMonth = dateObj.toLocaleDateString("en-US", { month: "long" }).toUpperCase();
  const formattedDay = dateObj.getDate();
  const formattedYear = dateObj.getFullYear();
  const formattedTime = dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const calendarUrl = useMemo(
    () =>
      buildGoogleCalendarUrl(
        `${groom} & ${bride}'s Wedding`,
        dateObj,
        weddingVenue,
        customMessage
      ),
    [groom, bride, dateObj, weddingVenue, customMessage]
  );

  // Live Countdown Timer
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateCountdown = () => {
      const diff = dateObj.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [dateObj]);

  // Hero Scroll Animation:
  // Names stay in the upper sky and descend smoothly behind the temple gopuram on scroll.
  const scrollProgress = useMotionValue(0);
  const namesTranslateY = useMotionValue(0);
  const namesOpacity = useTransform(scrollProgress, [0, 0.72, 0.96], [1, 1, 0]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const scrollParent = findScrollableAncestor(heroEl);
    let rafId: number | null = null;

    const updateProgress = () => {
      const rect = heroEl.getBoundingClientRect();
      let scrolledPastTop = 0;

      if (scrollParent) {
        const parentRect = scrollParent.getBoundingClientRect();
        scrolledPastTop = parentRect.top - rect.top;
      } else {
        scrolledPastTop = -rect.top;
      }

      const clampedScroll = Math.max(0, scrolledPastTop);
      const travelDistance = Math.max(1, rect.height * 0.48);
      const next = Math.min(1, clampedScroll / travelDistance);
      scrollProgress.set(next);
      namesTranslateY.set(Math.min(clampedScroll * 1.15, rect.height * 0.52));
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    if (scrollParent) {
      scrollParent.addEventListener("scroll", onScroll, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (scrollParent) {
        scrollParent.removeEventListener("scroll", onScroll);
      }
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [scrollProgress, namesTranslateY]);

  // Gallery photos: show custom artwork by default unless user customized slideshow_images in Editor
  const galleryPhotos = useMemo(() => {
    const raw = (data.slideshow_images || "").trim();
    const isLegacyStockDefault =
      !raw ||
      raw ===
        "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&q=80&w=900";

    if (isLegacyStockDefault) {
      return DEFAULT_GALLERY_IMAGES;
    }

    const customUrls = raw
      .split(/,(?=\s*(?:https?:|data:|\/))/i)
      .map((u) => u.trim())
      .filter(Boolean);

    if (customUrls.length === 0) return DEFAULT_GALLERY_IMAGES;

    return Array.from({ length: 9 }, (_, i) => customUrls[i % customUrls.length]);
  }, [data.slideshow_images]);

  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  // Interactive RSVP Card State
  const [rsvpName, setRsvpName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [rsvpWishes, setRsvpWishes] = useState("");
  const [isSubmittingRsvp, setIsSubmittingRsvp] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError("Please enter your full name.");
      return;
    }
    if (cleanName.length < 2) {
      setRsvpError("Please enter at least 2 characters for your name.");
      return;
    }
    setRsvpError(null);

    if (isPreview || !data.slug) {
      setRsvpSubmitted(true);
      return;
    }

    setIsSubmittingRsvp(true);
    try {
      let token = "";
      if (typeof window !== "undefined") {
        try {
          const storageKey = `varnam_rsvp_token_${data.slug}`;
          token = localStorage.getItem(storageKey) || "";
          if (!token) {
            token = `tok_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;
            localStorage.setItem(storageKey, token);
          }
        } catch {
          token = `tok_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;
        }
      }

      const res = await fetch("/api/rsvps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationSlug: data.slug,
          name: cleanName,
          guest_name: cleanName,
          attendance,
          guestCount: attendance === "yes" ? guestCount : 1,
          wishes: rsvpWishes.trim(),
          rsvp_token: token || "",
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Unable to submit response. Please try again.");
      }

      setRsvpSubmitted(true);
    } catch (err: any) {
      setRsvpError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmittingRsvp(false);
    }
  };

  const countdownUnits = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HOURS", value: timeLeft.hours },
    { label: "MINS", value: timeLeft.minutes },
    { label: "SECS", value: timeLeft.seconds },
  ];

  const activeVenueImage =
    PROGRAM_VENUE_IMAGES[safeProgramIdx % PROGRAM_VENUE_IMAGES.length];

  return (
    <div
      className="@container temple-invitation-root relative w-full bg-[#fdf6e7] text-[#4a2c11] font-eb-garamond overflow-x-clip select-none"
      style={{ containerType: "inline-size" }}
    >
      {/* Subtle Ambient Floating Gold Sparkles */}
      <TempleSparklesOverlay />

      {/* =================================================================== */}
      {/* 1. HERO SECTION: SKY NAMES + TEMPLE GOPURAM + TROPICAL FOLIAGE      */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative w-full aspect-[599/1160] @xl:aspect-[1440/2850] overflow-hidden bg-gradient-to-b from-[#026eeb] via-[#187fe8] to-[#7fd0fd]"
      >
        {/* Layer 1: Serene Blue Sky & Clouds */}
        <div className="absolute inset-0 z-[1] pointer-events-none">
          <img
            src="/images/temple-invitation/sky-bg.png"
            alt="Serene Temple Sky"
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Layer 2: Couple Names centered in the upper sky stage above the temple gopuram */}
        <motion.div
          style={{ y: namesTranslateY, opacity: namesOpacity }}
          className="absolute inset-x-[6%] top-0 h-[31%] @xl:h-[34%] z-[2] flex flex-col items-center justify-center text-center pointer-events-none will-change-transform"
        >
          <h1
            className={`font-eb-garamond font-bold uppercase tracking-[0.04em] leading-[1.02] text-white drop-shadow-[0_2px_14px_rgba(6,44,104,0.35)] ${getHeroNameSizeStyle(
              groom
            )}`}
          >
            {groom}
          </h1>
          <span className="font-eb-garamond font-medium uppercase tracking-[0.18em] text-white text-[clamp(12px,3.3cqw,48px)] my-[0.7cqw] drop-shadow-[0_2px_10px_rgba(6,44,104,0.35)]">
            WEDS
          </span>
          <h2
            className={`font-eb-garamond font-bold uppercase tracking-[0.04em] leading-[1.02] text-white drop-shadow-[0_2px_14px_rgba(6,44,104,0.35)] ${getHeroNameSizeStyle(
              bride
            )}`}
          >
            {bride}
          </h2>
        </motion.div>

        {/* Layer 3: Ornate South Indian Temple Gopuram */}
        <div className="absolute inset-x-[2%] @xl:inset-x-[4%] top-[29%] @xl:top-[34%] bottom-[-0.5%] z-[3] flex items-end justify-center pointer-events-none">
          <img
            src="/images/temple-invitation/temple-gopuram-hero.png?v=2"
            alt="South Indian Temple Gopuram"
            className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_12px_28px_rgba(8,30,68,0.28)]"
          />
        </div>

        {/* Layer 4: Foreground Lush Trees, Coconut Palm & Flowering Bushes */}
        <div className="absolute inset-x-0 bottom-0 z-[4] pointer-events-none">
          <img
            src="/images/temple-invitation/hero-foliage.png"
            alt="Lush Temple Garden Foliage"
            className="w-full h-auto block"
          />
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. INVITE SECTION: SACRED ARCH PARCHMENT SCROLL WITH WEDDING TEXT   */}
      {/* =================================================================== */}
      <section className="relative w-full aspect-[9/15] @xl:aspect-[1440/2151.86] overflow-hidden bg-[#f8e7c5]">
        <img
          src="/images/temple-invitation/invite-bg.png"
          alt="Ornate South Indian Temple Invitation Frame"
          className="absolute inset-[-0.28%_0_0_0] w-full h-[100.28%] object-cover object-center pointer-events-none"
        />

        {/* Warm flickering glow near left & right brass lamps */}
        <div className="anim-flame-glow absolute left-[10%] bottom-[14%] w-[10cqw] h-[10cqw] rounded-full bg-amber-400/20 blur-xl pointer-events-none" />
        <div className="anim-flame-glow absolute right-[10%] bottom-[14%] w-[10cqw] h-[10cqw] rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

        {/* Centered Editorial Copy inside the Golden Parchment Arch */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="absolute top-[28.5%] bottom-[18%] left-[24.8%] right-[24.8%] @xl:top-[29.5%] @xl:bottom-[19%] @xl:left-[27.5%] @xl:right-[27.5%] z-10 flex flex-col items-center justify-center text-center px-[2.5cqw]"
        >
          <span className="font-eb-garamond uppercase tracking-[0.22em] @xl:tracking-[0.28em] text-[#7a1c14] font-bold text-[clamp(9px,1.25cqw,18px)]">
            ॐ SHUBHA MUHURTHAM ॐ
          </span>

          <p className="font-eb-garamond italic text-[#5c3917] font-medium text-[clamp(11px,1.7cqw,24px)] mt-[1.2cqw] leading-snug">
            {familyNames}
          </p>

          <div className="flex items-center justify-center gap-[1.2cqw] my-[1.8cqw] w-[62%]">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#b6863d] to-transparent" />
            <span className="text-[#8a5514] text-[clamp(10px,1.3cqw,18px)]">❖</span>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#b6863d] to-transparent" />
          </div>

          <h2 className="font-eb-garamond font-bold bg-gradient-to-b from-[#6e3f0e] via-[#4a2605] to-[#8a5514] bg-clip-text text-transparent text-[clamp(18px,3.4cqw,48px)] leading-[1.12] tracking-wide">
            Wedding Invitation
          </h2>

          <p className="font-eb-garamond font-bold text-[#7a1c14] text-[clamp(14px,2.75cqw,39px)] mt-[1.4cqw] tracking-[0.08em] uppercase drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
            {groom} <span className="italic font-normal text-[#8a5514] lowercase px-[0.3cqw]">&amp;</span> {bride}
          </p>

          <p className="font-eb-garamond text-[#4a2c11] text-[clamp(11px,1.75cqw,25px)] leading-[1.5] @xl:leading-[1.6] mt-[1.8cqw] max-w-[94%] @xl:max-w-[92%]">
            {customMessage}
          </p>

          <div className="flex items-center justify-center gap-[0.8cqw] my-[2cqw] w-[42%]">
            <div className="h-[1px] flex-1 bg-[#b6863d]/50" />
            <span className="text-[#a4742d] text-[clamp(8px,1cqw,13px)]">✦</span>
            <div className="h-[1px] flex-1 bg-[#b6863d]/50" />
          </div>

          <blockquote className="font-eb-garamond italic text-[#75522d] text-[clamp(10.5px,1.6cqw,22px)] leading-[1.48] @xl:leading-[1.55] max-w-[94%] @xl:max-w-[90%]">
            &ldquo;{quote}&rdquo;
          </blockquote>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* 3. MEET THE COUPLE SECTION                                          */}
      {/* =================================================================== */}
      <section className="relative w-full aspect-[1440/2557.64] overflow-hidden bg-[#f6e6c9]">
        <img
          src="/images/temple-invitation/couple-bg.png"
          alt="South Indian Temple Wedding Courtyard"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Couple Portrait */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-[30.83%_20.14%_14.54%_15.14%] z-[2] pointer-events-none"
        >
          <img
            src="/images/temple-invitation/couple-portrait.png"
            alt={`${groom} and ${bride}`}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Couple Heading */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.75 }}
          className="absolute inset-x-[12%] top-[14.2%] z-[3] flex flex-col items-center text-center pointer-events-none"
        >
          <h2 className="font-eb-garamond font-bold bg-gradient-to-b from-white via-[#fffcf2] to-[#fbe7b2] bg-clip-text text-transparent uppercase tracking-[0.05em] leading-[1.02] text-[clamp(24px,7.1cqw,104px)] drop-shadow-[0_4px_18px_rgba(12,48,104,0.35)] max-w-[44cqw]">
            MEET THE COUPLE
          </h2>
          <div className="mt-[0.9cqw] px-[2.2cqw] py-[0.35cqw] rounded-full bg-[#fffaf0]/80 backdrop-blur-xs border border-[#c8963e]/50 shadow-sm">
            <p
              className={`font-eb-garamond font-semibold uppercase tracking-[0.1em] text-[#5c2c0e] leading-tight ${getCouplePairSizeStyle(
                `${groom} & ${bride}`
              )}`}
            >
              {groom} &amp; {bride}
            </p>
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* 4. DATE (SCRATCH TO REVEAL) & SPECTACULAR LIVE COUNTDOWN SECTION    */}
      {/* =================================================================== */}
      <section className="relative w-full aspect-[9/16] @xl:aspect-[1440/900.52] overflow-hidden bg-[#f5e3be]">
        {/* Mobile Backdrop (9:16 stacked big square + 4-compartment countdown) */}
        <img
          src="/images/temple-invitation/date-bg-mobile.jpg"
          alt="Wedding Date & Countdown Backdrop"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none @xl:hidden"
        />
        {/* Desktop/Tablet Backdrop (ornate side-by-side frame) */}
        <img
          src="/images/temple-invitation/date-bg.png"
          alt="Wedding Date & Countdown Backdrop"
          className="hidden @xl:block absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Warm flickering diya glows */}
        <div className="anim-flame-glow absolute left-[6%] @xl:left-[9%] bottom-[16%] @xl:bottom-[22%] w-[10cqw] @xl:w-[8cqw] h-[10cqw] @xl:h-[8cqw] rounded-full bg-amber-400/25 blur-xl pointer-events-none" />
        <div className="anim-flame-glow absolute right-[6%] bottom-[16%] w-[10cqw] @xl:w-[8cqw] h-[10cqw] @xl:h-[8cqw] rounded-full bg-amber-400/25 blur-xl pointer-events-none" />

        {/* Big Square Frame (Mobile) / Left Frame (Desktop): Interactive Gold-Foil Scratch-to-Reveal Date Plaque */}
        <div className="absolute left-[17.5%] right-[17.5%] top-[34.2%] bottom-[39.4%] @xl:left-[11.4%] @xl:right-[56.8%] @xl:top-[29.8%] @xl:bottom-[25.2%] z-10">
          <TempleScratchDate
            weekday={formattedWeekday}
            month={formattedMonth}
            day={formattedDay}
            year={formattedYear}
            time={formattedTime}
            calendarUrl={calendarUrl}
          />
        </div>

        {/* Four Small Squares Countdown Below (Mobile) / Right 4-Compartment Countdown Timer (Desktop) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="absolute left-[13.5%] right-[13.5%] top-[68.8%] bottom-[18.8%] @xl:left-[50.8%] @xl:right-[7.4%] @xl:top-[51.2%] @xl:bottom-[29.4%] z-10 grid grid-cols-4 gap-[2.2cqw] @xl:gap-[0.7cqw] items-center px-[0.6cqw] @xl:px-[0.4cqw]"
        >
          {countdownUnits.map((unit) => {
            const displayVal = String(unit.value).padStart(2, "0");
            return (
              <div
                key={unit.label}
                className="h-[92%] flex flex-col items-center justify-center rounded-[1.8cqw] @xl:rounded-[0.8cqw] bg-gradient-to-b from-[#fffcf4]/85 via-[#fdecc8]/55 to-[#f3d08a]/50 border border-[#c8963e]/55 shadow-[inset_0_1px_8px_rgba(255,255,255,0.9),0_6px_16px_rgba(128,81,19,0.16)] px-[0.8cqw] @xl:px-[0.3cqw] relative overflow-hidden"
              >
                {/* Top & bottom hairline gold glow */}
                <div className="absolute top-0 inset-x-[12%] h-[2px] bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />
                <div className="absolute bottom-0 inset-x-[20%] h-[1.5px] bg-gradient-to-r from-transparent via-[#b6863d]/70 to-transparent" />

                <span
                  suppressHydrationWarning
                  className="font-eb-garamond font-bold bg-gradient-to-b from-[#8f5714] via-[#4a2605] to-[#7a1c14] bg-clip-text text-transparent leading-none text-[clamp(18px,6.2cqw,38px)] @xl:text-[clamp(16px,4cqw,58px)] tabular-nums drop-shadow-[0_1px_1px_rgba(255,252,240,0.95)]"
                >
                  {displayVal}
                </span>

                <span className="mt-[1.2cqw] @xl:mt-[0.5cqw] px-[1.6cqw] @xl:px-[0.75cqw] py-[0.35cqw] @xl:py-[0.14cqw] rounded-full bg-gradient-to-r from-[#7a1c14] to-[#96241b] border border-[#e3b95c]/70 font-eb-garamond font-bold uppercase tracking-[0.14em] @xl:tracking-[0.18em] text-[#fff8e6] text-[clamp(6.5px,1.9cqw,11px)] @xl:text-[clamp(5.5px,0.85cqw,12px)] shadow-xs">
                  {unit.label}
                </span>
              </div>
            );
          })}
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* 5. FULL RECTANGULAR PROGRAM BOX (AUTO-ROTATING SHOWCASE)            */}
      {/* =================================================================== */}
      <section className="relative w-full aspect-[9/16] @xl:aspect-[1440/1439.24] overflow-hidden bg-[#f6e4bf]">
        {/* Mobile Backdrop (9:16 ornate mandapam arch + full mobile program frame) */}
        <img
          src="/images/temple-invitation/program-bg-mobile.jpg"
          alt="Wedding Mandap Program Backdrop"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none @xl:hidden"
        />
        {/* Desktop/Tablet Backdrop */}
        <img
          src="/images/temple-invitation/program-bg.png"
          alt="Wedding Mandap Program Backdrop"
          className="hidden @xl:block absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Warm flickering diya glows */}
        <div className="anim-flame-glow absolute left-[8%] @xl:left-[10%] bottom-[22%] @xl:bottom-[28%] w-[10cqw] @xl:w-[8cqw] h-[10cqw] @xl:h-[8cqw] rounded-full bg-amber-400/20 blur-xl pointer-events-none" />
        <div className="anim-flame-glow absolute right-[8%] @xl:right-[10%] bottom-[22%] @xl:bottom-[28%] w-[10cqw] @xl:w-[8cqw] h-[10cqw] @xl:h-[8cqw] rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

        {/* Full Rectangular Ornate Frame (Mobile: inside corner flourishes; Desktop: measured inner bounds) */}
        <div className="absolute left-[17.2%] right-[17.2%] top-[35.8%] bottom-[24%] @xl:left-[20.8%] @xl:right-[20.8%] @xl:top-[44.2%] @xl:bottom-[22.8%] z-10 flex flex-col justify-between p-[1.8cqw] @xl:p-[1.2cqw]">
          {/* Top Bar: Heading + Program Selector Pills */}
          <div className="flex flex-col @xl:flex-row items-center justify-center @xl:justify-between gap-[1.2cqw] @xl:gap-[1cqw] pb-[1.4cqw] @xl:pb-[0.75cqw] px-[4.5cqw] @xl:px-[0.6cqw] border-b border-[#b6863d]/40">
            <div className="flex items-center justify-center gap-[0.8cqw]">
              <span className="font-eb-garamond uppercase tracking-[0.18em] @xl:tracking-[0.22em] text-[#7a1c14] font-bold text-[clamp(8px,2.2cqw,12px)] @xl:text-[clamp(7px,1.05cqw,15px)] whitespace-nowrap">
                ✦ AUSPICIOUS PROGRAM ✦
              </span>
            </div>

            {timelineEvents.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-[1.2cqw] @xl:gap-[0.45cqw]">
                {timelineEvents.map((evt, idx) => {
                  const isActive = idx === safeProgramIdx;
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => setActiveProgramIdx(idx)}
                      className={`px-[2.4cqw] @xl:px-[0.75cqw] py-[0.45cqw] @xl:py-[0.18cqw] rounded-full font-eb-garamond font-bold uppercase tracking-[0.1em] @xl:tracking-[0.12em] text-[clamp(7.5px,1.9cqw,10.5px)] @xl:text-[clamp(6px,0.85cqw,12px)] transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#7a1c14] text-[#fff8e6] border border-[#e3b95c] shadow-xs"
                          : "bg-[#f9e7be]/80 text-[#6e3f0e] border border-[#b6863d]/40 hover:bg-[#f2d699]"
                      }`}
                    >
                      {evt.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Full Rectangular Program Card with 4.5s Auto-Rotation */}
          <div className="relative flex-1 min-h-0 w-full mt-[1.6cqw] @xl:mt-[0.9cqw] rounded-[2cqw] @xl:rounded-[1cqw] overflow-hidden bg-gradient-to-br from-[#fffcf4]/90 via-[#fdf0d3]/85 to-[#f6dca4]/80 border border-[#c8963e]/65 shadow-[inset_0_1px_8px_rgba(255,255,255,0.9),0_8px_22px_rgba(92,46,8,0.14)]">
            <AnimatePresence mode="wait">
              {activeEvent && (
                <motion.div
                  key={activeEvent.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.45, ease: "easeInOut" }}
                  className="w-full h-full flex flex-col @xl:grid @xl:grid-cols-12"
                >
                  {/* Venue Image Panel (Top Full-Width on Mobile, Left Split on Desktop) */}
                  <div className="relative w-full h-[35%] @xl:h-full @xl:col-span-5 overflow-hidden border-b @xl:border-b-0 @xl:border-r border-[#c8963e]/50 shrink-0">
                    <motion.img
                      key={activeVenueImage}
                      initial={{ scale: 1.08 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 4.5, ease: "easeOut" }}
                      src={activeVenueImage}
                      alt={activeEvent.venue}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />
                    <span className="absolute bottom-[1.2cqw] left-[1.2cqw] @xl:bottom-[0.8cqw] @xl:left-[0.8cqw] px-[1.8cqw] @xl:px-[0.7cqw] py-[0.3cqw] @xl:py-[0.2cqw] rounded-full bg-black/65 backdrop-blur-xs border border-[#e3b95c]/60 font-eb-garamond uppercase tracking-[0.16em] text-[#fde8b6] font-semibold text-[clamp(7.5px,1.9cqw,11px)] @xl:text-[clamp(6px,0.85cqw,12px)]">
                      {safeProgramIdx + 1} / {timelineEvents.length}
                    </span>
                  </div>

                  {/* Program Details Panel */}
                  <div className="flex-1 min-h-0 @xl:col-span-7 @xl:h-full flex flex-col justify-between px-[2.4cqw] py-[1.8cqw] @xl:p-[1.6cqw] text-left">
                    <div>
                      <div className="inline-flex items-center gap-[1cqw] @xl:gap-[0.4cqw] px-[2cqw] @xl:px-[0.9cqw] py-[0.35cqw] @xl:py-[0.22cqw] rounded-full bg-[#7a1c14]/12 border border-[#b6863d]/45 text-[#7a1c14] font-eb-garamond font-bold uppercase tracking-[0.12em] @xl:tracking-[0.15em] text-[clamp(7.5px,2cqw,10.5px)] @xl:text-[clamp(6.5px,0.95cqw,13px)]">
                        <Clock className="w-[clamp(8px,2cqw,11px)] h-[clamp(8px,2cqw,11px)] @xl:w-[clamp(7px,0.95cqw,13px)] @xl:h-[clamp(7px,0.95cqw,13px)] shrink-0" />
                        <span suppressHydrationWarning>{activeEvent.time}</span>
                      </div>

                      <h3 className="font-eb-garamond font-bold bg-gradient-to-b from-[#6e3f0e] via-[#4a2605] to-[#7a1c14] bg-clip-text text-transparent text-[clamp(14px,4.1cqw,22px)] @xl:text-[clamp(14px,2.8cqw,40px)] leading-[1.06] mt-[0.8cqw] @xl:mt-[0.65cqw]">
                        {activeEvent.name}
                      </h3>

                      {activeEvent.description && (
                        <p className="font-eb-garamond italic text-[#80591F] text-[clamp(8.5px,2.3cqw,12px)] @xl:text-[clamp(8px,1.25cqw,18px)] leading-tight mt-[0.3cqw] @xl:mt-[0.2cqw]">
                          {activeEvent.description}
                        </p>
                      )}
                    </div>

                    {/* Center Ceremonial Note */}
                    <div className="border-l-2 border-[#c8963e]/65 pl-[1.6cqw] @xl:pl-[0.9cqw] py-[0.2cqw]">
                      <p className="font-eb-garamond text-[#5a3918] text-[clamp(8px,2.2cqw,11.5px)] @xl:text-[clamp(8px,1.22cqw,17px)] leading-[1.3] @xl:leading-[1.45] line-clamp-2 @xl:line-clamp-3">
                        {activeEvent.name.toLowerCase().includes("reception")
                          ? "Celebrate our new beginning with an evening of warm blessings, joyous music, and a grand festive feast with family and friends."
                          : activeEvent.isMuhurtham
                          ? "Join us beneath the sacred temple mandapam as two souls unite amidst Vedic chants, flower garlands, and timeless ancestral blessings."
                          : "We warmly welcome your gracious presence as we celebrate this cherished ceremonial gathering together with our loved ones."}
                      </p>
                    </div>

                    <div className="space-y-[1cqw] @xl:space-y-[0.75cqw]">
                      <div className="flex items-center gap-[0.9cqw] @xl:gap-[0.45cqw] text-[#4a2c11]">
                        <MapPin className="w-[clamp(9px,2.2cqw,12px)] h-[clamp(9px,2.2cqw,12px)] @xl:w-[clamp(9px,1.2cqw,17px)] @xl:h-[clamp(9px,1.2cqw,17px)] text-[#7a1c14] shrink-0" />
                        <span className="font-eb-garamond font-semibold text-[clamp(8px,2.15cqw,11.5px)] @xl:text-[clamp(8px,1.2cqw,17px)] leading-tight line-clamp-1 @xl:line-clamp-2">
                          {activeEvent.venue}
                        </span>
                      </div>

                      <a
                        href={activeEventMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-[1cqw] @xl:gap-[0.45cqw] px-[2.8cqw] @xl:px-[1.4cqw] py-[0.9cqw] @xl:py-[0.5cqw] rounded-full bg-gradient-to-r from-[#7a1c14] via-[#96241b] to-[#7a1c14] hover:brightness-110 active:scale-[0.97] text-[#fff8e6] border border-[#e3b95c] shadow-[0_4px_12px_rgba(122,28,20,0.32)] font-eb-garamond font-bold uppercase tracking-[0.14em] text-[clamp(7.5px,1.95cqw,10.5px)] @xl:text-[clamp(6.5px,0.95cqw,13px)] transition-all cursor-pointer"
                      >
                        <Navigation className="w-[clamp(8px,1.95cqw,10.5px)] h-[clamp(8px,1.95cqw,10.5px)] @xl:w-[clamp(7px,0.95cqw,13px)] @xl:h-[clamp(7px,0.95cqw,13px)] text-[#fde8b6] shrink-0" />
                        <span>Get Directions</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 4.5-Second Progress Indicator Bar */}
            {timelineEvents.length > 1 && (
              <div className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#b6863d]/20 pointer-events-none">
                <motion.div
                  key={`prog-bar-${safeProgramIdx}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 4.5, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                  className="h-full bg-gradient-to-r from-[#7a1c14] via-[#d4af37] to-[#7a1c14]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Wide Pill Banner (Synced Venue & Quick Maps Link) */}
        <div className="absolute left-[20.5%] right-[20.5%] top-[83.8%] bottom-[10.2%] @xl:left-[28%] @xl:right-[28%] @xl:top-[85%] @xl:bottom-[7.5%] z-10 flex items-center justify-center text-center px-[2.4cqw] @xl:px-[1.5cqw]">
          <a
            href={activeEventMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-[1.2cqw] @xl:gap-[0.7cqw] max-w-full text-[#4a2605] hover:text-[#7a1c14] transition-colors cursor-pointer"
            title="Open Venue in Google Maps"
          >
            <MapPin className="w-[clamp(10px,2.8cqw,15px)] h-[clamp(10px,2.8cqw,15px)] @xl:w-[clamp(10px,1.45cqw,20px)] @xl:h-[clamp(10px,1.45cqw,20px)] text-[#7a1c14] shrink-0" />
            <span className="font-eb-garamond font-semibold text-[clamp(9px,2.5cqw,14px)] @xl:text-[clamp(8px,1.32cqw,19px)] leading-tight line-clamp-1 truncate">
              {activeEvent?.venue || weddingVenue}
            </span>
            <span className="shrink-0 inline-flex items-center gap-[0.6cqw] @xl:gap-[0.25cqw] px-[1.8cqw] @xl:px-[0.75cqw] py-[0.4cqw] @xl:py-[0.18cqw] rounded-full bg-[#7a1c14] group-hover:bg-[#5c130d] text-[#fff8e6] font-eb-garamond font-semibold uppercase tracking-[0.14em] text-[clamp(7px,1.8cqw,10px)] @xl:text-[clamp(6px,0.85cqw,12px)] transition-colors">
              <Navigation className="w-[clamp(7px,1.8cqw,10px)] h-[clamp(7px,1.8cqw,10px)] @xl:w-[clamp(6px,0.8cqw,11px)] @xl:h-[clamp(6px,0.8cqw,11px)]" />
              MAPS
            </span>
          </a>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 6. PHOTO GALLERY SECTION                                            */}
      {/* =================================================================== */}
      <section className="relative w-full aspect-[1440/1799.05] overflow-hidden bg-[#f9e1af]">
        <img
          src="/images/temple-invitation/gallery-bg.png"
          alt="Festive Golden Garland Photo Gallery"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {GALLERY_FRAME_POSITIONS.map((insetClass, idx) => {
          const photoUrl = galleryPhotos[idx];
          return (
            <motion.button
              key={idx}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.5, delay: idx * 0.04 }}
              whileHover={{ scale: 1.05, zIndex: 20 }}
              onClick={() => setLightboxPhoto(photoUrl)}
              className={`absolute ${insetClass} bg-white p-[2.5px] @xl:p-[0.7cqw] shadow-[0_8px_22px_rgba(82,55,31,0.22)] ring-1 ring-[#d7bd89]/60 overflow-hidden cursor-pointer focus:outline-none`}
              aria-label={`View gallery photo ${idx + 1}`}
            >
              <img
                src={photoUrl}
                alt={`Couple moment ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </motion.button>
          );
        })}

        <div className="absolute bottom-3 inset-x-0 flex justify-center pointer-events-none @xl:hidden">
          <span className="px-3 py-1 rounded-full bg-[#fffaf0]/90 border border-[#c8963e]/70 text-[#7a1c14] font-eb-garamond font-bold uppercase tracking-[0.18em] text-[10px] shadow-xs">
            ✦ TAP ANY PHOTO TO VIEW ✦
          </span>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. INTERACTIVE RSVP SECTION                                         */}
      {/* =================================================================== */}
      <section className="relative w-full overflow-hidden py-[clamp(44px,6.5cqw,94px)] px-[clamp(16px,5cqw,268px)] bg-[#f7e7c4]">
        <img
          src="/images/temple-invitation/rsvp-bg.png"
          alt="Golden South Indian Temple RSVP Frame"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        <div className="relative z-10 w-full max-w-[904px] mx-auto flex flex-col items-center gap-[clamp(16px,2cqw,24px)]">
          {/* RSVP Introduction */}
          <div className="text-center leading-[1.15] w-full">
            <p className="font-eb-garamond font-bold uppercase tracking-[0.22em] text-[#7a1c14] text-[clamp(11px,1.2cqw,16px)]">
              ✦ WITH LOVE AND BLESSINGS ✦
            </p>
            <h2 className="font-eb-garamond font-bold bg-gradient-to-b from-[#6e3f0e] via-[#4a2605] to-[#8a5514] bg-clip-text text-transparent text-[clamp(26px,3.3cqw,46px)] mt-[6px]">
              We would love to have you!
            </h2>
          </div>

          {/* RSVP Response Card */}
          <div className="w-full bg-[#fff7e5]/95 backdrop-blur-xs border border-[#b6863d] rounded-[16px] shadow-[0_12px_28px_rgba(128,81,19,0.18)] px-[clamp(20px,3cqw,36px)] py-[clamp(22px,2.5cqw,28px)]">
            <div className="text-center text-[#52371f] leading-[1.15] mb-[18px]">
              <p className="font-eb-garamond italic font-normal text-[#80591F] text-[clamp(16px,1.5cqw,20px)]">
                Kindly Respond
              </p>
              <h3 className="font-eb-garamond font-bold text-[#4a2605] text-[clamp(26px,2.6cqw,34px)] mt-px">
                Will you join us?
              </h3>
            </div>

            {rsvpSubmitted ? (
              <div className="py-10 px-4 text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-[#f7e6bd] border border-[#a4742d] flex items-center justify-center text-[#7a1c14] mb-4">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-eb-garamond font-bold text-2xl text-[#4a2605]">
                  {attendance === "yes" ? "Joyfully Confirmed!" : "Warm Wishes Received"}
                </h4>
                <p className="font-eb-garamond text-lg text-[#806547] mt-2 max-w-md">
                  {attendance === "yes"
                    ? `Thank you, ${rsvpName}! We look forward to celebrating with you and your guests.`
                    : `Thank you, ${rsvpName}, for sending your blessings and warm wishes.`}
                </p>
                <button
                  type="button"
                  onClick={() => setRsvpSubmitted(false)}
                  className="mt-6 text-sm uppercase tracking-[0.12em] text-[#7a1c14] underline underline-offset-4 cursor-pointer"
                >
                  Update Response
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-[18px]">
                {/* Name & Guest Count Row */}
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-[20px] @md:gap-[32px]">
                  {/* Full Name */}
                  <div className="flex flex-col gap-[8px]">
                    <label
                      htmlFor="temple-rsvp-name"
                      className="font-eb-garamond font-medium text-[#52371f] text-[clamp(17px,1.5cqw,20px)] leading-[1.2]"
                    >
                      Your name
                    </label>
                    <input
                      id="temple-rsvp-name"
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Enter your full name"
                      className="h-[52px] w-full bg-[#fffcf4] border border-[#d7bd89] rounded-[5px] px-[16px] py-[12px] font-eb-garamond text-[#52371f] placeholder-[#806547] text-[clamp(17px,1.5cqw,20px)] focus:outline-none focus:border-[#a4742d]"
                    />
                  </div>

                  {/* Guest Stepper */}
                  <div className="flex flex-col gap-[8px]">
                    <span className="font-eb-garamond font-medium text-[#52371f] text-[clamp(17px,1.5cqw,20px)] leading-[1.2]">
                      Number of guests
                    </span>
                    <div className="h-[52px] flex items-center gap-[8px]">
                      <span className="flex-1 font-eb-garamond font-normal text-[#52371f] text-[clamp(18px,1.6cqw,21px)]">
                        Adults
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                        aria-label="Decrease guest count"
                        className="w-[44px] h-[44px] rounded-full bg-[#f2dfb6] hover:bg-[#ebd19b] flex items-center justify-center font-eb-garamond text-[#52371f] text-[28px] leading-none cursor-pointer transition-colors"
                      >
                        −
                      </button>
                      <span className="w-[36px] text-center font-eb-garamond font-medium text-[#52371f] text-[27px] tabular-nums">
                        {guestCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuestCount((c) => Math.min(10, c + 1))}
                        aria-label="Increase guest count"
                        className="w-[44px] h-[44px] rounded-full bg-[#f2dfb6] hover:bg-[#ebd19b] flex items-center justify-center font-eb-garamond text-[#52371f] text-[28px] leading-none cursor-pointer transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Attendance Radio Cards */}
                <div className="flex flex-col gap-[8px]">
                  <span className="font-eb-garamond font-medium text-[#52371f] text-[clamp(17px,1.5cqw,20px)] leading-[1.2]">
                    Will you be attending?
                  </span>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-[10px] @md:gap-[16px]">
                    <button
                      type="button"
                      onClick={() => setAttendance("yes")}
                      className={`min-h-[76px] px-[10px] @md:px-[18px] py-2 rounded-[6px] flex items-center gap-[8px] @md:gap-[14px] text-left cursor-pointer transition-all ${
                        attendance === "yes"
                          ? "bg-[#f7e6bd] border-[1.5px] border-[#a4742d] shadow-xs"
                          : "bg-[#fffcf4] border border-[#d7bd89] hover:border-[#b6863d]"
                      }`}
                    >
                      <img
                        src={
                          attendance === "yes"
                            ? "/images/temple-invitation/radio-selected.svg"
                            : "/images/temple-invitation/radio-unselected.svg"
                        }
                        alt=""
                        className="w-[14px] h-[14px] @md:w-[16px] @md:h-[16px] shrink-0"
                      />
                      <div className="flex flex-col leading-[1.2]">
                        <span className="font-eb-garamond font-medium text-[#52371f] text-[clamp(16px,1.8cqw,23px)]">
                          Joyfully Accept
                        </span>
                        <span className="font-eb-garamond font-normal text-[#806547] text-[clamp(13px,1.4cqw,18px)]">
                          We&apos;ll be there!
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAttendance("no")}
                      className={`min-h-[76px] px-[10px] @md:px-[18px] py-2 rounded-[6px] flex items-center gap-[8px] @md:gap-[14px] text-left cursor-pointer transition-all ${
                        attendance === "no"
                          ? "bg-[#f7e6bd] border-[1.5px] border-[#a4742d] shadow-xs"
                          : "bg-[#fffcf4] border border-[#d7bd89] hover:border-[#b6863d]"
                      }`}
                    >
                      <img
                        src={
                          attendance === "no"
                            ? "/images/temple-invitation/radio-selected.svg"
                            : "/images/temple-invitation/radio-unselected.svg"
                        }
                        alt=""
                        className="w-[14px] h-[14px] @md:w-[16px] @md:h-[16px] shrink-0"
                      />
                      <div className="flex flex-col leading-[1.2]">
                        <span className="font-eb-garamond font-medium text-[#52371f] text-[clamp(16px,1.8cqw,23px)]">
                          Regretfully Decline
                        </span>
                        <span className="font-eb-garamond font-normal text-[#806547] text-[clamp(13px,1.4cqw,18px)]">
                          Sending our wishes
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Message for the Couple */}
                <div className="flex flex-col gap-[8px]">
                  <label
                    htmlFor="temple-rsvp-wishes"
                    className="font-eb-garamond font-medium text-[#52371f] text-[clamp(17px,1.5cqw,20px)] leading-[1.2]"
                  >
                    A message for the couple (optional)
                  </label>
                  <textarea
                    id="temple-rsvp-wishes"
                    rows={4}
                    value={rsvpWishes}
                    onChange={(e) => setRsvpWishes(e.target.value)}
                    placeholder="Leave your wishes here..."
                    className="w-full bg-[#fffcf4] border border-[#c39b5a] rounded-[5px] px-[16px] py-[12px] font-eb-garamond text-[#52371f] placeholder-[#806547] text-[clamp(17px,1.5cqw,20px)] focus:outline-none focus:border-[#80591f] resize-none"
                  />
                </div>

                {rsvpError && (
                  <p className="font-eb-garamond text-sm text-red-700 text-center">{rsvpError}</p>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmittingRsvp}
                  className="w-full h-[56px] bg-gradient-to-r from-[#7a1c14] via-[#96241b] to-[#7a1c14] hover:brightness-110 disabled:opacity-60 rounded-[5px] border border-[#e3b95c] flex items-center justify-center font-eb-garamond font-semibold text-[#fff7e5] text-[clamp(16px,1.5cqw,19px)] tracking-[1.1px] uppercase cursor-pointer transition-all shadow-[0_6px_16px_rgba(122,28,20,0.3)]"
                >
                  {isSubmittingRsvp ? "SENDING..." : "SEND MY RESPONSE"}
                </button>

                <p className="font-eb-garamond italic font-normal text-[#806547] text-[clamp(16px,1.5cqw,20px)] text-center">
                  Thank you for being part of our special day ♡
                </p>

                {rsvpPhone && (
                  <div className="pt-2 border-t border-[#d7bd89]/60 flex justify-center">
                    <a
                      href={`tel:${rsvpPhone.replace(/[^0-9+]/g, "")}`}
                      className="inline-flex items-center gap-1.5 font-eb-garamond text-[#7a1c14] hover:text-[#4a2605] text-base transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>RSVP Contact: {rsvpPhone}</span>
                    </a>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Subtle Varnam Attribution Footer */}
      <div className="w-full bg-[#f7e7c4] border-t border-[#d7bd89]/60 py-2">
        <CreatedByVarnam theme="light" />
      </div>

      {/* Photo Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              src={lightboxPhoto}
              alt="Couple Gallery"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-[92vw] object-contain rounded-lg border-4 border-white shadow-2xl cursor-default"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
