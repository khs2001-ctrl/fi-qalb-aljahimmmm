// ================================================================
// components/immersive/VideoLayer.tsx
// GPU-accelerated, lazy-loaded video background.
//
// Performance strategy:
//   - src is NOT set until section enters viewport (IO rootMargin 300px)
//   - Only the NEXT section is preloaded (preload="none" initially)
//   - will-change: transform forces GPU compositing layer
//   - transform: scale(1.06) prevents edge flicker during parallax
//   - Graceful fallback gradient if video fails or is blocked
//   - No layout shift: absolute positioning, parent clips overflow
// ================================================================

'use client';

import { useEffect, useRef, useState } from 'react';

interface VideoLayerProps {
  /** Path relative to /public e.g. "/videos/1.mp4" */
  src:       string;
  /** Base opacity once loaded. Range 0–1. Default 0.52 */
  opacity?:  number;
  /** If true the section is the "next" one — trigger early preload */
  preloadNext?: boolean;
}

export default function VideoLayer({
  src,
  opacity = 0.52,
  preloadNext = false,
}: VideoLayerProps) {
  const videoRef    = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const srcSet = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const video     = videoRef.current;
    if (!container || !video) return;

    // ── IntersectionObserver: set src & play when near viewport ──
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Set video src on first approach
          if (entry.isIntersecting && !srcSet.current) {
            srcSet.current = true;
            video.src = src;
            video.load();
          }

          // Play / pause based on visibility
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Autoplay blocked — fine, background degrades to poster/gradient
            });
          } else {
            video.pause();
          }
        });
      },
      {
        // Start loading 300px before section enters viewport
        rootMargin: '300px 0px',
        threshold:  0,
      }
    );

    io.observe(container);

    // ── If this is the "next" section, preload immediately ───────
    if (preloadNext && !srcSet.current) {
      srcSet.current = true;
      video.src = src;
      video.load();
    }

    return () => io.disconnect();
  }, [src, preloadNext]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset:    0,
        overflow: 'hidden',
        zIndex:   0,
      }}
    >
      {/* Atmospheric fallback gradient — always rendered beneath video */}
      <div
        style={{
          position: 'absolute',
          inset:    0,
          background: 'radial-gradient(ellipse at 35% 55%, #180808 0%, #0b0b0b 70%)',
          zIndex:   0,
        }}
        aria-hidden="true"
      />

      {/* Video element — GPU compositing layer */}
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"          // IO sets src when needed
        aria-hidden="true"
        onCanPlay={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        style={{
          position:   'absolute',
          inset:      0,
          width:      '100%',
          height:     '100%',
          objectFit:  'cover',
          // Fade in only when video has data — no white flash
          opacity:    isLoaded && !hasError ? opacity : 0,
          transition: 'opacity 1.8s ease',
          // Force GPU layer — prevents repaint during parallax transforms
          willChange: 'transform, opacity',
          // Slight scale prevents black edge during parallax shift
          transform:  'scale(1.06) translateZ(0)',
          zIndex:     1,
        }}
      />
    </div>
  );
}
