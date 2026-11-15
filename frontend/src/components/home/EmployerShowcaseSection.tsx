'use client';

import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PostCard {
  id: string;
  headline: string;
  tagline: string;
  description: string;
  ctaText?: string;
  ctaHref?: string;
  isBadge?: boolean;
  backgroundColor: string;
  illustrationSrc: string;
  illustrationClass: string;
  illustrationAlt: string;
}

const EMPLOYER_CARDS: PostCard[] = [
  {
    id: 'gold-standard',
    headline: 'The Gold Standard in\nGlobal Verification',
    tagline: 'Your passport to elite technical talent.',
    description:
      'We run automated technical screening and code verification before candidates reach your team. 100% verified technical backgrounds recognized across US tech.',
    isBadge: true,
    backgroundColor: '#fcbf27', // Sunshine
    illustrationSrc: '/images/showcase/bettr-earth.avif',
    illustrationClass: 'why-bettr_image is-top-right',
    illustrationAlt: 'Earth globe silhouette representing global verification standard',
  },
  {
    id: 'accessible-speed',
    headline: 'World-Class Hiring,\nMade Accessible',
    tagline: 'Elite engineering loops without recruiter markup.',
    description:
      'Cut screening cycles in half. CareerLift matches pre-vetted engineers directly with hiring managers, making tier-1 technical talent accessible to every team.',
    ctaText: 'Hire Top Talent',
    ctaHref: '/register?role=employer',
    backgroundColor: '#f7f4ed', // Cream
    illustrationSrc: '/images/showcase/bettr-wolf.avif',
    illustrationClass: 'why-bettr_image',
    illustrationAlt: 'Playful character line artwork',
  },
  {
    id: 'technical-verification',
    headline: 'Automated Technical\nSkill Verification',
    tagline: 'High-signal screening loops before candidates reach your desk.',
    description:
      'Every candidate completes real-world code evaluations and architecture reviews. Save 20+ engineering hours per hire with verified technical scorecards upfront.',
    ctaText: 'View Hiring Standards',
    ctaHref: '/register?role=employer',
    backgroundColor: '#edd5b7', // Latte
    illustrationSrc: '/images/showcase/bettr-mentors.avif',
    illustrationClass: 'why-bettr_image',
    illustrationAlt: 'Technical skill verification and screening illustration',
  },
];

const FAN_ROTATE = [0, 4, -4];

