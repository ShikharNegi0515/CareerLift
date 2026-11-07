import React, { useState, useEffect, useRef } from 'react';

interface TalentItem {
  id: string;
  name: string;
  role: string;
  type: 'mentor' | 'member';
  image: string;
}

const LINE_1_ITEMS: TalentItem[] = [
  { id: '1', name: 'Artur Lupashko', role: 'Founder & CEO, Ribas Hotels', type: 'mentor', image: '/images/mentors/mentor-1.jpg' },
  { id: '2', name: 'Inna Pecherytsia', role: 'HRD at EVA retail chain', type: 'mentor', image: '/images/mentors/mentor-2.jpg' },
  { id: '3', name: 'Dmytro Melnykovych', role: 'Expert & mentor in personnel', type: 'mentor', image: '/images/mentors/mentor-3.jpg' },
  { id: '4', name: 'Yevhen Shahov', role: 'Owner of Age Management System', type: 'mentor', image: '/images/mentors/mentor-4.jpg' },
  { id: '5', name: 'Ihor Lisky', role: 'Chairman of EFI Group', type: 'mentor', image: '/images/mentors/mentor-5.jpg' },
  { id: '6', name: 'Anatolii Amelin', role: 'Director of Ukrainian Institute', type: 'mentor', image: '/images/mentors/mentor-6.jpg' },
  { id: '8', name: 'Taras Panasenko', role: 'Co-founder & CEO Aurora', type: 'mentor', image: '/images/mentors/mentor-8.jpg' },
  { id: '9', name: 'Roman Prokofiev', role: 'Co-founder Jooble', type: 'mentor', image: '/images/mentors/mentor-9.jpg' },
  { id: '10', name: 'Vladyslav Chechotkin', role: 'Co-founder Rozetka', type: 'mentor', image: '/images/mentors/mentor-10.jpg' },
  { id: '11', name: 'Oleksandr Konotopskyi', role: 'CEO Ajax Systems', type: 'mentor', image: '/images/mentors/mentor-11.jpg' },
  { id: '12', name: 'Kateryna Kostereva', role: 'CEO Creatio', type: 'mentor', image: '/images/mentors/mentor-12.jpg' },
];

