"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiGithub, FiLinkedin, FiMenu, FiX } from "react-icons/fi";

import ThemeSwitcher from "../ui/ThemeSwitcher";

const NAV_LINKS = [
  { id: "home", label: "Início", index: "00" },
  { id: "about", label: "Sobre", index: "01" },
  { id: "techs", label: "Stack", index: "02" },
  { id: "projects", label: "Projetos", index: "03" },
  { id: "contact", label: "Contato", index: "04" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let frame = 0;

    const updateActive = () => {
      frame = 0;
      const probe = window.innerHeight * 0.34;
      let current = NAV_LINKS[0].id;

      for (const link of NAV_LINKS) {
        const section = document.getElementById(link.id);
        if (section && section.getBoundingClientRect().top <= probe) {
          current = link.id;
        }
      }

      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const content = document.getElementById("content") ?? document.body;
    const observer = new MutationObserver(updateActive);
    observer.observe(content, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`border-b transition-colors duration-300 ${
          scrolled || open
            ? "border-fg/10 bg-page/80 backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <a href="#home" className="group flex items-center gap-2.5" aria-label="Drypzz — início">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page transition-transform duration-300 group-hover:-rotate-6">
              D
            </span>
            <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
              drypzz<span className="text-muted">.dev</span>
            </span>
          </a>

          <nav aria-label="Navegação principal" className="hidden items-center md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id;

              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative px-3.5 py-2 text-[13px] transition-colors ${
                    isActive ? "text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-fg transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeSwitcher />

            <a
              href="#contact"
              className="hidden items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-xs font-semibold text-page transition-colors hover:bg-fg/90 sm:inline-flex"
            >
              Vamos conversar
              <FiArrowUpRight size={13} />
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              className="grid h-9 w-9 place-items-center rounded-full border border-fg/15 text-fg transition-colors hover:border-fg/30 md:hidden"
            >
              {open ? <FiX size={16} /> : <FiMenu size={16} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 z-40 origin-top border-b border-fg/10 bg-page/95 px-5 pb-8 pt-6 backdrop-blur-2xl md:hidden"
          >
            <nav aria-label="Navegação mobile" className="flex flex-col">
              {NAV_LINKS.map((link, index) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * index, duration: 0.3 }}
                  className="flex items-baseline justify-between border-b border-fg/10 py-4 text-2xl font-medium tracking-tight text-fg"
                >
                  {link.label}
                  <span className="font-mono text-[10px] text-muted/70">{link.index}</span>
                </motion.a>
              ))}
            </nav>

            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/drypzz"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="icon-btn h-8 w-8"
                >
                  <FiGithub size={14} />
                </a>
                <a
                  href="https://www.linkedin.com/in/gustavoaap/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="icon-btn h-8 w-8"
                >
                  <FiLinkedin size={14} />
                </a>
              </div>

              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg"
              >
                Vamos conversar <FiArrowUpRight size={13} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
