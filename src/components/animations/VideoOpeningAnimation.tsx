"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface VideoOpeningAnimationProps {
  templateSlug: string;
  brideName: string;
  groomName: string;
  onComplete: () => void;
}

/**
 * Map of template slugs → their opening animation video paths.
 * All aliases for the same template point to the same video.
 */
const VIDEO_MAP: Record<string, string> = {
  // Batch 1
  "marigold-festive": "/videos/opening-animations/marigold-festive.mp4",
  "red-classic": "/videos/opening-animations/red-classic.mp4",
  "rose-classic": "/videos/opening-animations/rose-classic.mp4",

  // Batch 2: Lotus & Swan, Palace Garden, Mayura Classic
  "lotus-swans": "/videos/opening-animations/lotus-swans.mp4",
  "theertha-mandapam": "/videos/opening-animations/lotus-swans.mp4",
  "palace-garden": "/videos/opening-animations/palace-garden.mp4",
  "mayura-classic": "/videos/opening-animations/mayura-classic.mp4",

  // Crimson Red (uses red classic opening animation)
  "crimson-red": "/videos/opening-animations/red-classic.mp4",
  "kamalam-kalyanam": "/videos/opening-animations/red-classic.mp4",

  // Classical Gold
  "classical-gold": "/videos/opening-animations/classical-gold.mp4",
  "kadhal-editorial": "/videos/opening-animations/classical-gold.mp4",
};

/**
 * Returns the video path for templates that have opening animations,
 * or null if the template uses the default DoorReveal.
 */
export function getOpeningAnimationVideo(templateSlug: string): string | null {
  return VIDEO_MAP[templateSlug] || null;
}

