"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Calendar, ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { BlogPost } from "@/data/blogsData";
import { BrandButton } from "@/components/shared/BrandButton";

interface BlogGridProps {
  posts: BlogPost[];
  onSelectArticle?: (post: BlogPost) => void;
}

export const BlogGrid: React.FC<BlogGridProps> = ({ posts, onSelectArticle }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "ledger">("grid");
  const [mobileIdx, setMobileIdx] = useState(0);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const postsPerPage = 6;

  const totalPages = Math.ceil(posts.length / postsPerPage) || 1;
  const startIndex = (currentPage - 1) * postsPerPage;
  const currentPosts = posts.slice(startIndex, startIndex + postsPerPage);

  const scrollMobileTo = (idx: number) => {
    const rail = mobileRailRef.current;
    if (!rail || posts.length === 0) return;
    const clamped = Math.max(0, Math.min(posts.length - 1, idx));
    const targetCard = rail.children[clamped] as HTMLElement | undefined;
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setMobileIdx(clamped);
    }
  };

  const handleMobileScroll = () => {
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
    if (closest !== mobileIdx) setMobileIdx(closest);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const gridEl = document.getElementById("publications-archive");
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // 3D perspective mouse hover for individual grid cards (matching <Expertise> and <AboutMissionVision>)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = -(y / rect.height) * 6;
    const rotateY = (x / rect.width) * 6;

    gsap.to(e.currentTarget, {
      rotateX,
      rotateY,
      scale: 1.015,
      duration: 0.25,
      ease: "power1.out",
      overwrite: "auto",
      transformPerspective: 1000,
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

  const handleCardClick = (post: BlogPost) => {
    if (onSelectArticle) {
      onSelectArticle(post);
    }
  };

  return (
    <section
      id="publications-archive"
      className="relative w-full py-14 md:py-28 px-4 sm:px-6 lg:px-12 bg-[#EAE3DB] text-[#141416] border-b border-[#141416]/10 select-none overflow-hidden"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* ========================================================================= */}
        {/* SECTION HEADING: Single Line, Left-Aligned (per UI_RULES item 27-31)      */}
        {/* ========================================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="text-left max-w-3xl">
            <h2 className="typo-h2 font-heading font-black tracking-tight uppercase leading-none mb-3 text-[#141416] text-left">
              CURATED <span className="text-[#7567EE]">PUBLICATIONS.</span>
            </h2>
            <p className="typo-body text-[#4A4658] font-normal text-left">
              Browse our complete archive of production breakdowns, editing workflows, and executive media strategies.
            </p>
          </div>

          {/* Controls Bar: View Mode Switcher with Black Icons */}
          <div className="flex items-center gap-3 self-start lg:self-end">

            {/* View Mode Toggle - Both icons explicitly in Black Color */}
            <div className="flex items-center bg-white rounded-full p-1 border border-[#141416]/10 shadow-sm">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#D5FF3F] shadow-sm"
                    : "hover:bg-black/5"
                }`}
                title="Bento Grid View"
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4 text-[#141416]" />
              </button>
              <button
                onClick={() => setViewMode("ledger")}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  viewMode === "ledger"
                    ? "bg-[#D5FF3F] shadow-sm"
                    : "hover:bg-black/5"
                }`}
                title="Editorial Ledger View"
                aria-label="List view"
              >
                <List className="w-4 h-4 text-[#141416]" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {posts.length === 0 ? (
          <div className="py-24 text-center bg-white/80 backdrop-blur-md rounded-[32px] border border-[#141416]/10 p-12 shadow-sm">
            <h3 className="text-2xl font-heading font-black uppercase text-[#141416] mb-3">
              No Matching Publications Found
            </h3>
            <p className="text-base text-[#4A4658] max-w-md mx-auto">
              Please check back soon or explore our featured masterclass blueprints below.
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <>
            {/* ===================================================================== */}
            {/* MOBILE HORIZONTAL SWIPE CAROUSEL (< 768px only)                       */}
            {/* ===================================================================== */}
            <div className="md:!hidden w-full">
              <div className="flex items-center justify-between mb-3 px-0.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#4A4658] font-semibold">
                  {String(mobileIdx + 1).padStart(2, "0")} / {String(posts.length).padStart(2, "0")} &bull; SWIPE ARTICLES
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#7567EE] font-bold">
                  {posts[mobileIdx]?.category || "Archive"}
                </span>
              </div>

              <div
                ref={mobileRailRef}
                onScroll={handleMobileScroll}
                className="flex items-stretch gap-3.5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {posts.map((post, idx) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.42, delay: Math.min(idx, 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => handleCardClick(post)}
                    className="relative w-[84vw] max-w-[340px] shrink-0 snap-center rounded-[24px] bg-white border border-[#141416]/10 p-4 shadow-[0_12px_32px_rgba(20,20,22,0.07)] flex flex-col justify-between cursor-pointer select-none"
                  >
                    <div>
                      <div className="relative w-full aspect-[16/10] rounded-[16px] overflow-hidden bg-black/5 mb-3.5 border border-[#141416]/10">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover"
                          sizes="85vw"
                        />
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-mono text-[#D5FF3F]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#4A4658] mb-2">
                        <Calendar className="w-3.5 h-3.5 text-[#7567EE]" />
                        <span>{post.date}</span>
                      </div>

                      <h3 className="text-base font-heading font-black uppercase text-[#141416] tracking-tight leading-snug line-clamp-2 mb-2">
                        {post.title}
                      </h3>

                      <p className="text-xs text-[#33303E] font-normal leading-relaxed line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#141416]/10 flex items-center justify-between">
                      <BrandButton
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(post);
                        }}
                        label="READ STORY"
                      />
                      <span className="text-[10px] font-mono text-[#4A4658] uppercase">
                        {post.readTime || "4 min read"}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {posts.length > 1 && (
                <div className="mt-3 flex items-center justify-between gap-4 px-0.5">
                  <div className="flex-1 h-1.5 rounded-full bg-[#141416]/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[#7567EE]"
                      animate={{ width: `${((mobileIdx + 1) / posts.length) * 100}%` }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollMobileTo(mobileIdx - 1)}
                      aria-label="Previous article"
                      className="w-9 h-9 rounded-full bg-white border border-[#141416]/15 flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-[#141416]" strokeWidth={2.25} />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollMobileTo(mobileIdx + 1)}
                      aria-label="Next article"
                      className="w-9 h-9 rounded-full bg-[#141416] flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 text-[#D5FF3F]" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ===================================================================== */}
            {/* DESKTOP & TABLET BENTO GRID (>= 768px - UNCHANGED)                    */}
            {/* ===================================================================== */}
            <div className="!hidden md:!grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
              {currentPosts.map((post) => (
                <div
                  key={post.id}
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  onClick={() => handleCardClick(post)}
                  className="group relative rounded-[30px] bg-white border border-[#141416]/10 p-6 sm:p-7 shadow-[0_10px_30px_rgba(20,20,22,0.06)] hover:shadow-[0_20px_50px_rgba(20,20,22,0.16)] hover:border-[#7567EE] transition-all duration-300 flex flex-col justify-between cursor-pointer select-none"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* Card Corner Reticles on Hover */}
                  <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-[#7567EE] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                  <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-[#7567EE] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                  <div>
                    {/* Thumbnail Image - Clean without floating pills or top flex items */}
                    <div className="relative w-full aspect-[16/10] rounded-[22px] overflow-hidden bg-black/5 mb-5 border border-[#141416]/10">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>

                    {/* Publication Date */}
                    <div className="flex items-center gap-2 text-xs font-mono text-[#4A4658] mb-2.5">
                      <Calendar className="w-3.5 h-3.5 text-[#7567EE]" />
                      <span>{post.date}</span>
                    </div>

                    {/* Headline */}
                    <h3 className="typo-h3 font-heading font-black uppercase text-[#141416] tracking-tight leading-snug group-hover:text-[#7567EE] transition-colors line-clamp-2 mb-3">
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="typo-body text-[#33303E] font-normal leading-relaxed line-clamp-3 mb-6">
                      {post.excerpt}
                    </p>
                  </div>

                  {/* Bottom Action Row matching BrandButton */}
                  <div className="pt-4 border-t border-[#141416]/10 flex items-center justify-between">
                    <BrandButton
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick(post);
                      }}
                      label="READ STORY"
                    />

                    <span className="text-[11px] font-mono text-[#4A4658] uppercase">
                      Make My Vid
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* ======================================================================= */
          /* VIEW MODE B: EDITORIAL LEDGER (CLEAN DIRECTORY ROWS)                   */
          /* ======================================================================= */
          <div className="flex flex-col rounded-[32px] bg-white border border-[#141416]/10 overflow-hidden shadow-sm divide-y divide-[#141416]/10">
            {currentPosts.map((post, idx) => {
              const displayIndex = startIndex + idx + 1;
              return (
                <div
                  key={post.id}
                  onClick={() => handleCardClick(post)}
                  className="group px-6 sm:px-8 py-6 hover:bg-[#F3EBDD]/60 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer select-none"
                >
                  {/* Left: Index */}
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-sm font-mono font-bold text-[#141416]">
                      0{displayIndex}
                    </span>
                  </div>

                  {/* Middle: Title & Excerpt */}
                  <div className="flex-1 min-w-0">
                    <h3 className="typo-h3 font-heading font-black uppercase text-[#141416] tracking-tight group-hover:text-[#7567EE] transition-colors line-clamp-1 mb-1">
                      {post.title}
                    </h3>
                    <p className="typo-small text-[#4A4658] line-clamp-1">
                      {post.excerpt}
                    </p>
                  </div>

                  {/* Right: Date & Action Button */}
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right text-xs font-mono text-[#141416] hidden sm:block">
                      {post.date}
                    </div>

                    <BrandButton
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick(post);
                      }}
                      label="READ"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ========================================================================= */}
        {/* PAGINATION CONTROLS: NUMBERS VISIBLE IN BLACK COLOR                       */}
        {/* ========================================================================= */}
        {totalPages > 1 && (
          <div className={`${viewMode === "grid" ? "!hidden md:!flex" : "flex"} mt-10 md:mt-16 pt-8 border-t border-[#141416]/10 items-center justify-center gap-2.5`}>
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="w-11 h-11 rounded-full border border-[#141416]/15 bg-white flex items-center justify-center text-[#141416] disabled:opacity-30 disabled:pointer-events-none hover:bg-black/5 transition-all cursor-pointer shadow-sm"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4 text-[#141416]" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNumber = idx + 1;
              const isActive = currentPage === pageNumber;
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`w-11 h-11 rounded-full text-xs font-mono font-bold text-[#141416] transition-all duration-300 cursor-pointer shadow-sm ${
                    isActive
                      ? "bg-[#D5FF3F] border border-[#141416]/25 scale-105"
                      : "bg-white border border-[#141416]/15 hover:bg-black/5"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="w-11 h-11 rounded-full border border-[#141416]/15 bg-white flex items-center justify-center text-[#141416] disabled:opacity-30 disabled:pointer-events-none hover:bg-black/5 transition-all cursor-pointer shadow-sm"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4 text-[#141416]" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
