import React, { useEffect, useRef } from 'react';

// Neve che cade su tutto il sito.
// - Non blocca i clic (pointer-events: none) e sta sotto menu e finestre a schermo intero
// - Fiocchi piccoli e con un leggero contorno, così si vedono anche sugli sfondi chiari
// - Si ferma quando la scheda non è visibile e non parte se il dispositivo ha "riduci animazioni"
export const SnowFall = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = 0;
    let lastTime = 0;

    // Il fiocco viene disegnato una sola volta e poi riutilizzato: molto più leggero per il dispositivo
    const sprite = document.createElement('canvas');
    sprite.width = 32;
    sprite.height = 32;
    const sctx = sprite.getContext('2d');
    sctx.shadowColor = 'rgba(60, 110, 140, 0.65)';
    sctx.shadowBlur = 5;
    sctx.fillStyle = '#ffffff';
    sctx.beginPath();
    sctx.arc(16, 16, 8, 0, Math.PI * 2);
    sctx.fill();

    const createFlake = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -10,
      r: 1 + Math.random() * 1.6,
      speed: 22 + Math.random() * 34,
      sway: 8 + Math.random() * 16,
      freq: 0.5 + Math.random(),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.6 + Math.random() * 0.35,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Meno fiocchi su telefono, più su schermi grandi
      const target = Math.round(Math.min(100, Math.max(32, width / 14)));
      while (flakes.length < target) flakes.push(createFlake(true));
      if (flakes.length > target) flakes = flakes.slice(0, target);
    };

    const frame = (time) => {
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
      lastTime = time;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.speed * dt * (0.55 + f.r / 3);
        f.x += Math.sin((time / 1000) * f.freq + f.phase) * f.sway * dt;

        if (f.y > height + 10) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        const size = f.r * 4;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(frame);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 40,
      }}
    />
  );
};

