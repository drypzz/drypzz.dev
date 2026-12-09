"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiArrowUp,
  FiArrowUpRight,
  FiCheck,
  FiCopy,
  FiGithub,
  FiInstagram,
  FiLinkedin,
  FiMapPin,
} from "react-icons/fi";

const SOCIALS = [
  {
    name: "GitHub",
    handle: "@drypzz",
    url: "https://github.com/drypzz",
    icon: <FiGithub size={15} />,
  },
  {
    name: "LinkedIn",
    handle: "in/gustavoaap",
    url: "https://www.linkedin.com/in/gustavoaap/",
    icon: <FiLinkedin size={15} />,
  },
  {
    name: "Instagram",
    handle: "@_gustavoaap",
    url: "https://www.instagram.com/_gustavoaap",
    icon: <FiInstagram size={15} />,
  },
];

const LINKS = [
  { index: "00", label: "Início", href: "#home" },
  { index: "01", label: "Sobre", href: "#about" },
  { index: "02", label: "Stack", href: "#techs" },
  { index: "03", label: "Projetos", href: "#projects" },
  { index: "04", label: "Contato", href: "#contact" },
];

const ModernFooter = () => {
  const currentYear = new Date().getFullYear();
  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedDomain, setCopiedDomain] = useState(false);

  // Acompanha a porcentagem de scroll da página para o anel do botão "Topo"
  useEffect(() => {
    let frame = 0;

    const updateScroll = () => {
      frame = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 1;
      setScrollProgress(ratio);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;

    if (footerRef.current) {
      const rect = footerRef.current.getBoundingClientRect();
      footerRef.current.style.setProperty("--fx", `${e.clientX - rect.left}px`);
      footerRef.current.style.setProperty("--fy", `${e.clientY - rect.top}px`);
    }

    if (wordmarkRef.current) {
      const wRect = wordmarkRef.current.getBoundingClientRect();
      wordmarkRef.current.style.setProperty("--wx", `${e.clientX - wRect.left}px`);
      wordmarkRef.current.style.setProperty("--wy", `${e.clientY - wRect.top}px`);
    }
  };

  const handleMouseLeave = () => {
    if (footerRef.current) {
      footerRef.current.style.setProperty("--fx", "-999px");
      footerRef.current.style.setProperty("--fy", "-999px");
    }

    if (wordmarkRef.current) {
      wordmarkRef.current.style.setProperty("--wx", "-999px");
      wordmarkRef.current.style.setProperty("--wy", "-999px");
    }
  };

  const handleCopyDomain = async () => {
    try {
      await navigator.clipboard.writeText("https://drypzz.me");
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // Parâmetros do anel SVG de progresso
  const ringRadius = 11;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - scrollProgress);

  return (
    <footer
      ref={footerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group/footer relative overflow-hidden border-t border-fg/10 bg-panel/45 backdrop-blur-md"
    >
      {/* Linha luminosa superior sutil no centro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent"
      />

      {/* Glow radial suave acompanhando exatamente a posição real do cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/footer:opacity-100"
        style={{
          background:
            "radial-gradient(340px circle at var(--fx, -999px) var(--fy, -999px), rgb(var(--accent-rgb) / 0.055), transparent 72%)",
        }}
      />

      <div className="container-page relative z-10 pt-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Coluna 1 — Marca, Citação e Redes */}
          <div className="lg:col-span-5">
            <a
              href="#home"
              className="group inline-flex items-center gap-2.5"
              aria-label="Drypzz — início"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page transition-transform duration-300 group-hover:-rotate-6">
                D
              </span>
              <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
                drypzz<span className="text-muted">.dev</span>
              </span>
            </a>

            <figure className="mt-5 max-w-[40ch] border-l-2 border-accent/40 pl-3.5">
              <blockquote className="text-sm italic leading-relaxed text-muted">
                “Somos insignificantes. Por mais que você programe sua vida, a qualquer momento tudo
                pode mudar.”
              </blockquote>
              <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg/70">
                — Ayrton Senna
              </figcaption>
            </figure>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.name} (${social.handle})`}
                  className="group/social inline-flex items-center gap-2 rounded-full border border-fg/15 bg-page/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-all duration-200 hover:border-accent/40 hover:bg-panel hover:text-fg"
                >
                  <span className="transition-colors group-hover/social:text-accent">
                    {social.icon}
                  </span>
                  <span>{social.name}</span>
                  <FiArrowUpRight
                    size={11}
                    className="opacity-50 transition-transform duration-200 group-hover/social:-translate-y-0.5 group-hover/social:translate-x-0.5 group-hover/social:text-accent group-hover/social:opacity-100"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Coluna 2 — Navegação Numerada */}
          <div className="lg:col-span-3">
            <p className="kicker text-muted/65">Navegação</p>
            <nav aria-label="Navegação do rodapé" className="mt-4 flex flex-col gap-2.5">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="group inline-flex w-fit items-center gap-2.5 text-sm text-muted transition-colors hover:text-fg"
                >
                  <span className="font-mono text-[9px] text-fg/30 transition-colors group-hover:text-accent">
                    {link.index}
                  </span>
                  <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                    {link.label}
                  </span>
                </a>
              ))}
            </nav>
          </div>

          {/* Coluna 3 — Cartão de Encerramento / Status & Link Rápido */}
          <div className="lg:col-span-4">
            <p className="kicker text-muted/65">Status</p>

            <div className="mt-4 rounded-2xl border border-fg/10 bg-page/60 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg/85">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  Online
                </span>

                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted/60">
                  {Math.round(scrollProgress * 100)}% lido
                </span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <FiMapPin size={11} className="text-accent" />
                Joinville · Santa Catarina, BR
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-fg/10 pt-3">
                <span className="truncate font-mono text-[11px] text-fg/80">drypzz.me</span>

                <button
                  type="button"
                  onClick={handleCopyDomain}
                  aria-label="Copiar endereço do portfólio"
                  className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 bg-panel px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent/40 hover:text-fg"
                >
                  {copiedDomain ? (
                    <>
                      <FiCheck size={11} className="text-success" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <FiCopy size={11} />
                      Copiar URL
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Barra Inferior: Copyright + Botão Topo com Anel de Progresso */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-fg/10 py-6 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-muted/60 md:justify-start md:text-left">
            <span>© 2024 — {currentYear} Drypzz</span>
            <span className="text-fg/20">·</span>
            <span>Todos os direitos reservados</span>
          </div>

          <motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            aria-label="Voltar ao topo da página"
            className="group inline-flex items-center gap-2.5 rounded-full border border-fg/15 bg-page/70 py-1.5 pl-4 pr-2 backdrop-blur-md transition-colors hover:border-accent/40 hover:bg-panel"
          >
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors group-hover:text-fg">
              Voltar ao topo
            </span>

            {/* Anel SVG de progresso + seta */}
            <span className="relative grid h-7 w-7 place-items-center">
              <svg
                className="absolute inset-0 -rotate-90"
                width="28"
                height="28"
                viewBox="0 0 28 28"
                aria-hidden="true"
              >
                <circle
                  cx="14"
                  cy="14"
                  r={ringRadius}
                  fill="none"
                  stroke="rgb(var(--fg-rgb) / 0.12)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="14"
                  cy="14"
                  r={ringRadius}
                  fill="none"
                  stroke="rgb(var(--accent-rgb))"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-150 ease-out"
                />
              </svg>

              <FiArrowUp
                size={12}
                className="relative z-10 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-accent"
              />
            </span>
          </motion.button>
        </div>
      </div>

      {/* Wordmark Monumental com Revelação Óptica Restrita à Posição Real do Cursor */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        className="pointer-events-none relative -mb-5 select-none overflow-hidden text-center text-[22vw] font-bold leading-none tracking-[-0.07em] md:-mb-14"
      >
        {/* Camada base sutil */}
        <span className="block text-fg/[0.025]">DRYPZZ</span>

        {/* Camada iluminada revelada apenas quando o cursor passa sobre/próximo às letras */}
        <span
          className="absolute inset-0 block text-accent/25"
          style={{
            WebkitMaskImage:
              "radial-gradient(240px circle at var(--wx, -999px) var(--wy, -999px), #000 0%, transparent 75%)",
            maskImage:
              "radial-gradient(240px circle at var(--wx, -999px) var(--wy, -999px), #000 0%, transparent 75%)",
          }}
        >
          DRYPZZ
        </span>
      </div>
    </footer>
  );
};

export default ModernFooter;