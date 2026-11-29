"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "lucide-react";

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
  // Rose Classic
  "rose-classic": "/videos/opening-animations/rose-classic.mp4",
  "classic-rose": "/videos/opening-animations/rose-classic.mp4",
  "swarna-rose": "/videos/opening-animations/rose-classic.mp4",
  "blush-classic": "/videos/opening-animations/rose-classic.mp4",

  // Palace Garden & Mayura Classic
  "palace-garden": "/videos/opening-animations/palace-garden.mp4",
  "mayura-palace": "/videos/opening-animations/palace-garden.mp4",
  "royal-garden": "/videos/opening-animations/palace-garden.mp4",
  "mayura-mandapam": "/videos/opening-animations/palace-garden.mp4",
  "mayura-classic": "/videos/opening-animations/mayura-classic.mp4",
  "peacock-classic": "/videos/opening-animations/mayura-classic.mp4",

  // Sage Classic
  "sage-classic": "/videos/opening-animations/sage-classic.mp4",
  "pista-classic": "/videos/opening-animations/sage-classic.mp4",
  "mint-classic": "/videos/opening-animations/sage-classic.mp4",
  "emerald-classic": "/videos/opening-animations/sage-classic.mp4",

  // Lavender Classic
  "lavender-classic": "/videos/opening-animations/lavender-classic.mp4",
  "lilac-classic": "/videos/opening-animations/lavender-classic.mp4",
  "purple-classic": "/videos/opening-animations/lavender-classic.mp4",
  "wisteria-classic": "/videos/opening-animations/lavender-classic.mp4",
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

  const rawSrc = VIDEO_MAP[templateSlug];
  // #t=0.001 instructs browsers (including iOS Safari and Chrome) to render the first frame immediately while paused
  const videoSrc = rawSrc ? `${rawSrc}#t=0.001` : null;

  // Preload and seek to first frame immediately
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !rawSrc) return;

    const handleReady = () => {
      if (video.currentTime === 0) {
        try {
          video.currentTime = 0.001;
        } catch {
          // ignore
        }
      }
      setVideoLoaded(true);
    };

    video.addEventListener("loadedmetadata", handleReady);
    video.addEventListener("loadeddata", handleReady);

    if (video.readyState >= 2) {
      handleReady();
    } else {
      video.load();
    }

    return () => {
      video.removeEventListener("loadedmetadata", handleReady);
      video.removeEventListener("loadeddata", handleReady);
    };
  }, [rawSrc]);

  const handleTapToPlay = useCallback(() => {
    if (phase !== "waiting" || !videoRef.current) return;
    const video = videoRef.current;
    setPhase("playing");

    video.currentTime = 0;
    video.muted = false;
    video.volume = 1.0;
    video.play().catch((err) => {
      console.warn("Video play error with audio, trying muted:", err);
      // Fallback: if browser blocks unmuted audio on user gesture, play muted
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

  if (!videoSrc) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="video-opening"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === "fading" ? 0 : 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
        className={`fixed inset-0 z-50 bg-black select-none ${
          phase === "fading" ? "pointer-events-none" : ""
        }`}
        style={{ willChange: "opacity" }}
      >
        {/* Full-screen video element: first frame is directly visible when waiting */}
        <video
          ref={videoRef}
          src={videoSrc}
          playsInline
          preload="auto"
          muted={phase === "waiting"}
          onEnded={handleVideoEnded}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ willChange: "opacity" }}
        />

        {/* Center "Click to Open" prompt overlaid directly on top of the first frame */}
        {phase === "waiting" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 flex items-center justify-center z-20 cursor-pointer bg-black/15"
            onClick={handleTapToPlay}
          >
            {/* Subtle background glow */}
            <div className="absolute w-52 h-52 rounded-full bg-black/25 blur-2xl pointer-events-none" />

            {/* Center Click To Open Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={(e) => {
                e.stopPropagation();
                handleTapToPlay();
              }}
              className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-white/70 hover:border-amber-300 bg-black/45 hover:bg-black/65 backdrop-blur-md shadow-[0_16px_50px_rgba(0,0,0,0.7)] flex flex-col items-center justify-center cursor-pointer select-none transition-all group"
            >
              {/* Pulsing Outer Aura Ring */}
              <motion.div
                animate={{ scale: [1, 1.25, 1], opacity: [0.55, 0.15, 0.55] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                className="absolute -inset-2.5 rounded-full border border-amber-300/60 pointer-events-none"
              />

              {/* Play Icon */}
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 border border-white/40 flex items-center justify-center text-amber-300 group-hover:bg-amber-400 group-hover:text-zinc-950 transition-all mb-1 shadow-sm">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>

              {/* Button Text */}
              <span className="font-cinzel text-[9.5px] sm:text-[10px] font-bold tracking-[0.22em] uppercase text-zinc-100 group-hover:text-amber-200 transition-colors text-center px-2">
                CLICK TO OPEN
              </span>
            </motion.button>
          </motion.div>
        )}

        {/* During video playback: subtle top/bottom shadow gradients for film polish */}
        {phase === "playing" && (
          <div className="absolute inset-0 pointer-events-none z-10">
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/25 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/25 to-transparent" />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
