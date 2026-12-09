"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FiActivity,
  FiArrowUpRight,
  FiAward,
  FiCalendar,
  FiCheck,
  FiCode,
  FiCopy,
  FiEdit3,
  FiExternalLink,
  FiEye,
  FiFolder,
  FiGithub,
  FiGrid,
  FiInbox,
  FiLayers,
  FiList,
  FiLogOut,
  FiPlus,
  FiSearch,
  FiShield,
  FiTrash2,
  FiTrendingUp,
  FiUserPlus,
  FiX,
} from "react-icons/fi";

import useDashboard from "./page.rules";
import DashboardCharts from "./components/DashboardCharts";
import ActionModal from "@/app/components/common/modal/ActionModal";
import AdminShell from "@/app/components/admin/AdminShell";
import DashboardSkeleton from "@/app/components/admin/DashboardSkeleton";
import { EmptyState, Field, StatCard } from "@/app/components/admin/AdminUI";
import { formatDate } from "@/app/utils/format";

type SortOption = "recent" | "views" | "alpha";
type ViewMode = "grid" | "list";

interface AdminUser {
  id: string;
  email: string;
  role?: string;
}

interface ManageAdminsModalProps {
  isOpen: boolean;
  onClose: () => void;
  admins: AdminUser[];
  onAdd: (email: string) => void | Promise<void>;
  onRemove: (id: string) => void | Promise<void>;
}

