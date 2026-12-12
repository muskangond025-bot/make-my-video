"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SPOTLIGHT_SERVICES } from "@/data/servicesPageData";
import { gsap, ScrollTrigger } from "@/lib/gsap";

interface ServicesSpotlightProps {
  onSelectService?: (serviceName: string) => void;
}

const MOBILE_SPOTLIGHT_META = [
  {
    features: [
      "Verified Local Crews",
      "Unified Sony FX Sensors",
      "Single Creative Director",
      "Same-Day DIT Uploads",
    ],
    ctaLabel: "Full Production Specs",
  },
  {
    features: [
      "Timecode Frame Reviews",
      "Color Grading & Sound Master",
      "Dedicated Slack Channel",
      "High-Speed Cloud Storage",
    ],
    ctaLabel: "Full Editing Specs",
  },
];

export const ServicesSpotlight: React.FC<ServicesSpotlightProps> = ({ onSelectService }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const colLeftRef = useRef<HTMLDivElement>(null);
  const colRightRef = useRef<HTMLDivElement>(null);
  const cardLeftRef = useRef<HTMLDivElement>(null);
  const cardRightRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);

  const scrollMobileTo = (idx: number) => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const targetCard = rail.children[idx] as HTMLElement | undefined;
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveMobileIdx(idx);
    }
  };

  const handleMobileRailScroll = () => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(rail.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    if (closest !== activeMobileIdx) setActiveMobileIdx(closest);
  };

  useEffect(() => {
    if (!sectionRef.current || !cardLeftRef.current || !cardRightRef.current) return;

    const mm = gsap.matchMedia();

    // Desktop & Tablet (>= 768px): Exact original differential parallax + 3D tilt
    mm.add("(min-width: 768px)", () => {
      if (colLeftRef.current) {
        gsap.to(colLeftRef.current, {
          y: -30,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (colRightRef.current) {
        gsap.to(colRightRef.current, {
          y: 30,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      gsap.fromTo(
        cardLeftRef.current,
        {
          x: -55,
          rotateY: 8,
          opacity: 0.25,
          transformPerspective: 1200,
        },
        {
          x: 0,
          rotateY: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "top 25%",
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        cardRightRef.current,
        {
          x: 55,
          rotateY: -8,
          opacity: 0.25,
          transformPerspective: 1200,
        },
        {
          x: 0,
          rotateY: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "top 25%",
            scrub: 1,
          },
        }
      );
    });

    // Mobile (< 768px): Skip desktop parallax/tilt on mobile rail
    mm.add("(max-width: 767px)", () => {});

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative px-4 sm:px-8 max-w-[1440px] mx-auto w-full py-16 sm:py-24 overflow-hidden"
    >
      {/* Header */}
      <div ref={headerRef} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-14 border-b border-[#141416]/10 pb-6 md:pb-8">
        <div>
          <h2 className="typo-h1 font-heading font-black tracking-tight uppercase text-[#141416]">
            PREMIER <span className="font-serif italic font-normal text-[#7567EE]">SOLUTIONS</span>
          </h2>
        </div>
        <p className="typo-body font-sans text-[#141416]/70 max-w-[480px] leading-relaxed">
          From on-ground multi-camera crews deployed across 50+ cities to remote cloud post-production suites built for high-stakes speed.
        </p>
      </div>

      {/* MOBILE HORIZONTAL SWIPE CAROUSEL (< 768px only) */}
      <div className="md:!hidden w-full">
        <div className="flex items-center justify-between mb-3 px-0.5">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#4A4658] font-semibold">
            0{activeMobileIdx + 1} / 0{SPOTLIGHT_SERVICES.slice(0, 2).length} &bull; SWIPE HORIZONTALLY
          </span>
          <div className="flex items-center gap-1.5">
            {SPOTLIGHT_SERVICES.slice(0, 2).map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollMobileTo(idx)}
                aria-label={`View ${s.title}`}
                className="h-2 rounded-full transition-all duration-300 cursor-pointer"
                style={{
                  width: activeMobileIdx === idx ? "22px" : "8px",
                  backgroundColor: activeMobileIdx === idx ? "#7567EE" : "rgba(20, 20, 22, 0.2)",
                }}
              />
            ))}
          </div>
        </div>

        <div
          ref={mobileRailRef}
          onScroll={handleMobileRailScroll}
          className="flex items-stretch gap-3.5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SPOTLIGHT_SERVICES.slice(0, 2).map((service, idx) => {
            const meta = MOBILE_SPOTLIGHT_META[idx] || MOBILE_SPOTLIGHT_META[0];
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="w-[85vw] max-w-[360px] shrink-0 snap-center bg-white/95 text-[#141416] rounded-[24px] overflow-hidden border border-[#141416]/12 p-4 flex flex-col justify-between shadow-[0_14px_36px_rgba(20,20,22,0.08)]"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-zinc-100 mb-4 border border-[#141416]/10 shadow-inner">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-3 mb-4">
                    <h3 className="text-xl font-heading font-black tracking-tight text-[#141416] leading-snug">
                      {service.title}
                    </h3>
                    <p className="text-xs font-sans text-[#141416]/75 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {meta.features.map((feat) => (
                        <div key={feat} className="flex items-center gap-1.5 text-[11px] font-sans text-[#141416]/80">
                          <CheckCircle2 size={13} className="text-[#7567EE] shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#141416]/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelectService && onSelectService(service.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-sans font-bold cursor-pointer"
                  >
                    <span className="text-[#141416]">{meta.ctaLabel}</span>
                    <ArrowUpRight size={15} className="text-[#7567EE]" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Bottom Arrows */}
        <div className="mt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollMobileTo(0)}
            aria-label="Previous spotlight"
            className="w-9 h-9 rounded-full bg-white border border-[#141416]/15 flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#141416]" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={() => scrollMobileTo(1)}
            aria-label="Next spotlight"
            className="w-9 h-9 rounded-full bg-[#141416] flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#D5FF3F]" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 2 Flagship Showcase Cards in Light Theme (>= 768px Desktop/Tablet - UNCHANGED) */}
      <div className="!hidden md:!grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch" style={{ perspective: 1200 }}>
        
        {/* Card 1: Multi City Video Production */}
        {SPOTLIGHT_SERVICES[0] && (
          <div ref={colLeftRef} className="w-full flex flex-col">
            <div
              ref={cardLeftRef}
              className="group relative bg-white/90 hover:bg-white text-[#141416] rounded-[24px] md:rounded-3xl overflow-hidden border border-[#141416]/10 hover:border-[#7567EE]/40 p-5 sm:p-8 flex flex-col justify-between shadow-md hover:shadow-2xl transition-colors duration-300 transition-shadow duration-300 will-change-transform flex-1"
            >
            {/* Cinematic Widescreen Media Stage - Clean without overlays */}
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-zinc-100 mb-6 border border-[#141416]/10 shadow-inner">
              <img
                src={SPOTLIGHT_SERVICES[0].image}
                alt={SPOTLIGHT_SERVICES[0].title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
              />
            </div>

            {/* Content Details */}
            <div className="space-y-4 mb-6">
              <h3 className="typo-h2 font-heading font-black tracking-tight text-[#141416] group-hover:text-[#7567EE] transition-colors">
                {SPOTLIGHT_SERVICES[0].title}
              </h3>
              <p className="typo-body font-sans text-[#141416]/75 leading-relaxed">
                {SPOTLIGHT_SERVICES[0].description}
              </p>

              {/* Key Features Pill list */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                  <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                  <span>Verified Local Crews</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                  <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                  <span>Unified Sony FX Sensors</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                  <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                  <span>Single Creative Director</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                  <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                  <span>Same-Day DIT Uploads</span>
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
              <div className="pt-5 border-t border-[#141416]/10 flex items-center justify-between">
                <button
                  onClick={() => onSelectService && onSelectService(SPOTLIGHT_SERVICES[0].title)}
                  className="group/btn inline-flex items-center gap-2 typo-body font-sans font-bold text-[#141416] hover:text-[#7567EE] transition-colors"
                >
                  <span>Full Production Specs</span>
                  <ArrowUpRight
                    size={18}
                    className="transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 text-[#7567EE]"
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Card 2: Remote Video Editing Services */}
        {SPOTLIGHT_SERVICES[1] && (
          <div ref={colRightRef} className="w-full flex flex-col">
            <div
              ref={cardRightRef}
              className="group relative bg-white/90 hover:bg-white text-[#141416] rounded-[24px] md:rounded-3xl overflow-hidden border border-[#141416]/10 hover:border-[#7567EE]/40 p-5 sm:p-8 flex flex-col justify-between shadow-md hover:shadow-2xl transition-colors duration-300 transition-shadow duration-300 will-change-transform flex-1"
            >
              {/* Cinematic Widescreen Media Stage - Clean without overlays */}
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-zinc-100 mb-6 border border-[#141416]/10 shadow-inner">
                <img
                  src={SPOTLIGHT_SERVICES[1].image}
                  alt={SPOTLIGHT_SERVICES[1].title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              {/* Content Details */}
              <div className="space-y-4 mb-6">
                <h3 className="typo-h2 font-heading font-black tracking-tight text-[#141416] group-hover:text-[#7567EE] transition-colors">
                  {SPOTLIGHT_SERVICES[1].title}
                </h3>
                <p className="typo-body font-sans text-[#141416]/75 leading-relaxed">
                  {SPOTLIGHT_SERVICES[1].description}
                </p>

                {/* Key Features Pill list */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                    <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                    <span>Timecode Frame Reviews</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                    <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                    <span>Color Grading & Sound Master</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                    <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                    <span>Dedicated Slack Channel</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-sans text-[#141416]/80">
                    <CheckCircle2 size={15} className="text-[#7567EE] shrink-0" />
                    <span>High-Speed Cloud Storage</span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="pt-5 border-t border-[#141416]/10 flex items-center justify-between">
                <button
                  onClick={() => onSelectService && onSelectService(SPOTLIGHT_SERVICES[1].title)}
                  className="group/btn inline-flex items-center gap-2 typo-body font-sans font-bold text-[#141416] hover:text-[#7567EE] transition-colors"
                >
                  <span>Full Editing Specs</span>
                  <ArrowUpRight
                    size={18}
                    className="transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 text-[#7567EE]"
                  />
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
