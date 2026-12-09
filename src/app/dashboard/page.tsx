"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiEdit3,
  FiExternalLink,
  FiEye,
  FiFolder,
  FiGithub,
  FiInbox,
  FiLayers,
  FiPlus,
  FiSearch,
  FiShield,
  FiTrash2,
  FiUserPlus,
  FiX,
} from "react-icons/fi";

import useDashboard from "./page.rules";
import DashboardCharts from "./components/DashboardCharts";
import ActionModal from "@/app/components/common/modal/ActionModal";
import AdminShell from "@/app/components/admin/AdminShell";
import DashboardSkeleton from "@/app/components/admin/DashboardSkeleton";
import { EmptyState, StatCard, Field } from "@/app/components/admin/AdminUI";
import { formatDate } from "@/app/utils/format";

const ManageAdminsModal = ({ isOpen, onClose, admins, onAdd, onRemove }: any) => {
  const [newEmail, setNewEmail] = useState("");

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
          <motion.button
            type="button"
            aria-label="Fechar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-fg/15 bg-panel p-6 shadow-premium"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="admin-label">Acessos</span>
                <h2 className="mt-2 text-lg font-semibold tracking-tight text-fg">
                  Administradores
                </h2>
              </div>
              <button type="button" onClick={onClose} aria-label="Fechar" className="icon-btn h-8 w-8">
                <FiX size={15} />
              </button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!newEmail.trim()) return;
                onAdd(newEmail.trim());
                setNewEmail("");
              }}
              className="mt-5 flex items-start gap-2"
            >
              <div className="min-w-0 flex-1">
                <Field label="Adicionar moderador" htmlFor="new-admin-email">
                  <input
                    id="new-admin-email"
                    type="email"
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    placeholder="email@dominio.com"
                    className="admin-input"
                  />
                </Field>
              </div>
              <button
                type="submit"
                aria-label="Adicionar administrador"
                title="Adicionar"
                className="admin-btn-primary mt-[26px] shrink-0 px-3"
              >
                <FiUserPlus size={15} />
              </button>
            </form>

            <div className="custom-scrollbar mt-5 max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {admins.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">
                  Nenhum administrador cadastrado.
                </p>
              ) : (
                admins.map((admin: any) => (
                  <div
                    key={admin.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-fg/10 px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                          admin.role === "super"
                            ? "border-accent/25 bg-accent/10 text-accent"
                            : "border-fg/10 text-muted"
                        }`}
                      >
                        {admin.role === "super" ? <FiAward size={13} /> : <FiShield size={13} />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[11px] text-fg">{admin.email}</p>
                        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                          {admin.role === "super" ? "Super admin" : "Moderador"}
                        </p>
                      </div>
                    </div>

                    {admin.role !== "super" ? (
                      <button
                        type="button"
                        onClick={() => onRemove(admin.id)}
                        aria-label={`Remover ${admin.email}`}
                        title="Remover acesso"
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    ) : (
                      <span className="grid h-7 w-7 shrink-0 place-items-center text-muted/30">
                        <FiAward size={12} />
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const Dashboard = () => {
  const {
    projects,
    allProjectsCount,
    stats,
    chartsData,
    searchTerm,
    setSearchTerm,
    loading,
    logout,
    deleteProject,
    adminsList,
    fetchAdmins,
    addAdmin,
    removeAdmin,
    incrementProjectView,
  } = useDashboard();

  const [userProfile, setUserProfile] = useState({
    name: "Carregando...",
    email: "...",
    avatar: "/me.jpg",
    banner: "",
    guildTag: "",
    guildBadge: "",
    role: "mod",
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);
  const [titleToDelete, setTitleToDelete] = useState<string>("");

  const isSuperAdmin = userProfile.role === "super";

  useEffect(() => {
    if (typeof window === "undefined") return;

    const sessionStr = localStorage.getItem("admin_session");
    if (!sessionStr) return;

    try {
      const session = JSON.parse(sessionStr);
      const isNameInvisible =
        !session.name || session.name.replace(/[\u1CBC\u2800\s]/g, "").length === 0;

      setUserProfile({
        name: isNameInvisible ? "Admin" : session.name,
        email: session.email || "admin@drypzz.com",
        avatar: session.avatar || "/me.jpg",
        banner: session.banner || "",
        guildTag: session.guildTag || "",
        guildBadge: session.guildBadge || "",
        role: session.role || "mod",
      });
    } catch {
      // Ignore a malformed session.
    }
  }, []);

  useEffect(() => {
    if (isSuperAdmin) {
      const unsubscribe = fetchAdmins();
      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [isSuperAdmin, fetchAdmins]);

  const handleLinkClick = (id: string, url: string) => {
    incrementProjectView(id);
    window.open(url, "_blank");
  };

  const confirmDelete = (id: string, title: string) => {
    setIdToDelete(id);
    setTitleToDelete(title);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (idToDelete && isSuperAdmin) {
      await deleteProject(idToDelete);
      setDeleteModalOpen(false);
      setIdToDelete(null);
    }
  };

  const getBannerStyle = () => {
    if (!userProfile.banner) return {};
    if (userProfile.banner.startsWith("#")) return { backgroundColor: userProfile.banner };
    return {
      backgroundImage: `url(${userProfile.banner})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const hasProjectsInDatabase = allProjectsCount > 0;
  const hasSearchResults = projects && projects.length > 0;
  const showProjectList = hasProjectsInDatabase && hasSearchResults;
  const showEmptySearch = hasProjectsInDatabase && !hasSearchResults;
  const showEmptyPortfolio = !hasProjectsInDatabase;

  return (
    <AdminShell
      title="Visão geral"
      description="Métricas do portfólio, projetos e acessos em um só lugar."
      eyebrow="Painel"
      actions={
        <>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="admin-btn-ghost"
            >
              <FiShield size={14} />
              Admins
            </button>
          )}
          {isSuperAdmin && (
            <Link href="/dashboard/create" className="admin-btn-primary">
              <FiPlus size={15} />
              Novo projeto
            </Link>
          )}
        </>
      }
    >
      {/* Identity */}
      <section className="admin-card mb-6">
        <div className="relative h-20 w-full overflow-hidden md:h-24" style={getBannerStyle()}>
          <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:px-6">
          <div className="-mt-8 shrink-0 sm:-mt-9">
            <div className="relative">
              <img
                src={userProfile.avatar}
                alt=""
                key={userProfile.avatar}
                onError={(event) => {
                  event.currentTarget.src = "/me.jpg";
                }}
                className="h-16 w-16 rounded-full border-4 border-panel object-cover sm:h-[72px] sm:w-[72px]"
              />
              <span
                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-panel ${
                  isSuperAdmin ? "bg-success" : "bg-amber-400"
                }`}
                title={isSuperAdmin ? "Super admin" : "Moderador"}
              />
            </div>
          </div>

          <div className="min-w-0 flex-1 sm:pb-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                {isSuperAdmin ? <FiAward size={9} /> : <FiEye size={9} />}
                {isSuperAdmin ? "Super admin" : "Moderador"}
              </span>

              {userProfile.guildTag && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5865F2]/25 bg-[#5865F2]/10 px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#98a2ff]">
                  {userProfile.guildBadge ? (
                    <img src={userProfile.guildBadge} alt="" className="h-3 w-3 object-contain" />
                  ) : (
                    <FiShield size={9} />
                  )}
                  {userProfile.guildTag}
                </span>
              )}
            </div>

            <h2 className="mt-1.5 truncate text-lg font-semibold tracking-tight text-fg">
              {userProfile.name}
            </h2>
            <p className="truncate font-mono text-[10px] text-muted">{userProfile.email}</p>
          </div>

          <button
            type="button"
            onClick={() => logout()}
            className="admin-btn-ghost shrink-0 self-start px-4 py-2 text-xs sm:self-auto"
          >
            Sair
          </button>
        </div>
      </section>

      {hasProjectsInDatabase && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard label="Projetos" value={stats.totalProjects} icon={FiLayers} accent="violet" hint="publicados" />
          <StatCard label="Stacks" value={stats.uniqueTechs} icon={FiFolder} accent="cyan" hint="distintas" />
          <StatCard label="Cliques" value={stats.totalViews} icon={FiActivity} accent="green" hint="acumulados" />
          <StatCard label="Último" value={stats.lastProject || "—"} icon={FiCalendar} accent="amber" compact hint="lançamento" />
        </motion.div>
      )}

      {hasProjectsInDatabase && <DashboardCharts data={chartsData} />}

      {hasProjectsInDatabase && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <FiSearch
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Filtrar projetos..."
              aria-label="Filtrar projetos"
              className="admin-input py-2.5 pl-9 pr-9"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Limpar filtro"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:text-fg"
              >
                <FiX size={13} />
              </button>
            )}
          </div>

          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            {projects.length} de {allProjectsCount} projetos
          </span>
        </div>
      )}

      <div className="relative">
        <AnimatePresence mode="wait">
          {showEmptyPortfolio && (
            <motion.div
              key="empty-db"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <EmptyState
                icon={FiInbox}
                title="Nenhum projeto cadastrado"
                description="O portfólio ainda está vazio. Crie o primeiro projeto para começar a acompanhar métricas."
                action={
                  isSuperAdmin ? (
                    <Link href="/dashboard/create" className="admin-btn-primary">
                      <FiPlus size={15} />
                      Criar primeiro projeto
                    </Link>
                  ) : undefined
                }
              />
            </motion.div>
          )}

          {showEmptySearch && (
            <motion.div
              key="empty-search"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <EmptyState
                icon={FiSearch}
                title="Nada encontrado"
                description={`Nenhum projeto corresponde a “${searchTerm}”. Tente outro termo.`}
                action={
                  <button type="button" onClick={() => setSearchTerm("")} className="admin-btn-ghost">
                    Limpar filtro
                  </button>
                }
              />
            </motion.div>
          )}

          {showProjectList && (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {projects.map((project) => (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group admin-card flex flex-col transition-colors duration-300 hover:border-fg/20"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-black/40">
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

                    <span className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2 py-1 font-mono text-[9px] text-white backdrop-blur-md">
                      <FiEye size={10} />
                      {project.views || 0}
                    </span>

                    {isSuperAdmin ? (
                      <div className="absolute inset-0 z-30 flex items-center justify-center gap-2 bg-black/60 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                        <Link
                          href={`/dashboard/edit/${project.id}`}
                          aria-label={`Editar ${project.title}`}
                          className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition-transform hover:scale-110"
                        >
                          <FiEdit3 size={14} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => confirmDelete(project.id, project.title)}
                          aria-label={`Excluir ${project.title}`}
                          className="grid h-9 w-9 place-items-center rounded-full bg-red-500 text-white transition-transform hover:scale-110 hover:bg-red-600"
                        >
                          <FiTrash2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLinkClick(project.id, project.link)}
                          aria-label={`Abrir ${project.title}`}
                          className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-transform hover:scale-110 hover:bg-white hover:text-black"
                        >
                          <FiExternalLink size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => handleLinkClick(project.id, project.link)}
                          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-mono text-[9px] uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
                        >
                          <FiExternalLink size={12} />
                          Visualizar
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-medium text-fg">{project.title}</h3>
                      {project.link?.includes("github") && (
                        <FiGithub size={13} className="mt-0.5 shrink-0 text-muted/50" />
                      )}
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5 text-muted">
                      <FiCalendar size={10} />
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em]">
                        {formatDate(project.createdAt)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.techs.slice(0, 3).map((tech: string) => (
                        <span
                          key={tech}
                          className="rounded-full border border-fg/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.techs.length > 3 && (
                        <span className="px-1 py-0.5 font-mono text-[8px] text-muted/50">
                          +{project.techs.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ActionModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Excluir projeto?"
        message={`Deseja apagar “${titleToDelete}”? Essa ação não pode ser desfeita.`}
        confirmText="Sim, excluir"
        cancelText="Cancelar"
        type="danger"
      />

      <ManageAdminsModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        admins={adminsList}
        onAdd={addAdmin}
        onRemove={removeAdmin}
      />
    </AdminShell>
  );
};

export default Dashboard;
