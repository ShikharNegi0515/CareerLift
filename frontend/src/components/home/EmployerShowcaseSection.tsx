'use client';

import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─── SVG Illustrations (Large Scale Full-Bleed Artwork) ─────────────────────────

// Card 1: Stylized Earth Globe Silhouette (matches bettr.academy globe background)
const GlobeArtwork: React.FC = () => (
  <svg
    viewBox="0 0 500 500"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full object-contain pointer-events-none select-none"
  >
    <circle cx="270" cy="230" r="190" fill="#2c1c0f" fillOpacity="0.08" />
    <path
      d="M200 120 C 230 110, 270 130, 290 160 C 310 190, 340 180, 370 210 C 390 230, 410 260, 390 310 C 370 350, 320 380, 280 390 C 240 400, 200 370, 180 340 C 160 300, 150 260, 160 220 C 170 170, 180 130, 200 120 Z"
      fill="#2c1c0f"
      fillOpacity="0.12"
    />
    <path
      d="M240 200 C 260 190, 280 200, 270 230 C 250 260, 230 250, 220 230 Z"
      fill="#2c1c0f"
      fillOpacity="0.18"
    />
    <path
      d="M310 260 C 330 250, 350 270, 340 300 C 320 320, 300 310, 290 280 Z"
      fill="#2c1c0f"
      fillOpacity="0.16"
    />
    <ellipse cx="270" cy="230" rx="100" ry="190" stroke="#2c1c0f" strokeOpacity="0.07" strokeWidth="2" fill="none" />
    <ellipse cx="270" cy="230" rx="190" ry="80" stroke="#2c1c0f" strokeOpacity="0.07" strokeWidth="2" fill="none" />
  </svg>
);

