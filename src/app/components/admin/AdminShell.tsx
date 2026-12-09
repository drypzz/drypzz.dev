"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowUpRight,
  FiExternalLink,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiPlusSquare,
  FiX,
} from "react-icons/fi";
import { signOut } from "firebase/auth";

import { auth } from "@/app/database/config";
import { deleteSession } from "@/app/actions/auth";
import { showNotify } from "@/app/utils/notify";

export interface AdminUser {
  name: string;
  email: string;
  avatar: string;
  role: "super" | "mod" | string;
  banner?: string;
  guildTag?: string;
  guildBadge?: string;
}

interface AdminShellProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  user?: AdminUser;
  onLogout?: () => void | Promise<void>;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Visão geral", icon: FiGrid, exact: true },
  { href: "/dashboard/create", label: "Novo projeto", icon: FiPlusSquare, superOnly: true },
  { href: "/", label: "Ver site", icon: FiExternalLink, external: true },
];

const FALLBACK_USER: AdminUser = {
  name: "Admin",
  email: "",
  avatar: "/me.jpg",
  role: "mod",
};

const Brand = ({ compact = false }: { compact?: boolean }) => (
  <Link href="/dashboard" className="group flex items-center gap-2.5" aria-label="Drypzz — painel">
    <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page transition-transform duration-300 group-hover:-rotate-6">
      D
    </span>
    {!compact && (
      <span className="flex flex-col leading-none">
        <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
          drypzz<span className="text-muted">.dev</span>
        </span>
        <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.22em] text-muted/60">
          admin
        </span>
      </span>
    )}
  </Link>
);

const AdminShell = ({
  title,
  description,
  eyebrow = "Painel",
  actions,
  user,
  onLogout,
  children,
}: AdminShellProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<AdminUser>(FALLBACK_USER);
  const [loggingOut, setLoggingOut] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const navTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("admin_session");
      if (!raw) return;

      const session = JSON.parse(raw);
      setSessionUser({
        name: session.name || "Admin",
        email: session.email || "",
        avatar: session.avatar || "/me.jpg",
        role: session.role || "mod",
        banner: session.banner || "",
        guildTag: session.guildTag || "",
        guildBadge: session.guildBadge || "",
      });
    } catch {
      // Ignore a malformed session; the page itself still guards access.
    }
  }, []);

  const profile = user ?? sessionUser;

  useEffect(() => {
    setOpen(false);
    setNavigating(false);
  }, [pathname]);

  useEffect(
    () => () => {
      if (navTimer.current) window.clearTimeout(navTimer.current);
    },
    []
  );

  const startNavigating = () => {
    setNavigating(true);
    if (navTimer.current) window.clearTimeout(navTimer.current);
    navTimer.current = window.setTimeout(() => setNavigating(false), 6000);
  };

  const currentPath = pathname || "/";
  const isSuperAdmin = profile.role === "super";
  const visibleNav = NAV_ITEMS.filter((item) => !item.superOnly || isSuperAdmin);

  const handleLogout = async () => {
    setOpen(false);

    if (onLogout) {
      await onLogout();
      return;
    }

    setLoggingOut(true);
    try {
      await signOut(auth);
      await deleteSession();
      window.localStorage.removeItem("admin_session");
      showNotify("info", "Sessão encerrada.");
      router.push("/login");
    } catch {
      showNotify("error", "Erro ao sair.");
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNav = (onNavigate?: () => void) =>
    visibleNav.map((item) => {
      const active =
        !item.external &&
        (item.exact ? currentPath === item.href : currentPath.startsWith(item.href));
      const Icon = item.icon;

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => {
            onNavigate?.();
            startNavigating();
          }}
          aria-current={active ? "page" : undefined}
          className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors duration-200 ${
            active ? "bg-fg/[0.06] text-fg" : "text-muted hover:bg-fg/[0.035] hover:text-fg"
          }`}
        >
          {active && (
            <span className="absolute inset-y-2 left-0 w-px rounded-full bg-accent" aria-hidden="true" />
          )}
          <Icon size={15} className={active ? "text-fg" : "text-muted/80"} />
          <span className="flex-1">{item.label}</span>
          {item.external && (
            <FiArrowUpRight size={12} className="text-muted/40 transition-colors group-hover:text-fg" />
          )}
        </Link>
      );
    });

  const userCard = (
    <div className="flex items-center gap-2.5 rounded-xl border border-fg/10 p-2.5">
      <img
        src={profile.avatar}
        alt=""
        onError={(event) => {
          event.currentTarget.src = "/me.jpg";
        }}
        className="h-8 w-8 shrink-0 rounded-full border border-fg/10 object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-fg">{profile.name}</p>
        <p className="truncate font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
          {isSuperAdmin ? "super admin" : "moderador"}
        </p>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        aria-label="Sair"
        title="Sair"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
      >
        <FiLogOut size={13} />
      </button>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-page">
      {navigating && (
        <motion.div
          key="nav-progress"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="fixed inset-x-0 top-0 z-[70] h-px origin-left bg-accent"
          aria-hidden="true"
        />
      )}

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-fg/10 bg-page px-3 py-5 lg:flex">
        <div className="px-2">
          <Brand />
        </div>

        <p className="admin-label mt-8 px-3">Menu</p>
        <nav aria-label="Navegação do painel" className="mt-2 flex flex-col gap-0.5">
          {renderNav()}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-xl border border-fg/10 px-3 py-2.5">
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted/60">
              Área restrita
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Sessão protegida e validada no servidor.
            </p>
          </div>
          {userCard}
        </div>
      </aside>

      <div className="relative z-10 lg:pl-[248px]">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-fg/10 bg-page/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Brand />
          <div className="flex items-center gap-1.5">
            {isSuperAdmin && (
              <Link
                href="/dashboard/create"
                onClick={startNavigating}
                aria-label="Novo projeto"
                className="icon-btn h-8 w-8"
              >
                <FiPlusSquare size={15} />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={open}
              className="icon-btn h-8 w-8"
            >
              <FiMenu size={16} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] px-5 py-8 md:px-8 lg:px-10 lg:py-10">
          <div className="mb-8 flex flex-col gap-5 border-b border-fg/10 pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-px w-5 bg-accent" />
                <span className="admin-label">{eyebrow}</span>
              </div>
              <h1 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-fg md:text-[1.7rem]">
                {title}
              </h1>
              {description && (
                <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted">
                  {description}
                </p>
              )}
            </div>

            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>

          {children}
        </main>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label="Fechar menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 340 }}
              className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-fg/10 bg-page p-4"
            >
              <div className="flex items-center justify-between px-1">
                <Brand />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar menu"
                  className="icon-btn h-8 w-8"
                >
                  <FiX size={16} />
                </button>
              </div>

              <nav aria-label="Navegação do painel" className="mt-8 flex flex-col gap-0.5">
                {renderNav(() => setOpen(false))}
              </nav>

              <div className="mt-auto">{userCard}</div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminShell;
