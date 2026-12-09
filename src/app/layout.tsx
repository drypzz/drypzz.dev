import React from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
// @ts-ignore: side-effect CSS import declaration missing
import "./globals.css";

import ClientLayout from "./components/layout/ClientLayout";
import BootLoader from "./components/layout/BootLoader";
import GridSnake from "./components/layout/GridSnake";
import { ThemeProvider } from "./components/providers/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://drypzz.me";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Gustavo Palmeira — Desenvolvedor Full-Stack",
    template: "%s — Drypzz",
  },
  applicationName: "Drypzz Portfolio",
  description:
    "Portfólio de Gustavo Palmeira , desenvolvedor full-stack e especialista Bitrix24. Projetos com foco em performance, acessibilidade e interfaces que encantam.",
  creator: "Drypzz",
  authors: [{ name: "Gustavo Palmeira", url: siteUrl }],
  generator: "Next.js",
  keywords: [
    "Drypzz",
    "Gustavo Palmeira",
    "portfolio",
    "full-stack",
    "react",
    "nextjs",
    "typescript",
    "bitrix24",
    "developer",
    "frontend",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "Gustavo Palmeira — Desenvolvedor Full-Stack",
    description: "Desenvolvedor Full-Stack & Especialista Bitrix24.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Gustavo Palmeira" }],
  },
  openGraph: {
    title: "Gustavo Palmeira — Desenvolvedor Full-Stack",
    description:
      "Desenvolvedor Full-Stack & Especialista Bitrix24. Construindo software rápido, acessível e bonito.",
    siteName: "Drypzz Portfolio",
    type: "website",
    url: siteUrl,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Gustavo Palmeira" }],
    countryName: "Brazil",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09090a",
  colorScheme: "dark light",
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Gustavo Palmeira",
  alternateName: "Drypzz",
  url: siteUrl,
  image: `${siteUrl}/me.jpg`,
  jobTitle: "Analista de Suporte Bitrix24",
  description:
    "Analista de Suporte Bitrix24, focado em performance, acessibilidade e experiências digitais.",
  sameAs: ["https://github.com/drypzz", "https://www.linkedin.com/in/gustavoaap/"],
  knowsAbout: ["Next.js", "React", "TypeScript", "Node.js", "Firebase", "Bitrix24"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="relative min-h-screen bg-page font-sans text-fg antialiased"
        suppressHydrationWarning
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var k='drypzz-theme',v=['default','dark','light','natal','ocean'],s=localStorage.getItem(k),n=new Date(),t=v.indexOf(s)>-1?s:(n.getMonth()===11&&n.getDate()<=26?'natal':'default');document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t==='light'?'light':'dark';}catch(e){}})();
// Last-resort release: even if the JS bundle fails, the boot overlay never
// traps the visitor behind a spinner.
setTimeout(function(){var el=document.getElementById('boot-loader');if(el){el.style.display='none';}document.documentElement.classList.remove('boot-lock');},8000);`}
        </Script>
        <noscript>
          <style>{`#boot-loader{display:none!important;}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />

        <GridSnake />

        <ThemeProvider>
          <BootLoader />
          <div className="relative z-10">
            <ClientLayout>{children}</ClientLayout>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}