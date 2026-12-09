"use client";

import React from "react";
import Image from "next/image";
import { FiArrowDown, FiArrowUpRight, FiGithub, FiLinkedin, FiMapPin } from "react-icons/fi";

import Reveal from "../../ui/Reveal";
import RotatingText from "../../ui/RotatingText";
import TechMarquee from "../../ui/TechMarquee";

const ROLES = ["Full-Stack Developer", "Bitrix24 Specialist"];

const ModernHero = () => {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pb-10 pt-28 md:pt-32"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-lines mask-fade absolute inset-0 opacity-70" />
        <div className="absolute left-1/2 top-0 h-[420px] w-[820px] max-w-[150vw] -translate-x-1/2 rounded-full bg-accent/[0.055] blur-[120px]" />
      </div>

      <div className="container-page relative z-10">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <Reveal>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-3 py-1">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-fg/80">
                    Disponível para projetos
                  </span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  Portfólio · 2026
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <p className="mt-9 font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
                Gustavo Palmeira <span className="text-fg/30">/</span>{" "}
                <span className="text-fg">Drypzz</span>
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <h1 className="display mt-5 text-balance text-[2.65rem] text-fg sm:text-6xl lg:text-[4.4rem] xl:text-[4.9rem]">
                I{"\'"}m
                <br />
                <span className="text-muted">DRYPZZ</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <div className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                <span className="h-px w-6 bg-fg/25" />
                <RotatingText words={ROLES} className="min-w-[13.5rem] justify-start" />
              </div>
            </Reveal>

            <Reveal delay={0.26}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#projects" className="btn-solid group">
                  Ver projetos
                  <FiArrowDown className="transition-transform duration-200 group-hover:translate-y-0.5" />
                </a>
                <a href="#contact" className="btn-outline group">
                  Falar comigo
                  <FiArrowUpRight className="text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.32}>
              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-fg/10 pt-5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  <FiMapPin size={11} />
                  Brasil · Joinville
                </p>

                <span className="hidden h-3 w-px bg-fg/15 sm:block" />

                <div className="flex items-center gap-1.5">
                  <a
                    href="https://github.com/drypzz"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub de Gustavo Palmeira"
                    className="icon-btn h-8 w-8"
                  >
                    <FiGithub size={14} />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/gustavoaap/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn de Gustavo Palmeira"
                    className="icon-btn h-8 w-8"
                  >
                    <FiLinkedin size={14} />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.14} y={26} className="relative mx-auto w-full max-w-[380px]">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] border border-fg/[0.07]"
              />

              <div className="relative overflow-hidden rounded-2xl border border-fg/10 bg-panel p-2">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-page">
                  <Image
                    id="hero-portrait"
                    src="/me.jpg"
                    alt="Retrato de Gustavo Palmeira, desenvolvedor conhecido como Drypzz"
                    fill
                    sizes="(max-width: 768px) 90vw, 380px"
                    className="object-cover grayscale-[15%] transition-all duration-700 hover:scale-[1.02] hover:grayscale-0"
                    priority
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium tracking-tight text-white">Gustavo Palmeira</p>
                      <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                        Analista de Suporte Bitrix24
                      </p>
                    </div>
                    <span className="rounded-full border border-white/20 bg-black/30 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/80 backdrop-blur-md">
                      v5
                    </span>
                  </div>
                </div>
              </div>
            </div>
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
