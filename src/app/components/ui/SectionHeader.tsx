"use client";

import React from "react";

import Reveal from "./Reveal";

interface SectionHeaderProps {
  index: string;
  label: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  label,
  title,
  description,
  meta,
  align = "left",
  className = "",
}) => {
  const isCentered = align === "center";

  return (
    <Reveal className={className}>
      <div className={isCentered ? "text-center" : ""}>
        <div
          className={`flex items-center gap-3 ${isCentered ? "justify-center" : ""}`}
        >
          <span className="font-mono text-[10px] text-fg/45">{index}</span>
          <span className="h-px w-8 bg-fg/20" />
          <span className="kicker text-fg/70">{label}</span>
        </div>

        <div
          className={`mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${
            isCentered ? "items-center" : ""
          }`}
        >
          <h2 className="display max-w-2xl text-balance text-3xl text-fg sm:text-4xl lg:text-[2.9rem]">
            {title}
          </h2>
          {meta ? <div className="shrink-0">{meta}</div> : null}
        </div>

        {description ? (
          <p
            className={`mt-4 max-w-xl text-sm leading-relaxed text-muted md:text-base ${
              isCentered ? "mx-auto" : ""
            }`}
          >
            {description}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
};

export default SectionHeader;
