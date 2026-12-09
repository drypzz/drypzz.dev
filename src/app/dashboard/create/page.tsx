"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiArrowLeft,
  FiCheck,
  FiCornerDownLeft,
  FiExternalLink,
  FiGithub,
  FiImage,
  FiLayers,
  FiLink,
  FiRefreshCw,
  FiSave,
  FiSearch,
  FiTerminal,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";

import useCreate from "./page.rules";
import AdminShell from "@/app/components/admin/AdminShell";
import AdminFormSkeleton from "@/app/components/admin/AdminFormSkeleton";
import { Field, SectionHeading } from "@/app/components/admin/AdminUI";
import { TECH_DATA } from "@/app/utils/constants";

const Create = () => {
  const {
    title,
    setTitle,
    link,
    setLink,
    techs,
    setTechs,
    imagePreview,
    handleFileChange,
    setImageFile,
    setImagePreview,
    handleCreateProject,
    loading,
    pageLoading,
  } = useCreate();

  const reduceMotion = useReducedMotion() ?? false;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [techSearch, setTechSearch] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const toggleTech = (techId: string) => {
    if (techs.includes(techId)) {
      setTechs(techs.filter((t: string) => t !== techId));
    } else {
      setTechs([...techs, techId]);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      setIsDragging(false);

      const files = event.dataTransfer.files;
      if (!files || files.length === 0) return;

      // Delega para o mesmo handler do input para preservar validações de tamanho/tipo
      const syntheticEvent = {
        target: { files },
      } as unknown as React.ChangeEvent<HTMLInputElement>;

      handleFileChange(syntheticEvent);
    },
    [handleFileChange]
  );

  // Atalho Ctrl+Enter / Cmd+Enter para publicar rapidamente
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !loading) {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading]);

  const filteredTechs = TECH_DATA.filter((t) =>
    t.name.toLowerCase().includes(techSearch.toLowerCase())
  );

  const selectedTechs = TECH_DATA.filter((t) => techs.includes(t.id));

  // Progresso de prontidão do formulário
  const hasImage = Boolean(imagePreview);
  const hasDetails = title.trim().length >= 2 && link.trim().length >= 5;
  const hasTechs = techs.length > 0;
  const completedSteps = [hasImage, hasDetails, hasTechs].filter(Boolean).length;
  const readinessPercent = Math.round((completedSteps / 3) * 100);

  if (pageLoading) {
    return (
      <AdminFormSkeleton
        title="Novo projeto"
        description="Adicione um item ao portfólio público."
        eyebrow="CMS · drypzz.me"
      />
    );
  }

  return (
    <AdminShell
      title="Novo projeto"
      description="Adicione um item ao portfólio público."
      eyebrow="CMS · drypzz.me"
      actions={
        <Link href="/dashboard" className="admin-btn-ghost">
          <FiArrowLeft size={14} />
          Voltar
        </Link>
      }
    >
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          handleCreateProject();
        }}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
      >
        <div className="space-y-6">
          {/* Etapa 01 — Capa */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="01"
              title="Capa do projeto"
              description="Arraste uma imagem ou clique para selecionar (proporção 16:9 recomendada)."
            />

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />

            {!imagePreview ? (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`group flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed transition-all duration-300 ${isDragging
                    ? "border-accent bg-accent/10 scale-[0.995]"
                    : "border-fg/15 bg-fg/[0.02] hover:border-accent/50 hover:bg-fg/[0.04]"
                  }`}
              >
                <span
                  className={`grid h-14 w-14 place-items-center rounded-2xl border transition-all duration-300 ${isDragging
                      ? "scale-110 border-accent/40 bg-accent/15 text-accent"
                      : "border-fg/10 bg-fg/[0.03] text-muted group-hover:scale-105 group-hover:border-accent/30 group-hover:text-accent"
                    }`}
                >
                  <FiUploadCloud size={22} />
                </span>
                <p className="mt-4 text-sm font-medium text-fg">
                  {isDragging ? "Solte a imagem aqui" : "Clique ou arraste a capa do projeto"}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  PNG, JPG ou WEBP · até 5MB
                </p>
              </label>
            ) : (
              <div className="group relative h-64 w-full overflow-hidden rounded-2xl border border-fg/15 bg-black/40">
                <img
                  src={imagePreview}
                  alt="Prévia da capa"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2.5 bg-black/65 opacity-0 backdrop-blur-sm transition-opacity duration-300 focus-within:opacity-100 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
                  >
                    <FiRefreshCw size={12} />
                    Trocar
                  </button>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-red-200 transition-colors hover:bg-red-500 hover:text-white"
                  >
                    <FiX size={13} />
                    Remover
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Etapa 02 — Detalhes */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="02"
              title="Detalhes"
              description="Nome de exibição e URL de destino do projeto."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome do projeto" htmlFor="title">
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex.: Dashboard Financeiro"
                  required
                  className="admin-input"
                />
              </Field>

              <Field label="Link do repositório / deploy" htmlFor="link">
                <div className="relative">
                  <FiLink
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="link"
                    type="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://github.com/drypzz/..."
                    required
                    className="admin-input pl-10"
                  />
                </div>
              </Field>
            </div>
          </section>

          {/* Etapa 03 — Stack Tecnológica */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="03"
              title="Stack tecnológica"
              description={`${techs.length} selecionada${techs.length === 1 ? "" : "s"}`}
              action={
                <div className="flex items-center gap-2">
                  {techs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTechs([])}
                      className="rounded-lg border border-fg/10 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-muted transition-colors hover:border-red-500/30 hover:text-red-400"
                    >
                      Limpar
                    </button>
                  )}
                  <div className="relative">
                    <FiSearch
                      size={13}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      type="text"
                      value={techSearch}
                      onChange={(e) => setTechSearch(e.target.value)}
                      placeholder="Buscar..."
                      className="w-36 rounded-lg border border-fg/10 bg-fg/[0.03] py-1.5 pl-8 pr-2 text-xs text-fg placeholder:text-muted/60 focus:border-accent/50 focus:outline-none"
                    />
                  </div>
                </div>
              }
            />

            <div className="custom-scrollbar flex max-h-64 flex-wrap gap-2 overflow-y-auto pr-1">
              {filteredTechs.map((tech) => {
                const isSelected = techs.includes(tech.id);
                const Icon = tech.icon;

                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => toggleTech(tech.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-all duration-200 ${isSelected
                        ? "border-accent/50 bg-accent/15 text-fg"
                        : "border-fg/10 bg-fg/[0.02] text-muted hover:border-fg/20 hover:bg-fg/[0.05] hover:text-fg"
                      }`}
                  >
                    <Icon size={13} className={isSelected ? "text-accent" : undefined} />
                    {tech.name}
                    {isSelected && <FiCheck size={11} className="text-accent" />}
                  </button>
                );
              })}
            </div>

            {filteredTechs.length === 0 && (
              <p className="mt-3 font-mono text-[11px] text-muted">
                Nenhuma tecnologia encontrada para “{techSearch}”.
              </p>
            )}
          </section>
        </div>

        {/* Coluna Lateral — Prévia ao Vivo & Publicação */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <section className="admin-card overflow-hidden">
            {/* Barra de prontidão */}
            <div className="h-[2px] w-full bg-fg/10">
              <motion.div
                className="h-full bg-accent"
                initial={false}
                animate={{ width: `${readinessPercent}%` }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 280, damping: 28 }
                }
              />
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between">
                <span className="admin-label">Prévia do card</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {readinessPercent}% pronto
                </span>
              </div>

              {/* Mini-card simulando o visual final no portfólio */}
              <div className="mt-4 overflow-hidden rounded-xl border border-fg/10 bg-page/70">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-fg/[0.03]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Prévia do card"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-muted/50">
                      <FiImage size={20} />
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em]">
                        Capa 16:9
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-medium text-fg">
                      {title.trim() || "Título do projeto"}
                    </p>
                    <span className="mt-0.5 shrink-0 text-muted/60">
                      {link.includes("github") ? (
                        <FiGithub size={12} />
                      ) : (
                        <FiExternalLink size={12} />
                      )}
                    </span>
                  </div>

                  <p className="mt-1 truncate font-mono text-[10px] text-muted">
                    {link.trim() || "https://..."}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {selectedTechs.length > 0 ? (
                      <>
                        {selectedTechs.slice(0, 3).map((tech) => (
                          <span
                            key={tech.id}
                            className="rounded-full border border-fg/10 bg-panel px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-muted"
                          >
                            {tech.name}
                          </span>
                        ))}
                        {selectedTechs.length > 3 && (
                          <span className="px-1 py-0.5 font-mono text-[8px] text-muted/60">
                            +{selectedTechs.length - 3}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="font-mono text-[9px] text-muted/45">
                        Nenhuma stack selecionada
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Checklist rápido */}
              <div className="mt-4 space-y-2 border-t border-fg/10 pt-4">
                {[
                  { label: "Capa enviada", done: hasImage },
                  { label: "Título e link válidos", done: hasDetails },
                  { label: "Pelo menos 1 stack", done: hasTechs },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between font-mono text-[10px]"
                  >
                    <span className={item.done ? "text-fg/85" : "text-muted/60"}>{item.label}</span>
                    <span
                      className={`grid h-4 w-4 place-items-center rounded-full border ${item.done
                          ? "border-success/40 bg-success/15 text-success"
                          : "border-fg/15 text-transparent"
                        }`}
                    >
                      <FiCheck size={9} />
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="admin-btn-primary mt-5 w-full py-3"
              >
                {loading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-page/30 border-t-page" />
                    Publicando...
                  </>
                ) : (
                  <>
                    <FiSave size={14} />
                    Publicar projeto
                  </>
                )}
              </button>

              <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
                <span className="inline-flex items-center gap-1">
                  <FiTerminal size={10} />
                  Capa obrigatória
                </span>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  Ctrl + <FiCornerDownLeft size={9} />
                </span>
              </div>
            </div>
          </section>
        </aside>
      </form>
    </AdminShell>
  );
};

export default Create;