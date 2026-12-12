"use client";

import React, { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";

interface ProjectsHeroProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  categories?: string[];
  selectedCategory?: string;
  onSelectCategory?: (cat: string) => void;
  totalProjects?: number;
}

export const ProjectsHero: React.FC<ProjectsHeroProps> = () => {
  const containerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    const textEl = textRef.current;
    if (!container || !stage || !textEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. Signature 3D Perspective Horizon Tilt-Down Settle
      tl.fromTo(
        stage,
        {
          rotateX: 14,
          scale: 0.94,
          y: 40,
          opacity: 0.2,
          transformPerspective: 1200,
        },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 1.45,
          ease: "power3.out",
        }
      );

      // 2. Background image gentle zoom-in settle
      if (imageRef.current) {
        tl.fromTo(
          imageRef.current,
          {
            scale: 1.18,
            filter: "brightness(0.65)",
          },
          {
            scale: 1.0,
            filter: "brightness(0.85)",
            duration: 1.7,
            ease: "power2.out",
          },
          0
        );
      }

      // 3. Staggered Top-Down Typography Drop
      tl.fromTo(
        textEl.children,
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.95, stagger: 0.14, ease: "power3.out" },
        "-=0.9"
      );
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full pt-24 md:pt-32 pb-8 sm:pb-12 px-4 sm:px-8 max-w-[1440px] mx-auto select-none"
    >
      {/* 70% Viewport Height Banner Stage with 3D Perspective Horizon Tilt */}
      <div
        ref={stageRef}
        className="relative w-full h-[62dvh] sm:h-[70vh] min-h-[420px] sm:min-h-[480px] max-h-[620px] rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.18)] will-change-transform"
      >
        {/* Full-Width Background Cinema Image */}
        <div ref={imageRef} className="absolute inset-0 w-full h-full will-change-transform">
          <Image
            src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop"
            alt="Cinematic Film Premiere and Production Works"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          {/* Top-to-Bottom Biased Gradient Scrim for Top-Left Heading Readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/60 to-black/35" />
        </div>

        {/* Minimal Editorial Content Layer - Refined Editorial Layout */}
        <div className="absolute inset-0 z-10 flex flex-col justify-between md:justify-start items-start pt-10 sm:pt-14 md:pt-16 px-5 sm:px-12 md:px-14 pb-6 text-white">
          <div ref={textRef} className="max-w-3xl text-left">
            <div className="font-serif italic text-white/85 text-xs sm:text-sm md:text-base lg:text-lg leading-tight mb-2 drop-shadow-md tracking-widest uppercase">
              SELECTED
            </div>
            <h1 className="font-heading font-black uppercase text-white text-[32px] sm:text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.04] sm:leading-none drop-shadow-lg">
              WORKS & <span className="text-[#D5FF3F] block sm:inline">ARCHIVE</span>
            </h1>
            <p className="mt-3.5 sm:mt-5 text-white/80 font-sans text-xs sm:text-sm md:text-base max-w-[300px] sm:max-w-xl leading-relaxed drop-shadow-md">
              Commercial productions, brand anthem films, and multi-city visual campaigns engineered for industry leaders across India and abroad.
            </p>
          </div>

          {/* Mobile Scroll Cue (< 768px only) */}
          <div className="md:!hidden w-full flex items-center justify-between pt-4">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/70">
              PORTFOLIO REEL
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-[#D5FF3F]">
              SWIPE BELOW ↓
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
