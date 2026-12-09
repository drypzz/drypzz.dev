"use client";

import React, { useEffect, useRef } from "react";

const GRID_SIZE = 64; // Mesmo tamanho de background-size do .grid-lines
const SCROLL_FACTOR = 1; // 1 = acompanha 1:1 o scroll do site
const CURSOR_RADIUS = 220; // Raio de iluminação ao redor do mouse (px)

interface Beam {
  axis: "h" | "v";
  lineIndex: number; // Coluna (se vertical) ou linha absoluta no mundo (se horizontal)
  pos: number; // Posição da ponta do feixe (px)
  dir: 1 | -1;
  speed: number;
  length: number;
  alpha: number;
  useAccent: boolean;
}

function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  const fg = styles.getPropertyValue("--fg-rgb").trim() || "244 244 242";
  const accent = styles.getPropertyValue("--accent-rgb").trim() || "205 244 112";
  const isLight = document.documentElement.dataset.theme === "light";

  return {
    fg: fg.replace(/\s+/g, ", "),
    accent: accent.replace(/\s+/g, ", "),
    isLight,
  };
}

function spawnBeam(
  width: number,
  height: number,
  scrollOffset: number,
  activeBeams: Beam[] = []
): Beam {
  const axis: "h" | "v" = Math.random() < 0.55 ? "h" : "v";
  const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const length = GRID_SIZE * (2.2 + Math.random() * 2.6);
  const speed = 130 + Math.random() * 110;
  const alpha = 0.65 + Math.random() * 0.35;
  const useAccent = Math.random() < 0.45;

  if (axis === "h") {
    const minRow = Math.floor((scrollOffset + GRID_SIZE) / GRID_SIZE);
    const maxRow = Math.max(
      minRow + 1,
      Math.floor((scrollOffset + height - GRID_SIZE) / GRID_SIZE)
    );

    const usedRows = new Set(
      activeBeams.filter((b) => b.axis === "h").map((b) => b.lineIndex)
    );

    let lineIndex = minRow + Math.floor(Math.random() * (maxRow - minRow + 1));
    for (let attempt = 0; attempt < 8 && usedRows.has(lineIndex); attempt++) {
      lineIndex = minRow + Math.floor(Math.random() * (maxRow - minRow + 1));
    }

    return {
      axis: "h",
      lineIndex,
      pos: dir === 1 ? -GRID_SIZE : width + GRID_SIZE,
      dir,
      speed,
      length,
      alpha,
      useAccent,
    };
  }

  const maxCol = Math.max(2, Math.floor(width / GRID_SIZE) - 1);
  const usedCols = new Set(
    activeBeams.filter((b) => b.axis === "v").map((b) => b.lineIndex)
  );

  let lineIndex = 1 + Math.floor(Math.random() * maxCol);
  for (let attempt = 0; attempt < 8 && usedCols.has(lineIndex); attempt++) {
    lineIndex = 1 + Math.floor(Math.random() * maxCol);
  }

  return {
    axis: "v",
    lineIndex,
    pos:
      dir === 1
        ? scrollOffset - GRID_SIZE
        : scrollOffset + height + GRID_SIZE,
    dir,
    speed,
    length,
    alpha,
    useAccent,
  };
}

