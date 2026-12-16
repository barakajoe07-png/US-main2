import React, { useEffect, useRef, useState } from 'react';

export interface WebGLHalftoneImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  immediate?: boolean;
}

/**
 * Halftone-to-Full-Color Darkroom Reveal Image.
 * Initially renders as stark newsprint B&W halftone dots and smoothly develops
 * into rich warm analog color as it scrolls into the viewport. Hover reveals
 * a subtle CMYK halftone registration dot texture.
 */
export const WebGLHalftoneImage: React.FC<WebGLHalftoneImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  aspectClassName = '',
  immediate = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [developProgress, setDevelopProgress] = useState(immediate ? 1 : 0);

  useEffect(() => {
    if (immediate) {
      setDevelopProgress(1);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDevelopProgress(1);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const ratio = Math.min(1, Math.max(0.25, entry.intersectionRatio * 1.8));
            setDevelopProgress((prev) => Math.max(prev, ratio > 0.45 ? 1 : ratio));
          }
        }
      },
      { threshold: [0.05, 0.25, 0.5, 0.75] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  const isDeveloped = developProgress >= 0.85;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden group/halftone bg-[#171714] ${aspectClassName} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover transition-all duration-1000 ease-out ${imgClassName}`}
        style={{
          filter: isDeveloped
            ? 'grayscale(0%) contrast(1.03) saturate(1.04)'
            : 'grayscale(100%) contrast(1.45) brightness(0.95)',
        }}
      />

      {/* Darkroom B&W halftone screen fades out as photo develops into color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 halftone-dots transition-opacity duration-1000"
        style={{
          opacity: isDeveloped ? 0 : 0.75,
          mixBlendMode: 'multiply',
        }}
      />

      {/* Subtle CMYK halftone screen on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 cmyk-halftone-hover opacity-0 group-hover/halftone:opacity-55 transition-opacity duration-300"
        style={{ mixBlendMode: 'multiply' }}
      />
    </div>
  );
};
