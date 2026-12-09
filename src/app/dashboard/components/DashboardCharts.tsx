"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { FiActivity, FiTrendingUp } from "react-icons/fi";

const COLORS = ["#cdf470", "#a1a1aa", "#e4e4e7", "#71717a", "#fafafa"];

interface ChartsProps {
  data: {
    techDistribution: { name: string; value: number }[];
    timelineData: { name: string; projetos: number }[];
  };
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-fg/10 bg-panel/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl">
        <p className="mb-1 text-xs font-medium text-fg">{label}</p>
        <p className="font-mono text-[11px] text-muted">
          <span style={{ color: payload[0].color }} className="mr-1.5">
            ●
          </span>
          {payload[0].value} {payload[0].dataKey === "projetos" ? "projetos" : "usos"}
        </p>
      </div>
    );
  }
  return null;
};

const ChartHeader = ({
  icon: Icon,
  title,
  description,
  tone,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
  tone: "violet" | "cyan";
}) => (
  <div className="flex items-center gap-3">
    <span
      className={`grid h-9 w-9 place-items-center rounded-xl border ${
        tone === "violet"
          ? "border-accent/20 bg-accent/10 text-accent"
          : "border-fg/15 bg-fg/[0.05] text-muted"
      }`}
    >
      <Icon size={15} />
    </span>
    <div>
      <h3 className="text-sm font-semibold tracking-tight text-fg">{title}</h3>
      <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
        {description}
      </p>
    </div>
  </div>
);

const DashboardCharts: React.FC<ChartsProps> = ({ data }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!isMounted) {
    return (
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="admin-card h-[360px] animate-pulse" />
        <div className="admin-card h-[360px] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="admin-card p-5">
        <ChartHeader
          icon={FiActivity}
          title="Tecnologias"
          description="Stacks mais utilizadas"
          tone="violet"
        />

        <div className="mt-6 h-[260px] w-full min-w-0">
          {/* width="99%" avoids Recharts' -1 width ResizeObserver bug */}
          <ResponsiveContainer width="99%" height="100%">
            <BarChart
              data={data.techDistribution}
              margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => val.toUpperCase().slice(0, 4)}
                dy={8}
                fontFamily="monospace"
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={34}>
                {data.techDistribution.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    className="transition-opacity hover:opacity-80"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="admin-card p-5">
        <ChartHeader
          icon={FiTrendingUp}
          title="Evolução"
          description="Crescimento do portfólio"
          tone="cyan"
        />

        <div className="mt-6 h-[260px] w-full min-w-0">
          <ResponsiveContainer width="99%" height="100%">
            <AreaChart
              data={data.timelineData}
              margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorProjetos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dy={8}
                fontFamily="monospace"
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="projetos"
                stroke="#22d3ee"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorProjetos)"
                activeDot={{ r: 5, strokeWidth: 0, fill: "#ffffff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

export default DashboardCharts;
