// ================================================================
// app/page.tsx — Home Page
// The immersive narrative scroll experience.
//
// Architecture:
//   - useScrollNarrative: master narrative controller
//   - useAudio: Web Audio ambient engine
//   - SCENES.map() → ImmersiveSection (fully data-driven)
//   - PostTransition: fires when scene 8 reaches 80% depth
//   - MuteButton: minimal circular toggle (bottom-left in RTL)
// ================================================================

'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Preloader from '@/components/Preloader';
import ImmersiveSection from '@/components/immersive/ImmersiveSection';
import PostTransition from '@/components/PostTransition';
import MuteButton from '@/components/MuteButton';
import { useAudio } from '@/hooks/useAudio';
import { useScrollNarrative } from '@/hooks/useScrollNarrative';
import { SCENES } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [showTransition, setShowTransition] = useState(false);

  /* ── Narrative controller ────────────────────────────────── */
  const [narrativeState, narrativeActions] = useScrollNarrative();

  /* ── Audio engine ────────────────────────────────────────── */
  const { initAudio, transitionTo, setScrollVolume, toggleMute, goSilent } = useAudio();

  /* ── Subscribe audio to narrative scene changes ──────────── */
  useEffect(() => {
    const unsubScene = narrativeActions.onSceneChange((_scene, ambience) => {
      transitionTo(ambience, 0.9);
    });

    const unsubEnd = narrativeActions.onEnd(() => {
      setShowTransition(true);
    });

    return () => {
      unsubScene();
      unsubEnd();
    };
  }, [narrativeActions, transitionTo]);

  /* ── Sync scroll depth → audio volume ───────────────────── */
  useEffect(() => {
    setScrollVolume(narrativeState.scrollDepth);
  }, [narrativeState.scrollDepth, setScrollVolume]);

  /* ── First interaction → resume AudioContext ─────────────── */
  const initOnce = useRef(false);
  const handleFirstInteraction = useCallback(() => {
    if (initOnce.current) return;
    initOnce.current = true;
    initAudio();
    transitionTo('distant-wind', 1.5);
  }, [initAudio, transitionTo]);

  useEffect(() => {
    const opts = { once: true, passive: true } as const;
    window.addEventListener('scroll',    handleFirstInteraction, opts);
    window.addEventListener('touchstart', handleFirstInteraction, opts);
    window.addEventListener('click',     handleFirstInteraction, opts);
    return () => {
      window.removeEventListener('scroll',    handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('click',     handleFirstInteraction);
    };
  }, [handleFirstInteraction]);

  /* ── Refresh ScrollTrigger after preloader removes overlay ── */
  useEffect(() => {
    if (preloaderDone) {
      // Give DOM one frame to settle before refreshing
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [preloaderDone]);

  /* ── Last section ref (passed to PostTransition) ────────── */
  const lastSectionRef = useRef<HTMLElement>(null);

  return (
    <>
      {/* ── Preloader ─────────────────────────────────────── */}
      {!preloaderDone && (
        <Preloader onComplete={() => setPreloaderDone(true)} />
      )}

      {/* ── Immersive canvas ──────────────────────────────── */}
      <main
        aria-label="تجربة قراءة تفاعلية — في قلب الجحيم"
        style={{ background: '#060606', position: 'relative' }}
      >
        {/* Opening — 100vh intro with scroll cue */}
        <div
          aria-hidden="true"
          style={{
            height:         '100vh',
            display:        'flex',
            flexDirection:  'column',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            '1.2rem',
            direction:      'rtl',
          }}
        >
          <p
            style={{
              fontFamily:    "'Amiri', serif",
              fontSize:      'clamp(0.72rem, 1.8vw, 0.92rem)',
              color:         'rgba(255,255,255,0.12)',
              letterSpacing: '0.42em',
            }}
          >
            حنين سعد حايس
          </p>

          {/* Animated scroll cue line */}
          <div
            style={{
              width:      '1px',
              height:     '70px',
              background: 'linear-gradient(to bottom, transparent 0%, rgba(92,15,15,0.6) 100%)',
              marginTop:  '1.5rem',
              animation:  'scrollCue 2.2s ease-in-out infinite',
            }}
          />

          <p
            style={{
              fontFamily:    'monospace',
              fontSize:      '0.5rem',
              color:         'rgba(255,255,255,0.04)',
              letterSpacing: '0.55em',
              direction:     'ltr',
            }}
          >
            scroll
          </p>
        </div>

        {/* ── 8 Narrative sections — DATA-DRIVEN RENDER ────── */}
        {SCENES.map((scene, idx) => {
          const isLast    = idx === SCENES.length - 1;
          const isSecondToLast = idx === SCENES.length - 2;

          return (
            <ImmersiveSection
              key={scene.id}
              scene={scene}
              preloadNext={isSecondToLast} // preload next section's video early
              reportScene={narrativeActions.reportScene}
              ref={isLast ? lastSectionRef : undefined}
            />
          );
        })}

        {/* Spacer — gives scene 8 room to reach 80% depth */}
        <div
          aria-hidden="true"
          style={{ height: '40vh', background: '#060606' }}
        />
      </main>

      {/* ── Post-immersive title reveal ───────────────────── */}
      {showTransition && (
        <PostTransition
          triggerRef={lastSectionRef}
          onSilence={goSilent}
        />
      )}

      {/* ── Global mute button ────────────────────────────── */}
      {preloaderDone && <MuteButton onToggle={toggleMute} />}

      {/* ── Keyframe animations ───────────────────────────── */}
      <style>{`
        @keyframes scrollCue {
          0%, 100% { opacity: 0.25; transform: scaleY(0.9); }
          50%       { opacity: 0.65; transform: scaleY(1.1); }
        }
      `}</style>
    </>
  );
}
