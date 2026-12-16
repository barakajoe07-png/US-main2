import React from 'react';
import { Sparkles, ArrowUpRight, BookOpen } from 'lucide-react';
import { PolaroidMemory } from '../../utils/polaroidMemories';
import { resolveEditorialMemoryPhoto } from '../../utils/editorialMedia';

export interface CustomSectionBlockClient {
  id: string;
  heading: string;
  tag?: string;
  body: string;
  quote?: string;
  photoId?: string;
  createdAt: string;
}

export interface CustomEditorialSectionClient {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  layout: 'broadsheet' | 'scrapbook' | 'manifesto' | 'dispatch';
  accentColor?: string;
  blocks: CustomSectionBlockClient[];
  createdBy: string;
  createdAt: string;
  sourceNote?: string;
}

export interface CustomSectionViewProps {
  section: CustomEditorialSectionClient;
  memories: PolaroidMemory[];
  onNavigateArchive?: () => void;
}

export const CustomSectionView: React.FC<CustomSectionViewProps> = ({
  section,
  memories,
  onNavigateArchive,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-10">
      {/* Masthead */}
      <header className="border-b-2 border-[#141413] pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E5A50]">
          <span className="inline-flex items-center gap-1.5 text-[#A84735] font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            SUPPLEMENT {section.num} // {section.layout.toUpperCase()} EDITION
          </span>
          <span>CURATED BY {section.createdBy.toUpperCase()}</span>
        </div>

        <h1 className="font-serif text-[clamp(2.4rem,6.5vw,4.7rem)] leading-[0.92] tracking-[-0.03em] text-[#141413]">
          {section.title}
        </h1>
        <p className="font-serif italic text-lg sm:text-xl text-[#33312B] max-w-2xl">
          {section.subtitle}
        </p>

        {section.sourceNote && (
          <div className="inline-block border border-[#141413]/30 bg-[#EAE4D7] px-3 py-1 font-mono text-[10px] text-[#33312B]">
            ORIGIN BRIEF: {section.sourceNote}
          </div>
        )}
      </header>

      {/* Editorial Grid of Blocks */}
      <div
        className={
          section.layout === 'manifesto'
            ? 'space-y-8'
            : section.layout === 'broadsheet'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[#141413]'
            : 'grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8'
        }
      >
        {section.blocks.map((block, idx) => {
          const linkedMemory = block.photoId
            ? memories.find((m) => m.id === block.photoId)
            : undefined;
          const imgSrc = linkedMemory ? resolveEditorialMemoryPhoto(linkedMemory) : null;

          if (section.layout === 'broadsheet') {
            return (
              <article
                key={block.id}
                className="border-r border-b border-[#141413] p-5 sm:p-6 bg-[#FBF9F4] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#A84735]">
                    <span>{block.tag || `DISPATCH 0${idx + 1}`}</span>
                    <span>COL. {String(idx + 1).padStart(2, '0')}</span>
                  </div>
                  <h2 className="font-serif text-2xl leading-tight font-bold text-[#141413]">
                    {block.heading}
                  </h2>
                  {imgSrc && linkedMemory && (
                    <div className="border border-[#141413]/30 bg-[#141413]">
                      <img
                        src={imgSrc}
                        alt={linkedMemory.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="px-2 py-1 bg-[#EAE4D7] font-mono text-[9px] text-[#141413] flex items-center justify-between">
                        <span className="truncate">{linkedMemory.title}</span>
                        {onNavigateArchive && (
                          <button
                            type="button"
                            onClick={onNavigateArchive}
                            className="inline-flex items-center gap-0.5 underline shrink-0"
                          >
                            ARCHIVE <ArrowUpRight size={10} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  <p className="font-serif text-sm sm:text-base leading-relaxed text-[#33312B] whitespace-pre-line">
                    {block.body}
                  </p>
                </div>

                {block.quote && (
                  <blockquote className="border-t border-b border-[#141413]/30 py-3 font-serif italic text-base text-[#A84735]">
                    “{block.quote}”
                  </blockquote>
                )}
              </article>
            );
          }

          if (section.layout === 'manifesto') {
            return (
              <article
                key={block.id}
                className="border border-[#141413] bg-[#FBF9F4] p-6 sm:p-10 shadow-[4px_4px_0px_#141413] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-4 space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A84735] font-bold">
                    CLAUSE {String(idx + 1).padStart(2, '0')} // {block.tag || 'MANIFESTO'}
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl leading-none text-[#141413]">
                    {block.heading}
                  </h2>
                  {block.quote && (
                    <p className="pt-2 font-serif italic text-base text-[#5E5A50]">
                      “{block.quote}”
                    </p>
                  )}
                </div>
                <div className="lg:col-span-8 space-y-4">
                  <p className="font-serif text-base sm:text-lg leading-relaxed text-[#141413] whitespace-pre-line">
                    {block.body}
                  </p>
                  {imgSrc && linkedMemory && (
                    <div className="border border-[#141413] p-2 bg-white max-w-md">
                      <img
                        src={imgSrc}
                        alt={linkedMemory.title}
                        className="w-full max-h-64 object-cover"
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          }

          // Scrapbook or Dispatch default
          const rotClass = idx % 2 === 0 ? 'sm:-rotate-[0.6deg]' : 'sm:rotate-[0.6deg]';
          return (
            <article
              key={block.id}
              className={`border border-[#141413] bg-[#FBF9F4] p-5 sm:p-7 shadow-[5px_5px_0px_#141413] ${rotClass} space-y-4`}
            >
              <div className="flex items-center justify-between border-b border-[#141413]/20 pb-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                <span className="px-2 py-0.5 bg-[#D9F044] text-[#141413] border border-[#141413] font-bold">
                  {block.tag || 'SCRAPBOOK'}
                </span>
                <span className="text-[#5E5A50]">#{String(idx + 1).padStart(2, '0')}</span>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl leading-tight text-[#141413]">
                {block.heading}
              </h2>

              {imgSrc && linkedMemory && (
                <div className="border border-[#141413] bg-white p-2">
                  <img
                    src={imgSrc}
                    alt={linkedMemory.title}
                    className="w-full h-56 object-cover"
                  />
                  <div className="pt-2 font-mono text-[10px] text-[#5E5A50] flex items-center justify-between">
                    <span>{linkedMemory.title}</span>
                    {onNavigateArchive && (
                      <button
                        type="button"
                        onClick={onNavigateArchive}
                        className="text-[#A84735] font-bold hover:underline inline-flex items-center gap-0.5"
                      >
                        OPEN <ArrowUpRight size={11} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <p className="font-serif text-base leading-relaxed text-[#33312B] whitespace-pre-line">
                {block.body}
              </p>

              {block.quote && (
                <div className="border-l-2 border-[#A84735] pl-3 py-1 font-serif italic text-base text-[#141413]">
                  “{block.quote}”
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom Stamp */}
      <div className="border-t border-[#141413]/25 pt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] text-[#5E5A50]">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          GENERATED DYNAMIC CHAPTER · SAVED IN DISK ARCHIVE
        </span>
        <span>{new Date(section.createdAt).toLocaleString()}</span>
      </div>
    </div>
  );
};
