import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2, Copy, UserCheck, UserX } from "lucide-react";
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

interface BetaToken {
  id: string;
  token: string;
  email: string | null;
  user_id: string | null;
  is_active: boolean;
  notes: string | null;
  claimed_at: string | null;
  created_at: string;
}

function normalizeBetaToken(row: Record<string, unknown>): BetaToken {
  return {
    id: String(row.id),
    token: String(row.token),
    email: (row.email as string | null | undefined) ?? null,
    user_id: (row.user_id as string | null | undefined)
      ?? (row.userId as string | null | undefined)
      ?? null,
    is_active: Boolean(row.is_active ?? row.isActive),
    notes: (row.notes as string | null | undefined) ?? null,
    claimed_at: (row.claimed_at as string | null | undefined)
      ?? (row.claimedAt as string | null | undefined)
      ?? null,
    created_at: String(row.created_at ?? row.createdAt),
  };
}

function generateToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let token = "BETA-";
  for (let i = 0; i < 4; i++) {
    if (i > 0) token += "-";
    for (let j = 0; j < 4; j++) {
      token += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return token;
}

export function BetaTestersManager() {
  const { toast } = useToast();
  const [tokens, setTokens] = useState<BetaToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newNotes, setNewNotes] = useState("");

  useEffect(() => {
    fetchTokens();
  }, []);

  const fetchTokens = async () => {
    const { data, error } = await supabase
      .from("beta_access_tokens")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error", description: "Failed to load beta tokens.", variant: "destructive" });
    } else {
      setTokens(((data || []) as Record<string, unknown>[]).map(normalizeBetaToken));
    }
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!newEmail.trim() || !newEmail.includes("@")) {
      toast({ title: "Email Required", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    setCreating(true);
    const token = generateToken();

    const { error } = await supabase
      .from("beta_access_tokens")
      .insert({ token, email: newEmail.trim(), notes: newNotes || null });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Token Created", description: `Token: ${token}` });
      setNewEmail("");
      setNewNotes("");
      fetchTokens();
    }
    setCreating(false);
  };

  const toggleActive = async (id: string, currentState: boolean) => {
    const { error } = await supabase
      .from("beta_access_tokens")
      .update({ is_active: !currentState })
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Updated", description: `Access ${!currentState ? "enabled" : "disabled"}.` });
      fetchTokens();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("beta_access_tokens")
      .delete()
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Beta token removed." });
      fetchTokens();
    }
  };

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    toast({ title: "Copied", description: "Token copied to clipboard." });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const claimed = tokens.filter((t) => t.user_id);
  const unclaimed = tokens.filter((t) => !t.user_id);

  return (
    <div className="space-y-6">
      {/* Create new token */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Generate Beta Access Token</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <Label htmlFor="beta-email">Email Address *</Label>
                <Input
                  id="beta-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="tester@example.com"
                  required
                />
              </div>
              <div className="flex-1 space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g., Early tester"
                />
              </div>
              <Button onClick={handleCreate} disabled={creating}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                Generate Token
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{tokens.length}</p>
            <p className="text-sm text-muted-foreground">Total Tokens</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold text-green-600">{claimed.length}</p>
            <p className="text-sm text-muted-foreground">Claimed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold text-amber-600">{unclaimed.length}</p>
            <p className="text-sm text-muted-foreground">Unclaimed</p>
          </CardContent>
        </Card>
      </div>

      {/* Token list */}
      {tokens.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No beta tokens yet. Generate one above.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {tokens.map((t) => (
            <Card key={t.id} className={!t.is_active ? "opacity-60" : ""}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-sm font-mono bg-muted px-2 py-0.5 rounded">{t.token}</code>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyToken(t.token)}>
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      {t.user_id ? (
                        <Badge variant="default" className="bg-green-600">
                          <UserCheck className="h-3 w-3 mr-1" /> Claimed
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <UserX className="h-3 w-3 mr-1" /> Unclaimed
                        </Badge>
                      )}
                      {!t.is_active && (
                        <Badge variant="destructive">Disabled</Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      {t.email && <p>Email: {t.email}</p>}
                      {t.notes && <p>Notes: {t.notes}</p>}
                      <p>
                        Created: {new Date(t.created_at).toLocaleDateString()}
                        {t.claimed_at && ` • Claimed: ${new Date(t.claimed_at).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`active-${t.id}`} className="text-xs">
                        {t.is_active ? "Active" : "Off"}
                      </Label>
                      <Switch
                        id={`active-${t.id}`}
                        checked={t.is_active}
                        onCheckedChange={() => toggleActive(t.id, t.is_active)}
                      />
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Token?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete this beta token{t.email ? ` for ${t.email}` : ""}. The user will lose access.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(t.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
