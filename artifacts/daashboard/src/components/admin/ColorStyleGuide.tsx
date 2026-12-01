import { useState } from "react";
import { useSiteColors } from "@/hooks/useSiteColors";
import { COLOR_TOKENS, ColorTokenGroup, hexToRgb, parseRgbString, rgbToHex, normalizeHex } from "@/lib/colorTokens";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, RotateCcw, Save } from "lucide-react";

const GROUPS: ColorTokenGroup[] = ["Brand", "Vehicle Tabs", "OTD Categories"];

function ColorRow({ tokenKey }: { tokenKey: string }) {
  const { palette, setColor, resetOne } = useSiteColors();
  const def = COLOR_TOKENS.find((t) => t.key === tokenKey)!;
  const hex = palette[tokenKey] || def.defaultHex;
  const rgb = hexToRgb(hex);
  const [rgbDraft, setRgbDraft] = useState(rgb ? `${rgb.r}, ${rgb.g}, ${rgb.b}` : "");

  // Keep RGB input in sync when hex picker changes elsewhere
  const displayedRgb = rgb ? `${rgb.r}, ${rgb.g}, ${rgb.b}` : "";
  const rgbValue = rgbDraft && parseRgbString(rgbDraft) ? rgbDraft : displayedRgb;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[auto,1fr,auto,auto,auto] gap-3 items-center py-3 border-b border-border last:border-b-0">
      <div
        className="h-12 w-12 rounded-lg border border-border shadow-sm"
        style={{ backgroundColor: hex }}
        aria-label={`${def.label} swatch`}
      />
      <div className="min-w-0">
        <div className="font-medium text-sm text-foreground">{def.label}</div>
        <div className="text-xs text-muted-foreground">{def.description}</div>
        <div className="text-[10px] font-mono text-muted-foreground mt-0.5">--{def.key}</div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={hex}
          onChange={(e) => {
            setColor(def.key, e.target.value);
            const r = hexToRgb(e.target.value);
            if (r) setRgbDraft(`${r.r}, ${r.g}, ${r.b}`);
          }}
          className="h-9 w-9 rounded cursor-pointer border border-border bg-transparent"
          aria-label={`${def.label} color picker`}
        />
        <Input
          value={hex}
          onChange={(e) => {
            const n = normalizeHex(e.target.value);
            if (n) {
              setColor(def.key, n);
              const r = hexToRgb(n);
              if (r) setRgbDraft(`${r.r}, ${r.g}, ${r.b}`);
            } else {
              // allow typing
              setColor(def.key, e.target.value.startsWith("#") ? e.target.value : "#" + e.target.value);
            }
          }}
          className="w-28 font-mono text-xs h-9"
          placeholder="#000000"
        />
      </div>
      <Input
        value={rgbValue}
        onChange={(e) => {
          setRgbDraft(e.target.value);
          const parsed = parseRgbString(e.target.value);
          if (parsed) setColor(def.key, rgbToHex(parsed.r, parsed.g, parsed.b));
        }}
        className="w-32 font-mono text-xs h-9"
        placeholder="R, G, B"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        onClick={() => {
          resetOne(def.key);
          const r = hexToRgb(def.defaultHex);
          if (r) setRgbDraft(`${r.r}, ${r.g}, ${r.b}`);
        }}
        title="Reset to default"
      >
        <RotateCcw className="h-4 w-4" />
      </Button>
    </div>
  );
}

export function ColorStyleGuide() {
  const { save, resetAll, loading } = useSiteColors();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await save();
    setSaving(false);
    if (error) {
      toast({ title: "Could not save colors", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Color palette saved", description: "Changes are live across the app." });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Color Style Guide</CardTitle>
            <CardDescription>
              Edit any token to change the color everywhere it's used in the app. Changes preview
              immediately and persist when you click <span className="font-medium">Save</span>.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={resetAll} disabled={loading}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset all
            </Button>
            <Button type="button" onClick={handleSave} disabled={loading || saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save changes
            </Button>
          </div>
        </CardHeader>
      </Card>

      {GROUPS.map((group) => (
        <Card key={group}>
          <CardHeader>
            <CardTitle className="text-base">{group}</CardTitle>
            <CardDescription>
              {group === "Brand" && "Core brand colors used throughout the app."}
              {group === "Vehicle Tabs" && "Color accent for each tab on the Vehicle Profile page."}
              {group === "OTD Categories" &&
                "Each Out-the-Door price line item gets a unique left-edge highlight and icon color. Greens = money you keep · Ambers/Oranges = dealer (negotiable) · Blues = government (unavoidable) · Violet = total."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {COLOR_TOKENS.filter((t) => t.group === group).map((t) => (
              <ColorRow key={t.key} tokenKey={t.key} />
            ))}
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Live preview — OTD categories</CardTitle>
          <CardDescription>How each category appears on the calculator.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COLOR_TOKENS.filter((t) => t.group === "OTD Categories").map((t) => (
            <div
              key={t.key}
              className="bg-card border border-border rounded-lg p-3 shadow-sm flex items-center gap-3"
              style={{ borderLeft: `4px solid hsl(var(--${t.key}))` }}
            >
              <div
                className="h-8 w-8 rounded-md flex items-center justify-center"
                style={{ backgroundColor: `rgb(var(--${t.key}-rgb) / 0.12)` }}
              >
                <div
                  className="h-4 w-4 rounded-sm"
                  style={{ backgroundColor: `hsl(var(--${t.key}))` }}
                />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium" style={{ color: `hsl(var(--${t.key}))` }}>
                  {t.label}
                </div>
                <div className="text-xs text-muted-foreground">{t.description}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
