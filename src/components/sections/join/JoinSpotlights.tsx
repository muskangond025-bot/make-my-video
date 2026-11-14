"use client";

import React, { useRef, useEffect, useState } from "react";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";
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
  const [isMuted, setIsMuted] = useState<boolean>(true);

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

  // Silky Smooth GSAP ScrollTrigger Pinning: Fully synchronized with Lenis to eliminate 1mm jerk on mobile
  useEffect(() => {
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

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[320vh] select-none"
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
  );
};