const LINE_2_ITEMS: TalentItem[] = [
  { id: 'm1', name: 'Nazar Shchavinskyi', role: 'Owner of construction company', type: 'member', image: '/images/mentors/member-1.jpg' },
  { id: 'm2', name: 'Nataliia Yarysh', role: 'Owner of a retail brand', type: 'member', image: '/images/mentors/member-2.jpg' },
  { id: 'm3', name: 'Olha Horkavchuk', role: 'Owner of LLC "Per-e-pilka"', type: 'member', image: '/images/mentors/member-3.jpg' },
  { id: 'm4', name: 'Artem Zakharov', role: 'Member of business community', type: 'member', image: '/images/mentors/member-4.jpg' },
  { id: 'm5', name: 'Sofiia Biletska', role: 'Owner of LLC "Gol"', type: 'member', image: '/images/mentors/member-5.jpg' },
  { id: 'm6', name: 'Tetiana Pan', role: 'Founder of consulting company', type: 'member', image: '/images/mentors/member-6.jpg' },
  { id: 'm7', name: 'Volodymyr Klymenko', role: 'Partner at Capital Investment', type: 'member', image: '/images/mentors/member-7.jpg' },
  { id: 'm8', name: 'Yuliia Samoilova', role: 'CEO of FinTech Alliance', type: 'member', image: '/images/mentors/member-8.jpg' },
  { id: 'm9', name: 'Serhii Voitovych', role: 'Director at Global Logistics', type: 'member', image: '/images/mentors/member-9.jpg' },
  { id: 'm10', name: 'Anna Melnyk', role: 'Lead Architect & Designer', type: 'member', image: '/images/mentors/member-10.jpg' },
  { id: 'm11', name: 'Denys Sydorenko', role: 'CTO of Cloud Solutions', type: 'member', image: '/images/mentors/member-11.jpg' },
  { id: 'm12', name: 'Iryna Polishchuk', role: 'Managing Partner at Legal Aid', type: 'member', image: '/images/mentors/member-12.jpg' },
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


function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeInQuart(t: number): number {
  return t * t * t * t;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function remap(v: number, inMin: number, inMax: number): number {
  return clamp01((v - inMin) / (inMax - inMin));
}

export default function GlobalPresenceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ── Smooth scroll: raw target in ref, lerped display value in state ──
  // Instead of snapping to raw scroll on every event, we glide toward it
  // at ~8% per frame (~60fps), giving the signature momentum feel.
  const rawProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hoveredPin, setHoveredPin] = useState<HubPin | null>(null);

  const lastTimeRef = useRef<number>(0);
  const isRunningRef = useRef<boolean>(false);

  useEffect(() => {
    const tick = (now: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = now;

      const target = rawProgressRef.current;
      const current = smoothProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.00005) {
        smoothProgressRef.current = target;
        setScrollProgress(target);
        isRunningRef.current = false;
        lastTimeRef.current = 0;
        return;
      }

      // Smooth cinema damping (responsive and fluid on both desktop and mobile)
      const isMob = window.innerWidth < 768;
      const decay = 1 - Math.exp((isMob ? -16.0 : -10.0) * dt);
      const unclampedNext = current + diff * decay;
      const step = unclampedNext - current;
      const maxChange = isMob ? 0.15 : 0.08;
      const clampedStep = Math.max(-maxChange, Math.min(maxChange, step));
      const next = isMob ? unclampedNext : (current + clampedStep);

      smoothProgressRef.current = next;
      setScrollProgress(next);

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
  }, []);

  // ─── PHASE 1: Cards showcase & 3D dive into map (0.0 → 0.22)
  // Cards remain flat, then tilt smoothly with natural perspective dive
  const tiltRaw = remap(scrollProgress, 0.04, 0.22);
  const tiltEased = easeInOutQuart(tiltRaw);

  const rotationX = lerp(0, 52, tiltEased);
  const cardsTranslateY = lerp(0, 240, easeInQuart(tiltRaw));
  const cardsScale = lerp(1, 0.58, easeInQuart(tiltRaw));
  const cardsTranslateZ = lerp(0, 100, tiltEased);
  const cardsOpacity = lerp(1, 0, easeInOutQuart(remap(scrollProgress, 0.12, 0.22)));

  // ─── PHASE 2: Map rises up seamlessly as cards dissolve (0.14 → 0.28)
  const mapRaw = remap(scrollProgress, 0.14, 0.28);
  const mapEased = easeOutCubic(mapRaw);
  const mapTranslateY = lerp(70, 0, mapEased);
  const mapScale = lerp(0.96, 1.0, mapEased);
  const mapOpacity = lerp(0, 1, mapEased);

  // Text 1: "50 states"
  // Crossfades in naturally as map settles (0.22→0.30), stable hold (0.30→0.46), fades out (0.46→0.53)
  const t1In = easeOutCubic(remap(scrollProgress, 0.22, 0.30));
  const t1Out = easeInOutQuart(remap(scrollProgress, 0.46, 0.53));
  const text1Opacity = clamp01(t1In - t1Out);
  const text1Y = lerp(lerp(20, 0, t1In), -18, t1Out);
  const showText1 = text1Opacity > 0.005;

  // Text 2: "8 regional hubs"
  // Transitions in smoothly (0.50→0.58), hold time (0.58→0.78), fades out (0.78→0.85)
  const t2In = easeOutCubic(remap(scrollProgress, 0.50, 0.58));
  const t2Out = easeInOutQuart(remap(scrollProgress, 0.78, 0.85));
  const text2Opacity = clamp01(t2In - t2Out);
  const text2Y = lerp(lerp(20, 0, t2In), -18, t2Out);
  const showText2 = text2Opacity > 0.005;

  // Text 3: Mission statement (0.84 → 0.92, stays visible until exit)
  const t3In = easeOutCubic(remap(scrollProgress, 0.84, 0.92));
  const text3Opacity = t3In;
  const text3Y = lerp(24, 0, t3In);
  const showText3 = text3Opacity > 0.005;

  // ─── MAP STATES & PINS INTERACTION ───
  // Dark highlighted hub states crossfade smoothly when transitioning to "8 regional hubs" (0.48 → 0.60)
  const hubStatesOpacity = clamp01(easeOutCubic(remap(scrollProgress, 0.48, 0.60)));

  // Pointers (dots for the 8 cities): Appear with "8 regional hubs" (0.50 → 0.84)
  const pointersTriggered = scrollProgress >= 0.50 && scrollProgress < 0.85;
  const pointersFade = remap(scrollProgress, 0.81, 0.85);
  const pointersOpacity = clamp01((1 - pointersFade));

  // Count number badges: Appear in final stage (Mission statement, >= 0.84)
  const numberPinsTriggered = scrollProgress >= 0.84;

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
          willChange: 'transform',
        }}
      >
        {/* Radial gradient overlay */}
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
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              zIndex: 40,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(8px)',
              padding: '4px 8px',
              borderRadius: '9999px',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            <button
              onClick={() => {
                if (!containerRef.current) return;
                const top = containerRef.current.offsetTop;
                window.scrollTo({ top: top + 10, behavior: 'smooth' });
              }}
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: scrollProgress < 0.25 ? '#00a7b5' : '#cbd5e1',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
              aria-label="View Talent Cards"
            />
            <button
              onClick={() => {
                if (!containerRef.current) return;
                const total = containerRef.current.offsetHeight - window.innerHeight;
                window.scrollTo({ top: containerRef.current.offsetTop + total * 0.45, behavior: 'smooth' });
              }}
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: scrollProgress >= 0.25 && scrollProgress < 0.8 ? '#00a7b5' : '#cbd5e1',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
              aria-label="View Map & Hubs"
            />
            <button
              onClick={() => {
                if (!containerRef.current) return;
                const total = containerRef.current.offsetHeight - window.innerHeight;
                window.scrollTo({ top: containerRef.current.offsetTop + total * 0.95, behavior: 'smooth' });
              }}
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: scrollProgress >= 0.8 ? '#00a7b5' : '#cbd5e1',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
              aria-label="View Mission & Network"
            />
          </div>
        )}

        {/* ── TEXT BLOCK ── */}
        <div
          style={{
            position: 'absolute',
            top: isMobile ? '12vh' : '5vh',
            left: 0,
            right: 0,
            zIndex: 30,
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          {showText1 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: text1Opacity,
                transform: `translateY(${text1Y}px)`,
              }}
            >
              <p style={{ fontSize: 'clamp(0.9rem, 1.4vw, 1.15rem)', color: '#6b7280', fontWeight: 500, marginBottom: '0.35rem' }}>
                Official Board chapters
              </p>
              <h2 style={{ fontSize: isMobile ? 'clamp(2.75rem, 8.5vw, 4rem)' : 'clamp(3.5rem, 9vw, 7.5rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.0, letterSpacing: '-0.03em', margin: 0 }}>
                50 states
              </h2>
            </div>
          )}

          {showText2 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: text2Opacity,
                transform: `translateY(${text2Y}px)`,
              }}
            >
              <p style={{ fontSize: 'clamp(0.9rem, 1.4vw, 1.15rem)', color: '#6b7280', fontWeight: 500, marginBottom: '0.35rem' }}>
                Official Board chapters
              </p>
              <h2 style={{ fontSize: isMobile ? 'clamp(2.5rem, 8vw, 3.75rem)' : 'clamp(3.5rem, 9vw, 7.5rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.0, letterSpacing: '-0.03em', margin: 0 }}>
                8 regional hubs
              </h2>
            </div>
          )}

          {showText3 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: isMobile ? '0 1rem' : '0 2rem',
                opacity: text3Opacity,
                transform: `translateY(${text3Y}px)`,
              }}
            >
              <h2
                style={{
                  fontSize: isMobile ? 'clamp(1.1rem, 4vw, 1.35rem)' : 'clamp(1.35rem, 2.5vw, 2.35rem)',
                  fontWeight: 800,
                  color: '#1a1a1a',
                  lineHeight: 1.3,
                  letterSpacing: '-0.02em',
                  margin: 0,
                  maxWidth: '52rem',
                  textAlign: 'center',
                }}
              >
                Board brings together 1,900+ experienced entrepreneurs across all industries and market niches, united by shared values, trust, and equality.
              </h2>
            </div>
          )}
        </div>

        {/* ── 3D CARD ROWS ── */}
        {cardsOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 20,
              opacity: cardsOpacity,
              pointerEvents: cardsOpacity < 0.05 ? 'none' : 'auto',
              perspective: '1100px',
              perspectiveOrigin: '50% 50%',
              willChange: 'opacity',
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                transform: `rotateX(${rotationX}deg) scale(${cardsScale}) translateY(${cardsTranslateY}px) translateZ(${cardsTranslateZ}px)`,
                transformOrigin: '50% 0%',
                transformStyle: 'preserve-3d',
                willChange: 'transform',
              }}
            >
              {/* Row 1 — scrolls left */}
              <div style={{ width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)' }}>
                <div
                  className="hover:[animation-play-state:paused]"
                  style={{ display: 'flex', width: 'max-content', animation: 'marquee-left 42s linear infinite', gap: '1.25rem', alignItems: 'stretch', willChange: 'transform' }}
                >
                  {[...LINE_1_ITEMS, ...LINE_1_ITEMS].map((item, idx) => (
                    <div key={`r1-${item.id}-${idx}`} className="gp-card">
                      <img src={item.image} alt={item.name} loading="lazy" decoding="async" className="gp-card-photo" />
                      <div className="gp-card-badge mentor">Mentor</div>
                      <div className="gp-card-overlay">
                        <div className="gp-card-name">{item.name}</div>
                        <div className="gp-card-role">{item.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 2 — scrolls right */}
              <div style={{ width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)' }}>
                <div
                  className="hover:[animation-play-state:paused]"
                  style={{ display: 'flex', width: 'max-content', animation: 'marquee-right 45s linear infinite', gap: '1.25rem', alignItems: 'stretch', willChange: 'transform' }}
                >
                  {[...LINE_2_ITEMS, ...LINE_2_ITEMS].map((item, idx) => (
                    <div key={`r2-${item.id}-${idx}`} className="gp-card">
                      <img src={item.image} alt={item.name} loading="lazy" decoding="async" className="gp-card-photo" />
                      <div className="gp-card-badge member">Member</div>
                      <div className="gp-card-overlay">
                        <div className="gp-card-name">{item.name}</div>
                        <div className="gp-card-role">{item.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── WORLD MAP ── */}
        <div
          style={{
            position: 'absolute',
            zIndex: 10,
            left: 0,
            right: 0,
            top: isMobile ? '0' : '25vh',
            bottom: 0,
            display: 'flex',
            alignItems: isMobile ? 'center' : 'flex-start',
            justifyContent: 'center',
            paddingTop: isMobile ? '12vh' : '0',
            opacity: mapOpacity,
            transform: `translateY(${mapTranslateY}px) scale(${mapScale})`,
            pointerEvents: 'none',
            willChange: 'opacity, transform',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: isMobile ? '94vw' : 'min(80vw, calc(65vh * 959 / 593))',
              aspectRatio: '959 / 593',
            }}
          >
            {/* 1. Base USA Map (All states neutral) */}
            <img
              src="/images/showcase/usa-map.svg"
              alt="USA Map"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'fill',
                userSelect: 'none',
                pointerEvents: 'none',
                display: 'block',
                filter: 'drop-shadow(0 16px 36px rgba(100, 116, 139, 0.12))',
              }}
              draggable={false}
            />

            {/* 2. Highlighted Hub States Overlay (Continuous fluid crossfade) */}
            <img
              src="/images/showcase/usa-map-hubs.svg"
              alt="USA Map Hubs Highlighted"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'fill',
                userSelect: 'none',
                pointerEvents: 'none',
                display: 'block',
                opacity: hubStatesOpacity,
                zIndex: 2,
                willChange: 'opacity',
              }}
              draggable={false}
            />

            {/* 3. Unified Hub Pins (Smooth transition from dot to number badge with 0 position jump) */}
            {/* 3. Unified Hub Pins — zero-size anchor so translate never shifts */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6 }}>
              {ROMB_PINS.map((pin) => {
                const isHovered = hoveredPin?.id === pin.id;
                return (
                  <div
                    key={pin.id}
                    style={{
                      position: 'absolute',
                      top: pin.top,
                      left: pin.left,
                      width: 0,
                      height: 0,
                      pointerEvents: 'none',
                      zIndex: isHovered ? 25 : 6,
                    }}
                  >
                    {/* Small Dot — active during '8 regional hubs', centered via its own translate */}
                    <div
                      style={{
                        position: 'absolute',
                        width: '24px',
                        height: '24px',
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: pointersTriggered && !numberPinsTriggered ? pointersOpacity : 0,
                        scale: pointersTriggered && !numberPinsTriggered ? '1' : '0',
                        transition: 'opacity 0.28s ease, scale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        pointerEvents: 'none',
                      }}
                    >
                      {/* Ambient radar ping ring */}
                      {pointersTriggered && !numberPinsTriggered && (
                        <div className="hub-radar-ring" style={{ animationDelay: `${(pin.id % 4) * 0.45}s` }} />
                      )}
                      <img
                        src="/images/showcase/pin-map.svg"
                        alt={`${pin.city}, ${pin.state}`}
                        style={{
                          width: '18px',
                          height: '18px',
                          display: 'block',
                          filter: 'drop-shadow(0 0 8px rgba(234, 118, 0, 0.8))',
                        }}
                      />
                    </div>

                    {/* Big Number Badge — position absolute with its own translate so scale never shifts anchor */}
                    <div
                      className={numberPinsTriggered && !isHovered ? 'gp-number-badge-glow' : ''}
                      style={{
                        position: 'absolute',
                        width: '2.85rem',
                        height: '2.85rem',
                        transform: isHovered
                          ? 'translate(-50%, -50%) scale(1.18)'
                          : numberPinsTriggered
                            ? 'translate(-50%, -50%) scale(1)'
                            : 'translate(-50%, -50%) scale(0)',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #f09020 0%, #ea7600 50%, #d96800 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                        letterSpacing: '-0.02em',
                        boxShadow: isHovered
                          ? '0 0 28px rgba(234,118,0,0.85), 0 0 0 4px rgba(255,255,255,0.9)'
                          : '0 0 16px rgba(234,118,0,0.6), 0 0 4px rgba(0,0,0,0.15)',
                        cursor: 'pointer',
                        pointerEvents: numberPinsTriggered ? 'auto' : 'none',
                        opacity: numberPinsTriggered ? 1 : 0,
                        transition: 'transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.28s ease, box-shadow 0.25s ease',
                      }}
                      onMouseEnter={() => setHoveredPin(pin)}
                      onMouseLeave={() => setHoveredPin(null)}
                    >
                      {pin.num}

                      {/* Premium floating glass tooltip */}
                      {isHovered && (
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 'calc(100% + 10px)',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: 'rgba(15, 23, 42, 0.94)',
                            backdropFilter: 'blur(10px)',
                            WebkitBackdropFilter: 'blur(10px)',
                            color: '#ffffff',
                            padding: '0.45rem 0.85rem',
                            borderRadius: '0.625rem',
                            fontSize: '0.78rem',
                            lineHeight: 1.35,
                            whiteSpace: 'nowrap',
                            boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            pointerEvents: 'none',
                            zIndex: 30,
                            textAlign: 'center',
                            animation: 'fadeSlideUp 0.18s ease-out forwards',
                          }}
                        >
                          <div style={{ fontWeight: 700, letterSpacing: '-0.01em', color: '#fff' }}>
                            {pin.city}, <span style={{ color: '#fdba74' }}>{pin.state}</span>
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px', fontWeight: 500 }}>
                            <strong style={{ color: '#38bdf8' }}>{pin.num.toLocaleString()}</strong> active members
                          </div>
                          {/* Tooltip caret */}
                          <div
                            style={{
                              position: 'absolute',
                              top: '100%',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: 0,
                              height: 0,
                              borderLeft: '5px solid transparent',
                              borderRight: '5px solid transparent',
                              borderTop: '5px solid rgba(15, 23, 42, 0.94)',
                            }}
                          />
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
