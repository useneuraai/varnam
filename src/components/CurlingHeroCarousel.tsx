"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, Sparkles, Sliders } from "lucide-react";

export interface ClassicTemplateItem {
  slug: string;
  name: string;
  couple: string;
  category: string;
  price: number;
  thumbnailUrl: string;
}

export const CLASSIC_10_TEMPLATES: ClassicTemplateItem[] = [
  {
    slug: "sage-classic",
    name: "Sage Classic",
    couple: "Ananya & Siddharth",
    category: "Royal Sage & Hanging Bells",
    price: 799,
    thumbnailUrl: "/images/sage-classic/hero.jpg",
  },
  {
    slug: "lavender-classic",
    name: "Lavender Classic",
    couple: "Ananya & Siddharth",
    category: "Royal Wisteria & Archway",
    price: 799,
    thumbnailUrl: "/images/lavender-classic/hero.jpg",
  },
  {
    slug: "rose-classic",
    name: "Rose Classic",
    couple: "Ananya & Siddharth",
    category: "Blush Roses & Chandelier",
    price: 799,
    thumbnailUrl: "/images/rose-classic/hero.jpg",
  },
  {
    slug: "red-classic",
    name: "Red Classic",
    couple: "Ananya & Siddharth",
    category: "Sacred Ganesha & Crimson",
    price: 799,
    thumbnailUrl: "/images/red-classic/hero_ganesha_arch.jpg",
  },
  {
    slug: "mayura-classic",
    name: "Mayura Classic",
    couple: "Ananya & Siddharth",
    category: "Palace Jharokha & Peacock",
    price: 799,
    thumbnailUrl: "/images/mayura-classic/hero_peacock_arch.jpg",
  },
  {
    slug: "palace-garden",
    name: "Palace Garden",
    couple: "Ananya & Siddharth",
    category: "Marble Arch & Hydrangeas",
    price: 799,
    thumbnailUrl: "/images/mayura-palace/hero_peacock_arch.jpg",
  },
  {
    slug: "crimson-red",
    name: "Crimson Red",
    couple: "Meenakshi & Sundar",
    category: "Royal Lotus & Crimson Silk",
    price: 799,
    thumbnailUrl: "/images/kamalam-kalyanam/hero_lotus_arch.jpg",
  },
  {
    slug: "lotus-swans",
    name: "Lotus & Swans",
    couple: "Eleanor & Alexander",
    category: "Sacred Water & Royal Swans",
    price: 799,
    thumbnailUrl: "/images/tamil-classic/swan_lotus_arch_bg.jpg",
  },
  {
    slug: "marigold-festive",
    name: "Marigold Festive",
    couple: "Victoria & Julian",
    category: "Marigold Celebration & Diyas",
    price: 799,
    thumbnailUrl: "/images/tamil-classic/marigold_arch_bg.jpg",
  },
  {
    slug: "classical-gold",
    name: "Classical Gold",
    couple: "Clara & Sebastian",
    category: "Veena Melodies & Gold Filigree",
    price: 799,
    thumbnailUrl: "/images/tamil-classic/gold_veena_arch_bg.jpg",
  },
];

