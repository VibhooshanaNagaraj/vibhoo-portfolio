import { memo, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const MAX_PARTICLES = 110;
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, summary, label[for]';

/**
 * Pre-renders lightweight 2D offscreen sprites for zero-allocation Canvas drawing:
 * 0: Electric Red flame wisp (#FF1744 -> #FF5252 core)
 * 1: Warm Ember orange-red highlight (#FF1744 -> #FF6E40 -> hot core)
 * 2: Incandescent Ice White + Electric Red spark (#F5F5F5 core -> #FF1744 halo)
 * 3: Tiny sharp ember pinpoint (#FFD0C2 core -> #FF1744 rim)
 * 4: Bright 4-point cinematic star flare (#F5F5F5 + #FF1744)
 * 5: Soft localized red energy aura / cursor core halo
 */
function createFireSprites() {
  const makeRadial = (size, stops) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size * 0.5;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    for (let i = 0; i < stops.length; i++) {
      grad.addColorStop(stops[i][0], stops[i][1]);
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  };

  const makeStar = () => {
    const size = 36;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size * 0.5;

    const halo = g.createRadialGradient(half, half, 0, half, half, half * 0.72);
    halo.addColorStop(0, 'rgba(255, 23, 68, 0.55)');
    halo.addColorStop(0.5, 'rgba(255, 90, 54, 0.18)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(half, half, half * 0.72, 0, Math.PI * 2);
    g.fill();

    const outerR = half * 0.85;
    const innerR = half * 0.13;
    g.fillStyle = 'rgba(245, 245, 245, 0.96)';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / 4;
      const px = half + Math.cos(angle) * r;
      const py = half + Math.sin(angle) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();

    return c;
  };

  return [
    // 0: Electric Red flame wisp
    makeRadial(36, [
      [0, 'rgba(255, 195, 195, 0.92)'],
      [0.2, 'rgba(255, 23, 68, 0.84)'],
      [0.52, 'rgba(255, 23, 68, 0.28)'],
      [1, 'rgba(255, 23, 68, 0)']
    ]),
    // 1: Warm Ember orange-red heat highlight
    makeRadial(36, [
      [0, 'rgba(255, 224, 185, 0.95)'],
      [0.24, 'rgba(255, 94, 58, 0.82)'],
      [0.56, 'rgba(255, 23, 68, 0.24)'],
      [1, 'rgba(255, 23, 68, 0)']
    ]),
    // 2: White-hot spark with crimson aura
    makeRadial(28, [
      [0, 'rgba(255, 255, 255, 0.98)'],
      [0.26, 'rgba(245, 245, 245, 0.62)'],
      [0.55, 'rgba(255, 23, 68, 0.26)'],
      [1, 'rgba(255, 23, 68, 0)']
    ]),
    // 3: Micro ember fleck
    makeRadial(20, [
      [0, 'rgba(255, 220, 200, 0.96)'],
      [0.32, 'rgba(255, 23, 68, 0.85)'],
      [1, 'rgba(255, 23, 68, 0)']
    ]),
    // 4: Bright 4-point cinematic spark
    makeStar(),
    // 5: Soft pulsing red aura & core spotlight
    makeRadial(96, [
      [0, 'rgba(255, 23, 68, 0.34)'],
      [0.38, 'rgba(255, 23, 68, 0.13)'],
      [0.72, 'rgba(255, 23, 68, 0.03)'],
      [1, 'rgba(255, 23, 68, 0)']
    ])
  ];
}

/**
 * Futuristic Red Fire Cursor Effect:
 * - Replaces desktop mouse pointer with a crisp glowing red core + fluid magnetic energy ring
 * - Emits realistic miniature electric-red, orange-red & white-hot rising fire wisps and floating embers
 * - Scales trail intensity with cursor velocity and bursts subtle red energy on interactive hover
 * - Disabled on touch/coarse-pointer devices and under prefers-reduced-motion
 */
function FireCursorInner() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(pointer: coarse)').matches
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const fineMq = window.matchMedia('(pointer: fine)');
    const coarseMq = window.matchMedia('(pointer: coarse)');

    const syncPointer = () => {
      setFinePointer(fineMq.matches && !coarseMq.matches);
    };
    syncPointer();

    fineMq.addEventListener?.('change', syncPointer);
    coarseMq.addEventListener?.('change', syncPointer);
    return () => {
      fineMq.removeEventListener?.('change', syncPointer);
      coarseMq.removeEventListener?.('change', syncPointer);
    };
  }, []);

  useEffect(() => {
    if (reduced || !finePointer) {
      document.documentElement.classList.remove('has-custom-cursor');
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const sprites = createFireSprites();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = [];
    const shockwaves = [];

    // Cursor kinematics
    let targetX = -100;
    let targetY = -100;
    let coreX = -100;
    let coreY = -100;
    let ringX = -100;
    let ringY = -100;
    let lastEmitX = -100;
    let lastEmitY = -100;
    let hasEmitAnchor = false;

    let cursorVisible = false;
    let isPressed = false;
    let hoveredEl = null;
    let ringRadius = 15;
    let hoverGlow = 0;

    let frameId = 0;
    let lastTick = 0;
    let lastMoveTime = 0;

    const addParticle = (p) => {
      if (particles.length >= MAX_PARTICLES) {
        let oldestIdx = 0;
        let oldestRatio = -1;
        for (let i = 0; i < particles.length; i++) {
          const r = particles[i].age / particles[i].maxAge;
          if (r > oldestRatio) {
            oldestRatio = r;
            oldestIdx = i;
          }
        }
        particles[oldestIdx] = p;
      } else {
        particles.push(p);
      }
    };

    const spawnTrailSample = (x, y, vxMotion, vyMotion, intensityBoost) => {
      // 1. Primary miniature electric-red / orange-red flame wisp
      const roll = Math.random();
      const spriteIdx = roll < 0.56 ? 0 : roll < 0.88 ? 1 : 2;
      const spread = 6 + intensityBoost * 4;

      addParticle({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        vx: vxMotion * 0.14 + (Math.random() - 0.5) * (20 + intensityBoost * 16),
        vy: vyMotion * 0.14 - (26 + Math.random() * 28 + intensityBoost * 12),
        size: (11 + Math.random() * 7) * (1 + intensityBoost * 0.18),
        baseAlpha: Math.min(0.9, 0.54 + Math.random() * 0.24 + intensityBoost * 0.12),
        age: 0,
        maxAge: 0.36 + Math.random() * 0.24,
        drag: 0.22,
        curlAmp: 12 + Math.random() * 14,
        curlFreq: 8 + Math.random() * 6,
        curlPhase: Math.random() * Math.PI * 2,
        rotation: 0,
        vr: 0,
        twinkle: false,
        spriteIdx
      });

      // 2. Floating ember flecks that scatter naturally
      if (Math.random() < 0.52 + intensityBoost * 0.35) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 22 + Math.random() * (42 + intensityBoost * 34);
        addParticle({
          x: x + (Math.random() - 0.5) * 9,
          y: y + (Math.random() - 0.5) * 9,
          vx: Math.cos(angle) * speed + vxMotion * 0.08,
          vy: Math.sin(angle) * speed - (34 + Math.random() * 32),
          size: 5.5 + Math.random() * 4.5,
          baseAlpha: 0.58 + Math.random() * 0.32,
          age: 0,
          maxAge: 0.52 + Math.random() * 0.44,
          drag: 0.34,
          curlAmp: 8 + Math.random() * 10,
          curlFreq: 10 + Math.random() * 8,
          curlPhase: Math.random() * Math.PI * 2,
          rotation: 0,
          vr: 0,
          twinkle: true,
          spriteIdx: Math.random() < 0.72 ? 3 : 2
        });
      }

      // 3. Occasional brighter cinematic star spark on motion / sweeps
      if (Math.random() < 0.09 + intensityBoost * 0.16) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 30 + Math.random() * 55;
        addParticle({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          size: 11 + Math.random() * 7,
          baseAlpha: 0.72 + Math.random() * 0.24,
          age: 0,
          maxAge: 0.28 + Math.random() * 0.18,
          drag: 0.18,
          curlAmp: 0,
          curlFreq: 0,
          curlPhase: 0,
          rotation: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 4,
          twinkle: true,
          spriteIdx: 4
        });
      }
    };

    const spawnHoverBurst = (x, y) => {
      shockwaves.push({
        x,
        y,
        radius: 12,
        maxRadius: 38,
        age: 0,
        maxAge: 0.34
      });

      const count = 9;
      for (let i = 0; i < count; i++) {
        const theta = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 58 + Math.random() * 62;
        const isStar = i % 3 === 0;
        addParticle({
          x: x + Math.cos(theta) * 6,
          y: y + Math.sin(theta) * 6,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - 18,
          size: isStar ? 12 + Math.random() * 5 : 7 + Math.random() * 5,
          baseAlpha: isStar ? 0.85 : 0.75,
          age: 0,
          maxAge: isStar ? 0.32 + Math.random() * 0.14 : 0.42 + Math.random() * 0.24,
          drag: 0.14,
          curlAmp: 6,
          curlFreq: 9,
          curlPhase: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 4.5,
          twinkle: true,
          spriteIdx: isStar ? 4 : i % 2 === 0 ? 1 : 3
        });
      }
    };

    const tick = (now) => {
      if (document.hidden) {
        frameId = window.requestAnimationFrame(tick);
        lastTick = now;
        return;
      }

      const dt = lastTick ? Math.min((now - lastTick) / 1000, 0.05) : 0.016;
      lastTick = now;

      if (hoveredEl && !hoveredEl.isConnected) {
        hoveredEl = null;
      }

      ctx.clearRect(0, 0, width, height);

      // Update & draw additive fire trail, embers & shockwaves
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Localized soft red spotlight aura around cursor
      if (cursorVisible) {
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.0032);
        const targetHover = hoveredEl ? 1 : 0;
        hoverGlow += (targetHover - hoverGlow) * (1 - Math.pow(0.001, dt));

        // Magnetic subtle center offset for outer energy ring when hovering buttons/links
        let desiredRingX = targetX;
        let desiredRingY = targetY;
        if (hoveredEl) {
          const rect = hoveredEl.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          // Limit magnetic shift so large cards stay subtle while buttons pull smoothly
          const pull = rect.width < 280 ? 0.18 : 0.06;
          desiredRingX += Math.max(-14, Math.min(14, (cx - targetX) * pull));
          desiredRingY += Math.max(-14, Math.min(14, (cy - targetY) * pull));
        }

        // Core tracks pointer ultra-snappily; ring glides with fluid inertia
        const coreLerp = 1 - Math.pow(0.00001, dt);
        const ringLerp = 1 - Math.pow(0.0004, dt);
        coreX += (targetX - coreX) * coreLerp;
        coreY += (targetY - coreY) * coreLerp;
        ringX += (desiredRingX - ringX) * ringLerp;
        ringY += (desiredRingY - ringY) * ringLerp;

        const targetRadius = isPressed ? 11 : hoveredEl ? 25 : 15;
        ringRadius += (targetRadius - ringRadius) * (1 - Math.pow(0.0002, dt));

        // Soft pulsing red outer aura
        const auraSize = (88 + pulse * 14 + hoverGlow * 34) * (isPressed ? 0.85 : 1);
        ctx.globalAlpha = 0.55 + pulse * 0.18 + hoverGlow * 0.25;
        ctx.drawImage(
          sprites[5],
          ringX - auraSize * 0.5,
          ringY - auraSize * 0.5,
          auraSize,
          auraSize
        );
      }

      // Draw expanding shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.age += dt;
        if (sw.age >= sw.maxAge) {
          shockwaves[i] = shockwaves[shockwaves.length - 1];
          shockwaves.pop();
          continue;
        }
        const p = sw.age / sw.maxAge;
        const easeOut = 1 - Math.pow(1 - p, 3);
        const r = sw.radius + (sw.maxRadius - sw.radius) * easeOut;
        const alpha = (1 - p) * 0.52;

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#FF1744';
        ctx.lineWidth = 1.25 * (1 - p * 0.6);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw fire wisps, floating embers & bright sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          particles[i] = particles[particles.length - 1];
          particles.pop();
          continue;
        }

        const progress = p.age / p.maxAge;
        const damping = Math.pow(p.drag, dt);
        p.vx *= damping;
        p.vy *= damping;

        const curl = p.curlAmp
          ? Math.sin(p.age * p.curlFreq + p.curlPhase) * p.curlAmp * dt
          : 0;
        p.x += p.vx * dt + curl;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;

        // Smooth fade-in then natural flame burnout
        const fadeIn = progress < 0.12 ? progress / 0.12 : 1;
        const fadeOut = Math.pow(1 - progress, 1.85);
        const flicker = p.twinkle
          ? 0.68 + 0.32 * Math.sin(p.age * 16 + p.curlPhase)
          : 0.9 + 0.1 * Math.sin(p.age * 11 + p.curlPhase);

        const alpha = p.baseAlpha * fadeIn * fadeOut * flicker;
        if (alpha <= 0.015) continue;

        const scale = 1 - progress * 0.68;
        const drawSize = p.size * scale;
        const half = drawSize * 0.5;
        const sprite = sprites[p.spriteIdx];

        ctx.globalAlpha = alpha;
        if (p.rotation !== 0) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.drawImage(sprite, -half, -half, drawSize, drawSize);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, p.x - half, p.y - half, drawSize, drawSize);
        }
      }

      ctx.restore();
      ctx.globalAlpha = 1;

      // Draw crisp futuristic cursor reticle & glowing pinpoint core on top
      if (cursorVisible) {
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.0032);

        // Soft glowing crimson halo around the ring
        ctx.save();
        ctx.strokeStyle = `rgba(255, 23, 68, ${(0.22 + pulse * 0.14 + hoverGlow * 0.25).toFixed(3)})`;
        ctx.lineWidth = 3.5 + hoverGlow * 1.5;
        ctx.beginPath();
        ctx.arc(ringX, ringY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Thin crisp circular red energy ring
        ctx.strokeStyle = `rgba(255, 23, 68, ${(0.78 + hoverGlow * 0.22).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(ringX, ringY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle rotating orbital energy arc when hovering interactive targets
        if (hoverGlow > 0.05) {
          const rot = now * 0.0024;
          ctx.strokeStyle = `rgba(245, 245, 245, ${(0.55 * hoverGlow).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(ringX, ringY, ringRadius + 3.5, rot, rot + Math.PI * 0.35);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ringX, ringY, ringRadius + 3.5, rot + Math.PI, rot + Math.PI * 1.35);
          ctx.stroke();
        }

        // Electric-red core glow sprite at true pointer hotspot
        const coreHalo = isPressed ? 14 : 18 + hoverGlow * 5;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(
          sprites[0],
          coreX - coreHalo * 0.5,
          coreY - coreHalo * 0.5,
          coreHalo,
          coreHalo
        );

        // Sharp pinpoint incandescent white-red center dot
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#FF1744';
        ctx.beginPath();
        ctx.arc(coreX, coreY, isPressed ? 2.4 : 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F5F5F5';
        ctx.beginPath();
        ctx.arc(coreX, coreY, 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (cursorVisible || particles.length > 0 || shockwaves.length > 0) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        frameId = 0;
        lastTick = 0;
      }
    };

    const ensureLoop = () => {
      if (!frameId) {
        lastTick = performance.now();
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;

      const x = e.clientX;
      const y = e.clientY;
      targetX = x;
      targetY = y;

      if (!cursorVisible) {
        cursorVisible = true;
        coreX = x;
        coreY = y;
        ringX = x;
        ringY = y;
        document.documentElement.classList.add('has-custom-cursor');
      }

      const now = performance.now();
      const dtMove = lastMoveTime ? Math.max((now - lastMoveTime) / 1000, 0.004) : 0.016;
      lastMoveTime = now;

      if (!hasEmitAnchor) {
        lastEmitX = x;
        lastEmitY = y;
        hasEmitAnchor = true;
        spawnTrailSample(x, y, 0, 0, 0);
        ensureLoop();
        return;
      }

      const dx = x - lastEmitX;
      const dy = y - lastEmitY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 3 && dist <= 240) {
        const vxMotion = dx / dtMove;
        const vyMotion = dy / dtMove;
        const speed = dist / dtMove;
        // Speed boost in [0, 1] for faster cursor sweeps
        const intensityBoost = Math.min(1, Math.max(0, (speed - 260) / 1400));

        const stepSize = intensityBoost > 0.45 ? 10 : 14;
        const steps = Math.min(5, Math.max(1, Math.floor(dist / stepSize)));

        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          spawnTrailSample(
            lastEmitX + dx * t,
            lastEmitY + dy * t,
            vxMotion,
            vyMotion,
            intensityBoost
          );
        }

        lastEmitX = x;
        lastEmitY = y;
      } else if (dist > 240) {
        lastEmitX = x;
        lastEmitY = y;
      }

      ensureLoop();
    };

    const onPointerOver = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const match = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
      if (match && match !== hoveredEl) {
        hoveredEl = match;
        if (cursorVisible) {
          spawnHoverBurst(e.clientX, e.clientY);
          ensureLoop();
        }
      } else if (!match && hoveredEl) {
        hoveredEl = null;
      }
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      isPressed = true;
      ensureLoop();
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const hideCursor = () => {
      cursorVisible = false;
      hasEmitAnchor = false;
      hoveredEl = null;
      isPressed = false;
      document.documentElement.classList.remove('has-custom-cursor');
    };

    const onTouchStart = () => {
      hideCursor();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', hideCursor);
    window.addEventListener('blur', hideCursor);
    window.addEventListener('touchstart', onTouchStart, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', hideCursor);
      window.removeEventListener('blur', hideCursor);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, [reduced, finePointer]);

  if (reduced || !finePointer) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] select-none"
    />
  );
}

const FireCursor = memo(FireCursorInner);
export default FireCursor;

