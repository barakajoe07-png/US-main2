import React from 'react';
import { BookOpen, Sparkles, Heart, Compass, Shield, Award } from 'lucide-react';
import {
  SLAPPY_RELATIONSHIP_STATS,
  SLAPPY_LORE_GLOSSARY,
  SLAPPY_MANIFESTO,
} from '../../utils/slappyLore';
import { EDITORIAL_PHOTOS } from '../../utils/editorialMedia';

export const AboutUsSection: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1F1B18] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* =========================================================================
            HEADER & MANIFESTO HERO
            ========================================================================= */}
        <div className="border-b border-[#E3D9D0] pb-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded bg-[#1F1B18] text-[#F7F4EE]">
              VOLUME 08 // THE LORE
            </span>
            <span className="text-xs font-mono text-[#7D3C46] tracking-widest uppercase font-semibold">
              ORIGIN STORY &amp; ENCYCLOPEDIA
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#1F1B18]">
            About Mr. &amp; Mrs. Slappy
          </h1>
          <p className="text-base text-[#5C534D] max-w-2xl leading-relaxed font-sans">
            Not a conventional romantic template. An evolving digital culture built around two humans
            who love good music, late-night food, quiet linen mornings, and laughing at each other’s
            most questionable decisions.
          </p>
        </div>

        {/* =========================================================================
            RELATIONSHIP METRICS DASHBOARD
            ========================================================================= */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                OFFICIAL HOUSEHOLD STATISTICS
              </div>
              <h2 className="font-display text-2xl font-bold">The Hard Numbers</h2>
            </div>
            <span className="text-xs font-mono text-[#8A8078]">VERIFIED AUDIT // 2026</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {SLAPPY_RELATIONSHIP_STATS.map((stat, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-[#FAF7F2] border border-[#E3D9D0] shadow-sm flex flex-col justify-between space-y-3"
              >
                <div className="text-[9px] font-mono uppercase text-[#7D3C46] font-semibold truncate">
                  {stat.badge}
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F1B18]">
                    {stat.value}
                  </div>
                  <div className="text-xs font-mono text-[#8A8078]">{stat.label}</div>
                </div>
                <p className="text-[11px] text-[#5C534D] leading-tight font-sans">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            THE LORE GLOSSARY (VISUAL ENCYCLOPEDIA)
            ========================================================================= */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                RELATIONSHIP ENCYCLOPEDIA
              </div>
              <h2 className="font-display text-2xl font-bold">The Slappy Lore Page</h2>
            </div>
            <span className="text-xs font-mono text-[#8A8078]">TERMS &amp; TRADITIONS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SLAPPY_LORE_GLOSSARY.map((item) => (
              <div
                key={item.id}
                className="p-6 sm:p-8 rounded-2xl bg-[#FAF7F2] border border-[#E3D9D0] shadow-sm space-y-4 hover:border-[#1F1B18] transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#1F1B18] text-[#D9F944] text-[10px] font-bold">
                    {item.category}
                  </span>
                  <span className="text-[#8A8078]">{item.originDate}</span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-2xl font-bold text-[#1F1B18]">
                      {item.term}
                    </h3>
                    {item.pronunciation && (
                      <span className="text-xs font-mono text-[#8A8078]">
                        {item.pronunciation}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C534D] leading-relaxed font-sans pt-1">
                    {item.definition}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EAE1D8] text-xs font-serif italic text-[#7D3C46]">
                  {item.evidenceSnippet}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            THE SLAPPY MANIFESTO (EDITORIAL BOARD)
            ========================================================================= */}
        <div className="p-8 sm:p-12 rounded-2xl bg-[#1A1817] text-[#FAF7F2] border border-[#332E2A] shadow-2xl space-y-8">
          <div className="space-y-2 border-b border-white/10 pb-4">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#D9F944] font-semibold">
              FOUNDATIONAL COVENANT
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              The Slappy Manifesto
            </h2>
            <p className="text-xs font-mono text-white/60">
              Six rules governing all future adventures, arguments, and late-night snacks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm font-sans text-white/90">
            {SLAPPY_MANIFESTO.map((rule, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3"
              >
                <span className="text-[#D9F944] font-mono text-sm font-bold">✦</span>
                <span className="leading-relaxed">{rule}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-white/50">
            <span>RATIFIED BY MR. &amp; MRS. SLAPPY</span>
            <span>ALWAYS IN EFFECT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
