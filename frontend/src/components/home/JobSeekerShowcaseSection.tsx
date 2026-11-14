'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CardData {
  number: string;
  title: string;
  description: string;
  variantClass: string;
}

const CARDS: CardData[] = [
  {
    number: '1.',
    title: 'Je schiet een ticket in',
    description: 'Dev of content, via hetzelfde kanaal. Eén ingang voor alles.',
    variantClass: '',
  },
  {
    number: '2.',
    title: 'Wij leveren het op',
    description: 'Binnen 3 werkdagen opgeleverd, geen wekenlange wachtrij.',
    variantClass: 'is--flame',
  },
  {
    number: '3.',
    title: 'Live of ingepland',
    description: 'Code gaat live, shoots worden ingepland in een vast ritme.',
    variantClass: 'is--ink',
  },
  {
    number: '4.',
    title: 'Overzicht per maand',
    description: 'Je ziet wat er gedaan is en wat er als volgende in de rij staat.',
    variantClass: '',
  },
];

// Exact parameters directly extracted from squared-media.nl:
// data-stacking-cards-desktop-x="-16em, -5.25em, 5.25em, 16em"
// data-stacking-cards-desktop-y="2.5em, 0em, 3.25em, 5.5em"
// data-stacking-cards-desktop-rotate="-6, -2, 3, 7"
// data-stacking-cards-tablet-x="-6em, -2em, 2em, 6em"
// data-stacking-cards-tablet-y="1.5em, 0em, 2em, 3.5em"
// data-stacking-cards-tablet-rotate="-4, -1.5, 2, 5"
// data-stacking-cards-mobile-x="-1.5em, -0.5em, 0.5em, 1.5em"
// data-stacking-cards-mobile-y="0em, 0em, 0em, 0em"
// data-stacking-cards-mobile-rotate="-3, -1, 2, 4"

const CONFIG = {
  desktop: {
    x: ['-16em', '-5.25em', '5.25em', '16em'],
    y: ['2.5em', '0em', '3.25em', '5.5em'],
    rotate: [-6, -2, 3, 7],
  },
  tablet: {
    x: ['-6em', '-2em', '2em', '6em'],
    y: ['1.5em', '0em', '2em', '3.5em'],
    rotate: [-4, -1.5, 2, 5],
  },
  mobile: {
    x: ['-1.5em', '-0.5em', '0.5em', '1.5em'],
    y: ['0em', '0em', '0em', '0em'],
    rotate: [-3, -1, 2, 4],
  },
};

// Exact breakpoint detection from squared-media.nl:
// e <= 479 ? "mobile-portrait" : e <= 767 ? "mobile-landscape" : e <= 991 ? "tablet" : "desktop"
const getDevice = () => {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w <= 767) return 'mobile';
  if (w <= 991) return 'tablet';
  return 'desktop';
};

