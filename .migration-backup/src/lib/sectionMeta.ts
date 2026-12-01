import {
  LayoutDashboard,
  Calculator,
  BookOpen,
  Video,
  Library,
  FileText,
  HelpCircle,
  Rocket,
  FileSearch,
  Car,
  Wallet,
  PiggyBank,
  TrendingUp,
  Sparkles,
  Shield,
  Scale,
  type LucideIcon,
} from "lucide-react";

/**
 * Canonical icon + label + route for every top-level section and tool in the app.
 * Use these everywhere (sidebar, hub headers, cards, quick-start, etc.) so the
 * same concept always renders with the same icon.
 *
 * All icons render with the same color treatment to match the Arctic Reflection
 * monochromatic palette: `text-primary` on a `bg-primary/10` tile.
 */
export type SectionKey =
  | "quickStart"
  | "daashboard"
  | "disclaimerAnalyst"
  | "aprVsRebate"
  | "tools"
  | "knowledge"
  | "foundations"
  | "glossary"
  | "blog"
  | "help"
  | "admin"
  // Tools (sub-sections)
  | "affordability"
  | "interestRate"
  | "otd"
  | "brandQuiz"
  // Dashboard primitives
  | "vehicle"
  | "budget";

export interface SectionMeta {
  icon: LucideIcon;
  label: string;
  href?: string;
}

export const SECTION_META: Record<SectionKey, SectionMeta> = {
  quickStart:        { icon: Rocket,          label: "Quick Start",          href: "/quick-start" },
  daashboard:        { icon: LayoutDashboard, label: "daashboard",        href: "/daashboard" },
  disclaimerAnalyst: { icon: FileSearch,      label: "Disclaimer Analyst",   href: "/daashboard/disclaimer-analyst" },
  aprVsRebate:       { icon: Scale,           label: "APR vs. Rebate Evaluator", href: "/daashboard/apr-vs-rebate" },
  tools:             { icon: Calculator,      label: "Tools",                href: "/tools" },
  knowledge:         { icon: BookOpen,        label: "Knowledge",            href: "/knowledge" },
  foundations:       { icon: Video,           label: "Foundations",          href: "/foundations" },
  glossary:          { icon: Library,         label: "Glossary",             href: "/glossary" },
  blog:              { icon: FileText,        label: "Blog",                 href: "/blog" },
  help:              { icon: HelpCircle,      label: "Help",                 href: "/help" },
  admin:             { icon: Shield,          label: "Admin",                href: "/admin" },

  affordability:     { icon: PiggyBank,       label: "Affordability Calculator", href: "/tools/affordability" },
  interestRate:      { icon: TrendingUp,      label: "Interest Rate Comparison", href: "/tools/interest-rate" },
  otd:               { icon: Calculator,      label: "Out-the-Door Price Calculator", href: "/calculators/out-the-door-price" },
  brandQuiz:         { icon: Sparkles,        label: "Brand Personality Quiz", href: "/quiz" },

  vehicle:           { icon: Car,             label: "Vehicle" },
  budget:            { icon: Wallet,          label: "Budget" },
};

/**
 * Unified Tailwind classes for the colored icon tile shown next to a section
 * title (hub headers, large cards, etc.). Mono-primary across all sections so
 * the visual language stays consistent.
 */
export const sectionTileClass = "bg-primary/10 text-primary";

/** Smaller pill chip used in hub page headers ("Knowledge Base", "Financial Tools"). */
export const sectionChipClass =
  "inline-flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-sm";
