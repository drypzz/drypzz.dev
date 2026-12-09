"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Navigation activity bar.
 *
 * Starts only when navigating to a different pathname (ignoring same-page
 * hash anchors like #about, query params, and modal history states) and
 * completes once Next.js commits the new pathname.
 */
const NavigationProgress = () => {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [active, setActive] = useState(false);
  const [value, setValue] = useState(0);

  const timers = useRef<number[]>([]);
  const isNavigating = useRef(false);
  const startedFrom = useRef<string | null>(null);
  const currentPathname = useRef(pathname);
  const finishRef = useRef<() => void>(() => undefined);

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  const complete = useCallback(() => {
    if (!isNavigating.current) return;

    isNavigating.current = false;
    startedFrom.current = null;
    clearTimers();
    setValue(100);

    timers.current.push(
      window.setTimeout(() => {
        setActive(false);
        setValue(0);
      }, 340)
    );
  }, [clearTimers]);

  const start = useCallback(
    (fromPath: string) => {
      clearTimers();
      isNavigating.current = true;
      startedFrom.current = fromPath;
      setValue(12);
      setActive(true);

      [180, 420, 760, 1120].forEach((delay, index) => {
        timers.current.push(
          window.setTimeout(() => {
            // Ease towards 82% while the router works, never past it.
            setValue(28 + index * 18);
          }, delay)
        );
      });

      // Failsafe: never leave the bar stuck if a route transition is aborted.
      timers.current.push(
        window.setTimeout(() => {
          finishRef.current();
        }, 8000)
      );
    },
    [clearTimers]
  );

  useEffect(() => {
    finishRef.current = complete;
  }, [complete]);

  // Listen to real route navigations only.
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

      // Ignore same-route navigations (hash links like /#about or modal query params).
      if (url.pathname === window.location.pathname) {
        return;
      }

      start(window.location.pathname);
    };

    const onPopState = () => {
      const nextPathname = window.location.pathname;

      // Browser already updated window.location on popstate.
      // If the pathname did not change, it was a hash anchor (#about) or a
      // modal history state — not a page navigation.
      if (nextPathname === currentPathname.current) {
        return;
      }

      start(currentPathname.current);
    };

    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("popstate", onPopState);

    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
  }, [clearTimers, start]);

  // Complete when Next.js commits the new pathname.
  useEffect(() => {
    const previousPathname = currentPathname.current;
    currentPathname.current = pathname;

    if (!isNavigating.current || startedFrom.current === null) return;
    if (previousPathname === pathname && startedFrom.current === pathname) return;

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