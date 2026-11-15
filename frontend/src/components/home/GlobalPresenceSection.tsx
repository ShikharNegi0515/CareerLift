'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
//  DATA
// ─────────────────────────────────────────────────────────────────────────────

interface TalentItem {
  id: string;
  name: string;
  role: string;
  type: 'mentor' | 'member';
  image: string;
}

const LINE_1_ITEMS: TalentItem[] = [
  { id: '1', name: 'David Kim', role: 'Staff Backend Architect · Global Payments', type: 'mentor', image: '/images/mentors/mentor-1.jpg?v=2' },
  { id: '2', name: 'Elena Rostova', role: 'Staff Product Designer · Design Platforms', type: 'mentor', image: '/images/mentors/mentor-2.jpg?v=2' },
  { id: '3', name: 'Marcus Sterling', role: 'Co-founder & CTO · Seed-Stage AI', type: 'mentor', image: '/images/mentors/mentor-3.jpg?v=2' },
  { id: '4', name: 'Julian Vance', role: 'Founding ML Engineer · AI Dev Tools', type: 'mentor', image: '/images/mentors/mentor-4.jpg?v=2' },
  { id: '5', name: 'Priya Sharma', role: 'Head of Infrastructure · Enterprise FinTech', type: 'mentor', image: '/images/mentors/mentor-5.jpg?v=2' },
  { id: '6', name: 'Alex Rivera', role: 'VP of Engineering · Autonomous Systems', type: 'mentor', image: '/images/mentors/mentor-6.jpg?v=2' },
  { id: '8', name: 'Brian O’Connor', role: 'Principal Security Engineer · Enterprise HR Tech', type: 'mentor', image: '/images/mentors/mentor-8.jpg?v=3' },
  { id: '9', name: 'Michael Zhang', role: 'Staff SRE · Cloud Observability', type: 'mentor', image: '/images/mentors/mentor-9.jpg?v=3' },
  { id: '10', name: 'Aaliyah Washington', role: 'Director of Talent · Tech Accelerator', type: 'mentor', image: '/images/mentors/mentor-10.jpg?v=3' },
  { id: '11', name: 'Lucas Silva', role: 'Lead Systems Architect · Real-Time Analytics', type: 'mentor', image: '/images/mentors/mentor-11.jpg?v=3' },
  { id: '12', name: 'Kavita Patel', role: 'Head of Product · Developer Platforms', type: 'mentor', image: '/images/mentors/mentor-12.jpg?v=3' },
];

const LINE_2_ITEMS: TalentItem[] = [
  { id: 'm1', name: 'Derrick Thorne', role: 'Senior Platform Engineer · Frontier AI Lab', type: 'member', image: '/images/mentors/member-1.jpg?v=3' },
  { id: 'm2', name: 'Hannah Lee', role: 'Lead Growth Product Manager · Spend Mgmt', type: 'member', image: '/images/mentors/member-2.jpg?v=2' },
  { id: 'm3', name: 'Nathalie Dupont', role: 'Lead Frontend Architect · Open-Source DB', type: 'member', image: '/images/mentors/member-3.jpg?v=2' },
  { id: 'm4', name: 'Devon Miller', role: 'Founding Engineer · AI Search Engine', type: 'member', image: '/images/mentors/member-4.jpg?v=2' },
  { id: 'm5', name: 'Sophie Bernard', role: 'Senior iOS Lead · Digital Banking', type: 'member', image: '/images/mentors/member-5.jpg?v=2' },
  { id: 'm6', name: 'Rachel Green', role: 'Product Operations Lead · Internal Tools', type: 'member', image: '/images/mentors/member-6.jpg?v=2' },
  { id: 'm7', name: 'Samuel Cohen', role: 'Staff SRE · Issue Tracking & Infra', type: 'member', image: '/images/mentors/member-7.jpg?v=2' },
  { id: 'm8', name: 'Maya Lin', role: 'Senior Security Architect · Edge Cloud Network', type: 'member', image: '/images/mentors/member-8.jpg?v=2' },
  { id: 'm9', name: 'Tariq Al-Mansoor', role: 'Staff Data Platform Engineer · Data Cloud', type: 'member', image: '/images/mentors/member-9.jpg?v=2' },
  { id: 'm10', name: 'Chloe Jenkins', role: 'Engineering Director · Vector Database', type: 'member', image: '/images/mentors/member-10.jpg?v=2' },
  { id: 'm11', name: 'Mateo Morales', role: 'Founding Protocol Engineer · L1 Blockchain', type: 'member', image: '/images/mentors/member-11.jpg?v=2' },
  { id: 'm12', name: 'Sarah Chen', role: 'Principal AI Researcher · Data & Foundation Models', type: 'member', image: '/images/mentors/member-12.jpg?v=2' },
];

