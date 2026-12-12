"use client";
import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap, ScrollTrigger } from '@/lib/gsap';

const testimonials = [
  {
    name: "Sanam Arora",
    role: "Founder",
    company: "NISAU UK",
    quote: "We could not have asked for a better videography and photography team.",
    subQuote: "We've done a phenomenal tour across eight cities in India. And I could not have asked for a better videography and photography team than Make My Vid. I'm going to keep reusing their services not just in India but also for our high-profile events in UK as well.",
    avatar: "https://storage.googleapis.com/mkv_imagesbackend/logos/675ed813bd21e_logo50.jpg",
    photo: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737960123_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(4)%20(1).png"
  },
  {
    name: "Akshay Dujodwala",
    role: "Founder",
    company: "Mangalam Brands & Campure",
    quote: "We're still using those videos four years later because they were so good and crisp.",
    subQuote: "I've known Rohan since 2021 and have worked with him on a number of projects together. Rohan made for us our Amazon product videos. We're still using those videos four years later because they were so good and crisp.",
    avatar: "https://storage.googleapis.com/mkv_imagesbackend/logos/675e8afca1dfc_logo29.jpg",
    photo: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737958403_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(1)%20(1).png"
  },
  {
    name: "Siddharta",
    role: "Founder",
    company: "Pipal Tree",
    quote: "All these short films have been made with great sensitivity, shown all over the world.",
    subQuote: "He's been a person who has made some wonderful videos for us, mainly on sustainable development. All these short films have been made with great sensitivity. And we show it to people all over the world.",
    avatar: "https://storage.googleapis.com/mkv_imagesbackend/logos/675e8c40d1cbb_logo36.jpg",
    photo: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737959876_13.png"
  },
  {
    name: "Amanda Martin",
    role: "Founder",
    company: "SignBee Academy, USA",
    quote: "Never been so impressed with an editor's work as much as I am with Make My Vid.",
    subQuote: "I have never been so impressed with an editor's work as much as I am with Make My Vid team. They are thorough, reliable, and consistent with all of the work that they complete.",
    avatar: "https://storage.googleapis.com/mkv_imagesbackend/logos/675ed8566fc19_logo53.jpg",
    photo: "https://storage.googleapis.com/mkv_imagesbackend/service_images/1737960176_Copy%20of%20MMV%20Website%20service%20page%20(1330%20x%201780%20px)%20(5).png"
  }
];

const TestimonialQuote = ({ text }: { text: string; active?: boolean }) => {
  return (
    <div className="slider-text-large leading-[1.15]">
      <p className="m-0 font-heading typo-h2 text-[#141416] dark:text-[#EAE3DB] uppercase tracking-tight font-bold">
        "{text}"
      </p>
    </div>
  );
};

