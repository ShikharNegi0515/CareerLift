'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CardData {
  number: string;
  title: string;
  description: string;
  variant: 'charcoal' | 'teal' | 'ink';
}

const CARDS: CardData[] = [
  {
    number: '1.',
    title: 'Search & Match With AI',
    description: 'AI scans 50k+ verified roles and matches your verified technical stack and salary band — zero keyword spam.',
    variant: 'charcoal',
  },
  {
    number: '2.',
    title: 'Apply In 1-Click Fast',
    description: 'Auto-parsed resume directly sent to engineering managers. No recruiter black holes, no ghosting.',
    variant: 'teal',
  },
  {
    number: '3.',
    title: 'Live Stage Pipeline',
    description: 'Track every phase on a real-time Kanban: Review → Technical Loop → Executive Round → Offer Letter.',
    variant: 'ink',
  },
  {
    number: '4.',
    title: 'Verified Direct Offer',
    description: '100% salary transparency upfront. Direct contract or full-time offer from vetted tech leaders.',
    variant: 'charcoal',
  },
];

// Exact fan offset parameters directly from Squared Media:
// data-stacking-cards-desktop-x="-16em, -5.25em, 5.25em, 16em"
// data-stacking-cards-desktop-y="2.5em, 0em, 3.25em, 5.5em"
// data-stacking-cards-desktop-rotate="-6, -2, 3, 7"
const DESKTOP_CONFIG = {
  x: [-15, -5, 5, 15],  // em
  y: [1.0, 0, 1.2, 2.5],  // reduced vertical offset so bottom of cards never get cut off
  rot: [-5, -2, 2.5, 6], // deg
};

const TABLET_CONFIG = {
  x: [-5, -1.8, 1.8, 5],
  y: [0.8, 0, 1.0, 1.8],
  rot: [-3.5, -1.2, 1.8, 4],
};

const MOBILE_CONFIG = {
  x: [-1.2, -0.4, 0.4, 1.2],
  y: [0, 0, 0, 0],
  rot: [-2.5, -0.8, 1.5, 3],
};

