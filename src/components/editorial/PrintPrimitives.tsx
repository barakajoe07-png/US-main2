import React from 'react';

/**
 * Full-screen fixed cotton paper grain shader + left page binding crease
 * + viewport crop registration marks & ISSN gutter labels.
 */
export const GlobalPrintChrome: React.FC = () => {
  return (
    <>
      {/* Fixed SVG Cotton Paper Grain Overlay (feTurbulence multiply) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9999] h-full w-full opacity-[0.045] mix-blend-multiply"
      >
        <filter id="slappy-cotton-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="4"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#slappy-cotton-paper-grain)" />
      </svg>

      {/* Subtle Magazine Spine Binding Shadow on Left Viewport Edge (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-10 hidden lg:block z-40"
        style={{
          background:
            'linear-gradient(90deg, rgba(23,23,20,0.09) 0%, rgba(23,23,20,0.03) 35%, transparent 100%)',
        }}
      />

      {/* Running Vertical Spine Text & CMYK Registration Swatches (Left & Right Gutters) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-2 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center gap-6 z-40 select-none"
      >
        <span
          className="font-mono text-[9px] tracking-[0.22em] uppercase text-[#171714]/45 whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          ISSN 2026-SLAPPY // PRINTED IN NAIROBI
        </span>
        {/* CMYK Swatch Chips */}
        <div className="flex flex-col gap-1 border border-[#171714]/25 p-0.5 bg-[#F3EFE6]/80">
          <span className="w-2 h-2 bg-[#00AEEF] block" />
          <span className="w-2 h-2 bg-[#EC008C] block" />
          <span className="w-2 h-2 bg-[#FFF200] block" />
          <span className="w-2 h-2 bg-[#171714] block" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-2 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center gap-5 z-40 select-none"
      >
        {/* Printer Registration Target */}
        <svg width="16" height="16" viewBox="0 0 16 16" className="text-[#171714]/45">
          <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="0.9" />
          <line x1="8" y1="0" x2="8" y2="16" stroke="currentColor" strokeWidth="0.9" />
          <line x1="0" y1="8" x2="16" y2="8" stroke="currentColor" strokeWidth="0.9" />
        </svg>
        <span
          className="font-mono text-[9px] tracking-[0.22em] uppercase text-[#171714]/45 whitespace-nowrap"
          style={{ writingMode: 'vertical-rl' }}
        >
          BLEED: 3MM // EDITION TWO OF TWO
        </span>
      </div>

      {/* Viewport Corner Crop Marks (+) */}
      <div aria-hidden="true" className="pointer-events-none fixed top-2 left-2 z-40 text-[#171714]/35 font-mono text-xs hidden sm:block select-none">
        +
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed top-2 right-2 z-40 text-[#171714]/35 font-mono text-xs hidden sm:block select-none">
        +
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed bottom-2 left-2 z-40 text-[#171714]/35 font-mono text-xs hidden sm:block select-none">
        +
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed bottom-2 right-2 z-40 text-[#171714]/35 font-mono text-xs hidden sm:block select-none">
        +
      </div>
    </>
  );
};

export const ScotchTape: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`scotch-tape pointer-events-none h-6 w-20 ${className}`}
  />
);

export const RubberStamp: React.FC<{
  text?: string;
  subtext?: string;
  color?: string;
  className?: string;
}> = ({
  text = 'APPROVED BY EDITORIAL BOARD',
  subtext = 'SLAPPY ARCHIVE // NBO',
  color = '#8E3542',
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none inline-block border-2 px-2.5 py-1 font-mono uppercase select-none ${className}`}
    style={{
      borderColor: color,
      color,
      opacity: 0.78,
      mixBlendMode: 'multiply',
      boxShadow: `inset 0 0 0 1px ${color}`,
    }}
  >
    <div className="text-[9px] font-bold tracking-[0.16em] leading-tight">{text}</div>
    {subtext && (
      <div className="text-[7px] tracking-[0.2em] border-t pt-0.5 mt-0.5" style={{ borderColor: color }}>
        {subtext}
      </div>
    )}
  </div>
);

export const UpcBarcode: React.FC<{ code?: string; label?: string; className?: string }> = ({
  code = '0 72488 20260 8',
  label = 'ISSUE 01 // PRICELESS',
  className = '',
}) => {
  const widths = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 2, 1, 2, 1, 3, 1, 2];
  let x = 8;
  return (
    <div className={`inline-block bg-[#FAF7F2] border border-[#171714] p-2 select-none ${className}`}>
      <div className="text-[8px] font-mono font-bold tracking-[0.16em] text-[#171714] uppercase mb-1">
        {label}
      </div>
      <svg width="132" height="36" viewBox="0 0 132 36" className="block">
        {widths.map((w, idx) => {
          const curX = x;
          x += w + (idx % 2 === 0 ? 1.8 : 2.6);
          return idx % 2 === 0 ? (
            <rect key={idx} x={curX} y={0} width={w} height={30} fill="#171714" />
          ) : null;
        })}
        <text x="66" y="36" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#171714">
          {code}
        </text>
      </svg>
    </div>
  );
};

export const SignaturesSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex flex-wrap items-end gap-6 ${className}`}>
    <div>
      <svg width="118" height="38" viewBox="0 0 118 38" className="text-[#171714]">
        <path
          d="M6,28 C12,8 18,8 18,26 C18,16 26,12 28,24 C32,16 40,18 44,24 C50,12 58,8 56,28 C64,18 76,22 86,20 C96,18 106,19 114,17"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
      <div className="text-[9px] font-mono uppercase tracking-widest text-[#77766f] border-t border-[#171714]/40 pt-1">
        MR. SLAPPY · CO-EDITOR
      </div>
    </div>
    <div>
      <svg width="118" height="38" viewBox="0 0 118 38" className="text-[#8E3542]">
        <path
          d="M8,24 C16,6 24,10 20,28 C28,14 36,14 36,24 C42,10 52,18 56,24 C62,14 70,12 72,26 C80,16 92,22 108,14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
      <div className="text-[9px] font-mono uppercase tracking-widest text-[#8E3542] border-t border-[#8E3542]/40 pt-1">
        MRS. SLAPPY · EDITOR-IN-CHIEF
      </div>
    </div>
  </div>
);

export const CoffeeRingSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 120 120"
    className={`pointer-events-none select-none ${className}`}
  >
    <circle
      cx="60"
      cy="60"
      r="44"
      fill="none"
      stroke="rgba(116, 72, 42, 0.22)"
      strokeWidth="5"
      strokeDasharray="18 3 45 2 85 4"
    />
    <circle
      cx="61"
      cy="59"
      r="46"
      fill="none"
      stroke="rgba(116, 72, 42, 0.12)"
      strokeWidth="2"
    />
    <circle cx="96" cy="94" r="3" fill="rgba(116, 72, 42, 0.16)" />
    <circle cx="24" cy="28" r="1.8" fill="rgba(116, 72, 42, 0.14)" />
  </svg>
);

export const GreasePencilCircle: React.FC<{ label?: string; className?: string }> = ({
  label = 'PRINT THIS ONE',
  className = '',
}) => (
  <div className={`pointer-events-none select-none ${className}`}>
    <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
      <path
        d="M62,10 C95,8 114,32 112,62 C110,94 86,114 54,112 C22,110 6,86 8,54 C10,24 38,10 66,14"
        fill="none"
        stroke="#D94C36"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.88"
      />
    </svg>
    {label && (
      <span className="font-handwriting text-[#D94C36] text-base font-bold -rotate-6 inline-block bg-[#111110]/85 px-1.5 leading-none">
        {label}
      </span>
    )}
  </div>
);
