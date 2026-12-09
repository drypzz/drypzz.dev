"use client";

import React from "react";
import dynamic from "next/dynamic";

import CosmicLights from "./effects/CosmicLights";
import NavigationProgress from "./NavigationProgress";
import Spotlight from "../ui/Spotlight";
import { useTheme } from "@/app/components/providers/ThemeProvider";

const CosmicSnowfall = dynamic(() => import("./effects/CosmicSnowfall"), { ssr: false });

const ClientLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isChristmas } = useTheme();

  return (
    <div className="relative min-h-screen min-h-[100svh]">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-fg focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page"
      >
        Pular para o conteúdo
      </a>

      <NavigationProgress />

      {isChristmas && <CosmicSnowfall />}
      <CosmicLights />
      <Spotlight />

      <div
        className="pointer-events-none fixed inset-0 z-0 bg-noise"
        style={{ opacity: "var(--noise-opacity)" }}
        aria-hidden="true"
      />

      <main id="content" tabIndex={-1} className="relative z-10 min-h-screen outline-none">
        {children}
      </main>
    </div>
  );
};

export default ClientLayout;
