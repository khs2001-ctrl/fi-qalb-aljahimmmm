// ================================================================
// components/immersive/ImmersiveSection.tsx
// One complete immersive narrative section.
//
// Fully data-driven: receives a Scene object from SCENES array.
// Connects to the narrative controller via reportScene callback.
// Handles:
//   - VideoLayer (lazy-loaded background)
//   - Dark overlay (darkens mid-section for text contrast)
//   - ImmersiveText (scroll-driven poetic reveal)
//   - Parallax on video
//   - ScrollTrigger enter/leave → narrative state reporting
// ================================================================

'use client';

import { forwardRef, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import VideoLayer from './VideoLayer';
import ImmersiveText from './ImmersiveText';
import type { Scene } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

interface ImmersiveSectionProps {
  /** Scene data from SCENES constant — fully data-driven */
  scene:        Scene;
  /** Whether the NEXT section's video should preload now */
  preloadNext?: boolean;
  /**
   * Callback to narrative controller.
   * Fires when this section enters, exits, or is scrolled through.
   * scene = 1-based id, depth = 0–1 scroll progress within section.
   */
  reportScene:  (scene: number, depth: number) => void;
}

const ImmersiveSection = forwardRef<HTMLElement, ImmersiveSectionProps>(
  function ImmersiveSection({ scene, preloadNext = false, reportScene }, ref) {
    const innerRef   = useRef<HTMLElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);

    // Merge forwarded ref with inner ref
    const setRef = (el: HTMLElement | null) => {
      innerRef.current = el!;
      if (typeof ref === 'function') ref(el);
      else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
    };

    useEffect(() => {
      const section = innerRef.current;
      if (!section) return;

      const ctx = gsap.context(() => {

        // ── Fire narrative report as section scrolls ──────────────
        ScrollTrigger.create({
          trigger:  section,
          start:    'top bottom',
          end:      'bottom top',
          onUpdate: (self) => reportScene(scene.id, self.progress),
        });

        // ── Snap active scene when entering / leaving ─────────────
        ScrollTrigger.create({
          trigger: section,
          start:   'top 55%',
          onEnter:     () => reportScene(scene.id, 0.01),
          onEnterBack: () => reportScene(scene.id, 0.99),
        });

        // ── Video parallax — drifts 10% up during scroll ──────────
        const video = section.querySelector('video');
        if (video) {
          gsap.fromTo(
            video,
            { y: '0%' },
            {
              y: '-10%',
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start:   'top bottom',
                end:     'bottom top',
                scrub:   true,
              },
            }
          );
        }

        // ── Overlay darkens as text reads for contrast ────────────
        if (overlayRef.current) {
          gsap.fromTo(
            overlayRef.current,
            { opacity: 0.35 },
            {
              opacity: 0.60,
              ease:    'none',
              scrollTrigger: {
                trigger: section,
                start:   'top center',
                end:     'bottom center',
                scrub:   true,
              },
            }
          );
        }

      }, section);

      return () => ctx.revert();
    }, [scene.id, reportScene]);

    return (
      <section
        ref={setRef}
        data-scene={scene.id}
        style={{
          position: 'relative',
          height:   '145vh',
          overflow: 'hidden',
          /* Micro-optimise: hint GPU compositor per section */
          contain: 'layout style',
        }}
      >
        {/* ── Atmospheric video background ─────────────────── */}
        <VideoLayer
          src={scene.videoSrc}
          opacity={0.52}
          preloadNext={preloadNext}
        />

        {/* ── Dark overlay — darkens dynamically mid-section ── */}
        <div
          ref={overlayRef}
          aria-hidden="true"
          style={{
            position:      'absolute',
            inset:         0,
            background:    'rgba(0,0,0,0.38)',
            zIndex:        2,
            pointerEvents: 'none',
          }}
        />

        {/* ── Section number — nearly invisible watermark ──── */}
        <span
          aria-hidden="true"
          style={{
            position:      'absolute',
            bottom:        '2.4rem',
            left:          '50%',
            transform:     'translateX(-50%)',
            zIndex:        5,
            fontFamily:    'monospace',
            fontSize:      '0.52rem',
            letterSpacing: '0.55em',
            color:         'rgba(255,255,255,0.07)',
            userSelect:    'none',
          }}
        >
          0{scene.id}
        </span>

        {/* ── Poetic text — scroll-driven reveal ───────────── */}
        <ImmersiveText
          line1={scene.line1}
          line2={scene.line2}
          sectionRef={innerRef}
          offset={scene.textOffset}
        />
      </section>
    );
  }
);

export default ImmersiveSection;
