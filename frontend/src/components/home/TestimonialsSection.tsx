'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const TESTIMONIALS = [
  { id: 1, img: 'https://akadian.com/wp-content/uploads/2024/12/26-719x800.jpg', alt: 'Meagan Wong' },
  { id: 2, img: 'https://akadian.com/wp-content/uploads/2024/12/75.png', alt: 'Donna Peterson' },
  { id: 3, img: 'https://akadian.com/wp-content/uploads/2024/12/74.png', alt: 'Melinda Hyatt' },
  { id: 4, img: 'https://akadian.com/wp-content/uploads/2024/12/70.png', alt: 'Cheryl Garland' },
  { id: 5, img: 'https://akadian.com/wp-content/uploads/2024/12/69.png', alt: 'Tanya Gonzalez' },
  { id: 6, img: 'https://akadian.com/wp-content/uploads/2024/12/68.png', alt: 'Bill Young' },
  { id: 7, img: 'https://akadian.com/wp-content/uploads/2024/12/66.png', alt: 'Carly Lewis' },
  { id: 8, img: 'https://akadian.com/wp-content/uploads/2024/12/65.png', alt: 'Renee Terrien Bellotte' },
  { id: 9, img: 'https://akadian.com/wp-content/uploads/2024/12/64.png', alt: 'Kevin Iggens' },
  { id: 10, img: 'https://akadian.com/wp-content/uploads/2024/12/62.png', alt: 'Sonya Dorsey' },
  { id: 11, img: 'https://akadian.com/wp-content/uploads/2024/12/61.png', alt: 'Alicia Vallejos Pezzini' },
  { id: 12, img: 'https://akadian.com/wp-content/uploads/2024/12/59.png', alt: 'Lynn Neely Bogan' },
];

