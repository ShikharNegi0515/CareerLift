'use client';

import React, { useEffect, useRef } from 'react';

interface ParticleBackgroundProps {
  particleColor?: string; // RGB values, e.g. "0, 225, 240"
  lineColor?: string;     // RGB values, e.g. "56, 189, 248"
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
  particleColor = '0, 225, 240',
  lineColor = '56, 189, 248',
  particleCount = 50,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const mouse: { x: number | null; y: number | null } = { x: null, y: null };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width  = rect ? rect.width : window.innerWidth;
      canvas.height = rect ? rect.height : window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      r:  Math.random() * 2 + 1,
    }));

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      // Calculate mouse coordinates relative to the canvas
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Allow line attachment if mouse is within or slightly outside the canvas area
      if (x >= -40 && x <= rect.width + 40 && y >= -40 && y <= rect.height + 40) {
        mouse.x = x;
        mouse.y = y;
      } else {
        mouse.x = null;
        mouse.y = null;
      }
    };
    const onMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Move & draw particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${particleColor}, 0.5)`;
        ctx.fill();
      });

      // Lines between nearby particles + lines to cursor (from your portfolio)
      for (let i = 0; i < particles.length; i++) {
        // Particle-to-particle connections
        for (let j = i + 1; j < particles.length; j++) {
          const dx   = particles[i].x - particles[j].x;
          const dy   = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${lineColor}, ${1 - dist / 120})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }

        // Draw lines connecting particles to cursor (portfolio style)
        if (mouse.x !== null && mouse.y !== null) {
          const dx   = particles[i].x - mouse.x;
          const dy   = particles[i].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${particleColor}, ${(1 - dist / 150) * 0.6})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [particleColor, lineColor, particleCount]);

  return (
    <canvas
      ref={canvasRef}
      className={`particle-canvas pointer-events-none absolute inset-0 z-0 ${className}`}
      style={{
        width: '100%',
        height: '100%',
        opacity: 0.65,
      }}
    />
  );
};

export default ParticleBackground;
