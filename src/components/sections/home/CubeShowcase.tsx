"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./CubeShowcase.css";

interface ProjectItem {
  id: string;
  number: string;
  name: string;
  category: string;
  videoSrc: string;
  thumbnail: string;
}

const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "nisau-uk",
    number: "01",
    name: "NISAU UK",
    category: "Video Production",
    videoSrc: "/videos/nisau-uk.mp4",
    thumbnail: "/images/projects/nisau-uk.jpg",
  },
  {
    id: "hgh-india",
    number: "02",
    name: "HGH India",
    category: "Corporate Video Production",
    videoSrc: "/videos/hgh-india.mp4",
    thumbnail: "/images/projects/hgh-india.jpg",
  },
  {
    id: "pipal-tree",
    number: "03",
    name: "Pipal Tree",
    category: "Social Documentary",
    videoSrc: "/videos/pipal-tree.mp4",
    thumbnail: "/images/projects/pipal-tree.jpg",
  },
  {
    id: "sneha",
    number: "04",
    name: "SNEHA",
    category: "CSR Documentary",
    videoSrc: "/videos/sneha.mp4",
    thumbnail: "/images/projects/sneha.jpg",
  },
];

// Curated 3x3 (9 Visual Tiles per Face) on White Chassis Rubik's Cube
const RUBIK_FACES_DATA: Record<string, string[]> = {
  front: [
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80&auto=format&fit=crop", // Vibrant portrait
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=80&auto=format&fit=crop", // Sunset coast
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=80&auto=format&fit=crop", // Green mountain
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&q=80&auto=format&fit=crop", // Colorful cosmos
    "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80&auto=format&fit=crop", // Abstract art
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&q=80&auto=format&fit=crop", // Golden sunset
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=300&q=80&auto=format&fit=crop", // Cinema portrait
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&q=80&auto=format&fit=crop", // Alpine lake
    "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=300&q=80&auto=format&fit=crop", // Sunset ocean
  ],
  right: [
    "https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?w=300&q=80&auto=format&fit=crop", // Warm glow
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&q=80&auto=format&fit=crop", // Starry peak
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&q=80&auto=format&fit=crop", // Neon acrylic
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&q=80&auto=format&fit=crop", // Tech circuits
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&q=80&auto=format&fit=crop", // Mist & dawn
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop", // Color portrait
    "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=300&q=80&auto=format&fit=crop", // Confetti burst
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=300&q=80&auto=format&fit=crop", // Emerald hills
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=300&q=80&auto=format&fit=crop", // Modern studio
  ],
  top: [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=80&auto=format&fit=crop", // Coast
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&q=80&auto=format&fit=crop", // Aurora
    "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80&auto=format&fit=crop", // Abstract
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=80&auto=format&fit=crop", // Mountain
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&q=80&auto=format&fit=crop", // Sunset
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80&auto=format&fit=crop", // Portrait
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&q=80&auto=format&fit=crop", // Lake
    "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=300&q=80&auto=format&fit=crop", // Horizon
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=300&q=80&auto=format&fit=crop", // Cinema
  ],
  back: [
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&q=80&auto=format&fit=crop",
  ],
  left: [
    "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?w=300&q=80&auto=format&fit=crop",
  ],
  bottom: [
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=300&q=80&auto=format&fit=crop",
  ],
};

const ALL_FACES: { key: "front" | "back" | "right" | "left" | "top" | "bottom" }[] = [
  { key: "front" },
  { key: "back" },
  { key: "right" },
  { key: "left" },
  { key: "top" },
  { key: "bottom" },
];

