import { useEffect, useRef } from 'react';

const ParticleCanvas = ({ intensity = 1 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId;
    let width = 0;
    let height = 0;
    let particles = [];
    let startTime = performance.now();
    const pointer = { x: 0, y: 0, active: false };

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const easeOutExpo = (value) => (value === 1 ? 1 : 1 - 2 ** (-10 * value));

    const createParticle = (index) => {
      const lane = index % 7;
      const targetX = width * (0.16 + Math.random() * 0.68);
      const targetY = height * (0.18 + Math.random() * 0.62);
      const startFromLeft = Math.random() > 0.5;

      return {
        x: startFromLeft ? -120 - Math.random() * width * 0.4 : width + 120 + Math.random() * width * 0.4,
        y: height * (0.12 + Math.random() * 0.78),
        targetX,
        targetY,
        size: 0.7 + Math.random() * (lane === 0 ? 2.2 : 1.6),
        speed: 0.014 + Math.random() * 0.026,
        drift: Math.random() * Math.PI * 2,
        delay: Math.random() * 1.8,
        alpha: 0.24 + Math.random() * 0.68,
        hue: 38 + Math.random() * 16,
        trail: 0.15 + Math.random() * 0.45,
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = reducedMotion ? 90 : clamp(Math.floor((width * height) / 1450), 260, 980);
      particles = Array.from({ length: Math.floor(density * intensity) }, (_, index) =>
        createParticle(index),
      );
    };

    const handlePointerMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const drawParticle = (particle, elapsed) => {
      const progress = clamp((elapsed - particle.delay) / 3.4, 0, 1);
      const reveal = easeOutExpo(progress);
      const idle = clamp((elapsed - 4) / 8, 0, 1);
      const wave = Math.sin(elapsed * 0.75 + particle.drift);
      const waveY = Math.cos(elapsed * 0.55 + particle.drift);
      const targetX = particle.targetX + wave * (28 - reveal * 18) + Math.sin(elapsed + particle.drift) * idle * 24;
      const targetY = particle.targetY + waveY * (18 - reveal * 10) + Math.cos(elapsed * 0.7 + particle.drift) * idle * 16;

      let repelX = 0;
      let repelY = 0;

      if (pointer.active && !reducedMotion) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 150 && distance > 0.01) {
          const force = (150 - distance) / 150;
          repelX = (dx / distance) * force * 3.8;
          repelY = (dy / distance) * force * 3.8;
        }
      }

      particle.x += (targetX - particle.x) * (particle.speed + reveal * 0.045) + repelX;
      particle.y += (targetY - particle.y) * (particle.speed + reveal * 0.035) + repelY;

      const glow = particle.size * (2.2 + reveal * 1.5);
      const alpha = particle.alpha * (0.22 + reveal * 0.78) * (0.82 + Math.sin(elapsed * 1.6 + particle.drift) * 0.18);
      const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, glow);
      gradient.addColorStop(0, `hsla(${particle.hue}, 74%, 78%, ${alpha})`);
      gradient.addColorStop(0.45, `hsla(${particle.hue}, 64%, 54%, ${alpha * 0.55})`);
      gradient.addColorStop(1, `hsla(${particle.hue}, 60%, 42%, 0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, glow, 0, Math.PI * 2);
      ctx.fill();

      if (particle.trail > 0.35 && !reducedMotion) {
        ctx.strokeStyle = `hsla(${particle.hue}, 70%, 68%, ${alpha * 0.18})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - wave * 24, particle.y - waveY * 12);
        ctx.stroke();
      }
    };

    const drawRevealVeil = (elapsed) => {
      const sweep = (Math.sin(elapsed * 0.35) + 1) / 2;
      const gradient = ctx.createLinearGradient(width * (sweep - 0.35), 0, width * (sweep + 0.35), height);

      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.45, 'rgba(214,180,104,0.08)');
      gradient.addColorStop(0.5, 'rgba(255,244,210,0.22)');
      gradient.addColorStop(0.55, 'rgba(214,180,104,0.08)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    };

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';

      particles.forEach((particle) => drawParticle(particle, elapsed));
      drawRevealVeil(elapsed);

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerleave', handlePointerLeave);

    resize();
    startTime = performance.now();
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};

export default ParticleCanvas;
