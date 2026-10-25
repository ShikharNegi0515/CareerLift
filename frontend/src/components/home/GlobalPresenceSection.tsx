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
  { id: 'pin1', num: 15, top: '42.5%', left: '27.2%', name: 'Canada' },
  { id: 'pin2', num: 7, top: '48.2%', left: '29.8%', name: 'USA' },
  { id: 'pin3', num: 67, top: '44.5%', left: '45.8%', name: 'Spain & Portugal' },
  { id: 'pin4', num: 57, top: '39.8%', left: '49.2%', name: 'France & Central Europe' },
  { id: 'pin5', num: 89, top: '33.5%', left: '51.0%', name: 'Poland & Northern Europe' },
  { id: 'pin6', num: 966, top: '36.5%', left: '54.8%', name: 'Ukraine' },
  { id: 'pin7', num: 9, top: '47.5%', left: '56.5%', name: 'Turkey' },
  { id: 'pin8', num: 67, top: '57.8%', left: '62.5%', name: 'UAE (Dubai)' },
];

const CITY_PINS = [
  { id: 'canada1', top: '39.5%', left: '28.5%' },
  { id: 'usa1', top: '44.8%', left: '30.2%' },
  { id: 'spain1', top: '45.2%', left: '45.0%' },
  { id: 'spain2', top: '46.8%', left: '44.6%' },
  { id: 'portugal1', top: '47.2%', left: '43.5%' },
  { id: 'france1', top: '41.8%', left: '47.2%' },
  { id: 'france2', top: '43.0%', left: '48.0%' },
  { id: 'poland1', top: '35.8%', left: '50.6%' },
  { id: 'poland2', top: '37.2%', left: '51.8%' },
  { id: 'czech1', top: '38.5%', left: '50.2%' },
  { id: 'ukraine1', top: '36.2%', left: '53.5%' },
  { id: 'ukraine2', top: '38.0%', left: '54.2%' },
  { id: 'ukraine3', top: '37.5%', left: '55.5%' },
  { id: 'ukraine4', top: '39.0%', left: '56.0%' },
  { id: 'turkey1', top: '44.5%', left: '56.0%' },
  { id: 'uae1', top: '55.5%', left: '62.2%' },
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

  // ─── PHASE 1: Cards tilt & fly into world map (0.0 → 0.25)
  const tiltRaw = remap(scrollProgress, 0.0, 0.25);
  const tiltEased = easeInOutQuart(tiltRaw);

  const rotationX = lerp(0, 48, tiltEased);
  const cardsTranslateY = lerp(0, 260, easeInQuart(tiltRaw));
  const cardsScale = lerp(1, 0.55, easeInQuart(tiltRaw));
  const cardsTranslateZ = lerp(0, 120, tiltEased);
  const cardsOpacity = lerp(1, 0, clamp01(remap(scrollProgress, 0.16, 0.25)));

  // ─── PHASE 2: Map rises up (0.18 → 0.38)
  const mapRaw = remap(scrollProgress, 0.18, 0.38);
  const mapEased = easeOutCubic(mapRaw);
  const mapTranslateY = lerp(100, 0, mapEased);
  const mapOpacity = lerp(0, 1, mapEased);

  // Text 1: "10 countries" (in: 0.28→0.44, out: 0.48→0.56)
  const t1In = easeOutCubic(remap(scrollProgress, 0.28, 0.44));
  const t1Out = easeInOutQuart(remap(scrollProgress, 0.48, 0.56));
  const text1Opacity = clamp01(t1In - t1Out);
  const text1Y = lerp(lerp(28, 0, t1In), -20, t1Out);
  const showText1 = text1Opacity > 0.01;

  // Text 2: "33 cities" (in: 0.56→0.70, out: 0.72→0.80)
  const t2In = easeOutCubic(remap(scrollProgress, 0.56, 0.70));
  const t2Out = easeInOutQuart(remap(scrollProgress, 0.72, 0.80));
  const text2Opacity = clamp01(t2In - t2Out);
  const text2Y = lerp(lerp(28, 0, t2In), -20, t2Out);
  const showText2 = text2Opacity > 0.01;

  // City dots (0.50 → 0.64)
  const cityDotsOpacity = clamp01(easeOutCubic(remap(scrollProgress, 0.50, 0.64)));

  // Text 3: Mission statement (in: 0.80→0.94)
  const t3In = easeOutCubic(remap(scrollProgress, 0.80, 0.94));
  const text3Opacity = t3In;
  const text3Y = lerp(40, 0, t3In);
  const showText3 = text3Opacity > 0.01;

  // Count pins & city dots trigger points
  const pinsTriggered = scrollProgress >= 0.62;
  const cityDotsTriggered = scrollProgress >= 0.50;

  return (
    <section
      id="global-presence-section"
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '270vh',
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
            top: '8vh',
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
                10 countries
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
                33 cities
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
                  fontSize: 'clamp(1.6rem, 3.8vw, 3.5rem)',
                  fontWeight: 800,
                  color: '#1a1a1a',
                  lineHeight: 1.15,
                  letterSpacing: '-0.025em',
                  margin: 0,
                  maxWidth: '60rem',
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
            top: '22vh',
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
          <div style={{ position: 'relative', width: '100%', maxWidth: '100vw', aspectRatio: '2.24 / 1', maxHeight: '78vh' }}>
            <img
              src="/images/showcase/map-countries.png"
              alt="World Map"
              style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center top', userSelect: 'none', pointerEvents: 'none', display: 'block' }}
              draggable={false}
            />

            {/* City dots — all animate in at once with CSS timing stagger */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              {CITY_PINS.map((pin, idx) => (
                <div
                  key={pin.id}
                  style={{
                    position: 'absolute',
                    top: pin.top,
                    left: pin.left,
                    width: '0.875rem',
                    height: '0.875rem',
                    borderRadius: '50%',
                    background: '#ea7600',
                    border: '2.5px solid rgba(255,255,255,0.9)',
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 2px 8px rgba(234,118,0,0.5)',
                    pointerEvents: 'none',
                    // Hidden until trigger, then CSS animation fires — no scroll tracking
                    opacity: cityDotsTriggered ? undefined : 0,
                    animation: cityDotsTriggered
                      ? `dot-pop 0.4s cubic-bezier(0.34,1.56,0.64,1) both`
                      : 'none',
                    animationDelay: cityDotsTriggered ? `${idx * 30}ms` : '0ms',
                  }}
                />
              ))}
            </div>

            {/* Count pins — all fire at once on single scroll trigger, CSS stagger */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              {ROMB_PINS.map((pin, idx) => (
                <div
                  key={pin.id}
                  title={`${pin.name}: ${pin.num} members`}
                  className={pinsTriggered ? 'gp-pin-active' : 'gp-pin-hidden'}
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
                    pointerEvents: pinsTriggered ? 'auto' : 'none',
                    zIndex: 5,
                    // CSS animation fires once when pinsTriggered becomes true
                    animation: pinsTriggered
                      ? `pin-pop 0.55s cubic-bezier(0.34,1.56,0.64,1) both`
                      : 'none',
                    // Each pin gets a tiny CSS delay — all complete within 300ms total
                    animationDelay: pinsTriggered ? `${idx * 35}ms` : '0ms',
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
