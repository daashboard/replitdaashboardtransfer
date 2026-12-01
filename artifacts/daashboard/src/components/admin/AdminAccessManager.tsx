import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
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

interface AdminAccount {
  userId: string;
  email: string | null;
  name: string | null;
  isCurrentUser: boolean;
}

export function AdminAccessManager() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("list_admin_accounts");
    if (error) {
      toast({
        title: "Could not load administrators",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setAccounts((data ?? []) as AdminAccount[]);
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const grantAccess = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) return;

    setSaving(true);
    const { data, error } = await supabase.rpc("grant_admin_access", {
      email: normalizedEmail,
    });
    setSaving(false);

    if (error) {
      toast({ title: "Could not grant access", description: error.message, variant: "destructive" });
      return;
    }

    const result = data as { status?: string; account?: { email?: string | null } } | null;
    toast({
      title: result?.status === "already-admin" ? "Already an administrator" : "Administrator access granted",
      description: result?.account?.email ?? normalizedEmail,
    });
    setEmail("");
    void loadAccounts();
  };

  const revokeAccess = async (account: AdminAccount) => {
    setRemovingId(account.userId);
    const { error } = await supabase.rpc("revoke_admin_access", { userId: account.userId });
    setRemovingId(null);

    if (error) {
      toast({ title: "Could not remove access", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Administrator access removed", description: account.email ?? account.userId });
    void loadAccounts();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Add an administrator
          </CardTitle>
          <CardDescription>
            The user must have already registered in this Clerk environment. Development and production accounts are separate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={grantAccess}>
            <div className="flex-1 space-y-2">
              <Label htmlFor="admin-email">Registered user email</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={saving}>
              <UserPlus className="mr-2 h-4 w-4" />
              {saving ? "Adding…" : "Grant access"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Current administrators
          </CardTitle>
          <CardDescription>
            Keep at least one administrator. Your own access cannot be removed from this screen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading administrators…</p>
          ) : accounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No administrator accounts were found.</p>
          ) : (
            <div className="divide-y rounded-lg border">
              {accounts.map((account) => (
                <div key={account.userId} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{account.name || account.email || "Unavailable account"}</p>
                    <p className="truncate text-sm text-muted-foreground">{account.email || account.userId}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {account.isCurrentUser ? (
                      <Badge variant="secondary">You</Badge>
                    ) : (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" disabled={removingId === account.userId}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Remove
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove administrator access?</AlertDialogTitle>
                            <AlertDialogDescription>
                              {account.email || "This account"} will lose access to every Admin screen immediately.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => void revokeAccess(account)}>
                              Remove access
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                    <ShieldCheck className="h-5 w-5 text-primary" aria-label="Administrator" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}