export const JobSeekerShowcaseSection: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const cardItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardTargetRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        ticking = false;
        const width = window.innerWidth;
        const isDesktop = width >= 1024;
        const isTablet = width >= 768 && width < 1024;
        const cfg = isDesktop ? DESKTOP_CONFIG : isTablet ? TABLET_CONFIG : MOBILE_CONFIG;

        cardItemRefs.current.forEach((itemEl, idx) => {
          const targetEl = cardTargetRefs.current[idx];
          if (!itemEl || !targetEl) return;

          // Compute font-size of target card to accurately convert em to px (like Squared Media)
          const fontSize = parseFloat(getComputedStyle(targetEl).fontSize) || 16;
          const rect = itemEl.getBoundingClientRect();
          const stickyTop = parseFloat(getComputedStyle(itemEl).top) || 160;

          // Exactly like Squared Media GSAP ScrollTrigger:
          // trigger: itemEl
          // start: "top 75%" (when top of card reaches 75% of viewport)
          // end: "top-=stickyTop top" (when item reaches sticky pin)
          const startDistance = window.innerHeight * 0.75;
          const endDistance = stickyTop;

          // Calculate normalized progress 0 -> 1
          let progress = (startDistance - rect.top) / (startDistance - endDistance);
          progress = Math.max(0, Math.min(1, progress));

          // Easing: power1.in (progress * progress)
          const easeProgress = progress * progress;

          const targetX = cfg.x[idx] * fontSize;
          const targetY = cfg.y[idx] * fontSize;
          const targetRot = cfg.rot[idx];

          const currentX = targetX * easeProgress;
          const currentY = targetY * easeProgress;
          const currentRot = targetRot * easeProgress;

          targetEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${currentRot}deg)`;
        });
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="jobseeker-flow"
      className="relative w-full bg-[#0a0c10] text-[#f5f3f0] selection:bg-[#00a7b5] selection:text-black"
      style={{
        paddingTop: '4dvh',
        paddingBottom: '24dvh',
      }}
    >
      {/* Background dot matrix matching Squared Media styling */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25 -z-10"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 25%, rgba(0, 167, 181, 0.15) 0%, transparent 60%), radial-gradient(#3a424d 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 28px 28px',
        }}
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Sticky Pinned Heading with clear offset below the navbar pill */}
        <div className="sticky top-[5.25rem] sm:top-[5.5rem] z-20 pointer-events-none mb-6">
          <div className="pointer-events-auto max-w-2xl">
            <h2 className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#00a7b5]">
              Streamlined Hiring // Direct Fast-Track
            </h2>
            <p className="m-0 font-display text-[clamp(26px,3.5vw,46px)] font-black uppercase leading-[1.08] tracking-[-0.045em] text-[#f5f3f0]">
              Submit Once. <br />
              <span className="text-[#00a7b5]">Interview In 3 Days</span> Guaranteed.
            </p>
          </div>
        </div>

        {/* Stack Collection: gap-5em (80px) between card origins so cards scroll over each other smoothly */}
        <div className="cards-stack__list flex flex-col items-center justify-center w-full gap-[5em] sm:gap-[6em] pb-[10vh]">
          {CARDS.map((card, idx) => {
            const isTeal = card.variant === 'teal';
            const isInk = card.variant === 'ink';

            return (
              <div
                key={card.number}
                ref={(el) => {
                  cardItemRefs.current[idx] = el;
                }}
                className="cards-stack__item w-full max-w-[20em] sm:max-w-[21.5em] sticky"
                style={{
                  top: 'clamp(9.5rem, 18vh, 12.5rem)',
                  // Cards have zIndex: 1 to 4, so heading with zIndex: 20 is always visible in top-left
                  zIndex: idx + 1,
                }}
              >
                {/* The Animated Target Card with 2:3 Aspect Ratio */}
                <div
                  ref={(el) => {
                    cardTargetRefs.current[idx] = el;
                  }}
                  className={`
                    cards-stack-card w-full aspect-[2/3] p-7 sm:p-10 rounded-[2rem] sm:rounded-[2.4rem]
                    flex flex-col justify-between select-none
                    will-change-transform
                    ${
                      isTeal
                        ? 'bg-[#00a7b5] text-[#0a0c10] shadow-[0_24px_70px_rgba(0,167,181,0.32)] border border-transparent'
                        : isInk
                        ? 'bg-[#06181c] text-[#f5f3f0] border border-[#00a7b5]/30 shadow-[0_20px_50px_rgba(0,0,0,0.7)]'
                        : 'bg-[#14171d] text-[#f5f3f0] border border-[#272e38] shadow-[0_20px_50px_rgba(0,0,0,0.6)]'
                    }
                  `}
                  style={{
                    transformOrigin: '50% 50%',
                  }}
                >
                  {/* Top: Giant Number */}
                  <div className="cards-stack-card__start flex items-start justify-between">
                    <span
                      className={`
                        cards-stack-card__number font-display font-black text-[5em] sm:text-[5.5em] leading-[0.92] tracking-[-0.055em]
                        ${isTeal ? 'text-[#0a0c10]' : 'text-[#f5f3f0]'}
                      `}
                    >
                      {card.number}
                    </span>
                    <div
                      className={`
                        p-2.5 rounded-full border
                        ${
                          isTeal
                            ? 'border-[#0a0c10]/20 text-[#0a0c10]'
                            : 'border-[#2f3744] text-[#00a7b5]'
                        }
                      `}
                    >
                      <Sparkles size={18} />
                    </div>
                  </div>

                  {/* Bottom: Title & Services Description */}
                  <div className="cards-stack-card__end flex flex-col justify-end mt-auto min-h-[7em]">
                    <h3
                      className={`
                        cards-stack-card__h font-display font-black text-[1.9em] sm:text-[2.25em] leading-[0.98] uppercase tracking-[-0.055em] mb-3 text-balance
                        ${isTeal ? 'text-[#0a0c10]' : 'text-[#f5f3f0]'}
                      `}
                    >
                      {card.title}
                    </h3>
                    <div className="cards-stack-card__services">
                      <p
                        className={`
                          cards-stack-card__services-p text-[1.0em] sm:text-[1.0625em] leading-[1.45] tracking-[-0.01em] font-medium
                          ${isTeal ? 'text-[#0a0c10]/85' : 'text-[#8e97a5]'}
                        `}
                      >
                        {card.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Bar */}
        <div className="mt-12 sm:mt-20 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-[#11141a] border border-[#212732] shadow-xl">
          <div>
            <h4 className="text-xl sm:text-2xl font-black text-[#f5f3f0] tracking-tight">
              Ready to fast-track your next engineering role?
            </h4>
            <p className="text-sm text-[#8a92a0] mt-1">
              Join thousands of engineers who skipped the agency recruiter pipeline.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider bg-[#00a7b5] text-black hover:bg-[#00c2d2] transition-colors shrink-0 shadow-lg shadow-[#00a7b5]/20"
          >
            <span>Explore Active Roles</span>
            <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default JobSeekerShowcaseSection;
