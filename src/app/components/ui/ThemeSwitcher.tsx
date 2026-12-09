"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiChevronDown, FiCloudSnow, FiDroplet, FiMoon, FiStar, FiSun } from "react-icons/fi";

import {
  THEME_OPTIONS,
  useTheme,
  type Theme,
} from "@/app/components/providers/ThemeProvider";

const THEME_ICONS: Record<Theme, React.ComponentType<{ size?: number; className?: string }>> = {
  default: FiStar,
  dark: FiMoon,
  light: FiSun,
  ocean: FiDroplet,
  natal: FiCloudSnow,
};

const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const active = THEME_OPTIONS.find((option) => option.id === theme) ?? THEME_OPTIONS[0];
  const ActiveIcon = THEME_ICONS[active.id];

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Tema: ${active.label}`}
        className="flex h-9 items-center gap-1.5 rounded-full border border-fg/15 bg-page/60 pl-2.5 pr-2 text-muted transition-colors hover:border-fg/25 hover:text-fg"
      >
        <ActiveIcon size={13} />
        <span className="hidden text-xs font-medium sm:inline">{active.label}</span>
        <FiChevronDown
          size={11}
          className={`opacity-50 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Selecionar tema"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-fg/10 bg-panel p-1.5 shadow-lift"
          >
            {THEME_OPTIONS.map((option) => {
              const Icon = THEME_ICONS[option.id];
              const selected = option.id === theme;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setTheme(option.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    selected
                      ? "bg-fg/[0.06] text-fg"
                      : "text-muted hover:bg-fg/[0.04] hover:text-fg"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-fg/15"
                    style={{ background: option.swatch }}
                  >
                    <Icon
                      size={11}
                      className={option.id === "light" ? "text-slate-800" : "text-white"}
                    />
                  </span>
                  <span className="flex-1">{option.label}</span>
                  {selected && <FiCheck size={12} className="text-accent" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeSwitcher;
