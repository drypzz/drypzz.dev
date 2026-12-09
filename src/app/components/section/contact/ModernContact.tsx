"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FiArrowUpRight,
  FiCheck,
  FiClock,
  FiCornerDownLeft,
  FiGithub,
  FiInstagram,
  FiLinkedin,
  FiSend,
} from "react-icons/fi";

import { sendContactEmail } from "@/app/actions/contact";
import { showNotify } from "@/app/utils/notify";

import SectionHeader from "../../ui/SectionHeader";

type FormStatus = "idle" | "submitting" | "success";

const TOPICS = [
  { id: "Projeto Web", hint: "Sites, apps e sistemas full-stack" },
  { id: "Bitrix24", hint: "Implementação, CRM e suporte" },
  { id: "Automação", hint: "Integrações, webhooks e APIs" },
  { id: "Outro", hint: "Parcerias, dúvidas ou oportunidades" },
] as const;

type TopicId = (typeof TOPICS)[number]["id"];

const SOCIALS = [
  {
    name: "GitHub",
    handle: "@drypzz",
    url: "https://github.com/drypzz",
    icon: <FiGithub size={15} />,
  },
  {
    name: "LinkedIn",
    handle: "in/gustavoaap",
    url: "https://www.linkedin.com/in/gustavoaap/",
    icon: <FiLinkedin size={15} />,
  },
  {
    name: "Instagram",
    handle: "@_gustavoaap",
    url: "https://www.instagram.com/_gustavoaap",
    icon: <FiInstagram size={15} />,
  },
];

