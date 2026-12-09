"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowUpRight,
  FiCalendar,
  FiExternalLink,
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
}

const ModernModal: React.FC<ModernModalProps> = ({ isOpen, onClose, project }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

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
  }, [isOpen, onClose]);

  const isGithub = project?.link?.includes("github");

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
            className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-md"
          />

          <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-fg/15 bg-panel shadow-premium md:h-[560px] md:flex-row"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="absolute right-3 top-3 z-40 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black"
            >
              <FiX size={16} />
            </button>

            <div className="relative h-52 w-full shrink-0 overflow-hidden bg-page md:h-auto md:w-[54%]">
              <ProjectImage
                src={project.imageUrl}
                alt={project.title}
                sizes="(max-width: 768px) 100vw, 54vw"
                className="object-cover"
                priority
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-panel/60" />

              {project.createdAt && (
                <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
                  <FiCalendar size={10} />
                  {formatDate(project.createdAt)}
                </span>
              )}
            </div>

            <div className="custom-scrollbar relative flex w-full flex-1 flex-col overflow-y-auto p-6 md:w-[46%] md:p-9">
              <span className="kicker">Projeto</span>

              <h2
                id="project-modal-title"
                className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.03em] text-fg md:text-3xl"
              >
                {project.title}
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-muted">
                {project.description ||
                  "Projeto construído com foco em performance, usabilidade e atenção aos detalhes — do primeiro wireframe ao deploy."}
              </p>

              <div className="mt-7">
                <h3 className="kicker text-muted/70">Stack</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(project.techs ?? []).map((tech, index) => (
                    <span
                      key={`${tech}-${index}`}
                      className="rounded-full border border-fg/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-auto flex flex-col gap-2.5 pt-9 sm:flex-row">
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

                <button type="button" onClick={onClose} className="btn-outline">
                  Fechar
                  <FiArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ModernModal;
