"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, Sparkles } from "lucide-react";

interface TempleScratchDateProps {
  weekday: string;
  month: string;
  day: number;
  year: number;
  time: string;
  calendarUrl: string;
}

interface FoilParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  alpha: number;
  color: string;
}

const FOIL_COLORS = ["#f6d365", "#fda085", "#fff3c4", "#d4af37", "#b82436", "#ffffff"];

export default function TempleScratchDate({
  weekday,
  month,
  day,
  year,
  time,
  calendarUrl,
}: TempleScratchDateProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scratchCanvasRef = useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const particlesRef = useRef<FoilParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const strokeCounterRef = useRef(0);
  const initialOpaqueRef = useRef(1000);

  const [isRevealed, setIsRevealed] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const animateParticles = useCallback(() => {
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const next: FoilParticle[] = [];

    for (const p of particlesRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.97;
      p.rotation += p.vr;
      p.alpha -= 0.018;

      if (p.alpha > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
        ctx.restore();
        next.push(p);
      }
    }

    particlesRef.current = next;
    if (next.length > 0) {
      rafRef.current = requestAnimationFrame(animateParticles);
    } else {
      rafRef.current = null;
    }
  }, []);

  const spawnParticles = useCallback(
    (x: number, y: number, count: number, burst = false) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = burst ? 2.2 + Math.random() * 5.2 : 0.8 + Math.random() * 2.5;
        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (burst ? 1.8 : 0.4),
          size: 3 + Math.random() * 4.5,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          alpha: 1,
          color: FOIL_COLORS[Math.floor(Math.random() * FOIL_COLORS.length)],
        });
      }
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(animateParticles);
      }
    },
    [animateParticles]
  );

  const paintFoil = useCallback(() => {
    const canvas = scratchCanvasRef.current;
    const pCanvas = particleCanvasRef.current;
    const box = containerRef.current;
    if (!canvas || !box) return;

    const w = Math.max(180, Math.round(box.clientWidth));
    const h = Math.max(180, Math.round(box.clientHeight));

    canvas.width = w;
    canvas.height = h;
    if (pCanvas) {
      pCanvas.width = w;
      pCanvas.height = h;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);

    // Brushed Temple Gold Metallic Foil Background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#d4a338");
    grad.addColorStop(0.28, "#f7de88");
    grad.addColorStop(0.55, "#c58f24");
    grad.addColorStop(0.8, "#f3d172");
    grad.addColorStop(1, "#a77116");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal foil sheen bands
    ctx.save();
    for (let i = -h; i < w + h; i += 22) {
      ctx.fillStyle = i % 44 === 0 ? "rgba(255,255,255,0.09)" : "rgba(110,65,10,0.05)";
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 12, 0);
      ctx.lineTo(i - h + 12, h);
      ctx.lineTo(i - h, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Inner filigree border
    const pad = Math.max(8, Math.round(w * 0.05));
    ctx.strokeStyle = "rgba(92, 46, 8, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(255, 250, 224, 0.65)";
    ctx.lineWidth = 1;
    ctx.strokeRect(pad + 5, pad + 5, w - (pad + 5) * 2, h - (pad + 5) * 2);
    ctx.setLineDash([]);

    // Embossed Sacred Prompt
    const cx = w / 2;
    const cy = h / 2;
    const base = Math.min(w, h);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#4d2606";
    ctx.shadowColor = "rgba(255, 250, 225, 0.65)";
    ctx.shadowOffsetY = 1;
    ctx.shadowBlur = 0;

    ctx.font = `700 ${Math.round(base * 0.085)}px "EB Garamond", Georgia, serif`;
    ctx.fillText("ॐ", cx, cy - base * 0.17);

    ctx.font = `700 ${Math.round(base * 0.068)}px "EB Garamond", Georgia, serif`;
    ctx.fillText("SCRATCH TO REVEAL", cx, cy - base * 0.02);

    ctx.font = `italic 600 ${Math.round(base * 0.062)}px "EB Garamond", Georgia, serif`;
    ctx.fillStyle = "#6e2017";
    ctx.fillText("Our Sacred Wedding Date", cx, cy + base * 0.11);

    ctx.font = `600 ${Math.round(base * 0.048)}px "EB Garamond", Georgia, serif`;
    ctx.fillStyle = "rgba(77, 38, 6, 0.78)";
    ctx.fillText("✦ Rub gently across the gold foil ✦", cx, cy + base * 0.23);

    try {
      const imgData = ctx.getImageData(0, 0, w, h);
      let opaque = 0;
      for (let i = 3; i < imgData.data.length; i += 16) {
        if (imgData.data[i] > 100) opaque++;
      }
      initialOpaqueRef.current = Math.max(100, opaque);
    } catch {
      initialOpaqueRef.current = 1000;
    }
  }, []);

  useEffect(() => {
    if (isRevealed) return;
    paintFoil();
    const ro = new ResizeObserver(() => {
      if (!hasInteracted) {
        paintFoil();
      }
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [isRevealed, hasInteracted, paintFoil]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerCelebrationReveal = useCallback(() => {
    const box = containerRef.current;
    if (box) {
      spawnParticles(box.clientWidth / 2, box.clientHeight / 2, 42, true);
    }
    setIsRevealed(true);
  }, [spawnParticles]);

  const checkProgress = useCallback(() => {
    const canvas = scratchCanvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let opaque = 0;
      for (let i = 3; i < imgData.data.length; i += 16) {
        if (imgData.data[i] > 100) opaque++;
      }
      const cleared = 1 - opaque / initialOpaqueRef.current;
      if (cleared >= 0.36) {
        triggerCelebrationReveal();
      }
    } catch {}
  }, [isRevealed, triggerCelebrationReveal]);

  const getLocalCoords = (clientX: number, clientY: number) => {
    const canvas = scratchCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const scratchTo = (x: number, y: number) => {
    const canvas = scratchCanvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setHasInteracted(true);
    const brushRadius = Math.max(16, Math.min(canvas.width, canvas.height) * 0.085);

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brushRadius * 2;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastPointRef.current = { x, y };
    spawnParticles(x, y, 4, false);

    strokeCounterRef.current += 1;
    if (strokeCounterRef.current % 6 === 0) {
      checkProgress();
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ containerType: "inline-size" }}
      className="@container relative w-full h-full flex flex-col items-center justify-center text-center px-[4.5cqw] overflow-hidden rounded-[2.5cqw]"
    >
      {/* REVEALED ROYAL SAVE-THE-DATE PLAQUE */}
      <motion.div
        animate={isRevealed ? { scale: [0.96, 1.02, 1] } : {}}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full flex flex-col items-center justify-center"
      >
        <span className="font-eb-garamond uppercase tracking-[0.24em] text-[#7a1c14] font-bold text-[clamp(9px,3.5cqw,16px)]">
          ✦ SAVE THE DATE ✦
        </span>

        <div className="flex items-center justify-center gap-[2.5cqw] my-[1.2cqw] w-[66%]">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#b6863d] to-transparent" />
          <Sparkles className="w-[clamp(10px,3.5cqw,16px)] h-[clamp(10px,3.5cqw,16px)] text-[#8a5514]" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#b6863d] to-transparent" />
        </div>

        <p
          suppressHydrationWarning
          className="font-eb-garamond font-semibold tracking-[0.16em] text-[#52371F] uppercase text-[clamp(9.5px,3.9cqw,19px)]"
        >
          {weekday} · {month}
        </p>

        <div className="relative flex items-center justify-center my-[0.3cqw]">
          <div className="absolute w-[24cqw] h-[24cqw] rounded-full bg-[#f5cb6e]/40 blur-lg pointer-events-none" />
          <p
            suppressHydrationWarning
            className="relative font-eb-garamond font-bold bg-gradient-to-b from-[#8f5714] via-[#4a2605] to-[#7a1c14] bg-clip-text text-transparent leading-none text-[clamp(30px,18.5cqw,96px)] drop-shadow-[0_2px_1px_rgba(255,250,235,0.9)]"
          >
            {String(day).padStart(2, "0")}
          </p>
        </div>

        <p
          suppressHydrationWarning
          className="font-eb-garamond font-bold tracking-[0.22em] text-[#80591F] text-[clamp(10.5px,4.5cqw,22px)]"
        >
          {year}
        </p>

        <div className="mt-[1.4cqw] inline-flex items-center justify-center gap-[1.4cqw] px-[3.6cqw] py-[0.8cqw] rounded-full bg-[#f9e7be]/85 border border-[#b6863d]/60 text-[#4a2c11] font-semibold text-[clamp(9px,3.2cqw,15px)]">
          <Clock className="w-[clamp(9px,3.1cqw,14px)] h-[clamp(9px,3.1cqw,14px)] text-[#7a1c14] shrink-0" />
          <span suppressHydrationWarning>Muhurtham · {time}</span>
        </div>

        {/* High-Contrast Primary Add to Calendar CTA */}
        <a
          href={calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-[1.8cqw] inline-flex items-center justify-center gap-[1.6cqw] px-[5cqw] py-[1.4cqw] rounded-full bg-gradient-to-r from-[#7a1c14] via-[#96241b] to-[#7a1c14] hover:brightness-110 active:scale-[0.97] text-[#fff8e6] border border-[#e3b95c] shadow-[0_6px_16px_rgba(122,28,20,0.38)] font-eb-garamond font-bold uppercase tracking-[0.14em] text-[clamp(9px,3.1cqw,14px)] transition-all cursor-pointer"
        >
          <Calendar className="w-[clamp(9px,3.1cqw,14px)] h-[clamp(9px,3.1cqw,14px)] text-[#fde8b6] shrink-0" />
          <span>Add to Calendar</span>
        </a>
      </motion.div>

      {/* METALLIC GOLD SCRATCH FOIL OVERLAY */}
      <AnimatePresence>
        {!isRevealed && (
          <motion.div
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-[2%] z-20 rounded-[2.2cqw] overflow-hidden shadow-[0_10px_28px_rgba(92,46,8,0.32)] ring-1 ring-[#fff6d6]/70"
          >
            <canvas
              ref={scratchCanvasRef}
              onPointerDown={(e) => {
                isDrawingRef.current = true;
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                const pt = getLocalCoords(e.clientX, e.clientY);
                lastPointRef.current = pt;
                scratchTo(pt.x, pt.y);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                const pt = getLocalCoords(e.clientX, e.clientY);
                scratchTo(pt.x, pt.y);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                lastPointRef.current = null;
                checkProgress();
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
                lastPointRef.current = null;
              }}
              className="w-full h-full touch-none cursor-crosshair block"
            />

            {/* Animated foil shimmer sweep */}
            <div
              className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full"
              style={{ animation: "shimmer 3.2s ease-in-out infinite" }}
            />

            {/* Accessibility quick-reveal button */}
            <button
              type="button"
              onClick={triggerCelebrationReveal}
              className="absolute bottom-[6%] left-1/2 -translate-x-1/2 px-[3.5cqw] py-[1cqw] rounded-full bg-[#4d2606]/85 hover:bg-[#4d2606] text-[#fff6d6] font-eb-garamond uppercase tracking-[0.14em] text-[clamp(8.5px,2.5cqw,12px)] border border-[#f5d061]/60 shadow-sm cursor-pointer transition-colors whitespace-nowrap"
            >
              Tap to Reveal
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gold Foil Particle Burst Canvas */}
      <canvas
        ref={particleCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-30"
      />
    </div>
  );
}