// Card 1: Verified Campus / Gold Standard Badge (Bottom-Right Anchor)
const PremierBadge: React.FC = () => (
  <div className="relative flex flex-col items-center justify-center p-3 rounded-2xl bg-[#2c1c0f] text-[#fcbf27] shadow-xl border-2 border-[#fcbf27]/30 min-w-[130px] sm:min-w-[150px]">
    <div className="w-8 h-8 sm:w-10 sm:h-10 mb-1 flex items-center justify-center">
      <svg viewBox="0 0 40 40" fill="none" className="w-full h-full text-[#fcbf27]">
        <path
          d="M20 3 L35 12 L35 28 L20 37 L5 28 L5 12 Z"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="rgba(252, 191, 39, 0.15)"
        />
        <path
          d="M13 20 L18 25 L27 15"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
    <span className="text-[10px] sm:text-xs font-black tracking-[0.16em] uppercase text-center text-white">
      PREMIER
    </span>
    <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-[#fcbf27]/90 text-center">
      TALENT CAMPUS
    </span>
  </div>
);

// Card 2: Expressive Character Line Art (Stylized Mascot like bettr wolf)
const CharacterArtwork: React.FC = () => (
  <svg
    viewBox="0 0 500 500"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full object-contain pointer-events-none select-none"
  >
    <path
      d="M260 480 C 230 420, 210 380, 210 320 C 210 260, 240 230, 290 220 C 330 210, 360 230, 380 270 C 400 310, 400 390, 360 480 Z"
      fill="#2c1c0f"
      fillOpacity="0.06"
      stroke="#2c1c0f"
      strokeOpacity="0.22"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M210 280 C 160 270, 130 240, 120 220 C 110 200, 130 190, 160 200 C 190 210, 220 230, 240 240"
      stroke="#2c1c0f"
      strokeOpacity="0.26"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M290 220 L 300 130 C 302 120, 320 120, 325 135 L 340 220"
      stroke="#2c1c0f"
      strokeOpacity="0.26"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="rgba(44, 28, 15, 0.05)"
    />
    <path
      d="M345 220 L 370 145 C 373 135, 390 140, 390 155 L 380 240"
      stroke="#2c1c0f"
      strokeOpacity="0.26"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="rgba(44, 28, 15, 0.05)"
    />
    <circle cx="250" cy="205" r="16" fill="white" stroke="#2c1c0f" strokeOpacity="0.3" strokeWidth="3.5" />
    <circle cx="254" cy="204" r="6" fill="#2c1c0f" fillOpacity="0.5" />
    <circle cx="288" cy="202" r="17" fill="white" stroke="#2c1c0f" strokeOpacity="0.3" strokeWidth="3.5" />
    <circle cx="292" cy="201" r="6.5" fill="#2c1c0f" fillOpacity="0.5" />
    <path
      d="M170 330 C 140 330, 110 320, 95 300 C 85 285, 100 270, 115 280 L 140 300"
      stroke="#2c1c0f"
      strokeOpacity="0.26"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M95 280 L 95 255 C 95 245, 110 245, 110 255 L 110 280"
      stroke="#2c1c0f"
      strokeOpacity="0.3"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <ellipse cx="290" cy="475" rx="140" ry="18" fill="#2c1c0f" fillOpacity="0.08" />
  </svg>
);

// Card 3: Continuous Line Drawing of Two Mentors (matches bettr trainers)
const TitanMentorsArtwork: React.FC = () => (
  <svg
    viewBox="0 0 500 500"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full object-contain pointer-events-none select-none"
  >
    <path
      d="M180 180 C 140 140, 130 90, 180 60 C 230 30, 280 60, 270 120 C 265 150, 240 180, 210 200 Z"
      fill="#2c1c0f"
      fillOpacity="0.09"
    />
    <path
      d="M330 190 C 290 140, 300 80, 350 60 C 400 40, 450 80, 430 140 C 420 180, 390 200, 350 210 Z"
      fill="#2c1c0f"
      fillOpacity="0.09"
    />
    <path
      d="M160 260 C 140 220, 160 140, 180 120 C 200 100, 230 110, 240 140 C 250 170, 230 200, 210 220 C 200 230, 190 250, 200 280 C 210 320, 240 370, 240 430 M240 140 C 260 110, 310 100, 340 120 C 370 140, 380 190, 360 230 C 340 260, 310 270, 310 310 C 310 360, 340 410, 360 480"
      stroke="#2c1c0f"
      strokeOpacity="0.28"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M190 340 C 230 320, 290 320, 340 350 C 320 380, 260 410, 210 380 Z"
      stroke="#2c1c0f"
      strokeOpacity="0.25"
      strokeWidth="3.5"
      fill="rgba(44, 28, 15, 0.05)"
    />
    <circle cx="205" cy="155" r="5" fill="#2c1c0f" fillOpacity="0.4" />
    <circle cx="230" cy="158" r="5" fill="#2c1c0f" fillOpacity="0.4" />
    <circle cx="330" cy="165" r="5" fill="#2c1c0f" fillOpacity="0.4" />
    <circle cx="355" cy="163" r="5" fill="#2c1c0f" fillOpacity="0.4" />
  </svg>
);

// ─── Postcard Definition ───────────────────────────────────────────────────────

interface PostCard {
  id: string;
  tagline: string;
  headline: string;
  subhead: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  backgroundColor: string; // Exact Bettr Primitive Colors
  Illustration: React.FC;
  RightElement?: React.FC;
}

const EMPLOYER_CARDS: PostCard[] = [
  {
    id: 'gold-standard',
    tagline: 'THE GOLD STANDARD IN GLOBAL CANDIDATE VERIFICATION',
    headline: 'Zero Resume Fluff.\nOnly Pre-Vetted Talent.',
    subhead: 'YOUR PASSPORT TO ELITE ENGINEERING HIRES.',
    description:
      'We run automated technical verification, GitHub code validation, and salary alignment before candidates ever reach your pipeline. No agency markups, no recruiter spam.',
    ctaText: 'View Pre-Vetted Talent',
    ctaHref: '/employer/jobs/new',
    backgroundColor: '#fcbf27', // --_primitives---colors--sunshine
    Illustration: GlobeArtwork,
    RightElement: PremierBadge,
  },
  {
    id: 'kanban-speed',
    tagline: 'JIRA-GRADE WORKFLOW SPEED',
    headline: 'Cut Hiring Cycles in Half,\nMade Accessible.',
    subhead: 'ELITE WORKFLOW SPEED WITHOUT ENTERPRISE COMPLEXITY.',
    description:
      'Manage high-volume engineering and product pipelines in real-time. Auto-sync with Greenhouse, Ashby, and Lever to move candidates from review to offer in days.',
    ctaText: 'Funding & ATS Info',
    ctaHref: '/employer/jobs/new',
    backgroundColor: '#f7f4ed', // --_primitives---colors--cream
    Illustration: CharacterArtwork,
  },
  {
    id: 'direct-access',
    tagline: 'DIRECT ENGINEERING-TO-ENGINEERING ENGAGEMENT',
    headline: 'Mentorship & Direct Access\nfrom Industry Titans.',
    subhead: 'LEARN AND HIRE FROM THE BEST IN THE BUSINESS.',
    description:
      'Founders and Principal Engineers communicate directly with verified talent. Built-in salary transparency eliminates negotiation friction and delivers higher offer acceptance.',
    ctaText: 'Start Direct Hiring',
    ctaHref: '/employer/jobs/new',
    backgroundColor: '#edd5b7', // --_primitives---colors--latte
    Illustration: TitanMentorsArtwork,
  },
];

// Exact fan rotate values used by Bettr Academy
const FAN_ROTATE = [0, 4, -4];

// ─── Component ────────────────────────────────────────────────────────────────

export const EmployerShowcaseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardListRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Exact Bettr pulseElement implementation
      const pulseElement = (targetEl: HTMLElement) => {
        const width = targetEl.offsetWidth;
        const height = targetEl.offsetHeight;
        const fontSize = parseFloat(getComputedStyle(targetEl).fontSize) || 16;
        const stretchPx = 1.5 * fontSize;
        const targetScaleX = (width + stretchPx) / width;
        const targetScaleY = (height - stretchPx * 0.33) / height;

        const tl = gsap.timeline();
        tl.to(targetEl, {
          scaleX: targetScaleX,
          scaleY: targetScaleY,
          duration: 0.1,
          ease: 'power1.out',
        }).to(targetEl, {
          scaleX: 1,
          scaleY: 1,
          duration: 1,
          ease: 'elastic.out(1, 0.3)',
        });
      };

      EMPLOYER_CARDS.forEach((_, index) => {
        const cardItem = itemRefs.current[index];
        const targetEl = targetRefs.current[index];
        if (!cardItem || !targetEl) return;

        const rotate = FAN_ROTATE[index % FAN_ROTATE.length];
        const stickyTop = parseFloat(getComputedStyle(cardItem).top) || 0;

        // Initial setup matching bettr:
        gsap.set(targetEl, {
          rotate: 0,
          x: 0,
          y: 0,
          scale: 1,
          transformOrigin: '50% 50%',
        });

        // 1. Scrub rotation and position as the card approaches its sticky pin
        gsap.to(targetEl, {
          rotate,
          x: 0,
          y: 0,
          ease: 'power1.in',
          overwrite: 'auto',
          scrollTrigger: {
            id: `stacking-rotate-${index}`,
            trigger: cardItem,
            start: 'top 75%',
            end: `top-=${stickyTop} top`,
            scrub: true,
          },
        });

        // 2. Elastic bounce pulse when card reaches the sticky pin
        ScrollTrigger.create({
          id: `stacking-bounce-${index}`,
          trigger: cardItem,
          start: `top-=${stickyTop} top`,
          onEnter: () => pulseElement(targetEl),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="employer-showcase-section"
      className="section_why-bettr relative w-full text-[#2c1c0f]"
      style={{
        backgroundColor: '#1b2316',
      }}
    >
      {/* ── Parallax Background Image Scene (Bettr landscape underlayer) ── */}
      <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1511497584788-87676104235f?q=80&w=2600&auto=format&fit=crop"
          alt="Natural landscape backdrop"
          className="w-full h-full object-cover object-center brightness-[0.45] saturate-[1.1] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c1209]/80 via-[#1b2316]/50 to-[#0c1209]/90" />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32">
        {/* ── Section Top Header ── */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fcbf27]/15 border border-[#fcbf27]/40 text-[#fcbf27] text-xs font-black uppercase tracking-widest mb-6 backdrop-blur-md">
            <Sparkles size={14} className="text-[#fcbf27]" />
            <span>FOR EMPLOYERS &bull; FAST-TRACK HIRING</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-[#f7f4ed]">
            A way that’s{' '}
            <span className="text-[#fcbf27] underline decoration-[#fcbf27]/40 decoration-wavy decoration-2">
              100% Faster.
            </span>{' '}
            <br className="hidden sm:inline" />
            Why settle for less?
          </h2>

          <p className="mt-6 text-base sm:text-lg text-[#f7f4ed]/80 max-w-2xl leading-relaxed">
            Eliminate weeks of back-and-forth candidate screening. CareerLift gives engineering managers direct, real-time access to pre-vetted technical leaders.
          </p>
        </div>

        {/* ── Stacking Cards Component (Exact Webflow classes & structure from bettr.academy) ── */}
        <div
          ref={cardListRef}
          className="why-bettr_card-list flex flex-col items-center w-full pb-48 sm:pb-64"
          style={{
            rowGap: '5em',
            columnGap: '5em',
            paddingTop: '10dvh',
          }}
        >
          {EMPLOYER_CARDS.map((card, idx) => {
            const { Illustration, RightElement } = card;

            return (
              /* .why-bettr_card-list-item: sticky at 15dvh, zIndex: idx + 10 */
              <div
                key={card.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="why-bettr_card-list-item w-full flex justify-center"
                style={{
                  position: 'sticky',
                  top: '15dvh',
                  zIndex: idx + 10,
                  maxWidth: '60rem',
                }}
              >
                {/* .why-bettr_card: target element animated by GSAP rotate + bounce */}
                <div
                  ref={(el) => {
                    targetRefs.current[idx] = el;
                  }}
                  className="why-bettr_card w-full rounded-[1.75rem] sm:rounded-[2.25rem] p-8 sm:p-12 lg:p-14 relative overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.55),0_6px_20px_rgba(0,0,0,0.3)] will-change-transform"
                  style={{
                    backgroundColor: card.backgroundColor,
                    color: '#2c1c0f',
                    minHeight: '28rem',
                    transformOrigin: '50% 50%',
                  }}
                >
                  {/* .why-bettr_image-wrapper: Full-bleed right artwork layer (width 50%, absolute) */}
                  <div className="why-bettr_image-wrapper absolute right-0 top-0 bottom-0 w-[55%] sm:w-[48%] h-full pointer-events-none z-0 flex items-center justify-end overflow-hidden">
                    <div className="w-full h-full relative flex items-center justify-center p-2 opacity-90">
                      <Illustration />
                    </div>
                  </div>

                  {/* Foreground Grid Content */}
                  <div className="relative z-10 w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch min-h-[22rem]">
                    
                    {/* .why-bettr_card_content-left: Left Column (max-w: 28rem, justify-between) */}
                    <div className="why-bettr_card_content-left lg:col-span-8 flex flex-col justify-between max-w-[32rem]">
                      
                      {/* Top: Headline */}
                      <div>
                        <h3 className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-black leading-[1.12] text-[#2c1c0f] tracking-tight whitespace-pre-line mb-6">
                          {card.headline}
                        </h3>
                      </div>

                      {/* Bottom: Tagline + Dashed divider + Subhead + Description + Mobile CTA */}
                      <div>
                        <div className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#2c1c0f]/70 mb-2">
                          {card.tagline}
                        </div>

                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#2c1c0f] mb-3">
                          {card.subhead}
                        </h4>

                        {/* Dashed Horizontal Divider */}
                        <div className="w-full border-t-2 border-dashed border-[#2c1c0f]/25 mb-4" />

                        <p className="text-sm sm:text-base text-[#2c1c0f]/80 leading-relaxed font-medium mb-6">
                          {card.description}
                        </p>

                        {/* Mobile CTA */}
                        <div className="block lg:hidden pt-2">
                          <Link
                            to={card.ctaHref}
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full font-black text-xs uppercase tracking-widest bg-[#2c1c0f] text-[#f7f4ed] hover:bg-[#3d2715] transition-all shadow-md active:scale-95"
                          >
                            <span>{card.ctaText}</span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* .why-bettr_content-right: Right Column Bottom Anchor or CTA button */}
                    <div className="why-bettr_content-right lg:col-span-4 hidden lg:flex flex-col justify-end items-end relative z-10">
                      {RightElement ? (
                        <div className="mb-2">
                          <RightElement />
                        </div>
                      ) : (
                        <Link
                          to={card.ctaHref}
                          className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-black text-xs uppercase tracking-widest bg-[#2c1c0f] text-[#f7f4ed] hover:bg-[#3d2715] hover:scale-105 active:scale-95 transition-all shadow-lg group"
                        >
                          <span>{card.ctaText}</span>
                          <ArrowRight
                            size={14}
                            className="group-hover:translate-x-1 transition-transform"
                          />
                        </Link>
                      )}
                    </div>

                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Bottom Section Banner ── */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-6 p-8 sm:p-10 rounded-3xl bg-[#0c1209]/80 border border-[#fcbf27]/30 backdrop-blur-xl mb-24 shadow-2xl">
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#f7f4ed] tracking-tight font-display">
              Ready to assemble your high-performance team?
            </h3>
            <p className="text-sm sm:text-base text-[#f7f4ed]/75 mt-2">
              Post unlimited technical roles and start reviewing pre-qualified candidates within hours.
            </p>
          </div>
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-black text-sm uppercase tracking-wider bg-[#fcbf27] text-[#2c1c0f] hover:bg-[#ffd059] transition-all shrink-0 shadow-lg shadow-[#fcbf27]/25 hover:scale-105 active:scale-95"
          >
            <span>Post a Job Free</span>
            <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default EmployerShowcaseSection;
