"use client";

import React from "react";

import AdminShell from "./AdminShell";

const Bone = ({ className = "" }: { className?: string }) => (
  <span className={`skeleton block ${className}`} />
);

interface AdminFormSkeletonProps {
  title: string;
  description: string;
  eyebrow?: string;
}

/**
 * Instant visual feedback while Firebase resolves the session or the project
 * data. It mirrors the real create/edit layout so the shell never collapses.
 */
const AdminFormSkeleton = ({ title, description, eyebrow = "CMS" }: AdminFormSkeletonProps) => {
  return (
    <AdminShell title={title} description={description} eyebrow={eyebrow}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <section className="admin-card p-5 md:p-6">
            <Bone className="h-2.5 w-20" />
            <Bone className="mt-4 h-56 w-full rounded-2xl" />
          </section>

          <section className="admin-card p-5 md:p-6">
            <Bone className="h-2.5 w-16" />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Bone className="h-2 w-24" />
                <Bone className="h-11 w-full" />
              </div>
              <div className="space-y-2">
                <Bone className="h-2 w-32" />
                <Bone className="h-11 w-full" />
              </div>
            </div>
          </section>

          <section className="admin-card p-5 md:p-6">
            <Bone className="h-2.5 w-24" />
            <div className="mt-5 flex flex-wrap gap-2">
              {Array.from({ length: 12 }).map((_, index) => (
                <Bone
                  key={index}
                  className={`h-8 rounded-full ${
                    index % 4 === 0 ? "w-28" : index % 3 === 0 ? "w-24" : "w-20"
                  }`}
                />
              ))}
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <section className="admin-card p-5">
            <Bone className="h-2.5 w-16" />
            <div className="mt-4 flex items-center gap-3">
              <Bone className="h-11 w-11 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <Bone className="h-2.5 w-24" />
                <Bone className="h-2 w-32" />
              </div>
            </div>
            <Bone className="mt-5 h-20 w-full rounded-xl" />
            <Bone className="mt-4 h-11 w-full" />
          </section>
        </aside>
      </div>
    </AdminShell>
  );
};

export default AdminFormSkeleton;
