import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://drypzz.dev";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: "Novo Projeto | DRYPZZ Admin",
    description: "Ferramenta de cadastro de portfólio. Adicione novos projetos, configure tecnologias, links de repositório e faça o upload de assets.",
    applicationName: "DRYPZZ CMS",
    robots: {
        index: false,
        follow: false,
    },
    keywords: ["cms", "create", "deploy", "novo projeto", "upload", "firebase storage", "gestão de conteúdo"],
    openGraph: {
        title: "Criar Novo Projeto",
        description: "Adicione um novo item ao portfólio público.",
        siteName: "DRYPZZ System",
        url: `${siteUrl}/dashboard/create`,
        images: [{
            url: "/og.jpeg",
            width: 1200,
            height: 630,
            alt: "Create New Project",
        }],
        locale: "pt_BR",
        type: "website",
    },
};

export default function CreateLayout({ children }: { children: React.ReactNode }) {
    return <div className="theme-dark-scope min-h-screen bg-page text-fg">{children}</div>;
}