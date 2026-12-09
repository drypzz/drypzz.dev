"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  FiArrowDown,
  FiArrowUpRight,
  FiCode,
  FiGithub,
  FiLinkedin,
  FiMapPin,
} from "react-icons/fi";

import Reveal from "../../ui/Reveal";
import RotatingText from "../../ui/RotatingText";
import TechMarquee from "../../ui/TechMarquee";

const ROLES = ["Full-Stack Developer", "Bitrix24 Specialist"];

const ModernHero = () => {
  const cardRef = useRef<HTMLAnchorElement | null>(null);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pb-10 pt-28 md:pt-32"
    >
      {/* Glow ambiental sutil */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[420px] w-[820px] max-w-[150vw] -translate-x-1/2 rounded-full bg-accent/[0.055] blur-[120px]" />
      </div>

      <div className="container-page relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* Coluna Esquerda — Identidade, Proposta de Valor e Ações */}
          <div>
            <Reveal>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-fg/15 bg-panel/60 px-3 py-1 backdrop-blur-md">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-fg/85">
                    Disponível para projetos
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  <FiMapPin size={11} className="text-fg/60" />
                  Joinville, Brasil
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <p className="mt-8 font-mono text-[14px] uppercase tracking-[0.24em] text-muted">
                Olá 👋, eu sou <span className="text-fg">Gustavo Palmeira</span>
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <h1 className="display mt-4 text-balance text-[2.75rem] text-fg sm:text-6xl lg:text-[4.4rem] xl:text-[4.9rem]">
                I{"'"}m
                <br />
                <span className="text-muted">“DRYPZZ”</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <div className="mt-5 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                <span className="h-px w-6 bg-fg/25" />
                <RotatingText words={ROLES} className="min-w-[13.5rem] justify-start" />
              </div>
            </Reveal>

            <Reveal delay={0.26}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#projects" className="btn-solid group">
                  Explorar projetos
                  <FiArrowDown className="transition-transform duration-200 group-hover:translate-y-0.5" />
                </a>
                <a href="#contact" className="btn-outline group">
                  Iniciar conversa
                  <FiArrowUpRight className="text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.32}>
              <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-fg/10 pt-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Conecte-se
                </span>

                <div className="flex items-center gap-2">
                  <a
                    href="https://github.com/drypzz"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub de Gustavo Palmeira"
                    className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors duration-200 hover:border-fg/30 hover:bg-fg/[0.04] hover:text-fg"
                  >
                    <FiGithub size={13} />
                    GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/gustavoaap/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn de Gustavo Palmeira"
                    className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors duration-200 hover:border-fg/30 hover:bg-fg/[0.04] hover:text-fg"
                  >
                    <FiLinkedin size={13} />
                    LinkedIn
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Coluna Direita — Retrato Interativo */}
          <Reveal delay={0.14} y={26} className="relative mx-auto w-full max-w-[390px]">
            <a
              ref={cardRef}
              href="#about"
              onMouseMove={handleCardMouseMove}
              aria-label="Conhecer mais sobre Gustavo Palmeira na seção Sobre"
              className="group relative block rounded-[1.75rem] border border-fg/10 bg-panel/80 p-2.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-fg/25 focus-visible:outline-none"
            >
              {/* Moldura externa sutil */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 rounded-[2.1rem] border border-fg/[0.06] transition-colors duration-300 group-hover:border-fg/15"
              />

              {/* Spotlight que segue o mouse dentro do card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[1.75rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgb(var(--accent-rgb) / 0.14), transparent 70%)",
                }}
              />

              {/* Container da imagem */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-page">
                <Image
                  id="hero-portrait"
                  src="/me.jpg"
                  alt="Retrato de Gustavo Palmeira, desenvolvedor conhecido como Drypzz"
                  fill
                  sizes="(max-width: 768px) 90vw, 390px"
                  className="object-cover grayscale-[12%] transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
                  priority
                />

                {/* Degradê para contraste dos textos sobre a foto */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/20" />

                {/* Barra superior — Identificação rápida + indicador de ação */}
                <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
                    <FiCode size={11} className="text-white/75" />
                    @drypzz
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md transition-colors duration-200 group-hover:border-white/35 group-hover:bg-black/65 group-hover:text-white">
                    Sobre mim
                    <FiArrowUpRight
                      size={11}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>

                {/* Cartão inferior — Resumo profissional legível */}
                <div className="absolute inset-x-3.5 bottom-3.5 rounded-xl border border-white/15 bg-black/50 p-3.5 backdrop-blur-md transition-colors duration-300 group-hover:border-white/25 group-hover:bg-black/60">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold tracking-tight text-white">
                        Gustavo Palmeira
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
                        Full-Stack · Especialista Bitrix24
                      </p>
                    </div>

                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-transform duration-200 group-hover:scale-105 group-hover:bg-white group-hover:text-black">
                      <FiArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </a>
          </Reveal>
        </div>

        <div className="mt-16 md:mt-20">
          <TechMarquee />
        </div>
      </div>
    </section>
  );
};

export default ModernHero;