"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Sparkles, Film, Disc, Cpu, Compass } from "lucide-react";
import { gsap } from "@/lib/gsap";

interface CapabilityItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  specs: string[];
  image: string;
  icon: React.ReactNode;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: "scripting-voiceover",
    number: "01",
    title: "Scripting & Voiceover Services",
    subtitle: "High-impact narrative blueprints, character arcs, and multilingual voice talent in 15+ dialects.",
    specs: ["Multi-lingual VO Artists", "Director Story Blueprints", "Broadcast Audio Mastering"],
    image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop",
    icon: <Disc size={20} className="text-[#7567EE]" />,
  },
  {
    id: "social-viral-reels",
    number: "02",
    title: "Social Media Content & Viral Reels",
    subtitle: "Thumb-stopping 9:16 vertical cinematography engineered for Instagram Reels, YouTube Shorts, and LinkedIn video.",
    specs: ["9:16 Vertical Framing", "Hook Optimization", "Kinetic Subtitle Design"],
    image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop",
    icon: <Sparkles size={20} className="text-[#7567EE]" />,
  },
  {
    id: "creative-direction",
    number: "03",
    title: "Creative Direction & Storyboarding",
    subtitle: "Frame-by-frame visual pre-visualization, concept decks, and moodboards aligned with your global brand identity.",
    specs: ["Moodboard Curation", "Frame Pre-Vis", "Executive Pitch Decks"],
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1200&auto=format&fit=crop",
    icon: <Compass size={20} className="text-[#7567EE]" />,
  },
  {
    id: "3d-motion-graphics",
    number: "04",
    title: "3D Motion Graphics & Animation",
    subtitle: "Photorealistic 3D product renders, explosive CGI transitions, and futuristic UI visual effects in Cinema 4D.",
    specs: ["Cinema 4D + Octane", "Photoreal Lighting", "Procedural Motion"],
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop",
    icon: <Cpu size={20} className="text-[#7567EE]" />,
  },
  {
    id: "fpv-drone-aerials",
    number: "05",
    title: "Aerial Cinematography & FPV Drones",
    subtitle: "DGCA-certified drone pilots executing cinematic high-speed acrobatics, factory fly-throughs, and 4K panoramic views.",
    specs: ["DGCA Certified Pilots", "Indoor FPV Micro-Drones", "Dual-Operator Gimbal"],
    image: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?q=80&w=1200&auto=format&fit=crop",
    icon: <Film size={20} className="text-[#7567EE]" />,
  },
];

