"use client";

import { useState } from "react";
import {
  IndianRupee,
  FileText,
  MapPin,
  Users,
  Sparkles,
  Check,
  Table as TableIcon,
  LayoutGrid,
} from "lucide-react";

export interface ComparisonFeature {
  name: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  printed: string;
  whatsapp: string;
  varnam: string;
}

export const COMPARISON_FEATURES: ComparisonFeature[] = [
  {
    name: "Cost & Distribution",
    icon: IndianRupee,
    printed: "Expensive to print and distribute",
    whatsapp: "Digital sharing",
    varnam: "Affordable digital alternative",
  },
  {
    name: "Wedding Information",
    icon: FileText,
    printed: "Limited space",
    whatsapp: "Fixed video content",
    varnam: "Complete wedding details in one place",
  },
  {
    name: "Venue Navigation",
    icon: MapPin,
    printed: "No integrated maps",
    whatsapp: "No integrated maps",
    varnam: "Google Maps integration",
  },
  {
    name: "Guest Management",
    icon: Users,
    printed: "Manual follow-ups",
    whatsapp: "Manual follow-ups",
    varnam: "Online RSVP tracking",
  },
  {
    name: "Interactivity",
    icon: Sparkles,
    printed: "Static card",
    whatsapp: "Watch-only video",
    varnam: "Cinematic, interactive experience",
  },
];

