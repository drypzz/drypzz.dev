"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiCheck,
  FiCornerDownLeft,
  FiExternalLink,
  FiGithub,
  FiImage,
  FiLink,
  FiRotateCcw,
  FiSave,
  FiSearch,
  FiTerminal,
} from "react-icons/fi";
import { get, ref, update } from "firebase/database";
import { onAuthStateChanged, type User } from "firebase/auth";

import { auth, db } from "@/app/database/config";
import { deleteSession } from "@/app/actions/auth";
import AdminShell from "@/app/components/admin/AdminShell";
import AdminFormSkeleton from "@/app/components/admin/AdminFormSkeleton";
import { Field, SectionHeading } from "@/app/components/admin/AdminUI";
import { showNotify } from "@/app/utils/notify";
import { TECH_DATA } from "@/app/utils/constants";

interface ProjectSnapshot {
  title: string;
  link: string;
  techs: string[];
  imageUrl: string;
}

const EditProject = () => {
  const router = useRouter();
  const { id } = useParams();
  const projectId = id as string;
  const formRef = useRef<HTMLFormElement | null>(null);

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);

  const [initialData, setInitialData] = useState<ProjectSnapshot | null>(null);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [techs, setTechs] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [techSearch, setTechSearch] = useState("");

  useEffect(() => {
    let active = true;

    const loadProject = async () => {
      if (!projectId) return;

      try {
        const snapshot = await get(ref(db, `projects/${projectId}`));
        if (!active) return;

        if (snapshot.exists()) {
          const data = snapshot.val();
          const loaded: ProjectSnapshot = {
            title: data.title || "",
            link: data.link || "",
            techs: Array.isArray(data.techs) ? data.techs : [],
            imageUrl: data.imageUrl || "",
          };

          setInitialData(loaded);
          setTitle(loaded.title);
          setLink(loaded.link);
          setTechs(loaded.techs);
          setImageUrl(loaded.imageUrl);
        } else {
          showNotify("error", "Projeto não encontrado.");
          router.push("/dashboard");
        }
      } catch (error) {
        console.error(error);
        if (active) showNotify("error", "Erro ao carregar dados.");
      } finally {
        if (active) setLoadingData(false);
      }
    };

    const start = (user: User | null) => {
      if (!active) return;

      if (!user) {
        void deleteSession().finally(() => router.push("/login"));
        return;
      }

      const sessionStr = localStorage.getItem("admin_session");
      let role = "mod";

      if (sessionStr) {
        try {
          const session = JSON.parse(sessionStr);
          role = session.role || "mod";
        } catch {
          role = "mod";
        }
      }

      if (role !== "super") {
        showNotify("error", "Acesso restrito a Super Admins.");
        router.push("/dashboard");
        return;
      }

      void loadProject();
    };

    if (auth.currentUser) {
      start(auth.currentUser);
      return () => {
        active = false;
      };
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => start(user));

    return () => {
      active = false;
      unsubscribe();
    };
  }, [projectId, router]);

  // Detecta se há alterações não salvas em relação ao estado original do banco
  const hasChanges = useMemo(() => {
    if (!initialData) return false;
    if (title !== initialData.title) return true;
    if (link !== initialData.link) return true;
    if (imageUrl !== initialData.imageUrl) return true;
    if (techs.length !== initialData.techs.length) return true;

    const initialSet = new Set(initialData.techs);
    return techs.some((t) => !initialSet.has(t));
  }, [initialData, title, link, imageUrl, techs]);

  // Atalho Ctrl+Enter / Cmd+Enter para salvar
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && hasChanges && !saving) {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasChanges, saving]);

  const handleDiscardChanges = () => {
    if (!initialData) return;
    setTitle(initialData.title);
    setLink(initialData.link);
    setTechs(initialData.techs);
    setImageUrl(initialData.imageUrl);
    setImageBroken(false);
    showNotify("info", "Alterações descartadas.");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanges) return;

    setSaving(true);
    try {
      await update(ref(db, `projects/${projectId}`), {
        title: title.trim(),
        link: link.trim(),
        techs,
        imageUrl: imageUrl.trim(),
      });
      showNotify("success", "Atualizado com sucesso!");
      router.push("/dashboard");
    } catch {
      showNotify("error", "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const toggleTech = (techId: string) => {
    setTechs((prev) =>
      prev.includes(techId) ? prev.filter((t) => t !== techId) : [...prev, techId]
    );
  };

  const filteredTechs = TECH_DATA.filter((t) =>
    t.name.toLowerCase().includes(techSearch.toLowerCase())
  );

  const selectedTechs = TECH_DATA.filter((t) => techs.includes(t.id));

  if (loadingData) {
    return (
      <AdminFormSkeleton
        title="Editar projeto"
        description="Atualize as informações exibidas no portfólio."
        eyebrow="CMS · drypzz.me"
      />
    );
  }

  return (
    <AdminShell
      title="Editar projeto"
      description="Atualize as informações exibidas no portfólio."
      eyebrow="CMS · drypzz.me"
      actions={
        <div className="flex items-center gap-2">
          {hasChanges && (
            <button
              type="button"
              onClick={handleDiscardChanges}
              disabled={saving}
              className="admin-btn-ghost text-amber-300 hover:border-amber-400/40"
            >
              <FiRotateCcw size={13} />
              Descartar
            </button>
          )}
          <Link href="/dashboard" className="admin-btn-ghost">
            <FiArrowLeft size={14} />
            Voltar
          </Link>
        </div>
      }
    >
      <form
        ref={formRef}
        onSubmit={handleUpdate}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
      >
        <div className="space-y-6">
          {/* Etapa 01 — Capa */}
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="01"
              title="Capa do projeto"
              description="Prévia e URL da imagem exibida no card."
            />

            <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-fg/10 bg-fg/[0.02]">
              {imageUrl && !imageBroken ? (
                <img
                  src={imageUrl}
                  alt="Capa do projeto"
                  onError={() => setImageBroken(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                  <FiImage size={24} />
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]">
                    {imageBroken ? "URL de imagem inválida" : "Sem imagem"}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4">
              <Field label="URL da imagem de capa" htmlFor="imageUrl">
                <div className="relative">
                  <FiImage
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="imageUrl"
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      if (imageBroken) setImageBroken(false);
                    }}
                    placeholder="https://..."
                    required
                    className="admin-input pl-10"
                  />
                </div>
              </Field>
            </div>
          </section>

          {/* Etapa 02 — Detalhes */}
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
                  placeholder="Nome do projeto"
                  required
                  className="admin-input"
                />
              </Field>

              <Field label="Link do repositório / deploy" htmlFor="link">
                <div className="relative flex items-center gap-2">
                  <div className="relative min-w-0 flex-1">
                    <FiLink
                      size={14}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      id="link"
                      type="url"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="https://..."
                      required
                      className="admin-input pl-10"
                    />
                  </div>
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Testar link externo"
                      title="Abrir link em nova aba"
                      className="icon-btn h-[42px] w-[42px] shrink-0"
                    >
                      <FiExternalLink size={14} />
                    </a>
                  )}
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
          </section>
        </div>

        {/* Coluna Lateral — Prévia & Status */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <section className="admin-card p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="admin-label">Prévia do card</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] ${hasChanges
                    ? "border-amber-400/35 bg-amber-400/10 text-amber-300"
                    : "border-success/30 bg-success/10 text-success"
                  }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${hasChanges ? "bg-amber-400" : "bg-success"
                    }`}
                />
                {hasChanges ? "Não salvo" : "Sincronizado"}
              </span>
            </div>

            {/* Mini-card ao vivo */}
            <div className="mt-4 overflow-hidden rounded-xl border border-fg/10 bg-page/70">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-fg/[0.03]">
                {imageUrl && !imageBroken ? (
                  <img
                    src={imageUrl}
                    alt="Prévia do card"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1.5 text-muted/50">
                    <FiImage size={20} />
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em]">
                      Sem capa
                    </span>
                  </div>
                )}
              </div>

              <div className="p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-medium text-fg">
                    {title.trim() || "Sem título"}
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
                  {link.trim() || "Sem link"}
                </p>

                <div className="mt-3 flex flex-wrap gap-1">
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
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="admin-btn-primary mt-5 w-full py-3 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {saving ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-page/30 border-t-page" />
                  Salvando...
                </>
              ) : (
                <>
                  <FiSave size={14} />
                  {hasChanges ? "Salvar alterações" : "Nenhuma alteração"}
                </>
              )}
            </button>

            <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
              <span className="inline-flex items-center gap-1">
                <FiTerminal size={10} />
                Atualização imediata
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                Ctrl + <FiCornerDownLeft size={9} />
              </span>
            </div>
          </section>
        </aside>
      </form>
    </AdminShell>
  );
};

export default EditProject;