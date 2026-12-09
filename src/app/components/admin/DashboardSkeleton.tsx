"use client";

import React from "react";

import AdminShell from "./AdminShell";

/**
 * Shared by the route-level `loading.tsx` and the client-side Firebase
 * subscription, so both show exactly the same layout while data arrives.
 */
const DashboardSkeleton = () => {
  return (
    <AdminShell
      title="Visão geral"
      description="Métricas do portfólio, projetos e acessos em um só lugar."
      eyebrow="Painel"
    >
      <div className="space-y-6" aria-busy="true" aria-label="Carregando painel" role="status">
        <span className="sr-only">Carregando projetos e métricas</span>

        <div className="admin-card p-5">
          <div className="flex items-center gap-4">
            <div className="skeleton h-14 w-14 rounded-full" />
            <div className="space-y-2">
              <div className="skeleton h-3.5 w-40" />
              <div className="skeleton h-2.5 w-28" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="admin-card h-32 p-5">
              <div className="skeleton h-2 w-20" />
              <div className="skeleton mt-6 h-8 w-24" />
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="admin-card h-[340px]" />
          <div className="admin-card h-[340px]" />
        </div>
      </div>
    </AdminShell>
  );
};

export default DashboardSkeleton;