const ModernContact = () => {
  const [selectedTopic, setSelectedTopic] = useState<TopicId>("Projeto Web");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [hoveredSocial, setHoveredSocial] = useState<string | null>(null);
  const [localTime, setLocalTime] = useState<string>("");
  const [lastSentTopic, setLastSentTopic] = useState<TopicId>("Projeto Web");

  const cardRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const isSubmitting = status === "submitting";

  // Relógio local de Joinville (America/Sao_Paulo) para contexto de fuso horário
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("pt-BR", {
          timeZone: "America/Sao_Paulo",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date());
        setLocalTime(formatted);
      } catch {
        setLocalTime("");
      }
    };

    updateClock();
    const interval = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--cx", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--cy", `${e.clientY - rect.top}px`);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (errorMessage) setErrorMessage("");
  };

  const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const isNameValid = formData.name.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const isMessageValid = formData.message.trim().length >= 10;

  const completionSteps = [isNameValid, isEmailValid, isMessageValid].filter(Boolean).length;
  const completionPercent = status === "success" ? 100 : (completionSteps / 3) * 100;

  const validate = () => {
    if (!isNameValid) return "Informe seu nome.";
    if (!isEmailValid) return "Informe um e-mail válido.";
    if (!isMessageValid) return "Escreva pelo menos 10 caracteres.";
    return "";
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (formData.website) {
      setStatus("success");
      return;
    }

    const validationError = validate();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    const formattedMessage = `[Assunto: ${selectedTopic}]\n\n${formData.message.trim()}`;

    const result = await sendContactEmail({
      name: formData.name.trim(),
      email: formData.email.trim(),
      message: formattedMessage,
    });

    if (result.success) {
      setLastSentTopic(selectedTopic);
      setStatus("success");
      setFormData({ name: "", email: "", message: "", website: "" });
    } else {
      setStatus("idle");
      const message = result.error || "Falha ao enviar. Tente novamente.";
      setErrorMessage(message);
      showNotify("error", message);
    }
  };

  const activeTopicHint =
    TOPICS.find((topic) => topic.id === selectedTopic)?.hint ?? "Como posso ajudar?";

  return (
    <section id="contact" className="section-pad relative">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Coluna Esquerda — Status, Horário Local e Redes */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <SectionHeader
                index="04"
                label="Contato"
                title={
                  <>
                    Vamos
                    <br />
                    <span className="text-muted">conversar.</span>
                  </>
                }
              />

              {/* Badges de disponibilidade e fuso horário */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-fg/15 bg-panel/60 px-3 py-1.5 backdrop-blur-md">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg/85">
                    Respondo em até 24h
                  </span>
                </span>

                {localTime && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-fg/10 bg-panel/40 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    <FiClock size={10} className="text-accent" />
                    BRT · {localTime}
                  </span>
                )}
              </div>
            </div>

            {/* Lista de redes sociais com destaque deslizante */}
            <div className="mt-10 border-t border-fg/10">
              {SOCIALS.map((social) => {
                const isHovered = hoveredSocial === social.name;

                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => setHoveredSocial(social.name)}
                    onMouseLeave={() => setHoveredSocial(null)}
                    className="group relative flex items-center justify-between border-b border-fg/10 px-2 py-4 transition-colors"
                  >
                    {isHovered && !reduceMotion && (
                      <motion.span
                        layoutId="contact-social-hover"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-fg/[0.03]"
                      />
                    )}

                    <span className="relative z-10 flex items-center gap-3 text-sm text-fg">
                      <span className="grid h-8 w-8 place-items-center rounded-lg border border-fg/10 bg-panel/70 text-muted transition-colors duration-200 group-hover:border-accent/40 group-hover:text-accent">
                        {social.icon}
                      </span>
                      {social.name}
                    </span>

                    <span className="relative z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors group-hover:text-fg">
                      {social.handle}
                      <FiArrowUpRight
                        size={12}
                        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                      />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Coluna Direita — Cartão Interativo de Mensagem */}
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div
              ref={cardRef}
              onMouseMove={handleCardMouseMove}
              className="group/card relative overflow-hidden rounded-2xl border border-fg/10 bg-panel/80 backdrop-blur-md transition-colors duration-300 hover:border-fg/20"
            >
              {/* Barra superior de progresso do preenchimento */}
              <div className="h-[2px] w-full bg-fg/[0.06]">
                <motion.div
                  className="h-full bg-accent shadow-[0_0_12px_rgb(var(--accent-rgb)/0.6)]"
                  initial={false}
                  animate={{ width: `${completionPercent}%` }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 260, damping: 28 }
                  }
                />
              </div>

              {/* Spotlight óptico seguindo o cursor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
                style={{
                  background:
                    "radial-gradient(360px circle at var(--cx, 50%) var(--cy, 50%), rgb(var(--accent-rgb) / 0.08), transparent 70%)",
                }}
              />

              <div className="relative z-10 p-6 md:p-8">
                <AnimatePresence mode="wait">
                  {status === "success" ? (
                    <motion.div
                      key="success"
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="flex min-h-[440px] flex-col items-center justify-center text-center"
                      role="status"
                      aria-live="polite"
                    >
                      <motion.div
                        initial={reduceMotion ? false : { scale: 0.6, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.06 }}
                        className="relative grid h-16 w-16 place-items-center rounded-full border border-success/35 bg-success/10 text-success shadow-[0_0_30px_rgb(var(--success-rgb)/0.2)]"
                      >
                        <FiCheck size={26} />
                      </motion.div>

                      <span className="mt-5 rounded-full border border-fg/10 bg-fg/[0.03] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                        Assunto · {lastSentTopic}
                      </span>

                      <h3 className="mt-4 text-2xl font-semibold tracking-tight text-fg">
                        Mensagem enviada com sucesso.
                      </h3>
                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                        Recebi sua mensagem e retornarei o contato no seu e-mail em breve.
                      </p>

                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="btn-outline mt-8"
                      >
                        Enviar nova mensagem
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      ref={formRef}
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      className="flex flex-col gap-5"
                      noValidate
                    >
                      {/* Seletor rápido de assunto */}
                      <div>
                        <div className="field-label">
                          <span>Assunto</span>
                          <span className="font-sans text-[11px] normal-case tracking-normal text-muted/70">
                            {activeTopicHint}
                          </span>
                        </div>

                        <div
                          role="radiogroup"
                          aria-label="Assunto da mensagem"
                          className="flex flex-wrap gap-1.5"
                        >
                          {TOPICS.map((topic) => {
                            const isSelected = selectedTopic === topic.id;

                            return (
                              <button
                                key={topic.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                disabled={isSubmitting}
                                onClick={() => setSelectedTopic(topic.id)}
                                className={`relative rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                                  isSelected
                                    ? "border-transparent text-page"
                                    : "border-fg/15 bg-fg/[0.02] text-muted hover:border-fg/30 hover:text-fg"
                                }`}
                              >
                                {isSelected && (
                                  <motion.span
                                    layoutId="contact-topic-pill"
                                    transition={
                                      reduceMotion
                                        ? { duration: 0 }
                                        : { type: "spring", stiffness: 420, damping: 32 }
                                    }
                                    className="absolute inset-0 rounded-full bg-fg"
                                  />
                                )}
                                <span className="relative z-10">{topic.id}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="name" className="field-label">
                            <span>Nome</span>
                            {isNameValid && (
                              <FiCheck size={11} className="text-success" aria-hidden="true" />
                            )}
                          </label>
                          <input
                            id="name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={formData.name}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            placeholder="Seu nome"
                            className="field"
                          />
                        </div>

                        <div>
                          <label htmlFor="email" className="field-label">
                            <span>E-mail</span>
                            {isEmailValid && (
                              <FiCheck size={11} className="text-success" aria-hidden="true" />
                            )}
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            placeholder="voce@email.com"
                            className="field"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="field-label">
                          <label htmlFor="message">Mensagem</label>
                          <span
                            className={`text-[9px] transition-colors ${
                              formData.message.length > 900 ? "text-amber-400" : "text-muted/55"
                            }`}
                          >
                            {formData.message.length}/1000
                          </span>
                        </div>
                        <textarea
                          id="message"
                          name="message"
                          rows={6}
                          maxLength={1000}
                          value={formData.message}
                          onChange={handleChange}
                          onKeyDown={handleTextareaKeyDown}
                          disabled={isSubmitting}
                          placeholder={`Conte um pouco sobre seu ${selectedTopic.toLowerCase()}...`}
                          className="field resize-none leading-relaxed"
                        />
                      </div>

                      {/* Campo honeypot anti-spam */}
                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="website">Website</label>
                        <input
                          id="website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={formData.website}
                          onChange={handleChange}
                        />
                      </div>

                      <AnimatePresence>
                        {errorMessage && (
                          <motion.p
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            role="alert"
                            className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 text-xs text-red-400"
                          >
                            {errorMessage}
                          </motion.p>
                        )}
                      </AnimatePresence>

                      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                        <span className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/55 sm:inline-flex">
                          <kbd className="rounded border border-fg/15 bg-fg/[0.04] px-1.5 py-0.5 font-mono text-[8px] text-fg/70">
                            Ctrl
                          </kbd>
                          <span>+</span>
                          <kbd className="inline-flex items-center gap-0.5 rounded border border-fg/15 bg-fg/[0.04] px-1.5 py-0.5 font-mono text-[8px] text-fg/70">
                            Enter <FiCornerDownLeft size={8} />
                          </kbd>
                          <span>para enviar</span>
                        </span>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="btn-solid group w-full sm:w-auto"
                        >
                          {isSubmitting ? (
                            <>
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-page/30 border-t-page" />
                              Enviando
                            </>
                          ) : (
                            <>
                              Enviar mensagem
                              <FiSend
                                size={13}
                                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              />
                            </>
                          )}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ModernContact;