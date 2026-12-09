import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://drypzz.dev";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: "Acesso Administrativo | DRYPZZ",
    description: "Portal de autenticação segura para gerenciamento do portfólio e sistema DRYPZZ.",
    applicationName: "DRYPZZ Admin",
    creator: "Gustavo ",
    authors: [{ name: "Gustavo", url: "https://github.com/drypzz" }],
    generator: "Next.js 14",
    robots: {
        index: false,
        follow: false,
        nocache: true,
        googleBot: {
            index: false,
            follow: false,
        },
    },
    keywords: ["login", "admin", "autenticação", "segurança", "acesso restrito", "DRYPZZ"],
    openGraph: {
        title: "Acesso Administrativo | DRYPZZ",
        description: "Faça login para gerenciar projetos e visualizar métricas.",
        siteName: "DRYPZZ System",
        type: "website",
        url: `${siteUrl}/login`,
        images: [{
            url: "/og.jpeg",
            width: 1200,
            height: 630,
            alt: "Tela de Login DRYPZZ",
        }],
        locale: "pt_BR",
    },
    twitter: {
        card: "summary",
        title: "Admin Login",
        description: "Área restrita.",
        images: ["/og.jpeg"],
    },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
    return <div className="theme-dark-scope min-h-screen bg-page text-fg">{children}</div>;
}