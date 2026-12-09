"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FiCalendar,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiExternalLink,
  FiEye,
  FiGithub,
  FiX,
} from "react-icons/fi";

import type { Project } from "@/app/utils/props";
import { formatDate } from "@/app/utils/format";

import ProjectImage from "../../ui/ProjectImage";

interface ModernModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  currentIndex?: number;
  totalCount?: number;
  onNavigate?: (nextIndex: number) => void;
}

const ModernModal: React.FC<ModernModalProps> = ({
  isOpen,
  onClose,
  project,
  currentIndex = -1,
  totalCount = 0,
  onNavigate,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;

  const hasNavigation =
    typeof onNavigate === "function" && currentIndex >= 0 && totalCount > 1;
  const canGoPrev = hasNavigation && currentIndex > 0;
  const canGoNext = hasNavigation && currentIndex < totalCount - 1;

  useEffect(() => {
    setCopied(false);
  }, [project?.id, project?.title]);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "ArrowLeft" && canGoPrev && onNavigate) {
        event.preventDefault();
        onNavigate(currentIndex - 1);
        return;
      }

      if (event.key === "ArrowRight" && canGoNext && onNavigate) {
        event.preventDefault();
        onNavigate(currentIndex + 1);
        return;
      }

      // Keep keyboard focus inside the dialog.
      if (event.key === "Tab" && cardRef.current) {
        const focusable = cardRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 60);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
      previouslyFocusedRef.current?.focus?.();
    };
  }, [isOpen, onClose, canGoPrev, canGoNext, currentIndex, onNavigate]);

  const handleCopyLink = async () => {
    if (!project?.link) return;
    try {
      await navigator.clipboard.writeText(project.link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard
    }
  };

  const isGithub = project?.link?.includes("github");
  const views = project?.views ?? 0;

  return (
    <AnimatePresence>
      {isOpen && project && (
        <div
          className="fixed inset-0 z-[9999] flex items-end justify-center p-3 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.button
            type="button"
            aria-label="Fechar detalhes do projeto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-md"
          />

          <motion.div
            ref={cardRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-fg/15 bg-panel shadow-premium md:h-[580px] md:flex-row"
          >
            {/* Controles superiores flutuantes (Navegação + Fechar) */}
            <div className="absolute right-3 top-3 z-40 flex items-center gap-1.5">
              {hasNavigation && onNavigate && (
                <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => onNavigate(currentIndex - 1)}
                    disabled={!canGoPrev}
                    aria-label="Projeto anterior"
                    title="Anterior (←)"
                    className="grid h-7 w-7 place-items-center rounded-full text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <FiChevronLeft size={15} />
                  </button>
                  <span className="px-1.5 font-mono text-[9px] text-white/75">
                    {String(currentIndex + 1).padStart(2, "0")}/
                    {String(totalCount).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(currentIndex + 1)}
                    disabled={!canGoNext}
                    aria-label="Próximo projeto"
                    title="Próximo (→)"
                    className="grid h-7 w-7 place-items-center rounded-full text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <FiChevronRight size={15} />
                  </button>
                </div>
              )}

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black"
              >
                <FiX size={16} />
              </button>
            </div>

            {/* Transição suave apenas do conteúdo ao navegar entre projetos */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.id || project.title}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-full w-full flex-col overflow-hidden md:flex-row"
              >
                {/* Coluna da Imagem */}
                <div className="relative h-56 w-full shrink-0 overflow-hidden bg-page md:h-auto md:w-[54%]">
                  <ProjectImage
                    src={project.imageUrl}
                    alt={project.title}
                    sizes="(max-width: 768px) 100vw, 54vw"
                    className="object-cover"
                    priority
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-panel via-transparent to-black/25 md:bg-gradient-to-r md:from-transparent md:to-panel/65" />

                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
                    {project.createdAt && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
                        <FiCalendar size={10} />
                        {formatDate(project.createdAt)}
                      </span>
                    )}

                    {views > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
                        <FiEye size={10} />
                        {views} {views === 1 ? "visualização" : "visualizações"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Coluna de Detalhes */}
                <div className="custom-scrollbar relative flex w-full flex-1 flex-col overflow-y-auto p-6 md:w-[46%] md:p-9 md:pt-14">
                  <span className="kicker">Projeto</span>

                  <h2
                    id="project-modal-title"
                    className="mt-2.5 text-2xl font-semibold leading-tight tracking-[-0.03em] text-fg md:text-3xl"
                  >
                    {project.title}
                  </h2>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {project.description ||
                      "by Drypzz"}
                  </p>

                  <div className="mt-7">
                    <h3 className="kicker text-muted/70">Tecnologias</h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(project.techs ?? []).map((tech, index) => (
                        <span
                          key={`${tech}-${index}`}
                          className="rounded-full border border-fg/10 bg-fg/[0.02] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto pt-8">
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-solid flex-1"
                        >
                          {isGithub ? "Ver código" : "Acessar projeto"}
                          {isGithub ? <FiGithub size={14} /> : <FiExternalLink size={13} />}
                        </a>
                      )}

                      {project.link && (
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          aria-label="Copiar link do projeto"
                          className="btn-outline"
                        >
                          {copied ? (
                            <>
                              <FiCheck size={13} className="text-success" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <FiCopy size={13} />
                              Link
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {hasNavigation && (
                      <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-muted/50">
                        Use ← ou → para navegar entre projetos
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ModernModal;