export const JobSeekerShowcaseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardItemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardTargetsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let resizeTimer: NodeJS.Timeout;
    let currentDevice = getDevice();

    const initAnimation = () => {
      // Clean up previous ScrollTriggers and tweens inside this section
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger && sectionEl.contains(st.trigger as Node)) {
          st.kill();
        }
      });

      cardTargetsRef.current.forEach((target) => {
        if (target) {
          gsap.killTweensOf(target);
          gsap.set(target, { rotate: 0, x: 0, y: 0, scale: 1 });
        }
      });

      const items = cardItemsRef.current.filter(Boolean) as HTMLDivElement[];
      if (!items.length) return;

      const firstItem = items[0];
      const stickyTop = parseFloat(getComputedStyle(firstItem).top) || 0;
      const device = getDevice();
      const cfg = CONFIG[device];

      items.forEach((itemEl, idx) => {
        const targetEl = cardTargetsRef.current[idx];
        if (!targetEl) return;

        const targetRot = cfg.rotate[idx % cfg.rotate.length];
        const targetX = cfg.x[idx % cfg.x.length];
        const targetY = cfg.y[idx % cfg.y.length];

        // Exact Squared Media initial setup: zIndex = items.length - idx
        gsap.set(targetEl, {
          rotate: 0,
          x: 0,
          y: 0,
          scale: 1,
          zIndex: items.length - idx,
        });

        // 1. Stacking Rotate & Translate Fan-out (Scrubbed with power1.in ease)
        gsap.to(targetEl, {
          rotate: targetRot,
          x: targetX,
          y: targetY,
          ease: 'power1.in',
          overwrite: 'auto',
          scrollTrigger: {
            id: `stacking-rotate-${idx}`,
            trigger: itemEl,
            start: 'top 75%',
            end: `top-=${stickyTop} top`,
            scrub: true,
          },
        });

        // 2. Elastic Jelly Bounce Trigger when reaching sticky top pin
        ScrollTrigger.create({
          id: `stacking-bounce-${idx}`,
          trigger: itemEl,
          start: `top-=${stickyTop} top`,
          onEnter: () => {
            const w = targetEl.offsetWidth;
            const h = targetEl.offsetHeight;
            const rem15 = 1.5 * parseFloat(getComputedStyle(targetEl).fontSize);

            gsap
              .timeline()
              .to(targetEl, {
                scaleX: (w + rem15) / w,
                scaleY: (h - 0.33 * rem15) / h,
                duration: 0.1,
                ease: 'power1.out',
              })
              .to(targetEl, {
                scaleX: 1,
                scaleY: 1,
                duration: 1,
                ease: 'elastic.out(1, 0.3)',
              });
          },
        });
      });

      ScrollTrigger.refresh();
    };

    initAnimation();

    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newDevice = getDevice();
        if (newDevice !== currentDevice) {
          currentDevice = newDevice;
          initAnimation();
        } else {
          ScrollTrigger.refresh();
        }
      }, 200);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimer);
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger && sectionEl.contains(st.trigger as Node)) {
          st.kill();
        }
      });
      cardTargetsRef.current.forEach((target) => {
        if (target) gsap.killTweensOf(target);
      });
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="proces"
      className="relative w-full bg-[#0c0c0b] text-[#eeece7] px-4 pb-[clamp(70px,9vw,130px)] sm:px-6 lg:px-10 font-['Space_Grotesk',system-ui,sans-serif]"
    >
      <div className="w-full relative">

        {/* ── Exact Squared Media cards-stack-heading ── */}
        <div
          className="cards-stack-heading sticky pointer-events-none"
          style={{
            zIndex: 5,
            top: '2.5em',
          }}
        >
          <div className="pointer-events-auto">
            <h2 className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#9a9791]">
              Ticket flow
            </h2>
            <p className="m-0 max-w-[16ch] text-[clamp(30px,3.6vw,52px)] font-bold uppercase leading-none tracking-[-0.045em] text-[#eeece7]">
              Ticket erin. Binnen 3 werkdagen opgeleverd.
            </p>
          </div>
        </div>

        {/* ── Exact Squared Media cards-stack ── */}
        <div className="cards-stack w-full">
          <div className="cards-stack__collection w-full">
            <div data-stacking-card-stack="" className="cards-stack__list">
              {CARDS.map((card, idx) => (
                <div
                  key={card.number}
                  ref={(el) => {
                    cardItemsRef.current[idx] = el;
                  }}
                  data-slot-parent=""
                  data-stacking-card=""
                  className="cards-stack__item"
                >
                  {/* The Animated Target Card: Exact Squared Media card */}
                  <div
                    ref={(el) => {
                      cardTargetsRef.current[idx] = el;
                    }}
                    data-stacking-card-target=""
                    className={`cards-stack-card select-none will-change-transform ${card.variantClass}`}
                    style={{
                      transformOrigin: '50% 50%',
                    }}
                  >
                    {/* Top: cards-stack-card__start */}
                    <div className="cards-stack-card__start flex items-start justify-between">
                      <span className="cards-stack-card__number">
                        {card.number}
                      </span>
                    </div>

                    {/* Bottom: cards-stack-card__end */}
                    <div className="cards-stack-card__end flex flex-col justify-end mt-auto min-h-[7em]">
                      <h3 className="cards-stack-card__h">
                        {card.title}
                      </h3>
                      <div className="cards-stack-card__services">
                        <p className="cards-stack-card__services-p">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default JobSeekerShowcaseSection;
