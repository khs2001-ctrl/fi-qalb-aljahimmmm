// ================================================================
// app/book/BookClient.tsx — Client component
// Book details: cover + description. Scroll-driven fade-ins.
// ================================================================

'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Footer from '@/components/Footer';
import {
  BOOK_DESCRIPTION_PARAGRAPHS,
  PUBLISHER,
  RELEASE_EVENT,
} from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

export default function BookClient() {
  const coverRef = useRef<HTMLDivElement>(null);
  const infoRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(coverRef.current,
        { opacity: 0, y: 50, scale: 0.96 },
        { opacity: 1, y: 0,  scale: 1, duration: 1.4, ease: 'power3.out', delay: 0.2 }
      );
      gsap.fromTo(infoRef.current,
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0,  duration: 1.3, ease: 'power2.out', delay: 0.5 }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      <nav className="top-nav">
        <Link href="/" className="top-nav__brand">في قلب الجحيم</Link>
        <ul className="top-nav__links">
          <li><Link href="/book">الرواية</Link></li>
          <li><Link href="/author">الكاتبة</Link></li>
          <li><Link href="/sample">عيّنة</Link></li>
          <li><Link href="/buy">اشترِ</Link></li>
        </ul>
      </nav>

      <main
        className="inner-page"
        style={{ maxWidth: '1200px', margin: '0 auto', padding: '6rem 2rem 4rem', direction: 'rtl' }}
      >
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '4rem', alignItems: 'start',
        }}>
          {/* Cover */}
          <div ref={coverRef} style={{ opacity: 0 }}>
            <div style={{
              position: 'relative', maxWidth: '380px', margin: '0 auto',
              boxShadow: '0 30px 90px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.03)',
            }}>
              <Image
                src="/images/cover.jpg" alt="غلاف رواية في قلب الجحيم"
                width={760} height={1080} priority
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.28) 0%, transparent 50%)',
                pointerEvents: 'none',
              }} />
            </div>
          </div>

          {/* Info */}
          <div ref={infoRef} style={{
            opacity: 0, display: 'flex', flexDirection: 'column',
            gap: '2rem', paddingTop: '0.5rem',
          }}>
            <div>
              <p style={{
                fontFamily: "'Noto Naskh Arabic', serif", fontSize: '0.72rem',
                color: '#5c0f0f', letterSpacing: '0.28em', marginBottom: '0.8rem',
              }}>رواية تحقيق جنائي</p>
              <h1 style={{
                fontFamily: "'Amiri', serif",
                fontSize: 'clamp(1.9rem, 5vw, 3.4rem)',
                color: '#f2f2f2', lineHeight: 1.2, fontWeight: 700,
              }}>في قلب الجحيم</h1>
              <p style={{
                fontFamily: "'Noto Naskh Arabic', serif", fontSize: '0.95rem',
                color: '#666', marginTop: '0.5rem', letterSpacing: '0.04em',
              }}>حنين سعد حايس</p>
            </div>

            <div style={{ width: '44px', height: '1px', background: 'rgba(92,15,15,0.55)' }} />

            {/* Description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.3rem' }}>
              {BOOK_DESCRIPTION_PARAGRAPHS.map((para, i) => (
                <p key={i} style={{
                  fontFamily: "'Noto Naskh Arabic', serif",
                  fontSize: 'clamp(0.88rem, 1.5vw, 1.02rem)',
                  color: '#bdbdbd', lineHeight: 2.0,
                }}>{para}</p>
              ))}
            </div>

            {/* Meta */}
            <div style={{
              display: 'flex', flexDirection: 'column', gap: '0.5rem',
              borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem',
            }}>
              {[
                { label: 'الناشر',  value: PUBLISHER },
                { label: 'الإصدار', value: RELEASE_EVENT },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', gap: '1rem', alignItems: 'baseline' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.58rem', color: '#5c0f0f', letterSpacing: '0.15em', whiteSpace: 'nowrap' }}>{label}</span>
                  <span style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '0.8rem', color: '#555' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link href="/sample" style={outlineBtn} onMouseEnter={outlineBtnHover.in} onMouseLeave={outlineBtnHover.out}>
                اقرأ العيّنة
              </Link>
              <Link href="/buy" style={solidBtn} onMouseEnter={solidBtnHover.in} onMouseLeave={solidBtnHover.out}>
                اشترِ الآن
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

/* ── Button style objects ────────────────────────────────────── */
const base = {
  padding: '0.8rem 2rem',
  fontFamily: "'Noto Naskh Arabic', serif",
  fontSize: '0.88rem',
  letterSpacing: '0.08em',
  transition: 'all 0.35s ease',
  display: 'inline-block',
} as React.CSSProperties;

const outlineBtn: React.CSSProperties = {
  ...base,
  border: '1px solid rgba(255,255,255,0.1)',
  color: '#bdbdbd',
  background: 'transparent',
};
const solidBtn: React.CSSProperties = {
  ...base,
  background: 'rgba(92,15,15,0.8)',
  border: '1px solid rgba(92,15,15,0.6)',
  color: '#f2f2f2',
};

const outlineBtnHover = {
  in:  (e: React.MouseEvent) => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(255,255,255,0.28)'; el.style.color = '#f2f2f2'; },
  out: (e: React.MouseEvent) => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(255,255,255,0.1)';  el.style.color = '#bdbdbd'; },
};
const solidBtnHover = {
  in:  (e: React.MouseEvent) => { (e.currentTarget as HTMLElement).style.background = 'rgba(139,26,26,0.9)'; },
  out: (e: React.MouseEvent) => { (e.currentTarget as HTMLElement).style.background = 'rgba(92,15,15,0.8)'; },
};
