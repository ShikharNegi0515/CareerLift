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
  const firstCardRef = useRef<HTMLElement>(null);
  const headingBoxRef = useRef<HTMLDivElement>(null);
  const [titleOpacity, setTitleOpacity] = useState(1);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const firstCard = firstCardRef.current;
        const headingBox = headingBoxRef.current;

        if (!firstCard || !headingBox) return;

        const cardRect = firstCard.getBoundingClientRect();
        const headingRect = headingBox.getBoundingClientRect();

        // Exact distance between the top of the first card and the center/top of the heading
        // When card is below the heading: cardRect.top > headingRect.bottom
        // As the card moves up and passes through the heading:
        const startFade = headingRect.bottom + 120; // starts fading slightly before meeting
        const endFade = headingRect.top + 50;       // fully transparent by the time it reaches the top of the heading

        if (cardRect.top >= startFade) {
          setTitleOpacity(1);
        } else if (cardRect.top <= endFade) {
          // Reached or passed the first comment: FULL TRANSPARENCY (watermark ~0.05)
          setTitleOpacity(0.05);
        } else {
          const progress = (startFade - cardRect.top) / (startFade - endFade);
          const opacity = 1 - progress * 0.95;
          setTitleOpacity(Math.max(0.05, opacity));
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

        /* Ambient soft top glow on testimonials for smooth boundary blending */
        .tl-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 80%;
          height: 120px;
          background: radial-gradient(ellipse at 50% 0%, rgba(0, 167, 181, 0.05), transparent 70%);
          pointer-events: none;
          z-index: 0;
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
          top: calc(50vh - 150px);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          text-align: center;
          padding: 80px 2vw 0;
          width: 100%;
        }

        .tl-heading-sticky h2 {
          margin: 0;
          font-size: clamp(2.2rem, 4.4vw, 5.2rem);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            "Helvetica Neue", Arial, sans-serif;
          font-weight: 600;
          line-height: 1.15;
          letter-spacing: -2px;
          color: #2b3553;
          max-width: 1550px;
          width: 100%;
          text-transform: none;
          will-change: opacity;
        }

        .tl-heading-sticky h2 .first-line {
          white-space: nowrap;
          display: inline-block;
        }

        @media (max-width: 1024px) {
          .tl-heading-sticky h2 {
            font-size: clamp(1.8rem, 4.2vw, 3.6rem);
            letter-spacing: -1.2px;
            max-width: 95%;
          }
          .tl-heading-sticky h2 .first-line {
            white-space: normal;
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
          padding: 350px 5vw 120px;
          max-width: 1500px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .tl-cards-layer { padding: 220px 5vw 60px; }
        }
        @media (max-width: 480px) {
          .tl-cards-layer {
            padding: 160px 4vw 50px;
            /* Smooth viewport fade so cards don't abruptly hit the top/bottom boundary on mobile */
            mask-image: linear-gradient(to bottom, transparent, black 8%, black 92%, transparent);
            -webkit-mask-image: linear-gradient(to bottom, transparent, black 8%, black 92%, transparent);
          }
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
      `}</style>

      <section ref={sectionRef} className="tl-section">
        <div className="tl-inner">

          {/* ── STICKY HEADING (behind cards) ── */}
          <div className="tl-heading-layer">
            <div ref={headingBoxRef} className="tl-heading-sticky">
              <h2 style={{ opacity: titleOpacity }}>
                <span className="first-line">Kind Words From Our Placed</span>
                <br />
                <span>Candidates</span>
              </h2>
            </div>
          </div>

          {/* ── TESTIMONIAL CARDS (scroll over the heading) ── */}
          <div className="tl-cards-layer">
            <div className="tl-grid">
              {TESTIMONIALS.map((t, idx) => (
                <article
                  key={t.id}
                  ref={idx === 0 ? firstCardRef : undefined}
                  className="tl-card"
                >
                  <div className="tl-bubble">
                    <img src={t.img} alt={t.alt} loading="lazy" />
                  </div>
                </article>
              ))}
            </div>
          </div>

        </div>
      </section>
    </>
  );
};

export default TestimonialsSection;
