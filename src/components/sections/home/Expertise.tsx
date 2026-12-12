"use client";
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger, CustomEase } from '@/lib/gsap';
import { CinemaFilmStrip3D } from '@/components/ui/CinemaFilmStrip3D';
import { BrandButton } from '@/components/shared/BrandButton';

const EXPERTISE_STEPS = [
  {
    step: "01",
    shortLabel: "DISCOVER",
    title: "DISCOVER & STRATEGIZE",
    description:
      "We analyze your brand ethos, audience psychology, and campaign goals to engineer a winning creative roadmap, treatments, and cinema-grade scripts.",
    ctaLabel: "DISCOVER",
    image:
      "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958320_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(2)%20(1).png",
  },
  {
    step: "02",
    shortLabel: "PRODUCE",
    title: "CREATE & PRODUCE",
    description:
      "Multi-city on-location filming equipped with RED/ARRI 4K cinema cameras, master lighting setups, elite directors, and seasoned crews across India.",
    ctaLabel: "PRODUCE",
    image:
      "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737960176_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(5).png",
  },
  {
    step: "03",
    shortLabel: "DELIVER",
    title: "DELIVER & GROW",
    description:
      "Hollywood-grade color grading, immersive spatial audio, high-impact motion VFX, and format-optimized deliverables to maximize your ROI.",
    ctaLabel: "DELIVER",
    image:
      "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958403_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(1)%20(1).png",
  },
];

