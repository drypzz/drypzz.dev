import type { Project } from "./props";

/**
 * Fallback content used when Firebase credentials are not configured.
 * This keeps the portfolio fully browsable during local development and design reviews.
 */
export const DEMO_PROJECTS: Project[] = [
  {
    id: "demo-portfolio",
    title: "Drypzz Portfolio v4",
    description:
      "Portfólio moderno com Next.js, animações fluidas, tema escuro e dashboard para gerenciar projetos em tempo real.",
    link: "https://github.com/drypzz",
    imageUrl: "/projects/portfolio.svg",
    techs: ["Next.js", "TypeScript", "Tailwind", "Firebase"],
    createdAt: "2026-11-18T12:00:00.000Z",
    views: 128,
  },
  {
    id: "demo-bitrix",
    title: "Bitrix24 Automation Hub",
    description:
      "Conjunto de automações e integrações para atendimento, CRM e fluxos internos no Bitrix24.",
    link: "https://github.com/drypzz",
    imageUrl: "/projects/automation.svg",
    techs: ["Bitrix24", "Node.js", "REST API", "Firebase"],
    createdAt: "2026-09-02T12:00:00.000Z",
    views: 94,
  },
  {
    id: "demo-support",
    title: "Support Toolkit",
    description:
      "Ferramenta interna para triagem, priorização e acompanhamento de tickets de suporte com métricas em tempo real.",
    link: "https://github.com/drypzz",
    imageUrl: "/projects/support.svg",
    techs: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    createdAt: "2026-06-21T12:00:00.000Z",
    views: 76,
  },
  {
    id: "demo-fintrack",
    title: "FinTrack Dashboard",
    description:
      "Dashboard financeiro com visualização de receitas, despesas e projeções em gráficos interativos.",
    link: "https://github.com/drypzz",
    imageUrl: "/projects/fintrack.svg",
    techs: ["Next.js", "Recharts", "Tailwind", "Supabase"],
    createdAt: "2026-04-10T12:00:00.000Z",
    views: 61,
  },
  {
    id: "demo-api",
    title: "DevFolio API",
    description:
      "API REST para gerenciamento de conteúdo com autenticação, cache e documentação automatizada.",
    link: "https://github.com/drypzz",
    imageUrl: "/projects/api.svg",
    techs: ["Node.js", "TypeScript", "PostgreSQL", "Docker"],
    createdAt: "2026-02-04T12:00:00.000Z",
    views: 48,
  },
  {
    id: "demo-ui",
    title: "Nebula UI Kit",
    description:
      "Biblioteca de componentes acessíveis com tema escuro, tokens de design e documentação interativa.",
    link: "https://github.com/drypzz",
    imageUrl: "/projects/uikit.svg",
    techs: ["React", "TypeScript", "Tailwind", "Storybook"],
    createdAt: "2025-12-12T12:00:00.000Z",
    views: 37,
  },
];
