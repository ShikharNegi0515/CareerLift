import React, { useEffect, useRef } from 'react';

interface ParticleBackgroundProps {
  particleColor?: string; // RGB values, e.g. "124, 58, 237"
  lineColor?: string;     // RGB values, e.g. "6, 182, 212"
  particleCount?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export const ParticleBackground: React.FC<ParticleBackgroundProps> = ({
  particleColor = '56, 189, 248', // Cyan-blue / sky
  lineColor = '129, 140, 248',     // Indigo / violet
  particleCount = 55,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const mouse: { x: number | null; y: number | null } = { x: null, y: null };

    const updateSize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect ? rect.width : window.innerWidth;
      canvas.height = rect ? rect.height : window.innerHeight;
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    // Initialize particles
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      r: Math.random() * 2 + 1,
    }));

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const parent = canvas.parentElement || window;
    parent.addEventListener('mousemove', onMouseMove as EventListener);
    parent.addEventListener('mouseleave', onMouseLeave as EventListener);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Move & draw particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 2 * Math.PI);
        ctx.fillStyle = `rgba(${particleColor}, 0.65)`;
        ctx.fill();
      });

      // Connect particle pairs
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${lineColor}, ${0.5 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        // Connect to mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${particleColor}, ${0.7 * (1 - dist / 150)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
      parent.removeEventListener('mousemove', onMouseMove as EventListener);
      parent.removeEventListener('mouseleave', onMouseLeave as EventListener);
    };
  }, [particleColor, lineColor, particleCount]);

  return (
    <canvas
      ref={canvasRef}
      className={`particle-canvas pointer-events-none absolute inset-0 z-0 ${className}`}
      style={{
        width: '100%',
        height: '100%',
      }}
    />
  );
};

export default ParticleBackground;