export const ServicesFeaturedTags: React.FC = () => {
  const [activeItem, setActiveItem] = useState<CapabilityItem>(CAPABILITIES[0]);
  const previewImageRef = useRef<HTMLImageElement>(null);

  const handleMouseEnter = (item: CapabilityItem) => {
    setActiveItem(item);
    if (previewImageRef.current) {
      gsap.fromTo(
        previewImageRef.current,
        { scale: 1.08, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.45, ease: "power2.out" }
      );
    }
  };

  return (
    <section className="relative w-full bg-[#EAE3DB] text-[#141416] py-20 lg:py-28 overflow-hidden border-t border-b border-[#141416]/10">
      
      {/* Background Kinetic Marquee Ticker in Subtle Tone */}
      <div className="w-full overflow-hidden whitespace-nowrap opacity-10 select-none pointer-events-none mb-12">
        <div className="inline-flex animate-[marquee_25s_linear_infinite] gap-8 font-heading font-black text-4xl sm:text-6xl md:text-7xl uppercase tracking-tighter text-[#141416]">
          <span>CREATIVE SPECIALTIES</span>
          <span>•</span>
          <span>CINEMA CRAFT</span>
          <span>•</span>
          <span>FPV DRONES</span>
          <span>•</span>
          <span>3D CGI MOTION</span>
          <span>•</span>
          <span>DOLBY SOUND MASTER</span>
          <span>•</span>
          <span>CREATIVE SPECIALTIES</span>
          <span>•</span>
          <span>CINEMA CRAFT</span>
          <span>•</span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 w-full">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 pb-8 border-b border-[#141416]/10">
          <div>
            <h2 className="typo-h1 font-heading font-black tracking-tight uppercase text-[#141416]">
              FEATURED <span className="font-serif italic font-normal text-[#7567EE]">SPECIALTIES</span>
            </h2>
          </div>
          <p className="typo-body font-sans text-[#141416]/75 max-w-[440px] leading-relaxed">
            Every specialist tool required to elevate corporate communication into award-worthy cinema.
          </p>
        </div>

        {/* MOBILE TAP-TO-EXPAND CAPABILITY DECK (< 768px only) */}
        <div className="md:!hidden flex flex-col gap-3">
          {CAPABILITIES.map((item) => {
            const isActive = activeItem.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => handleMouseEnter(item)}
                className={`relative rounded-[22px] border transition-all duration-300 cursor-pointer overflow-hidden ${
                  isActive
                    ? "bg-white border-[#7567EE] shadow-[0_18px_40px_rgba(117,103,238,0.14)]"
                    : "bg-white/75 border-[#141416]/10"
                }`}
              >
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive ? "bg-[#7567EE]" : "bg-[#141416]/5"
                      }`}
                    >
                      {React.cloneElement(item.icon as React.ReactElement<{ className?: string }>, {
                        className: isActive ? "text-white" : "text-[#7567EE]",
                      })}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#7567EE] font-bold">
                        {item.number}
                      </span>
                      <h3 className="text-sm font-heading font-black text-[#141416] uppercase leading-tight truncate">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isActive ? "bg-[#7567EE] text-white rotate-45" : "bg-[#141416]/5 text-[#141416]/60"
                    }`}
                  >
                    <ArrowUpRight size={15} />
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-1 space-y-3 border-t border-[#141416]/8">
                        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-zinc-100">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <p className="text-xs text-[#141416]/80 leading-relaxed">
                          {item.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {item.specs.map((spec) => (
                            <span
                              key={spec}
                              className="px-2.5 py-0.5 rounded-full bg-[#EAE3DB]/75 text-[10px] font-mono font-semibold text-[#4A4658]"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Awwwards Full-Width Capability Split Stage (>= 768px Desktop/Tablet - UNCHANGED) */}
        <div className="!hidden md:!grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Interactive Capability List (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col space-y-3.5">
            {CAPABILITIES.map((item) => {
              const isActive = activeItem.id === item.id;

              return (
                <div
                  key={item.id}
                  onMouseEnter={() => handleMouseEnter(item)}
                  className={`group relative py-5 sm:py-6 px-5 sm:px-7 rounded-[24px] transition-all duration-300 cursor-pointer border ${
                    isActive
                      ? "bg-white border-[#7567EE] shadow-[0_20px_45px_rgba(117,103,238,0.13),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-[#7567EE]/30 scale-[1.012]"
                      : "bg-white/70 hover:bg-white border-[#141416]/10 hover:border-[#141416]/22 shadow-[0_6px_20px_rgba(20,20,22,0.03),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm hover:scale-[1.006]"
                  }`}
                >
                  {/* Left Active Glow Indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-5 bottom-5 w-1 rounded-r-full bg-[#7567EE]" />
                  )}

                  <div className="flex items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
                      {/* Monospace Index + Icon Badge */}
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isActive 
                          ? "bg-[#7567EE] text-white shadow-md shadow-[#7567EE]/25 scale-105" 
                          : "bg-[#141416]/5 text-[#141416]/60 group-hover:bg-[#7567EE]/10 group-hover:text-[#7567EE]"
                      }`}>
                        {React.cloneElement(item.icon as React.ReactElement<{ className?: string }>, {
                          className: isActive ? "text-white" : "text-[#7567EE]"
                        })}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className={`typo-h3 font-heading font-black tracking-tight text-base sm:text-lg mb-1 transition-colors ${
                          isActive ? "text-[#7567EE]" : "text-[#141416] group-hover:text-[#7567EE]"
                        }`}>
                          {item.title}
                        </h3>

                        <p className="typo-small font-sans text-[#141416]/75 text-xs sm:text-sm leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? "bg-[#7567EE] text-white rotate-45 shadow-md shadow-[#7567EE]/30 scale-105"
                        : "bg-[#141416]/5 text-[#141416]/50 group-hover:bg-[#7567EE] group-hover:text-white"
                    }`}>
                      <ArrowUpRight size={18} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Light Stage Media Screen (5 Cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-[#141416]/15 bg-white shadow-xl p-3 sm:p-4">
              
              {/* Media Frame */}
              <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-zinc-100 shadow-inner border border-[#141416]/10">
                <img
                  ref={previewImageRef}
                  src={activeItem.image}
                  alt={activeItem.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                {/* Bottom Media Card Info */}
                <div className="absolute bottom-4 left-4 right-4 p-5 rounded-2xl bg-white/95 backdrop-blur-md border border-white/60 shadow-xl text-[#141416]">
                  <h4 className="font-heading font-black text-lg text-[#141416]">
                    {activeItem.title}
                  </h4>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