interface HubPin {
  id: string;
  num: number;
  top: string;
  left: string;
  city: string;
  state: string;
  region: string;
}

const ROMB_PINS: HubPin[] = [
  { id: 'pin1', num: 480, top: '34.0%', left: '88.4%', city: 'New York City', state: 'New York', region: 'Northeast' },
  { id: 'pin2', num: 360, top: '42.2%', left: '3.2%', city: 'San Francisco', state: 'California', region: 'Bay Area & West Coast' },
  { id: 'pin3', num: 240, top: '58.4%', left: '8.3%', city: 'Los Angeles', state: 'California', region: 'Southern California' },
  { id: 'pin4', num: 190, top: '35.8%', left: '64.0%', city: 'Chicago', state: 'Illinois', region: 'Midwest' },
  { id: 'pin5', num: 285, top: '79.5%', left: '46.5%', city: 'Austin', state: 'Texas', region: 'Texas & South' },
  { id: 'pin6', num: 140, top: '6.5%', left: '9.5%', city: 'Seattle', state: 'Washington', region: 'Pacific Northwest' },
  { id: 'pin7', num: 110, top: '92.5%', left: '82.5%', city: 'Miami', state: 'Florida', region: 'Southeast' },
  { id: 'pin8', num: 155, top: '42.5%', left: '83.6%', city: 'Washington', state: 'District of Columbia', region: 'Mid-Atlantic' },
];

// ─────────────────────────────────────────────────────────────────────────────
//  SMOOTH MATH HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function easeOutCubic(t: number): number { return 1 - Math.pow(1 - t, 3); }
function easeInOutQuart(t: number): number { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
function easeInQuart(t: number): number { return t * t * t * t; }
function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }
function remap(v: number, inMin: number, inMax: number): number { return clamp01((v - inMin) / (inMax - inMin)); }

