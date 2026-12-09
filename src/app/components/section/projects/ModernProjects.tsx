"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { FiAlertTriangle, FiArrowRight, FiArrowUp, FiFolder } from "react-icons/fi";

import type { Project } from "@/app/utils/props";
import { useProjectView } from "@/app/hooks/useProjectView";

import ProjectImage from "../../ui/ProjectImage";
import SectionHeader from "../../ui/SectionHeader";
import useProjects from "./index.rules";

const ModernModal = dynamic(() => import("@/app/components/common/modal/ModernModal"), {
  ssr: false,
});

const formatProjectDate = (dateString?: string) => {
  if (!dateString) return "";
  return new Date(dateString)
    .toLocaleDateString("pt-BR", { month: "short", year: "numeric" })
    .replace(".", "");
};

const SkeletonCard = () => (
  <div className="surface overflow-hidden">
    <div className="skeleton aspect-[16/10] rounded-none" />
    <div className="space-y-3 p-5">
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-2.5 w-full" />
      <div className="skeleton h-2.5 w-4/5" />
      <div className="flex gap-2 pt-2">
        <div className="skeleton h-5 w-16 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

const ModernProjects = () => {
  const { projects, loading, error } = useProjects();
  const { incrementView } = useProjectView();

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [activeTech, setActiveTech] = useState("Todos");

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
      .map(([tech]) => tech);
  }, [projects]);

  const sortedProjects = useMemo(() => {
    const filtered =
      activeTech === "Todos"
        ? projects
        : projects.filter((project) => (project.techs ?? []).includes(activeTech));

    return [...filtered].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [activeTech, projects]);

  const visibleProjects = showAll ? sortedProjects : sortedProjects.slice(0, 6);

  const handleFilter = (tech: string) => {
    setActiveTech(tech);
    setShowAll(false);
  };

  const handleOpenModal = (project: Project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
    incrementView(project.id);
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
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                {String(projects.length).padStart(2, "0")} no total
              </p>
            ) : undefined
          }
        />

        {!loading && !error && projects.length > 0 && techFilters.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-1.5">
            {["Todos", ...techFilters].map((tech) => {
              const isActive = activeTech === tech;

              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => handleFilter(tech)}
                  aria-pressed={isActive}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                    isActive
                      ? "border-fg bg-fg text-page"
                      : "border-fg/15 text-muted hover:border-fg/30 hover:text-fg"
                  }`}
                >
                  {tech}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-8">
          {loading && (
            <div
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label="Carregando projetos"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-fg/10 px-6 text-center">
              <FiAlertTriangle size={20} className="text-muted" />
              <h3 className="mt-4 text-base font-medium text-fg">Erro de conexão</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Não foi possível carregar os projetos agora. Tente novamente em instantes.
              </p>
            </div>
          )}

          {!loading && !error && projects.length === 0 && (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-fg/10 px-6 text-center">
              <FiFolder size={20} className="text-muted" />
              <h3 className="mt-4 text-base font-medium text-fg">Em breve, novos projetos</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Estou preparando os próximos trabalhos. Volte em breve.
              </p>
            </div>
          )}

          {!loading && !error && projects.length > 0 && sortedProjects.length === 0 && (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-fg/10 px-6 text-center">
              <h3 className="text-base font-medium text-fg">Nenhum projeto com {activeTech}</h3>
              <button
                type="button"
                onClick={() => handleFilter("Todos")}
                className="mt-4 text-xs text-muted underline underline-offset-4 transition-colors hover:text-fg"
              >
                Limpar filtro
              </button>
            </div>
          )}

          {!loading && !error && visibleProjects.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {visibleProjects.map((project, index) => (
                    <motion.article
                      layout
                      key={project.id || project.title}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
                      transition={{
                        duration: 0.45,
                        delay: index < 6 ? index * 0.035 : 0,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-fg/10 bg-panel transition-colors duration-300 hover:border-fg/25"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenModal(project)}
                        aria-label={`Ver detalhes do projeto ${project.title}`}
                        className="absolute inset-0 z-20 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/70"
                      />

                      <div className="relative aspect-[16/10] overflow-hidden bg-page">
                        <ProjectImage
                          src={project.imageUrl}
                          alt={project.title}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
                          priority={index < 3}
                        />

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70" />

                        {project.createdAt && (
                          <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/80 backdrop-blur-md">
                            {formatProjectDate(project.createdAt)}
                          </span>
                        )}

                        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/30 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                          <FiArrowRight size={14} />
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-base font-medium tracking-tight text-fg">
                          {project.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                          {project.description ||
                            "Projeto construído com foco em performance, usabilidade e atenção aos detalhes."}
                        </p>

                        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-5">
                          {(project.techs ?? []).slice(0, 3).map((tech, techIndex) => (
                            <span
                              key={`${project.id}-${tech}-${techIndex}`}
                              className="rounded-full border border-fg/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted"
                            >
                              {tech}
                            </span>
                          ))}
                          {(project.techs?.length ?? 0) > 3 && (
                            <span className="px-1 font-mono text-[9px] text-muted/60">
                              +{(project.techs?.length ?? 0) - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>

              {sortedProjects.length > 6 && (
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

      <ModernModal isOpen={isModalOpen} onClose={handleCloseModal} project={selectedProject} />
    </section>
  );
};

export default ModernProjects;
