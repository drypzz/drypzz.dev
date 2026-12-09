"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowUpRight,
  FiCheck,
  FiGithub,
  FiInstagram,
  FiLinkedin,
  FiSend,
} from "react-icons/fi";

import { sendContactEmail } from "@/app/actions/contact";
import { showNotify } from "@/app/utils/notify";

import SectionHeader from "../../ui/SectionHeader";

type FormStatus = "idle" | "submitting" | "success";

const SOCIALS = [
  { name: "GitHub", handle: "@drypzz", url: "https://github.com/drypzz", icon: <FiGithub size={15} /> },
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
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const isSubmitting = status === "submitting";

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (errorMessage) setErrorMessage("");
  };

  const validate = () => {
    if (formData.name.trim().length < 2) return "Informe seu nome.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return "Informe um e-mail válido.";
    if (formData.message.trim().length < 10) return "Escreva pelo menos 10 caracteres.";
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

    const result = await sendContactEmail({
      name: formData.name.trim(),
      email: formData.email.trim(),
      message: formData.message.trim(),
    });

    if (result.success) {
      setStatus("success");
      setFormData({ name: "", email: "", message: "", website: "" });
    } else {
      setStatus("idle");
      const message = result.error || "Falha ao enviar. Tente novamente.";
      setErrorMessage(message);
      showNotify("error", message);
    }
  };

  return (
    <section id="contact" className="section-pad relative">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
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

            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-fg/15 px-3 py-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg/80">
                Respondo em até 24h
              </span>
            </div>

            <div className="mt-10 border-t border-fg/10">
              {SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between border-b border-fg/10 py-4"
                >
                  <span className="flex items-center gap-3 text-sm text-fg">
                    <span className="text-muted transition-colors group-hover:text-fg">
                      {social.icon}
                    </span>
                    {social.name}
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {social.handle}
                    <FiArrowUpRight
                      size={12}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                    />
                  </span>
                </a>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="surface p-6 md:p-8">
              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[420px] flex-col items-center justify-center text-center"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="grid h-14 w-14 place-items-center rounded-full border border-success/30 text-success">
                      <FiCheck size={22} />
                    </span>
                    <h3 className="mt-6 text-xl font-medium tracking-tight text-fg">
                      Mensagem enviada.
                    </h3>
                    <p className="mt-2 text-sm text-muted">Respondo em breve.</p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="btn-outline mt-7"
                    >
                      Enviar outra
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5"
                    noValidate
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className="field-label">
                          Nome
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
                          E-mail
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
                        <span className="text-[9px] text-muted/50">
                          {formData.message.length}/1000
                        </span>
                      </div>
                      <textarea
                        id="message"
                        name="message"
                        rows={7}
                        maxLength={1000}
                        value={formData.message}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        placeholder="Como posso ajudar?"
                        className="field resize-none leading-relaxed"
                      />
                    </div>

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

                    {errorMessage && (
                      <p
                        role="alert"
                        className="rounded-xl border border-red-500/20 bg-red-500/[0.05] px-4 py-3 text-xs text-red-400"
                      >
                        {errorMessage}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-muted/50 sm:block">
                        Sem spam. Sem newsletters.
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
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ModernContact;
