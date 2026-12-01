import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CreditCard, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Entry {
  id: string;
  score: number;
  bureau: string | null;
  note: string | null;
  recorded_at: string;
}

const BUREAUS = ["Experian", "Equifax", "TransUnion", "FICO"];

const scoreInfo = (s: number) => {
  if (s >= 800) return { label: "Exceptional", color: "text-emerald-700", bg: "bg-emerald-500" };
  if (s >= 740) return { label: "Very Good", color: "text-green-600", bg: "bg-green-400" };
  if (s >= 670) return { label: "Good", color: "text-amber-600", bg: "bg-amber-400" };
  if (s >= 580) return { label: "Fair", color: "text-orange-600", bg: "bg-orange-500" };
  return { label: "Poor", color: "text-red-600", bg: "bg-red-500" };
};

export function CreditScoreHistory() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [score, setScore] = useState(700);
  const [bureau, setBureau] = useState<string>("");
  const [note, setNote] = useState("");
  const [recordedAt, setRecordedAt] = useState(new Date().toISOString().slice(0, 10));

  const fetchEntries = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("credit_score_entries")
      .select("*")
      .eq("user_id", user.id)
      .order("recorded_at", { ascending: false });
    if (error) {
      toast({ title: "Error loading credit scores", description: error.message, variant: "destructive" });
    } else {
      setEntries((data ?? []) as Entry[]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchEntries(); }, [user?.id]);

  const openNew = () => {
    setEditing(null);
    setScore(700);
    setBureau("");
    setNote("");
    setRecordedAt(new Date().toISOString().slice(0, 10));
    setDialogOpen(true);
  };

  const openEdit = (e: Entry) => {
    setEditing(e);
    setScore(e.score);
    setBureau(e.bureau ?? "");
    setNote(e.note ?? "");
    setRecordedAt(e.recorded_at.slice(0, 10));
    setDialogOpen(true);
  };

  const save = async () => {
    if (!user) return;
    const payload = {
      user_id: user.id,
      score,
      bureau: bureau || null,
      note: note || null,
      recorded_at: new Date(recordedAt).toISOString(),
    };
    const { error } = editing
      ? await supabase.from("credit_score_entries").update(payload).eq("id", editing.id)
      : await supabase.from("credit_score_entries").insert(payload);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: editing ? "Entry updated" : "Entry added" });
    setDialogOpen(false);
    fetchEntries();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("credit_score_entries").delete().eq("id", deleteId);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Entry deleted" });
      fetchEntries();
    }
    setDeleteId(null);
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader className="glass-card-header items-center">
        <CardTitle className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
          <CreditCard className="h-5 w-5 text-primary/70" />
          Credit Score History
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={openNew}
          className="rounded-full h-8 w-8 text-foreground hover:bg-white/60"
          aria-label="Add credit score"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="p-0">

      {loading ? (
        <div className="text-sm text-muted-foreground py-6 text-center">Loading…</div>
      ) : entries.length === 0 ? (
        <div className="text-sm text-muted-foreground py-6 text-center">
          No credit score entries yet. Add one to start tracking changes over time.
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((e) => {
            const info = scoreInfo(e.score);
            return (
              <li key={e.id} className="flex items-center gap-3 py-3">
                <span className={`text-2xl font-bold ${info.color} w-14`}>{e.score}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded text-white ${info.bg}`}>
                      {info.label}
                    </span>
                    {e.bureau && (
                      <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                        {e.bureau}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {new Date(e.recorded_at).toLocaleDateString()}
                    </span>
                  </div>
                  {e.note && <p className="text-xs text-muted-foreground mt-1 truncate">{e.note}</p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => openEdit(e)} className="h-8 w-8 p-0">
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteId(e.id)} className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit credit score" : "Add credit score"}</DialogTitle>
            <DialogDescription>Track changes to your credit over time.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs text-muted-foreground">Credit Score</Label>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-bold ${scoreInfo(score).color}`}>{score}</span>
                  <span className={`text-xs px-2 py-0.5 rounded text-white ${scoreInfo(score).bg}`}>
                    {scoreInfo(score).label}
                  </span>
                </div>
              </div>
              <Slider value={[score]} min={300} max={850} step={1} onValueChange={(v) => setScore(v[0])} />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>300</span><span>850</span>
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Source Bureau</Label>
              <Select value={bureau} onValueChange={setBureau}>
                <SelectTrigger><SelectValue placeholder="Select bureau" /></SelectTrigger>
                <SelectContent>
                  {BUREAUS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Date Recorded</Label>
              <Input type="date" value={recordedAt} onChange={(e) => setRecordedAt(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Note (optional)</Label>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. After paying down card" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={save} aria-label={editing ? "Save" : "Add entry"}>
              {editing ? <span>Save</span> : <Plus className="h-4 w-4" />}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this credit score entry?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CardContent>
    </Card>
  );
}
