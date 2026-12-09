import React from "react";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  hint?: string;
  accent?: "violet" | "cyan" | "green" | "amber";
  compact?: boolean;
}

const ACCENTS = {
  violet: "text-accent",
  cyan: "text-fg/70",
  green: "text-success",
  amber: "text-amber-400",
};

export const StatCard = ({
  label,
  value,
  icon: Icon,
  hint,
  accent = "violet",
  compact = false,
}: StatCardProps) => {
  return (
    <div className="admin-card group p-5 transition-colors duration-300 hover:border-fg/20">
      <div className="flex items-start justify-between gap-3">
        <p className="admin-label">{label}</p>
        <Icon size={14} className={`${ACCENTS[accent]} opacity-80`} />
      </div>

      <p
        className={`mt-6 font-semibold tracking-[-0.035em] text-fg ${
          compact ? "truncate text-2xl" : "text-[2rem] leading-none"
        }`}
        title={typeof value === "string" ? value : undefined}
      >
        {value}
      </p>

      {hint && (
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted/50">
          {hint}
        </p>
      )}
    </div>
  );
};

interface EmptyStateProps {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState = ({ icon: Icon, title, description, action }: EmptyStateProps) => (
  <div className="admin-card flex flex-col items-center justify-center px-6 py-16 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-full border border-fg/10 text-muted">
      <Icon size={19} />
    </span>
    <h2 className="mt-5 text-base font-medium text-fg">{title}</h2>
    <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

interface SectionHeadingProps {
  step?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const SectionHeading = ({ step, title, description, action }: SectionHeadingProps) => (
  <div className="mb-5 flex items-start justify-between gap-4">
    <div className="flex items-start gap-3">
      {step && (
        <span className="mt-0.5 font-mono text-[10px] font-medium tracking-[0.16em] text-fg/35">
          {step}
        </span>
      )}
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
        {description && <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>}
      </div>
    </div>
    {action}
  </div>
);

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}

export const Field = ({ label, htmlFor, hint, children }: FieldProps) => (
  <div>
    <div className="mb-2 flex items-center justify-between gap-3">
      <label htmlFor={htmlFor} className="admin-label">
        {label}
      </label>
      {hint && (
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/45">
          {hint}
        </span>
      )}
    </div>
    {children}
  </div>
);