// Cumuli di neve appoggiati sopra il footer.
// Occupano una striscia propria tra il contenuto e il footer: non coprono mai nessun testo.
export const SnowDrifts = () => (
  <div aria-hidden="true" style={{ lineHeight: 0, marginBottom: '-1px', pointerEvents: 'none' }}>
    <svg
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className="block w-full h-12 md:h-20"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Strato dietro: azzurro tenue, per dare profondità */}
      <path
        d="M0 80 L0 29.9 L6 29.4 L12 28.9 L18 28.6 L24 28.3 L30 28.1 L36 28.0 L42 28.0 L48 28.1 L54 28.2 L60 28.5 L66 28.8 L72 29.2 L78 29.7 L84 30.4 L90 31.1 L96 31.9 L102 32.9 L108 34.0 L114 35.2 L120 33.4 L126 31.3 L132 29.4 L138 27.8 L144 26.5 L150 25.3 L156 24.4 L162 23.6 L168 23.0 L174 22.5 L180 22.2 L186 22.0 L192 22.0 L198 22.1 L204 22.4 L210 22.8 L216 23.4 L222 24.1 L228 25.0 L234 26.1 L240 27.4 L246 28.9 L252 30.6 L258 32.7 L264 35.1 L270 36.7 L276 35.9 L282 35.2 L288 34.5 L294 33.9 L300 33.5 L306 33.0 L312 32.7 L318 32.4 L324 32.2 L330 32.1 L336 32.0 L342 32.0 L348 32.1 L354 32.2 L360 32.4 L366 32.6 L372 32.9 L378 33.3 L384 33.8 L390 34.3 L396 34.9 L402 35.6 L408 36.4 L414 37.3 L420 38.4 L426 39.1 L432 35.6 L438 32.7 L444 30.2 L450 28.1 L456 26.2 L462 24.6 L468 23.2 L474 22.0 L480 21.0 L486 20.2 L492 19.4 L498 18.9 L504 18.5 L510 18.2 L516 18.0 L522 18.0 L528 18.1 L534 18.4 L540 18.7 L546 19.2 L552 19.9 L558 20.7 L564 21.7 L570 22.8 L576 24.1 L582 25.7 L588 27.4 L594 29.4 L600 31.8 L606 34.6 L612 35.6 L618 34.4 L624 33.4 L630 32.6 L636 31.8 L642 31.1 L648 30.4 L654 29.9 L660 29.4 L666 29.0 L672 28.7 L678 28.4 L684 28.2 L690 28.1 L696 28.0 L702 28.0 L708 28.1 L714 28.2 L720 28.3 L726 28.6 L732 28.9 L738 29.3 L744 29.7 L750 30.2 L756 30.8 L762 31.5 L768 32.3 L774 33.1 L780 34.1 L786 35.2 L792 36.4 L798 34.0 L804 31.6 L810 29.6 L816 27.8 L822 26.3 L828 25.0 L834 23.8 L840 22.9 L846 22.1 L852 21.4 L858 20.8 L864 20.4 L870 20.2 L876 20.0 L882 20.0 L888 20.1 L894 20.3 L900 20.7 L906 21.2 L912 21.8 L918 22.6 L924 23.5 L930 24.6 L936 25.9 L942 27.3 L948 29.0 L954 30.9 L960 33.2 L966 35.8 L972 36.4 L978 35.4 L984 34.4 L990 33.6 L996 32.9 L1002 32.3 L1008 31.7 L1014 31.3 L1020 30.9 L1026 30.6 L1032 30.3 L1038 30.1 L1044 30.0 L1050 30.0 L1056 30.0 L1062 30.1 L1068 30.3 L1074 30.6 L1080 30.9 L1086 31.3 L1092 31.7 L1098 32.3 L1104 32.9 L1110 33.6 L1116 34.4 L1122 35.4 L1128 36.4 L1134 37.6 L1140 35.5 L1146 33.4 L1152 31.6 L1158 30.0 L1164 28.6 L1170 27.4 L1176 26.3 L1182 25.3 L1188 24.5 L1194 23.8 L1200 23.3 L1206 22.8 L1212 22.5 L1218 22.2 L1224 22.1 L1230 22.0 L1236 22.1 L1242 22.2 L1248 22.5 L1254 22.8 L1260 23.3 L1266 23.8 L1272 24.5 L1278 25.3 L1284 26.3 L1290 27.4 L1296 28.6 L1302 30.0 L1308 31.6 L1314 33.4 L1320 35.5 L1326 35.4 L1332 33.7 L1338 32.3 L1344 31.0 L1350 29.9 L1356 29.0 L1362 28.2 L1368 27.6 L1374 27.0 L1380 26.6 L1386 26.3 L1392 26.1 L1398 26.0 L1404 26.0 L1410 26.1 L1416 26.4 L1422 26.7 L1428 27.2 L1434 27.8 L1440 28.5 L1440 80 Z"
        fill="#dbe8f1"
      />
      {/* Strato davanti: neve bianca che tocca il bordo del footer */}
      <path
        d="M0 80 L0 72 L6 72 L12 66.8 L18 61.8 L24 58.7 L30 56.4 L36 54.5 L42 52.9 L48 51.6 L54 50.5 L60 49.5 L66 48.7 L72 48.0 L78 47.4 L84 46.9 L90 46.5 L96 46.3 L102 46.1 L108 46.0 L114 46.0 L120 46.1 L126 46.3 L132 46.6 L138 47.0 L144 47.5 L150 48.2 L156 48.9 L162 49.8 L168 50.8 L174 52.0 L180 53.4 L186 55.1 L192 55.0 L198 51.6 L204 48.9 L210 46.7 L216 44.8 L222 43.2 L228 41.9 L234 40.8 L240 39.9 L246 39.2 L252 38.7 L258 38.3 L264 38.1 L270 38.0 L276 38.1 L282 38.3 L288 38.7 L294 39.2 L300 39.9 L306 40.8 L312 41.9 L318 43.2 L324 44.8 L330 46.7 L336 48.9 L342 51.6 L348 55.0 L354 54.6 L360 53.5 L366 52.5 L372 51.6 L378 50.9 L384 50.2 L390 49.6 L396 49.2 L402 48.8 L408 48.5 L414 48.3 L420 48.1 L426 48.0 L432 48.0 L438 48.1 L444 48.2 L450 48.4 L456 48.7 L462 49.0 L468 49.5 L474 50.0 L480 50.6 L486 51.3 L492 52.2 L498 53.1 L504 54.2 L510 55.5 L516 57.0 L522 58.8 L528 56.3 L534 51.7 L540 48.2 L546 45.4 L552 43.2 L558 41.4 L564 39.9 L570 38.6 L576 37.7 L582 36.9 L588 36.4 L594 36.1 L600 36.0 L606 36.1 L612 36.4 L618 36.9 L624 37.7 L630 38.6 L636 39.9 L642 41.4 L648 43.2 L654 45.4 L660 48.2 L666 51.7 L672 56.3 L678 57.1 L684 55.1 L690 53.4 L696 52.0 L702 50.8 L708 49.8 L714 48.9 L720 48.2 L726 47.5 L732 47.0 L738 46.6 L744 46.3 L750 46.1 L756 46.0 L762 46.0 L768 46.1 L774 46.3 L780 46.5 L786 46.9 L792 47.4 L798 48.0 L804 48.7 L810 49.5 L816 50.5 L822 51.6 L828 52.9 L834 54.5 L840 56.4 L846 58.7 L852 55.0 L858 51.6 L864 48.9 L870 46.7 L876 44.8 L882 43.2 L888 41.9 L894 40.8 L900 39.9 L906 39.2 L912 38.7 L918 38.3 L924 38.1 L930 38.0 L936 38.1 L942 38.3 L948 38.7 L954 39.2 L960 39.9 L966 40.8 L972 41.9 L978 43.2 L984 44.8 L990 46.7 L996 48.9 L1002 51.6 L1008 55.0 L1014 59.8 L1020 57.6 L1026 55.9 L1032 54.4 L1038 53.2 L1044 52.1 L1050 51.2 L1056 50.4 L1062 49.8 L1068 49.3 L1074 48.8 L1080 48.5 L1086 48.2 L1092 48.1 L1098 48.0 L1104 48.0 L1110 48.1 L1116 48.3 L1122 48.6 L1128 49.0 L1134 49.4 L1140 50.0 L1146 50.7 L1152 51.5 L1158 52.4 L1164 53.6 L1170 54.9 L1176 56.4 L1182 58.3 L1188 58.8 L1194 54.9 L1200 51.9 L1206 49.5 L1212 47.5 L1218 45.9 L1224 44.5 L1230 43.3 L1236 42.4 L1242 41.6 L1248 41.0 L1254 40.5 L1260 40.2 L1266 40.0 L1272 40.0 L1278 40.1 L1284 40.4 L1290 40.8 L1296 41.4 L1302 42.1 L1308 43.0 L1314 44.1 L1320 45.4 L1326 46.9 L1332 48.8 L1338 51.0 L1344 53.8 L1350 57.3 L1356 57.6 L1362 55.5 L1368 53.8 L1374 52.4 L1380 51.2 L1386 50.3 L1392 49.5 L1398 48.9 L1404 48.5 L1410 48.2 L1416 48.0 L1422 48.0 L1428 48.1 L1434 48.4 L1440 48.8 L1440 80 Z"
        fill="#ffffff"
      />
    </svg>
  </div>
);