export const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [swipeDirection, setSwipeDirection] = useState<number>(1);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const testimonialsRef = useRef<HTMLDivElement>(null);

  const goToTestimonial = (nextIdx: number) => {
    const wrapped = (nextIdx + testimonials.length) % testimonials.length;
    setSwipeDirection(nextIdx >= activeIndex ? 1 : -1);
    setActiveIndex(wrapped);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 991);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const el = testimonialsRef.current;
    if (!el) return;

    // Stagger reveal tagline, photo stack, quote content, and arrows
    const tagline = el.querySelector('.top-tagline');
    const photoStack = el.querySelector('.left-wrapper');
    const swiperContent = el.querySelector('.swiper.is-content');
    const arrows = el.querySelector('.arrows');

    const targets = [tagline, photoStack, swiperContent, arrows].filter(Boolean);

    gsap.set(targets, { opacity: 0, y: 40 });

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 80%",
      onEnter: () => {
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
          overwrite: "auto"
        });
      },
      onLeaveBack: () => {
        gsap.to(targets, {
          opacity: 0,
          y: 40,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.in",
          overwrite: "auto"
        });
      }
    });

    return () => {
      trigger.kill();
    };
  }, [isMobile]);

  // Arrow button hover scale and shift animations
  const handleArrowMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const btn = e.currentTarget.querySelector('.arrow-btn');
    if (btn) {
      gsap.to(btn, { scale: 1.15, duration: 0.3, ease: 'power2.out' });
    }
  };

  const handleArrowMouseLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const btn = e.currentTarget.querySelector('.arrow-btn');
    if (btn) {
      gsap.to(btn, { scale: 1.0, duration: 0.3, ease: 'power2.out' });
    }
  };

  // Card mouse-move hover interactive physics (Tilt and shift)
  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(el, {
      rotateY: x * 0.08,
      rotateX: -y * 0.08,
      x: x * 0.12,
      y: y * 0.12,
      duration: 0.5,
      ease: "power2.out"
    });
  };

  const handlePhotoMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    gsap.to(el, {
      rotateY: 0,
      rotateX: 0,
      x: 0,
      y: 0,
      duration: 0.8,
      ease: "elastic.out(1, 0.75)"
    });
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    setSwipeDirection(-1);
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    setSwipeDirection(1);
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  if (isMobile) {
    const activeTestimonial = testimonials[activeIndex] || testimonials[0];
    return (
      <section id="testimonials" className="section-testimonials-mobile w-full bg-[#EAE3DB] text-[#141416] py-12 px-4 sm:px-8 overflow-hidden select-none">
        <div className="w-full max-w-[640px] mx-auto">
          <div className="testimonials-inner flex flex-col">

            {/* Tagline & Counter */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center gap-2 mb-6"
            >
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                <span className="text-xs sm:text-sm text-[#7567EE] font-bold tracking-[0.18em] uppercase">
                  WHAT OTHERS
                </span>
                <span className="text-[#7567EE] inline-flex">
                  <svg width="20" height="20" viewBox="0 0 33 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.5083 11.7651V0.197266H12.8586V9.46042L9.01862 12.8732H0.5V18.369H11.9317L18.5083 11.7651Z" fill="currentColor" />
                    <path d="M14.4917 20.6294L14.4917 32.1973L20.1414 32.1973L20.1414 22.9341L23.9814 19.5214L32.5 19.5214L32.5 14.0255L21.0683 14.0255L14.4917 20.6294Z" fill="currentColor" />
                  </svg>
                </span>
                <span className="text-xs sm:text-sm text-[#141416] font-bold tracking-[0.18em] uppercase">
                  SAY ABOUT MAKE MY VID
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#4A4658]">
                SWIPE STORY &bull; {String(activeIndex + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
              </span>
            </motion.div>

            {/* Swipeable Testimonial Card */}
            <div className="testimonial-slider w-full">
              <AnimatePresence mode="wait" custom={swipeDirection}>
                <motion.div
                  key={activeIndex}
                  custom={swipeDirection}
                  initial={{ opacity: 0, x: swipeDirection * 40, scale: 0.97 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -swipeDirection * 40, scale: 0.97 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -45 || info.velocity.x < -280) {
                      goToTestimonial(activeIndex + 1);
                    } else if (info.offset.x > 45 || info.velocity.x > 280) {
                      goToTestimonial(activeIndex - 1);
                    }
                  }}
                  className="bg-white/90 backdrop-blur-md rounded-[28px] p-4 sm:p-6 border border-[#141416]/10 shadow-[0_20px_48px_rgba(20,20,22,0.12)] flex flex-col gap-4 touch-pan-y cursor-grab active:cursor-grabbing"
                >
                  <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[#141416] relative flex items-center justify-center border border-[#7567EE]/20">
                    <img
                      src={activeTestimonial.photo}
                      alt={activeTestimonial.name}
                      className="w-full h-full object-cover object-center pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2.5 right-3 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-[#D5FF3F]">
                      VERIFIED CLIENT
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <p className="text-lg sm:text-xl text-[#141416] font-heading font-bold uppercase leading-snug">
                      &ldquo;{activeTestimonial.quote}&rdquo;
                    </p>
                    <p className="text-[#4A4658] text-xs sm:text-sm leading-relaxed">
                      {activeTestimonial.subQuote}
                    </p>
                    <div className="flex items-center gap-3.5 pt-3 mt-1 border-t border-[#141416]/8">
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-white border border-black/15 p-1 flex-shrink-0 shadow-xs">
                        <img src={activeTestimonial.avatar} alt={activeTestimonial.company} className="w-full h-full object-contain rounded-full" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-black font-extrabold text-sm uppercase truncate">{activeTestimonial.name}</span>
                        <span className="text-[#7567EE] text-[11px] font-bold uppercase truncate">{activeTestimonial.role} &bull; {activeTestimonial.company}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* High-Contrast Dot Indicators & Arrow Controls */}
              <div className="flex justify-between items-center mt-5 px-1">
                <div className="flex items-center gap-2">
                  {testimonials.map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => goToTestimonial(idx)}
                      aria-label={`View testimonial from ${t.name}`}
                      className="h-2.5 rounded-full transition-all duration-300 cursor-pointer"
                      style={{
                        width: activeIndex === idx ? '24px' : '10px',
                        backgroundColor: activeIndex === idx ? '#7567EE' : 'rgba(20, 20, 22, 0.22)',
                      }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                    className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-[#7567EE] bg-white hover:bg-[#7567EE] active:scale-95 transition-all shadow-sm cursor-pointer group"
                  >
                    <svg width="16" height="16" viewBox="0 0 41 37" fill="none" xmlns="http://www.w3.org/2000/svg" className="rotate-180 text-[#141416] group-hover:text-white">
                      <path d="M0.500008 21.7256L0.5 15.5L34.7563 17.229L16.5207 6.72555L16.5207 0.5L40.5 18.5269L16.5207 36.5L16.5207 30.5451L35.0306 19.9213L0.500008 21.7256Z" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next testimonial"
                    className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-[#7567EE] bg-[#141416] hover:bg-[#7567EE] active:scale-95 transition-all shadow-sm cursor-pointer group"
                  >
                    <svg width="16" height="16" viewBox="0 0 41 37" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#D5FF3F] group-hover:text-white">
                      <path d="M0.500008 21.7256L0.5 15.5L34.7563 17.229L16.5207 6.72555L16.5207 0.5L40.5 18.5269L16.5207 36.5L16.5207 30.5451L35.0306 19.9213L0.500008 21.7256Z" fill="currentColor" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    );
  }

  // Desktop Slider Split layout
  return (
    <div ref={testimonialsRef} id="testimonials" className="section-testimonials-wrap w-full relative py-12 md:py-20 overflow-visible">
      <section className="section-testimonials w-full relative overflow-visible">
        <div className="padding-global align-center">
          <div className="container-large align-center">
            <div data-reveal-group="" className="testimonials-inner !h-auto !min-h-[560px] !overflow-visible !py-4">

              {/* Top Tagline with High Contrast */}
              <div className="top-tagline flex items-center justify-center gap-3">
                <div className="text-size-regular text-[#7567EE] text-weight-bold">WHAT OTHERS</div>
                <div className="plus-icon w-embed text-[#7567EE]">
                  <svg width="24" height="24" viewBox="0 0 33 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.5083 11.7651V0.197266H12.8586V9.46042L9.01862 12.8732H0.5V18.369H11.9317L18.5083 11.7651Z" fill="currentColor" />
                    <path d="M14.4917 20.6294L14.4917 32.1973L20.1414 32.1973L20.1414 22.9341L23.9814 19.5214L32.5 19.5214L32.5 14.0255L21.0683 14.0255L14.4917 20.6294Z" fill="currentColor" />
                  </svg>
                </div>
                <div className="text-size-regular text-[#141416] dark:text-[#EAE3DB] text-weight-bold">SAY ABOUT MAKE MY VID</div>
              </div>

              {/* Main Testimonials Slider Frame */}
              <div className="testimonial-slider overflow-visible">
                <div className="slider_wrap overflow-visible">

                  {/* Left Stacked photos */}
                  <div className="slider_left">
                    <div className="expertise-left">
                      <div
                        className="left-wrapper is--testimonial"
                      >

                        <div className="swiper is-photos w-dyn-list">
                          <div className="swiper-wrapper is-photos w-dyn-items">
                            {testimonials.map((t, idx) => {
                              const diff = (idx - activeIndex + testimonials.length) % testimonials.length;
                              let zIndex = 1;
                              let scale = 0.85;
                              let rotate = 0;
                              let tx = 0;
                              let ty = 0;
                              let opacity = 0;

                              if (diff === 0) {
                                zIndex = 5;
                                scale = 1;
                                rotate = 0;
                                opacity = 1;
                              } else if (diff === 1) {
                                zIndex = 4;
                                scale = 0.95;
                                rotate = 4;
                                tx = 10;
                                ty = 4;
                                opacity = 0.8;
                              } else if (diff === 2) {
                                zIndex = 3;
                                scale = 0.9;
                                rotate = -4;
                                tx = -10;
                                ty = 6;
                                opacity = 0.6;
                              }

                              return (
                                <div
                                  key={idx}
                                  className="swiper-slide is-photos w-dyn-item flex items-center justify-center p-6"
                                  style={{
                                    zIndex,
                                    transform: `scale(${scale}) rotate(${rotate}deg) translate(${tx}px, ${ty}px)`,
                                    opacity,
                                    transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.6s ease',
                                    position: 'absolute',
                                    inset: '0%',
                                    borderRadius: '32px',
                                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                                    backgroundColor: '#ffffff'
                                  }}
                                >
                                  {/* Prominent Client Brand Logo Badge on Card */}
                                  <div className="absolute top-6 left-6 z-20 flex items-center gap-2.5 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-full border border-black/10 shadow-md">
                                    <img
                                      src={t.avatar}
                                      alt={t.company}
                                      className="w-7 h-7 object-contain rounded-full border border-black/10 bg-white"
                                    />
                                    <span className="text-xs font-bold text-black uppercase tracking-wider">
                                      {t.company}
                                    </span>
                                  </div>

                                  <img
                                    src={t.photo}
                                    alt={t.name}
                                    className="w-full h-full object-contain rounded-2xl"
                                    style={{ backgroundColor: '#ffffff' }}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Dashed Outline Frame Corners */}
                        <div className="card-corners-wrapper">
                          <div className="corners">
                            <div className="frame-corner" />
                            <div className="frame-corner is--2" />
                            <div className="frame-corner is--3" />
                            <div className="frame-corner is--4" />
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Right Content Quote & Info */}
                  <div className="slider_right relative !overflow-visible !min-h-[460px] !pb-24">
                    <div className="swiper is-content w-dyn-list">
                      <div className="swiper-wrapper is-content w-dyn-items">
                        {testimonials.map((t, idx) => (
                          <div
                            key={idx}
                            className="swiper-slide is-content w-dyn-item"
                            style={{
                              opacity: activeIndex === idx ? 1 : 0,
                              visibility: activeIndex === idx ? 'visible' : 'hidden',
                              transform: activeIndex === idx ? 'translateX(0px)' : 'translateX(30px)',
                              transition: 'opacity 0.6s ease, transform 0.6s ease, visibility 0.6s',
                              position: activeIndex === idx ? 'relative' : 'absolute',
                              inset: activeIndex === idx ? 'auto' : '0% 0% 0% 0%'
                            }}
                          >

                            {/* Animated Large Highlight Quote */}
                            <div className="slider-title">
                              <TestimonialQuote text={t.quote} active={activeIndex === idx} />
                            </div>

                            {/* Sub Quote description text */}
                            <div className="slider-info-middle mt-4">
                              <p className="text-size-regular text-[#4A4658] dark:text-[#EAE3DB]/80 leading-relaxed font-sans text-sm md:text-base">
                                "{t.subQuote}"
                              </p>
                            </div>

                            {/* Author info & Brand Logo - 100% visible and black text */}
                            <div className="testimonial-author-wrapper mt-6 flex items-center gap-4">
                              <div className="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full overflow-hidden bg-white border-2 border-[#141416]/20 shadow-md flex items-center justify-center p-1.5 flex-shrink-0">
                                <img
                                  src={t.avatar}
                                  alt={`${t.company} logo`}
                                  className="w-full h-full object-contain rounded-full"
                                />
                              </div>
                              <div className="blog-author-text flex flex-col justify-center">
                                <div className="text-black font-extrabold text-base md:text-lg uppercase tracking-wide">
                                  {t.name}
                                </div>
                                <div className="blog-date-wrapper flex items-center gap-2 mt-1">
                                  <div className="text-black/80 font-bold text-xs uppercase tracking-wider">
                                    {t.role}
                                  </div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-black/40" />
                                  <div className="text-black font-extrabold text-xs uppercase tracking-wider">
                                    {t.company}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Big Quote symbol indicator */}
                            <div className="quote-vector w-embed text-[#7567EE]/20">
                              <svg width="69" height="65" viewBox="0 0 69 65" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M37.6364 37.8443V0.197266H69V37.8443L62.1 64.1973H46.1045L52.6909 37.8443H37.6364ZM0 37.8443V0.197266H31.3636V37.8443L24.4636 64.1973H8.46818L15.0545 37.8443H0Z" fill="currentColor" />
                              </svg>
                            </div>

                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Navigation control arrows - Responsive & visible on mobile and desktop */}
                    <div className="arrows relative sm:!absolute !bottom-auto sm:!bottom-2 !right-auto sm:!right-2 mt-6 sm:mt-0 !z-50 flex items-center justify-center sm:justify-start gap-4 p-2 sm:!p-1.5 rounded-full bg-[#E3DCDB] dark:bg-[#1E1E24] border border-[#141416]/10 dark:border-white/10 shadow-md text-[#141416] dark:text-white">
                      <a
                        href="#"
                        onClick={handlePrev}
                        onMouseEnter={handleArrowMouseEnter}
                        onMouseLeave={handleArrowMouseLeave}
                        className="arrow is-left w-inline-block"
                        aria-label="Previous testimonial"
                      >
                        <div data-wf--button-arrow--direction="previous" className="arrow-btn !w-11 !h-11 sm:!w-14 sm:!h-14 !rounded-full !flex !items-center !justify-center !border-2 !border-[#7567EE] !bg-white dark:!bg-[#1E1E24] !text-[#141416] dark:!text-white hover:!bg-[#7567EE] hover:!text-white transition-colors cursor-pointer shadow-sm">
                          <div className="arrow-icon w-variant-7134e1bf-4f83-3817-89f3-2de83b852b90 w-embed flex items-center justify-center">
                            <svg width="24" height="24" viewBox="0 0 41 37" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6">
                              <path d="M0.500008 21.7256L0.5 15.5L34.7563 17.229L16.5207 6.72555L16.5207 0.5L40.5 18.5269L16.5207 36.5L16.5207 30.5451L35.0306 19.9213L0.500008 21.7256Z" fill="currentColor" />
                            </svg>
                          </div>
                        </div>
                      </a>
                      <a
                        href="#"
                        onClick={handleNext}
                        onMouseEnter={handleArrowMouseEnter}
                        onMouseLeave={handleArrowMouseLeave}
                        className="arrow is-right w-inline-block"
                        aria-label="Next testimonial"
                      >
                        <div data-wf--button-arrow--direction="next" className="arrow-btn !w-11 !h-11 sm:!w-14 sm:!h-14 !rounded-full !flex !items-center !justify-center !border-2 !border-[#7567EE] !bg-white dark:!bg-[#1E1E24] !text-[#141416] dark:!text-white hover:!bg-[#7567EE] hover:!text-white transition-colors cursor-pointer shadow-sm">
                          <div className="arrow-icon w-embed flex items-center justify-center">
                            <svg width="24" height="24" viewBox="0 0 41 37" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6">
                              <path d="M0.500008 21.7256L0.5 15.5L34.7563 17.229L16.5207 6.72555L16.5207 0.5L40.5 18.5269L16.5207 36.5L16.5207 30.5451L35.0306 19.9213L0.500008 21.7256Z" fill="currentColor" />
                            </svg>
                          </div>
                        </div>
                      </a>
                    </div>

                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
