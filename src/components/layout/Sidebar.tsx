"use client";
import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const Sidebar = () => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });
  const [scrollIndex, setScrollIndex] = useState(-11);

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      // Map scroll progress 0-1 to something like -11 to 07
      const mapped = Math.floor(latest * 18) - 11;
      setScrollIndex(mapped);
    });
  }, [scrollYProgress]);

  const displayIndex = scrollIndex < 0 ? scrollIndex.toString() : `0${scrollIndex}`.slice(-2);

  return (
    <>
      {/* Mobile-only top hairline scroll progress indicator (zero overlap with content) */}
      <motion.div
        className="md:!hidden fixed top-0 left-0 right-0 h-[2.5px] z-[60] origin-left pointer-events-none bg-gradient-to-r from-[#7567EE] via-[#9D92F5] to-[#D5FF3F]"
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
      />

      {/* Desktop left vertical index sidebar */}
      <div className="!hidden md:!flex fixed left-0 top-0 bottom-0 w-24 flex-col justify-end pb-12 items-center z-50 pointer-events-none mix-blend-difference text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-[1px] h-24 bg-background/50" />
          <span className="font-mono text-sm tracking-widest font-bold">
            {displayIndex}
          </span>
        </div>
      </div>
    </>
  );
};
