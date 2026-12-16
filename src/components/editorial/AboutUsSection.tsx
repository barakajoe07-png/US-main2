import React from 'react';
import { Gift } from 'lucide-react';
import {
  SLAPPY_RELATIONSHIP_STATS,
  SLAPPY_LORE_GLOSSARY,
  SLAPPY_MANIFESTO,
} from '../../utils/slappyLore';
import { OUR_PHOTOS } from '../../utils/editorialMedia';
import { ScotchTape, RubberStamp } from './PrintPrimitives';

export const AboutUsSection: React.FC = () => {
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-14">
        {/* =========================================================================
            HEADER & MANIFESTO FOLIO
            ========================================================================= */}
        <div className="border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 relative">
          <div className="space-y-2 relative">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold">
                VOLUME 07 // ABOUT US
              </span>
              <span className="text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold">
                HOUSEHOLD ENCYCLOPEDIA
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]">
              About Mr. <span className="italic font-normal text-[#A84735]">&amp;</span> Mrs. Slappy
            </h1>
            <p className="text-sm sm:text-base text-[#33312B] max-w-2xl leading-relaxed font-serif italic">
              Good music, birthday flowers, late-night food, quiet linen mornings, and laughing at each other&apos;s
              questionable decisions.
            </p>
          </div>
          <RubberStamp text="VERIFIED LORE" subtext="NAIROBI // 2026" color="#B52D28" className="-rotate-2 self-start md:self-end" />
        </div>

        {/* =========================================================================
            AUTHENTIC ARCHIVE SPREAD (SHARP SCRAPBOOK PLATES WITH SCOTCH TAPE)
            ========================================================================= */}
        <div className="space-y-5">
          <div className="flex items-end justify-between border-b border-[#141413] pb-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#A84735] font-bold flex items-center gap-1.5">
                <Gift size={12} />
                <span>PHOTOGRAPHIC SPREAD // BIRTHDAY EDITION</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black mt-0.5">Unfiltered Moments, True Lore</h2>
            </div>
            <span className="text-[10px] font-mono text-[#827C70] hidden sm:inline">100% REAL ARCHIVE</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Primary Feature: Torn/Sharp Darkroom Feature Print */}
            <div className="md:col-span-7 bg-[#141413] text-[#F3EFE6] border border-[#141413] shadow-[0_20px_45px_-20px_rgba(20,20,19,0.45)] flex flex-col justify-between group">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                <img
                  src={OUR_PHOTOS.flowersSmile}
                  alt="Birthday Flower Bouquet Surprise"
                  className="w-full h-full object-cover object-[50%_26%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/85 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-2.5 py-1 bg-[#D9F044] text-[#141413] border border-[#141413] text-[9px] font-mono font-bold uppercase tracking-wider">
                    PLATE 01 · BIRTHDAY SURPRISE
                  </span>
                </div>
              </div>
              <div className="p-5 sm:p-6 space-y-2 border-t border-white/15">
                <div className="text-[10px] font-mono text-[#D9F044] uppercase tracking-wider font-bold">
                  MOMENT OF THE YEAR
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  The Surprise Rose &amp; Candy Bouquet
                </h3>
                <p className="text-xs sm:text-sm text-white/80 font-serif italic leading-relaxed">
                  Mr. Slappy walking in bundled up in his coat and Arsenal jersey, proudly handing over an enormous bouquet of fresh pink &amp; burgundy roses, chocolates, and craft wrapping paper.
                </p>
              </div>
            </div>

            {/* Right Column: Taped Sharp Contact Clippings */}
            <div className="md:col-span-5 flex flex-col gap-6">
              <div className="relative p-4 bg-[#FAF7F2] border border-[#141413] shadow-md flex items-center gap-4 group -rotate-1">
                <ScotchTape className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-14" />
                <div className="w-24 h-28 overflow-hidden bg-[#141413] border border-[#141413] shrink-0">
                  <img
                    src={OUR_PHOTOS.flowersPortrait}
                    alt="Rose Bloom & Silk Wrap"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <span className="text-[9px] font-mono text-[#A84735] uppercase font-bold">
                    PORTRAIT · 02
                  </span>
                  <div className="font-display text-lg font-bold text-[#141413] truncate">
                    Silk Wrap &amp; Fresh Blooms
                  </div>
                  <p className="text-xs font-serif italic text-[#33312B] line-clamp-2">
                    Quiet afternoon light, sweet floral fragrance, and peaceful birthday serenity.
                  </p>
                </div>
              </div>

              <div className="relative p-4 bg-[#FAF7F2] border border-[#141413] shadow-md flex items-center gap-4 group rotate-1">
                <ScotchTape className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-14" />
                <div className="w-24 h-28 overflow-hidden bg-[#141413] border border-[#141413] shrink-0">
                  <img
                    src={OUR_PHOTOS.photo03}
                    alt="My Weakly, My Slappy"
                    className="w-full h-full object-cover object-[50%_72%] scale-[1.35] transition-transform duration-500 ease-out group-hover:scale-[1.4]"
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <span className="text-[9px] font-mono text-[#D9F044] bg-[#141413] px-1.5 py-0.5 uppercase font-bold inline-block">
                    ARCHIVE ICON · 03
                  </span>
                  <div className="font-display text-lg font-bold text-[#141413] truncate">
                    My Weakly ♡ My Slappy
                  </div>
                  <p className="text-xs font-serif italic text-[#33312B] line-clamp-2">
                    The signature black-and-white portrait that started our digital magazine.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            RELATIONSHIP METRICS LEDGER
            ========================================================================= */}
        <div className="space-y-5">
          <div className="flex items-end justify-between border-b border-[#141413] pb-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#A84735] font-bold">
                OFFICIAL HOUSEHOLD AUDIT
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black mt-0.5">The Hard Numbers</h2>
            </div>
            <span className="text-[10px] font-mono text-[#827C70]">LEDGER // 2026</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {SLAPPY_RELATIONSHIP_STATS.map((stat, idx) => (
              <div
                key={idx}
                className="relative p-4 sm:p-5 bg-[#FAF7F2] border border-[#141413] flex flex-col justify-between space-y-3 shadow-xs"
              >
                <div className="text-[9px] font-mono uppercase text-[#A84735] font-bold truncate">
                  {stat.badge}
                </div>
                <div className="relative">
                  <div className="font-display text-3xl sm:text-4xl font-black text-[#141413] relative z-10 tabular-nums">
                    {stat.value}
                  </div>
                  {idx === 0 && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 110 46"
                      className="pointer-events-none absolute -inset-2 w-28 h-12 text-[#D94C36]"
                    >
                      <ellipse
                        cx="55"
                        cy="23"
                        rx="48"
                        ry="17"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeDasharray="240"
                        transform="rotate(-3 55 23)"
                      />
                    </svg>
                  )}
                  <div className="text-xs font-mono text-[#827C70] mt-1">{stat.label}</div>
                </div>
                <p className="text-[11px] text-[#33312B] leading-tight font-serif italic">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            THE LORE GLOSSARY (THERMAL RECEIPT PRINTOUTS)
            ========================================================================= */}
        <div className="space-y-6">
          <div className="flex items-end justify-between border-b border-[#141413] pb-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#A84735] font-bold">
                RELATIONSHIP ENCYCLOPEDIA
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black mt-0.5">The Slappy Lore Page</h2>
            </div>
            <span className="text-[10px] font-mono text-[#827C70]">THERMAL PRINTS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SLAPPY_LORE_GLOSSARY.map((item, idx) => (
              <div
                key={item.id}
                className="relative thermal-receipt p-6 sm:p-8 border border-[#141413]/40 shadow-lg space-y-4 hover:border-[#141413] transition-colors font-mono"
                style={{ transform: `rotate(${idx % 2 === 0 ? '-0.6deg' : '0.7deg'})` }}
              >
                <ScotchTape className="mx-auto -mt-10 mb-1 h-4 w-14" />
                <div className="flex items-center justify-between text-xs border-b border-dashed border-[#141413]/40 pb-2">
                  <span className="px-2 py-0.5 bg-[#141413] text-[#D9F044] text-[10px] font-bold">
                    {item.category}
                  </span>
                  <span className="text-[#827C70]">{item.originDate}</span>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="font-display text-2xl font-bold text-[#141413]">
                      {item.term}
                    </h3>
                    {item.pronunciation && (
                      <span className="text-xs text-[#827C70]">
                        {item.pronunciation}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#33312B] leading-relaxed font-sans pt-1">
                    {item.definition}
                  </p>
                </div>

                <div className="pt-3 border-t border-dashed border-[#141413]/40 text-xs font-serif italic text-[#A84735]">
                  {item.evidenceSnippet}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            THE SLAPPY MANIFESTO (SHARP EDITORIAL BROADSHEET)
            ========================================================================= */}
        <div className="p-6 sm:p-10 lg:p-12 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-2xl space-y-8 relative">
          <div className="space-y-2 border-b border-white/15 pb-5">
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D9F044] font-bold">
              FOUNDATIONAL COVENANT // NAIROBI PRESS
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white">
              The Slappy Manifesto
            </h2>
            <p className="text-xs font-mono text-white/65">
              Six articles governing all future adventures, debates, and late-night snacks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-sans text-white/90">
            {SLAPPY_MANIFESTO.map((rule, idx) => (
              <div
                key={idx}
                className="p-4 bg-[#1D1C19] border border-white/15 flex items-start gap-3"
              >
                <span className="text-[#D9F044] font-mono text-xs font-bold shrink-0 pt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="leading-relaxed font-serif text-base">{rule}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono tracking-widest text-white/55">
            <span>RATIFIED BY MR. &amp; MRS. SLAPPY</span>
            <span className="text-[#D9F044]">ALWAYS IN EFFECT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
