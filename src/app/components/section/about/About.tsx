"use client";

import React from "react";
import { FiArrowRight, FiBriefcase, FiMapPin, FiZap } from "react-icons/fi";

import Reveal from "../../ui/Reveal";
import SectionHeader from "../../ui/SectionHeader";

const About = () => {
  return (
    <section id="about" className="section-pad relative">
      <div className="container-page">
        <SectionHeader
          index="01"
          label="Sobre"
          title={
            <>
              Experiencia.
              <br />
              <span className="text-muted">Profissional</span>
            </>
          }
          meta={
            <a href="#projects" className="link-underline text-sm text-fg">
              Ver trabalhos
              <FiArrowRight size={13} />
            </a>
          }
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7" delay={0.05}>
            <p className="max-w-xl text-balance text-xl leading-[1.45] tracking-[-0.015em] text-fg md:text-2xl">
              Atuo no suporte N1 e N2 do{" "}<span className="text-muted">Bitrix24</span>, configurando e parametrizando módulos como CRM, funis de vendas e campos personalizados (nativamente e via API), além de treinar e orientar usuários para extrair o máximo da plataforma.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              {["Full-stack", "Bitrix24", "Automação", "Suporte"].map((item) => (
                <span key={item} className="chip">
                  {item}
                </span>
              ))}
            </div>
          </Reveal>

          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="surface divide-y divide-fg/10">
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="admin-label">Atualmente - 2025</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-success">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      ativo
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-fg/10 bg-fg/[0.03] text-fg">
                      <FiBriefcase size={15} />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-fg">Analista de Suporte Bitrix24</p>
                      <p className="mt-0.5 text-xs text-muted">Zopu · full-time</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x divide-fg/10">
                  <div className="p-5">
                    <FiZap size={15} className="text-accent" />
                    <p className="mt-3 text-sm font-medium text-fg">Bitrix24</p>
                  </div>
                  <div className="p-5">
                    <FiMapPin size={15} className="text-accent" />
                    <p className="mt-3 text-sm font-medium text-fg">Brasil - Joinville/SC</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      Hibrido · UTC-3.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-5">
                  <span className="admin-label">Disponibilidade</span>
                  <span className="text-xs text-fg">Freelance & full-time</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