export default function GridSnake() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let scrollOffset = window.scrollY * SCROLL_FACTOR;

    const syncGridScroll = () => {
      scrollOffset = window.scrollY * SCROLL_FACTOR;
      if (gridRef.current) {
        gridRef.current.style.backgroundPosition = `0px ${-scrollOffset}px`;
      }
    };

    syncGridScroll();
    window.addEventListener("scroll", syncGridScroll, { passive: true });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      return () => window.removeEventListener("scroll", syncGridScroll);
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => window.removeEventListener("scroll", syncGridScroll);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => window.removeEventListener("scroll", syncGridScroll);
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let colors = getThemeColors();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncGridScroll();
    };

    resize();

    const beamCount = width < 768 ? 3 : 6;
    const beams: Beam[] = [];
    for (let i = 0; i < beamCount; i++) {
      const beam = spawnBeam(width, height, scrollOffset, beams);
      // Espalha os feixes iniciais ao longo da tela para já começar vivo
      if (beam.axis === "h") {
        beam.pos = Math.random() * width;
      } else {
        beam.pos = scrollOffset + Math.random() * height;
      }
      beams.push(beam);
    }

    // Estado suave do cursor para iluminar a grade ao redor do ponteiro
    const pointer = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      alpha: 0,
      targetAlpha: 0,
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.targetAlpha = 1;
    };

    const handleMouseLeave = () => {
      pointer.targetAlpha = 0;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", resize);

    const observer = new MutationObserver(() => {
      colors = getThemeColors();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      if (document.visibilityState === "hidden") {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Iluminação da grade + micro-cruzes (+) próximas ao cursor
      pointer.x += (pointer.targetX - pointer.x) * Math.min(1, dt * 10);
      pointer.y += (pointer.targetY - pointer.y) * Math.min(1, dt * 10);
      pointer.alpha += (pointer.targetAlpha - pointer.alpha) * Math.min(1, dt * 6);

      if (pointer.alpha > 0.01) {
        const hoverPeak = (colors.isLight ? 0.14 : 0.16) * pointer.alpha;
        const startCol = Math.max(0, Math.floor((pointer.x - CURSOR_RADIUS) / GRID_SIZE));
        const endCol = Math.ceil((pointer.x + CURSOR_RADIUS) / GRID_SIZE);
        const startRow = Math.floor((scrollOffset + pointer.y - CURSOR_RADIUS) / GRID_SIZE);
        const endRow = Math.ceil((scrollOffset + pointer.y + CURSOR_RADIUS) / GRID_SIZE);

        const radialGrad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          CURSOR_RADIUS
        );
        radialGrad.addColorStop(0, `rgba(${colors.fg}, ${hoverPeak.toFixed(4)})`);
        radialGrad.addColorStop(0.55, `rgba(${colors.accent}, ${(hoverPeak * 0.45).toFixed(4)})`);
        radialGrad.addColorStop(1, `rgba(${colors.fg}, 0)`);

        ctx.strokeStyle = radialGrad;
        ctx.lineWidth = 1;

        for (let c = startCol; c <= endCol; c++) {
          const x = c * GRID_SIZE + 0.5;
          ctx.beginPath();
          ctx.moveTo(x, Math.max(0, pointer.y - CURSOR_RADIUS));
          ctx.lineTo(x, Math.min(height, pointer.y + CURSOR_RADIUS));
          ctx.stroke();
        }

        for (let r = startRow; r <= endRow; r++) {
          const y = r * GRID_SIZE - scrollOffset + 0.5;
          ctx.beginPath();
          ctx.moveTo(Math.max(0, pointer.x - CURSOR_RADIUS), y);
          ctx.lineTo(Math.min(width, pointer.x + CURSOR_RADIUS), y);
          ctx.stroke();
        }

        // Pequenas miras (+) nos cruzamentos dentro do raio do cursor
        for (let c = startCol; c <= endCol; c++) {
          const gx = c * GRID_SIZE + 0.5;
          for (let r = startRow; r <= endRow; r++) {
            const gy = r * GRID_SIZE - scrollOffset + 0.5;
            const dist = Math.hypot(gx - pointer.x, gy - pointer.y);
            if (dist >= CURSOR_RADIUS) continue;

            const falloff = Math.pow(1 - dist / CURSOR_RADIUS, 1.7);
            const crossAlpha = falloff * (colors.isLight ? 0.32 : 0.42) * pointer.alpha;

            ctx.strokeStyle = `rgba(${colors.accent}, ${crossAlpha.toFixed(4)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gx - 3.5, gy);
            ctx.lineTo(gx + 3.5, gy);
            ctx.moveTo(gx, gy - 3.5);
            ctx.lineTo(gx, gy + 3.5);
            ctx.stroke();
          }
        }
      }

      // 2. Feixes de luz ortogonais percorrendo as linhas da grade
      const beamPeak = colors.isLight ? 0.26 : 0.36;

      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        b.pos += b.dir * b.speed * dt;

        if (b.axis === "h") {
          const screenY = b.lineIndex * GRID_SIZE - scrollOffset + 0.5;
          const tailX = b.pos - b.dir * b.length;

          const outOfScreenY = screenY < -GRID_SIZE * 2 || screenY > height + GRID_SIZE * 2;
          const outOfScreenX =
            (b.dir === 1 && tailX > width + GRID_SIZE) ||
            (b.dir === -1 && tailX < -GRID_SIZE);

          if (outOfScreenY || outOfScreenX) {
            beams[i] = spawnBeam(width, height, scrollOffset, beams);
            continue;
          }

          const grad = ctx.createLinearGradient(tailX, screenY, b.pos, screenY);
          const coreColor = b.useAccent ? colors.accent : colors.fg;
          const alpha = beamPeak * b.alpha;

          grad.addColorStop(0, `rgba(${colors.fg}, 0)`);
          grad.addColorStop(0.65, `rgba(${colors.fg}, ${(alpha * 0.55).toFixed(4)})`);
          grad.addColorStop(0.92, `rgba(${coreColor}, ${alpha.toFixed(4)})`);
          grad.addColorStop(1, `rgba(${coreColor}, 0)`);

          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(${coreColor}, ${(alpha * 0.9).toFixed(4)})`;
          ctx.beginPath();
          ctx.moveTo(tailX, screenY);
          ctx.lineTo(b.pos, screenY);
          ctx.stroke();
          ctx.restore();

          // Pulso sutil no cruzamento mais próximo da ponta do feixe
          const nearestCol = Math.round(b.pos / GRID_SIZE);
          const nodeX = nearestCol * GRID_SIZE + 0.5;
          const distToNode = Math.abs(b.pos - nodeX);
          if (distToNode < 14) {
            const nodeGlow = (1 - distToNode / 14) * alpha * 0.95;
            ctx.fillStyle = `rgba(${coreColor}, ${nodeGlow.toFixed(4)})`;
            ctx.beginPath();
            ctx.arc(nodeX, screenY, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          const screenX = b.lineIndex * GRID_SIZE + 0.5;
          const headScreenY = b.pos - scrollOffset;
          const tailScreenY = headScreenY - b.dir * b.length;

          const outOfScreenY =
            (b.dir === 1 && tailScreenY > height + GRID_SIZE) ||
            (b.dir === -1 && tailScreenY < -GRID_SIZE);

          if (outOfScreenY) {
            beams[i] = spawnBeam(width, height, scrollOffset, beams);
            continue;
          }

          const grad = ctx.createLinearGradient(screenX, tailScreenY, screenX, headScreenY);
          const coreColor = b.useAccent ? colors.accent : colors.fg;
          const alpha = beamPeak * b.alpha;

          grad.addColorStop(0, `rgba(${colors.fg}, 0)`);
          grad.addColorStop(0.65, `rgba(${colors.fg}, ${(alpha * 0.55).toFixed(4)})`);
          grad.addColorStop(0.92, `rgba(${coreColor}, ${alpha.toFixed(4)})`);
          grad.addColorStop(1, `rgba(${coreColor}, 0)`);

          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(${coreColor}, ${(alpha * 0.9).toFixed(4)})`;
          ctx.beginPath();
          ctx.moveTo(screenX, tailScreenY);
          ctx.lineTo(screenX, headScreenY);
          ctx.stroke();
          ctx.restore();

          // Pulso sutil no cruzamento mais próximo da ponta do feixe
          const nearestRow = Math.round(b.pos / GRID_SIZE);
          const nodeScreenY = nearestRow * GRID_SIZE - scrollOffset + 0.5;
          const distToNode = Math.abs(headScreenY - nodeScreenY);
          if (distToNode < 14) {
            const nodeGlow = (1 - distToNode / 14) * alpha * 0.95;
            ctx.fillStyle = `rgba(${coreColor}, ${nodeGlow.toFixed(4)})`;
            ctx.beginPath();
            ctx.arc(screenX, nodeScreenY, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncGridScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        ref={gridRef}
        className="grid-lines mask-fade-global absolute inset-0 opacity-75"
      />
      <div className="mask-fade-global absolute inset-0">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}