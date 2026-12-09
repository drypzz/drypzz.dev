"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";

import { TECH_DATA } from "@/app/utils/constants";

import SectionHeader from "../../ui/SectionHeader";

const CATEGORIES = [
  { id: "All", label: "Todos" },
  { id: "Frontend", label: "Frontend" },
  { id: "Backend", label: "Backend" },
  { id: "Tools", label: "Ferramentas" },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];
type TechItem = (typeof TECH_DATA)[number];

interface TechCardProps {
  tech: TechItem;
  index: number;
  activeCategory: CategoryId;
  hoveredTech: TechItem | null;
  onHoverStart: (tech: TechItem) => void;
  onHoverEnd: () => void;
  onSelectCategory: (category: CategoryId) => void;
  reduceMotion: boolean;
}

const TechCard = ({
  tech,
  index,
  activeCategory,
  hoveredTech,
  onHoverStart,
  onHoverEnd,
  onSelectCategory,
  reduceMotion,
}: TechCardProps) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const Icon = tech.icon;

  // Valores físicos para inclinação magnética 3D sem re-renderizar o React
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(normX);
    mouseY.set(normY);
  };

  const handleMouseEnter = () => {
    onHoverStart(tech);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    onHoverEnd();
  };

  const isSelfHovered = hoveredTech?.name === tech.name;
  const isRelatedCategory =
    activeCategory === "All" &&
    hoveredTech !== null &&
    !isSelfHovered &&
    hoveredTech.category === tech.category;
  const isDimmed =
    activeCategory === "All" &&
    hoveredTech !== null &&
    !isSelfHovered &&
    !isRelatedCategory;

  const canFilterCategory =
    activeCategory === "All" &&
    CATEGORIES.some((cat) => cat.id === tech.category);

  // Onda diagonal baseada na coluna e linha aproximada
  const waveDelay = reduceMotion
    ? 0
    : Math.min(((index % 4) + Math.floor(index / 4)) * 0.035, 0.28);

  return (
    <motion.div
      layout="position"
      initial={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.92, y: 14, filter: "blur(4px)" }
      }
      animate={{
        opacity: isDimmed ? 0.48 : 1,
        scale: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.92, filter: "blur(4px)" }
      }
      transition={{
        opacity: { duration: 0.24 },
        scale: { duration: 0.34, delay: waveDelay, ease: [0.22, 1, 0.36, 1] },
        y: { duration: 0.34, delay: waveDelay, ease: [0.22, 1, 0.36, 1] },
        filter: { duration: 0.28, delay: waveDelay },
        layout: { type: "spring", stiffness: 320, damping: 28 },
      }}
      style={{ perspective: 900 }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          reduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-colors duration-300 ${
          isSelfHovered
            ? "border-accent/45 bg-panel shadow-[0_12px_32px_-12px_rgb(var(--accent-rgb)/0.22)]"
            : isRelatedCategory
              ? "border-accent/25 bg-panel/85"
              : "border-fg/10 bg-panel/60 hover:border-fg/25"
        }`}
      >
        {/* Cantoneiras ópticas que travam no card ativo */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-2.5 top-2.5 h-2 w-2 border-l border-t border-accent transition-all duration-300 ${
            isSelfHovered
              ? "translate-x-0 translate-y-0 opacity-100"
              : "-translate-x-1 -translate-y-1 opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-2.5 top-2.5 h-2 w-2 border-r border-t border-accent transition-all duration-300 ${
            isSelfHovered
              ? "translate-x-0 translate-y-0 opacity-100"
              : "translate-x-1 -translate-y-1 opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-b border-l border-accent transition-all duration-300 ${
            isSelfHovered
              ? "translate-x-0 translate-y-0 opacity-100"
              : "-translate-x-1 translate-y-1 opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r border-accent transition-all duration-300 ${
            isSelfHovered
              ? "translate-x-0 translate-y-0 opacity-100"
              : "translate-x-1 translate-y-1 opacity-0"
          }`}
        />

        {/* Topo: Ícone com elevação + índice / sinal de afinidade */}
        <div className="relative z-10 flex items-start justify-between">
          <div
            className={`relative grid h-10 w-10 place-items-center rounded-xl border transition-all duration-300 ${
              isSelfHovered
                ? "-translate-y-0.5 scale-105 border-accent/50 bg-accent/15 shadow-[0_0_20px_rgb(var(--accent-rgb)/0.25)]"
                : isRelatedCategory
                  ? "border-accent/25 bg-accent/[0.06]"
                  : "border-fg/10 bg-page/80"
            }`}
          >
            <Icon
              aria-hidden="true"
              className={`text-lg transition-colors duration-300 ${
                isSelfHovered || isRelatedCategory ? "text-accent" : "text-muted"
              }`}
              style={{ color: undefined }}
            />
          </div>

          <div className="flex items-center gap-1.5">
            {isRelatedCategory && (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent/80" />
            )}
            <span
              className={`font-mono text-[9px] transition-colors duration-300 ${
                isSelfHovered
                  ? "text-accent"
                  : isRelatedCategory
                    ? "text-fg/70"
                    : "text-fg/25"
              }`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Base: Nome e categoria interativa */}
        <div className="relative z-10 mt-8">
          <p className="text-sm font-medium tracking-tight text-fg transition-transform duration-300 group-hover:translate-x-0.5">
            {tech.name}
          </p>

          {canFilterCategory ? (
            <button
              type="button"
              onClick={() => onSelectCategory(tech.category as CategoryId)}
              title={`Filtrar por ${tech.category}`}
              className={`mt-1 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.16em] transition-colors ${
                isSelfHovered || isRelatedCategory
                  ? "text-accent/90 hover:text-accent"
                  : "text-muted/70 hover:text-accent"
              }`}
            >
              {tech.category}
              <FiArrowUpRight
                className={`transition-all duration-200 ${
                  isSelfHovered ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
                }`}
              />
            </button>
          ) : (
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted/70">
              {tech.category}
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

const ModernTechs = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("All");
  const [hoveredTech, setHoveredTech] = useState<TechItem | null>(null);
  const gridWrapperRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const filteredTechs =
    activeCategory === "All"
      ? TECH_DATA
      : TECH_DATA.filter((tech) => tech.category === activeCategory);

  const countFor = (category: CategoryId) =>
    category === "All"
      ? TECH_DATA.length
      : TECH_DATA.filter((tech) => tech.category === category).length;

  // Atualiza a lanterna radial diretamente via CSS custom properties (zero re-render)
  const handleGridMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = gridWrapperRef.current;
    if (!el || reduceMotion) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--grid-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--grid-y", `${e.clientY - rect.top}px`);
  };

  const handleGridMouseLeave = () => {
    const el = gridWrapperRef.current;
    if (!el) return;
    el.style.setProperty("--grid-x", "-999px");
    el.style.setProperty("--grid-y", "-999px");
    setHoveredTech(null);
  };

  const progressRatio =
    TECH_DATA.length > 0 ? (filteredTechs.length / TECH_DATA.length) * 100 : 0;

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
            <div
              role="tablist"
              aria-label="Filtrar tecnologias por categoria"
              className="inline-flex flex-wrap gap-1 rounded-full border border-fg/10 bg-panel/70 p-1 backdrop-blur-md"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category.id)}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-200 ${
                      isActive ? "text-page" : "text-muted hover:text-fg"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="stack-category-pill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full bg-fg"
                      />
                    )}

                    <span className="relative z-10 inline-flex items-center">
                      {category.label}
                      <span
                        className={`ml-1.5 text-[9px] transition-colors ${
                          isActive ? "text-page/65" : "text-muted/50"
                        }`}
                      >
                        {countFor(category.id)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          }
        />

        {/* Área da grade com iluminação óptica contínua */}
        <div
          ref={gridWrapperRef}
          onMouseMove={handleGridMouseMove}
          onMouseLeave={handleGridMouseLeave}
          className="group/grid relative mt-12 rounded-3xl border border-fg/[0.07] bg-fg/[0.015] p-3 sm:p-4"
        >
          {/* Glow radial que segue o cursor por trás dos cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover/grid:opacity-100"
            style={{
              background:
                "radial-gradient(380px circle at var(--grid-x, -999px) var(--grid-y, -999px), rgb(var(--accent-rgb) / 0.11), transparent 72%)",
            }}
          />

          <motion.div
            layout
            transition={
              reduceMotion
                ? { duration: 0 }
                : { layout: { type: "spring", stiffness: 300, damping: 28 } }
            }
            className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredTechs.map((tech, index) => (
                <TechCard
                  key={tech.name}
                  tech={tech}
                  index={index}
                  activeCategory={activeCategory}
                  hoveredTech={hoveredTech}
                  onHoverStart={setHoveredTech}
                  onHoverEnd={() => setHoveredTech(null)}
                  onSelectCategory={setActiveCategory}
                  reduceMotion={reduceMotion}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Barra de telemetria dinâmica */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/75">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                hoveredTech ? "bg-accent animate-ping" : "bg-fg/30"
              }`}
            />
            {hoveredTech ? (
              <span>
                Inspecionando:{" "}
                <strong className="font-medium text-fg">{hoveredTech.name}</strong>{" "}
                <span className="text-muted/60">· {hoveredTech.category}</span>
              </span>
            ) : (
              <span>
                {activeCategory === "All"
                  ? "Passe o cursor para mapear o ecossistema"
                  : `Filtro ativo · ${
                      CATEGORIES.find((c) => c.id === activeCategory)?.label
                    }`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 sm:min-w-[240px]">
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-fg/10">
              <motion.div
                className="h-full bg-accent/80"
                initial={false}
                animate={{ width: `${progressRatio}%` }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 260, damping: 28 }
                }
              />
            </div>

            <p className="shrink-0 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
              {filteredTechs.length} de {TECH_DATA.length}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModernTechs;