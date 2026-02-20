// ================================================================
// app/sample/SampleClient.tsx — Client component
// ================================================================

'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import Footer from '@/components/Footer';

export default function SampleClient() {
  const readerRef = useRef<HTMLDivElement>(null);
  const ctaRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(readerRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1.0, ease: 'power2.out', delay: 0.3 }
      );
      gsap.fromTo(ctaRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.9, ease: 'none', delay: 1.1 }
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

      <main className="inner-page" style={{
        maxWidth: '900px', margin: '0 auto',
        padding: '7rem 1.5rem 4rem', direction: 'rtl',
      }}>
        {/* Header */}
        <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <p style={{
            fontFamily: 'monospace', fontSize: '0.56rem', color: '#5c0f0f',
            letterSpacing: '0.38em', marginBottom: '1rem',
          }}>قراءة مجانية</p>
          <h1 style={{
            fontFamily: "'Amiri', serif",
            fontSize: 'clamp(1.5rem, 3.5vw, 2.3rem)',
            color: '#f2f2f2', fontWeight: 400,
          }}>عيّنة من الرواية</h1>
          <p style={{
            fontFamily: "'Noto Naskh Arabic', serif",
            fontSize: '0.78rem', color: '#444', marginTop: '0.5rem',
          }}>الفصل الأول — في قلب الجحيم</p>
        </div>

        {/* PDF Reader */}
        <div ref={readerRef} style={{
          opacity: 0, position: 'relative', width: '100%',
          background: '#0e0e0e', border: '1px solid rgba(255,255,255,0.04)',
          overflow: 'hidden',
        }}>
          {/* Chrome bar */}
          <div style={{
            padding: '0.55rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.04)',
            display: 'flex', alignItems: 'center', gap: '0.45rem',
          }}>
            {['rgba(92,15,15,0.6)', 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.07)'].map((c, i) => (
              <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: c }} />
            ))}
            <span style={{
              marginRight: 'auto', fontFamily: 'monospace',
              fontSize: '0.52rem', color: 'rgba(255,255,255,0.12)', letterSpacing: '0.1em',
            }}>في قلب الجحيم — الفصل الأول</span>
          </div>

          {/* Embedded PDF */}
          <div style={{ width: '100%', height: 'min(82vh, 920px)' }}>
            <iframe
              src="/sample.pdf#toolbar=0&navpanes=0&view=FitH"
              width="100%"
              height="100%"
              title="عيّنة من رواية في قلب الجحيم — الفصل الأول"
              loading="lazy"
              style={{ border: 'none', display: 'block', background: '#111' }}
            />
          </div>

          {/* Bottom fade */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            height: '90px',
            background: 'linear-gradient(to bottom, transparent, #0e0e0e)',
            pointerEvents: 'none', zIndex: 2,
          }} />
        </div>

        {/* CTA */}
        <div ref={ctaRef} style={{
          opacity: 0, marginTop: '4rem', textAlign: 'center',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem',
        }}>
          <p style={{
            fontFamily: "'Amiri', serif", fontStyle: 'italic',
            fontSize: 'clamp(0.95rem, 2vw, 1.25rem)', color: '#484848',
          }}>أعجبتك البداية؟</p>

          <Link
            href="/buy"
            style={{
              display: 'inline-block', padding: '1rem 3.5rem',
              background: 'rgba(92,15,15,0.82)',
              border: '1px solid rgba(92,15,15,0.55)',
              color: '#f2f2f2',
              fontFamily: "'Noto Naskh Arabic', serif",
              fontSize: '0.98rem', letterSpacing: '0.12em',
              transition: 'background 0.35s, letter-spacing 0.35s',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.background     = 'rgba(139,26,26,0.95)';
              el.style.letterSpacing  = '0.18em';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.background     = 'rgba(92,15,15,0.82)';
              el.style.letterSpacing  = '0.12em';
            }}
          >
            احصل على نسختك الآن
          </Link>

          <Link href="/book" style={{
            fontFamily: "'Noto Naskh Arabic', serif",
            fontSize: '0.75rem', color: 'rgba(255,255,255,0.18)',
            letterSpacing: '0.08em', transition: 'color 0.3s',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.45)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.18)'; }}
          >
            ← العودة إلى صفحة الرواية
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
