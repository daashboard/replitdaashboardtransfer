import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Check, Circle, ChevronDown, ChevronUp, Gauge, Info, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIgnitionIndex } from "@/hooks/useIgnitionIndex";
import { clearIgnitionProgress } from "@/lib/ignitionIndexTracking";

function readinessLabel(percent: number) {
  if (percent >= 100) return "Dealer-ready";
  if (percent >= 75) return "Almost there";
  if (percent >= 50) return "Getting warmed up";
  if (percent >= 25) return "Just started";
  return "Not ready yet";
}

export function IgnitionIndex() {
  const { steps, percent } = useIgnitionIndex();
  const [expanded, setExpanded] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    await clearIgnitionProgress();
    setResetting(false);
    setResetOpen(false);
  };

  return (
    <Card className="bg-card border-0 text-card-foreground shadow-lg rounded-2xl overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 bg-accent text-foreground px-6 py-1.5">
        <div>
          <CardTitle className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Gauge className="h-5 w-5 text-primary/70" />
            Ignition Index
          </CardTitle>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <AlertDialog
            open={resetOpen}
            onOpenChange={(open) => {
              if (!resetting) setResetOpen(open);
            }}
          >
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground hover:bg-white/60"
                title="Reset Ignition Index progress"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Reset
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="mx-4 max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle>Reset Ignition Index progress?</AlertDialogTitle>
                <AlertDialogDescription>
                  This clears your read topics and calculator usage from your
                  profile. Your vehicles, budgets, and other saved data will
                  stay intact.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={resetting}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleReset}
                  disabled={resetting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {resetting ? "Resetting…" : "Reset progress"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent className="bg-muted p-4 space-y-4">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{percent}%</span>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground cursor-help">
                    {readinessLabel(percent)}
                    <Info className="h-3.5 w-3.5" />
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" align="end" className="max-w-xs">
                  <div className="space-y-1.5">
                    <p className="font-medium text-xs">Readiness stages</p>
                    <ul className="text-xs space-y-0.5">
                      <li className={cn(percent >= 100 && "font-semibold text-emerald-600")}>100% — Dealer-ready</li>
                      <li className={cn(percent >= 75 && percent < 100 && "font-semibold text-emerald-600")}>75–99% — Almost there</li>
                      <li className={cn(percent >= 50 && percent < 75 && "font-semibold text-emerald-600")}>50–74% — Getting warmed up</li>
                      <li className={cn(percent >= 25 && percent < 50 && "font-semibold text-emerald-600")}>25–49% — Just started</li>
                      <li className={cn(percent < 25 && "font-semibold text-emerald-600")}>0–24% — Not ready yet</li>
                    </ul>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="relative h-4 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="absolute inset-y-0 left-0 rounded-full progress-emerald-slate transition-all duration-700 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-between"
          onClick={() => setExpanded((v) => !v)}
        >
          <span>{expanded ? "Hide checklist" : "Show checklist"}</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>

        {expanded && (
          <ul className="space-y-1.5">
            {steps.map((step, idx) => {
              const Icon = step.done ? Check : Circle;
              const inner = (
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    step.done
                      ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/30"
                      : "bg-secondary/40 text-foreground hover:bg-secondary/70",
                  )}
                >
                  <span
                    className={cn(
                      "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center",
                      step.done
                        ? "bg-emerald-500 text-white"
                        : "bg-white dark:bg-background border border-border text-muted-foreground",
                    )}
                  >
                    <Icon className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span className="flex-1 leading-tight">
                    <span className="text-xs text-muted-foreground mr-1.5">{idx + 1}.</span>
                    {step.label}
                    {step.detail && (
                      <span className="ml-1.5 text-xs text-muted-foreground">({step.detail})</span>
                    )}
                    {step.optional && !step.done && (
                      <span className="ml-1.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                        optional
                      </span>
                    )}
                  </span>
                </div>
              );

              return (
                <li key={step.key}>
                  {step.href ? (
                    <Link to={step.href} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      {inner}
                    </Link>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