export const TestimonialsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [titleOpacity, setTitleOpacity] = useState(1);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const section = sectionRef.current;
        if (!section) return;
        const rect = section.getBoundingClientRect();
        // rect.top goes from positive (before section) → 0 (section top at viewport top)
        // → negative (scrolled past). scrolledIn = how many px we've scrolled into the section.
        const scrolledIn = -rect.top;
        if (scrolledIn <= 0) {
          // Section not yet reached — heading fully visible
          setTitleOpacity(1);
        } else {
          // Fade aggressively: complete transparency by ~300px of scroll
          // so that by the time the first card row crosses the heading, it's already a ghost
          const progress = Math.min(1, scrolledIn / 300);
          setTitleOpacity(Math.max(0.08, 1 - progress * 0.92));
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <style>{`
        /* ═══════════════════════════════════════════════════
           Akadian-style Sticky-Heading Testimonials Section
           ═══════════════════════════════════════════════════ */

        /* 1. The outer section — overflow:clip keeps the
              sticky heading from escaping into neighbour sections */
        .tl-section {
          position: relative;
          background: #ffffff;
          overflow: clip;
        }

        /* 2. Full-width inner wrapper (no max-width so the
              sticky heading can span the full viewport) */
        .tl-inner {
          position: relative;
        }

        /* ─── HEADING LAYER ───────────────────────────────
           This element fills the whole section height so
           the sticky child is bound inside the section.
        ─────────────────────────────────────────────────── */
        .tl-heading-layer {
          /* absolute: fills the section from top to bottom */
          position: absolute;
          inset: 0;
          pointer-events: none;
          /* render BEHIND cards */
          z-index: 0;
        }

        /* The sticky box — once the section top reaches
           (50vh - 150px) from the viewport top, this sticks */
        .tl-heading-sticky {
          position: sticky;
          /*
            top: calc(50vh - 150px) means: when this element's
            top edge would go above (50vh - 150px) from the
            viewport top, it sticks.
            150px ≈ half the two-line heading height at 6rem.
            So the heading's CENTER sits at ~50vh of the viewport.
          */
          top: calc(50vh - 150px);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          text-align: center;
          /* Push the box down from the top of the section so the
             heading initially appears at the top of the section,
             not above it. This padding creates whitespace so the
             heading naturally starts visible at the top of the
             section before it snaps to sticky. */
          padding: 80px 6vw 0;
        }

        .tl-heading-sticky h2 {
          margin: 0;
          font-size: clamp(2.2rem, 5.5vw, 6rem);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            "Helvetica Neue", Arial, sans-serif;
          font-weight: 600;
          line-height: 1.1;
          letter-spacing: -2.5px;
          color: #2b3553;
          max-width: 1050px;
          text-transform: none;
          will-change: opacity;
        }

        @media (max-width: 1024px) {
          .tl-heading-sticky h2 {
            font-size: clamp(2rem, 5vw, 4rem);
            letter-spacing: -1.5px;
            max-width: 700px;
          }
        }
        @media (max-width: 768px) {
          .tl-heading-sticky {
            top: calc(50vh - 100px);
            padding-top: 50px;
          }
          .tl-heading-sticky h2 {
            font-size: 2.4rem;
            letter-spacing: -1px;
          }
        }
        @media (max-width: 480px) {
          .tl-heading-sticky {
            top: calc(50vh - 60px);
            padding-top: 40px;
          }
          .tl-heading-sticky h2 {
            font-size: 1.8rem;
            letter-spacing: -0.5px;
          }
        }

        /* ─── CARDS LAYER ─────────────────────────────────
           z-index: 1 so cards appear ABOVE the heading.
           padding-top creates the gap so cards start below
           the heading, letting the heading show initially.
        ─────────────────────────────────────────────────── */
        .tl-cards-layer {
          position: relative;
          z-index: 1;
          padding: 350px 5vw 0;
          max-width: 1500px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .tl-cards-layer { padding-top: 240px; }
        }
        @media (max-width: 480px) {
          .tl-cards-layer { padding-top: 180px; }
        }

        /* ─── GRID ────────────────────────────────────────── */
        .tl-grid {
          display: grid;
          grid-template-columns: repeat(9, 1fr);
          gap: 40px 10px;
        }
        @media (max-width: 1024px) {
          .tl-grid { grid-template-columns: repeat(6, 1fr); gap: 24px 8px; }
        }
        @media (max-width: 768px) {
          .tl-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; }
        }
        @media (max-width: 480px) {
          .tl-grid { grid-template-columns: 1fr; gap: 1.5rem; }
        }

        /* ─── CARDS ─────────────────────────────────────── */
        .tl-card {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        @media (min-width: 769px) {
          .tl-card { grid-column: span 3; grid-row: span 3; padding: 0.75rem; }
        }
        @media (min-width: 481px) and (max-width: 768px) {
          .tl-card { grid-column: span 2; grid-row: span 3; padding: 0.5rem; }
        }

        /* Speech-bubble wrapper */
        .tl-bubble {
          position: relative;
          padding: 1.25rem 1rem;
          background: #ffffff;
          border-radius: 1.25rem;
          border: 1px solid rgba(73, 60, 43, 0.14);
          box-shadow: 0 4px 20px rgba(73, 60, 43, 0.05);
          width: 100%;
        }

        .tl-bubble img {
          display: block;
          width: 100%;
          height: auto;
          border-radius: 0.5rem;
        }

        /* Bubble carats — odd: top-left, even: bottom-right */
        .tl-bubble::after {
          content: url("https://akadian.com/wp-content/themes/Akadian-Wordpress-Theme/assets/images/svgs/testimonial-carat.svg");
          position: absolute;
          left: 2rem;
          bottom: calc(100% - 6px);
        }
        .tl-card:nth-child(even) .tl-bubble::after {
          left: auto;
          right: 2rem;
          bottom: auto;
          top: calc(100% + 18px);
          transform: rotate(180deg);
        }

        /* ─── DESKTOP STAGGER OFFSETS ──────────────────── */
        @media (min-width: 1025px) {
          .tl-card:nth-child(1) { grid-row: span 4; }
          .tl-card:nth-child(2) { padding-left: 3rem; padding-right: 1rem; }
          .tl-card:nth-child(3) { grid-row: span 5; }
          .tl-card:nth-child(5) .tl-bubble { margin-left: -4vw; }
          .tl-card:nth-child(5) .tl-bubble::before {
            content: url("https://akadian.com/wp-content/themes/Akadian-Wordpress-Theme/assets/images/svgs/testimonial-recommend.svg");
            position: absolute;
            top: -6rem; left: -4rem;
            transform: rotate(-7deg);
            z-index: 2;
          }
          .tl-card:nth-child(6) {
            grid-row: span 2;
            padding-left: 5rem;
            padding-right: 1rem;
          }
          .tl-card:nth-child(6) .tl-bubble {
            margin-right: -4vw;
            margin-top: -2rem;
          }
          .tl-card:nth-child(6) .tl-bubble::before {
            content: url("https://akadian.com/wp-content/themes/Akadian-Wordpress-Theme/assets/images/svgs/testimonial-thumbs-up.svg");
            position: absolute;
            top: -9rem; right: 2rem;
            transform: rotate(9deg);
            z-index: 2;
          }
          .tl-card:nth-child(7) { padding: 3rem 1rem 3rem 4rem; }
          .tl-card:nth-child(8) { padding-right: 0; padding-left: 4rem; }
          .tl-card:nth-child(9) { padding-left: 1rem; }
        }

        /* ─── TAGLINE + CTA ──────────────────────────── */
        .tl-footer {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 3rem;
          position: relative;
          z-index: 1;
          padding: 80px 5vw 100px;
          max-width: 1500px;
          margin: 0 auto;
        }
        @media (max-width: 768px) {
          .tl-footer { gap: 1.5rem; padding: 50px 5vw 70px; }
        }

        .tl-footer h3 {
          margin: 0;
          font-size: 2rem;
          font-weight: 500;
          color: #282d4d;
          letter-spacing: -1px;
          font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .tl-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          border-radius: 9999px;
          background: #ffffff;
          border: 1px solid rgba(73, 60, 43, 0.18);
          font-weight: 500;
          font-size: 1rem;
          color: #282d4d;
          box-shadow: 0 4px 14px rgba(73, 60, 43, 0.06);
          text-decoration: none;
          transition: all 0.2s ease;
          font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .tl-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(73, 60, 43, 0.12);
        }
      `}</style>

      <section ref={sectionRef} className="tl-section">
        <div className="tl-inner">

          {/* ── STICKY HEADING (behind cards) ── */}
          <div className="tl-heading-layer">
            <div className="tl-heading-sticky">
              <h2 style={{ opacity: titleOpacity }}>
                Kind Words From Our Successful Students
              </h2>
            </div>
          </div>

          {/* ── TESTIMONIAL CARDS (scroll over the heading) ── */}
          <div className="tl-cards-layer">
            <div className="tl-grid">
              {TESTIMONIALS.map((t) => (
                <article key={t.id} className="tl-card">
                  <div className="tl-bubble">
                    <img src={t.img} alt={t.alt} loading="lazy" />
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* ── BOTTOM TAGLINE & CTA ── */}
          <div className="tl-footer">
            <h3>And that&apos;s just a preview</h3>
            <Link href="/jobs" className="tl-cta">
              <span>Read Even More</span>
              <svg width="16" height="17" viewBox="0 0 16 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M11.0387 11.3505L11.9025 12.2144L16 8.11688L11.9025 4.01941L11.0387 4.88326L13.6614 7.50596H0V8.72781H13.6614L11.0387 11.3505Z"
                  fill="#F57A47"
                />
              </svg>
            </Link>
          </div>

        </div>
      </section>
    </>
  );
};

export default TestimonialsSection;
