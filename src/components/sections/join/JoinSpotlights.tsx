"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

interface SpotlightItem {
  id: string;
  number: string;
  title: string;
  description: string;
  tags: string[];
  videoUrl: string;
}

const SPOTLIGHTS: SpotlightItem[] = [
  {
    id: "mayuri",
    number: "01",
    title: "MAYURI K",
    description:
      "Working with Make My Vid has been a game-changer. I get steady projects from national and international brands, allowing me to focus on storytelling and color craft without the hassle of client acquisition.",
    tags: ["Remote Editing", "Lead Video Editor", "2026"],
    videoUrl:
      "https://storage.googleapis.com/mkv_imagesbackend/partnerships/67ac2ff62d47d_Community%20Video%20Editor.mp4",
  },
  {
    id: "aryan",
    number: "02",
    title: "ARYAN P",
    description:
      "I never thought shooting cinematic content on phone gear could become a full-time career. Now I capture events and commercial reels for top enterprises with complete schedule freedom.",
    tags: ["Mobile Cinematography", "Field Videographer", "2026"],
    videoUrl:
      "https://storage.googleapis.com/mkv_imagesbackend/partnerships/67ac30181be6e__Community%20Phone%20Videographer.mp4",
  },
  {
    id: "tanvi",
    number: "03",
    title: "TANVI M",
    description:
      "From 3D product renders to kinetic typography, Make My Vid connects me with commercial shoots across Mumbai and London. The creative freedom and prompt payouts make it unmatched.",
    tags: ["3D Motion Design", "Title Designer", "2026"],
    videoUrl:
      "https://cdn.jsdelivr.net/gh/dumemearts/dumemearts-portfolio-2025@3e1bcf83b8c0f8153588ef8196097f062f913a04/videos/logitech-NEW-compressed.mp4",
  },
];