export default function VideoOpeningAnimation({
  templateSlug,
  brideName,
  groomName,
  onComplete,
}: VideoOpeningAnimationProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"waiting" | "playing" | "fading">("waiting");
  const [videoLoaded, setVideoLoaded] = useState(false);

  const videoSrc = VIDEO_MAP[templateSlug];

  // Preload the video as soon as component mounts
  useEffect(() => {
    if (videoRef.current && videoSrc) {
      videoRef.current.load();
    }
  }, [videoSrc]);

  const handleVideoLoaded = useCallback(() => {
    setVideoLoaded(true);
  }, []);

  const handleTapToPlay = useCallback(() => {
    if (phase !== "waiting" || !videoRef.current) return;
    setPhase("playing");

    const video = videoRef.current;
    video.currentTime = 0;
    video.muted = false;
    video.volume = 1.0;
    video.play().catch((err) => {
      console.warn("Video play error:", err);
      // Fallback: if browser blocks unmuted audio on tap, fallback to muted
      video.muted = true;
      video.play().catch(() => onComplete());
    });
  }, [phase, onComplete]);

  const handleVideoEnded = useCallback(() => {
    // Start the fade-out transition to seamlessly reveal the template underneath
    setPhase("fading");
    setTimeout(() => {
      onComplete();
    }, 700); // Match fade-out animation duration
  }, [onComplete]);

  // Get theme-appropriate colors for the tap prompt
  const getThemeColors = () => {
    switch (templateSlug) {
      case "marigold-festive":
        return {
          bg: "bg-gradient-to-br from-[#1a0800] via-[#0d0400] to-[#000000]",
          text: "text-[#f5a623]",
          ring: "border-[#f5a623]/50",
          glow: "shadow-[0_0_40px_rgba(245,166,35,0.3)]",
          sub: "திருக்கல்யாண அழைப்பிதழ்",
        };
      case "red-classic":
      case "crimson-red":
      case "kamalam-kalyanam":
        return {
          bg: "bg-gradient-to-br from-[#2a0101] via-[#150000] to-[#000000]",
          text: "text-[#eed57c]",
          ring: "border-[#eed57c]/50",
          glow: "shadow-[0_0_40px_rgba(238,213,124,0.3)]",
          sub: "SHUBH VIVAH",
        };
      case "rose-classic":
        return {
          bg: "bg-gradient-to-br from-[#1a0510] via-[#0d020a] to-[#000000]",
          text: "text-[#e8b4b8]",
          ring: "border-[#e8b4b8]/50",
          glow: "shadow-[0_0_40px_rgba(232,180,184,0.3)]",
          sub: "SACRED WEDDING CELEBRATION",
        };
      case "lotus-swans":
      case "theertha-mandapam":
        return {
          bg: "bg-gradient-to-br from-[#02181e] via-[#010e14] to-[#000000]",
          text: "text-[#82e0d4]",
          ring: "border-[#82e0d4]/50",
          glow: "shadow-[0_0_40px_rgba(130,224,212,0.3)]",
          sub: "THE SACRED SANCTUM",
        };
      case "palace-garden":
        return {
          bg: "bg-gradient-to-br from-[#061826] via-[#030d17] to-[#000000]",
          text: "text-[#93c5fd]",
          ring: "border-[#93c5fd]/50",
          glow: "shadow-[0_0_40px_rgba(147,197,253,0.3)]",
          sub: "ROYAL PALACE GARDEN",
        };
      case "mayura-classic":
        return {
          bg: "bg-gradient-to-br from-[#021612] via-[#010c0a] to-[#000000]",
          text: "text-[#eed57c]",
          ring: "border-[#eed57c]/50",
          glow: "shadow-[0_0_40px_rgba(238,213,124,0.3)]",
          sub: "REGAL PEACOCK SANCTUM",
        };
      case "classical-gold":
      case "kadhal-editorial":
        return {
          bg: "bg-gradient-to-br from-[#1a1204] via-[#0d0902] to-[#000000]",
          text: "text-[#eed57c]",
          ring: "border-[#eed57c]/50",
          glow: "shadow-[0_0_40px_rgba(238,213,124,0.3)]",
          sub: "ROYAL GOLDEN SANCTUM",
        };
      default:
        return {
          bg: "bg-gradient-to-br from-[#0c0c0d] via-[#060607] to-[#010101]",
          text: "text-[#c2a353]",
          ring: "border-[#c2a353]/50",
          glow: "shadow-[0_0_40px_rgba(194,163,83,0.3)]",
          sub: "WEDDING CELEBRATION",
        };
    }
  };

  const theme = getThemeColors();

  if (!videoSrc) return null;

  return (
    <AnimatePresence>
      {phase !== "fading" || phase === "fading" ? (
        <motion.div
          key="video-opening"
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "fading" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className={`fixed inset-0 z-50 ${theme.bg} select-none ${
            phase === "fading" ? "pointer-events-none" : ""
          }`}
          style={{ willChange: "opacity" }}
        >
          {/* Preloaded video element with native video audio */}
          <video
            ref={videoRef}
            src={videoSrc}
            playsInline
            preload="auto"
            onLoadedData={handleVideoLoaded}
            onEnded={handleVideoEnded}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              phase !== "waiting" ? "opacity-100" : "opacity-0"
            }`}
            style={{ willChange: "opacity" }}
          />

          {/* Tap-to-open screen (shown before video plays) */}
          {phase === "waiting" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 flex flex-col items-center justify-center z-10 cursor-pointer"
              onClick={handleTapToPlay}
            >
              {/* Ornate corner accents */}
              <div className={`absolute top-6 left-6 w-10 h-10 border-t border-l ${theme.ring} opacity-40`} />
              <div className={`absolute top-6 right-6 w-10 h-10 border-t border-r ${theme.ring} opacity-40`} />
              <div className={`absolute bottom-6 left-6 w-10 h-10 border-b border-l ${theme.ring} opacity-40`} />
              <div className={`absolute bottom-6 right-6 w-10 h-10 border-b border-r ${theme.ring} opacity-40`} />

              {/* Sub-heading */}
              <motion.span
                initial={{ y: -15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className={`font-montserrat text-[9px] sm:text-[10px] tracking-[0.25em] ${theme.text} font-semibold uppercase mb-6`}
              >
                {theme.sub}
              </motion.span>

              {/* Couple Names */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="text-center mb-10"
              >
                <h2 className={`font-cinzel text-xl sm:text-2xl md:text-3xl tracking-widest ${theme.text} uppercase font-bold`}>
                  {brideName}
                </h2>
                <span className={`font-great-vibes text-lg sm:text-xl ${theme.text} opacity-70 block my-1`}>
                  and
                </span>
                <h2 className={`font-cinzel text-xl sm:text-2xl md:text-3xl tracking-widest ${theme.text} uppercase font-bold`}>
                  {groomName}
                </h2>
              </motion.div>

              {/* Animated tap circle */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="relative"
              >
                {/* Pulsing ring */}
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className={`absolute inset-0 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 ${theme.ring}`}
                />
                {/* Tap button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.9 }}
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 ${theme.ring} ${theme.glow} flex flex-col items-center justify-center cursor-pointer bg-black/30 backdrop-blur-sm`}
                >
                  <span className={`font-cinzel text-2xl sm:text-3xl ${theme.text}`}>✦</span>
                  <span className={`font-montserrat text-[8px] sm:text-[9px] font-bold tracking-[0.2em] uppercase mt-1 ${theme.text}`}>
                    OPEN
                  </span>
                </motion.button>
              </motion.div>

              {/* Pulsing instruction text */}
              <motion.p
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className={`font-serif text-[9px] sm:text-[10px] italic tracking-wider mt-6 ${theme.text} opacity-60`}
              >
                Tap to open invitation
              </motion.p>

              {/* Loading indicator if video not ready yet */}
              {!videoLoaded && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute bottom-12 flex items-center gap-2"
                >
                  <div className={`w-3 h-3 border-2 ${theme.ring} border-t-transparent rounded-full animate-spin`} />
                  <span className={`font-montserrat text-[8px] tracking-widest uppercase ${theme.text} opacity-40`}>
                    Loading...
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* During video playback – subtle gradient overlay at edges for polish */}
          {phase === "playing" && (
            <div className="absolute inset-0 pointer-events-none z-20">
              {/* Top gradient fade for seamless feel */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/20 to-transparent" />
              {/* Bottom gradient fade */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