export const CubeShowcase: React.FC = () => {
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [isMarqueeStopped, setIsMarqueeStopped] = useState(false);
  const hoveredProjectRef = useRef<ProjectItem | null>(null);
  const marqueeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const leaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pauseTimeoutsRef = useRef<Record<string, NodeJS.Timeout>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const handleItemMouseEnter = (project: ProjectItem) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    hoveredProjectRef.current = project;
    setHoveredProject(project);
  };

  const handleListMouseLeave = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      hoveredProjectRef.current = null;
      setHoveredProject(null);
    }, 120);
  };

  const handleItemClick = (project: ProjectItem) => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (hoveredProjectRef.current?.id === project.id) {
      hoveredProjectRef.current = null;
      setHoveredProject(null);
    } else {
      hoveredProjectRef.current = project;
      setHoveredProject(project);
    }
  };

  // Preload and ensure all videos are buffered and ready
  useEffect(() => {
    FEATURED_PROJECTS.forEach((project) => {
      const vid = videoRefs.current[project.id];
      if (vid) {
        vid.muted = true;
        vid.playsInline = true;
        if (vid.readyState === 0) {
          vid.load();
        }
      }
    });
  }, []);

  // Cinematic smooth video playback and graceful dissolve
  useEffect(() => {
    FEATURED_PROJECTS.forEach((project) => {
      const vid = videoRefs.current[project.id];
      if (!vid) return;

      if (hoveredProject?.id === project.id) {
        // Cancel any pending pause timeout for the newly active video
        if (pauseTimeoutsRef.current[project.id]) {
          clearTimeout(pauseTimeoutsRef.current[project.id]);
          delete pauseTimeoutsRef.current[project.id];
        }

        // Always ensure muted to guarantee browser autoplay compliance
        vid.muted = true;

        // Start playback
        const playPromise = vid.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // If interrupted by quick hover switch, retry once after a short tick
            setTimeout(() => {
              if (hoveredProjectRef.current?.id === project.id && vid.paused) {
                vid.play().catch(() => {});
              }
            }, 60);
          });
        }
      } else {
        // Video is not active: clear any existing pause timeout for this video
        if (pauseTimeoutsRef.current[project.id]) {
          clearTimeout(pauseTimeoutsRef.current[project.id]);
        }

        // Schedule pause after CSS fadeout (600ms) so dissolve is smooth
        pauseTimeoutsRef.current[project.id] = setTimeout(() => {
          if (hoveredProjectRef.current?.id !== project.id) {
            vid.pause();
            vid.currentTime = 0;
          }
          delete pauseTimeoutsRef.current[project.id];
        }, 600);
      }
    });

    if (hoveredProject) {
      if (marqueeTimerRef.current) clearTimeout(marqueeTimerRef.current);
      marqueeTimerRef.current = setTimeout(() => {
        setIsMarqueeStopped(true);
      }, 800);
    } else {
      if (marqueeTimerRef.current) clearTimeout(marqueeTimerRef.current);
      setIsMarqueeStopped(false);
    }
  }, [hoveredProject]);

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      if (marqueeTimerRef.current) clearTimeout(marqueeTimerRef.current);
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
      Object.keys(pauseTimeoutsRef.current).forEach((key) => {
        clearTimeout(pauseTimeoutsRef.current[key]);
        delete pauseTimeoutsRef.current[key];
      });
    };
  }, []);

  return (
    <section
      id="archive"
      className="cube-section-wrapper select-none"
    >
      
      {/* 1. Dynamic Full-Bleed Video Background (Instant Preloaded Local Playback, 0ms Lag) */}
      <div className={`cube-video-bg-container ${hoveredProject ? "active" : ""}`}>
        {FEATURED_PROJECTS.map((project) => {
          const isCurrent = hoveredProject?.id === project.id;
          return (
            <div
              key={project.id}
              className={`cube-video-bg-item ${isCurrent ? "visible" : ""}`}
            >
              {/* Local Crisp Poster Image (Zero network latency) */}
              <img
                src={project.thumbnail}
                alt={project.name}
                className="cube-bg-poster"
              />

              {/* Native HTML5 Video Element (Hardware Accelerated, Smooth 60fps) */}
              <video
                ref={(el) => {
                  videoRefs.current[project.id] = el;
                }}
                src={project.videoSrc}
                poster={project.thumbnail}
                className="cube-bg-video"
                muted
                loop
                playsInline
                preload="auto"
              />

              {/* Minimal Dark Scrim on Bottom to Keep Subtle UI Clear */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
            </div>
          );
        })}
      </div>

      {/* 2. Editorial Section Header (No Eyebrow Tag) */}
      <div className={`cube-header-wrapper ${hoveredProject ? "video-active" : ""}`}>
        <h2 className="cube-header-title">
          A little Magic. <span className="cube-header-accent">in every frame.</span>
        </h2>
      </div>

      {/* 3. Infinite Running Marquee: MADE TO SEEN (Pauses & Dims completely when video is active) */}
      <div
        className="cube-marquee-wrap"
        aria-hidden="true"
        style={{
          opacity: isMarqueeStopped ? 0 : 1,
          transition: "opacity 0.6s ease",
        }}
      >
        <div
          className="cube-marquee-track"
          style={{
            animationPlayState: isMarqueeStopped ? "paused" : "running",
          }}
        >
          <div className="cube-marquee-item">MADE TO SEEN · MADE TO SEEN · MADE TO SEEN · MADE TO SEEN ·&nbsp;</div>
          <div className="cube-marquee-item">MADE TO SEEN · MADE TO SEEN · MADE TO SEEN · MADE TO SEEN ·&nbsp;</div>
        </div>
      </div>

      {/* 4. Realistic 3x3 White Chassis Rubik's Cube Scene (Static in place on hover) */}
      <div className={`cube-scene ${hoveredProject ? "cube-paused" : ""}`}>
        <div id="mainCube" className={`cube-main rubik-cube ${hoveredProject ? "cube-static" : ""}`}>
          {ALL_FACES.map((face) => (
            <div
              key={face.key}
              id={`f-${face.key}`}
              className={`cube-face ${face.key}`}
            >
              {/* 3x3 RUBIK'S CUBE GRID (WHITE SEAMS & EDGES) */}
              <div className="cube-rubik-grid">
                {RUBIK_FACES_DATA[face.key]?.map((imageUrl, idx) => (
                  <div key={idx} className="cube-rubik-tile">
                    <img
                      src={imageUrl}
                      alt={`Rubik Tile ${idx + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Minimal List View (Desktop & Tablet >= 768px; hidden on <768px via CSS) */}
      <div
        className={`cube-archive-list ${hoveredProject ? "video-active" : ""}`}
        id="js-list"
        onMouseLeave={handleListMouseLeave}
      >
        {FEATURED_PROJECTS.map((project) => {
          const isActive = hoveredProject?.id === project.id;
          return (
            <div
              key={project.id}
              className={`cube-list-item ${isActive ? "active" : ""}`}
              onMouseEnter={() => handleItemMouseEnter(project)}
              onClick={() => handleItemClick(project)}
            >
              {project.number}. {project.name}
            </div>
          );
        })}
      </div>

      {/* 6. Mobile Tap-Interactive Project Dock (< 768px only) */}
      <div className="md:!hidden relative z-40 w-full max-w-[440px] mx-auto px-4 mt-10 flex flex-col items-center gap-3">
        <div className="flex items-center justify-between w-full px-1">
          <span
            className={`text-[10px] font-mono uppercase tracking-[0.22em] font-semibold transition-colors ${
              hoveredProject ? "text-white/80" : "text-[#4A4658]"
            }`}
          >
            {hoveredProject ? `NOW PLAYING // ${hoveredProject.category}` : "TAP A FILM TO PREVIEW"}
          </span>

          <AnimatePresence>
            {hoveredProject && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => {
                  hoveredProjectRef.current = null;
                  setHoveredProject(null);
                }}
                className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] font-mono uppercase tracking-wider text-white active:scale-95 transition-transform cursor-pointer"
              >
                Close ✕
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full">
          {FEATURED_PROJECTS.map((project, idx) => {
            const isActive = hoveredProject?.id === project.id;
            return (
              <motion.button
                key={project.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleItemClick(project)}
                className={`relative flex flex-col items-start justify-between p-3 rounded-2xl border text-left transition-all duration-300 backdrop-blur-md cursor-pointer overflow-hidden ${
                  isActive
                    ? "bg-[#141416]/90 border-[#D5FF3F] text-white shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                    : hoveredProject
                    ? "bg-black/45 border-white/20 text-white/85"
                    : "bg-white/75 border-[#141416]/12 text-[#141416] shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span
                    className={`text-[10px] font-mono font-bold tracking-widest ${
                      isActive ? "text-[#D5FF3F]" : hoveredProject ? "text-white/60" : "text-[#7567EE]"
                    }`}
                  >
                    {project.number}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full transition-all ${
                      isActive
                        ? "bg-[#D5FF3F] shadow-[0_0_8px_#D5FF3F] animate-pulse"
                        : hoveredProject
                        ? "bg-white/30"
                        : "bg-[#141416]/20"
                    }`}
                  />
                </div>
                <span className="text-xs sm:text-sm font-heading font-bold uppercase tracking-wide leading-tight">
                  {project.name}
                </span>
                <span
                  className={`text-[10px] mt-0.5 truncate w-full ${
                    isActive ? "text-white/70" : hoveredProject ? "text-white/55" : "text-[#4A4658]"
                  }`}
                >
                  {project.category}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

    </section>
  );
};
