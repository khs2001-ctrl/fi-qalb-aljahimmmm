// ================================================================
// components/PostTransition.tsx
// Cinematic post-immersive sequence — triggered by narrative controller
// when scene 8 reaches 80% depth (via showTransition state in page.tsx).
//
// Sequence (all GSAP, no timer hacks):
//   0.0s  Component mounts → runs immediately
//   0.0s  Fade to full black (1.2s)
//   0.2s  onSilence() called → audio engine fades to 0
//   1.2s  Tagline appears: "ليس كل جحيمٍ يُشبه النار…"
//   2.4s  Brief pause (0.8s)
//   3.2s  Main title: "في قلب الجحيم"
//   5.2s  CTA button: "ابدأ القراءة"
// ================================================================

'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';

interface PostTransitionProps {
  /** Ref to last section — kept for API compatibility */
  triggerRef: React.RefObject<HTMLElement>;
  /** Called at start of fade-to-black to silence audio */
  onSilence: (duration?: number) => void;
}

export default function PostTransition({
  triggerRef: _triggerRef,
  onSilence,
}: PostTransitionProps) {
  const overlayRef  = useRef<HTMLDivElement>(null);
  const taglineRef  = useRef<HTMLParagraphElement>(null);
  const titleRef    = useRef<HTMLHeadingElement>(null);
  const authorRef   = useRef<HTMLParagraphElement>(null);
  const ctaRef      = useRef<HTMLDivElement>(null);
  const hasRun      = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    // Ensure overlay is visible (pointer events active)
    if (overlayRef.current) {
      overlayRef.current.style.pointerEvents = 'all';
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

    /* ── 1. Fade to full black ─────────────────────────── */
    tl.to(overlayRef.current, {
      opacity:  1,
      duration: 1.2,
      ease:     'power2.inOut',
      onStart:  () => onSilence(1.0),
    });

    /* ── 2. Silence gap ────────────────────────────────── */
    tl.to({}, { duration: 1.0 });

    /* ── 3. Tagline ────────────────────────────────────── */
    tl.fromTo(
      taglineRef.current,
      { opacity: 0, y: 14, letterSpacing: '0.06em' },
      { opacity: 1, y: 0,  letterSpacing: '0.18em', duration: 1.4 }
    );

    /* ── 4. Brief pause ────────────────────────────────── */
    tl.to({}, { duration: 0.7 });

    /* ── 5. Main title ─────────────────────────────────── */
    tl.fromTo(
      titleRef.current,
      { opacity: 0, y: 22, letterSpacing: '0.04em' },
      { opacity: 1, y: 0,  letterSpacing: '0.10em', duration: 1.8 }
    );

    /* ── 6. Author name ────────────────────────────────── */
    tl.fromTo(
      authorRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.8 },
      '-=0.5'
    );

    /* ── 7. CTA button ─────────────────────────────────── */
    tl.fromTo(
      ctaRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 1.0 },
      '+=0.6'
    );

  }, [onSilence]);

  return (
    /* Full-screen fixed container */
    <div
      style={{
        position:      'fixed',
        inset:         0,
        zIndex:        900,
        pointerEvents: 'none', // enabled after mount in useEffect
      }}
    >
      {/* Black overlay — animates from opacity 0 → 1 */}
      <div
        ref={overlayRef}
        style={{
          position:   'absolute',
          inset:      0,
          background: '#000000',
          opacity:    0,
          zIndex:     0,
        }}
      />

      {/* Centred content container */}
      <div
        role="main"
        style={{
          position:       'absolute',
          inset:          0,
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
          gap:            '1.6rem',
          zIndex:         1,
          textAlign:      'center',
          padding:        '2rem',
          direction:      'rtl',
          pointerEvents:  'all',
        }}
      >
        {/* Tagline */}
        <p
          ref={taglineRef}
          style={{
            fontFamily:    "'Amiri', serif",
            fontStyle:     'italic',
            fontSize:      'clamp(0.9rem, 2.2vw, 1.35rem)',
            color:         '#666',
            letterSpacing: '0.1em',
            opacity:       0,
          }}
        >
          ليس كل جحيمٍ يُشبه النار…
        </p>

        {/* Main title */}
        <h1
          ref={titleRef}
          style={{
            fontFamily:    "'Amiri', serif",
            fontSize:      'clamp(2.2rem, 7vw, 5.5rem)',
            color:         '#f2f2f2',
            fontWeight:    700,
            letterSpacing: '0.06em',
            lineHeight:    1.15,
            opacity:       0,
            textShadow:    '0 0 100px rgba(92,15,15,0.35)',
          }}
        >
          في قلب الجحيم
        </h1>

        {/* Author */}
        <p
          ref={authorRef}
          style={{
            fontFamily:    "'Noto Naskh Arabic', serif",
            fontSize:      '0.78rem',
            color:         '#333',
            letterSpacing: '0.18em',
            opacity:       0,
          }}
        >
          حنين سعد حايس
        </p>

        {/* Thin accent line */}
        <div
          style={{
            width:      '32px',
            height:     '1px',
            background: 'rgba(92,15,15,0.5)',
            margin:     '0.4rem 0',
          }}
          aria-hidden="true"
        />

        {/* CTA */}
        <div ref={ctaRef} style={{ opacity: 0 }}>
          <Link
            href="/book"
            style={{
              display:       'inline-block',
              padding:       '0.9rem 3rem',
              border:        '1px solid rgba(92,15,15,0.65)',
              color:         '#e8e8e8',
              fontFamily:    "'Noto Naskh Arabic', serif",
              fontSize:      '0.92rem',
              letterSpacing: '0.14em',
              background:    'transparent',
              transition:    'background 0.45s ease, border-color 0.45s ease, letter-spacing 0.45s ease',
              cursor:        'pointer',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.background     = 'rgba(92,15,15,0.22)';
              el.style.borderColor    = 'rgba(139,26,26,0.85)';
              el.style.letterSpacing  = '0.20em';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.background     = 'transparent';
              el.style.borderColor    = 'rgba(92,15,15,0.65)';
              el.style.letterSpacing  = '0.14em';
            }}
          >
            ابدأ القراءة
          </Link>
        </div>
      </div>
    </div>
  );
}
