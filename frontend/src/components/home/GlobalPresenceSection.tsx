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

const ROMB_PINS = [
  { id: 'pin1', num: 480, top: '31.2%', left: '88.1%', name: 'New York Metro' },
  { id: 'pin2', num: 360, top: '40.1%', left: '8.1%',  name: 'San Francisco & Bay Area' },
  { id: 'pin3', num: 240, top: '57.0%', left: '12.3%', name: 'Los Angeles & SoCal' },
  { id: 'pin4', num: 190, top: '34.6%', left: '63.8%', name: 'Chicago & Midwest' },
  { id: 'pin5', num: 285, top: '73.4%', left: '52.1%', name: 'Austin & Texas' },
  { id: 'pin6', num: 140, top: '9.8%',  left: '11.5%', name: 'Seattle & Pacific NW' },
  { id: 'pin7', num: 110, top: '88.0%', left: '82.9%', name: 'Miami & South Florida' },
  { id: 'pin8', num: 155, top: '42.5%', left: '83.6%', name: 'Washington, DC Metro' },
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

  // ── Smooth scroll: raw target in ref, lerped display value in state ──
  // Instead of snapping to raw scroll on every event, we glide toward it
  // at ~8% per frame (~60fps), giving the signature momentum feel.
  const rawProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const tick = () => {
      const target = rawProgressRef.current;
      const current = smoothProgressRef.current;
      const diff = target - current;
      // Stop the loop when close enough (saves CPU)
      if (Math.abs(diff) < 0.0001) {
        smoothProgressRef.current = target;
        setScrollProgress(target);
        return;
      }
      // Lerp factor 0.085 = smooth gliding with immediate reverse responsiveness
      const next = current + diff * 0.085;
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
      // Kick off the RAF loop (idempotent — only one runs at a time)
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // ─── PHASE 1: Cards tilt & fly into world map (0.0 → 0.22)
  const tiltRaw = remap(scrollProgress, 0.0, 0.22);
  const tiltEased = easeInOutQuart(tiltRaw);

  const rotationX = lerp(0, 48, tiltEased);
  const cardsTranslateY = lerp(0, 260, easeInQuart(tiltRaw));
  const cardsScale = lerp(1, 0.55, easeInQuart(tiltRaw));
  const cardsTranslateZ = lerp(0, 120, tiltEased);
  const cardsOpacity = lerp(1, 0, clamp01(remap(scrollProgress, 0.14, 0.22)));

  // ─── PHASE 2: Map rises up (0.16 → 0.32)
  const mapRaw = remap(scrollProgress, 0.16, 0.32);
  const mapEased = easeOutCubic(mapRaw);
  const mapTranslateY = lerp(100, 0, mapEased);
  const mapOpacity = lerp(0, 1, mapEased);

  // Text 1: "50 states"
  // Fades in gently (0.24→0.35), HOLDS visible (0.35→0.48), fades out (0.48→0.55)
  const t1In = easeOutCubic(remap(scrollProgress, 0.24, 0.35));
  const t1Out = easeInOutQuart(remap(scrollProgress, 0.48, 0.55));
  const text1Opacity = clamp01(t1In - t1Out);
  const text1Y = lerp(lerp(24, 0, t1In), -16, t1Out);
  const showText1 = text1Opacity > 0.01;

  // Text 2: "8 regional hubs"
  // Fades in gently (0.54→0.64), HOLDS visible for ~14% of scroll (0.64→0.78), fades out (0.78→0.85)
  const t2In = easeOutCubic(remap(scrollProgress, 0.54, 0.64));
  const t2Out = easeInOutQuart(remap(scrollProgress, 0.78, 0.85));
  const text2Opacity = clamp01(t2In - t2Out);
  const text2Y = lerp(lerp(24, 0, t2In), -16, t2Out);
  const showText2 = text2Opacity > 0.01;

  // Text 3: Mission statement (in: 0.85→0.95)
  const t3In = easeOutCubic(remap(scrollProgress, 0.85, 0.95));
  const text3Opacity = t3In;
  const text3Y = lerp(32, 0, t3In);
  const showText3 = text3Opacity > 0.01;

  // ─── MAP STATES & PINS INTERACTION ───
  // Dark highlighted hub states crossfade in when transitioning to "8 regional hubs" (0.52 → 0.64)
  const hubStatesOpacity = clamp01(easeOutCubic(remap(scrollProgress, 0.52, 0.64)));

  // Pointers (dots for the 8 cities): Appear with "8 regional hubs" (0.54 → 0.82), fade out as number pins pop in
  const pointersTriggered = scrollProgress >= 0.54 && scrollProgress < 0.84;
  const pointersFade = remap(scrollProgress, 0.82, 0.86);
  const pointersOpacity = clamp01((1 - pointersFade));

  // Count number badges: Appear only in the final text stage (Mission statement, >= 0.84)
  const numberPinsTriggered = scrollProgress >= 0.84;

  return (
    <section
      id="global-presence-section"
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '320vh',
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

        {/* ── TEXT BLOCK ── */}
        <div
          style={{
            position: 'absolute',
            top: '5vh',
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
              <h2 style={{ fontSize: 'clamp(3.5rem, 9vw, 7.5rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.0, letterSpacing: '-0.03em', margin: 0 }}>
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
              <h2 style={{ fontSize: 'clamp(3.5rem, 9vw, 7.5rem)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.0, letterSpacing: '-0.03em', margin: 0 }}>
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
                padding: '0 2rem',
                opacity: text3Opacity,
                transform: `translateY(${text3Y}px)`,
              }}
            >
              <h2
                style={{
                  fontSize: 'clamp(1.35rem, 2.5vw, 2.35rem)',
                  fontWeight: 800,
                  color: '#1a1a1a',
                  lineHeight: 1.25,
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
        {/*
          KEY FIX for blur:
          - perspective set on PARENT div (not via perspective() in transform string)
          - No willChange on inner elements — prevents premature rasterization
          - No backdrop-filter/filter in this subtree — GPU compositing artifacts
          - translateZ adds depth-dive "flying into map" feel
        */}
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
            // perspective on parent — avoids blur from perspective() in transform
            perspective: '1100px',
            perspectiveOrigin: '50% 50%',
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
              // rotateX = tilt flat, scale = shrink into map, translateY = move down,
              // translateZ = depth dive through screen
              transform: `rotateX(${rotationX}deg) scale(${cardsScale}) translateY(${cardsTranslateY}px) translateZ(${cardsTranslateZ}px)`,
              transformOrigin: '50% 0%',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Row 1 — scrolls left */}
            <div style={{ width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)' }}>
              <div style={{ display: 'flex', width: 'max-content', animation: 'marquee-left 26s linear infinite', gap: '1.25rem', alignItems: 'stretch' }}>
                {[...LINE_1_ITEMS, ...LINE_1_ITEMS, ...LINE_1_ITEMS].map((item, idx) => (
                  <div key={`r1-${item.id}-${idx}`} className="gp-card">
                    <img src={item.image} alt={item.name} loading="eager" className="gp-card-photo" />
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
              <div style={{ display: 'flex', width: 'max-content', animation: 'marquee-right 26s linear infinite', gap: '1.25rem', alignItems: 'stretch' }}>
                {[...LINE_2_ITEMS, ...LINE_2_ITEMS, ...LINE_2_ITEMS].map((item, idx) => (
                  <div key={`r2-${item.id}-${idx}`} className="gp-card">
                    <img src={item.image} alt={item.name} loading="eager" className="gp-card-photo" />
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

        {/* ── WORLD MAP ── */}
        <div
          style={{
            position: 'absolute',
            zIndex: 10,
            left: 0,
            right: 0,
            top: '25vh',
            bottom: 0,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            opacity: mapOpacity,
            transform: `translateY(${mapTranslateY}px)`,
            pointerEvents: 'none',
            willChange: 'opacity, transform',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 'min(80vw, calc(65vh * 959 / 593))',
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

            {/* 2. Dark Highlighted Hub States Overlay (Crossfades in when '8 regional hubs' arrives) */}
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
                transition: 'opacity 0.25s ease-out',
                zIndex: 2,
              }}
              draggable={false}
            />

            {/* 3. Pointers for all 8 cities (Active during '8 regional hubs' text) */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}>
              {ROMB_PINS.map((pin, idx) => (
                <div
                  key={`pointer-${pin.id}`}
                  style={{
                    position: 'absolute',
                    top: pin.top,
                    left: pin.left,
                    transform: 'translate(-50%, -50%)',
                    opacity: pointersTriggered ? pointersOpacity : 0,
                    transition: 'opacity 0.3s ease',
                    pointerEvents: 'none',
                  }}
                >
                  <img
                    src="/images/showcase/pin-map.svg"
                    alt={pin.name}
                    style={{
                      width: '18px',
                      height: '18px',
                      display: 'block',
                      filter: 'drop-shadow(0 2px 6px rgba(234, 118, 0, 0.6))',
                      animation: pointersTriggered ? `dot-pop 0.4s cubic-bezier(0.34,1.56,0.64,1) both` : 'none',
                      animationDelay: `${idx * 40}ms`,
                    }}
                  />
                </div>
              ))}
            </div>

            {/* 4. Count Number Badges — Pop up ONLY when the last text (Mission statement) comes */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6 }}>
              {ROMB_PINS.map((pin, idx) => (
                <div
                  key={pin.id}
                  title={`${pin.name}: ${pin.num} members`}
                  className={numberPinsTriggered ? 'gp-pin-active' : 'gp-pin-hidden'}
                  style={{
                    position: 'absolute',
                    top: pin.top,
                    left: pin.left,
                    width: pin.num >= 100 ? '4rem' : '3.25rem',
                    height: pin.num >= 100 ? '4rem' : '3.25rem',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #f09020 0%, #ea7600 50%, #d96800 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: pin.num >= 1000 ? '0.85rem' : '1rem',
                    letterSpacing: '-0.02em',
                    boxShadow: '0 4px 16px rgba(234,118,0,0.55), 0 1px 4px rgba(0,0,0,0.15)',
                    cursor: 'pointer',
                    pointerEvents: numberPinsTriggered ? 'auto' : 'none',
                    zIndex: 6,
                    animation: numberPinsTriggered
                      ? `pin-pop 0.55s cubic-bezier(0.34,1.56,0.64,1) both`
                      : 'none',
                    animationDelay: numberPinsTriggered ? `${idx * 40}ms` : '0ms',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translate(-50%, -50%) scale(1.12)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translate(-50%, -50%)'; }}
                >
                  {pin.num}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
