"use client";

import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";

// One stat tile for every admin page, so they all look and size the same: fixed
// minimum height, label and caption stay on one line (full text on hover), the
// figure never wraps or runs under the icon, and tiles in a row stretch to the
// tallest one. Put them in <StatGrid>.

type Tone = "green" | "blue" | "purple" | "orange" | "red" | "pink" | "teal" | "gray";

// iOS system colours: [icon tile background, icon colour]
const TONES: Record<Tone, [string, string]> = {
  green: ["rgba(52,199,89,0.14)", "#248A3D"],
  blue: ["rgba(0,122,255,0.12)", "#0A6CDC"],
  purple: ["rgba(175,82,222,0.13)", "#8944AB"],
  orange: ["rgba(255,149,0,0.14)", "#C93400"],
  red: ["rgba(255,59,48,0.12)", "#D70015"],
  pink: ["rgba(255,45,85,0.12)", "#D30F45"],
  teal: ["rgba(48,176,199,0.14)", "#0E7F91"],
  gray: ["rgba(142,142,147,0.16)", "#636366"],
};

export type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Caption under the figure, e.g. "3054 completed". */
  sub?: string;
  tone?: Tone;
  /** A change vs. before: shown with an up/down arrow, green when `positive`, otherwise red. */
  change?: string;
  positive?: boolean;
  onClick?: () => void;
};

export function StatCard({ label, value, icon: Icon, sub, tone = "blue", change, positive, onClick }: StatCardProps) {
  const [bg, fg] = TONES[tone];
  const caption = change ?? sub ?? "";
  const clickable = !!onClick;
  return (
    <Card
      className={`h-full min-w-0 ${clickable ? "cursor-pointer transition-shadow hover:shadow-md active:scale-[0.99]" : ""}`}
      onClick={onClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={clickable ? (e) => (e.key === "Enter" || e.key === " ") && onClick?.() : undefined}
    >
      <div className="flex h-full min-h-[118px] flex-col justify-between gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="truncate text-[13px] font-medium leading-5 text-muted-foreground" title={label}>
            {label}
          </p>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]" style={{ background: bg, color: fg }}>
            <Icon className="h-[17px] w-[17px]" strokeWidth={2.2} />
          </span>
        </div>
        <div className="min-w-0">
          <p className="whitespace-nowrap text-[26px] font-bold leading-none tracking-tight tabular-nums text-foreground">{value}</p>
          {caption && (
            <p
              className={`mt-2 flex items-center gap-1 truncate text-xs ${change ? (positive ? "text-[#248A3D]" : "text-[#D70015]") : "text-muted-foreground"}`}
              title={caption}
            >
              {change && (positive ? <TrendingUp className="h-3 w-3 shrink-0" /> : <TrendingDown className="h-3 w-3 shrink-0" />)}
              <span className="truncate">{caption}</span>
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

/** A row of stat tiles that always lines up: equal heights, 2 columns on phones, `cols` (default 3) on laptops. */
export function StatGrid({ children, cols = 3 }: { children: React.ReactNode; cols?: 3 | 4 | 6 }) {
  const wide = cols === 6 ? "2xl:grid-cols-6" : cols === 4 ? "lg:grid-cols-4" : "";
  return <div className={`grid auto-rows-fr grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 ${wide}`}>{children}</div>;
}