export const EmployerShowcaseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Exact Bettr Parallax Background Movement
      if (bgImgRef.current && sectionRef.current) {
        gsap.fromTo(
          bgImgRef.current,
          { yPercent: -15, scale: 1.15 },
          {
            yPercent: 15,
            scale: 1.15,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // 2. Exact pulseElement stretch-and-bounce from bettr.academy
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

      // 3. Stacking cards rotate and elastic bounce
      EMPLOYER_CARDS.forEach((_, index) => {
        const cardItem = itemRefs.current[index];
        const targetEl = targetRefs.current[index];
        if (!cardItem || !targetEl) return;

        const rotate = FAN_ROTATE[index % FAN_ROTATE.length];
        const stickyTop = parseFloat(getComputedStyle(cardItem).top) || 0;

        gsap.set(targetEl, {
          rotate: 0,
          x: 0,
          y: 0,
          scale: 1,
          transformOrigin: '50% 50%',
        });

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

        ScrollTrigger.create({
          id: `stacking-bounce-${index}`,
          trigger: cardItem,
          start: `top-=${stickyTop} top`,
          onEnter: () => pulseElement(targetEl),
        });
      });

      // Ensure ScrollTrigger recalculates layout now and after fonts/images load
      ScrollTrigger.refresh();
      const timer = setTimeout(() => ScrollTrigger.refresh(), 500);
      return () => clearTimeout(timer);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="employer-showcase-section"
      className="section_why-bettr relative w-full overflow-visible select-none"
      style={{
        position: 'relative',
        backgroundColor: '#2c1c0f', // Bettr Coffee
      }}
    >
      {/* ── Parallax Background Image (Full Bright Real Green Plantation Hill) ── */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <img
          ref={bgImgRef}
          src="/images/showcase/bettr-hills-bg.avif"
          alt="Coffee plantation hills and mountains background"
          className="w-full h-full object-cover object-center will-change-transform"
          style={{
            filter: 'brightness(0.95) saturate(1.05) contrast(1.02)',
          }}
        />
        {/* Very subtle edge vignette, keeping the full lush green scenery bright and vivid */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2c1c0f]/25 via-transparent to-[#2c1c0f]/35 pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-32 sm:pb-48">
        
        {/* ── Section Header matching Bettr Headline Typography ── */}
        <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-24">
          <h2
            className="text-center font-bold tracking-tight text-[#fcbf27]"
            style={{
              fontFamily: "'Jobclarendon', serif",
              fontSize: 'clamp(2.75rem, 6.5vw, 5.5rem)',
              lineHeight: 1.05,
              textShadow: '0 2px 14px rgba(44, 28, 15, 0.45), 0 1px 3px rgba(0,0,0,0.6)',
            }}
          >
            A way that’s 100% Better.
            <br />
            <span className="text-[#fcbf27]">Why CareerLift?</span>
          </h2>
        </div>

        {/* ── Stacking Cards List ── */}
        <div
          className="why-bettr_card-list flex flex-col items-center w-full"
          style={{
            rowGap: '5em',
            columnGap: '5em',
            paddingTop: '2dvh',
          }}
        >
          {EMPLOYER_CARDS.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className="why-bettr_card-list-item w-full flex justify-center"
              style={{
                position: 'sticky',
                top: '22dvh',
                zIndex: idx + 10,
                maxWidth: '60rem',
              }}
            >
              {/* Animated Target Card */}
              <div
                ref={(el) => {
                  targetRefs.current[idx] = el;
                }}
                className="why-bettr_card w-full relative overflow-hidden rounded-[0.25rem] shadow-[0_20px_50px_rgba(0,0,0,0.45)] will-change-transform"
                style={{
                  backgroundColor: card.backgroundColor,
                  color: '#2c1c0f',
                  minHeight: '28rem',
                  padding: 'clamp(1.75rem, 4vw, 2.75rem)',
                  display: 'grid',
                  gridTemplateColumns: '1fr .5fr',
                  columnGap: '1.5rem',
                  rowGap: '1.5rem',
                  transformOrigin: '50% 50%',
                }}
              >
                {/* ── Background Illustration Artwork Layer (Original Bettr AVIF assets) ── */}
                <div
                  className="why-bettr_image-wrapper absolute inset-0 pointer-events-none z-0 flex items-center justify-end overflow-hidden"
                  style={{
                    width: '50%',
                    left: 'auto',
                    right: 0,
                    top: 0,
                    bottom: 0,
                  }}
                >
                  <img
                    src={card.illustrationSrc}
                    alt={card.illustrationAlt}
                    className={card.illustrationClass}
                    style={{
                      opacity: card.id === 'gold-standard' ? 0.85 : 0.16,
                      objectFit: 'contain',
                      width: '100%',
                      maxHeight: '130%',
                      position: 'absolute',
                      inset: card.id === 'gold-standard' ? '-30% -15% auto auto' : '0%',
                    }}
                  />
                </div>

                {/* ── Left Column Content ── */}
                <div
                  className="why-bettr_card_content-left flex flex-col justify-between relative z-10"
                  style={{
                    maxWidth: '28rem',
                    width: '100%',
                  }}
                >
                  {/* Card Title */}
                  <div className="why-bettr_content-left-top">
                    <h3
                      className="font-bold leading-[1.08] text-[#2c1c0f] tracking-tight whitespace-pre-line"
                      style={{
                        fontFamily: "'Jobclarendon', serif",
                        fontSize: 'clamp(2rem, 3.2vw, 3rem)',
                      }}
                    >
                      {card.headline}
                    </h3>
                  </div>

                  {/* Card Bottom: Tagline + Dashed Divider + Paragraph */}
                  <div className="why-bettr_content-left-bottom mt-6 sm:mt-10">
                    <h4
                      className="uppercase font-semibold tracking-wide text-[#2c1c0f]"
                      style={{
                        fontSize: '1.05rem',
                        lineHeight: 1.35,
                      }}
                    >
                      {card.tagline}
                    </h4>

                    {/* Dashed Divider matching Bettr */}
                    <div
                      className="my-3.5 w-full border-t border-dashed border-[#2c1c0f]/40"
                      style={{ borderWidth: '1.5px' }}
                    />

                    <p
                      className="text-[#2c1c0f] font-normal leading-relaxed"
                      style={{
                        fontSize: 'clamp(0.875rem, 1.2vw, 0.95rem)',
                        opacity: 0.88,
                      }}
                    >
                      {card.description}
                    </p>
                  </div>
                </div>

                {/* ── Right Column: Premier Campus Badge (Card 1) or Sunshine Yellow CTA (Cards 2 & 3) ── */}
                <div
                  className="why-bettr_content-right relative z-10 flex flex-col justify-end items-end"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'flex-end',
                  }}
                >
                  {card.isBadge ? (
                    <div className="why-bettr_icon flex flex-col items-center justify-center max-w-[13rem] w-full">
                      <img
                        src="/images/showcase/bettr-sca-badge.png"
                        alt="Premier Training Campus"
                        className="w-full max-w-[12rem] h-auto object-contain filter drop-shadow-md select-none"
                      />
                    </div>
                  ) : (
                    <Link
                      to={card.ctaHref || '#'}
                      className="button w-full sm:w-auto inline-flex items-center justify-center font-bold uppercase transition-all duration-200"
                      style={{
                        backgroundColor: '#fcbf27', // Sunshine Yellow
                        color: '#2c1c0f',          // Coffee
                        border: '1px solid transparent',
                        borderRadius: '0.2rem',
                        padding: '0.7rem 1.6rem',
                        fontSize: '0.875rem',
                        letterSpacing: '0.04em',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                        textDecoration: 'none',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2c1c0f';
                        e.currentTarget.style.color = '#f7f4ed';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#fcbf27';
                        e.currentTarget.style.color = '#2c1c0f';
                      }}
                    >
                      {card.ctaText}
                    </Link>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default EmployerShowcaseSection;
