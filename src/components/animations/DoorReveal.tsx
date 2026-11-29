"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import FloatingFlowers from "./FloatingFlowers";

interface DoorRevealProps {
  brideName: string;
  groomName: string;
  templateSlug: string;
  onOpen: () => void;
}

export default function DoorReveal({ brideName, groomName, templateSlug, onOpen }: DoorRevealProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    setIsOpening(true);
    // Trigger callback after animation completes
    setTimeout(() => {
      onOpen();
    }, 1200);
  };

  // Get theme styles based on template slug
  const getTheme = () => {
    switch (templateSlug) {
      case "sage-classic":
        return {
          doorBg: "bg-gradient-to-br from-[#1f3324] via-[#132117] to-[#08100a]",
          goldBorder: "border-[#eed57c]/30",
          accentColor: "text-[#eed57c]",
          sealBg: "bg-gradient-to-r from-[#b3811b] via-[#eed57c] to-[#b3811b]",
          sealText: "text-black",
          badge: "🌿",
          sub: "SERENE BOTANICAL UNION"
        };
      case "lavender-classic":
        return {
          doorBg: "bg-gradient-to-br from-[#2a1d3d] via-[#1a1128] to-[#0c0714]",
          goldBorder: "border-[#d8c4eb]/30",
          accentColor: "text-[#e9dcf7]",
          sealBg: "bg-gradient-to-r from-[#d8c4eb] via-[#ffffff] to-[#d8c4eb]",
          sealText: "text-[#3b2559]",
          badge: "✿",
          sub: "WISTERIA CELEBRATION"
        };
      case "rose-classic":
        return {
          doorBg: "bg-gradient-to-br from-[#2d121c] via-[#1a0910] to-[#0a0205]",
          goldBorder: "border-[#fbcfe8]/30",
          accentColor: "text-[#fbcfe8]",
          sealBg: "bg-gradient-to-r from-[#fbcfe8] via-[#ffffff] to-[#fbcfe8]",
          sealText: "text-[#831843]",
          badge: "❀",
          sub: "ELEGANT CELEBRATION"
        };
      case "mayura-classic":
        return {
          doorBg: "bg-gradient-to-br from-[#0b2f3d] via-[#061c26] to-[#020c11]",
          goldBorder: "border-[#fcd34d]/35",
          accentColor: "text-[#fcd34d]",
          sealBg: "bg-gradient-to-r from-[#b3811b] via-[#eed57c] to-[#b3811b]",
          sealText: "text-black",
          badge: "✦",
          sub: "ROYAL WEDDING CELEBRATION"
        };
      case "palace-garden":
      default:
        return {
          doorBg: "bg-gradient-to-br from-[#06241a] via-[#02130d] to-[#000503]",
          goldBorder: "border-[#d4af37]/40",
          accentColor: "text-[#d4af37]",
          sealBg: "bg-gradient-to-r from-[#b3811b] via-[#eed57c] to-[#b3811b]",
          sealText: "text-black",
          badge: "❤",
          sub: "WEDDING CELEBRATION"
        };
    }
  };

  const theme = getTheme();
  
  // Initials (e.g. A & K)
  const initials = `${brideName?.charAt(0) || "B"}&${groomName?.charAt(0) || "G"}`;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none flex">
      {/* Theme-specific particles before opening */}
      {!isOpening && (
        <>
          {templateSlug === "rose-classic" && <FloatingFlowers type="rose" count={20} />}
          {templateSlug === "palace-garden" && <FloatingFlowers type="gold" count={20} />}
        </>
      )}

      {/* Left Door Panel */}
      <motion.div
        initial={{ x: 0 }}
        animate={isOpening ? { x: "-100%" } : { x: 0 }}
        transition={{ duration: 1.2, ease: [0.77, 0, 0.175, 1] }}
        className={`w-1/2 h-full ${theme.doorBg} border-r border-gold-500/20 flex items-center justify-end relative`}
      >
        {/* Left Ornate Panels */}
        <div className={`absolute top-8 left-8 bottom-8 right-4 border ${theme.goldBorder} flex flex-col justify-between p-6 pointer-events-none`}>
          <div className={`w-8 h-8 border-t-2 border-l-2 ${theme.accentColor} opacity-60`} />
          <div className={`w-8 h-8 border-b-2 border-l-2 ${theme.accentColor} opacity-60`} />
        </div>
      </motion.div>

      {/* Right Door Panel */}
      <motion.div
        initial={{ x: 0 }}
        animate={isOpening ? { x: "100%" } : { x: 0 }}
        transition={{ duration: 1.2, ease: [0.77, 0, 0.175, 1] }}
        className={`w-1/2 h-full ${theme.doorBg} border-l border-gold-500/20 flex items-center justify-start relative`}
      >
        {/* Right Ornate Panels */}
        <div className={`absolute top-8 right-8 bottom-8 left-4 border ${theme.goldBorder} flex flex-col justify-between p-6 pointer-events-none`}>
          <div className={`w-8 h-8 border-t-2 border-r-2 ${theme.accentColor} opacity-60`} />
          <div className={`w-8 h-8 border-b-2 border-r-2 ${theme.accentColor} opacity-60`} />
        </div>
      </motion.div>

      {/* Floating Center Wax Seal & Invitation Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 w-full px-6 text-center">
        <motion.div
          animate={isOpening ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center w-full max-w-[90%] sm:max-w-md"
        >
          {/* Ornate Header */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-center mb-8 w-full"
          >
            <span className={`font-montserrat text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] ${theme.accentColor} font-semibold uppercase block mb-1 break-words px-2`}>
              {theme.sub}
            </span>
            <div className="flex items-center justify-center gap-1.5 text-xs text-gold-300/40">
              <span className="w-8 h-[1px] bg-gold-600/20" />
              <Sparkles className="w-3.5 h-3.5" />
              <span className="w-8 h-[1px] bg-gold-600/20" />
            </div>
          </motion.div>
 
          {/* Couple Names */}
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            className={`font-cinzel door-couple-names text-lg sm:text-2xl md:text-3xl tracking-wider sm:tracking-widest text-center ${theme.accentColor} mb-8 uppercase font-bold break-words w-full px-4`}
          >
            {brideName} <br />
            <span className="font-great-vibes text-lg sm:text-xl lowercase block my-1">and</span>
            {groomName}
          </motion.h2>
 
          {/* Interactive Wax Seal */}
          <motion.button
            onClick={handleOpen}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full ${theme.sealBg} ${theme.sealText} shadow-[0_0_30px_rgba(212,175,55,0.4)] flex flex-col items-center justify-center border-4 border-black/10 cursor-pointer relative group`}
          >
            <div className="absolute inset-2 border border-black/10 rounded-full border-dashed animate-[spin_40s_linear_infinite]" />
            <span className="text-xl sm:text-2xl font-bold font-cinzel leading-none">{theme.badge}</span>
            <span className="font-montserrat text-[7px] sm:text-[8px] font-extrabold tracking-widest uppercase mt-0.5 sm:mt-1">OPEN</span>
          </motion.button>
 
          {/* Floating Instructions */}
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={`font-serif text-[9px] sm:text-[10px] italic tracking-wider mt-4 ${theme.accentColor} opacity-70`}
          >
            Tap seal to open invitation
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
