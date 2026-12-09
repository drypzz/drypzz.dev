"use client";

import React from "react";
import { FiArrowUp, FiGithub, FiInstagram, FiLinkedin } from "react-icons/fi";

const SOCIALS = [
  { name: "GitHub", url: "https://github.com/drypzz", icon: <FiGithub size={15} /> },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/gustavoaap/", icon: <FiLinkedin size={15} /> },
  { name: "Instagram", url: "https://www.instagram.com/_gustavoaap", icon: <FiInstagram size={15} /> },
];

const LINKS = [
  { label: "Início", href: "#home" },
  { label: "Sobre", href: "#about" },
  { label: "Stack", href: "#techs" },
  { label: "Projetos", href: "#projects" },
  { label: "Contato", href: "#contact" },
];

const ModernFooter = () => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden border-t border-fg/10">
      <div className="container-page relative z-10 pt-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-14">
          <div className="lg:col-span-2">
            <a href="#home" className="inline-flex items-center gap-2.5" aria-label="Drypzz — início">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page">
                D
              </span>
              <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
                drypzz<span className="text-muted">.dev</span>
              </span>
            </a>

            <p className="mt-5 text-sm leading-relaxed text-muted">
              Joinville - SC
            </p>

            <div className="mt-6 flex items-center gap-1.5">
              {SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="icon-btn h-8 w-8"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="kicker text-muted/60">Navegação</p>
            <nav aria-label="Navegação do rodapé" className="mt-4 flex flex-col gap-2.5">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="w-fit text-sm text-muted transition-colors hover:text-fg"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-fg/10 py-6 md:flex-row">
          <p className="text-center font-mono text-[9px] uppercase tracking-[0.14em] text-muted/50 md:text-left">
            © 2024 · {currentYear}
          </p>

          <div className="flex items-center gap-5">

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2 transition-colors hover:border-fg/25"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted group-hover:text-fg">
                Topo
              </span>
              <FiArrowUp
                size={11}
                className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-fg"
              />
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none relative -mb-5 select-none overflow-hidden text-center text-[22vw] font-bold leading-none tracking-[-0.07em] text-fg/[0.022] md:-mb-14"
      >
        DRYPZZ
      </div>
    </footer>
  );
};

export default ModernFooter;