const ManageAdminsModal = ({
  isOpen,
  onClose,
  admins,
  onAdd,
  onRemove,
}: ManageAdminsModalProps) => {
  const [newEmail, setNewEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const reduceMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newEmail.trim().toLowerCase();

    if (!trimmed) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Informe um e-mail válido.");
      return;
    }
    if (admins.some((admin) => admin.email?.toLowerCase() === trimmed)) {
      setEmailError("Este e-mail já possui acesso.");
      return;
    }

    onAdd(trimmed);
    setNewEmail("");
    setEmailError("");
  };

  const superCount = admins.filter((a) => a.role === "super").length;
  const modCount = admins.length - superCount;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-admins-title"
        >
          <motion.button
            type="button"
            aria-label="Fechar modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-fg/15 bg-panel p-6 shadow-premium"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="admin-label">Controle de Acessos</span>
                <h2
                  id="manage-admins-title"
                  className="mt-1.5 text-lg font-semibold tracking-tight text-fg"
                >
                  Administradores
                </h2>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {superCount} super · {modCount} {modCount === 1 ? "moderador" : "moderadores"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="icon-btn h-8 w-8"
              >
                <FiX size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 flex items-start gap-2" noValidate>
              <div className="min-w-0 flex-1">
                <Field label="Convidar moderador" htmlFor="new-admin-email">
                  <input
                    id="new-admin-email"
                    type="email"
                    value={newEmail}
                    onChange={(event) => {
                      setNewEmail(event.target.value);
                      if (emailError) setEmailError("");
                    }}
                    placeholder="email@dominio.com"
                    className="admin-input"
                  />
                </Field>
              </div>
              <button
                type="submit"
                aria-label="Adicionar administrador"
                title="Adicionar acesso"
                className="admin-btn-primary mt-[26px] shrink-0 px-3.5"
              >
                <FiUserPlus size={15} />
              </button>
            </form>

            {emailError && (
              <p role="alert" className="mt-2 font-mono text-[10px] text-red-400">
                {emailError}
              </p>
            )}

            <div className="custom-scrollbar mt-5 max-h-64 space-y-2 overflow-y-auto pr-1">
              {admins.length === 0 ? (
                <p className="rounded-xl border border-dashed border-fg/10 py-8 text-center text-xs text-muted">
                  Nenhum administrador cadastrado.
                </p>
              ) : (
                admins.map((admin) => {
                  const isSuper = admin.role === "super";
                  return (
                    <div
                      key={admin.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-fg/10 bg-page/40 px-3.5 py-2.5 transition-colors hover:border-fg/20"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${isSuper
                              ? "border-accent/30 bg-accent/10 text-accent"
                              : "border-fg/10 bg-panel text-muted"
                            }`}
                        >
                          {isSuper ? <FiAward size={13} /> : <FiShield size={13} />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-mono text-[11px] text-fg">{admin.email}</p>
                          <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                            {isSuper ? "Acesso total · Super admin" : "Somente leitura · Moderador"}
                          </p>
                        </div>
                      </div>

                      {!isSuper ? (
                        <button
                          type="button"
                          onClick={() => onRemove(admin.id)}
                          aria-label={`Remover ${admin.email}`}
                          title="Revogar acesso"
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      ) : (
                        <span
                          title="Super admin protegido"
                          className="grid h-7 w-7 shrink-0 place-items-center text-accent/60"
                        >
                          <FiAward size={12} />
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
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

  const reduceMotion = useReducedMotion() ?? false;
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [userProfile, setUserProfile] = useState({
    name: "Carregando...",
    email: "...",
    avatar: "/me.jpg",
    banner: "",
    guildTag: "",
    guildBadge: "",
    role: "mod",
  });

  const [selectedTech, setSelectedTech] = useState<string>("Todas");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);
  const [titleToDelete, setTitleToDelete] = useState<string>("");

  const isSuperAdmin = userProfile.role === "super";

  // Carrega sessão do administrador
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
        email: session.email || "contato@drypzz.me",
        avatar: session.avatar || "/me.jpg",
        banner: session.banner || "",
        guildTag: session.guildTag || "",
        guildBadge: session.guildBadge || "",
        role: session.role || "mod",
      });
    } catch {
      // Ignora sessão malformada
    }
  }, []);

  // Inscreve na lista de administradores para super admins
  useEffect(() => {
    if (isSuperAdmin) {
      const unsubscribe = fetchAdmins();
      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [isSuperAdmin, fetchAdmins]);

  // Atalho "/" para focar rapidamente no filtro de projetos
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInputFocused =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (event.key === "/" && !isInputFocused && !adminModalOpen && !deleteModalOpen) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [adminModalOpen, deleteModalOpen]);

  // Métricas derivadas e top technologies dos projetos
  const { topTechs, topProject, topStackName, avgViews } = useMemo(() => {
    const list = Array.isArray(projects) ? projects : [];
    const techCounts = new Map<string, number>();

    let leader: any = null;

    for (const item of list) {
      const views = Number(item.views || 0);
      if (!leader || views > Number(leader.views || 0)) {
        leader = item;
      }

      if (Array.isArray(item.techs)) {
        for (const tech of item.techs) {
          techCounts.set(tech, (techCounts.get(tech) || 0) + 1);
        }
      }
    }

    const sortedTechs = Array.from(techCounts.entries()).sort((a, b) => b[1] - a[1]);
    const totalViewsNum = Number(stats?.totalViews || 0);
    const totalCount = Number(allProjectsCount || list.length || 0);

    return {
      topTechs: sortedTechs.slice(0, 6).map(([name]) => name),
      topProject: leader,
      topStackName: sortedTechs[0]?.[0] || "—",
      avgViews: totalCount > 0 ? Math.round(totalViewsNum / totalCount) : 0,
    };
  }, [projects, stats?.totalViews, allProjectsCount]);

  // Aplica filtro de stack e ordenação sobre a lista já filtrada pela busca
  const displayedProjects = useMemo(() => {
    const base = Array.isArray(projects) ? [...projects] : [];

    const byTech =
      selectedTech === "Todas"
        ? base
        : base.filter((p) => Array.isArray(p.techs) && p.techs.includes(selectedTech));

    if (sortBy === "views") {
      byTech.sort((a, b) => Number(b.views || 0) - Number(a.views || 0));
    } else if (sortBy === "alpha") {
      byTech.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "pt-BR"));
    }

    return byTech;
  }, [projects, selectedTech, sortBy]);

  const handleLinkClick = (id: string, url: string) => {
    incrementProjectView(id);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Fallback silencioso
    }
  };

  const handleCardMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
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

  const resetAllFilters = () => {
    setSearchTerm("");
    setSelectedTech("Todas");
    setSortBy("recent");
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
  const hasActiveFilters = Boolean(searchTerm.trim()) || selectedTech !== "Todas";
  const hasFilteredResults = displayedProjects.length > 0;

  const showProjectList = hasProjectsInDatabase && hasFilteredResults;
  const showEmptySearch = hasProjectsInDatabase && !hasFilteredResults;
  const showEmptyPortfolio = !hasProjectsInDatabase;

  const maxViews = Math.max(1, ...displayedProjects.map((p) => Number(p.views || 0)));

  return (
    <AdminShell
      title="Visão geral"
      description="Métricas do portfólio, gestão de projetos e controle de acessos."
      eyebrow="Painel · drypzz.me"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn-ghost"
            title="Abrir portfólio público"
          >
            <FiArrowUpRight size={14} />
            <span className="hidden sm:inline">Ver site</span>
          </a>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="admin-btn-ghost"
            >
              <FiShield size={14} />
              Admins
              {adminsList.length > 0 && (
                <span className="ml-0.5 rounded-full border border-fg/15 bg-fg/[0.05] px-1.5 py-0.2 font-mono text-[9px] text-muted">
                  {adminsList.length}
                </span>
              )}
            </button>
          )}

          {isSuperAdmin && (
            <Link href="/dashboard/create" className="admin-btn-primary">
              <FiPlus size={15} />
              Novo projeto
            </Link>
          )}
        </div>
      }
    >
      {/* Cartão de Identidade do Administrador */}
      <section className="admin-card relative mb-6 overflow-hidden">
        <div className="relative h-24 w-full overflow-hidden md:h-28" style={getBannerStyle()}>
          {/* Grade técnica sutil caso não haja banner customizado */}
          {!userProfile.banner && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_right,rgb(var(--fg-rgb)/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--fg-rgb)/0.04)_1px,transparent_1px)] bg-[size:28px_28px]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:px-6">
          <div className="-mt-9 shrink-0 sm:-mt-10">
            <div className="relative">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                key={userProfile.avatar}
                onError={(event) => {
                  event.currentTarget.src = "/me.jpg";
                }}
                className="h-16 w-16 rounded-2xl border-4 border-panel object-cover shadow-md sm:h-[76px] sm:w-[76px]"
              />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-panel ${isSuperAdmin ? "bg-success" : "bg-amber-400"
                  }`}
                title={isSuperAdmin ? "Super admin ativo" : "Moderador ativo"}
              />
            </div>
          </div>

          <div className="min-w-0 flex-1 sm:pb-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                {getGreeting()}
              </span>

              <span className="text-fg/20">·</span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] ${isSuperAdmin
                    ? "border-accent/30 bg-accent/10 text-accent"
                    : "border-fg/15 text-muted"
                  }`}
              >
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

            <h2 className="mt-1.5 truncate text-xl font-semibold tracking-tight text-fg">
              {userProfile.name}
            </h2>
            <p className="truncate font-mono text-[10px] text-muted">{userProfile.email}</p>
          </div>

          <button
            type="button"
            onClick={() => logout()}
            className="admin-btn-ghost shrink-0 self-start px-3.5 py-2 text-xs text-muted hover:border-red-500/30 hover:text-red-400 sm:self-auto"
          >
            <FiLogOut size={13} />
            Sair
          </button>
        </div>
      </section>

      {/* Grade de KPIs Principais */}
      {hasProjectsInDatabase && (
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Projetos"
            value={stats.totalProjects}
            icon={FiLayers}
            accent="violet"
            hint="publicados"
          />
          <StatCard
            label="Stacks"
            value={stats.uniqueTechs}
            icon={FiFolder}
            accent="cyan"
            hint="distintas"
          />
          <StatCard
            label="Cliques"
            value={stats.totalViews}
            icon={FiActivity}
            accent="green"
            hint="acumulados"
          />
          <StatCard
            label="Último"
            value={stats.lastProject || "—"}
            icon={FiCalendar}
            accent="amber"
            compact
            hint="lançamento"
          />
        </motion.div>
      )}

      {/* Faixa de Telemetria Rápida (Insights Derivados) */}
      {hasProjectsInDatabase && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-fg/10 bg-panel/60 px-4 py-3">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted">
                Mais acessado
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-fg">
                {topProject?.title || "—"}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 font-mono text-[10px] text-success">
              <FiTrendingUp size={11} />
              {topProject?.views || 0}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-fg/10 bg-panel/60 px-4 py-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted">
                Média de cliques
              </p>
              <p className="mt-0.5 text-xs font-medium text-fg">{avgViews} por projeto</p>
            </div>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-fg/10 bg-page/60 text-muted">
              <FiEye size={13} />
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-fg/10 bg-panel/60 px-4 py-3">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted">
                Stack predominante
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-fg">{topStackName}</p>
            </div>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-fg/10 bg-page/60 text-accent">
              <FiCode size={13} />
            </span>
          </div>
        </div>
      )}

      {/* Gráficos Analíticos */}
      {hasProjectsInDatabase && <DashboardCharts data={chartsData} />}

      {/* Barra de Controle: Busca, Ordenação, Visão e Filtro por Stack */}
      {hasProjectsInDatabase && (
        <div className="mb-5 space-y-3 rounded-2xl border border-fg/10 bg-panel/55 p-4 backdrop-blur-md">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Busca com atalho / */}
            <div className="relative w-full lg:max-w-sm">
              <FiSearch
                size={14}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar projeto ou tecnologia..."
                aria-label="Filtrar projetos"
                className="admin-input py-2 pl-9 pr-14"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Limpar busca"
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:text-fg"
                >
                  <FiX size={13} />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-fg/15 bg-fg/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-muted/70"
                >
                  /
                </kbd>
              )}
            </div>

            {/* Ordenação + Alternador Grade/Lista */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <div
                role="group"
                aria-label="Ordenar projetos"
                className="inline-flex items-center rounded-xl border border-fg/10 bg-page/60 p-1"
              >
                {(
                  [
                    { id: "recent", label: "Recentes" },
                    { id: "views", label: "Mais cliques" },
                    { id: "alpha", label: "A–Z" },
                  ] as const
                ).map((option) => {
                  const active = sortBy === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSortBy(option.id)}
                      className={`relative rounded-lg px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${active ? "text-page" : "text-muted hover:text-fg"
                        }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="dashboard-sort-pill"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-lg bg-fg"
                        />
                      )}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Alternador de Layout (Grade / Lista) */}
              <div
                role="group"
                aria-label="Modo de visualização"
                className="inline-flex items-center rounded-xl border border-fg/10 bg-page/60 p-1"
              >
                {(
                  [
                    { id: "grid", icon: <FiGrid size={13} />, label: "Grade" },
                    { id: "list", icon: <FiList size={13} />, label: "Lista" },
                  ] as const
                ).map((mode) => {
                  const active = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      aria-label={`Visualizar em ${mode.label}`}
                      title={mode.label}
                      className={`relative grid h-7 w-7 place-items-center rounded-lg transition-colors ${active ? "text-page" : "text-muted hover:text-fg"
                        }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="dashboard-view-pill"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-lg bg-fg"
                        />
                      )}
                      <span className="relative z-10">{mode.icon}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Linha inferior: Pílulas de Stack + Contador */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-fg/10 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {["Todas", ...topTechs].map((tech) => {
                const isSelected = selectedTech === tech;
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => setSelectedTech(tech)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${isSelected
                        ? "border-accent/40 bg-accent/15 text-accent"
                        : "border-fg/10 bg-page/40 text-muted hover:border-fg/25 hover:text-fg"
                      }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              Exibindo {displayedProjects.length} de {allProjectsCount}
            </span>
          </div>
        </div>
      )}

      {/* Listagem / Grade de Projetos */}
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
                title="Nenhum resultado encontrado"
                description={
                  hasActiveFilters
                    ? "Nenhum projeto corresponde aos filtros atuais. Tente limpar a busca ou mudar a stack."
                    : "Nenhum projeto disponível."
                }
                action={
                  <button type="button" onClick={resetAllFilters} className="admin-btn-ghost">
                    Resetar filtros
                  </button>
                }
              />
            </motion.div>
          )}

          {showProjectList && viewMode === "grid" && (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {displayedProjects.map((project) => {
                const isLeader = topProject?.id === project.id && Number(project.views || 0) > 0;
                const isCopied = copiedId === project.id;

                return (
                  <motion.article
                    key={project.id}
                    layout={!reduceMotion}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onMouseMove={handleCardMouseMove}
                    className="group/proj admin-card relative flex flex-col overflow-hidden transition-colors duration-300 hover:border-fg/25"
                  >
                    {/* Spotlight radial no cursor */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover/proj:opacity-100"
                      style={{
                        background:
                          "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgb(var(--accent-rgb) / 0.08), transparent 70%)",
                      }}
                    />

                    <div className="relative aspect-[16/9] overflow-hidden bg-black/50">
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover/proj:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                      {/* Badges superiores */}
                      <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                        {isLeader ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-black/65 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-amber-300 backdrop-blur-md">
                            <FiTrendingUp size={9} />
                            #1 Cliques
                          </span>
                        ) : (
                          <span />
                        )}

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[9px] text-white backdrop-blur-md">
                          <FiEye size={10} className="text-accent" />
                          {project.views || 0}
                        </span>
                      </div>

                      {/* Overlay de ações rápidas (hover e foco por teclado) */}
                      <div className="absolute inset-0 z-30 flex items-center justify-center gap-2 bg-black/65 opacity-0 backdrop-blur-sm transition-opacity duration-300 focus-within:opacity-100 group-hover/proj:opacity-100">
                        {isSuperAdmin && (
                          <>
                            <Link
                              href={`/dashboard/edit/${project.id}`}
                              aria-label={`Editar ${project.title}`}
                              title="Editar projeto"
                              className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition-transform hover:scale-110"
                            >
                              <FiEdit3 size={14} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => confirmDelete(project.id, project.title)}
                              aria-label={`Excluir ${project.title}`}
                              title="Excluir projeto"
                              className="grid h-9 w-9 place-items-center rounded-full bg-red-500 text-white transition-transform hover:scale-110 hover:bg-red-600"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => handleLinkClick(project.id, project.link)}
                          aria-label={`Abrir ${project.title}`}
                          title="Abrir link externo"
                          className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white transition-transform hover:scale-110 hover:bg-white hover:text-black"
                        >
                          <FiExternalLink size={14} />
                        </button>

                        {project.link && (
                          <button
                            type="button"
                            onClick={() => handleCopyLink(project.id, project.link)}
                            aria-label={`Copiar link de ${project.title}`}
                            title="Copiar URL"
                            className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white transition-transform hover:scale-110 hover:bg-white hover:text-black"
                          >
                            {isCopied ? (
                              <FiCheck size={14} className="text-emerald-400" />
                            ) : (
                              <FiCopy size={13} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="relative z-20 flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-semibold text-fg">{project.title}</h3>
                        <span
                          title={
                            project.link?.includes("github")
                              ? "Repositório GitHub"
                              : "Aplicação online"
                          }
                          className="mt-0.5 shrink-0 text-muted/60"
                        >
                          {project.link?.includes("github") ? (
                            <FiGithub size={13} />
                          ) : (
                            <FiExternalLink size={12} />
                          )}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 text-muted">
                        <FiCalendar size={10} />
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em]">
                          {formatDate(project.createdAt)}
                        </span>
                      </div>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {(project.techs || []).slice(0, 3).map((tech: string) => (
                          <span
                            key={tech}
                            className="rounded-full border border-fg/10 bg-page/50 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                        {(project.techs || []).length > 3 && (
                          <span className="px-1 py-0.5 font-mono text-[8px] text-muted/60">
                            +{project.techs.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}

          {showProjectList && viewMode === "list" && (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="admin-card divide-y divide-fg/10 overflow-hidden"
            >
              {displayedProjects.map((project) => {
                const views = Number(project.views || 0);
                const barWidth = Math.max(6, Math.round((views / maxViews) * 100));
                const isCopied = copiedId === project.id;

                return (
                  <div
                    key={project.id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-fg/[0.02] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="h-12 w-20 shrink-0 rounded-lg border border-fg/10 object-cover"
                      />

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-medium text-fg">{project.title}</h3>
                          {project.link?.includes("github") && (
                            <FiGithub size={12} className="shrink-0 text-muted/60" />
                          )}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                            {formatDate(project.createdAt)}
                          </span>
                          <span className="text-fg/20">·</span>
                          <div className="flex flex-wrap gap-1">
                            {(project.techs || []).slice(0, 3).map((tech: string) => (
                              <span
                                key={tech}
                                className="rounded border border-fg/10 px-1.5 py-0.2 font-mono text-[8px] uppercase text-muted"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      {/* Barra proporcional de cliques */}
                      <div className="w-24">
                        <div className="flex items-center justify-between font-mono text-[9px] text-muted">
                          <span className="inline-flex items-center gap-1">
                            <FiEye size={10} /> {views}
                          </span>
                        </div>
                        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-fg/10">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>

                      {/* Ações compactas */}
                      <div className="flex items-center gap-1.5">
                        {project.link && (
                          <button
                            type="button"
                            onClick={() => handleCopyLink(project.id, project.link)}
                            aria-label={`Copiar link de ${project.title}`}
                            title="Copiar URL"
                            className="icon-btn h-8 w-8"
                          >
                            {isCopied ? (
                              <FiCheck size={13} className="text-success" />
                            ) : (
                              <FiCopy size={13} />
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleLinkClick(project.id, project.link)}
                          aria-label={`Abrir ${project.title}`}
                          title="Abrir projeto"
                          className="icon-btn h-8 w-8"
                        >
                          <FiExternalLink size={13} />
                        </button>

                        {isSuperAdmin && (
                          <>
                            <Link
                              href={`/dashboard/edit/${project.id}`}
                              aria-label={`Editar ${project.title}`}
                              title="Editar"
                              className="icon-btn h-8 w-8"
                            >
                              <FiEdit3 size={13} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => confirmDelete(project.id, project.title)}
                              aria-label={`Excluir ${project.title}`}
                              title="Excluir"
                              className="icon-btn h-8 w-8 hover:border-red-500/30 hover:text-red-400"
                            >
                              <FiTrash2 size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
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