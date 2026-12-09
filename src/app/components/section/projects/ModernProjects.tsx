"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FiAlertTriangle,
  FiArrowRight,
  FiArrowUp,
  FiArrowUpRight,
  FiEye,
  FiFolder,
  FiGithub,
  FiSearch,
  FiX,
} from "react-icons/fi";

import type { Project } from "@/app/utils/props";
import { useProjectView } from "@/app/hooks/useProjectView";

import ProjectImage from "../../ui/ProjectImage";
import SectionHeader from "../../ui/SectionHeader";
import useProjects from "./index.rules";

const ModernModal = dynamic(() => import("@/app/components/common/modal/ModernModal"), {
  ssr: false,
});

type SortMode = "recent" | "popular";

const formatProjectDate = (dateString?: string) => {
  if (!dateString) return "";
  return new Date(dateString)
    .toLocaleDateString("pt-BR", { month: "short", year: "numeric" })
    .replace(".", "");
};

const getLinkMeta = (url?: string) => {
  if (!url) return { label: "case study", isGithub: false };
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const isGithub = host.includes("github.com");
    if (isGithub) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      return {
        label: parts.length >= 2 ? `${parts[0]}/${parts[1]}` : host,
        isGithub: true,
      };
    }
    return { label: host, isGithub: false };
  } catch {
    return { label: "preview", isGithub: false };
  }
};

const SkeletonCard = ({ featured = false }: { featured?: boolean }) => (
  <div
    className={`surface overflow-hidden ${featured ? "lg:col-span-2 lg:grid lg:grid-cols-[1.25fr_1fr]" : ""
      }`}
  >
    <div className="skeleton aspect-[16/10] h-full rounded-none" />
    <div className="space-y-3 p-6">
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-2.5 w-full" />
      <div className="skeleton h-2.5 w-4/5" />
      <div className="flex gap-2 pt-3">
        <div className="skeleton h-5 w-16 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

interface ProjectCardProps {
  project: Project;
  index: number;
  featured: boolean;
  reduceMotion: boolean;
  onOpen: (project: Project) => void;
  onSelectTech: (tech: string) => void;
}

const ProjectCard = ({
  project,
  index,
  featured,
  reduceMotion,
  onOpen,
  onSelectTech,
}: ProjectCardProps) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const linkMeta = getLinkMeta(project.link);
  const views = project.views ?? 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--px", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--py", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      ref={cardRef}
      layout="position"
      onMouseMove={handleMouseMove}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: { duration: 0.16 } }}
      transition={{
        duration: 0.45,
        delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.24),
        ease: [0.16, 1, 0.3, 1],
        layout: { type: "spring", stiffness: 320, damping: 30 },
      }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-fg/10 bg-panel/75 backdrop-blur-md transition-colors duration-300 hover:border-fg/25 hover:bg-panel ${featured ? "lg:col-span-2 lg:grid lg:grid-cols-[1.22fr_1fr]" : ""
        }`}
    >
      {/* Spotlight óptico que acompanha o cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(340px circle at var(--px, 50%) var(--py, 50%), rgb(var(--accent-rgb) / 0.11), transparent 70%)",
        }}
      />

      {/* Filete superior iluminado no hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px origin-left scale-x-0 bg-accent/80 transition-transform duration-300 ease-out group-hover:scale-x-100"
      />

      {/* Botão principal acessível cobrindo o card */}
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`Ver detalhes do projeto ${project.title}`}
        className="absolute inset-0 z-20 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/70"
      />

      {/* Área visual com barra superior estilo janela */}
      <div
        className={`relative flex flex-col overflow-hidden bg-page ${featured ? "min-h-[240px] lg:h-full" : "aspect-[16/10]"
          }`}
      >
        {/* Barra minimalista de janela */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-black/45 px-3.5 py-2 backdrop-blur-md">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/20 transition-colors group-hover:bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-white/20 transition-colors group-hover:bg-amber-400/70" />
            <span className="h-2 w-2 rounded-full bg-white/20 transition-colors group-hover:bg-emerald-400/70" />
          </div>

          <span className="max-w-[160px] truncate font-mono text-[9px] tracking-[0.08em] text-white/65">
            {linkMeta.label}
          </span>

          <span className="font-mono text-[9px] text-white/45">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Imagem do projeto */}
        <div className="relative flex-1 overflow-hidden">
          <ProjectImage
            src={project.imageUrl}
            alt={project.title}
            sizes={
              featured
                ? "(max-width: 1024px) 100vw, 55vw"
                : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            }
            className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
            priority={index < 3}
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          {/* Badges inferiores sobre a imagem */}
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {featured && (
                <span className="rounded-full border border-accent/40 bg-black/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-accent backdrop-blur-md">
                  Destaque
                </span>
              )}
              {project.createdAt && (
                <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
                  {formatProjectDate(project.createdAt)}
                </span>
              )}
            </div>

            {views > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[9px] text-white/80 backdrop-blur-md">
                <FiEye size={10} />
                {views}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Conteúdo editorial */}
      <div className={`relative flex flex-1 flex-col ${featured ? "p-6 lg:p-7" : "p-5"}`}>
        <div className="flex items-start justify-between gap-3">
          <h3
            className={`font-semibold tracking-tight text-fg transition-colors group-hover:text-accent ${featured ? "text-xl lg:text-2xl" : "text-base"
              }`}
          >
            {project.title}
          </h3>

          {/* Atalho externo direto (fica acima do botão overlay via z-30) */}
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir link externo de ${project.title}`}
              title={linkMeta.isGithub ? "Abrir repositório no GitHub" : "Abrir projeto online"}
              className="relative z-30 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-fg/15 bg-page/70 text-muted transition-all duration-200 hover:border-accent/50 hover:bg-accent hover:text-page"
            >
              {linkMeta.isGithub ? <FiGithub size={13} /> : <FiArrowUpRight size={14} />}
            </a>
          ) : (
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-fg/10 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-fg">
              <FiArrowRight size={13} />
            </span>
          )}
        </div>

        <p
          className={`mt-2.5 leading-relaxed text-muted ${featured ? "line-clamp-4 text-sm" : "line-clamp-2 text-sm"
            }`}
        >
          {project.description ||
            "by Drypzz"}
        </p>

        {/* Tags clicáveis para filtrar por tecnologia */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(project.techs ?? []).slice(0, featured ? 5 : 3).map((tech, techIndex) => (
              <button
                key={`${project.id}-${tech}-${techIndex}`}
                type="button"
                onClick={() => onSelectTech(tech)}
                title={`Filtrar projetos com ${tech}`}
                className="relative z-30 rounded-full border border-fg/10 bg-fg/[0.02] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
              >
                {tech}
              </button>
            ))}
            {(project.techs?.length ?? 0) > (featured ? 5 : 3) && (
              <span className="px-1 font-mono text-[9px] text-muted/60">
                +{(project.techs?.length ?? 0) - (featured ? 5 : 3)}
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70 transition-colors group-hover:text-fg">
            Detalhes
            <FiArrowRight
              size={11}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </motion.article>
  );
};

