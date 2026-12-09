import React from "react";
import dynamic from "next/dynamic";

import ModernHero from "./components/section/hero/ModernHero";
import About from "./components/section/about/About";
import Navbar from "./components/layout/Navbar";
import ScrollProgress from "./components/ui/ScrollProgress";
import { PortfolioTracker } from "./components/analytics/PortfolioTracker";

const SectionFallback = ({ id }: { id: string }) => (
  <section id={id} aria-hidden="true" className="container-page py-24">
    <div className="skeleton h-3 w-16" />
    <div className="skeleton mt-6 h-10 w-2/3 max-w-md" />
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="skeleton h-40 rounded-2xl" />
      ))}
    </div>
  </section>
);

const ModernTechs = dynamic(() => import("./components/section/techs/ModernTechs"), {
  loading: () => <SectionFallback id="techs" />,
});

const ModernProjects = dynamic(() => import("./components/section/projects/ModernProjects"), {
  loading: () => <SectionFallback id="projects" />,
});

const ModernContact = dynamic(() => import("./components/section/contact/ModernContact"), {
  loading: () => <SectionFallback id="contact" />,
});

const ModernFooter = dynamic(() => import("./components/section/footer/ModernFooter"));

export default function Home() {
  return (
    <div className="relative overflow-x-clip">
      <ScrollProgress />
      <Navbar />
      <PortfolioTracker />

      <div className="relative z-10">
        <ModernHero />
        <About />
        <ModernTechs />
        <ModernProjects />
        <ModernContact />
        <ModernFooter />
      </div>
    </div>
  );
}
