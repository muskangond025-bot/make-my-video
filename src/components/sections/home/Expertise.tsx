"use client";
import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, CustomEase } from '@/lib/gsap';
import { CinemaFilmStrip3D } from '@/components/ui/CinemaFilmStrip3D';
import { BrandButton } from '@/components/shared/BrandButton';

export const Expertise = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Unified Section Refs
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const title1Ref = useRef<HTMLHeadingElement>(null);
  const title2Ref = useRef<HTMLHeadingElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const mobileHeaderRef = useRef<HTMLDivElement>(null);
  const mobileCardsRef = useRef<HTMLDivElement>(null);
  const mobileTitle1Ref = useRef<HTMLHeadingElement>(null);
  const mobileTitle2Ref = useRef<HTMLHeadingElement>(null);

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

    // Phone (< 768px): Exact same sequential pinned flow (Heading -> Description -> Card 1 -> Card 2 -> Card 3)
    mm.add("(max-width: 767px)", () => {
      const mobilePin = mobileHeaderRef.current;
      const mTitle1 = mobileTitle1Ref.current;
      const mTitle2 = mobileTitle2Ref.current;
      const mChars1 = mTitle1?.querySelectorAll('.char-span');
      const mChars2 = mTitle2?.querySelectorAll('.char-span');
      const mobileCards = mobileCardsRef.current?.querySelectorAll('.expertise-card');

      if (!mobilePin || !mTitle1 || !mTitle2 || !mChars1 || !mChars2 || !mobileCards || mobileCards.length === 0) return;

      gsap.set(mChars1, { opacity: 0 });
      gsap.set(mChars2, { opacity: 0 });
      gsap.set(mTitle1, {
        y: 100,
        scale: 0.94,
        opacity: 0,
        visibility: 'visible',
        transformOrigin: "center center",
        willChange: "transform, opacity",
      });
      gsap.set(mTitle2, {
        y: 100,
        scale: 0.94,
        opacity: 0,
        visibility: 'visible',
        transformOrigin: "center center",
        willChange: "transform, opacity",
      });

      gsap.set(mobileCards, {
        y: () => window.innerHeight * 0.85,
        scale: 0.92,
        opacity: 0,
        transformOrigin: "center center",
        willChange: "transform, opacity",
      });

      const mobileTl = gsap.timeline({
        scrollTrigger: {
          trigger: mobilePin,
          start: "top 75%",
          end: "bottom bottom",
          scrub: 2.1,
        },
      });

      // Step 1: Heading 1 glides up into center, holds, glides out
      mobileTl.to(mTitle1, { y: 0, scale: 1, opacity: 1, duration: 2.0, ease: "smoothSlideUp" });
      mobileTl.to(mChars1, { opacity: 1, stagger: { amount: 1.2, from: "start" }, duration: 1.3, ease: "power2.out" }, "<");
      mobileTl.to({}, { duration: 0.7 });
      mobileTl.to(mTitle1, { y: -50, scale: 0.97, opacity: 0, duration: 1.1, ease: "smoothSlideUp" });

      // Step 2: Description glides up into center, holds, glides out
      mobileTl.to(mTitle2, { y: 0, scale: 1, opacity: 1, duration: 2.1, ease: "smoothSlideUp" }, "<0.45");
      mobileTl.to(mChars2, { opacity: 1, stagger: { amount: 1.3, from: "start" }, duration: 1.4, ease: "power2.out" }, "<");
      mobileTl.to({}, { duration: 0.8 });
      mobileTl.to(mTitle2, { y: -50, scale: 0.97, opacity: 0, duration: 1.1, ease: "smoothSlideUp" });

      // Step 3: Each card rises sequentially into center on phone cleanly
      mobileCards.forEach((card, idx) => {
        const isLast = idx === mobileCards.length - 1;
        mobileTl.to(
          card,
          { y: 0, scale: 1, opacity: 1, duration: 2.2, ease: "smoothSlideUp" },
          idx === 0 ? "<0.4" : "<0.45"
        );
        mobileTl.to({}, { duration: isLast ? 0.25 : 0.7 });
        if (!isLast) {
          mobileTl.to(card, { y: -60, scale: 0.94, opacity: 0, duration: 1.2, ease: "smoothSlideUp" });
        }
      });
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
                  <div ref={pinWrapperRef} className="pin-height w-full relative hidden md:block" style={{ height: "750vh" }}>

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

                  {/* MOBILE SEQUENTIAL PINNED FLOW (< 768px): Same Heading -> Description -> Cards 1/2/3 Flow */}
                  <div ref={mobileHeaderRef} className="w-full relative block md:hidden" style={{ height: "350vh" }}>
                    <div className="w-full h-[100dvh] sticky top-0 overflow-hidden flex items-center justify-center relative">
                      {/* Soft Ambient Spotlight Glow */}
                      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 flex items-center justify-center">
                        <div className="w-[80vw] h-[80vw] max-w-[400px] bg-gradient-to-b from-[#7567EE]/12 via-[#8B7AF8]/8 to-transparent rounded-full blur-2xl pointer-events-none" />
                      </div>

                      {/* LAYER 1: Mobile Text Headings (Heading 1 -> Description) */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4">
                        <div className="relative w-full flex items-center justify-center text-center">
                          <h2
                            ref={mobileTitle1Ref}
                            className="font-humane text-[#7567EE] uppercase font-bold select-none drop-shadow-sm absolute text-center px-3"
                            style={{ fontSize: "clamp(52px, 15vw, 80px)", lineHeight: 0.9, letterSpacing: "0.03em" }}
                          >
                            {splitWordsAndChars("HOW MAGIC HAPPENS..")}
                          </h2>

                          <h2
                            ref={mobileTitle2Ref}
                            className="font-sans text-center font-semibold text-[#141416] max-w-[340px] select-none uppercase px-4 absolute"
                            style={{ fontSize: "clamp(19px, 5vw, 26px)", lineHeight: 1.32 }}
                          >
                            {splitWordsAndChars("FROM STRATEGIC VISION TO HIGH-IMPACT CINEMA")}
                          </h2>
                        </div>
                      </div>

                      {/* LAYER 2: 3 Cards Rising One-by-One Centered */}
                      <div ref={mobileCardsRef} className="relative w-full h-full flex items-center justify-center z-20 pointer-events-auto">
                        {/* CARD 1: DISCOVER & STRATEGIZE */}
                        <div className="expertise-card !absolute !w-[86vw] !max-w-[330px]">
                          <div className="media !h-[510px] !max-h-[72dvh]">
                            <div className="expertise-front is--1">
                              <div className="card-inner-top pt-2">
                                <div className="text-size-large text-weight-medium is--title typo-h3">DISCOVER &amp; STRATEGIZE</div>
                                <p className="text-size-tiny text-color-secondary text-align-center typo-small">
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
                        <div className="expertise-card !absolute !w-[86vw] !max-w-[330px]">
                          <div className="media !h-[510px] !max-h-[72dvh]">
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
                        <div className="expertise-card !absolute !w-[86vw] !max-w-[330px]">
                          <div className="media !h-[510px] !max-h-[72dvh]">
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

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
