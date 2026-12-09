"use client";

import React from "react";

const CosmicLights = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute left-1/2 top-[-24%] h-[520px] w-[900px] max-w-[150vw] -translate-x-1/2 rounded-full blur-[140px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgb(var(--accent-rgb) / calc(0.09 * var(--glow-strength))) 0%, transparent 70%)",
        }}
      />

      <div
        className="absolute bottom-[-24%] right-[-12%] h-[420px] w-[520px] rounded-full blur-[140px]"
        style={{
          background:
            "radial-gradient(circle at center, rgb(var(--accent-2-rgb) / calc(0.06 * var(--glow-strength))) 0%, transparent 70%)",
        }}
      />
    </div>
  );
};

export default CosmicLights;