export default function ComparisonSection() {
  const [mobileView, setMobileView] = useState<"table" | "cards">("table");

  return (
    <section
      id="comparison"
      className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6 relative bg-white border-t border-zinc-150 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Heading & Subheading (Matching site standards) */}
        <div className="text-center max-w-2xl sm:max-w-3xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 font-serif leading-tight">
            More Than an Invitation. A Complete Wedding Experience.
          </h2>
          <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm md:text-base text-zinc-600 font-normal leading-relaxed max-w-lg sm:max-w-xl mx-auto">
            Compare the traditional way of inviting guests with a modern wedding invitation website.
          </p>
        </div>

        {/* Mobile View Switcher (Visible on mobile only) */}
        <div className="flex md:hidden items-center justify-center mb-6">
          <div className="inline-flex p-1 bg-zinc-100/90 rounded-full border border-zinc-200 text-xs font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => setMobileView("table")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                mobileView === "table"
                  ? "bg-white text-zinc-900 font-semibold shadow-xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView("cards")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                mobileView === "cards"
                  ? "bg-white text-zinc-900 font-semibold shadow-xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* DESKTOP & TABLET VIEW: 4-Column Luxury Comparison Table  */}
        {/* ======================================================== */}
        <div className="hidden md:block">
          <div className="w-full">
            {/* Table Header Row */}
            <div className="grid grid-cols-12 items-end">
              {/* Column 1 Header: Features */}
              <div className="col-span-3 pb-4 px-4 text-left">
                <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-zinc-400">
                  Features
                </span>
              </div>

              {/* Column 2 Header: Printed Cards */}
              <div className="col-span-3 pb-4 px-4 text-center">
                <h3 className="text-sm lg:text-base font-semibold text-zinc-500">
                  Printed Cards
                </h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">Physical card</p>
              </div>

              {/* Column 3 Header: WhatsApp Videos */}
              <div className="col-span-3 pb-4 px-4 text-center">
                <h3 className="text-sm lg:text-base font-semibold text-zinc-500">
                  WhatsApp Videos
                </h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">MP4 video format</p>
              </div>

              {/* Column 4 Header: Varnam Website (Elevated Champagne Pillar) */}
              <div className="col-span-3 bg-[#fffdf7] border-t border-x border-[#eed57c]/80 rounded-t-2xl pt-5 pb-4 px-5 text-center shadow-[0_-4px_20px_rgba(212,163,37,0.05)] relative">
                {/* Gold Pill Badge */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9.5px] font-bold tracking-[0.16em] uppercase bg-[#fbf5ea] text-[#8f6018] border border-[#eed57c]/90 mb-2">
                  THE COMPLETE EXPERIENCE
                </span>
                <h3 className="text-base lg:text-lg font-serif font-bold text-zinc-950">
                  Varnam Website
                </h3>
                <p className="text-[11px] text-[#916710] font-medium mt-0.5">
                  Interactive &amp; all-in-one
                </p>
              </div>
            </div>

            {/* Table Body Rows (5 Core Features) */}
            <div className="border-b border-zinc-200/80">
              {COMPARISON_FEATURES.map((item, idx) => {
                const isLast = idx === COMPARISON_FEATURES.length - 1;
                const IconComponent = item.icon;

                return (
                  <div
                    key={item.name}
                    className="grid grid-cols-12 items-center border-t border-zinc-200/70 transition-colors duration-200 hover:bg-zinc-50/50 group"
                  >
                    {/* Column 1: Feature Label + Icon */}
                    <div className="col-span-3 py-4 lg:py-5 px-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0 text-zinc-600 group-hover:text-zinc-900 transition-colors">
                        <IconComponent className="w-4 h-4" strokeWidth={1.8} />
                      </div>
                      <span className="text-xs lg:text-[14px] font-medium text-zinc-900">
                        {item.name}
                      </span>
                    </div>

                    {/* Column 2: Printed Cards */}
                    <div className="col-span-3 py-4 lg:py-5 px-4 text-center text-xs lg:text-[13.5px] text-zinc-500 font-normal leading-snug">
                      {item.printed}
                    </div>

                    {/* Column 3: WhatsApp Videos */}
                    <div className="col-span-3 py-4 lg:py-5 px-4 text-center text-xs lg:text-[13.5px] text-zinc-500 font-normal leading-snug">
                      {item.whatsapp}
                    </div>

                    {/* Column 4: Varnam Website (Champagne Gold Highlight) */}
                    <div
                      className={`col-span-3 py-4 lg:py-5 px-5 bg-[#fffdf7] border-x border-[#eed57c]/80 group-hover:bg-[#fff9eb]/70 transition-colors ${
                        isLast
                          ? "rounded-b-2xl border-b shadow-[0_12px_24px_rgba(212,163,37,0.06)]"
                          : ""
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-4 h-4 rounded-full bg-[#fbf5ea] border border-[#eed57c] flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 text-[#916710]" strokeWidth={2.75} />
                        </span>
                        <span className="text-xs lg:text-[13.5px] font-semibold text-zinc-900 leading-snug">
                          {item.varnam}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* MOBILE VIEW OPTION 1: Horizontal Scrollable Table with   */}
        {/* Sticky Feature Labels Column                             */}
        {/* ======================================================== */}
        {mobileView === "table" && (
          <div className="md:hidden">
            <p className="text-[11px] text-zinc-400 text-center mb-2.5">
              ← Swipe horizontally to compare →
            </p>
            <div className="border border-zinc-200/90 rounded-2xl overflow-x-auto bg-white shadow-xs">
              <div className="min-w-[620px]">
                {/* Header Row */}
                <div className="grid grid-cols-12 items-end bg-[#fafaf9] border-b border-zinc-200">
                  <div className="col-span-4 p-3 sticky left-0 bg-[#fafaf9] z-20 shadow-[2px_0_6px_rgba(0,0,0,0.04)]">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-400">
                      Features
                    </span>
                  </div>
                  <div className="col-span-2.5 p-3 text-center">
                    <span className="text-xs font-semibold text-zinc-500 block">
                      Printed Cards
                    </span>
                  </div>
                  <div className="col-span-2.5 p-3 text-center">
                    <span className="text-xs font-semibold text-zinc-500 block">
                      WhatsApp Videos
                    </span>
                  </div>
                  <div className="col-span-3 p-3 text-center bg-[#fffdf7] border-l border-[#eed57c]/70">
                    <span className="inline-block px-1.5 py-0.5 rounded-full text-[8.5px] font-bold tracking-wider uppercase bg-[#fbf5ea] text-[#8f6018] border border-[#eed57c] mb-1">
                      COMPLETE
                    </span>
                    <span className="text-xs font-serif font-bold text-zinc-950 block">
                      Varnam
                    </span>
                  </div>
                </div>

                {/* Rows */}
                {COMPARISON_FEATURES.map((item, idx) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={item.name}
                      className={`grid grid-cols-12 items-center text-xs ${
                        idx !== 0 ? "border-t border-zinc-150" : ""
                      }`}
                    >
                      {/* Sticky Feature Name */}
                      <div className="col-span-4 p-3.5 sticky left-0 bg-white z-20 flex items-center gap-2 shadow-[2px_0_6px_rgba(0,0,0,0.04)]">
                        <div className="w-5 h-5 rounded bg-zinc-100 flex items-center justify-center shrink-0 text-zinc-600">
                          <IconComponent className="w-3 h-3" strokeWidth={1.75} />
                        </div>
                        <span className="font-medium text-zinc-900 text-[11.5px] leading-tight">
                          {item.name}
                        </span>
                      </div>

                      {/* Printed Cards */}
                      <div className="col-span-2.5 p-3.5 text-center text-[11px] text-zinc-500 leading-snug">
                        {item.printed}
                      </div>

                      {/* WhatsApp Videos */}
                      <div className="col-span-2.5 p-3.5 text-center text-[11px] text-zinc-500 leading-snug">
                        {item.whatsapp}
                      </div>

                      {/* Varnam */}
                      <div className="col-span-3 p-3.5 bg-[#fffdf7] border-l border-[#eed57c]/70">
                        <div className="flex items-start gap-1.5">
                          <Check className="w-3 h-3 text-[#916710] shrink-0 mt-0.5" strokeWidth={2.5} />
                          <span className="text-[11px] font-semibold text-zinc-900 leading-snug">
                            {item.varnam}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MOBILE VIEW OPTION 2: Vertically Stacked Cards           */}
        {/* ======================================================== */}
        {mobileView === "cards" && (
          <div className="md:hidden space-y-4">
            {/* 1. Printed Cards Card */}
            <div className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-150 mb-3">
                <h3 className="font-semibold text-zinc-700 text-sm">Printed Cards</h3>
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                  Traditional
                </span>
              </div>
              <ul className="space-y-3">
                {COMPARISON_FEATURES.map((item) => (
                  <li key={item.name} className="flex items-start justify-between gap-3 text-xs">
                    <span className="text-zinc-500 font-medium shrink-0">{item.name}</span>
                    <span className="text-zinc-500 text-right leading-tight">{item.printed}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. WhatsApp Videos Card */}
            <div className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-150 mb-3">
                <h3 className="font-semibold text-zinc-700 text-sm">WhatsApp Videos</h3>
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                  MP4 Video
                </span>
              </div>
              <ul className="space-y-3">
                {COMPARISON_FEATURES.map((item) => (
                  <li key={item.name} className="flex items-start justify-between gap-3 text-xs">
                    <span className="text-zinc-500 font-medium shrink-0">{item.name}</span>
                    <span className="text-zinc-500 text-right leading-tight">{item.whatsapp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Varnam Website Card (Featured Highlight) */}
            <div className="bg-[#fffdf7] border-2 border-[#eed57c] rounded-2xl p-5 shadow-md relative">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#eed57c]/60 mb-3.5">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase bg-[#fbf5ea] text-[#8f6018] border border-[#eed57c] mb-1">
                    THE COMPLETE EXPERIENCE
                  </span>
                  <h3 className="font-serif font-bold text-zinc-950 text-base">
                    Varnam Website
                  </h3>
                </div>
              </div>
              <ul className="space-y-3.5">
                {COMPARISON_FEATURES.map((item) => (
                  <li key={item.name} className="flex items-start justify-between gap-3 text-xs">
                    <span className="text-zinc-600 font-medium shrink-0">{item.name}</span>
                    <span className="flex items-center gap-1.5 text-zinc-950 font-semibold text-right leading-tight">
                      <Check className="w-3.5 h-3.5 text-[#916710] shrink-0" strokeWidth={2.5} />
                      {item.varnam}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
