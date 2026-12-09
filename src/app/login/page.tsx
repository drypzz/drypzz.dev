"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaDiscord } from "react-icons/fa";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
} from "react-icons/fi";

import useLogin from "./page.rules";

const FACTS = [
  "Projetos e métricas em tempo real",
  "Permissões controladas por papel",
  "Acesso validado no servidor",
];

const Login = () => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    handleLogin,
    handleDiscordLogin,
    loading,
    checking,
    status,
  } = useLogin();

  const [showPassword, setShowPassword] = useState(false);
  const busy = loading || checking;
  const statusLabel = checking ? "Verificando sessão" : status || "Entrando";

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-lines mask-fade absolute inset-0 opacity-60" />
        <div className="absolute left-1/2 top-[-20%] h-[440px] w-[760px] max-w-[150vw] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[130px]" />
      </div>

      {busy && (
        <div
          className="fixed inset-x-0 top-0 z-50 h-px overflow-hidden"
          aria-hidden="true"
        >
          <motion.span
            className="block h-full w-1/3 bg-accent"
            animate={{ x: ["-100%", "300%"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      )}

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-fg/15 bg-panel lg:grid-cols-[1fr_1.02fr]"
        >
          {/* Context side */}
          <aside className="relative hidden flex-col justify-between border-r border-fg/10 p-9 lg:flex">
            <div>
              <Link href="/" className="group inline-flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page transition-transform duration-300 group-hover:-rotate-6">
                  D
                </span>
                <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
                  drypzz<span className="text-muted">.dev</span>
                </span>
              </Link>

              <div className="mt-16">
                <span className="admin-label">Área restrita</span>
                <h1 className="display mt-4 text-[2.6rem] leading-[1.02] text-fg">
                  Painel
                  <br />
                  <span className="text-muted">administrativo.</span>
                </h1>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                  Gerencie projetos, acompanhe métricas e controle acessos.
                </p>
              </div>
            </div>

            <div className="space-y-0 border-t border-fg/10">
              {FACTS.map((fact) => (
                <div key={fact} className="flex items-center gap-2.5 border-b border-fg/10 py-3">
                  <span className="h-1 w-1 rounded-full bg-accent" />
                  <span className="text-xs text-muted">{fact}</span>
                </div>
              ))}
            </div>

            <p className="mt-6 font-mono text-[8px] uppercase tracking-[0.24em] text-muted/40">
              secure session · hmac signed
            </p>
          </aside>

          {/* Form side */}
          <div className="p-6 sm:p-9">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page">
                  D
                </span>
                <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
                  drypzz<span className="text-muted">.dev</span>
                </span>
              </Link>
              <Link href="/" aria-label="Voltar ao site" className="icon-btn">
                <FiArrowLeft size={15} />
              </Link>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-fg">
                Entrar
              </h2>
              <p className="mt-1.5 text-[13px] text-muted">
                Use o Discord ou suas credenciais de admin.
              </p>
            </div>

            <div className="mt-7 space-y-5">
              <button
                type="button"
                onClick={handleDiscordLogin}
                disabled={busy}
                className="group flex w-full items-center justify-between rounded-xl border border-fg/15 px-4 py-3.5 text-sm font-medium text-fg transition-colors hover:border-[#5865F2]/50 hover:bg-[#5865F2]/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex items-center gap-2.5">
                  <FaDiscord size={17} className="text-[#7984f5]" />
                  Continuar com Discord
                </span>
                <FiArrowUpRight
                  size={14}
                  className="text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                />
              </button>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-fg/10" />
                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted/50">
                  ou e-mail
                </span>
                <span className="h-px flex-1 bg-fg/10" />
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleLogin();
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="email" className="admin-label mb-2 block">
                    E-mail
                  </label>
                  <div className="relative">
                    <FiMail
                      size={14}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="voce@drypzz.dev"
                      autoComplete="email"
                      disabled={busy}
                      className="admin-input pl-9"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="admin-label mb-2 block">
                    Senha
                  </label>
                  <div className="relative">
                    <FiLock
                      size={14}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      disabled={busy}
                      className="admin-input pl-9 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:text-fg"
                    >
                      {showPassword ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={busy} className="admin-btn-primary w-full py-3.5">
                  {busy ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-page/30 border-t-page" />
                      {checking ? "Verificando sessão" : "Entrando"}
                    </>
                  ) : (
                    "Entrar no painel"
                  )}
                </button>
              </form>

              <p
                aria-live="polite"
                className="flex items-center justify-center gap-1.5 text-[11px] text-muted/70"
              >
                {busy ? (
                  <>
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                    {statusLabel}
                  </>
                ) : (
                  <>
                    <FiLock size={10} />
                    Conexão protegida e monitorada.
                  </>
                )}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <p className="relative z-10 pb-6 text-center font-mono text-[8px] uppercase tracking-[0.24em] text-muted/35">
        drypzz.dev · secure area
      </p>
    </section>
  );
};

export default Login;