// ─────────────────────────────────────────────────────────────────────────────
//  COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function GlobalPresenceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredPin, setHoveredPin] = useState<HubPin | null>(null);

  // ── DOM REFS for Direct Zero-React-Render 140 FPS updates ──
  const cardsWrapRef = useRef<HTMLDivElement>(null);
  const cardsInnerRef = useRef<HTMLDivElement>(null);
  const mapWrapRef = useRef<HTMLDivElement>(null);
  const mapHubsImgRef = useRef<HTMLImageElement>(null);
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const text3Ref = useRef<HTMLDivElement>(null);
  const dot1Ref = useRef<HTMLButtonElement>(null);
  const dot2Ref = useRef<HTMLButtonElement>(null);
  const dot3Ref = useRef<HTMLButtonElement>(null);
  const pinDotRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Physics animation state in refs
  const rawProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const isRunningRef = useRef<boolean>(false);

  // Coarse phase state (only toggles on step crossings)
  const cardsVisibleRef = useRef(true);
  const pointersActiveRef = useRef(false);
  const numberPinsActiveRef = useRef(false);
  const [cardsVisible, setCardsVisible] = useState(true);
  const [pointersActive, setPointersActive] = useState(false);
  const [numberPinsActive, setNumberPinsActive] = useState(false);

  // ── 1. BACKGROUND PRE-DECODE (Warm up GPU textures before user scrolls) ──
  useEffect(() => {
    const allImages = [...LINE_1_ITEMS, ...LINE_2_ITEMS].map(i => i.image);
    // Decode in idle browser callback or microtask
    const idleCallback = window.requestIdleCallback || ((cb: () => void) => setTimeout(cb, 100));
    
    idleCallback(() => {
      allImages.forEach(src => {
        const img = new Image();
        img.src = src;
        if ('decode' in img) {
          img.decode().catch(() => {});
        }
      });
    });
  }, []);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  //  Zero-React-Render Frame Updater (Direct GPU compositor updates)
  // ─────────────────────────────────────────────────────────────────────────
  const applyFrame = useCallback((p: number) => {
    // ── Phase 1: 3D Cards tilt & dive (0.0 → 0.22) ──
    const tiltRaw = remap(p, 0.04, 0.22);
    const tiltEased = easeInOutQuart(tiltRaw);
    const rotationX = lerp(0, 52, tiltEased);
    const cardsTranslateY = lerp(0, 240, easeInQuart(tiltRaw));
    const cardsScale = lerp(1, 0.58, easeInQuart(tiltRaw));
    const cardsTranslateZ = lerp(0, 100, tiltEased);
    const cardsOpacity = lerp(1, 0, easeInOutQuart(remap(p, 0.12, 0.22)));

    const shouldShowCards = cardsOpacity > 0.01;
    if (shouldShowCards !== cardsVisibleRef.current) {
      cardsVisibleRef.current = shouldShowCards;
      setCardsVisible(shouldShowCards);
    }

    if (cardsWrapRef.current) {
      cardsWrapRef.current.style.opacity = String(cardsOpacity);
      cardsWrapRef.current.style.pointerEvents = cardsOpacity < 0.05 ? 'none' : 'auto';
    }
    if (cardsInnerRef.current) {
      cardsInnerRef.current.style.transform =
        `rotateX(${rotationX}deg) scale(${cardsScale}) translateY(${cardsTranslateY}px) translateZ(${cardsTranslateZ}px)`;
    }

    // ── Phase 2: Map rises seamlessly (0.14 → 0.28) ──
    const mapRaw = remap(p, 0.14, 0.28);
    const mapEased = easeOutCubic(mapRaw);
    if (mapWrapRef.current) {
      mapWrapRef.current.style.opacity = String(lerp(0, 1, mapEased));
      mapWrapRef.current.style.transform = `translateY(${lerp(70, 0, mapEased)}px) scale(${lerp(0.96, 1.0, mapEased)})`;
    }
    if (mapHubsImgRef.current) {
      mapHubsImgRef.current.style.opacity = String(clamp01(easeOutCubic(remap(p, 0.48, 0.60))));
    }

    // ── Texts ──
    const t1In = easeOutCubic(remap(p, 0.22, 0.30));
    const t1Out = easeInOutQuart(remap(p, 0.46, 0.53));
    const text1Opacity = clamp01(t1In - t1Out);
    if (text1Ref.current) {
      text1Ref.current.style.opacity = String(text1Opacity);
      text1Ref.current.style.transform = `translateY(${lerp(lerp(20, 0, t1In), -18, t1Out)}px)`;
      text1Ref.current.style.visibility = text1Opacity > 0.005 ? 'visible' : 'hidden';
    }

    const t2In = easeOutCubic(remap(p, 0.50, 0.58));
    const t2Out = easeInOutQuart(remap(p, 0.78, 0.85));
    const text2Opacity = clamp01(t2In - t2Out);
    if (text2Ref.current) {
      text2Ref.current.style.opacity = String(text2Opacity);
      text2Ref.current.style.transform = `translateY(${lerp(lerp(20, 0, t2In), -18, t2Out)}px)`;
      text2Ref.current.style.visibility = text2Opacity > 0.005 ? 'visible' : 'hidden';
    }

    const t3In = easeOutCubic(remap(p, 0.84, 0.92));
    if (text3Ref.current) {
      text3Ref.current.style.opacity = String(t3In);
      text3Ref.current.style.transform = `translateY(${lerp(24, 0, t3In)}px)`;
      text3Ref.current.style.visibility = t3In > 0.005 ? 'visible' : 'hidden';
    }

    // ── Pin States ──
    const pointersTriggered = p >= 0.50 && p < 0.85;
    const numberPinsTriggered = p >= 0.84;
    const pointersOpacity = clamp01(1 - remap(p, 0.81, 0.85));

    if (pointersTriggered !== pointersActiveRef.current) {
      pointersActiveRef.current = pointersTriggered;
      setPointersActive(pointersTriggered);
    }
    if (numberPinsTriggered !== numberPinsActiveRef.current) {
      numberPinsActiveRef.current = numberPinsTriggered;
      setNumberPinsActive(numberPinsTriggered);
    }

    const dotOpacity = pointersTriggered && !numberPinsTriggered ? String(pointersOpacity) : '0';
    const dotTransform = pointersTriggered && !numberPinsTriggered
      ? 'translate(-50%, -50%) scale(1)'
      : 'translate(-50%, -50%) scale(0)';

    for (let i = 0; i < pinDotRefs.current.length; i++) {
      const el = pinDotRefs.current[i];
      if (el) {
        el.style.opacity = dotOpacity;
        el.style.transform = dotTransform;
      }
    }

    // ── Mobile Quick Dots ──
    const ACTIVE = '#00a7b5', INACTIVE = '#cbd5e1';
    if (dot1Ref.current) dot1Ref.current.style.background = p < 0.25 ? ACTIVE : INACTIVE;
    if (dot2Ref.current) dot2Ref.current.style.background = p >= 0.25 && p < 0.8 ? ACTIVE : INACTIVE;
    if (dot3Ref.current) dot3Ref.current.style.background = p >= 0.8 ? ACTIVE : INACTIVE;
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  //  Spring Physics RAF Loop (Independent of screen refresh rate)
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const tick = (now: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = now;

      const target = rawProgressRef.current;
      const current = smoothProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.00003) {
        smoothProgressRef.current = target;
        applyFrame(target);
        isRunningRef.current = false;
        lastTimeRef.current = 0;
        return;
      }

      const isMob = window.innerWidth < 768;
      const decay = 1 - Math.exp((isMob ? -16.0 : -10.0) * dt);
      const next = current + diff * decay;

      smoothProgressRef.current = next;
      applyFrame(next);

      rafRef.current = requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollable = containerRef.current.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;
      rawProgressRef.current = clamp01(-rect.top / totalScrollable);
      if (!isRunningRef.current) {
        isRunningRef.current = true;
        lastTimeRef.current = 0;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafRef.current);
      isRunningRef.current = false;
    };
  }, [applyFrame]);

  return (
    <section
      id="global-presence-section"
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: isMobile ? '160vh' : '460vh',
        background: 'linear-gradient(180deg, #f2f4f7 0%, #eef0f4 100%)',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
          background: 'linear-gradient(160deg, #f5f6fa 0%, #eef0f4 60%, #e9eaef 100%)',
          userSelect: 'none',
        }}
      >
        {/* Radial gradient background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(255,255,255,0.85) 0%, rgba(240,242,248,0.5) 100%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {/* Mobile Quick Stage Indicators */}
        {isMobile && (
          <div
            style={{
              position: 'absolute', top: '1rem', right: '1rem', zIndex: 40,
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(8px)',
              padding: '4px 8px', borderRadius: '9999px',
              border: '1px solid rgba(226, 232, 240, 0.8)', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            <button ref={dot1Ref} onClick={() => { if (!containerRef.current) return; window.scrollTo({ top: containerRef.current.offsetTop + 10, behavior: 'smooth' }); }}
              style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#00a7b5', border: 'none', padding: 0, cursor: 'pointer' }} aria-label="View Talent Cards" />
            <button ref={dot2Ref} onClick={() => { if (!containerRef.current) return; const t = containerRef.current.offsetHeight - window.innerHeight; window.scrollTo({ top: containerRef.current.offsetTop + t * 0.45, behavior: 'smooth' }); }}
              style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#cbd5e1', border: 'none', padding: 0, cursor: 'pointer' }} aria-label="View Map & Hubs" />
            <button ref={dot3Ref} onClick={() => { if (!containerRef.current) return; const t = containerRef.current.offsetHeight - window.innerHeight; window.scrollTo({ top: containerRef.current.offsetTop + t * 0.95, behavior: 'smooth' }); }}
              style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#cbd5e1', border: 'none', padding: 0, cursor: 'pointer' }} aria-label="View Mission & Network" />
          </div>
        )}

        {/* ── TEXT HEADERS ── */}
        <div style={{ position: 'absolute', top: isMobile ? '12vh' : '5vh', left: 0, right: 0, zIndex: 30, textAlign: 'center', pointerEvents: 'none' }}>
          <div ref={text1Ref} style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0, visibility: 'hidden', willChange: 'transform, opacity' }}>
            <p style={{ fontSize: 'clamp(0.9rem, 1.4vw, 1.15rem)', color: '#6b7280', fontWeight: 500, marginBottom: '0.35rem' }}>Nationwide Tech Placements</p>
            <h2 style={{ fontSize: isMobile ? 'clamp(2.75rem, 8.5vw, 4rem)' : 'clamp(3.5rem, 9vw, 7.5rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.0, letterSpacing: '-0.03em', margin: 0 }}>50 states</h2>
          </div>
          <div ref={text2Ref} style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0, visibility: 'hidden', willChange: 'transform, opacity' }}>
            <p style={{ fontSize: 'clamp(0.9rem, 1.4vw, 1.15rem)', color: '#6b7280', fontWeight: 500, marginBottom: '0.35rem' }}>Nationwide Tech Placements</p>
            <h2 style={{ fontSize: isMobile ? 'clamp(2.5rem, 8vw, 3.75rem)' : 'clamp(3.5rem, 9vw, 7.5rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.0, letterSpacing: '-0.03em', margin: 0 }}>8 regional hubs</h2>
          </div>
          <div ref={text3Ref} style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: isMobile ? '0 1rem' : '0 2rem', opacity: 0, visibility: 'hidden', willChange: 'transform, opacity' }}>
            <h2 style={{ fontSize: isMobile ? 'clamp(1.1rem, 4vw, 1.35rem)' : 'clamp(1.35rem, 2.5vw, 2.35rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.3, letterSpacing: '-0.02em', margin: 0, maxWidth: '52rem', textAlign: 'center' }}>
              CareerLift has placed 2,400+ verified engineers, SREs, and product leaders across tier-1 startups and tech enterprises nationwide with 100% pay transparency.
            </h2>
          </div>
        </div>

        {/* ── 3D TALENT CARDS SECTION ── */}
        {cardsVisible && (
          <div
            ref={cardsWrapRef}
            style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              zIndex: 20, opacity: 1, perspective: '1100px', perspectiveOrigin: '50% 50%',
              willChange: 'opacity',
            }}
          >
            <div
              ref={cardsInnerRef}
              style={{
                width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem',
                transformOrigin: '50% 0%', transformStyle: 'preserve-3d', willChange: 'transform',
              }}
            >
              {/* Row 1 — scrolls left (Hardware-accelerated edge gradients instead of heavy mask-image) */}
              <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '6%', background: 'linear-gradient(to right, #f5f6fa, transparent)', zIndex: 5, pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '6%', background: 'linear-gradient(to left, #eef0f4, transparent)', zIndex: 5, pointerEvents: 'none' }} />
                
                <div className="hover:[animation-play-state:paused]" style={{ display: 'flex', width: 'max-content', animation: 'marquee-left 42s linear infinite', gap: '1.25rem', alignItems: 'stretch', willChange: 'transform' }}>
                  {[...LINE_1_ITEMS, ...LINE_1_ITEMS].map((item, idx) => (
                    <div key={`r1-${item.id}-${idx}`} className="gp-card">
                      <img src={item.image} alt={item.name} loading="eager" decoding="async" className="gp-card-photo" />
                      <div className="gp-card-badge mentor">Hiring Lead</div>
                      <div className="gp-card-overlay"><div className="gp-card-name">{item.name}</div><div className="gp-card-role">{item.role}</div></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 2 — scrolls right */}
              <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '6%', background: 'linear-gradient(to right, #f5f6fa, transparent)', zIndex: 5, pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '6%', background: 'linear-gradient(to left, #eef0f4, transparent)', zIndex: 5, pointerEvents: 'none' }} />

                <div className="hover:[animation-play-state:paused]" style={{ display: 'flex', width: 'max-content', animation: 'marquee-right 45s linear infinite', gap: '1.25rem', alignItems: 'stretch', willChange: 'transform' }}>
                  {[...LINE_2_ITEMS, ...LINE_2_ITEMS].map((item, idx) => (
                    <div key={`r2-${item.id}-${idx}`} className="gp-card">
                      <img src={item.image} alt={item.name} loading="eager" decoding="async" className="gp-card-photo" />
                      <div className="gp-card-badge member">Verified Hire</div>
                      <div className="gp-card-overlay"><div className="gp-card-name">{item.name}</div><div className="gp-card-role">{item.role}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── WORLD MAP ── */}
        <div
          ref={mapWrapRef}
          style={{
            position: 'absolute', zIndex: 10, left: 0, right: 0,
            top: isMobile ? '0' : '25vh', bottom: 0,
            display: 'flex', alignItems: isMobile ? 'center' : 'flex-start',
            justifyContent: 'center', paddingTop: isMobile ? '12vh' : '0',
            opacity: 0, transform: 'translateY(70px) scale(0.96)',
            pointerEvents: 'none', willChange: 'opacity, transform',
          }}
        >
          <div style={{ position: 'relative', width: isMobile ? '94vw' : 'min(80vw, calc(65vh * 959 / 593))', aspectRatio: '959 / 593' }}>
            {/* Base USA Map */}
            <img src="/images/showcase/usa-map.svg" alt="USA Map"
              style={{ width: '100%', height: '100%', objectFit: 'fill', userSelect: 'none', pointerEvents: 'none', display: 'block', filter: 'drop-shadow(0 16px 36px rgba(100, 116, 139, 0.12))' }}
              draggable={false} />

            {/* Hub States Overlay */}
            <img ref={mapHubsImgRef} src="/images/showcase/usa-map-hubs.svg" alt="USA Map Hubs Highlighted"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', userSelect: 'none', pointerEvents: 'none', display: 'block', opacity: 0, zIndex: 2, willChange: 'opacity' }}
              draggable={false} />

            {/* Hub Pins */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6 }}>
              {ROMB_PINS.map((pin, pinIdx) => {
                const isHovered = hoveredPin?.id === pin.id;
                return (
                  <div key={pin.id} style={{ position: 'absolute', top: pin.top, left: pin.left, width: 0, height: 0, pointerEvents: 'none', zIndex: isHovered ? 25 : 6 }}>
                    {/* Small Dot */}
                    <div
                      ref={el => { pinDotRefs.current[pinIdx] = el; }}
                      style={{
                        position: 'absolute',
                        width: '24px',
                        height: '24px',
                        transform: 'translate(-50%, -50%) scale(0)',
                        transformOrigin: 'center center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0,
                        transition: 'opacity 0.28s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        pointerEvents: 'none',
                      }}
                    >
                      {pointersActive && !numberPinsActive && (
                        <div className="hub-radar-ring" style={{ animationDelay: `${(pinIdx % 4) * 0.45}s` }} />
                      )}
                      <img src="/images/showcase/pin-map.svg" alt={`${pin.city}, ${pin.state}`}
                        style={{ width: '18px', height: '18px', display: 'block', filter: 'drop-shadow(0 0 8px rgba(234, 118, 0, 0.8))' }} />
                    </div>

                    {/* Big Number Badge */}
                    <div
                      className={numberPinsActive && !isHovered ? 'gp-number-badge-glow' : ''}
                      style={{
                        position: 'absolute', width: '2.85rem', height: '2.85rem',
                        transform: isHovered ? 'translate(-50%, -50%) scale(1.18)' : numberPinsActive ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0)',
                        borderRadius: '50%', background: 'linear-gradient(135deg, #f09020 0%, #ea7600 50%, #d96800 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 700, fontSize: '0.88rem', letterSpacing: '-0.02em',
                        boxShadow: isHovered ? '0 0 28px rgba(234,118,0,0.85), 0 0 0 4px rgba(255,255,255,0.9)' : '0 0 16px rgba(234,118,0,0.6), 0 0 4px rgba(0,0,0,0.15)',
                        cursor: 'pointer', pointerEvents: numberPinsActive ? 'auto' : 'none',
                        opacity: numberPinsActive ? 1 : 0,
                        transition: 'transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.28s ease, box-shadow 0.25s ease',
                      }}
                      onMouseEnter={() => setHoveredPin(pin)}
                      onMouseLeave={() => setHoveredPin(null)}
                    >
                      {pin.num}
                      {isHovered && (
                        <div style={{ position: 'absolute', bottom: 'calc(100% + 10px)', left: '50%', transform: 'translateX(-50%)', background: 'rgba(15, 23, 42, 0.94)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', color: '#ffffff', padding: '0.45rem 0.85rem', borderRadius: '0.625rem', fontSize: '0.78rem', lineHeight: 1.35, whiteSpace: 'nowrap', boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.12)', border: '1px solid rgba(255, 255, 255, 0.12)', pointerEvents: 'none', zIndex: 30, textAlign: 'center', animation: 'fadeSlideUp 0.18s ease-out forwards' }}>
                          <div style={{ fontWeight: 700, letterSpacing: '-0.01em', color: '#fff' }}>{pin.city}, <span style={{ color: '#fdba74' }}>{pin.state}</span></div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px', fontWeight: 500 }}><strong style={{ color: '#38bdf8' }}>{pin.num.toLocaleString()}</strong> placed engineers</div>
                          <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '5px solid rgba(15, 23, 42, 0.94)' }} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
