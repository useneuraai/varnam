"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

export interface WeddingDateInfo {
  day: number | string;
  month: string;
  year: number | string;
  weekday?: string;
  time?: string;
}

export interface TemplateTheme {
  primary: string;
  gradientTop: string;
  gradientBottom: string;
  border: string;
  foil: string;
  particleColors: string[];
  label: string;
}

export const TEMPLATE_THEMES: Record<string, TemplateTheme> = {
  sage: {
    primary: "#54755a",
    gradientTop: "#729678",
    gradientBottom: "#3c5741",
    border: "#ffffff",
    foil: "#fae8b2",
    particleColors: ["#729678", "#54755a", "#8ba891", "#fae8b2", "#eed57c", "#ffffff"],
    label: "Sage",
  },
  lavender: {
    primary: "#745796",
    gradientTop: "#9476b8",
    gradientBottom: "#543a74",
    border: "#ffffff",
    foil: "#fae8b2",
    particleColors: ["#9476b8", "#745796", "#b095d4", "#fae8b2", "#eed57c", "#ffffff"],
    label: "Lavender",
  },
  rose: {
    primary: "#b84f6d",
    gradientTop: "#d9708f",
    gradientBottom: "#91324e",
    border: "#ffffff",
    foil: "#fae8b2",
    particleColors: ["#d9708f", "#b84f6d", "#ea93ac", "#fae8b2", "#eed57c", "#ffffff"],
    label: "Rose",
  },
  red: {
    primary: "#941323",
    gradientTop: "#b82436",
    gradientBottom: "#6e0814",
    border: "#ffffff",
    foil: "#ffd54f",
    particleColors: ["#b82436", "#941323", "#d93c4e", "#ffd54f", "#f5e6a3", "#ffffff"],
    label: "Red",
  },
  mayura: {
    primary: "#14596f",
    gradientTop: "#1f7590",
    gradientBottom: "#0b3d4d",
    border: "#ffffff",
    foil: "#fcd34d",
    particleColors: ["#1f7590", "#14596f", "#38bdf8", "#fcd34d", "#f5e6a3", "#ffffff"],
    label: "Mayura Peacock",
  },
  "mayura-palace": {
    primary: "#0e5c54",
    gradientTop: "#187a70",
    gradientBottom: "#07413b",
    border: "#ffffff",
    foil: "#fde047",
    particleColors: ["#187a70", "#0e5c54", "#2dd4bf", "#fde047", "#f5e6a3", "#ffffff"],
    label: "Palace Emerald",
  },
  kamalam: {
    primary: "#801636",
    gradientTop: "#a3244c",
    gradientBottom: "#5c0922",
    border: "#ffffff",
    foil: "#fde047",
    particleColors: ["#a3244c", "#801636", "#f43f5e", "#fde047", "#f5e6a3", "#ffffff"],
    label: "Kamalam Lotus",
  },
  konaseema: {
    primary: "#9c3210",
    gradientTop: "#bf451d",
    gradientBottom: "#731f06",
    border: "#ffffff",
    foil: "#fde047",
    particleColors: ["#bf451d", "#9c3210", "#fb923c", "#fde047", "#f5e6a3", "#ffffff"],
    label: "Konaseema Terracotta",
  },
  kovil: {
    primary: "#791919",
    gradientTop: "#992525",
    gradientBottom: "#570d0d",
    border: "#ffffff",
    foil: "#fde047",
    particleColors: ["#992525", "#791919", "#ef4444", "#fde047", "#f5e6a3", "#ffffff"],
    label: "Kovil Maroon",
  },
  kalyana: {
    primary: "#995f10",
    gradientTop: "#bc7b1c",
    gradientBottom: "#734305",
    border: "#ffffff",
    foil: "#fef08a",
    particleColors: ["#bc7b1c", "#995f10", "#fbbf24", "#fef08a", "#ffffff"],
    label: "Kalyana Gold",
  },
  marigold: {
    primary: "#c2410c",
    gradientTop: "#ea580c",
    gradientBottom: "#8f2b03",
    border: "#ffffff",
    foil: "#fef08a",
    particleColors: ["#ea580c", "#c2410c", "#f97316", "#fef08a", "#fde047", "#ffffff"],
    label: "Marigold Saffron",
  },
  kadhal: {
    primary: "#7a4c16",
    gradientTop: "#9e6724",
    gradientBottom: "#56320a",
    border: "#ffffff",
    foil: "#fef08a",
    particleColors: ["#9e6724", "#7a4c16", "#d4af37", "#fef08a", "#f5e6a3", "#ffffff"],
    label: "Kadhal Bronze",
  },
  theertha: {
    primary: "#0d6b67",
    gradientTop: "#148782",
    gradientBottom: "#074a47",
    border: "#ffffff",
    foil: "#fde047",
    particleColors: ["#148782", "#0d6b67", "#2dd4bf", "#f472b6", "#fde047", "#ffffff"],
    label: "Theertha Teal",
  },
};

