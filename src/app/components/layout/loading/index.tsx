"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface LoadingProps {
  fullScreen?: boolean;
  text?: string;
}

const Loading: React.FC<LoadingProps> = ({ fullScreen = true, text = "Carregando" }) => {
  const reduceMotion = useReducedMotion();

  const containerClasses = fullScreen
    ? "fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-page px-6"
    : "flex min-h-[320px] w-full flex-col items-center justify-center bg-transparent px-6";

  return (
    <div className={containerClasses} role="status" aria-live="polite" aria-label={text}>
      {fullScreen && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="grid-lines mask-fade absolute inset-0 opacity-60" />
        </div>
      )}

      <div className="relative flex flex-col items-center">
        <motion.span
          className="grid h-11 w-11 place-items-center rounded-xl bg-fg text-sm font-bold text-page"
          animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          D
        </motion.span>

        <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.3em] text-muted">
          {text}
        </p>

        <div className="mt-4 h-px w-40 overflow-hidden bg-fg/10">
          <motion.span
            className="block h-full w-1/3 bg-accent"
            animate={reduceMotion ? undefined : { x: ["-120%", "320%"] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </div>

      <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.24em] text-muted/35">
        drypzz.dev
      </p>
    </div>
  );
};

export default Loading;