export const JoinSpotlights: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [mobileDirection, setMobileDirection] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const goToMobileSpotlight = (nextIdx: number) => {
    const wrapped = (nextIdx + SPOTLIGHTS.length) % SPOTLIGHTS.length;
    setMobileDirection(nextIdx >= activeIndex ? 1 : -1);
    setActiveIndex(wrapped);
  };

  // Manage video playback so only the active video decodes/plays (prevents mobile jerking and battery/GPU lag)
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      vid.muted = isMuted;
      if (idx === activeIndex) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, isMuted]);

  // Silky Smooth GSAP ScrollTrigger Pinning (Desktop >= 768px only)
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        pin: stage,
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          let nextIndex = 0;
          if (p > 0.62) {
            nextIndex = 2;
          } else if (p > 0.31) {
            nextIndex = 1;
          } else {
            nextIndex = 0;
          }
          setActiveIndex((prev) => (prev !== nextIndex ? nextIndex : prev));
        },
      });
    }, container);

    return () => ctx.revert();
  }, []);

  const activeMobileItem = SPOTLIGHTS[activeIndex] || SPOTLIGHTS[0];

  return (
    <>
      {/* ================================================================= */}
      {/* MOBILE SWIPEABLE SPOTLIGHT DECK (< 768px only)                    */}
      {/* ================================================================= */}
      <section className="md:!hidden relative w-full py-10 px-4 select-none overflow-hidden">
        <div className="max-w-[440px] mx-auto flex flex-col gap-4">
          {/* Creator Pill Switcher */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-white/80 border border-[#141416]/10 shadow-sm">
            {SPOTLIGHTS.map((s, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToMobileSpotlight(idx)}
                  className="relative flex-1 py-2 px-2 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider cursor-pointer"
                >
                  {isActive && (
                    <motion.span
                      layoutId="joinSpotlightMobilePill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#141416]"
                    />
                  )}
                  <span
                    className={`relative z-10 flex items-center justify-center gap-1 ${
                      isActive ? "text-white" : "text-[#4A4658]"
                    }`}
                  >
                    <span className={isActive ? "text-[#D5FF3F]" : "text-[#7567EE]"}>{s.number}</span>
                    <span className="truncate">{s.title.split(" ")[0]}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Swipeable Spotlight Card */}
          <AnimatePresence mode="wait" custom={mobileDirection}>
            <motion.div
              key={activeMobileItem.id}
              custom={mobileDirection}
              initial={{ opacity: 0, x: mobileDirection * 36, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -mobileDirection * 36, scale: 0.97 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -45 || info.velocity.x < -280) {
                  goToMobileSpotlight(activeIndex + 1);
                } else if (info.offset.x > 45 || info.velocity.x > 280) {
                  goToMobileSpotlight(activeIndex - 1);
                }
              }}
              className="rounded-[26px] bg-white border border-[#141416]/10 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.08)] flex flex-col gap-3.5 touch-pan-y cursor-grab active:cursor-grabbing"
            >
              {/* Video Container */}
              <div className="relative rounded-[18px] overflow-hidden bg-black aspect-[16/10] w-full shadow-inner">
                <video
                  src={activeMobileItem.videoUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover pointer-events-none"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMuted(!isMuted);
                  }}
                  className="absolute top-2.5 right-2.5 z-20 p-2 rounded-full bg-black/65 backdrop-blur-md hover:bg-[#7567EE] transition-colors cursor-pointer border border-white/20"
                  aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                >
                  {isMuted ? (
                    <VolumeX size={15} className="text-white" />
                  ) : (
                    <Volume2 size={15} className="text-[#D5FF3F]" />
                  )}
                </button>
                <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-[#D5FF3F]">
                  CREATOR {activeMobileItem.number} / 03
                </span>
              </div>

              {/* Creator Title & Quote */}
              <div>
                <div className="flex items-baseline gap-2 mb-1.5">
                  <h3
                    className="uppercase text-[#141416] leading-none"
                    style={{
                      fontFamily: "'Humane', sans-serif",
                      fontWeight: 500,
                      fontSize: "48px",
                    }}
                  >
                    {activeMobileItem.title}
                  </h3>
                  <span className="text-sm font-mono text-[#7567EE] font-bold">
                    ({activeMobileItem.number})
                  </span>
                </div>
                <p className="text-xs text-[#4A4658] leading-relaxed">
                  {activeMobileItem.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeMobileItem.tags.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="inline-flex items-center rounded-full border border-[#141416]/15 bg-[#F8F6F2] px-2.5 py-1 text-[10px] font-sans font-semibold text-[#141416]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Controls */}
          <div className="flex items-center justify-between gap-4 px-1">
            <div className="flex-1 h-1.5 rounded-full bg-[#141416]/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#7567EE]"
                animate={{ width: `${((activeIndex + 1) / SPOTLIGHTS.length) * 100}%` }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToMobileSpotlight(activeIndex - 1)}
                aria-label="Previous spotlight"
                className="w-10 h-10 rounded-full bg-white border border-[#141416]/15 flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#141416]" strokeWidth={2.25} />
              </button>
              <button
                type="button"
                onClick={() => goToMobileSpotlight(activeIndex + 1)}
                aria-label="Next spotlight"
                className="w-10 h-10 rounded-full bg-[#141416] flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 text-[#D5FF3F]" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* DESKTOP & TABLET PINNED SPOTLIGHTS (>= 768px - UNCHANGED)         */}
      {/* ================================================================= */}
      <div
        ref={containerRef}
        className="!hidden md:!block relative w-full h-[320vh] select-none"
      >
      {/* Pinned Stage: Centered in the viewport, GSAP-pinned for zero-jerk scrolling */}
      <div
        ref={stageRef}
        className="w-full h-screen h-[100dvh] flex items-center justify-center px-3 xs:px-4 sm:px-8 z-10"
      >
        
        {/* Stationary Light Stage Card */}
        <div className="w-full max-w-[1360px] rounded-[28px] sm:rounded-[48px] bg-white border border-[#141416]/10 text-[#141416] p-5 xs:p-6 sm:p-10 lg:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.06)] relative overflow-hidden">
          
          {/* Two-Column Internal Sliding Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-14 items-center">
            
            {/* ------------------------------------------------------------------- */}
            {/* LEFT COLUMN: ROLLING TYPOGRAPHY & TAGS STACK                        */}
            {/* ------------------------------------------------------------------- */}
            <div className="lg:col-span-6 flex flex-col justify-between overflow-hidden">
              <div>
                {/* 1. Rolling Title Stack (Zero bottom clipping, exact 100% item slots) */}
                <div className="h-[60px] xs:h-[72px] sm:h-[105px] lg:h-[120px] overflow-hidden relative mb-2 sm:mb-4">
                  <div
                    className="h-full flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    style={{
                      transform: `translateY(-${activeIndex * 100}%)`,
                    }}
                  >
                    {SPOTLIGHTS.map((s) => (
                      <div
                        key={s.id}
                        className="h-full shrink-0 flex items-baseline gap-2.5 sm:gap-4"
                      >
                        <h3
                          className="uppercase text-[#141416] tracking-tight leading-none"
                          style={{
                            fontFamily: "'Humane', sans-serif",
                            fontWeight: 500,
                            fontSize: "clamp(52px, 8.5vw, 120px)",
                            lineHeight: 0.85,
                            letterSpacing: "0.01em",
                          }}
                        >
                          {s.title}
                        </h3>
                        <span className="text-lg sm:text-2xl font-mono text-[#7567EE] font-bold">
                          ({s.number})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Rolling Description (Generous height so multi-line text is never clipped on phones) */}
                <div className="h-[120px] xs:h-[110px] sm:h-[115px] lg:h-[120px] overflow-hidden relative mb-3 sm:mb-6">
                  <div
                    className="h-full flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    style={{
                      transform: `translateY(-${activeIndex * 100}%)`,
                    }}
                  >
                    {SPOTLIGHTS.map((s) => (
                      <div key={s.id} className="h-full shrink-0 flex items-start">
                        <p className="typo-body text-[#4A4658] font-normal leading-relaxed text-xs xs:text-sm sm:text-base max-w-xl">
                          {s.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Rolling Pill Tags Stack (Clean padding & whitespace-nowrap so tags fit without chopping) */}
              <div className="h-9 sm:h-12 overflow-hidden relative mt-1 sm:mt-2">
                <div
                  className="h-full flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                  style={{
                    transform: `translateY(-${activeIndex * 100}%)`,
                  }}
                >
                  {SPOTLIGHTS.map((s) => (
                    <div key={s.id} className="h-full shrink-0 flex items-center gap-1.5 sm:gap-2.5">
                      {s.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="inline-flex items-center rounded-full border border-[#141416]/20 bg-[#F8F6F2] px-2.5 xs:px-3 sm:px-5 py-1 sm:py-2 text-[10px] xs:text-[11px] sm:text-xs font-sans font-semibold text-[#141416] whitespace-nowrap"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* RIGHT COLUMN: ROLLING MEDIA REEL (Exact Video Strip)                */}
            {/* ------------------------------------------------------------------- */}
            <div className="lg:col-span-6 rounded-[20px] sm:rounded-[36px] bg-[#F8F6F2] p-2 sm:p-4 lg:p-5 border border-[#141416]/10 shadow-lg relative overflow-hidden">
              <div className="relative rounded-[16px] sm:rounded-[28px] overflow-hidden bg-black aspect-[16/10] sm:aspect-[16/9] w-full shadow-inner">
                {/* Rolling Video Strip */}
                <div
                  className="w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] flex flex-col"
                  style={{
                    transform: `translateY(-${activeIndex * 100}%)`,
                  }}
                >
                  {SPOTLIGHTS.map((s, idx) => (
                    <div key={s.id} className="w-full h-full shrink-0 relative">
                      <video
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        src={s.videoUrl}
                        loop
                        muted={isMuted}
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Minimal Audio Mute/Unmute Toggle */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 sm:p-2.5 rounded-full bg-black/60 backdrop-blur-md text-white hover:bg-[#7567EE] transition-colors cursor-pointer border border-white/20"
                    title={isMuted ? "Unmute audio" : "Mute audio"}
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                  >
                    {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
    </>
  );
};
