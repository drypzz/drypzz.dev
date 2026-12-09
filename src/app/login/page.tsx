"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaDiscord } from "react-icons/fa";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiArrowUpRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
} from "react-icons/fi";

import useLogin from "./page.rules";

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

  const reduceMotion = useReducedMotion() ?? false;
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const busy = loading || checking;
  const statusLabel = checking ? "Verificando sessão" : status || "Autenticando";

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--lx", `${event.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--ly", `${event.clientY - rect.top}px`);
  };

  const handlePasswordKeyEvent = (event: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(event.getModifierState("CapsLock"));
  };

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden bg-page">
      {/* Grade técnica e luz ambiente */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-lines mask-fade absolute inset-0 opacity-60" />
        <div className="absolute left-1/2 top-[-20%] h-[440px] w-[760px] max-w-[150vw] -translate-x-1/2 rounded-full bg-accent/[0.065] blur-[130px]" />
      </div>

      {/* Barra de progresso superior durante autenticação */}
      {busy && (
        <div className="fixed inset-x-0 top-0 z-50 h-[2px] overflow-hidden bg-fg/10" aria-hidden="true">
          <motion.span
            className="block h-full w-1/3 bg-accent shadow-[0_0_12px_rgb(var(--accent-rgb)/0.8)]"
            animate={{ x: ["-100%", "320%"] }}
            transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      )}

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="group/login relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-fg/15 bg-panel/90 shadow-premium backdrop-blur-md lg:grid-cols-[1.02fr_1fr]"
        >
          {/* Spotlight óptico acompanhando o cursor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/login:opacity-100"
            style={{
              background:
                "radial-gradient(380px circle at var(--lx, 50%) var(--ly, 50%), rgb(var(--accent-rgb) / 0.07), transparent 72%)",
            }}
          />

          {/* Coluna Esquerda — Contexto & Segurança */}
          <aside className="relative z-10 hidden flex-col justify-between border-r border-fg/10 bg-page/40 p-9 lg:flex">
            <div>
              <div className="flex items-center justify-between">
                <Link href="/" className="group inline-flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page transition-transform duration-300 group-hover:-rotate-6">
                    D
                  </span>
                  <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
                    drypzz<span className="text-muted">.me</span>
                  </span>
                </Link>

                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-fg/10 bg-panel/70 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-fg/25 hover:text-fg"
                >
                  <FiArrowLeft size={11} />
                  Portfólio
                </Link>
              </div>

              <div className="mt-12">
                <span className="admin-label">Área restrita</span>
                <h1 className="display mt-3 text-[2.55rem] leading-[1.03] text-fg">
                  Painel
                  <br />
                  <span className="text-muted">administrativo.</span>
                </h1>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                  Gerencie projetos, acompanhe métricas de acesso e controle permissões do sistema.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-fg/10 pt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
              <span className="inline-flex items-center gap-2">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                </span>
                Auth online
              </span>
              <span>HMAC · OIDC</span>
            </div>
          </aside>

          {/* Coluna Direita — Formulário de Autenticação */}
          <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9">
            {/* Cabeçalho Mobile */}
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-[13px] font-bold text-page">
                  D
                </span>
                <span className="font-mono text-[13px] font-medium tracking-tight text-fg">
                  drypzz<span className="text-muted">.me</span>
                </span>
              </Link>
              <Link href="/" aria-label="Voltar ao site" className="icon-btn">
                <FiArrowLeft size={15} />
              </Link>
            </div>

            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
                Autenticação
              </span>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-fg">
                Entrar no painel
              </h2>
              <p className="mt-1.5 text-[13px] text-muted">
                Conecte via Discord OAuth ou utilize suas credenciais de administrador.
              </p>
            </div>

            <div className="mt-7 space-y-5">
              {/* Botão Discord */}
              <button
                type="button"
                onClick={handleDiscordLogin}
                disabled={busy}
                className="group flex w-full items-center justify-between rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/[0.07] px-4 py-3.5 text-sm font-medium text-fg transition-all duration-200 hover:border-[#5865F2]/60 hover:bg-[#5865F2]/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#5865F2]/20 text-[#8c96ff]">
                    <FaDiscord size={16} />
                  </span>
                  Continuar com Discord
                </span>
                <FiArrowUpRight
                  size={15}
                  className="text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                />
              </button>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-fg/10" />
                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted/55">
                  ou via e-mail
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
                      placeholder="contato@drypzz.me"
                      autoComplete="email"
                      disabled={busy}
                      className="admin-input pl-9"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="password" className="admin-label">
                      Senha
                    </label>
                    {capsLockOn && (
                      <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-amber-400">
                        <FiAlertTriangle size={10} />
                        Caps Lock ativado
                      </span>
                    )}
                  </div>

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
                      onKeyDown={handlePasswordKeyEvent}
                      onKeyUp={handlePasswordKeyEvent}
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
                      {statusLabel}
                    </>
                  ) : (
                    "Entrar no painel"
                  )}
                </button>
              </form>

              {/* Feedback de status em tempo real */}
              <div
                aria-live="polite"
                className="flex min-h-[24px] items-center justify-center text-[11px]"
              >
                <AnimatePresence mode="wait">
                  {busy ? (
                    <motion.span
                      key={statusLabel}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-[10px] text-accent"
                    >
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                      {statusLabel}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="inline-flex items-center gap-1.5 text-muted/70"
                    >
                      <FiLock size={10} />
                      Conexão criptografada e monitorada.
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <p className="relative z-10 pb-6 text-center font-mono text-[8px] uppercase tracking-[0.24em] text-muted/40">
        drypzz.me · secure area
      </p>
    </section>
  );
};

export default Login;