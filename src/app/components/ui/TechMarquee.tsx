"use client";

import React from "react";

const STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Firebase",
  "Tailwind CSS",
  "PostgreSQL",
  "Docker",
  "Bitrix24",
  "Figma",
];

const TechMarquee = () => {
  return (
    <div
      className="relative overflow-hidden border-y border-fg/10 py-4 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]"
      aria-hidden="true"
    >
      <div className="flex w-max animate-marquee">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {STACK.map((item) => (
              <div key={`${group}-${item}`} className="flex items-center">
                <span className="px-6 font-mono text-[10px] uppercase tracking-[0.26em] text-muted/80 md:px-8">
                  {item}
                </span>
                <span className="h-1 w-1 rounded-full bg-accent/60" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechMarquee;