export function getTheme(templateType?: string, templateColor?: string): TemplateTheme {
  if (templateColor && templateColor.startsWith("#")) {
    return {
      primary: templateColor,
      gradientTop: templateColor,
      gradientBottom: templateColor,
      border: "#ffffff",
      foil: "#fae8b2",
      particleColors: [templateColor, "#fae8b2", "#ffffff"],
      label: "Custom",
    };
  }

  if (!templateType) return TEMPLATE_THEMES.rose;
  const key = templateType.toLowerCase().trim();

  if (TEMPLATE_THEMES[key]) return TEMPLATE_THEMES[key];

  if (key.includes("sage") || key.includes("pista") || key.includes("mint")) return TEMPLATE_THEMES.sage;
  if (key.includes("lavender") || key.includes("lilac") || key.includes("purple") || key.includes("wisteria")) return TEMPLATE_THEMES.lavender;
  if (key.includes("rose") || key.includes("blush")) return TEMPLATE_THEMES.rose;
  if (key.includes("palace") || key.includes("emerald")) return TEMPLATE_THEMES["mayura-palace"];
  if (key.includes("mayura") || key.includes("peacock")) return TEMPLATE_THEMES.mayura;
  if (key.includes("kamalam") || key.includes("lotus-arch")) return TEMPLATE_THEMES.kamalam;
  if (key.includes("konaseema") || key.includes("courtyard")) return TEMPLATE_THEMES.konaseema;
  if (key.includes("kovil") || key.includes("heritage")) return TEMPLATE_THEMES.kovil;
  if (key.includes("kalyana") || key.includes("mandapam")) return TEMPLATE_THEMES.kalyana;
  if (key.includes("marigold") || key.includes("chettinad")) return TEMPLATE_THEMES.marigold;
  if (key.includes("kadhal") || key.includes("gold") || key.includes("editorial")) return TEMPLATE_THEMES.kadhal;
  if (key.includes("theertha") || key.includes("swan")) return TEMPLATE_THEMES.theertha;
  if (key.includes("red") || key.includes("crimson") || key.includes("shubha") || key.includes("ganesha")) return TEMPLATE_THEMES.red;

  return TEMPLATE_THEMES.rose;
}

export interface ScratchHeartCardProps {
  weddingDateInfo: WeddingDateInfo;
  venueName?: string;
  templateType?: string;
  templateColor?: string;
  isScratched: boolean;
  setIsScratched: (scratched: boolean) => void;
  title?: string;
  className?: string;
}

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
  type: "dust" | "heart" | "flake";
}

/**
 * Draws a plump, romantic heart path centered at (cx, cy)
 */
function createHeartPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const s = size / 100;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 16 * s);
  // Left lobe
  ctx.bezierCurveTo(cx - 16 * s, cy - 44 * s, cx - 52 * s, cy - 38 * s, cx - 52 * s, cy - 10 * s);
  ctx.bezierCurveTo(cx - 52 * s, cy + 18 * s, cx - 22 * s, cy + 36 * s, cx, cy + 50 * s);
  // Right lobe
  ctx.bezierCurveTo(cx + 22 * s, cy + 36 * s, cx + 52 * s, cy + 18 * s, ctx ? cx + 52 * s : 0, cy - 10 * s);
  ctx.bezierCurveTo(cx + 52 * s, cy - 38 * s, cx + 16 * s, cy - 44 * s, cx, cy - 16 * s);
  ctx.closePath();
}

/**
 * Draws tiny heart confetti particle
 */
function drawParticleHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size / 10;
  ctx.beginPath();
  ctx.moveTo(0, -1.6 * s);
  ctx.bezierCurveTo(-1.6 * s, -4.4 * s, -5 * s, -3.8 * s, -5 * s, -1 * s);
  ctx.bezierCurveTo(-5 * s, 1.8 * s, -2.2 * s, 3.6 * s, 0, 5 * s);
  ctx.bezierCurveTo(2.2 * s, 3.6 * s, 5 * s, 1.8 * s, 5 * s, -1 * s);
  ctx.bezierCurveTo(5 * s, -3.8 * s, 1.6 * s, -4.4 * s, 0, -1.6 * s);
  ctx.closePath();
  ctx.fill();
}

