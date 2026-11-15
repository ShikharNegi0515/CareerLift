'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

interface TestimonialCardData {
  id: number;
  author: string;
  avatar: string;
  date: string;
  group?: string;
  text: string;
  recommendText?: string;
}

const TESTIMONIALS: TestimonialCardData[] = [
  {
    id: 1,
    author: 'Meagan Wong',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces&q=80',
    date: '8m',
    group: 'US Tech Hiring Network: Direct Loops & Salary Transparency',
    text: 'Just wanted to say how amazing CareerLift is! I applied directly to a Staff SRE role at Datadog on Monday, had my system design loop Friday, and signed an offer in 9 days. Zero third-party recruiter spam, and the base salary matched the posting dollar-for-dollar.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 2,
    author: 'Donna Peterson',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'December 15 at 9:50 PM',
    text: 'CareerLift is phenomenal! Applied for 2 Senior React roles and got interviewed by hiring leads within 48 hours. The Kanban status tracker kept me updated the whole time.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 3,
    author: 'Melinda Hyatt',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=faces&q=80',
    date: '2h',
    text: 'With everything I had going on, finding a high-growth remote engineering job felt impossible. CareerLift cut through the noise—transparent equity, clear tech stack expectations, and zero ghosting. Signed with an AI Series B in Austin!',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 4,
    author: 'Cheryl Garland',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'June 23',
    text: 'The verified skills scorecard helped me skip the initial phone screens entirely. Went straight to hiring manager rounds. Landed my dream Principal Architect role!',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 5,
    author: 'Tanya Gonzalez',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'June 26',
    text: 'Seriously the best US job marketplace for engineers. Completely upfront salary bands so you never waste 4 rounds on below-market compensation.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 6,
    author: 'Bill Young',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'June 28',
    text: 'I just finished my offer loop through CareerLift with flying colors! Direct access to engineering directors made all the difference. 100% worth it.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 7,
    author: 'Carly Lewis',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'July 6',
    text: 'The ATS direct match and transparent pay filters made job hunting actually enjoyable. Received 3 offers in two weeks!',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 8,
    author: 'Renee Bellotte',
    avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'July 20',
    text: 'Prepares you so well for US tech hiring. Verified company badges and direct communication with founders removed all the guesswork.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 9,
    author: 'Kevin Iggens',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'July 27',
    text: 'Great platform that connects verified talent directly with venture-backed engineering teams. Closed an offer with $195k base + equity in 12 days!',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 10,
    author: 'Sonya Dorsey',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'August 3',
    text: 'No recruiter middlemen ghosting after 3 interviews. Direct Slack & email updates with engineering VPs. Unmatched hiring experience.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 11,
    author: 'Alicia Pezzini',
    avatar: 'https://images.unsplash.com/photo-1573497019236-17f8177b81e8?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'August 14',
    text: 'CareerLift’s 1-click apply and automated resume parsing saved me hours. Connected with 4 hiring managers within 72 hours.',
    recommendText: 'recommends CareerLift.',
  },
  {
    id: 12,
    author: 'Lynn Bogan',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces&q=80',
    date: 'August 22',
    text: 'Honest pay transparency, verified teams, and fast decision cycles. Recommended to every developer in my engineering network!',
    recommendText: 'recommends CareerLift.',
  },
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
          padding: 1.25rem 1.15rem;
          background: #ffffff;
          border-radius: 1.25rem;
          border: 1px solid rgba(73, 60, 43, 0.14);
          box-shadow: 0 4px 20px rgba(73, 60, 43, 0.05);
          width: 100%;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          color: #050505;
        }

        .fb-header {
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          margin-bottom: 0.65rem;
        }

        .fb-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.12);
        }

        .fb-meta {
          flex: 1;
          min-width: 0;
        }

        .fb-group {
          font-size: 0.72rem;
          font-weight: 700;
          color: #050505;
          line-height: 1.2;
          margin-bottom: 0.15rem;
          white-space: normal;
        }

        .fb-author-row {
          font-size: 0.74rem;
          line-height: 1.25;
          color: #65676b;
        }

        .fb-author-name {
          font-weight: 600;
          color: #050505;
        }

        .fb-recommend {
          color: #65676b;
          font-weight: 400;
        }

        .fb-time-row {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.68rem;
          color: #65676b;
          margin-top: 0.1rem;
        }

        .fb-text {
          font-size: 0.77rem;
          line-height: 1.38;
          color: #050505;
          margin: 0;
          font-weight: 400;
          word-break: break-word;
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
                    <div className="fb-header">
                      <img src={t.avatar} alt={t.author} className="fb-avatar" loading="lazy" />
                      <div className="fb-meta">
                        {t.group && <div className="fb-group">{t.group}</div>}
                        <div className="fb-author-row">
                          <span className="fb-author-name">{t.author}</span>{' '}
                          {t.recommendText && (
                            <span className="fb-recommend">
                              <span style={{ color: '#e41e3f', marginRight: '3px' }}>♥</span>
                              {t.recommendText}
                            </span>
                          )}
                        </div>
                        <div className="fb-time-row">
                          <span>{t.date}</span>
                          <span>·</span>
                          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 14.5a6.5 6.5 0 110-13 6.5 6.5 0 010 13zM8 3a5 5 0 00-5 5c0 1.25.46 2.39 1.22 3.28l.78-.78A3.9 3.9 0 014 8a4 4 0 118 0c0 1.05-.41 2.01-1.08 2.72l.78.78A5 5 0 008 3z"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                    <p className="fb-text">{t.text}</p>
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
