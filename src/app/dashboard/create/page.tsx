"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FiArrowLeft,
  FiCheck,
  FiImage,
  FiLayers,
  FiLink,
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
    title, setTitle,
    link, setLink,
    techs, setTechs,
    imagePreview, handleFileChange, setImageFile, setImagePreview,
    handleCreateProject,
    loading,
    pageLoading,
  } = useCreate();

  const [techSearch, setTechSearch] = useState("");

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
  };

  const filteredTechs = TECH_DATA.filter((t) =>
    t.name.toLowerCase().includes(techSearch.toLowerCase())
  );

  const selectedTechs = TECH_DATA.filter((t) => techs.includes(t.id));

  if (pageLoading) {
    return (
      <AdminFormSkeleton
        title="Novo projeto"
        description="Adicione um item ao portfólio público."
        eyebrow="CMS"
      />
    );
  }

  return (
    <AdminShell
      title="Novo projeto"
      description="Adicione um item ao portfólio público."
      eyebrow="CMS"
      actions={
        <Link href="/dashboard" className="admin-btn-ghost">
          <FiArrowLeft size={14} />
          Voltar
        </Link>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCreateProject();
        }}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="space-y-6">
          {/* Cover */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="01"
              title="Capa do projeto"
              description="Imagem exibida nos cards do portfólio."
            />

            {!imagePreview ? (
              <label className="group flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-fg/15 bg-fg/[0.02] transition-colors duration-300 hover:border-accent/50 hover:bg-fg/[0.04]">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border border-fg/10 bg-fg/[0.03] text-muted transition-all duration-300 group-hover:scale-105 group-hover:border-accent/30 group-hover:text-accent">
                  <FiUploadCloud size={22} />
                </span>
                <p className="mt-4 text-sm font-medium text-fg">Clique para enviar</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  PNG ou JPG · até 5MB
                </p>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </label>
            ) : (
              <div className="group relative h-64 w-full overflow-hidden rounded-2xl border border-fg/10">
                <img src={imagePreview} alt="Prévia da capa" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={clearImage}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-red-200 transition-colors hover:bg-red-500 hover:text-white"
                  >
                    <FiX size={13} />
                    Remover imagem
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Details */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="02"
              title="Detalhes"
              description="Nome e link de destino do projeto."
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
                    placeholder="https://github.com/..."
                    required
                    className="admin-input pl-10"
                  />
                </div>
              </Field>
            </div>
          </section>

          {/* Stack */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="03"
              title="Stack tecnológica"
              description={`${techs.length} selecionada${techs.length === 1 ? "" : "s"}`}
              action={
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
              }
            />

            <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto pr-1 custom-scrollbar">
              {filteredTechs.map((tech) => {
                const isSelected = techs.includes(tech.id);
                const Icon = tech.icon;

                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => toggleTech(tech.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-all duration-200 ${
                      isSelected
                        ? "border-accent/50 bg-accent/15 text-fg"
                        : "border-fg/10 bg-fg/[0.02] text-muted hover:border-fg/20 hover:bg-fg/[0.05] hover:text-fg"
                    }`}
                  >
                    <Icon size={13} />
                    {tech.name}
                    {isSelected && <FiCheck size={11} className="text-accent" />}
                  </button>
                );
              })}
            </div>

            {filteredTechs.length === 0 && (
              <p className="mt-3 font-mono text-[11px] text-muted">
                Nenhuma tecnologia encontrada.
              </p>
            )}
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <section className="admin-card p-5">
            <div className="flex items-center justify-between">
              <span className="admin-label">Resumo</span>
              <FiLayers size={14} className="text-muted" />
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-fg/10 bg-fg/[0.03] text-muted">
                {imagePreview ? (
                  <img src={imagePreview} alt="" className="h-full w-full object-cover" />
                ) : (
                  <FiImage size={16} />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-fg">
                  {title || "Sem título"}
                </p>
                <p className="truncate font-mono text-[10px] text-muted">
                  {link || "Sem link"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-fg/10 pt-3">
              <span className="admin-label">Stacks</span>
              <span className="font-mono text-xs text-fg">{techs.length}</span>
            </div>

            {selectedTechs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedTechs.map((tech) => (
                  <span
                    key={tech.id}
                    className="rounded-full border border-fg/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted"
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="admin-btn-primary mt-5 w-full py-3"
            >
              {loading ? (
                "Publicando..."
              ) : (
                <>
                  <FiSave size={14} />
                  Publicar projeto
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
              <FiTerminal size={10} />
              Imagem obrigatória
            </p>
          </section>
        </aside>
      </form>
    </AdminShell>
  );
};

export default Create;