export default function CurlingHeroCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredCardIdx, setHoveredCardIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Animation refs for 60/120fps continuous motion
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const targetProgressRef = useRef<number | null>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartProgressRef = useRef(0);
  const lastDragTimeRef = useRef(0);
  const lastDragXRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const lastActiveReportedRef = useRef(0);

  const totalCount = CLASSIC_10_TEMPLATES.length;

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Update visual styles of all 10 cards via direct DOM style application for zero-jank 60/120fps
  const updateCardTransforms = useCallback(() => {
    const currentProgress = progressRef.current;
    const mobile = isMobile;

    // Cylinder geometry constants
    const radius = mobile ? 500 : 860;
    const angleStepDeg = mobile ? 18.5 : 15.5;
    const angleStepRad = (angleStepDeg * Math.PI) / 180;
    const depthFactor = mobile ? 110 : 170;

    for (let i = 0; i < totalCount; i++) {
      const cardEl = cardRefs.current[i];
      if (!cardEl) continue;

      // Calculate wrapped shortest distance d in range [-totalCount/2, +totalCount/2]
      let diff = i - (currentProgress % totalCount);
      while (diff > totalCount / 2) diff -= totalCount;
      while (diff < -totalCount / 2) diff += totalCount;

      const d = diff;
      const absD = Math.abs(d);

      // Spherical/cylindrical coordinates
      const theta = d * angleStepRad;
      const x = Math.sin(theta) * radius;
      // Inward rotation: cards on left (d < 0) rotate positive (face right), cards on right (d > 0) rotate negative (face left)
      const rotateY = -d * angleStepDeg;
      // Curl forward towards the viewer at edges
      const z = (1 - Math.cos(theta)) * depthFactor;

      // Scale: center cards slightly prominent, outer cards slightly compressed
      const scale = 1 - Math.min(0.24, Math.pow(absD / (totalCount / 2), 1.6) * 0.22);

      // Smooth opacity fading at the outer periphery so wrapping is completely invisible
      let opacity = 1;
      if (absD > 3.3) {
        opacity = Math.max(0, Math.min(1, 1 - Math.pow((absD - 3.3) / 1.4, 2.2)));
      }

      // Base zIndex: center card has highest priority, outer cards lower
      let zIndex = Math.round(50 - absD * 6);
      if (hoveredCardIdx === i) {
        zIndex = 80;
      }

      // Apply GPU-accelerated 3D transform
      cardEl.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      cardEl.style.opacity = opacity.toFixed(3);
      cardEl.style.zIndex = String(zIndex);
      cardEl.style.pointerEvents = opacity < 0.1 ? "none" : "auto";
    }

    // Determine current center index and report to React state (throttled)
    const normalizedProgress = ((Math.round(currentProgress) % totalCount) + totalCount) % totalCount;
    if (normalizedProgress !== lastActiveReportedRef.current) {
      lastActiveReportedRef.current = normalizedProgress;
      setActiveIdx(normalizedProgress);
    }
  }, [totalCount, isMobile, hoveredCardIdx]);

  // Main RAF animation loop
  useEffect(() => {
    let lastTime = performance.now();

    const loop = (now: number) => {
      const deltaSec = Math.min((now - lastTime) / 1000, 0.05); // cap delta at 50ms
      lastTime = now;

      // Handle programmatic target transition (e.g., arrow click or card selection)
      if (targetProgressRef.current !== null) {
        const diff = targetProgressRef.current - progressRef.current;
        if (Math.abs(diff) < 0.005) {
          progressRef.current = targetProgressRef.current;
          targetProgressRef.current = null;
        } else {
          progressRef.current += diff * Math.min(deltaSec * 9, 0.25);
        }
      } else if (!isDraggingRef.current) {
        // Handle inertia from dragging
        if (Math.abs(velocityRef.current) > 0.02) {
          progressRef.current += velocityRef.current * deltaSec;
          velocityRef.current *= Math.pow(0.92, deltaSec * 60); // decay velocity
        } else {
          // Normal continuous smooth forward loop
          // When hovered, slow down to a gentle drift so user can inspect; otherwise elegant steady drift
          const baseSpeed = isHoveredRef.current ? 0.04 : 0.20; // ~1 card every 5 seconds
          progressRef.current += baseSpeed * deltaSec;
        }
      }

      updateCardTransforms();
      rafIdRef.current = requestAnimationFrame(loop);
    };

    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [updateCardTransforms]);

  // Mouse / Touch Drag Handlers
  const handlePointerDown = (clientX: number) => {
    targetProgressRef.current = null;
    isDraggingRef.current = true;
    dragStartXRef.current = clientX;
    dragStartProgressRef.current = progressRef.current;
    lastDragXRef.current = clientX;
    lastDragTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dt = Math.max((now - lastDragTimeRef.current) / 1000, 0.008);
    const dx = clientX - lastDragXRef.current;

    // Convert pixel drag to progress offset
    const cardStepPixels = isMobile ? 140 : 220;
    const progressDelta = -(clientX - dragStartXRef.current) / cardStepPixels;

    progressRef.current = dragStartProgressRef.current + progressDelta;

    // Calculate instantaneous velocity (units per second)
    const instantVelocity = -(dx / cardStepPixels) / dt;
    velocityRef.current = velocityRef.current * 0.4 + instantVelocity * 0.6;

    lastDragXRef.current = clientX;
    lastDragTimeRef.current = now;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    // Clamp velocity to reasonable momentum range
    velocityRef.current = Math.max(-4.5, Math.min(4.5, velocityRef.current));
  };

  // Step smoothly to next / prev template
  const stepTo = (direction: 1 | -1) => {
    const current = targetProgressRef.current ?? progressRef.current;
    targetProgressRef.current = Math.round(current) + direction;
  };

  // Center on a clicked card
  const handleCardClick = (index: number) => {
    const current = progressRef.current;
    let diff = index - (current % totalCount);
    while (diff > totalCount / 2) diff -= totalCount;
    while (diff < -totalCount / 2) diff += totalCount;

    // If card is already at center, clicking navigates or previews
    if (Math.abs(diff) < 0.35) {
      // already centered
      return;
    }
    targetProgressRef.current = current + diff;
  };

  const currentTemplate = CLASSIC_10_TEMPLATES[activeIdx] || CLASSIC_10_TEMPLATES[0];

  return (
    <div
      className="w-full relative flex flex-col items-center select-none pt-2 sm:pt-4 pb-8"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        handlePointerUp();
      }}
    >
      {/* 3D Perspective Stage Container */}
      <div
        ref={containerRef}
        className="relative w-full h-[380px] sm:h-[480px] md:h-[520px] flex items-center justify-center cursor-grab active:cursor-grabbing overflow-x-clip"
        style={{
          perspective: isMobile ? "900px" : "1250px",
          perspectiveOrigin: "50% 50%",
          transformStyle: "preserve-3d",
        }}
        onMouseDown={(e) => handlePointerDown(e.clientX)}
        onMouseMove={(e) => handlePointerMove(e.clientX)}
        onMouseUp={handlePointerUp}
        onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
        onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
        onTouchEnd={handlePointerUp}
      >
        {/* Subtle radial ground glow beneath cards */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-4xl h-56 bg-radial from-amber-100/35 via-zinc-100/20 to-transparent blur-3xl pointer-events-none -z-10" />

        {/* 10 Classic Invitation Cards */}
        {CLASSIC_10_TEMPLATES.map((item, idx) => {
          const isCentered = idx === activeIdx;

          return (
            <div
              key={item.slug}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => handleCardClick(idx)}
              onMouseEnter={() => setHoveredCardIdx(idx)}
              onMouseLeave={() => setHoveredCardIdx(null)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform transition-shadow duration-300 group"
              style={{
                width: isMobile ? 180 : 250,
                height: isMobile ? 285 : 395,
                transformStyle: "preserve-3d",
              }}
            >
              {/* Card Container */}
              <div
                className={`relative w-full h-full rounded-[22px] sm:rounded-[26px] overflow-hidden bg-zinc-950 transition-all duration-300 ${
                  isCentered
                    ? "ring-1 ring-amber-400/50 shadow-[0_24px_55px_-12px_rgba(0,0,0,0.28)]"
                    : "ring-1 ring-black/[0.08] shadow-[0_16px_40px_-10px_rgba(0,0,0,0.16)]"
                }`}
              >
                {/* Full-bleed Thumbnail Artwork */}
                <img
                  src={item.thumbnailUrl}
                  alt={item.name}
                  draggable={false}
                  loading="eager"
                  className="w-full h-full object-cover object-center select-none transition-transform duration-700 ease-out group-hover:scale-105 pointer-events-none"
                />

                {/* Subtle Inner Glass Vignette / Border Glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35 pointer-events-none" />
                <div className="absolute inset-0 rounded-[22px] sm:rounded-[26px] ring-1 ring-inset ring-white/15 pointer-events-none" />

                {/* Top Badge: Category / Collection */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-[9px] sm:text-[10px] font-medium tracking-[0.2em] text-[#eed57c] uppercase border border-white/10">
                    <Sparkles className="w-2.5 h-2.5 text-[#eed57c]" />
                    {item.name}
                  </span>
                  <span className="text-[10px] font-semibold text-white/90 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10">
                    ₹{item.price}
                  </span>
                </div>

                {/* Bottom Overlay: Couple Names in Runiga font & Action CTA */}
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex flex-col justify-end text-left">
                  <span className="text-[9.5px] sm:text-[10px] font-medium tracking-[0.24em] text-zinc-300 uppercase mb-0.5">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl font-normal text-white tracking-wide leading-tight drop-shadow-md">
                    {item.couple}
                  </h3>

                  {/* Hover / Centered Action Buttons */}
                  <div
                    className={`mt-3 flex items-center gap-2 transition-all duration-300 ${
                      isCentered || hoveredCardIdx === idx
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-2 pointer-events-none sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-hover:pointer-events-auto"
                    }`}
                  >
                    <Link
                      href={`/editor/${item.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 py-2 px-3 rounded-full bg-[#d4a325] hover:bg-[#b3811b] active:scale-[0.97] text-zinc-950 font-bold text-[10.5px] sm:text-xs tracking-wider uppercase text-center transition-all flex items-center justify-center gap-1 shadow-md"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>Customize</span>
                    </Link>

                    <Link
                      href={`/templates/${item.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md text-white transition-all active:scale-95"
                      aria-label="Preview Template"
                      title="Preview Template"
                      onClickCapture={(e) => e.stopPropagation()}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Realistic Ground Shadow under Card */}
              <div
                className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-[85%] h-5 bg-black/20 blur-md rounded-full pointer-events-none transition-opacity duration-300"
                style={{
                  opacity: isCentered ? 0.35 : 0.2,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Navigation & Active Template Information */}
      <div className="mt-3 sm:mt-5 flex flex-col items-center gap-3 text-center z-20 px-4">
        {/* Prev / Counter / Next Controls */}
        <div className="inline-flex items-center gap-5 sm:gap-6 px-4 py-2 rounded-full bg-zinc-50 border border-zinc-200/80 shadow-xs">
          <button
            type="button"
            onClick={() => stepTo(-1)}
            aria-label="Previous Template"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/60 active:scale-90 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs tracking-widest font-mono text-zinc-600">
            <span className="font-bold text-zinc-950">
              {String(activeIdx + 1).padStart(2, "0")}
            </span>
            <span className="text-zinc-300">/</span>
            <span className="text-zinc-400">
              {String(totalCount).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => stepTo(1)}
            aria-label="Next Template"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/60 active:scale-90 transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Active Template Description */}
        <div className="flex flex-col items-center">
          <span className="font-serif text-xl sm:text-2xl text-zinc-900 font-normal tracking-wide">
            {currentTemplate.name}
          </span>
          <p className="text-xs sm:text-sm text-zinc-500 font-light mt-0.5">
            {currentTemplate.couple} · {currentTemplate.category}
          </p>

          <div className="mt-2.5 flex items-center gap-4 text-xs font-medium">
            <Link
              href={`/templates/${currentTemplate.slug}`}
              className="text-[#916710] hover:text-[#744c19] tracking-wider uppercase underline underline-offset-4 decoration-amber-300 hover:decoration-[#744c19] transition-all"
            >
              Preview Invitation →
            </Link>
            <span className="text-zinc-300">·</span>
            <Link
              href={`/editor/${currentTemplate.slug}`}
              className="text-zinc-800 hover:text-zinc-950 tracking-wider uppercase font-semibold transition-colors"
            >
              Customize Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
