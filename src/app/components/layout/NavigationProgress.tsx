"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Navigation activity bar.
 *
 * It starts on a real internal link click (before Next.js resolves the RSC
 * payload) and completes when the new pathname is committed. Unlike a fake
 * spinner, the end state is driven by the router, so it cannot get stuck.
 */
const NavigationProgress = () => {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [active, setActive] = useState(false);
  const [value, setValue] = useState(0);
  const timers = useRef<number[]>([]);
  const startedFrom = useRef<string | null>(null);
  const finishRef = useRef<() => void>(() => undefined);

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  const start = useCallback(() => {
    clearTimers();
    startedFrom.current = window.location.pathname;
    setValue(10);
    setActive(true);

    [180, 420, 760, 1120].forEach((delay, index) => {
      timers.current.push(
        window.setTimeout(() => {
          // Ease towards 90% while the router works, never past it.
          setValue(28 + index * 18);
        }, delay)
      );
    });
  }, [clearTimers]);

  const complete = useCallback(() => {
    if (!active) return;

    clearTimers();
    setValue(100);

    timers.current.push(
      window.setTimeout(() => {
        setActive(false);
        setValue(0);
      }, 340)
    );
  }, [active, clearTimers]);

  useEffect(() => {
    finishRef.current = complete;
  }, [complete]);

  // Start on internal navigations.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("target") && anchor.getAttribute("target") !== "_self") return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        // Same route (hash anchors, for example): no navigation to report.
        return;
      }

      start();
    };

    const onPopState = () => start();

    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("popstate", onPopState);

    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
  }, [clearTimers, start]);

  // Finish when the router commits the next URL.
  useEffect(() => {
    if (startedFrom.current === null) return;
    if (startedFrom.current === pathname) return;

    startedFrom.current = null;
    finishRef.current();
  }, [pathname]);

  useEffect(() => clearTimers, [clearTimers]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="route-progress"
          id="navigation-progress"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px]"
        >
          <motion.span
            className="block h-full origin-left bg-accent shadow-[0_0_12px_rgb(var(--accent-rgb)/0.55)]"
            animate={{ width: `${value}%` }}
            transition={{
              duration: reduceMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NavigationProgress;
