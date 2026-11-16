"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TemplateData,
  getNameFontSizeClass,
  getCoupleFooterFontSizeClass,
  getVenueMapUrls,
  getTemplateTimelineEvents,
} from "@/lib/templates";
import {
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Phone,
  Navigation,
  ExternalLink,
  Heart,
  Volume2,
  VolumeX,
} from "lucide-react";
import CreatedByVarnam from "@/components/CreatedByVarnam";
import ScratchHeartCard from "@/components/ScratchHeartCard";
import RoyalWeddingTimeline from "@/components/RoyalWeddingTimeline";

// ============================================================================
// 1. FLOATING 3D LAVENDER PETALS, WISTERIA BLOSSOMS & GOLD SPARKLES OVERLAY
// ============================================================================
const LavenderClassicPetalsOverlay = () => {
  const petals = [
    { id: 1, left: "7%", delay: "0s", duration: "11s", size: 16, anim: "anim-falling-petal-1", type: "wisteria" },
    { id: 2, left: "23%", delay: "2.4s", duration: "13.5s", size: 15, anim: "anim-falling-petal-2", type: "goldPetal" },
    { id: 3, left: "41%", delay: "0.6s", duration: "10.5s", size: 17, anim: "anim-falling-petal-1", type: "purplePeony" },
    { id: 4, left: "62%", delay: "3.5s", duration: "12s", size: 16, anim: "anim-falling-petal-2", type: "leafStrand" },
    { id: 5, left: "78%", delay: "1.2s", duration: "14s", size: 18, anim: "anim-falling-petal-1", type: "wisteria" },
    { id: 6, left: "91%", delay: "4.1s", duration: "11.8s", size: 15, anim: "anim-falling-petal-2", type: "jasmine" },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
      {petals.map((p) => (
        <div
          key={p.id}
          style={{
            left: p.left,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
          className={`absolute ${p.anim}`}
        >
          {p.type === "wisteria" ? (
            <svg
              width={p.size}
              height={p.size * 1.35}
              viewBox="0 0 20 28"
              className="drop-shadow-[0_2px_6px_rgba(147,51,234,0.45)]"
            >
              <path
                d="M10 0 C16 6 20 15 18 21 C16 27 4 27 2 21 C0 15 4 6 10 0 Z"
                fill="url(#wisteriaGrad)"
              />
            </svg>
          ) : p.type === "purplePeony" ? (
            <svg
              width={p.size}
              height={p.size * 1.3}
              viewBox="0 0 20 26"
              className="drop-shadow-[0_2px_6px_rgba(107,33,168,0.55)]"
            >
              <path
                d="M10 0 C17 5 21 14 18 20 C15 26 5 26 2 20 C-1 14 3 5 10 0 Z"
                fill="url(#purplePeonyGrad)"
              />
            </svg>
          ) : p.type === "goldPetal" ? (
            <svg
              width={p.size}
              height={p.size * 1.3}
              viewBox="0 0 20 26"
              className="drop-shadow-[0_2px_6px_rgba(212,175,55,0.45)]"
            >
              <path
                d="M10 0 C16 5 20 14 18 20 C16 26 4 26 2 20 C0 14 4 5 10 0 Z"
                fill="url(#lavenderGoldGrad)"
              />
            </svg>
          ) : p.type === "leafStrand" ? (
            <svg
              width={p.size}
              height={p.size * 1.4}
              viewBox="0 0 18 26"
              className="drop-shadow-[0_2px_5px_rgba(21,128,61,0.4)]"
            >
              <path
                d="M9 0 C16 7 17 18 9 26 C1 18 2 7 9 0 Z"
                fill="url(#lavenderLeafGrad)"
              />
            </svg>
          ) : (
            <svg
              width={p.size}
              height={p.size * 1.25}
              viewBox="0 0 20 25"
              className="drop-shadow-[0_2px_6px_rgba(255,255,255,0.4)]"
            >
              <path
                d="M10 0 C15 5 19 13 17 19 C15 25 5 25 3 19 C1 13 5 5 10 0 Z"
                fill="url(#lavenderJasmineGrad)"
              />
            </svg>
          )}
        </div>
      ))}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <linearGradient id="wisteriaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3e8ff" />
            <stop offset="45%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
          <linearGradient id="purplePeonyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e9d5ff" />
            <stop offset="50%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>
          <linearGradient id="lavenderGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff2b2" />
            <stop offset="50%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#9a6b1f" />
          </linearGradient>
          <linearGradient id="lavenderLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bbf7d0" />
            <stop offset="50%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
          <linearGradient id="lavenderJasmineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#fdf4ff" />
            <stop offset="100%" stopColor="#f3e8ff" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

// ============================================================================
// 2. ORNAMENTAL GOLD FILIGREE DIVIDERS & SECTION SEAMS
// ============================================================================
const GoldDivider = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`}>
    <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent via-[#eed57c] to-transparent" />
    <span className="text-[#eed57c] text-xs">❖</span>
    <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-l from-transparent via-[#eed57c] to-transparent" />
  </div>
);

const SectionVignette = ({ hasSeam = true }: { hasSeam?: boolean }) => (
  <>
    {/* Top shadow fade-in */}
    <div className="absolute inset-x-0 top-0 h-24 sm:h-32 bg-gradient-to-b from-[#12031c]/80 via-[#12031c]/30 to-transparent pointer-events-none z-10" />
    {/* Bottom shadow fade-out */}
    <div className="absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-[#12031c]/80 via-[#12031c]/30 to-transparent pointer-events-none z-10" />
    {/* Hairline gold transition seam */}
    {hasSeam && (
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center pointer-events-none">
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#eed57c]/45 to-transparent" />
        <span className="absolute px-2.5 py-0.5 rounded-full bg-[#1b0629]/90 border border-[#eed57c]/50 text-[8px] text-[#eed57c] font-bilgin shadow-sm">
          ❖
        </span>
      </div>
    )}
  </>
);

// ============================================================================
// 3. MAIN TEMPLATE COMPONENT: LAVENDER CLASSIC
// ============================================================================
export default function LavenderClassicTemplate({
  data,
  isPreview = false,
}: {
  data: TemplateData;
  isPreview?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Names & custom copy
  const bride = data.bride_name || "Ananya";
  const groom = data.groom_name || "Siddharth";
  const quote =
    data.quote ||
    "Two souls united amidst royal wisteria blossoms and sacred blessings, embarking on an eternal auspicious journey together.";
  const familyNames = data.family_names || "The Sundararajan & Ranganathan Families";
  const rsvpPhone = data.rsvp_phone || "+91 98401 23456";
  const venueName =
    data.wedding_venue && data.wedding_venue.includes(",")
      ? data.wedding_venue.split(",")[0].trim()
      : data.wedding_venue || "The Leela Palace Courtyard";
  const venueAddress =
    data.wedding_venue && data.wedding_venue.includes(",")
      ? data.wedding_venue.split(",").slice(1).join(",").trim()
      : "MRC Nagar, Adyar Seaface, Chennai, Tamil Nadu - 600028";

  // Music Player
  const [isPlaying, setIsPlaying] = useState(false);
  const musicUrl =
    data.music_url ||
    "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3";

  useEffect(() => {
    if (!audioRef.current && musicUrl) {
      audioRef.current = new Audio(musicUrl);
      audioRef.current.loop = true;
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [musicUrl]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  // Hydration-Safe Date Parsing
  const parseDate = (dateStr?: string) => {
    try {
      if (!dateStr) throw new Error();
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) throw new Error();
      return {
        day: d.getDate(),
        month: d.toLocaleString("en-US", { month: "long" }).toUpperCase(),
        year: d.getFullYear(),
        weekday: d.toLocaleString("en-US", { weekday: "long" }),
        time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        raw: d,
      };
    } catch {
      return {
        day: 28,
        month: "NOVEMBER",
        year: 2026,
        weekday: "Saturday",
        time: "08:42 AM",
        raw: new Date("2026-11-28T08:42:00"),
      };
    }
  };

  const weddingDateInfo = useMemo(() => parseDate(data.wedding_date), [data.wedding_date]);

  // Smooth scroll progress for hero reveal
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let scrollParent: HTMLElement | Window = window;
    let node = containerRef.current?.parentElement;
    while (node) {
      const style = window.getComputedStyle(node);
      if (style.overflowY === "auto" || style.overflowY === "scroll") {
        scrollParent = node;
        break;
      }
      node = node.parentElement;
    }

    const handleScroll = () => {
      let currentScroll = 0;
      if (scrollParent === window) {
        currentScroll = window.scrollY;
      } else {
        currentScroll = (scrollParent as HTMLElement).scrollTop;
      }
      const progress = Math.min(1, Math.max(0, currentScroll / 260));
      setScrollProgress(progress);
    };

    scrollParent.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => scrollParent.removeEventListener("scroll", handleScroll);
  }, []);

  // Countdown timer logic
  const [timeLeft, setTimeLeft] = useState({
    days: 64,
    hours: 14,
    minutes: 32,
    seconds: 45,
  });

  const targetTimestamp = weddingDateInfo.raw.getTime();

  useEffect(() => {
    const calculateTime = () => {
      const now = Date.now();
      const diff = targetTimestamp - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [targetTimestamp]);

  // Interactive Scratch Card State
  const [isScratched, setIsScratched] = useState(false);

  // Moments Slideshow State
  const momentsList = useMemo(() => {
    if (data.slideshow_images) {
      return data.slideshow_images.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=900",
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900",
      "https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&q=80&w=900",
    ];
  }, [data.slideshow_images]);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Touch swipe support for photo fan carousel
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) {
      setActivePhotoIdx((prev) => (prev + 1) % momentsList.length);
    } else if (diff < -50) {
      setActivePhotoIdx((prev) => (prev - 1 + momentsList.length) % momentsList.length);
    }
    touchStartX.current = null;
  };

  // RSVP Form States
  const [rsvpStatus, setRsvpStatus] = useState<"none" | "attending" | "declined">("none");
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState("2");
  const [rsvpSaved, setRsvpSaved] = useState(false);

  // Venue Maps URLs
  const { searchUrl: mapsUrl } = getVenueMapUrls(
    data.gmap_coordinates,
    data.wedding_venue,
    venueAddress || venueName
  );
  const navigateUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    data.wedding_venue || venueName
  )}`;

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-screen bg-[#110419] text-[#fff9e6] flex flex-col items-center justify-start overflow-x-hidden selection:bg-[#eed57c] selection:text-[#1c0f05]"
      style={{
        backgroundImage: "radial-gradient(ellipse at 50% 0%, #2b0e3e 0%, #110419 65%, #08010d 100%)",
      }}
    >
      {/* Floating Ambient Lavender, Wisteria & Gold Petals Overlay */}
      <LavenderClassicPetalsOverlay />

      {/* Floating Audio Toggle Button */}
      <button
        type="button"
        aria-label={isPlaying ? "Mute Background Music" : "Play Background Music"}
        onClick={toggleMusic}
        className="fixed top-5 right-5 z-40 w-11 h-11 rounded-full bg-[#200730]/85 border-2 border-[#eed57c] shadow-[0_4px_20px_rgba(147,51,234,0.45)] backdrop-blur-md flex items-center justify-center text-[#eed57c] hover:bg-[#340c4e] transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        {isPlaying ? (
          <Volume2 className="w-5 h-5 animate-pulse" />
        ) : (
          <VolumeX className="w-5 h-5 opacity-70" />
        )}
      </button>

      {/* Main Unified Responsive Mobile & Tablet Template Container */}
      <div className="relative w-full max-w-[440px] md:max-w-[580px] lg:max-w-[440px] shadow-[0_0_90px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col">
        {/* ===================================================================== */}
        {/* 1. HERO SECTION: ROYAL LAVENDER WISTERIA PALACE ARCHWAY               */}
        {/* ===================================================================== */}
        <section className="relative w-full aspect-[9/16] min-h-[660px] overflow-hidden flex flex-col items-center justify-between text-center pt-6 pb-4 px-4 bg-cover bg-center">
          {/* Background Image: The royal archway with subtle parallax zoom */}
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none transition-transform duration-500 will-change-transform"
            style={{
              backgroundImage: "url('/images/lavender-classic/hero.jpg')",
              transform: `scale(${1 + scrollProgress * 0.08})`,
              transformOrigin: "50% 25%",
            }}
          />

          {/* 3D Hanging Wisteria Strands in Foreground (Top Corners) with Realistic Swaying */}
          <div
            className="absolute -top-3 -left-6 w-32 sm:w-36 pointer-events-none z-25 drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)] opacity-95 transition-transform duration-300"
            style={{
              transform: `translateY(${scrollProgress * 20}px) rotate(-3deg)`,
            }}
          >
            <img
              src="/images/lavender-classic/wisteria_strand_3d.png"
              alt="Hanging Wisteria Strand"
              className="w-full h-auto object-contain"
            />
          </div>

          <div
            className="absolute -top-3 -right-6 w-32 sm:w-36 pointer-events-none z-25 drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)] opacity-95 transition-transform duration-300"
            style={{
              transform: `translateY(${scrollProgress * 20}px) scaleX(-1) rotate(-3deg)`,
            }}
          >
            <img
              src="/images/lavender-classic/wisteria_strand_3d.png"
              alt="Hanging Wisteria Strand"
              className="w-full h-auto object-contain"
            />
          </div>

          {/* Top Subtle Shade for header contrast */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1b0528]/50 via-transparent to-transparent pointer-events-none" />

          {/* Top Header Badge: Centered below Archway Apex */}
          <div
            className="relative z-20 flex flex-col items-center transition-all duration-300 pt-28 sm:pt-32"
            style={{
              opacity: Math.max(0, 1 - scrollProgress * 1.5),
              transform: `translateY(${16 - scrollProgress * 25}px)`,
            }}
          >
            <div className="flex items-center justify-center gap-2 mb-1 text-[#8c5d19]">
              <div className="w-8 h-[1px] bg-gradient-to-r from-transparent via-[#a87422] to-[#a87422]" />
              <span className="text-xs text-[#a87422]">❖</span>
              <div className="w-8 h-[1px] bg-gradient-to-l from-transparent via-[#a87422] to-[#a87422]" />
            </div>
            <h2 className="font-bilgin text-sm sm:text-base tracking-[0.32em] text-[#340b45] uppercase font-bold drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]">
              AN AUSPICIOUS CELEBRATION
            </h2>
            <span className="font-bilgin text-xs sm:text-sm tracking-[0.28em] text-[#8c5d19] uppercase font-semibold mt-0.5 drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]">
              SHUBHA VIVAHA MUHURTHAM
            </span>
          </div>

          {/* Center Couple Names: Floating Directly on Open Lavender Canvas, Royal Amethyst & Gold Contrast */}
          <div
            className="relative z-20 w-full max-w-[360px] flex flex-col items-center my-auto py-2 px-4 transition-all duration-300"
            style={{
              opacity: Math.max(0, 1 - scrollProgress * 1.6),
              transform: `translateY(-${scrollProgress * 40}px)`,
            }}
          >
            <p className="font-bilgin text-xs sm:text-sm md:text-base tracking-[0.34em] text-[#5c1c73] uppercase font-bold mb-2 drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]">
              WE ARE GETTING MARRIED
            </p>

            {/* Bride Name - Rich Imperial Deep Amethyst for Contrast on Lavender Canvas */}
            <h1
              className={`font-runiga ${getNameFontSizeClass(
                bride
              )} font-bold text-[#2d0938] uppercase drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)] max-w-full break-words text-center px-2 transition-all duration-300`}
            >
              {bride}
            </h1>

            {/* Weds Divider */}
            <div className="flex items-center justify-center gap-3 my-1.5 w-full">
              <div className="h-[1.5px] w-12 bg-gradient-to-r from-transparent via-[#a87422] to-transparent" />
              <span className="font-meliding text-5xl sm:text-6xl md:text-7xl text-[#7a2896] italic drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]">
                weds
              </span>
              <div className="h-[1.5px] w-12 bg-gradient-to-l from-transparent via-[#a87422] to-transparent" />
            </div>

            {/* Groom Name */}
            <h1
              className={`font-runiga ${getNameFontSizeClass(
                groom
              )} font-bold text-[#2d0938] uppercase drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)] max-w-full break-words text-center px-2 transition-all duration-300`}
            >
              {groom}
            </h1>

            <div className="mt-3 text-[#8c5d19] text-xs sm:text-sm font-bilgin tracking-[0.26em] uppercase font-bold drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
              ❖ ROYAL WEDDING CELEBRATION ❖
            </div>
          </div>

          {/* Bottom Floating Scroll Indicator */}
          <div
            className="relative z-20 flex flex-col items-center gap-1 transition-opacity duration-300 pb-1"
            style={{ opacity: Math.max(0, 1 - scrollProgress * 2) }}
          >
            <span className="text-xs sm:text-[13px] tracking-[0.3em] text-[#4a135e] uppercase font-bold font-bilgin drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]">
              SCROLL TO CELEBRATE
            </span>
            <div className="w-4 h-6 rounded-full border border-[#8c5d19] bg-white/40 flex items-start justify-center p-1 shadow-md">
              <div className="w-1 h-2 rounded-full bg-[#5c1c73] animate-bounce" />
            </div>
          </div>

          {/* Bottom Seam */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#110419] via-[#110419]/50 to-transparent pointer-events-none z-15" />
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center pointer-events-none">
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#eed57c]/60 to-transparent" />
            <span className="absolute px-2.5 py-0.5 rounded-full bg-[#1b0629] border border-[#eed57c]/60 text-[8px] text-[#eed57c] font-bilgin shadow-sm">
              ❖
            </span>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* 2. QUOTE SECTION: PASTEL LAVENDER MARBLE & 3D PEONY EMBLEM            */}
        {/* ===================================================================== */}
        <section
          className="relative w-full aspect-[9/16] min-h-[660px] text-center flex flex-col items-center justify-center px-5 bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/quote_lavender.jpg')",
          }}
        >
          <SectionVignette />

          {/* 3D Hanging Wisteria Accent at Corner */}
          <div className="absolute top-0 right-0 w-28 sm:w-32 pointer-events-none z-12 drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
            <img
              src="/images/lavender-classic/wisteria_strand_3d.png"
              alt="Wisteria Strand"
              className="w-full h-auto object-contain opacity-90"
            />
          </div>

          {/* Dark luxury readability veil */}
          <div className="absolute inset-0 bg-black/45 pointer-events-none" />

          {/* Quote Content Card */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-15 flex flex-col items-center justify-center text-center px-5 py-6 max-w-[370px] sm:max-w-[410px] rounded-3xl bg-[#1d062b]/85 backdrop-blur-md border border-[#eed57c]/50 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
          >
            {/* Top 3D Purple Flower Emblem */}
            <div className="w-16 h-16 -mt-8 mb-2 drop-shadow-[0_8px_20px_rgba(147,51,234,0.6)]">
              <img
                src="/images/lavender-classic/purple_flower_3d.png"
                alt="3D Purple Flower"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Top Invocation Header in Radiant Gold */}
            <span className="font-bilgin text-sm sm:text-base tracking-[0.3em] text-[#fff2b2] uppercase font-bold mb-1.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              ✦ SACRED BLESSINGS &amp; INVOCATION ✦
            </span>

            {/* Sacred Marriage Verse */}
            <h2 className="font-runiga text-3xl sm:text-4xl md:text-5xl text-[#fff9e6] font-bold leading-snug tracking-wide drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] my-2">
              &ldquo;United by destiny,
              <br />
              blessed by grace.&rdquo;
            </h2>

            {/* Gold Filigree Line */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-20 h-[1.5px] bg-gradient-to-r from-transparent via-[#eed57c] to-transparent my-3.5"
            />

            {/* Custom Quote */}
            <p className="font-bilgin text-base sm:text-lg md:text-xl text-[#f3e8ff] leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] font-medium italic max-w-[340px]">
              {quote}
            </p>

            {/* Welcoming Parents & Families Note */}
            {familyNames && (
              <div className="mt-4 pt-3 border-t border-[#eed57c]/40 w-full max-w-[280px]">
                <span className="text-xs sm:text-sm font-bilgin tracking-widest text-[#eed57c] uppercase font-bold block mb-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                  With Heartfelt Blessings
                </span>
                <p className="font-runiga text-sm sm:text-base md:text-lg font-bold text-[#faedd0] font-bold tracking-wider leading-snug drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                  {familyNames}
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 mt-3.5 text-[#eed57c] drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
              <div className="w-8 h-[1px] bg-current" />
              <span className="text-xs">❖</span>
              <div className="w-8 h-[1px] bg-current" />
            </div>
          </motion.div>
        </section>

        {/* ===================================================================== */}
        {/* 3. DATE TO SCRATCH SECTION: ROYAL SILK SATIN & WAX SEAL REVEAL        */}
        {/* ===================================================================== */}
        <section
          className="relative w-full aspect-[9/16] min-h-[660px] text-center flex flex-col items-center justify-center bg-cover bg-center overflow-hidden select-none px-4"
          style={{
            backgroundImage: "url('/images/lavender-classic/date_lavender.jpg')",
          }}
        >
          <SectionVignette />

          {/* 3D Hanging Wisteria Accent at Left */}
          <div className="absolute top-0 left-0 w-28 sm:w-32 pointer-events-none z-12 drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
            <img
              src="/images/lavender-classic/wisteria_strand_3d.png"
              alt="Wisteria Strand"
              className="w-full h-auto object-contain opacity-90"
            />
          </div>

          {/* Golden Wax Seal on Warm Ivory Parchment Card */}
          <ScratchHeartCard
            weddingDateInfo={weddingDateInfo}
            venueName={venueName}
            templateType="classic"
            isScratched={isScratched}
            setIsScratched={setIsScratched}
            title="Save the Date"
          />
        </section>

        {/* ===================================================================== */}
        {/* 4. COUNTDOWN TIMER: PALACE HALL & 3D PURPLE BLOSSOMS                  */}
        {/* ===================================================================== */}
        <section
          className="relative w-full aspect-[9/16] min-h-[660px] text-center flex flex-col items-center justify-center px-6 bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/count_lavender.jpg')",
          }}
        >
          <SectionVignette />

          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-15 w-full max-w-[330px] flex flex-col items-center py-6 px-4 rounded-3xl bg-[#1e072b]/88 backdrop-blur-md border border-[#eed57c]/60 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
          >
            {/* 3D Purple Flower Top Ornament */}
            <div className="w-14 h-14 -mt-10 mb-1 drop-shadow-[0_6px_16px_rgba(147,51,234,0.6)]">
              <img
                src="/images/lavender-classic/purple_flower_3d.png"
                alt="3D Flower"
                className="w-full h-full object-contain"
              />
            </div>

            <span className="font-bilgin text-xs sm:text-sm tracking-[0.28em] text-[#eed57c] uppercase font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">✦ AUSPICIOUS MUHURTHAM ✦
            </span>
            <h3 className="font-runiga text-3xl sm:text-4xl md:text-5xl text-[#fff2b2] tracking-[0.2em] uppercase font-bold mt-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">Counting Down</h3>
            <span className="font-bilgin text-sm sm:text-base tracking-[0.24em] font-bold text-[#e9d5ff] uppercase font-semibold mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
              To Eternal Togetherness
            </span>
            <GoldDivider className="my-2.5 opacity-90" />

            {/* Countdown Grid */}
            <div className="grid grid-cols-2 gap-2.5 w-full mt-2">
              {[
                { label: "DAYS", value: timeLeft.days },
                { label: "HOURS", value: timeLeft.hours },
                { label: "MINUTES", value: timeLeft.minutes },
                { label: "SECONDS", value: timeLeft.seconds },
              ].map((unit, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20, scale: 0.92 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: 0.1 + idx * 0.08, ease: "easeOut" }}
                  className="py-3.5 px-2 rounded-2xl bg-[#2a0c3b]/90 border border-[#eed57c]/45 shadow-[0_10px_25px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#eed57c] to-transparent" />
                  <span className="font-runiga text-5xl sm:text-6xl font-bold text-[#fff9e6] tabular-nums leading-none">
                    {String(unit.value).padStart(2, "0")}
                  </span>
                  <span className="font-bilgin text-xs sm:text-sm tracking-[0.22em] text-[#eed57c] uppercase font-bold mt-1.5 text-center">
                    {unit.label}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 px-4 py-1.5 rounded-full bg-[#12031c]/90 border border-[#eed57c]/50 text-center shadow-md">
              <span className="font-bilgin text-xs sm:text-sm font-semibold text-[#faedd0] font-semibold tracking-wider">{weddingDateInfo.weekday}, {weddingDateInfo.day} {weddingDateInfo.month} · {weddingDateInfo.time}
              </span>
            </div>
          </motion.div>
        </section>

        {/* ===================================================================== */}
        {/* 5. PROGRAM TIMELINE: ROLLED PARCHMENT & PURPLE WISTERIA               */}
        {/* ===================================================================== */}
        <section
          className="relative w-full min-h-[820px] sm:min-h-[860px] text-center flex flex-col items-center justify-between px-4 bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/timeline_lavender.jpg')",
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
          }}
        >
          <SectionVignette />

          {/* 3D Flower Strand Frame */}
          <div className="absolute top-4 -left-6 w-28 pointer-events-none z-12 drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
            <img
              src="/images/lavender-classic/wisteria_strand_3d.png"
              alt="Wisteria Strand"
              className="w-full h-auto object-contain opacity-90"
            />
          </div>

          <RoyalWeddingTimeline
            eyebrow="AUSPICIOUS TIMINGS"
            title="Wedding Program"
            events={getTemplateTimelineEvents(data, venueName)}
          />
        </section>

        {/* ===================================================================== */}
        {/* 6. SWEET MOMENTS: 3D PHOTO FAN CAROUSEL (SLIDESHOW)                   */}
        {/* ===================================================================== */}
        <section
          className="relative w-full aspect-[9/16] min-h-[660px] text-center flex flex-col items-center justify-center px-4 bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/slideshow_lavender.jpg')",
          }}
        >
          <SectionVignette />
          {/* Subtle dark backdrop for photo carousel legibility */}
          <div className="absolute inset-0 bg-black/45 pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex flex-col items-center z-15"
          >
            <span className="font-bilgin text-xs sm:text-sm tracking-[0.28em] text-[#eed57c] uppercase font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">✦ CHERISHED GLIMPSES ✦
            </span>
            <h2 className="font-runiga text-3xl sm:text-4xl md:text-5xl text-[#fff2b2] tracking-[0.18em] uppercase font-bold mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">Sweet Moments</h2>
            <p className="font-bilgin italic text-base sm:text-lg md:text-xl text-[#f3e8ff] font-semibold mb-5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">Treasured memories of our journey together</p>

            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative w-full max-w-[370px] sm:max-w-[410px] flex items-center justify-center min-h-[340px] sm:min-h-[370px]"
            >
              {/* Left Photo */}
              <motion.div
                initial={{ opacity: 0, x: -20, rotate: -10 }}
                whileInView={{ opacity: 0.45, x: 0, rotate: -6 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                onClick={() =>
                  setActivePhotoIdx((prev) => (prev - 1 + momentsList.length) % momentsList.length)
                }
                className="absolute left-1 sm:left-2 w-36 sm:w-42 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-[#eed57c]/50 hover:opacity-80 transition cursor-pointer scale-90 z-10 select-none bg-black"
              >
                <img
                  src={momentsList[(activePhotoIdx - 1 + momentsList.length) % momentsList.length]}
                  alt="Moments"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/35" />
              </motion.div>

              {/* Center Featured Photo */}
              <div className="relative z-20 w-60 sm:w-68 aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.85)] border-2 border-[#eed57c] select-none transform hover:scale-[1.02] transition-transform duration-300 bg-black">
                <img
                  src={momentsList[activePhotoIdx]}
                  alt="Couple Moment"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#1b0528]/85 backdrop-blur-md border border-[#eed57c]/60 text-[10px] tracking-widest text-[#eed57c] font-bilgin font-bold">
                  {activePhotoIdx + 1} / {momentsList.length}
                </div>
              </div>

              {/* Right Photo */}
              <motion.div
                initial={{ opacity: 0, x: 20, rotate: 10 }}
                whileInView={{ opacity: 0.45, x: 0, rotate: 6 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                onClick={() => setActivePhotoIdx((prev) => (prev + 1) % momentsList.length)}
                className="absolute right-1 sm:right-2 w-36 sm:w-42 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-[#eed57c]/50 hover:opacity-80 transition cursor-pointer scale-90 z-10 select-none bg-black"
              >
                <img
                  src={momentsList[(activePhotoIdx + 1) % momentsList.length]}
                  alt="Moments"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/35" />
              </motion.div>

              {/* Navigation Chevrons */}
              <button
                type="button"
                aria-label="Previous Photo"
                onClick={() =>
                  setActivePhotoIdx((prev) => (prev - 1 + momentsList.length) % momentsList.length)
                }
                className="absolute left-0 sm:left-1 z-30 w-9 h-9 rounded-full bg-[#1b0528]/85 border border-[#eed57c] text-[#eed57c] flex items-center justify-center hover:bg-[#eed57c] hover:text-black transition shadow-xl cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next Photo"
                onClick={() => setActivePhotoIdx((prev) => (prev + 1) % momentsList.length)}
                className="absolute right-0 sm:right-1 z-30 w-9 h-9 rounded-full bg-[#1b0528]/85 border border-[#eed57c] text-[#eed57c] flex items-center justify-center hover:bg-[#eed57c] hover:text-black transition shadow-xl cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-1.5 justify-center mt-4">
              {momentsList.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Photo ${idx + 1}`}
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    activePhotoIdx === idx
                      ? "w-5 bg-[#eed57c]"
                      : "w-1.5 bg-[#eed57c]/30 hover:bg-[#eed57c]/60"
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </section>

        {/* ===================================================================== */}
        {/* 7. VENUE & GOOGLE MAPS: UNIFIED LUXURY VENUE CARD                     */}
        {/* ===================================================================== */}
        <section
          className="relative w-full min-h-[660px] text-center flex flex-col items-center justify-center px-4 py-12 bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/slideshow_lavender.jpg')",
          }}
        >
          <SectionVignette />
          <div className="absolute inset-0 bg-black/60 pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-15 w-full max-w-[325px] sm:max-w-[345px] flex flex-col items-center"
          >
            <div className="w-full rounded-2xl bg-[#1d062b]/95 backdrop-blur-md border border-[#eed57c]/70 shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-6 flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#eed57c] to-transparent" />

              {/* 3D Flower Accent */}
              <div className="w-14 h-14 -mt-10 mb-2 drop-shadow-[0_6px_16px_rgba(147,51,234,0.6)]">
                <img
                  src="/images/lavender-classic/purple_flower_3d.png"
                  alt="Purple Flower"
                  className="w-full h-full object-contain"
                />
              </div>

              <span className="font-bilgin text-xs sm:text-sm tracking-[0.28em] text-[#eed57c] uppercase font-bold">✦ AUSPICIOUS LOCATION ✦
              </span>
              <h2 className="font-runiga text-3xl sm:text-4xl md:text-5xl text-[#fff2b2] tracking-[0.18em] uppercase font-bold mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">Sacred Venue</h2>
              <GoldDivider className="my-2.5 opacity-90" />

              <div className="w-12 h-12 rounded-full bg-[#3b124d]/80 border border-[#eed57c] flex items-center justify-center my-2 text-[#eed57c] shadow-lg">
                <MapPin className="w-6 h-6 stroke-[1.8]" />
              </div>

              <h3 className="font-runiga text-xl sm:text-2xl md:text-3xl font-bold text-[#fff9e6] mt-2 mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{venueName}</h3>
              <p className="font-bilgin text-base sm:text-lg md:text-xl font-medium text-[#e9d5ff] leading-relaxed mb-5 max-w-[280px] font-medium leading-relaxed">
                {venueAddress}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2.5 w-full">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#eed57c] via-[#f5e6a8] to-[#c59a3f] text-[#1c0f05] font-bilgin text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition shadow-[0_4px_16px_rgba(238,213,124,0.4)]"
                >
                  <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                  <span>Open in Google Maps</span>
                </a>

                <a
                  href={navigateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#2e0b42] text-[#fff2b2] border border-[#eed57c]/50 font-bilgin text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#3f1059] active:scale-98 transition shadow-md"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Driving Directions</span>
                </a>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ===================================================================== */}
        {/* 8. BLESSINGS & RSVP: LUXURY INTERACTIVE RSVP CARD                     */}
        {/* ===================================================================== */}
        <section
          className="relative w-full min-h-[680px] text-center flex flex-col items-center justify-center px-4 py-12 bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/quote_lavender.jpg')",
          }}
        >
          <SectionVignette />
          <div className="absolute inset-0 bg-black/65 pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-15 w-full max-w-[315px] sm:max-w-[335px] flex flex-col items-center"
          >
            <div className="w-full rounded-2xl bg-[#1d062b]/95 backdrop-blur-md border-2 border-[#eed57c]/75 shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-5 flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#eed57c] to-transparent" />

              <span className="font-bilgin text-xs sm:text-sm tracking-[0.28em] text-[#eed57c] uppercase font-bold">✦ WARM WISHES ✦
              </span>
              <h2 className="font-runiga text-3xl sm:text-4xl md:text-5xl text-[#fff2b2] tracking-[0.18em] uppercase font-bold mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">Blessings &amp; RSVP</h2>
              <GoldDivider className="my-2 opacity-90" />
              <p className="font-bilgin text-base sm:text-lg md:text-xl font-medium italic text-[#f3e8ff] mb-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)] font-medium italic">
                Please grace our celebration with your presence &amp; blessings
              </p>

              {rsvpSaved ? (
                <div className="p-4 rounded-xl bg-black/75 border border-[#eed57c]/60 text-center w-full shadow-lg">
                  <div className="w-10 h-10 rounded-full bg-[#eed57c]/20 border-2 border-[#eed57c] flex items-center justify-center mx-auto mb-2 text-[#eed57c] shadow-md">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                  <h4 className="font-runiga text-lg sm:text-xl font-bold text-[#fff2b2] uppercase tracking-wider font-bold">
                    {rsvpStatus === "attending" ? "Thank You!" : "Response Received"}
                  </h4>
                  <p className="font-bilgin text-base sm:text-lg text-[#faedd0] mt-2 leading-relaxed font-medium">
                    {rsvpStatus === "attending"
                      ? "We eagerly look forward to celebrating with you and receiving your heartfelt blessings."
                      : "Thank you for sending your warm wishes and blessings."}
                  </p>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-3">
                  <div className="grid grid-cols-2 gap-2.5 w-full">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("attending")}
                      className={`py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 font-bilgin text-xs sm:text-sm font-bold uppercase tracking-wider py-3 transition-all duration-200 cursor-pointer shadow-md ${
                        rsvpStatus === "attending"
                          ? "bg-gradient-to-r from-[#eed57c] to-[#c59a3f] text-[#1c0f05] border-2 border-white ring-2 ring-[#eed57c]/50 scale-[1.02]"
                          : "bg-[#2d0a3d] text-[#faedd0] hover:bg-[#3f1054] border border-[#eed57c]/50"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Attending</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRsvpStatus("declined")}
                      className={`py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 font-bilgin text-xs sm:text-sm font-bold uppercase tracking-wider py-3 transition-all duration-200 cursor-pointer shadow-md ${
                        rsvpStatus === "declined"
                          ? "bg-[#6b0b23] text-[#ffe4e6] border-2 border-[#f87171] ring-2 ring-[#f87171]/40 scale-[1.02]"
                          : "bg-[#2d0a3d] text-[#faedd0]/80 hover:bg-[#3f1054] border border-[#eed57c]/50"
                      }`}
                    >
                      <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Declining</span>
                    </button>
                  </div>

                  {rsvpStatus !== "none" && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full space-y-3 text-left mt-1"
                    >
                      <div>
                        <label className="block text-[11px] tracking-[0.2em] font-bilgin text-xs sm:text-sm text-[#eed57c] uppercase font-bold mb-1 tracking-[0.2em]">
                          Guest / Family Name
                        </label>
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="e.g. Sundaram & Family"
                          className="w-full px-3 py-2 rounded-xl bg-black/80 border-2 border-[#eed57c]/50 text-sm text-[#fff9e6] placeholder-[#faedd0]/50 font-bilgin text-base focus:outline-none focus:border-[#eed57c] focus:ring-1 focus:ring-[#eed57c]"
                        />
                      </div>

                      {rsvpStatus === "attending" && (
                        <div>
                          <label className="block text-[11px] tracking-[0.2em] font-bilgin text-xs sm:text-sm text-[#eed57c] uppercase font-bold mb-1 tracking-[0.2em]">
                            Number of Guests
                          </label>
                          <select
                            value={guestCount}
                            onChange={(e) => setGuestCount(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-[#240833] border-2 border-[#eed57c]/50 text-sm text-[#fff9e6] font-bilgin text-base focus:outline-none focus:border-[#eed57c]"
                          >
                            <option value="1">1 Guest</option>
                            <option value="2">2 Guests</option>
                            <option value="3">3 Guests</option>
                            <option value="4+">Family (4+ Guests)</option>
                          </select>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setRsvpSaved(true)}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#eed57c] via-[#f5e6a8] to-[#c59a3f] text-[#1c0f05] font-bilgin text-xs sm:text-sm uppercase font-bold tracking-[0.22em] py-3 hover:brightness-110 active:scale-98 transition shadow-[0_4px_16px_rgba(238,213,124,0.4)] cursor-pointer mt-1"
                      >
                        Confirm RSVP
                      </button>
                    </motion.div>
                  )}

                  {rsvpPhone && (
                    <div className="pt-2 border-t border-[#eed57c]/30 w-full flex items-center justify-center">
                      <a
                        href={`tel:${rsvpPhone.replace(/[^0-9+]/g, "")}`}
                        className="inline-flex items-center gap-1.5 text-xs text-[#eed57c] hover:text-[#fff2b2] font-semibold transition"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span className="font-bilgin text-xs sm:text-sm font-semibold tracking-wider">RSVP Helpline: {rsvpPhone}</span>
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </section>

        {/* ===================================================================== */}
        {/* 9. FOOTER & SIGN-OFF: (FOOTER-LAVENDER)                               */}
        {/* ===================================================================== */}
        <footer
          className="relative w-full aspect-[9/16] min-h-[660px] text-center flex flex-col items-center justify-start pt-14 sm:pt-16 pb-6 px-4 bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: "url('/images/lavender-classic/footer_lavender.jpg')",
          }}
        >
          {/* Subtle top vignette */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#110419]/80 to-transparent pointer-events-none z-10" />

          {/* 3D Corner Floral Highlights */}
          <div className="absolute bottom-0 left-0 w-32 sm:w-36 pointer-events-none z-10 opacity-80">
            <img
              src="/images/lavender-classic/corner_flower_left.png"
              alt="Floral Corner"
              className="w-full h-auto object-contain"
            />
          </div>
          <div className="absolute bottom-0 right-0 w-32 sm:w-36 pointer-events-none z-10 opacity-80">
            <img
              src="/images/lavender-classic/corner_flower_right.png"
              alt="Floral Corner"
              className="w-full h-auto object-contain"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-15 w-full max-w-[325px] flex flex-col items-center px-4 py-5 rounded-3xl bg-[#1b0629]/80 backdrop-blur-md border border-[#eed57c]/50 shadow-[0_16px_50px_rgba(0,0,0,0.85)]"
          >
            <div className="relative w-22 h-22 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[#eed57c] shadow-[0_8px_25px_rgba(0,0,0,0.85)] mb-2.5 p-1 bg-gradient-to-tr from-[#d4af37] via-[#fff2b2] to-[#8f6018]">
              <div className="w-full h-full rounded-full overflow-hidden bg-black">
                <img
                  src={momentsList[0] || "/images/lavender-classic/hero.jpg"}
                  alt={`${bride} & ${groom}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <span className="font-bilgin text-sm sm:text-base tracking-[0.28em] text-[#eed57c] block mb-1 uppercase font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">LOVE • TRADITION • ETERNITY</span>
            <h4
              className={`font-meliding ${getCoupleFooterFontSizeClass(
                bride,
                groom
              )} text-[#fff9e6] drop-shadow-[0_3px_12px_rgba(0,0,0,0.9)] max-w-full break-words text-center px-2 transition-all duration-300`}
            >
              {bride} &amp; {groom}
            </h4>

            <div className="flex items-center justify-center gap-2 my-1.5 text-[#eed57c]">
              <div className="w-8 h-[1px] bg-current opacity-80" />
              <Heart className="w-3 h-3 fill-current" />
              <div className="w-8 h-[1px] bg-current opacity-80" />
            </div>

            {familyNames && (
              <p className="font-bilgin text-sm sm:text-base tracking-[0.16em] text-[#faedd0] font-bold my-1 text-center drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] leading-relaxed uppercase">
                Warmly Invited By: {familyNames}
              </p>
            )}

            <div className="mt-2.5 flex justify-center w-full">
              <div className="rounded-full bg-black/85 backdrop-blur-md border border-[#eed57c]/60 shadow-xl hover:border-[#eed57c] hover:bg-black transition-all hover:scale-105 active:scale-95">
                <CreatedByVarnam
                  theme="gold"
                  className="py-1 px-4 text-[#fff2b2] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
                />
              </div>
            </div>
          </motion.div>
        </footer>
      </div>
    </div>
  );
}
