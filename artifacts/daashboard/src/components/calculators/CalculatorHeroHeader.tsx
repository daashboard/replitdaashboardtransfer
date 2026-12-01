import { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export interface HeroKPI {
  label: string;
  value: string;
  sublabel?: string;
  tooltip?: string;
}

export interface HeroBadge {
  label: string;
  tone?: "neutral" | "info" | "ready" | "warn" | "danger";
}

interface CalculatorHeroHeaderProps {
  title: string;
  subtitle?: string;
  showTitleOverlay?: boolean;
  status?: string;
  statusTone?: "draft" | "ready" | "received" | "neutral" | "building" | "saved" | "warn";
  timestamp?: string;
  image: string;
  imageAlt?: string;
  kpis: HeroKPI[];
  rightSlot?: ReactNode;
  badges?: HeroBadge[];
  kpiLayout?: "horizontal" | "vertical";
}

const toneStyles: Record<NonNullable<CalculatorHeroHeaderProps["statusTone"]>, string> = {
  draft: "bg-blue-600 text-white",
  ready: "bg-emerald-600 text-white animate-pulse-once",
  received: "bg-emerald-600 text-white",
  neutral: "bg-slate-200 text-slate-700",
  building: "bg-amber-500 text-white",
  saved: "bg-slate-700 text-white",
  warn: "bg-orange-600 text-white",
};

const badgeToneStyles: Record<NonNullable<HeroBadge["tone"]>, string> = {
  neutral: "bg-white/15 text-white border-white/20",
  info: "bg-blue-500/30 text-white border-blue-300/40",
  ready: "bg-emerald-500/30 text-white border-emerald-300/40",
  warn: "bg-orange-500/30 text-white border-orange-300/40",
  danger: "bg-red-500/30 text-white border-red-300/40",
};

export const CalculatorHeroHeader = ({
  title,
  subtitle,
  showTitleOverlay = true,
  status,
  statusTone = "draft",
  timestamp,
  image,
  imageAlt = "",
  kpis,
  rightSlot,
  badges,
  kpiLayout = "horizontal",
}: CalculatorHeroHeaderProps) => {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
        {/* Hero */}
        <div className="relative h-44 sm:h-52 bg-slate-900 overflow-hidden">
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            width={1280}
            height={512}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Dark gradient overlay for legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/60 to-slate-900/40" />
          <div className="absolute top-3 left-4 right-4 flex flex-col gap-1.5 z-10">
            <div className="flex flex-wrap items-center gap-1.5">
              {status && (
                <span
                  className={`inline-flex items-center w-fit px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase transition-colors ${toneStyles[statusTone]}`}
                >
                  {status}
                </span>
              )}
              {badges?.map((b, i) => (
                <span
                  key={`${b.label}-${i}`}
                  className={`inline-flex items-center w-fit px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase border backdrop-blur-sm ${badgeToneStyles[b.tone ?? "neutral"]}`}
                >
                  {b.label}
                </span>
              ))}
            </div>
            {timestamp && (
              <span className="text-[10px] text-slate-300 font-medium">{timestamp}</span>
            )}
          </div>
          {rightSlot && (
            <div className="absolute top-3 right-4 z-10">{rightSlot}</div>
          )}
          {showTitleOverlay && (
            <div className="absolute bottom-14 left-4 right-4 z-10">
              <h2
                className="text-white text-lg sm:text-2xl font-bold tracking-tight leading-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {title}
              </h2>
              {subtitle && (
                <p className="text-white/80 text-xs sm:text-sm mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
          )}
        </div>


        {/* Floating KPI Card */}
        <div className="px-2 sm:px-4 -mt-8 relative z-10">
          <div
            className={`bg-white rounded-xl border border-slate-200 shadow-md p-2 sm:p-4 grid gap-1 sm:gap-2 ${kpiLayout === "vertical" ? "grid-cols-1 text-left" : "text-center"}`}
            style={kpiLayout === "horizontal" ? { gridTemplateColumns: `repeat(${kpis.length}, minmax(0, 1fr))` } : undefined}
          >
            {kpis.map((kpi, i) => {
              const tile = (
                <div
                  className={`flex flex-col min-w-0 overflow-hidden ${
                    kpiLayout === "vertical"
                      ? i > 0
                        ? "border-t border-slate-100 px-0.5 sm:px-1 pt-1.5"
                        : "px-0.5 sm:px-1"
                      : i > 0 && i < kpis.length - 1
                        ? "border-x border-slate-100 px-0.5 sm:px-1"
                        : i > 0
                          ? "border-l border-slate-100 px-0.5 sm:px-1"
                          : "px-0.5 sm:px-1"
                  }`}
                >
                  <span className="text-[8px] sm:text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-0.5 truncate">
                    {kpi.label}
                  </span>
                  <span
                    className="text-emerald-600 text-xs sm:text-base font-bold leading-none truncate"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {kpi.value}
                  </span>
                  {kpi.sublabel && (
                    <span className="text-[8px] sm:text-[9px] text-slate-500 font-medium mt-0.5 truncate">
                      {kpi.sublabel}
                    </span>
                  )}
                </div>
              );
              return kpi.tooltip ? (
                <Tooltip key={kpi.label}>
                  <TooltipTrigger asChild>
                    <button type="button" className="cursor-help text-left min-w-0 overflow-hidden">
                      {tile}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[220px] text-xs">
                    {kpi.tooltip}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <div key={kpi.label} className="min-w-0 overflow-hidden">{tile}</div>
              );
            })}
          </div>
        </div>

        <div className="h-4" />
      </div>
    </TooltipProvider>
  );
};