const ModernProjects = () => {
  const { projects, loading, error } = useProjects();
  const { incrementView } = useProjectView();
  const reduceMotion = useReducedMotion() ?? false;

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [activeTech, setActiveTech] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");

  const techFilters = useMemo(() => {
    const counts = new Map<string, number>();

    projects.forEach((project) => {
      (project.techs ?? []).forEach((tech) => {
        counts.set(tech, (counts.get(tech) ?? 0) + 1);
      });
    });

    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([tech, count]) => ({ tech, count }));
  }, [projects]);

  const sortedProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      const matchesTech =
        activeTech === "Todos" || (project.techs ?? []).includes(activeTech);
      if (!matchesTech) return false;

      if (!query) return true;

      const inTitle = project.title?.toLowerCase().includes(query);
      const inDesc = project.description?.toLowerCase().includes(query);
      const inTechs = (project.techs ?? []).some((t) => t.toLowerCase().includes(query));
      return inTitle || inDesc || inTechs;
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "popular") {
        const diff = (b.views ?? 0) - (a.views ?? 0);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [activeTech, projects, searchQuery, sortMode]);

  const isDefaultView =
    activeTech === "Todos" && searchQuery.trim() === "" && sortMode === "recent";

  // Na visão padrão com destaque (ocupa 2 colunas), exibe 5 cards para fechar 2 linhas completas (2+1 e 1+1+1)
  const initialLimit = isDefaultView && sortedProjects.length >= 5 ? 5 : 6;
  const visibleProjects = showAll ? sortedProjects : sortedProjects.slice(0, initialLimit);

  const selectedIndex = useMemo(() => {
    if (!selectedProject) return -1;
    return sortedProjects.findIndex(
      (p) => (p.id && p.id === selectedProject.id) || p.title === selectedProject.title
    );
  }, [selectedProject, sortedProjects]);

  const handleFilter = (tech: string) => {
    setActiveTech(tech);
    setShowAll(false);
  };

  const handleResetFilters = () => {
    setActiveTech("Todos");
    setSearchQuery("");
    setSortMode("recent");
    setShowAll(false);
  };

  const handleOpenModal = (project: Project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
    if (project.id) {
      incrementView(project.id);
    }
  };

  const handleNavigateModal = (nextIndex: number) => {
    const nextProject = sortedProjects[nextIndex];
    if (!nextProject) return;
    setSelectedProject(nextProject);
    if (nextProject.id) {
      incrementView(nextProject.id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedProject(null), 220);
  };

  return (
    <section id="projects" className="section-pad relative">
      <div className="container-page">
        <SectionHeader
          index="03"
          label="Projetos"
          title={
            <>
              Trabalhos
              <br />
              <span className="text-muted">selecionados.</span>
            </>
          }
          meta={
            !loading && !error && projects.length > 0 ? (
              <div className="flex items-center gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {String(sortedProjects.length).padStart(2, "0")} de{" "}
                  {String(projects.length).padStart(2, "0")} projetos
                </p>
              </div>
            ) : undefined
          }
        />

        {/* Barra de Comando: Busca + Ordenação + Filtros de Stack */}
        {!loading && !error && projects.length > 0 && (
          <div className="mt-10 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Campo de busca instantânea */}
              <div className="relative flex-1 sm:max-w-xs">
                <FiSearch
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted/70"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowAll(false);
                  }}
                  placeholder="Buscar projeto ou tecnologia..."
                  aria-label="Buscar projeto ou tecnologia"
                  className="w-full rounded-full border border-fg/15 bg-panel/70 py-2 pl-9 pr-8 text-xs text-fg backdrop-blur-md transition-colors placeholder:text-muted/60 focus:border-accent/50 focus:bg-panel focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-fg/10 hover:text-fg"
                  >
                    <FiX size={12} />
                  </button>
                )}
              </div>

              {/* Seletor de ordenação */}
              <div
                role="group"
                aria-label="Ordenar projetos"
                className="inline-flex self-start rounded-full border border-fg/10 bg-panel/70 p-1 backdrop-blur-md sm:self-auto"
              >
                {(
                  [
                    { id: "recent", label: "Mais recentes" },
                    { id: "popular", label: "Mais vistos" },
                  ] as const
                ).map((option) => {
                  const active = sortMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSortMode(option.id)}
                      aria-pressed={active}
                      className={`relative rounded-full px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors ${active ? "text-page" : "text-muted hover:text-fg"
                        }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="projects-sort-pill"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-full bg-fg"
                        />
                      )}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pílulas de filtro por stack com layoutId */}
            {techFilters.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {[{ tech: "Todos", count: projects.length }, ...techFilters].map(
                  ({ tech, count }) => {
                    const isActive = activeTech === tech;

                    return (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => handleFilter(tech)}
                        aria-pressed={isActive}
                        className={`relative rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-200 ${isActive
                            ? "border-transparent text-page"
                            : "border-fg/15 bg-panel/40 text-muted hover:border-fg/30 hover:text-fg"
                          }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="projects-tech-pill"
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 420, damping: 32 }
                            }
                            className="absolute inset-0 rounded-full bg-fg"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {tech}
                          <span
                            className={`text-[9px] ${isActive ? "text-page/65" : "text-muted/50"
                              }`}
                          >
                            {count}
                          </span>
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            )}
          </div>
        )}

        {/* Grade de Projetos */}
        <div className="mt-8">
          {loading && (
            <div
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label="Carregando projetos"
            >
              <SkeletonCard featured />
              {Array.from({ length: 4 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-fg/10 bg-panel/40 px-6 text-center">
              <FiAlertTriangle size={20} className="text-muted" />
              <h3 className="mt-4 text-base font-medium text-fg">Erro de conexão</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Não foi possível carregar os projetos agora. Tente novamente em instantes.
              </p>
            </div>
          )}

          {!loading && !error && projects.length === 0 && (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-fg/10 bg-panel/40 px-6 text-center">
              <FiFolder size={20} className="text-muted" />
              <h3 className="mt-4 text-base font-medium text-fg">Em breve, novos projetos</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Estou preparando os próximos trabalhos. Volte em breve.
              </p>
            </div>
          )}

          {!loading && !error && projects.length > 0 && sortedProjects.length === 0 && (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-fg/10 bg-panel/40 px-6 text-center">
              <h3 className="text-base font-medium text-fg">
                Nenhum projeto encontrado
                {activeTech !== "Todos" ? ` em ${activeTech}` : ""}
                {searchQuery ? ` para “${searchQuery}”` : ""}
              </h3>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-full border border-fg/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-fg/30 hover:text-fg"
              >
                Limpar filtros
              </button>
            </div>
          )}

          {!loading && !error && visibleProjects.length > 0 && (
            <>
              <motion.div
                layout
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { layout: { type: "spring", stiffness: 300, damping: 28 } }
                }
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id || project.title}
                      project={project}
                      index={index}
                      featured={isDefaultView && index === 0 && visibleProjects.length > 1}
                      reduceMotion={reduceMotion}
                      onOpen={handleOpenModal}
                      onSelectTech={handleFilter}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>

              {sortedProjects.length > initialLimit && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((value) => !value)}
                    className="btn-outline group"
                  >
                    {showAll ? (
                      <>
                        Ver menos <FiArrowUp size={14} />
                      </>
                    ) : (
                      <>
                        Ver todos os {sortedProjects.length} projetos
                        <FiArrowRight
                          size={14}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ModernModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        project={selectedProject}
        currentIndex={selectedIndex}
        totalCount={sortedProjects.length}
        onNavigate={handleNavigateModal}
      />
    </section>
  );
};

export default ModernProjects;