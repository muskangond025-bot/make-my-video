"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { BrandButton } from "@/components/shared/BrandButton";

interface ServiceItem {
  id: string;
  name: string;
  category: string;
  desc: string;
  tags: string[];
  bgImage: string;
}

const SERVICES_DATA: ServiceItem[] = [
  {
    id: "remote-editing",
    name: "Remote Editing Work",
    category: "POST-PRODUCTION // 24-48H RAPID",
    desc: "High-precision global video editing for tech brands, agencies, and creators. Includes cinematic color grading, dynamic motion graphics, sound design, and rapid iterative turnarounds.",
    tags: ["DaVinci Color", "Motion VFX", "Spatial Audio", "Multi-Ratio Cuts"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737960176_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(5).png",
  },
  {
    id: "corporate-av",
    name: "Corporate AV",
    category: "ENTERPRISE // BRAND NARRATIVE",
    desc: "High-impact corporate brand films, investor showcases, and founder documentaries that articulate your enterprise mission, technological moat, and market leadership with cinematic gravity.",
    tags: ["Leadership Keynotes", "Investor Pitches", "Office & Plant Tours", "CSR Modules"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958403_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(1)%20(1).png",
  },
  {
    id: "trade-shows",
    name: "Trade Shows & Exhibition Videos",
    category: "EXPOS & SUMMITS // VISUAL SPECTACLE",
    desc: "Attention-commanding booth loops, giant anamorphic LED video walls, product demos, and showstopper teasers engineered to halt foot traffic at international trade shows and expos.",
    tags: ["High-Res LED Wall Loops", "3D Product Demos", "Booth Teasers", "Same-Day Recaps"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737959797_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(3)%20(1).png",
  },
  {
    id: "corporate-events",
    name: "Corporate Events",
    category: "ON-SITE COVERAGE // PAN-INDIA",
    desc: "Full-scale cinematic event documentation across India's top metros. Multi-camera 4K coverage capturing keynote speeches, award galas, and VIP delegate networking with same-day highlight reels.",
    tags: ["Multi-City Crews", "Same-Day Teasers", "Gala & Awards Filming", "Executive Sound"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958320_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(2)%20(1).png",
  },
  {
    id: "live-telecast",
    name: "Live Telecast of Events",
    category: "BROADCAST // ULTRA-LOW LATENCY",
    desc: "Studio-grade multi-cam live streaming and satellite-grade webcasting to YouTube, LinkedIn, and private enterprise networks with seamless graphic overlays, lower-thirds, and instant clipping.",
    tags: ["Multi-Cam Live Switchers", "Redundant RTMP Feeds", "Live Lower-Thirds", "Global CDN"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737960123_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(4)%20(1).png",
  },
  {
    id: "conferences",
    name: "Conference & Panel Discussion",
    category: "THOUGHT LEADERSHIP // 4K ARCHIVE",
    desc: "Pristine audio recording, synchronized multi-angle coverage, and dynamic post-event micro-content generation from executive roundtables, global summits, and symposiums.",
    tags: ["Lavalier Arrays", "Multi-Angle Iso-Record", "Bite-Sized Social Clips", "Master Archival"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737959858_12.png",
  },
  {
    id: "social-initiatives",
    name: "Social Initiatives & Documentation",
    category: "CSR & NGO // IMPACT STORYTELLING",
    desc: "Soul-stirring, empathetic on-the-ground documentary films capturing non-profit milestones, rural empowerment, and sustainable community impact initiatives that inspire donor action.",
    tags: ["Field Documentaries", "Impact Metrics Visuals", "Beneficiary Voices", "Donor Cuts"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737959876_13.png",
  },
  {
    id: "brand-campaign",
    name: "Brand Campaign",
    category: "COMMERCIAL // HIGH CONVERSION",
    desc: "End-to-end commercial filmmaking from conceptual treatments to cinematic direction, multi-location sets, high-end styling, and performance-driven digital ad campaign suites.",
    tags: ["Digital Commercials", "Shark Tank Pitch Films", "Product Hero Commercials", "Ad Creatives"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737959841_11.png",
  },
  {
    id: "scripting-voiceover",
    name: "Scripting & Voiceover Services",
    category: "NARRATIVE // COPYWRITING & AUDIO",
    desc: "Compelling script architectures, storyboard treatments, and a curated global roster of native voiceover artists in multiple languages, recorded with professional acoustic mastering.",
    tags: ["Commercial Scriptwriting", "Multi-Language VO", "Acoustic Mastering", "Storyboards"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1735391835_CH%2035%20(1).jpg",
  },
  {
    id: "creative-direction",
    name: "Creative Direction",
    category: "ART DIRECTION // CONCEPT TO DELIVERY",
    desc: "Visionary creative oversight ensuring unified visual language, bespoke cinematic lighting, frame-by-frame color mood boards, and aesthetic precision across every deliverable.",
    tags: ["Visual Moodboards", "Lighting Treatment", "Directorial Vision", "Brand Compliance"],
    bgImage: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958403_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(1)%20(1).png",
  },
];

export const TrustedBrands: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileDirection, setMobileDirection] = useState(1);
  const activeIndexRef = useRef(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Resize listener
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Update visible service content only when index changes to avoid re-renders during scrolling
  const handleIndexChange = useCallback((index: number) => {
    if (activeIndexRef.current !== index) {
      activeIndexRef.current = index;
      setActiveIndex(index);
    }
  }, []);

  // Set up ScrollTrigger on desktop (>= 1024px)
  useEffect(() => {
    if (isMobile) return;
    const track = trackRef.current;
    const list = listRef.current;
    const wrap = wrapRef.current;
    if (!track || !list || !wrap) return;

    const items = itemRefs.current.filter(Boolean) as HTMLDivElement[];
    if (items.length === 0) return;

    const itemHeight = items[0].offsetHeight || 72;
    const wrapCenter = wrap.offsetHeight / 2;

    const renderList = (progress: number) => {
      const virtualIndex = progress * (items.length - 1);
      const y = wrapCenter - (virtualIndex * itemHeight + itemHeight / 2);

      gsap.set(list, { y, force3D: true });

      for (let i = 0; i < items.length; i++) {
        const distance = Math.abs(i - virtualIndex);
        let opacity = 0.25;

        if (distance < 0.5) opacity = 1;
        else if (distance < 1.5) opacity = 0.85;
        else if (distance < 2.5) opacity = 0.60;
        else if (distance < 3.5) opacity = 0.40;

        items[i].style.opacity = String(opacity);
      }

      const closestIndex = Math.max(0, Math.min(items.length - 1, Math.round(virtualIndex)));
      handleIndexChange(closestIndex);
    };

    // Initialize list position
    renderList(0);

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        renderList(self.progress);
      },
    });

    scrollTriggerRef.current = trigger;

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      clearTimeout(refreshTimer);
      trigger.kill();
    };
  }, [isMobile, isTablet, handleIndexChange]);

  // Click on a service in list to smoothly scroll the window to that item (desktop)
  const selectService = (index: number) => {
    setActiveIndex(index);
    if (scrollTriggerRef.current) {
      const targetProgress = index / (SERVICES_DATA.length - 1);
      const scrollPos =
        scrollTriggerRef.current.start +
        targetProgress * (scrollTriggerRef.current.end - scrollTriggerRef.current.start);
      window.scrollTo({ top: scrollPos, behavior: "smooth" });
    }
  };

  // Mobile service switch + auto-center active pill in horizontal strip
  const selectMobileService = (nextIndex: number) => {
    const wrapped = (nextIndex + SERVICES_DATA.length) % SERVICES_DATA.length;
    setMobileDirection(nextIndex >= activeIndex ? 1 : -1);
    setActiveIndex(wrapped);
    activeIndexRef.current = wrapped;
    const pill = pillRefs.current[wrapped];
    if (pill) {
      pill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  const currentService = SERVICES_DATA[activeIndex] || SERVICES_DATA[0];

  return (
    <>
      {/* ================================================================= */}
      {/* MOBILE EXPERIENCE (< 768px): Touch Pill Strip + Swipe Card        */}
      {/* ================================================================= */}
      <section
        id="brands-mobile"
        className="md:!hidden relative w-full bg-[#EAE3DB] text-[#141416] py-12 px-4 sm:px-8 overflow-hidden select-none"
      >
        {/* Subtle Background Ambient Image */}
        <div className="absolute inset-0 pointer-events-none opacity-15">
          <img
            src={currentService.bgImage}
            alt=""
            className="w-full h-full object-cover object-center transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#EAE3DB] via-[#EAE3DB]/85 to-[#EAE3DB]" />
        </div>

        <div className="relative z-10 w-full max-w-[680px] mx-auto flex flex-col">
          {/* Header Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-end justify-between gap-3 mb-4"
          >
            <h2
              className="font-humane text-[#7567EE] uppercase leading-[0.86] font-medium select-none"
              style={{
                fontSize: "clamp(44px, 12.5vw, 76px)",
                letterSpacing: "0.03em",
              }}
            >
              OUR CREATIVE UNIVERSE..
            </h2>
            <span className="font-mono text-xs font-bold tracking-widest text-[#4A4658] pb-1 flex-shrink-0">
              {String(activeIndex + 1).padStart(2, "0")} / {SERVICES_DATA.length}
            </span>
          </motion.div>

          {/* Horizontal Scrollable Pill Strip */}
          <div className="w-full overflow-x-auto pb-2 mb-4 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-center gap-2 w-max">
              {SERVICES_DATA.map((service, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={service.id}
                    ref={(el) => {
                      pillRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => selectMobileService(idx)}
                    className={`relative px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                      isActive
                        ? "text-white border-[#141416]"
                        : "text-[#4A4658] bg-white/75 border-[#141416]/10"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="creativeUniverseMobilePill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#141416]"
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-1.5 transition-colors duration-200 ${
                        isActive ? "text-white" : "text-[#4A4658]"
                      }`}
                    >
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#D5FF3F]" />}
                      {service.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Swipeable Animated Service Card */}
          <AnimatePresence mode="wait" custom={mobileDirection}>
            <motion.div
              key={currentService.id}
              custom={mobileDirection}
              initial={{ opacity: 0, x: mobileDirection * 32, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -mobileDirection * 32, scale: 0.98 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -45 || info.velocity.x < -280) {
                  selectMobileService(activeIndex + 1);
                } else if (info.offset.x > 45 || info.velocity.x > 280) {
                  selectMobileService(activeIndex - 1);
                }
              }}
              className="bg-white/95 p-4 sm:p-6 rounded-[26px] border border-[#141416]/10 shadow-[0_20px_50px_rgba(20,20,22,0.12)] flex flex-col gap-3.5 touch-pan-y cursor-grab active:cursor-grabbing"
            >
              {/* Image */}
              <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#141416] shadow-md">
                <img
                  src={currentService.bgImage}
                  alt={currentService.name}
                  className="w-full h-full object-cover object-center pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-[#D5FF3F]">
                  {currentService.category}
                </span>
              </div>

              {/* Title & Description */}
              <div className="flex flex-col gap-1.5">
                <h3 className="text-xl sm:text-2xl font-serif text-[#141416] font-bold tracking-tight leading-snug">
                  {currentService.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#141416]/80 leading-relaxed font-normal">
                  {currentService.desc}
                </p>
              </div>

              {/* Capability Tags */}
              <div className="flex flex-wrap gap-1.5">
                {currentService.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-[#EAE3DB]/75 border border-[#141416]/8 text-[10px] font-mono font-semibold text-[#4A4658]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <div className="w-full flex justify-center pt-1">
                <BrandButton
                  label="INQUIRE FOR THIS SERVICE"
                  href="#contact"
                  size="md"
                  className="w-full justify-between"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Progress Bar & Arrows */}
          <div className="mt-4 flex items-center justify-between gap-4 px-1">
            <div className="flex-1 h-1.5 rounded-full bg-[#141416]/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#7567EE]"
                animate={{ width: `${((activeIndex + 1) / SERVICES_DATA.length) * 100}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectMobileService(activeIndex - 1)}
                aria-label="Previous service"
                className="w-10 h-10 rounded-full bg-white border border-[#141416]/15 text-[#141416] flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#141416]" strokeWidth={2.25} />
              </button>
              <button
                type="button"
                onClick={() => selectMobileService(activeIndex + 1)}
                aria-label="Next service"
                className="w-10 h-10 rounded-full bg-[#141416] text-[#D5FF3F] flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 text-[#D5FF3F]" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* DESKTOP & TABLET EXPERIENCE (>= 768px): Scroll-Driven Roller      */}
      {/* ================================================================= */}
      <div
        ref={trackRef}
        id="brands-track"
        className="!hidden md:!block relative w-full"
        style={{ height: isTablet ? "240vh" : "320vh" }}
      >
      <section
        ref={sectionRef}
        id="brands"
        className="w-full h-[100dvh] lg:h-screen lg:min-h-[680px] lg:max-h-[1080px] bg-[#EAE3DB] overflow-hidden select-none flex items-center sticky top-0 z-10"
      >
        {/* 1. Full-Bleed Dynamic Background Visuals (Only render active & adjacent to avoid 10x layer decoding lag) */}
        {SERVICES_DATA.map((service, idx) => (
          <div
            key={service.id}
            className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-out pointer-events-none ${
              idx === activeIndex ? "opacity-35 z-0" : "opacity-0 z-[-1]"
            }`}
          >
            <img
              src={service.bgImage}
              alt={service.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-right md:object-center"
            />
          </div>
        ))}

        {/* 2. Warm Sand Editorial Vignette & Readability Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#EAE3DB]/95 via-[#EAE3DB]/90 to-[#EAE3DB]/80 pointer-events-none z-10" />
        <div className="absolute inset-0 bg-[#EAE3DB]/40 pointer-events-none z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#EAE3DB]/95 via-transparent to-[#EAE3DB]/80 pointer-events-none z-10" />

        {/* 3. Main Content Container */}
        <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 h-full flex flex-col justify-between py-10 lg:py-16">
          
          {/* Main Section Header: Matches First Image Heading (Humane Font in #7567EE) */}
          <div className="w-full mb-1 lg:mb-2">
            <h2
              className="font-humane text-[#7567EE] uppercase leading-[0.82] font-medium select-none drop-shadow-xs whitespace-nowrap"
              style={{
                fontSize: "clamp(54px, 7.6vw, 124px)",
                letterSpacing: "0.04em",
                wordSpacing: "0.28em",
              }}
            >
              OUR CREATIVE UNIVERSE..
            </h2>
          </div>

          {/* Center Grid: Left Service Roller & Right Service Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1 my-auto">
            
            {/* Left Column: Service Names List (Scroll-Driven Roller) */}
            <div className="lg:col-span-7 relative flex flex-col">
              <div
                ref={wrapRef}
                className="brands-list-wrap relative h-[170px] sm:h-[300px] lg:h-[500px] overflow-hidden flex flex-col items-start justify-start"
              >
                <div
                  ref={listRef}
                  className="brands-list flex flex-col w-full will-change-transform"
                >
                  {SERVICES_DATA.map((service, i) => {
                    const isActive = i === activeIndex;
                    return (
                      <div
                        key={service.id}
                        ref={(el) => {
                          itemRefs.current[i] = el;
                        }}
                        onClick={() => selectService(i)}
                        className={`brand-item py-1.5 sm:py-2.5 lg:py-3.5 cursor-pointer transition-transform duration-300 text-left ${
                          isActive
                            ? "text-[#141416] translate-x-2 sm:translate-x-4 font-bold"
                            : "text-[#4A4658]/70 hover:text-[#141416]"
                        }`}
                      >
                        <span className={`text-xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight transition-colors duration-200 inline-block py-0.5 sm:py-1 leading-[1.2] ${
                          isActive ? "font-bold text-[#141416]" : "font-medium text-[#4A4658]"
                        }`}>
                          {service.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Clean Ultra-Premium Service Card with Pure Cinematic Image */}
            <div className="lg:col-span-5 flex flex-col justify-center text-left lg:pl-6">
              <div className="bg-white/95 p-4 sm:p-7 rounded-3xl border border-[#141416]/10 shadow-[0_20px_50px_rgba(20,20,22,0.12)] flex flex-col gap-3 sm:gap-4">
                
                {/* Visual Image Showcase on Card (Clean, No Overlay Pills) */}
                <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#141416] shadow-md group">
                  <img
                    src={currentService.bgImage}
                    alt={currentService.name}
                    className="w-full h-full object-cover object-center transform transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  {/* Subtle Filmic Ambient Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Service Title */}
                <h3 className="typo-h3 font-serif text-[#141416] font-bold tracking-tight leading-snug">
                  {currentService.name}
                </h3>

                {/* Service Description */}
                <p className="typo-small text-[#141416]/80 leading-relaxed font-normal">
                  {currentService.desc}
                </p>

                {/* Direct Action Link using BrandButton */}
                <div className="w-full flex justify-center mt-2">
                  <BrandButton
                    label="INQUIRE FOR THIS SERVICE"
                    href="#contact"
                    size="md"
                    className="w-full justify-between"
                  />
                </div>

              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
    </>
  );
};