export default function ScratchHeartCard({
  weddingDateInfo,
  venueName,
  templateType = "classic",
  templateColor,
  isScratched,
  setIsScratched,
  title = "Save the Date",
  className = "",
}: ScratchHeartCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);

  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const hasTriggeredReveal = useRef(false);
  const initialOpaqueCount = useRef<number>(0);
  const particlesRef = useRef<HeartParticle[]>([]);
  const animFrameRef = useRef<number | null>(null);

  const theme = getTheme(templateType, templateColor);

  // Card dimensions: 190px width x 185px height
  const STICKER_WIDTH = 190;
  const STICKER_HEIGHT = 185;

  // --------------------------------------------------------------------------
  // 1. PARTICLES ENGINE: Romantic Heart Confetti, Color Flakes & Gold Sparkles
  // --------------------------------------------------------------------------
  const spawnParticles = useCallback(
    (x: number, y: number, count: number, isBurst = false) => {
      const palette = theme.particleColors;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = isBurst ? 1.8 + Math.random() * 5.0 : 0.8 + Math.random() * 2.4;
        const typeRand = Math.random();
        const type: "dust" | "heart" | "flake" =
          typeRand > 0.6 ? "heart" : typeRand > 0.3 ? "flake" : "dust";

        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isBurst ? 2.0 : 0.5),
          size: type === "heart" ? 4 + Math.random() * 4 : type === "flake" ? 3 + Math.random() * 3 : 1.5 + Math.random() * 2,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
          opacity: 0.95,
          color: palette[Math.floor(Math.random() * palette.length)],
          type,
        });
      }

      if (!animFrameRef.current) {
        animateParticles();
      }
    },
    [theme]
  );

  const animateParticles = useCallback(() => {
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const active: HeartParticle[] = [];

    for (let i = 0; i < particlesRef.current.length; i++) {
      const p = particlesRef.current[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12; // gentle fluttering gravity
      p.vx *= 0.97;
      p.rotation += p.rotationSpeed;
      p.opacity -= p.type === "heart" ? 0.014 : 0.022;

      if (p.opacity > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.type === "dust") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === "heart") {
          ctx.fillStyle = p.color;
          drawParticleHeart(ctx, p.size);
        } else {
          // Angular foil flake
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(-p.size, -p.size * 0.7);
          ctx.lineTo(p.size * 0.8, -p.size * 0.5);
          ctx.lineTo(p.size, p.size * 0.8);
          ctx.lineTo(-p.size * 0.6, p.size);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
        active.push(p);
      }
    }

    particlesRef.current = active;

    if (active.length > 0) {
      animFrameRef.current = requestAnimationFrame(animateParticles);
    } else {
      animFrameRef.current = null;
    }
  }, []);

  // --------------------------------------------------------------------------
  // 2. CANVAS INITIALIZATION: Render Bespoke Heart Sticker in Template Color
  // --------------------------------------------------------------------------
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    canvas.width = STICKER_WIDTH * dpr;
    canvas.height = STICKER_HEIGHT * dpr;
    ctx.scale(dpr, dpr);

    const cx = STICKER_WIDTH / 2;
    const cy = STICKER_HEIGHT / 2 - 2;
    const heartSize = 175;

    ctx.clearRect(0, 0, STICKER_WIDTH, STICKER_HEIGHT);

    // Step 1: Die-cut White Sticker Border with Soft Drop Shadow
    createHeartPath(ctx, cx, cy, heartSize);
    ctx.save();
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#ffffff";
    ctx.shadowColor = "rgba(15, 8, 4, 0.28)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.stroke();
    ctx.restore();

    // Step 2: Delicate Gold Inlay Rim
    ctx.save();
    createHeartPath(ctx, cx, cy, heartSize);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = theme.foil;
    ctx.globalAlpha = 0.85;
    ctx.stroke();
    ctx.restore();

    // Step 3: Heart Body with Template Theme Gradient
    ctx.save();
    createHeartPath(ctx, cx, cy, heartSize);
    const bodyGrad = ctx.createLinearGradient(
      cx - heartSize * 0.45,
      cy - heartSize * 0.45,
      cx + heartSize * 0.35,
      cy + heartSize * 0.45
    );
    bodyGrad.addColorStop(0, theme.gradientTop);
    bodyGrad.addColorStop(0.5, theme.primary);
    bodyGrad.addColorStop(1, theme.gradientBottom);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.restore();

    // Step 4: Glossy Sticker Vinyl Highlight (top-left lobe sheen)
    ctx.save();
    createHeartPath(ctx, cx, cy, heartSize);
    ctx.clip();
    const gloss = ctx.createLinearGradient(
      cx - heartSize * 0.4,
      cy - heartSize * 0.4,
      cx,
      cy
    );
    gloss.addColorStop(0, "rgba(255, 255, 255, 0.42)");
    gloss.addColorStop(0.35, "rgba(255, 255, 255, 0.14)");
    gloss.addColorStop(0.7, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.ellipse(
      cx - heartSize * 0.18,
      cy - heartSize * 0.16,
      heartSize * 0.25,
      heartSize * 0.16,
      -Math.PI / 4,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // Step 5: Gold Foil Stamp in the Center of the Heart Sticker
    ctx.save();
    createHeartPath(ctx, cx, cy, heartSize);
    ctx.clip();

    // Dashed inner heart line
    createHeartPath(ctx, cx, cy, heartSize * 0.72);
    ctx.lineWidth = 1;
    ctx.strokeStyle = theme.foil;
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sparkle foil icon
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = theme.foil;
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;

    ctx.font = "bold 16px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦", cx, cy - 16);

    // Scratch prompt
    ctx.font = "bold 10px 'Cinzel', serif, sans-serif";
    ctx.fillText("SCRATCH TO REVEAL", cx, cy + 6);

    // Sub-caption
    ctx.font = "italic 9.5px 'Cormorant Garamond', serif";
    ctx.fillText("our wedding date", cx, cy + 22);

    ctx.restore();

    // Count initial opaque pixels for accurate scratch calculation
    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let opaque = 0;
      for (let i = 3; i < imgData.data.length; i += 16) {
        if (imgData.data[i] > 100) opaque++;
      }
      initialOpaqueCount.current = opaque;
    } catch {
      initialOpaqueCount.current = 1000;
    }
  }, [STICKER_WIDTH, STICKER_HEIGHT, theme]);

  // Setup canvases
  useEffect(() => {
    if (!isScratched) {
      initCanvas();
    }
  }, [initCanvas, isScratched]);

  useEffect(() => {
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    canvas.width = 380;
    canvas.height = 380;
  }, []);

  // --------------------------------------------------------------------------
  // 3. SCRATCH INTERACTION & THRESHOLD CHECKING
  // --------------------------------------------------------------------------
  const checkRevealThreshold = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || hasTriggeredReveal.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let currentOpaque = 0;
      for (let i = 3; i < imgData.data.length; i += 16) {
        if (imgData.data[i] > 100) currentOpaque++;
      }

      const total = initialOpaqueCount.current || 1000;
      const scratchedRatio = Math.max(0, (total - currentOpaque) / total);

      // Threshold: 15% scratched triggers complete graceful dissolution of the sticker
      if (scratchedRatio > 0.15 && !hasTriggeredReveal.current) {
        hasTriggeredReveal.current = true;
        setIsScratched(true);
        // Celebratory heart burst from center
        spawnParticles(190, 190, 42, true);
      }
    } catch {
      // ignore
    }
  }, [setIsScratched, spawnParticles]);

  const scratchAt = useCallback(
    (clientX: number, clientY: number, isInitial = false) => {
      const canvas = canvasRef.current;
      if (!canvas || hasTriggeredReveal.current) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;

      const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;

      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 42 * dpr;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (isInitial || !lastPoint.current) {
        ctx.beginPath();
        ctx.arc(x * dpr, y * dpr, 22 * dpr, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(lastPoint.current.x * dpr, lastPoint.current.y * dpr);
        ctx.lineTo(x * dpr, y * dpr);
        ctx.stroke();
      }

      ctx.restore();
      lastPoint.current = { x, y };

      // Spawn 2-3 delicate heart confetti flakes & sparkles at touch point
      const pCanvas = particleCanvasRef.current;
      if (pCanvas) {
        const pRect = pCanvas.getBoundingClientRect();
        const px = clientX - pRect.left;
        const py = clientY - pRect.top;
        spawnParticles(px, py, 3);
      }

      checkRevealThreshold();
    },
    [checkRevealThreshold, spawnParticles]
  );

  // Direct click / tap reveal handler
  const handleHeartClick = useCallback(
    (e: React.MouseEvent) => {
      if (hasTriggeredReveal.current) return;
      scratchAt(e.clientX, e.clientY, true);
    },
    [scratchAt]
  );

  // If externally marked as scratched
  useEffect(() => {
    if (isScratched && !hasTriggeredReveal.current) {
      hasTriggeredReveal.current = true;
      spawnParticles(190, 190, 42, true);
    }
  }, [isScratched, spawnParticles]);

  return (
    <div
      ref={containerRef}
      className={`relative w-[92%] max-w-[340px] sm:max-w-[365px] my-auto py-7 px-5 sm:px-6 rounded-2xl sm:rounded-3xl bg-[#fdfbf7]/94 sm:bg-[#faf6ee]/92 backdrop-blur-md border border-[#d4af37]/55 shadow-[0_20px_50px_rgba(20,10,3,0.22)] flex flex-col items-center select-none text-center ${className}`}
    >
      {/* Real Royal Gold Corner Flourishes on Ivory Card */}
      <img
        src="/images/elements/gold_corner_tl.webp"
        alt="Filigree"
        className="absolute top-1.5 left-1.5 w-8 h-auto object-contain opacity-75 pointer-events-none select-none"
      />
      <img
        src="/images/elements/gold_corner_tr.webp"
        alt="Filigree"
        className="absolute top-1.5 right-1.5 w-8 h-auto object-contain opacity-75 pointer-events-none select-none"
      />
      <img
        src="/images/elements/gold_corner_bl.webp"
        alt="Filigree"
        className="absolute bottom-1.5 left-1.5 w-8 h-auto object-contain opacity-75 pointer-events-none select-none"
      />
      <img
        src="/images/elements/gold_corner_br.webp"
        alt="Filigree"
        className="absolute bottom-1.5 right-1.5 w-8 h-auto object-contain opacity-75 pointer-events-none select-none"
      />

      {/* ===================================================================== */}
      {/* 1. ELEGANT HEADINGS: Clean, Non-Competing Hierarchy                  */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center mb-4"
      >
        <img
          src="/images/elements/gold_flower_bloom.webp"
          alt="Gold Flower"
          className="w-8 h-8 object-contain mb-1 drop-shadow-sm pointer-events-none select-none"
        />
        <span className="font-cinzel text-[9.5px] sm:text-[10px] tracking-[0.28em] text-[#9a6a24] uppercase font-bold drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          ✦ A MOMENT TO REMEMBER ✦
        </span>
        <h2 className="font-cinzel text-2xl sm:text-[26px] font-bold text-[#240e02] tracking-[0.14em] uppercase mt-1 leading-tight">
          Save the Date
        </h2>
        <p className="font-cormorant italic text-sm sm:text-[15px] text-[#6f4b23] mt-0.5">
          A beautiful beginning awaits
        </p>
        <div className="flex items-center justify-center gap-2 mt-2 text-[#b38827]">
          <div className="w-10 h-[1px] bg-gradient-to-r from-transparent via-[#b38827] to-transparent" />
          <span className="text-[8px]">❖</span>
          <div className="w-10 h-[1px] bg-gradient-to-l from-transparent via-[#b38827] to-transparent" />
        </div>
      </motion.div>

      {/* ===================================================================== */}
      {/* 2. CENTRAL INTERACTIVE AREA: Date Card + Scratch Heart Sticker        */}
      {/* ===================================================================== */}
      <div className="relative flex flex-col items-center justify-center my-1">
        {/* Subtle Label Above Sticker */}
        <span className="font-cinzel text-[9px] tracking-[0.26em] text-[#936625] uppercase font-bold mb-2">
          {isScratched ? "THE WEDDING DAY" : "OUR SPECIAL DATE"}
        </span>

        {/* Housing Box for Date & Heart Sticker */}
        <div
          className="relative flex items-center justify-center"
          style={{ width: `${STICKER_WIDTH}px`, height: `${STICKER_HEIGHT}px` }}
        >
          {/* UNDERNEATH LAYER: The Hidden Wedding Date on Warm Ivory Parchment Plaque */}
          <div className="absolute inset-0 rounded-[28px] sm:rounded-[32px] bg-[#fcfaf5] border border-[#d4af37]/45 shadow-[inset_0_2px_10px_rgba(30,15,4,0.06)] flex flex-col items-center justify-center text-center p-3 select-none overflow-hidden">
            {/* Subtle watermark heart in template theme tint */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05]"
              style={{ color: theme.primary }}
            >
              <svg viewBox="0 0 100 100" className="w-28 h-28 fill-current">
                <path d="M50,32 C34,6 2,10 2,38 C2,64 30,82 50,96 C70,82 98,64 98,38 C98,10 66,6 50,32 Z" />
              </svg>
            </div>

            {/* Grand Auspicious Day Number */}
            <div className="font-cormorant text-5xl sm:text-6xl font-bold leading-none text-[#240e02] tracking-tight my-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)] relative z-10">
              {weddingDateInfo.day}
            </div>

            {/* Auspicious Month & Year */}
            <div className="font-cinzel text-xs sm:text-[13px] tracking-[0.22em] font-bold text-[#8c6227] uppercase mt-1 leading-tight relative z-10">
              {weddingDateInfo.month} {weddingDateInfo.year}
            </div>

            {/* Weekday / Time if available */}
            {weddingDateInfo.weekday && (
              <div className="font-marcellus text-[9px] sm:text-[9.5px] tracking-[0.16em] text-[#633a17] uppercase mt-1 relative z-10">
                {weddingDateInfo.weekday}
                {weddingDateInfo.time ? ` · ${weddingDateInfo.time}` : ""}
              </div>
            )}

            {/* Delicate Heart Ornament in theme color */}
            <div
              className="text-[9px] mt-1.5 opacity-80 relative z-10 transition-colors"
              style={{ color: theme.primary }}
            >
              ♥
            </div>
          </div>

          {/* TOP LAYER: Heart Sticker Canvas (Scratches to reveal date, then smoothly goes off) */}
          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            animate={{
              opacity: isScratched ? 0 : 1,
              scale: isScratched ? 1.12 : 1,
              filter: isScratched ? "blur(4px)" : "blur(0px)",
            }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute inset-0 z-10 flex items-center justify-center ${
              isScratched ? "pointer-events-none" : "pointer-events-auto"
            }`}
          >
            <canvas
              ref={canvasRef}
              style={{
                width: `${STICKER_WIDTH}px`,
                height: `${STICKER_HEIGHT}px`,
                touchAction: "none",
              }}
              onClick={handleHeartClick}
              onMouseDown={(e) => {
                isDrawing.current = true;
                lastPoint.current = null;
                scratchAt(e.clientX, e.clientY, true);
              }}
              onMouseUp={() => {
                isDrawing.current = false;
                lastPoint.current = null;
              }}
              onMouseLeave={() => {
                isDrawing.current = false;
                lastPoint.current = null;
              }}
              onMouseMove={(e) => {
                if (isDrawing.current) scratchAt(e.clientX, e.clientY);
              }}
              onTouchStart={(e) => {
                isDrawing.current = true;
                lastPoint.current = null;
                if (e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY, true);
              }}
              onTouchEnd={() => {
                isDrawing.current = false;
                lastPoint.current = null;
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
              }}
              className="cursor-pointer filter drop-shadow-[0_8px_22px_rgba(20,10,3,0.30)] transition-transform duration-200 active:scale-[0.98]"
            />
          </motion.div>

          {/* Particle Canvas for Heart Confetti, Flakes & Gold Dust */}
          <canvas
            ref={particleCanvasRef}
            className="absolute -inset-24 w-[calc(100%+192px)] h-[calc(100%+192px)] pointer-events-none z-20"
          />
        </div>

        {/* ===================================================================== */}
        {/* 3. INSTRUCTION / COMPLETION MESSAGE: Restrained & Premium            */}
        {/* ===================================================================== */}
        <div className="relative mt-3 min-h-[36px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {!isScratched ? (
              <motion.div
                key="scratch-prompt"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.4 }}
                className="flex items-center gap-1.5 text-[#936625] text-[9.5px] sm:text-[10px] font-cinzel font-semibold tracking-[0.2em] uppercase"
              >
                <Sparkles className="w-3 h-3 text-[#b38827] animate-pulse" />
                <span>Gently scratch the heart to reveal</span>
              </motion.div>
            ) : (
              <motion.div
                key="revealed-message"
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="flex flex-col items-center text-center"
              >
                <span className="font-cormorant italic text-[15px] sm:text-base text-[#4a2609] font-medium leading-tight">
                  A date worth waiting for
                </span>
                <span className="font-cinzel text-[8.5px] sm:text-[9px] tracking-[0.24em] text-[#936625] uppercase font-bold mt-0.5">
                  ✦ We can&apos;t wait to celebrate with you ✦
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Alias export for backward compatibility across all templates
export { ScratchHeartCard as GoldenWaxSealCard };
