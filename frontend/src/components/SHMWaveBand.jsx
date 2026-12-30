import React, { useEffect, useRef } from 'react';

/**
 * Interactive SHM-Style Wave Band
 * Full-width horizontal band of vertical rounded bars oscillating in continuous
 * Simple Harmonic Motion (superposed sinusoidal waves), reacting dynamically
 * to pointer hover/movement with a smooth Gaussian bell-curve ripple and warm
 * cream / saffron-amber highlight on a deep charcoal (#0B0B0D) background.
 */
export default function SHMWaveBand() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let barCount = 0;
    let barEnergy = new Float32Array(0);
    let rafId = null;
    let startTime = performance.now();

    const pointer = {
      x: -1000,
      targetX: -1000,
      active: 0,
      targetActive: 0,
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 640 ? 9 : width < 1024 ? 11 : 13;
      const nextCount = Math.max(28, Math.floor((width - 32) / spacing));
      if (nextCount !== barCount) {
        barCount = nextCount;
        barEnergy = new Float32Array(barCount);
      }
    };

    resize();

    const drawRoundedBar = (x, y, w, h, r) => {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fill();
    };

    const drawFrame = (now) => {
      const t = reducedMotion ? 0 : (now - startTime) * 0.001;

      // Smooth spring damping on pointer tracking
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.active += (pointer.targetActive - pointer.active) * 0.12;

      ctx.clearRect(0, 0, width, height);

      // Subtle warm center horizon rule
      const midY = height * 0.52;
      ctx.fillStyle = 'rgba(250, 247, 240, 0.05)';
      ctx.fillRect(0, midY - 0.5, width, 1);

      const barWidth = width < 640 ? 3 : 3.6;
      const step = barCount > 1 ? (width - 48) / (barCount - 1) : 10;
      const startX = 24;
      const sigma = Math.max(70, Math.min(155, width * 0.12));
      const twoSigmaSq = 2 * sigma * sigma;
      const maxBarHalf = height * 0.39;

      for (let i = 0; i < barCount; i++) {
        const x = startX + i * step;
        const normX = i / Math.max(barCount - 1, 1);

        // Edge taper so waveform fades gracefully near screen edges
        const edgeFade = Math.sin(normX * Math.PI);
        const edgeEnvelope = 0.28 + 0.72 * Math.pow(edgeFade, 0.55);

        // Superposed Simple Harmonic Motion (travelling sinusoidal waves)
        const shm1 = Math.sin(normX * 14.0 - t * 2.1);
        const shm2 = Math.sin(normX * 23.0 + t * 1.45) * 0.55;
        const shm3 = Math.sin(normX * 6.5 - t * 0.85) * 0.35;
        const shmWave = Math.abs(shm1 + shm2 + shm3) / 1.9;

        // Smooth Gaussian bell-curve ripple around cursor
        const dx = x - pointer.x;
        const gauss = pointer.active * Math.exp(-(dx * dx) / twoSigmaSq);
        const ripple =
          gauss * (0.72 + 0.28 * Math.cos(Math.abs(dx) * 0.045 - t * 6.2));

        // Smooth per-bar energy decay
        const targetEnergy = Math.min(1, ripple);
        barEnergy[i] += (targetEnergy - barEnergy[i]) * (targetEnergy > barEnergy[i] ? 0.3 : 0.1);
        const glow = barEnergy[i];

        const baseHalf = (6 + shmWave * 22) * edgeEnvelope;
        const boostHalf = glow * (maxBarHalf - baseHalf * 0.35);
        const halfHeight = Math.min(maxBarHalf, Math.max(3, baseHalf + boostHalf));
        const barHeight = halfHeight * 2;
        const y = midY - halfHeight;

        // Color interpolation: muted warm stone -> warm cream (#FAF7F0) -> saffron/amber (#FFB300)
        const baseAlpha = 0.22 + shmWave * 0.26;
        if (glow > 0.04) {
          const r = Math.round(232 + (255 - 232) * glow);
          const g = Math.round(224 + (192 - 224) * Math.min(1, glow * 0.85));
          const b = Math.round(208 + (74 - 208) * Math.min(1, glow * 0.9));
          const alpha = Math.min(0.98, baseAlpha + glow * 0.72);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;

          if (glow > 0.32) {
            ctx.shadowColor = `rgba(255, 179, 0, ${(glow * 0.45).toFixed(3)})`;
            ctx.shadowBlur = 14 * glow;
          } else {
            ctx.shadowBlur = 0;
          }
        } else {
          ctx.shadowBlur = 0;
          const warmMix = 0.15 + shmWave * 0.35;
          ctx.fillStyle = `rgba(250, 247, 240, ${(baseAlpha * warmMix + 0.14).toFixed(3)})`;
        }

        drawRoundedBar(x - barWidth / 2, y, barWidth, barHeight, barWidth / 2);
      }

      ctx.shadowBlur = 0;

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.targetX = e.clientX - rect.left;
      pointer.targetActive = 1;
    };

    const handlePointerLeave = () => {
      pointer.targetActive = 0;
    };

    const handleTouchMove = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      const rect = container.getBoundingClientRect();
      pointer.targetX = e.touches[0].clientX - rect.left;
      pointer.targetActive = 1;
    };

    const handleTouchEnd = () => {
      pointer.targetActive = 0;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    container.addEventListener('touchstart', handleTouchMove, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    if (reducedMotion) {
      drawFrame(startTime);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('touchstart', handleTouchMove);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Interactive harmonic waveform"
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(112px, 14vw, 152px)',
        backgroundColor: '#0B0B0D',
        borderTop: '1px solid rgba(250, 247, 240, 0.08)',
        overflow: 'hidden',
        cursor: 'crosshair',
        userSelect: 'none',
      }}
    >
      {/* Subtle editorial header caption */}
      <div
        style={{
          position: 'absolute',
          top: '14px',
          left: 0,
          right: 0,
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 2,
          fontSize: '10px',
          letterSpacing: '2.2px',
          textTransform: 'uppercase',
          color: 'rgba(250, 247, 240, 0.42)',
          fontWeight: 600,
        }}
      >
        <span>
          CarCraft <span className="editorial-serif" style={{ fontSize: '13px', letterSpacing: '0.5px', textTransform: 'none', color: '#F5B041' }}>Bharat</span> • Harmonic Pulse
        </span>
        <span className="d-none d-sm-inline">Move cursor across the wave</span>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
    </section>
  );
}
