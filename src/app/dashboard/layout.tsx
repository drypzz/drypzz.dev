import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://drypzz.dev";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: "Dashboard & Analytics | DRYPZZ",
    description: "Painel de controle central. Visualize métricas de acesso, gerencie permissões de usuários e monitore o status dos projetos.",
    applicationName: "DRYPZZ Dashboard",
    robots: {
        index: false,
        follow: false,
    },
    keywords: ["dashboard", "kpis", "analytics", "gerenciamento", "firebase", "react", "admin panel"],
    openGraph: {
        title: "Dashboard - Visão Geral",
        description: "Painel de controle para administração do portfólio.",
        siteName: "DRYPZZ System",
        url: `${siteUrl}/dashboard`,
        images: [{
            url: "/og.jpeg",
            width: 1200,
            height: 630,
            alt: "Dashboard Overview",
        }],
        locale: "pt_BR",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "DRYPZZ Dashboard",
        description: "Gerenciamento de projetos e usuários.",
        images: ["/og.jpeg"],
    },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return <div className="theme-dark-scope min-h-screen bg-page text-fg">{children}</div>;
}