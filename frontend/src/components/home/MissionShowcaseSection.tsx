'use client';

import React, { useRef, useState, useEffect } from 'react';

interface SplitWordProps {
  text: string;
  progress: number; // 0 to 1
  startOffset?: number; // when within progress [0,1] this text chunk starts filling
  endOffset?: number; // when within progress [0,1] this text chunk finishes filling
  activeColor?: string;
  mutedColor?: string;
  className?: string;
}

const CharacterScrubText: React.FC<SplitWordProps> = ({
  text,
  progress,
  startOffset = 0,
  endOffset = 1,
  activeColor = '#212322',
  mutedColor = 'rgba(33, 35, 34, 0.22)',
  className = '',
}) => {
  // Normalize local progress between startOffset and endOffset
  const localProgress = Math.max(0, Math.min(1, (progress - startOffset) / (endOffset - startOffset || 1)));
  const totalChars = text.length;

  return (
    <span className={`inline-block select-none ${className}`}>
      {text.split('').map((char, i) => {
        const charProgress = i / totalChars;
        // Each character transitions over a narrow slice of progress
        const isFilled = localProgress > charProgress;
        const charLocalT = Math.max(0, Math.min(1, (localProgress - charProgress) * totalChars * 0.9));

        return (
          <span
            key={i}
            className="transition-colors duration-75 inline"
            style={{
              color: isFilled ? activeColor : mutedColor,
              opacity: 0.24 + charLocalT * 0.76,
              willChange: 'color, opacity',
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
};

export const MissionShowcaseSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  useEffect(() => {
    let rafId: number;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        if (total <= 0) return;
        const p = Math.max(0, Math.min(1, -rect.top / total));
        setScrollProgress(p);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Slide 1 (Mission) is active in first half: [0.0 -> 0.48]
  // Slide 2 (Values) is active in second half: [0.52 -> 1.0]
  const isSlide2 = scrollProgress >= 0.50;

  // Slide 1 character reveal progress: scrubs smoothly from progress 0.05 to 0.45
  const slide1CharProgress = Math.max(0, Math.min(1, (scrollProgress - 0.05) / 0.40));

  // Slide 2 character reveal progress: scrubs smoothly from progress 0.55 to 0.95
  const slide2CharProgress = Math.max(0, Math.min(1, (scrollProgress - 0.55) / 0.40));

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-white text-[#212322]"
      style={{ minHeight: isDesktop ? '380vh' : '200vh' }}
    >
      {/* Sticky full-screen viewport */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between overflow-hidden px-5 sm:px-14 lg:px-24 py-6 sm:py-10 lg:py-14">
        
        {/* Top spacer or brand indicator */}
        <div className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-slate-400">
          <span>02 / Purpose</span>
          <span className="font-bold text-slate-700">
            {isSlide2 ? 'Values — 02' : 'Mission — 01'}
          </span>
        </div>

        {/* Center Main Stage — Exact Nixtio Layout: Left 45% Giant Title, Right 55% Animated Scrub Paragraph */}
        <div className="w-full max-w-7xl mx-auto my-auto relative min-h-[360px] flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            
            {/* Left Giant Title (Slides up/down between Mission & Values) - Nixtio 5.375rem (86px+) font */}
            <div className="lg:col-span-5 relative h-32 sm:h-44 lg:h-52 overflow-hidden">
              {/* Mission Title */}
              <div
                className="absolute inset-0 flex items-center transition-all duration-700 ease-[cubic-bezier(0.62,0.05,0.01,0.99)]"
                style={{
                  transform: isSlide2 ? 'translateY(-120%)' : 'translateY(0)',
                  opacity: isSlide2 ? 0 : 1,
                  pointerEvents: isSlide2 ? 'none' : 'auto',
                }}
              >
                <h2 className="text-6xl sm:text-8xl lg:text-[7.25rem] font-bold text-[#212322] tracking-tighter leading-none select-none">
                  Mission
                </h2>
              </div>

              {/* Values Title */}
              <div
                className="absolute inset-0 flex items-center transition-all duration-700 ease-[cubic-bezier(0.62,0.05,0.01,0.99)]"
                style={{
                  transform: isSlide2 ? 'translateY(0)' : 'translateY(120%)',
                  opacity: isSlide2 ? 1 : 0,
                  pointerEvents: isSlide2 ? 'auto' : 'none',
                }}
              >
                <h2 className="text-6xl sm:text-8xl lg:text-[7.25rem] font-bold text-[#212322] tracking-tighter leading-none select-none">
                  Values
                </h2>
              </div>
            </div>

            {/* Right Animated Scrub Paragraph - Nixtio 2rem - 2.85rem (45px) font */}
            <div className="lg:col-span-7 relative min-h-[220px] sm:min-h-[280px] lg:pt-4">
              {/* Slide 1 Text */}
              <div
                className="transition-all duration-700 ease-[cubic-bezier(0.62,0.05,0.01,0.99)]"
                style={{
                  position: isSlide2 ? 'absolute' : 'relative',
                  top: 0,
                  left: 0,
                  right: 0,
                  transform: isSlide2 ? 'translateY(-40px)' : 'translateY(0)',
                  opacity: isSlide2 ? 0 : 1,
                  pointerEvents: isSlide2 ? 'none' : 'auto',
                }}
              >
                <p className="text-2xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.25] tracking-tight">
                  <CharacterScrubText
                    text="To eliminate recruiter black holes and build the most transparent, high-signal hiring marketplace for modern engineering teams."
                    progress={slide1CharProgress}
                    activeColor="#212322"
                    mutedColor="rgba(33, 35, 34, 0.22)"
                  />
                </p>
              </div>

              {/* Slide 2 Text */}
              <div
                className="transition-all duration-700 ease-[cubic-bezier(0.62,0.05,0.01,0.99)]"
                style={{
                  position: !isSlide2 ? 'absolute' : 'relative',
                  top: 0,
                  left: 0,
                  right: 0,
                  transform: !isSlide2 ? 'translateY(40px)' : 'translateY(0)',
                  opacity: !isSlide2 ? 0 : 1,
                  pointerEvents: !isSlide2 ? 'none' : 'auto',
                }}
              >
                <p className="text-2xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.25] tracking-tight">
                  <CharacterScrubText
                    text="CareerLift is built on honesty, openness, mutual respect and support, win-win partnerships, and a deep commitment to career growth, transparency, and innovation."
                    progress={slide2CharProgress}
                    activeColor="#212322"
                    mutedColor="rgba(33, 35, 34, 0.22)"
                  />
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Sub-paragraph — matching Nixtio's .mission-text__bottom with smooth scroll reveal */}
        <div
          className="w-full max-w-7xl mx-auto pt-8 border-t border-slate-200/90 flex flex-col sm:flex-row justify-between gap-6 text-base sm:text-lg lg:text-[1.25rem] leading-[1.5] tracking-tight transition-all duration-300 ease-out"
          style={{
            opacity: 0.35 + Math.min(1, scrollProgress * 1.8) * 0.65,
            transform: `translateY(${(1 - Math.min(1, scrollProgress * 2.0)) * 6}px)`,
          }}
        >
          <p className="font-bold text-[#212322] max-w-lg transition-colors duration-300" style={{ color: scrollProgress > 0.15 ? '#212322' : 'rgba(33, 35, 34, 0.45)' }}>
            Overall, the geography of our members spans more than 50 states and international hubs.
          </p>
          <p className="max-w-2xl font-medium transition-colors duration-300" style={{ color: scrollProgress > 0.25 ? '#545859' : 'rgba(84, 88, 89, 0.45)' }}>
            This means that in every key market, CareerLift members have “their person” — across high-impact tech, design, engineering, and leadership roles, ready to connect.
          </p>
        </div>

      </div>
    </section>
  );
};

export default MissionShowcaseSection;
