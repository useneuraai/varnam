"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface ClassicTemplateItem {
  slug: string;
  name: string;
  thumbnailUrl: string;
}

export const CLASSIC_10_TEMPLATES: ClassicTemplateItem[] = [
  {
    slug: "sage-classic",
    name: "Sage Classic",
    thumbnailUrl: "/images/sage-classic/hero.jpg",
  },
  {
    slug: "lavender-classic",
    name: "Lavender Classic",
    thumbnailUrl: "/images/lavender-classic/hero.jpg",
  },
  {
    slug: "rose-classic",
    name: "Rose Classic",
    thumbnailUrl: "/images/rose-classic/hero.jpg",
  },
  {
    slug: "red-classic",
    name: "Red Classic",
    thumbnailUrl: "/images/red-classic/hero_ganesha_arch.jpg",
  },
  {
    slug: "mayura-classic",
    name: "Mayura Classic",
    thumbnailUrl: "/images/mayura-classic/hero_peacock_arch.jpg",
  },
  {
    slug: "palace-garden",
    name: "Palace Garden",
    thumbnailUrl: "/images/mayura-palace/hero_peacock_arch.jpg",
  },
  {
    slug: "crimson-red",
    name: "Crimson Red",
    thumbnailUrl: "/images/kamalam-kalyanam/hero_lotus_arch.jpg",
  },
  {
    slug: "lotus-swans",
    name: "Lotus & Swans",
    thumbnailUrl: "/images/tamil-classic/swan_lotus_arch_bg.jpg",
  },
  {
    slug: "marigold-festive",
    name: "Marigold Festive",
    thumbnailUrl: "/images/tamil-classic/marigold_arch_bg.jpg",
  },
  {
    slug: "classical-gold",
    name: "Classical Gold",
    thumbnailUrl: "/images/tamil-classic/gold_veena_arch_bg.jpg",
  },
];

export default function CurlingHeroCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Animation refs for 60/120fps continuous motion
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const targetProgressRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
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

    // Dramatic 3D cylinder curve parameters
    const radius = mobile ? 520 : 780;
    const angleStepDeg = mobile ? 22 : 20;
    const angleStepRad = (angleStepDeg * Math.PI) / 180;
    const depthFactor = mobile ? 180 : 280;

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
      // Dramatic forward curl: wings sweep forward towards the viewer creating a pronounced amphitheater curve
      const z = (1 - Math.cos(theta)) * depthFactor;

      // Scale: center cards slightly prominent, outer cards slightly compressed
      const scale = 1 - Math.min(0.24, Math.pow(absD / (totalCount / 2), 1.6) * 0.22);

      // Smooth opacity fading at the outer periphery so wrapping is completely invisible
      let opacity = 1;
      if (absD > 3.3) {
        opacity = Math.max(0, Math.min(1, 1 - Math.pow((absD - 3.3) / 1.4, 2.2)));
      }

      // Base zIndex: center card has highest priority, outer cards lower
      const zIndex = Math.round(50 - absD * 6);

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
  }, [totalCount, isMobile]);

  // Main RAF animation loop
  useEffect(() => {
    let lastTime = performance.now();

    const loop = (now: number) => {
      const deltaSec = Math.min((now - lastTime) / 1000, 0.05); // cap delta at 50ms
      lastTime = now;

      // Handle programmatic target transition (e.g., card click)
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
          // Normal continuous smooth forward loop (constant smooth speed, no hover slowdown)
          const baseSpeed = 0.20; // ~1 card every 5 seconds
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
    didDragRef.current = false;
    dragStartXRef.current = clientX;
    dragStartProgressRef.current = progressRef.current;
    lastDragXRef.current = clientX;
    lastDragTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDraggingRef.current) return;
    if (Math.abs(clientX - dragStartXRef.current) > 6) {
      didDragRef.current = true;
    }
    const now = performance.now();
    const dt = Math.max((now - lastDragTimeRef.current) / 1000, 0.008);
    const dx = clientX - lastDragXRef.current;

    // Convert pixel drag to progress offset
    const cardStepPixels = isMobile ? 180 : 260;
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

  // Center on a clicked card (without navigating away)
  const handleCardClick = (index: number) => {
    if (didDragRef.current) return;
    const current = progressRef.current;
    let diff = index - (current % totalCount);
    while (diff > totalCount / 2) diff -= totalCount;
    while (diff < -totalCount / 2) diff += totalCount;

    if (Math.abs(diff) < 0.35) {
      // already centered
      return;
    }
    targetProgressRef.current = current + diff;
  };

  return (
    <div
      className="w-full relative flex flex-col items-center select-none pt-0 pb-2 sm:pb-4"
      onMouseLeave={handlePointerUp}
    >
      {/* 3D Perspective Stage Container with deep perspective */}
      <div
        ref={containerRef}
        className="relative w-full h-[300px] sm:h-[400px] flex items-center justify-center cursor-grab active:cursor-grabbing overflow-x-clip"
        style={{
          perspective: isMobile ? "780px" : "960px",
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

        {/* 10 Classic Invitation Cards - Pure Clean Artwork (No Text, No Price, No Badges) */}
        {CLASSIC_10_TEMPLATES.map((item, idx) => {
          const isCentered = idx === activeIdx;

          return (
            <div
              key={item.slug}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => handleCardClick(idx)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform transition-shadow duration-300 group"
              style={{
                width: isMobile ? 165 : 225,
                height: isMobile ? 260 : 355,
                transformStyle: "preserve-3d",
              }}
            >
              {/* Card Container - Pure Invitation Artwork (No navigation) */}
              <div
                className={`relative w-full h-full rounded-[22px] sm:rounded-[26px] overflow-hidden bg-zinc-950 block transition-all duration-300 ${
                  isCentered
                    ? "ring-1 ring-amber-400/50 shadow-[0_24px_55px_-10px_rgba(0,0,0,0.30)] scale-[1.01]"
                    : "ring-1 ring-black/[0.08] shadow-[0_16px_40px_-10px_rgba(0,0,0,0.18)] hover:shadow-[0_22px_50px_-10px_rgba(0,0,0,0.28)]"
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10 pointer-events-none" />
                <div className="absolute inset-0 rounded-[22px] sm:rounded-[26px] ring-1 ring-inset ring-white/20 pointer-events-none" />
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
    </div>
  );
}
