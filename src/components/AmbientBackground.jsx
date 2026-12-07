import { memo, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * High-performance HTML5 Canvas molecular & neural-network background:
 * - Pure Black (#0A0A0A) canvas transparency over root ground
 * - Electric Red (#FF1744) & Ice White (#F5F5F5) shimmering & pulsing nodes
 * - Rotating multi-atom molecular clusters + dynamic proximity bonds
 * - Occasional subtle light sparks around molecules
 * - Smooth trailing Electric Red cursor spotlight & proximity node glow (desktop only)
 * - Responsive node count on mobile, pauses on hidden tab, respects prefers-reduced-motion
 */
function AmbientBackgroundInner() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const isMobile = window.innerWidth < 768;
    const isFinePointer =
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(pointer: coarse)').matches;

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

    // Create floating rotating molecular clusters
    const clusterCount = isMobile ? 3 : 6;
    const clusters = Array.from({ length: clusterCount }, (_, idx) => {
      const depth = 0.55 + (idx % 3) * 0.2;
      const atomCount = isMobile ? 4 : 4 + (idx % 3); // 4-6 atoms per molecule
      const baseRadius = (isMobile ? 42 : 58 + (idx % 3) * 18) * depth;
      const atoms = Array.from({ length: atomCount }, (__, aIdx) => {
        const theta = (Math.PI * 2 * aIdx) / atomCount + (aIdx % 2) * 0.25;
        const r = baseRadius * (0.65 + (aIdx % 2) * 0.35);
        return {
          localX: Math.cos(theta) * r,
          localY: Math.sin(theta) * r,
          isRed: (idx + aIdx) % 2 === 0,
          pulse: (idx + aIdx) % 3 === 0,
          radius: (1.8 + (aIdx % 2) * 0.9) * depth,
          phase: idx * 1.3 + aIdx * 0.9
        };
      });

      return {
        cx: ((idx + 0.5) / clusterCount) * width,
        cy: ((idx * 0.37 + 0.2) % 0.85) * height + height * 0.08,
        vx: ((idx % 2 === 0 ? 1 : -1) * (0.12 + (idx % 3) * 0.05)) * depth,
        vy: ((idx % 3 === 0 ? 1 : -1) * (0.09 + (idx % 2) * 0.05)) * depth,
        angle: idx * 0.8,
        angularVel: (idx % 2 === 0 ? 1 : -1) * 0.0014 * depth,
        depth,
        atoms
      };
    });

    // Free neural drift nodes that form/dissolve dynamic connections
    const freeCount = isMobile ? 7 : 16;
    const freeNodes = Array.from({ length: freeCount }, (_, i) => {
      const depth = 0.45 + (i % 4) * 0.17;
      return {
        x: ((i * 73) % 100) * 0.01 * width,
        y: ((i * 41 + 19) % 100) * 0.01 * height,
        vx: ((i % 2 === 0 ? 1 : -1) * (0.15 + (i % 3) * 0.06)) * depth,
        vy: ((i % 3 === 0 ? -1 : 1) * (0.11 + (i % 4) * 0.04)) * depth,
        isRed: i % 5 === 0 || i % 5 === 2,
        pulse: i % 4 === 0,
        radius: (1.5 + (i % 3) * 0.65) * depth,
        depth,
        phase: i * 1.15
      };
    });

    // Occasional tiny light sparks near molecular structures
    const sparkCount = isMobile ? 3 : 8;
    const sparks = Array.from({ length: sparkCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      life: Math.random() * 180,
      maxLife: 160 + Math.random() * 140,
      isRed: i % 2 === 0
    }));

    // Smoothed trailing cursor state (desktop fine pointer only)
    let targetX = -999;
    let targetY = -999;
    let mouseX = -999;
    let mouseY = -999;
    let cursorActive = false;

    const onMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!cursorActive) {
        mouseX = targetX;
        mouseY = targetY;
        cursorActive = true;
      }
    };

    const onMouseLeave = () => {
      cursorActive = false;
    };

    if (!reduced && isFinePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      document.addEventListener('mouseleave', onMouseLeave);
    }

    let frameId = 0;
    let tick = 0;

    const renderFrame = () => {
      tick += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Smooth cursor trailing interpolation
      if (cursorActive) {
        mouseX += (targetX - mouseX) * 0.085;
        mouseY += (targetY - mouseY) * 0.085;

        // Soft Electric Red interactive cursor spotlight
        const spot = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 260);
        spot.addColorStop(0, 'rgba(255, 23, 68, 0.14)');
        spot.addColorStop(0.42, 'rgba(255, 23, 68, 0.045)');
        spot.addColorStop(1, 'rgba(255, 23, 68, 0)');
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 260, 0, Math.PI * 2);
        ctx.fill();
      }

      // Collect all world-space nodes for this frame
      const allNodes = [];

      // Update & project molecular clusters
      for (let c = 0; c < clusters.length; c++) {
        const cl = clusters[c];
        if (!reduced) {
          cl.cx += cl.vx;
          cl.cy += cl.vy;
          cl.angle += cl.angularVel;

          const pad = 90;
          if (cl.cx < -pad) cl.cx = width + pad;
          if (cl.cx > width + pad) cl.cx = -pad;
          if (cl.cy < -pad) cl.cy = height + pad;
          if (cl.cy > height + pad) cl.cy = -pad;
        }

        const cosA = Math.cos(cl.angle);
        const sinA = Math.sin(cl.angle);
        const clusterWorldAtoms = [];

        for (let a = 0; a < cl.atoms.length; a++) {
          const atom = cl.atoms[a];
          const wx = cl.cx + atom.localX * cosA - atom.localY * sinA;
          const wy = cl.cy + atom.localX * sinA + atom.localY * cosA;
          const node = {
            x: wx,
            y: wy,
            isRed: atom.isRed,
            pulse: atom.pulse,
            radius: atom.radius,
            depth: cl.depth,
            phase: atom.phase
          };
          clusterWorldAtoms.push(node);
          allNodes.push(node);
        }

        // Draw structural covalent bonds within each molecule (ring + cross-bond)
        for (let a = 0; a < clusterWorldAtoms.length; a++) {
          const n1 = clusterWorldAtoms[a];
          const n2 = clusterWorldAtoms[(a + 1) % clusterWorldAtoms.length];
          ctx.strokeStyle =
            n1.isRed || n2.isRed
              ? `rgba(255, 23, 68, ${0.22 * cl.depth})`
              : `rgba(245, 245, 245, ${0.14 * cl.depth})`;
          ctx.lineWidth = 0.85 * cl.depth;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.stroke();

          // Optional diagonal internal bond for molecular lattice structure
          if (clusterWorldAtoms.length >= 4 && a === 0) {
            const nDiag = clusterWorldAtoms[2];
            ctx.strokeStyle = `rgba(245, 245, 245, ${0.10 * cl.depth})`;
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(nDiag.x, nDiag.y);
            ctx.stroke();
          }
        }
      }

      // Update free neural drift nodes
      for (let i = 0; i < freeNodes.length; i++) {
        const fn = freeNodes[i];
        if (!reduced) {
          fn.x += fn.vx;
          fn.y += fn.vy;
          if (fn.x < -40) fn.x = width + 40;
          if (fn.x > width + 40) fn.x = -40;
          if (fn.y < -40) fn.y = height + 40;
          if (fn.y > height + 40) fn.y = -40;
        }
        allNodes.push(fn);
      }

      // Dynamic neural/inter-molecular proximity connections
      const linkDist = isMobile ? 115 : 148;
      const linkDistSq = linkDist * linkDist;
      for (let i = 0; i < allNodes.length; i++) {
        const a = allNodes[i];
        for (let j = i + 1; j < allNodes.length; j++) {
          const b = allNodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDistSq) {
            const strength = 1 - Math.sqrt(d2) / linkDist;
            const redBond = a.isRed || b.isRed;
            const alpha = strength * (redBond ? 0.19 : 0.11) * ((a.depth + b.depth) * 0.5);
            ctx.strokeStyle = redBond
              ? `rgba(255, 23, 68, ${alpha.toFixed(3)})`
              : `rgba(245, 245, 245, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw shimmering, pulsing nodes + interactive cursor proximity illumination
      const cursorRadius = 185;
      const cursorRadiusSq = cursorRadius * cursorRadius;

      for (let i = 0; i < allNodes.length; i++) {
        const n = allNodes[i];
        const shimmer = 0.65 + 0.35 * Math.sin(tick * 1.9 + n.phase);

        let cursorBoost = 0;
        if (cursorActive) {
          const cdx = n.x - mouseX;
          const cdy = n.y - mouseY;
          const cd2 = cdx * cdx + cdy * cdy;
          if (cd2 < cursorRadiusSq) {
            cursorBoost = 1 - Math.sqrt(cd2) / cursorRadius;
            // Subtle synaptic line toward cursor when very close
            if (cursorBoost > 0.35) {
              ctx.strokeStyle = `rgba(255, 23, 68, ${(cursorBoost * 0.22).toFixed(3)})`;
              ctx.lineWidth = 0.75;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(mouseX, mouseY);
              ctx.stroke();
            }
          }
        }

        // Pulsing electric-red aura for selected nodes or cursor-lit nodes
        if (n.pulse || cursorBoost > 0.15) {
          const pulseScale = n.pulse ? 0.8 + 0.35 * Math.sin(tick * 2.4 + n.phase) : 1;
          const glowR = (n.radius * 5.2 + cursorBoost * 10) * pulseScale;
          const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowR);
          const haloAlpha = Math.min(0.45, (n.isRed ? 0.24 : 0.14) * shimmer + cursorBoost * 0.26);
          halo.addColorStop(
            0,
            n.isRed || cursorBoost > 0.25
              ? `rgba(255, 23, 68, ${haloAlpha.toFixed(3)})`
              : `rgba(245, 245, 245, ${haloAlpha.toFixed(3)})`
          );
          halo.addColorStop(1, 'rgba(10, 10, 10, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Core node atom
        const coreAlpha = Math.min(1, (0.45 + 0.4 * shimmer) * n.depth + cursorBoost * 0.35);
        const coreR = n.radius + cursorBoost * 1.15;
        ctx.fillStyle =
          n.isRed || cursorBoost > 0.45
            ? `rgba(255, 23, 68, ${coreAlpha.toFixed(3)})`
            : `rgba(245, 245, 245, ${coreAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, coreR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Occasional tiny light sparks around molecular structures
      if (!reduced) {
        for (let s = 0; s < sparks.length; s++) {
          const sp = sparks[s];
          sp.life += 1;
          sp.x += sp.vx;
          sp.y += sp.vy;

          if (sp.life >= sp.maxLife) {
            const anchor = clusters[s % clusters.length];
            sp.x = anchor.cx + (Math.random() - 0.5) * 90;
            sp.y = anchor.cy + (Math.random() - 0.5) * 90;
            sp.vx = (Math.random() - 0.5) * 0.42;
            sp.vy = (Math.random() - 0.5) * 0.42;
            sp.life = 0;
            sp.maxLife = 150 + Math.random() * 140;
          }

          const progress = sp.life / sp.maxLife;
          // Fade in quickly, sparkle softly, fade out cleanly
          const alpha = Math.sin(progress * Math.PI) * 0.72;
          if (alpha > 0.05) {
            ctx.fillStyle = sp.isRed
              ? `rgba(255, 23, 68, ${alpha.toFixed(3)})`
              : `rgba(245, 245, 245, ${(alpha * 0.85).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const loop = () => {
      if (!document.hidden) {
        renderFrame();
      }
      frameId = window.requestAnimationFrame(loop);
    };

    if (reduced) {
      renderFrame();
    } else {
      frameId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
}

const AmbientBackground = memo(AmbientBackgroundInner);
export default AmbientBackground;