export const Expertise = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mobileStep, setMobileStep] = useState(0);
  const [mobileDirection, setMobileDirection] = useState(1);

  // Unified Section Refs (Desktop Pinned Timeline)
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const title1Ref = useRef<HTMLHeadingElement>(null);
  const title2Ref = useRef<HTMLHeadingElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  const goToMobileStep = (nextIdx: number) => {
    const wrapped = (nextIdx + EXPERTISE_STEPS.length) % EXPERTISE_STEPS.length;
    setMobileDirection(nextIdx >= mobileStep ? 1 : -1);
    setMobileStep(wrapped);
  };

  // 3D Card Hover Perspective Effect via GSAP (avoids CSS transition conflict)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = -(y / rect.height) * 8;
    const rotateY = (x / rect.width) * 8;
    gsap.to(e.currentTarget, {
      rotateX,
      rotateY,
      scale: 1.02,
      duration: 0.25,
      ease: "power1.out",
      overwrite: "auto",
    });
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  // Re-engineered Effortless Master Timeline:
  // Desktop pinned distance set to 560vh (460vh active scroll for slow, cinematic card entry)
  // Step 1: "SERVICES" character-by-character reveal
  // Step 2: "SERVICES" dissolves, Description reveals in crisp typography
  // Step 3: Description floats up, 3 Cards slowly & smoothly glide up one by one
  // Step 4: Generous holding zone so cards stay centered for comfortable viewing
  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    // Gentle ease-in-out glide: avoids fast initial launch and slows smoothly into rest
    CustomEase.create("smoothSlideUp", "M0,0 C0.25,0.1 0.25,1 1,1");

    const mm = gsap.matchMedia();

    // Desktop & Tablet (>= 768px): Slow, weighty pinned scroll progression
    mm.add("(min-width: 768px)", () => {
      const chars1 = title1Ref.current?.querySelectorAll('.char-span');
      const chars2 = title2Ref.current?.querySelectorAll('.char-span');
      const cards = cardsContainerRef.current?.querySelectorAll('.expertise-card');

      if (!pinWrapperRef.current || !chars1 || !chars2 || !cards || cards.length === 0) return;

      // 1. Initial State Setup
      gsap.set(chars1, { opacity: 0 });
      gsap.set(chars2, { opacity: 0 });
      gsap.set(title1Ref.current, {
        y: 120,
        scale: 0.94,
        opacity: 0,
        visibility: 'visible',
        transformOrigin: "center center",
        willChange: "transform, opacity"
      });
      gsap.set(title2Ref.current, {
        y: 120,
        scale: 0.94,
        opacity: 0,
        visibility: 'visible',
        transformOrigin: "center center",
        willChange: "transform, opacity"
      });

      // All cards start 100% OFFSCREEN below the viewport with ZERO opacity (no peaking beforehand!)
      gsap.set(cards, {
        yPercent: 0,
        y: () => window.innerHeight * 1.15,
        scale: 0.92,
        opacity: 0,
        rotation: (i: number) => (i === 0 ? -2 : i === 2 ? 2 : 0),
        transformOrigin: "center center",
        willChange: "transform, opacity"
      });

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrapperRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 2.85, // Gentle +15% weighted damping across fast scroll flicks
        }
      });

      // ----------------------------------------------------
      // STEP 1: Heading 1 glides up slowly with the same smoothSlideUp flow
      // ----------------------------------------------------
      masterTl.to(title1Ref.current, {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 2.4,
        ease: "smoothSlideUp"
      });
      masterTl.to(chars1, {
        opacity: 1,
        stagger: { amount: 1.5, from: "start" },
        duration: 1.6,
        ease: "power2.out"
      }, "<");
      masterTl.to({}, { duration: 0.9 });

      // Heading 1 slowly glides upward and dissolves
      masterTl.to(title1Ref.current, {
        y: -60,
        scale: 0.97,
        opacity: 0,
        duration: 1.4,
        ease: "smoothSlideUp"
      });

      // ----------------------------------------------------
      // STEP 2: Description glides up slowly with the same smoothSlideUp flow
      // ----------------------------------------------------
      masterTl.to(title2Ref.current, {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 2.5,
        ease: "smoothSlideUp"
      }, "<0.55");
      masterTl.to(chars2, {
        opacity: 1,
        stagger: { amount: 1.6, from: "start" },
        duration: 1.7,
        ease: "power2.out"
      }, "<");
      masterTl.to({}, { duration: 1.0 });

      // ----------------------------------------------------
      // STEP 3: Description slowly glides up & dissolves, 3 Cards glide up ONE BY ONE
      // ----------------------------------------------------
      masterTl.to(title2Ref.current, {
        y: -60,
        scale: 0.97,
        opacity: 0,
        duration: 1.4,
        ease: "smoothSlideUp"
      });

      // Card 1 glides up first (slow, steady continuous rise)
      masterTl.to(cards[0], {
        y: 0,
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: 3.4,
        ease: "smoothSlideUp"
      }, "<0.45");

      // Card 2 glides up second
      masterTl.to(cards[1], {
        y: 0,
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: 3.4,
        ease: "smoothSlideUp"
      }, "<1.15");

      // Card 3 glides up third
      masterTl.to(cards[2], {
        y: 0,
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: 3.4,
        ease: "smoothSlideUp"
      }, "<1.15");

      // ----------------------------------------------------
      // STEP 4: Solid center lock
      // Cards stay firmly centered so user can comfortably inspect & click
      // ----------------------------------------------------
      masterTl.to({}, { duration: 1.1 });
    });

    return () => mm.revert();
  }, []);

  // Helper to split text strings into character spans for fade staggering
  const splitWordsAndChars = (text: string) => {
    return text.split(" ").map((word, wordIdx) => (
      <span key={wordIdx} className="inline-block whitespace-nowrap">
        {word.split("").map((char, charIdx) => (
          <span key={charIdx} className="char-span inline-block opacity-0">
            {char}
          </span>
        ))}
        {/* Trailing space span */}
        <span className="inline-block">&nbsp;</span>
      </span>
    ));
  };

  return (
    <div ref={containerRef} id="expertise" className="w-full">

      {/* 1. TRUSTED BY HEADING & 3D 35MM CINEMA FILMSTRIP MARQUEE */}
      <section
        className="w-full overflow-hidden select-none pt-5 pb-0 sm:pt-12 sm:pb-6"
        style={{
          width: "100vw",
          maxWidth: "100vw",
          position: "relative",
          left: "50%",
          transform: "translateX(-50%)",
          background: "transparent",
        }}
      >
        {/* Centered Editorial "TRUSTED BY" Header */}
        <div className="w-full flex flex-col items-center justify-center text-center px-4 mb-3 sm:mb-7">
          <span className="text-[11px] sm:text-xs font-mono tracking-[0.35em] uppercase text-[#6E6B7B] font-semibold mb-2">
            CLIENTS &amp; COMMERCIAL PARTNERS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-[0.22em] uppercase text-[#141416] font-medium leading-none">
            TRUSTED BY
          </h2>
          <div className="w-16 h-[2px] bg-[#7567EE] mt-3.5 rounded-full" />
        </div>

        {/* 3D 35mm Celluloid Ribbon with Client Logos */}
        <CinemaFilmStrip3D className="w-full h-[155px] sm:h-[230px] md:h-[265px]" speed={1.1} />
      </section>

      {/* 2. MAIN EXPERTISE SECTION - EFFORTLESS 3-STAGE CINEMATIC STAGE */}
      <div className="section-expertise w-full bg-[#EAE3DB] text-[#141416] relative flex flex-col justify-start select-none !overflow-visible">
        <div className="expertise-outer w-full">
          <div className="padding-global w-full">
            <div className="container-large w-full">
              <div className="expertise-inner w-full !py-0 md:!py-10">
                <div className="expertise-border w-full !border-0 !border-none !rounded-none">

                  {/* BALANCED PIN WRAPPER (750vh: +15% gentler scroll travel for slow unified heading, description & card entry) */}
                  <div ref={pinWrapperRef} className="pin-height w-full relative !hidden md:!block" style={{ height: "750vh" }}>

                    {/* STICKY STAGE (pinned at top: 0, 100vh) */}
                    <div className="w-full h-screen sticky top-0 overflow-hidden flex items-center justify-center relative">

                      {/* Soft Ambient Spotlight Glow */}
                      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 flex items-center justify-center">
                        <div className="w-[60vw] h-[60vw] max-w-[700px] bg-gradient-to-b from-[#7567EE]/12 via-[#8B7AF8]/8 to-transparent rounded-full blur-3xl pointer-events-none" />
                      </div>

                      {/* LAYER 1: TEXT HEADINGS (SERVICES & DESCRIPTION) */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4">
                        <div className="relative w-full max-w-[1100px] flex items-center justify-center text-center">

                          {/* Heading 1: HOW MAGIC HAPPENS.. (1st Scroll Stage) */}
                          <h2 ref={title1Ref} className="sticky-title-el is--title font-humane text-[#7567EE] text-[7.5vw] sm:text-[8.8vw] md:text-[9.8vw] uppercase leading-[0.85] tracking-wide font-bold select-none drop-shadow-sm absolute whitespace-nowrap text-center">
                            {splitWordsAndChars("HOW MAGIC HAPPENS..")}
                          </h2>

                          {/* Heading 2: Process Subheading (2nd Scroll Stage) */}
                          <h2 ref={title2Ref} className="sticky-title-el is--stacked font-sans text-center text-[1.85rem] sm:text-[2.25rem] md:text-[2.65rem] leading-[1.28] font-semibold text-[#141416] max-w-[960px] select-none uppercase px-4 absolute">
                            {splitWordsAndChars("FROM STRATEGIC VISION TO HIGH-IMPACT CINEMA")}
                          </h2>

                        </div>
                      </div>

                      {/* LAYER 2: 3 CARDS (3rd Scroll Stage) */}
                      <div
                        ref={cardsContainerRef}
                        className="expertise-container w-full relative z-20"
                        style={{
                          position: "relative",
                          display: "flex",
                          flexFlow: "row nowrap",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: "22px",
                          margin: "0 auto",
                          padding: 0,
                          boxSizing: "border-box",
                        }}
                      >

                        {/* CARD 1: DISCOVER & STRATEGIZE */}
                        <div
                          className="expertise-card cursor-pointer"
                          onMouseMove={handleCardMouseMove}
                          onMouseLeave={handleCardMouseLeave}
                        >
                          <div className="media">
                            <div className="expertise-front is--1">
                              <div className="card-inner-top pt-2">
                                <div className="text-size-large text-weight-medium is--title">DISCOVER &amp; STRATEGIZE</div>
                                <p className="text-size-tiny text-color-secondary text-align-center">
                                  We analyze your brand ethos, audience psychology, and campaign goals to engineer a winning creative roadmap, treatments, and cinema-grade scripts.
                                </p>
                              </div>
                              <div className="button-group is--card my-2 flex justify-center">
                                <BrandButton label="DISCOVER" size="sm" />
                              </div>
                              <div className="expertise-image-wrapper !flex !justify-center !items-end w-full h-[55%] relative overflow-hidden mt-auto">
                                <img src="https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958320_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(2)%20(1).png" loading="eager" alt="Discover &amp; Strategize" className="h-full object-contain rounded-t-2xl" />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CARD 2: CREATE & PRODUCE */}
                        <div
                          className="expertise-card cursor-pointer"
                          onMouseMove={handleCardMouseMove}
                          onMouseLeave={handleCardMouseLeave}
                        >
                          <div className="media">
                            <div className="expertise-front is--2">
                              <div className="card-inner-top pt-2">
                                <div className="text-size-large text-weight-medium is--title typo-h3">CREATE &amp; PRODUCE</div>
                                <p className="text-size-tiny text-color-secondary text-align-center typo-small">
                                  Multi-city on-location filming equipped with RED/ARRI 4K cinema cameras, master lighting setups, elite directors, and seasoned crews across India.
                                </p>
                              </div>
                              <div className="button-group is--card my-2 flex justify-center">
                                <BrandButton label="PRODUCE" size="sm" />
                              </div>
                              <div className="expertise-image-wrapper !flex !justify-center !items-end w-full h-[55%] relative overflow-hidden mt-auto">
                                <img src="https://storage.googleapis.com/mkv_imagesbackend/service_images/1737960176_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(5).png" loading="eager" alt="Create &amp; Produce" className="h-full object-contain rounded-t-2xl" />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CARD 3: DELIVER & GROW */}
                        <div
                          className="expertise-card cursor-pointer"
                          onMouseMove={handleCardMouseMove}
                          onMouseLeave={handleCardMouseLeave}
                        >
                          <div className="media">
                            <div className="expertise-front is--3">
                              <div className="card-inner-top pt-2">
                                <div className="text-size-large text-weight-medium is--title typo-h3">DELIVER &amp; GROW</div>
                                <p className="text-size-tiny text-color-secondary text-align-center typo-small">
                                  Hollywood-grade color grading, immersive spatial audio, high-impact motion VFX, and format-optimized deliverables to maximize your ROI.
                                </p>
                              </div>
                              <div className="button-group is--card my-2 flex justify-center">
                                <BrandButton label="DELIVER" size="sm" />
                              </div>
                              <div className="expertise-image-wrapper !flex !justify-center !items-end w-full h-[55%] relative overflow-hidden mt-auto">
                                <img src="https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958403_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(1)%20(1).png" loading="eager" alt="Deliver &amp; Grow" className="h-full object-contain rounded-t-2xl" />
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* MOBILE INTERACTIVE CARD DECK (< 768px): Purpose-built Touch Carousel & Kinetic Header */}
                  <div className="w-full relative !block md:!hidden px-4 pt-6 pb-12 overflow-hidden">
                    {/* Ambient Lavender Glow */}
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[78vw] h-[78vw] max-w-[340px] bg-gradient-to-b from-[#7567EE]/15 via-[#8B7AF8]/8 to-transparent rounded-full blur-3xl pointer-events-none" />

                    {/* Kinetic Header Reveal */}
                    <motion.div
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="relative z-10 text-center mb-6"
                    >
                      <h2
                        className="font-humane text-[#7567EE] uppercase font-bold select-none drop-shadow-xs leading-[0.88] tracking-[0.03em]"
                        style={{ fontSize: "clamp(48px, 14.5vw, 72px)" }}
                      >
                        HOW MAGIC HAPPENS..
                      </h2>
                      <p className="font-sans text-sm font-semibold uppercase tracking-wide text-[#141416]/85 max-w-[320px] mx-auto mt-2.5 leading-snug">
                        FROM STRATEGIC VISION TO HIGH-IMPACT CINEMA
                      </p>
                    </motion.div>

                    {/* 3-Step Interactive Pill Switcher */}
                    <div className="relative z-10 flex items-center justify-center gap-1.5 max-w-[340px] mx-auto p-1.5 rounded-full bg-white/80 backdrop-blur-md border border-[#141416]/10 shadow-sm mb-5">
                      {EXPERTISE_STEPS.map((item, idx) => {
                        const isActive = mobileStep === idx;
                        return (
                          <button
                            key={item.step}
                            type="button"
                            onClick={() => goToMobileStep(idx)}
                            className="relative flex-1 py-2 px-2 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase transition-colors cursor-pointer"
                          >
                            {isActive && (
                              <motion.span
                                layoutId="mobileExpertisePill"
                                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-full bg-[#141416] shadow-sm"
                              />
                            )}
                            <span
                              className={`relative z-10 flex items-center justify-center gap-1.5 transition-colors duration-200 ${
                                isActive ? "text-white" : "text-[#4A4658]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                  isActive ? "bg-[#D5FF3F]" : "bg-[#7567EE]/45"
                                }`}
                              />
                              <span>{item.shortLabel}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Swipeable Layered Card Stage */}
                    <div className="relative z-10 max-w-[350px] mx-auto">
                      <div className="relative w-full h-[430px] sm:h-[460px]">
                        {/* Crisp stacked card depth layer tucked neatly behind the card only */}
                        <div
                          className="absolute inset-x-4 -bottom-2 h-8 rounded-b-[26px] bg-[#141416]/12 border-x border-b border-[#141416]/10 pointer-events-none z-0"
                          aria-hidden="true"
                        />

                        <AnimatePresence mode="wait" custom={mobileDirection}>
                          {(() => {
                            const active = EXPERTISE_STEPS[mobileStep];
                            return (
                              <motion.div
                                key={active.step}
                                custom={mobileDirection}
                                initial={{ opacity: 0, x: mobileDirection * 50, scale: 0.96, rotate: mobileDirection * 1.5 }}
                                animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, x: -mobileDirection * 50, scale: 0.96, rotate: -mobileDirection * 1.5 }}
                                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                                drag="x"
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.22}
                                onDragEnd={(_, info) => {
                                  if (info.offset.x < -45 || info.velocity.x < -300) {
                                    goToMobileStep(mobileStep + 1);
                                  } else if (info.offset.x > 45 || info.velocity.x > 300) {
                                    goToMobileStep(mobileStep - 1);
                                  }
                                }}
                                className="relative z-10 w-full h-full rounded-[28px] overflow-hidden border-[1.5px] border-[#7567EE]/45 shadow-[0_20px_44px_-14px_rgba(20,20,22,0.34)] bg-[#141416] flex flex-col justify-between p-5 touch-pan-y select-none cursor-grab active:cursor-grabbing"
                              >
                                {/* Full-bleed crystal clear card image */}
                                <img
                                  src={active.image}
                                  alt={active.title}
                                  loading="eager"
                                  className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none"
                                />

                                {/* Editorial Dual Gradient Scrim for 100% Contrast */}
                                <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/30 to-black/70 pointer-events-none" />

                                {/* Top Content */}
                                <div className="relative z-10 flex flex-col items-center text-center">
                                  <div className="w-full flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-white/75 mb-3">
                                    <span>STEP {active.step} / 03</span>
                                    <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[#D5FF3F]">
                                      SWIPE ↔
                                    </span>
                                  </div>

                                  <h3 className="text-xl font-heading font-bold uppercase tracking-wide text-white drop-shadow-md">
                                    {active.title}
                                  </h3>

                                  <p className="text-xs leading-relaxed text-white/90 mt-2 max-w-[290px] drop-shadow">
                                    {active.description}
                                  </p>
                                </div>

                                {/* Bottom Action */}
                                <div className="relative z-10 flex justify-center pt-3">
                                  <BrandButton label={active.ctaLabel} href="/services" size="sm" />
                                </div>
                              </motion.div>
                            );
                          })()}
                        </AnimatePresence>
                      </div>

                      {/* Bottom Step Controls */}
                      <div className="mt-5 flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                          {EXPERTISE_STEPS.map((item, idx) => (
                            <button
                              key={item.step}
                              type="button"
                              onClick={() => goToMobileStep(idx)}
                              aria-label={`View step ${item.step}: ${item.title}`}
                              className="h-2 rounded-full transition-all duration-300 cursor-pointer"
                              style={{
                                width: mobileStep === idx ? "24px" : "8px",
                                backgroundColor:
                                  mobileStep === idx ? "#7567EE" : "rgba(20, 20, 22, 0.22)",
                              }}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => goToMobileStep(mobileStep - 1)}
                            aria-label="Previous step"
                            className="w-10 h-10 rounded-full bg-white border border-[#141416]/15 text-[#141416] flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4 text-[#141416]" strokeWidth={2.25} />
                          </button>
                          <button
                            type="button"
                            onClick={() => goToMobileStep(mobileStep + 1)}
                            aria-label="Next step"
                            className="w-10 h-10 rounded-full bg-[#141416] text-[#D5FF3F] flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer"
                          >
                            <ArrowRight className="w-4 h-4 text-[#D5FF3F]" strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
