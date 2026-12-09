"use client";

import React, { useEffect, useRef } from "react";

const CosmicSnowfall = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const particleCount = isMobile ? 24 : 52;

    class Particle {
      x: number;
      y: number;
      speed: number;
      size: number;
      opacity: number;
      drift: number;
      tint: "snow" | "gold" | "crimson";

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.speed = Math.random() * 0.75 + 0.35;
        this.size = Math.random() * 1.8 + 0.8;
        this.opacity = Math.random() * 0.35 + 0.12;
        this.drift = Math.random() * 0.35 - 0.175;
        const roll = Math.random();
        this.tint = roll > 0.92 ? "gold" : roll > 0.86 ? "crimson" : "snow";
      }

      update() {
        this.y += this.speed;
        this.x += this.drift;

        if (this.y > height + 8) {
          this.y = -8;
          this.x = Math.random() * width;
        }
        if (this.x > width + 8) this.x = -8;
        if (this.x < -8) this.x = width + 8;
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);

        if (this.tint === "gold") {
          ctx.fillStyle = `rgba(234, 179, 8, ${this.opacity})`;
        } else if (this.tint === "crimson") {
          ctx.fillStyle = `rgba(225, 29, 72, ${this.opacity})`;
        } else {
          ctx.fillStyle = `rgba(248, 250, 249, ${this.opacity})`;
        }

        ctx.fill();
      }
    }

    const particles: Particle[] = Array.from({ length: particleCount }, () => new Particle());

    let animationId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.update();
        p.draw();
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] opacity-80"
      style={{ width: "100%", height: "100%" }}
    />
  );
};

export default CosmicSnowfall;
