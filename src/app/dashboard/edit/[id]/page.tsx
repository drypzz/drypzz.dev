"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import {
  FiArrowLeft,
  FiCheck,
  FiImage,
  FiLayers,
  FiLink,
  FiSave,
  FiSearch,
  FiTerminal,
} from "react-icons/fi";
import { ref, get, update } from "firebase/database";
import { onAuthStateChanged, type User } from "firebase/auth";

import { auth, db } from "@/app/database/config";
import { deleteSession } from "@/app/actions/auth";
import AdminShell from "@/app/components/admin/AdminShell";
import AdminFormSkeleton from "@/app/components/admin/AdminFormSkeleton";
import { Field, SectionHeading } from "@/app/components/admin/AdminUI";
import { showNotify } from "@/app/utils/notify";
import { TECH_DATA } from "@/app/utils/constants";

const EditProject = () => {
  const router = useRouter();
  const { id } = useParams();
  const projectId = id as string;

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);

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
          setTitle(data.title);
          setLink(data.link);
          setTechs(data.techs || []);
          setImageUrl(data.imageUrl);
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

    // Already authenticated in memory (client-side navigation) — start the
    // project fetch right away instead of waiting for another auth round-trip.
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

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await update(ref(db, `projects/${projectId}`), {
        title,
        link,
        techs,
        imageUrl,
      });
      showNotify("success", "Atualizado com sucesso!");
      router.push("/dashboard");
    } catch (error) {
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

  if (loadingData)
    return (
      <AdminFormSkeleton
        title="Editar projeto"
        description="Atualize as informações exibidas no portfólio."
        eyebrow="CMS"
      />
    );

  return (
    <AdminShell
      title="Editar projeto"
      description="Atualize as informações exibidas no portfólio."
      eyebrow="CMS"
      actions={
        <Link href="/dashboard" className="admin-btn-ghost">
          <FiArrowLeft size={14} />
          Voltar
        </Link>
      }
    >
      <form
        onSubmit={handleUpdate}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="space-y-6">
          <section className="admin-card p-5 md:p-6">
            <SectionHeading
              step="01"
              title="Capa do projeto"
              description="Prévia da imagem atual."
            />

            <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-fg/10 bg-fg/[0.02]">
              {imageUrl ? (
                <img src={imageUrl} alt="Capa do projeto" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                  <FiImage size={24} />
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]">
                    Sem imagem
                  </p>
                </div>
              )}
            </div>
          </section>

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
                    placeholder="https://..."
                    required
                    className="admin-input pl-10"
                  />
                </div>
              </Field>
            </div>
          </section>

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
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <section className="admin-card p-5">
            <div className="flex items-center justify-between">
              <span className="admin-label">Resumo</span>
              <FiLayers size={14} className="text-muted" />
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-fg/10 bg-fg/[0.03] text-muted">
                {imageUrl ? (
                  <img src={imageUrl} alt="" className="h-full w-full object-cover" />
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
              disabled={saving}
              className="admin-btn-primary mt-5 w-full py-3"
            >
              {saving ? (
                "Salvando..."
              ) : (
                <>
                  <FiSave size={14} />
                  Salvar alterações
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
              <FiTerminal size={10} />
              Alterações imediatas
            </p>
          </section>
        </aside>
      </form>
    </AdminShell>
  );
};

export default EditProject;
