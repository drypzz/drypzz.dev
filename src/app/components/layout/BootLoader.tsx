"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Real boot sequence.
 *
 * The overlay is server-rendered on the very first paint, so there is no blank
 * flash before React hydrates. Progress only advances when something actually
 * finishes: hydration, webfonts, the hero portrait and the window `load`
 * event. A hard timeout guarantees the site is never blocked by a slow asset.
 */
const BootLoader = () => {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(12);
  const [label, setLabel] = useState("Iniciando interface");

  const finished = useRef(false);
  const startedAt = useRef(0);
  const progressRef = useRef(12);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    startedAt.current = performance.now();

    let cancelled = false;
    let windowLoaded = document.readyState === "complete";
    let pendingTasks = 0;
    const timers: number[] = [];

    const bump = (value: number, nextLabel: string) => {
      if (cancelled || finished.current) return;

      // Out-of-order milestones (fonts finishing after the image, for example)
      // must never move the label backwards.
      if (value >= progressRef.current) {
        progressRef.current = value;
        setProgress(value);
        setLabel(nextLabel);
      }
    };

    const finish = () => {
      if (cancelled || finished.current) return;

      finished.current = true;
      progressRef.current = 100;
      setProgress(100);
      setLabel("Tudo pronto");

      // A short, deliberate beat makes the transition readable without faking
      // the wait: everything else already loaded for real.
      const elapsed = performance.now() - startedAt.current;
      const hold = Math.max(0, 520 - elapsed);

      timers.push(
        window.setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, hold + 240)
      );
    };

    const maybeFinish = () => {
      if (windowLoaded && pendingTasks === 0) finish();
    };

    const track = (promise: Promise<unknown>) => {
      pendingTasks += 1;

      promise
        .catch(() => undefined)
        .finally(() => {
          pendingTasks -= 1;
          maybeFinish();
        });
    };

    document.documentElement.classList.add("boot-lock");
    bump(26, "Hidratando componentes");

    // 1. Webfonts -----------------------------------------------------
    if (typeof document.fonts?.ready?.then === "function") {
      track(
        document.fonts.ready.then(() => {
          bump(52, "Tipografia carregada");
        })
      );
    } else {
      bump(52, "Tipografia carregada");
    }

    // 2. Hero portrait ------------------------------------------------
    const portrait = document.getElementById("hero-portrait") as HTMLImageElement | null;

    if (portrait) {
      bump(62, "Carregando retrato");

      const decoded = () => bump(84, "Imagem decodificada");

      if (portrait.complete && portrait.naturalWidth > 0) {
        track(
          (portrait.decode?.() ?? Promise.resolve())
            .then(decoded)
            .catch(() => decoded())
        );
      } else {
        track(
          new Promise<void>((resolve) => {
            portrait.addEventListener(
              "load",
              () => {
                decoded();
                resolve();
              },
              { once: true }
            );
            portrait.addEventListener("error", () => resolve(), { once: true });
          })
        );
      }
    }

    // 3. Full document load ------------------------------------------
    const onWindowLoad = () => {
      windowLoaded = true;
      bump(92, "Finalizando recursos");
      maybeFinish();
    };

    if (!windowLoaded) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    // 4. Failsafe ----------------------------------------------------
    timers.push(
      window.setTimeout(() => {
        if (cancelled || finished.current) return;
        bump(96, "Quase lá");
        finish();
      }, 6000)
    );

    // Finish immediately (after the minimum beat) when everything is cached.
    maybeFinish();

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("load", onWindowLoad);
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      document.documentElement.classList.remove("boot-lock");
    }
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="boot-loader"
          id="boot-loader"
          role="status"
          aria-live="polite"
          aria-label="Carregando o portfólio"
          initial={false}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -14, filter: "blur(8px)" }
          }
          transition={{ duration: reduceMotion ? 0.15 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center overflow-hidden bg-page px-6"
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="grid-lines mask-fade absolute inset-0 opacity-70" />
            <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.05] blur-[120px]" />
          </div>

          <div className="relative flex w-full max-w-xs flex-col items-center">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-fg text-base font-bold text-page">
              D
            </span>

            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.32em] text-muted">
              drypzz<span className="text-fg/35">.dev</span>
            </p>

            <div className="mt-10 w-full">
              <div className="flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                <span className="truncate">{label}</span>
                <span className="tabular-nums text-fg/80">{progress}%</span>
              </div>

              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                aria-label="Progresso do carregamento"
                className="mt-3 h-px w-full overflow-hidden bg-fg/10"
              >
                <motion.span
                  className="block h-full bg-accent"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.2em] text-muted/40">
                <span>boot sequence</span>
                <span>v5</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BootLoader;
