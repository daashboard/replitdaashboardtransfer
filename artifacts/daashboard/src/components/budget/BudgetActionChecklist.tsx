import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useBudgetChecklist } from "@/hooks/useBudgetChecklist";

export const BudgetActionChecklist = () => {
  const {
    items,
    isCompleted,
    toggleItem,
    loading,
    completedCount,
    totalCount,
    progressPercentage,
    isLoggedIn,
  } = useBudgetChecklist();

  if (loading) {
    return (
      <Card className="border border-border bg-secondary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-primary" />
            Pre-Shopping Budget Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-center py-8">
            <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Pre-Shopping Budget Checklist
        </CardTitle>
        {isLoggedIn && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{completedCount} of {totalCount} completed</span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        {!isLoggedIn && (
          <div className="mb-4 p-3 bg-muted/50 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-2">
              Sign in to save your checklist progress.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link to="/sign-in" className="inline-flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            </Button>
          </div>
        )}
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.key} className="flex items-start gap-3">
              <Checkbox
                id={`checklist-${item.key}`}
                checked={isCompleted(item.key)}
                onCheckedChange={() => toggleItem(item.key)}
                disabled={!isLoggedIn}
                className="mt-0.5"
              />
              <label
                htmlFor={`checklist-${item.key}`}
                className={`text-sm leading-relaxed cursor-pointer ${
                  isCompleted(item.key) ? "line-through text-muted-foreground" : ""
                }`}
              >
                {item.label}
              </label>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
