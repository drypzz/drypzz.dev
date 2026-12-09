"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { TECH_DATA } from "@/app/utils/constants";

import SectionHeader from "../../ui/SectionHeader";

const CATEGORIES = [
  { id: "All", label: "Todos" },
  { id: "Frontend", label: "Frontend" },
  { id: "Backend", label: "Backend" },
  { id: "Tools", label: "Ferramentas" },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

const ModernTechs = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("All");

  const filteredTechs =
    activeCategory === "All"
      ? TECH_DATA
      : TECH_DATA.filter((tech) => tech.category === activeCategory);

  const countFor = (category: CategoryId) =>
    category === "All"
      ? TECH_DATA.length
      : TECH_DATA.filter((tech) => tech.category === category).length;

  return (
    <section id="techs" className="section-pad relative">
      <div className="container-page">
        <SectionHeader
          index="02"
          label="Stack"
          title={
            <>
              Ferramentas do
              <br />
              <span className="text-muted">dia a dia.</span>
            </>
          }
          meta={
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    aria-pressed={isActive}
                    className={`relative rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? "bg-fg text-page"
                        : "text-muted hover:bg-fg/[0.05] hover:text-fg"
                    }`}
                  >
                    {category.label}
                    <span
                      className={`ml-1.5 text-[9px] ${
                        isActive ? "text-page/60" : "text-muted/50"
                      }`}
                    >
                      {countFor(category.id)}
                    </span>
                  </button>
                );
              })}
            </div>
          }
        />

        <motion.div
          layout
          className="mt-12 grid grid-cols-2 border-l border-t border-fg/10 sm:grid-cols-3 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredTechs.map((tech, index) => {
              const Icon = tech.icon;

              return (
                <motion.div
                  layout
                  key={tech.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="group relative border-b border-r border-fg/10 p-5 transition-colors duration-300 hover:bg-fg/[0.025]"
                >
                  <div className="flex items-start justify-between">
                    <Icon
                      aria-hidden="true"
                      className="text-xl text-muted transition-colors duration-300 group-hover:text-fg"
                      style={{ color: undefined }}
                    />
                    <span className="font-mono text-[9px] text-fg/25">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-8">
                    <p className="text-sm font-medium tracking-tight text-fg">{tech.name}</p>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted/70">
                      {tech.category}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <p className="mt-6 text-right font-mono text-[9px] uppercase tracking-[0.18em] text-muted/50">
          {filteredTechs.length} de {TECH_DATA.length} tecnologias
        </p>
      </div>
    </section>
  );
};

export default ModernTechs;
