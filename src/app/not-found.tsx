"use client";

import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-page text-fg">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-lines mask-fade absolute inset-0 opacity-60" />
      </div>

      <div className="container-page relative z-10">
        <p className="kicker">Erro 404</p>

        <h1 className="display mt-6 text-[clamp(5rem,22vw,13rem)] leading-[0.8] text-fg">
          404
        </h1>

        <div className="mt-8 flex flex-col gap-6 border-t border-fg/10 pt-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-xl font-medium tracking-tight text-fg md:text-2xl">
              Página não encontrada.
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              O endereço que você tentou acessar não existe ou foi movido.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/" className="btn-solid group">
              <FiArrowLeft className="transition-transform group-hover:-translate-x-0.5" />
              Voltar ao início
            </Link>
            <a href="/#contact" className="btn-outline">
              Falar comigo
              <FiArrowUpRight size={13} />
            </a>
          </div>
        </div>

        <p className="mt-14 font-mono text-[9px] uppercase tracking-[0.24em] text-muted/40">
          drypzz.dev
        </p>
      </div>
    </div>
  );
}
