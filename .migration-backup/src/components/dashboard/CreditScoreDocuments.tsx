import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, CreditCard, Edit } from "lucide-react";

interface CreditScoreDocumentsProps {
  vehicleProfileId?: string;
  isEditing: boolean;
  onEdit?: () => void;
  onDone?: () => void;
  creditScore?: number | null;
  creditBureau?: string | null;
  onCreditScoreChange?: (score: number | null, bureau: string | null) => void;
}

const CREDIT_BUREAUS = ["Experian", "Equifax", "TransUnion", "FICO"];

const getCreditScoreInfo = (score: number | null | undefined) => {
  if (!score) return { label: "—", color: "text-muted-foreground", bgColor: "bg-muted" };
  if (score >= 800) return { label: "Exceptional", color: "text-emerald-700", bgColor: "bg-emerald-500" };
  if (score >= 740) return { label: "Very Good", color: "text-green-600", bgColor: "bg-green-400" };
  if (score >= 670) return { label: "Good", color: "text-amber-600", bgColor: "bg-amber-400" };
  if (score >= 580) return { label: "Fair", color: "text-orange-600", bgColor: "bg-orange-500" };
  return { label: "Poor", color: "text-red-600", bgColor: "bg-red-500" };
};

export function CreditScoreDocuments({
  vehicleProfileId,
  isEditing,
  onEdit,
  onDone,
  creditScore,
  creditBureau,
  onCreditScoreChange,
}: CreditScoreDocumentsProps) {
  return (
    <Card className="glass-card">
      <CardHeader className="glass-card-header">
        <CardTitle className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
          <CreditCard className="h-5 w-5 text-primary/70" />
          Credit Score
        </CardTitle>
        {!isEditing && onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit} className="h-7 px-2">
            <Edit className="h-3.5 w-3.5" />
          </Button>
        )}
        {isEditing && onDone && (
          <Button variant="ghost" size="sm" onClick={onDone} className="h-7 px-2">
            <Check className="h-3.5 w-3.5" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">

      {isEditing ? (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-muted-foreground">
                Credit Score
              </Label>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${getCreditScoreInfo(creditScore ?? 670).color}`}>
                  {creditScore ?? 670}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded text-white ${getCreditScoreInfo(creditScore ?? 670).bgColor}`}>
                  {getCreditScoreInfo(creditScore ?? 670).label}
                </span>
              </div>
            </div>
            <Slider
              value={[creditScore ?? 670]}
              min={300}
              max={850}
              step={1}
              onValueChange={(values) => onCreditScoreChange?.(values[0], creditBureau ?? "FICO")}
              className="mt-2"
            />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>300</span>
              <span>850</span>
            </div>
            <div className="flex flex-wrap justify-center gap-1 mt-1 text-xs">
              <span className="text-red-500">Poor</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-orange-500">Fair</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-amber-500">Good</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-green-500">Very Good</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-emerald-600">Exceptional</span>
            </div>
          </div>
          
          <div>
            <Label htmlFor="credit-bureau" className="text-xs text-muted-foreground mb-1 block">
              Source Bureau
            </Label>
            <Select
              value={creditBureau ?? "FICO"}
              onValueChange={(value) => onCreditScoreChange?.(
                creditScore ?? 670,
                value || null
              )}
            >
              <SelectTrigger id="credit-bureau">
                <SelectValue placeholder="Select bureau" />
              </SelectTrigger>
              <SelectContent>
                {CREDIT_BUREAUS.map((bureau) => (
                  <SelectItem key={bureau} value={bureau}>
                    {bureau}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <span className={`text-3xl font-bold ${getCreditScoreInfo(creditScore).color}`}>
            {creditScore ?? "—"}
          </span>
          {creditScore && (
            <span className={`text-xs px-2 py-1 rounded text-white ${getCreditScoreInfo(creditScore).bgColor}`}>
              {getCreditScoreInfo(creditScore).label}
            </span>
          )}
          {creditBureau && (
            <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
              {creditBureau}
            </span>
          )}
          {!creditScore && (
            <span className="text-sm text-muted-foreground">No credit score recorded</span>
          )}
        </div>
      )}
      </CardContent>
    </Card>
  );
}
