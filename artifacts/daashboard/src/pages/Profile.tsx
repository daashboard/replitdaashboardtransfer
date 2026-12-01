import { useEffect, useState, type FormEvent } from "react";
import { UserProfile, useUser } from "@clerk/react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Profile() {
  const { user, isLoaded } = useUser();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName ?? "");
    setLastName(user.lastName ?? "");
  }, [user?.id, user?.firstName, user?.lastName]);

  const handleNameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await supabase.functions.invoke("update-profile", {
        body: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        },
      });
      if (error) throw error;
      await user.reload();
      toast.success("Your name has been updated.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try again.";
      toast.error(`We couldn't update your name. ${message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <main className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-3xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Your profile
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Update your name and email address. Clerk may ask you to verify changes
            before they take effect.
          </p>
        </div>
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle className="text-xl">Profile details</CardTitle>
            <CardDescription>
              This is the name Daashboard uses to greet you and identify your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleNameSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-first-name">First name</Label>
                  <Input
                    id="profile-first-name"
                    name="firstName"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    disabled={!isLoaded || isSaving}
                    placeholder="Your first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-last-name">Last name</Label>
                  <Input
                    id="profile-last-name"
                    name="lastName"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    disabled={!isLoaded || isSaving}
                    placeholder="Your last name"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={!isLoaded || !user || isSaving}>
                  {isSaving ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Save />
                  )}
                  {isSaving ? "Saving…" : "Save name"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <div className="w-full max-w-3xl overflow-hidden rounded-2xl">
          <UserProfile
            routing="path"
            path={`${basePath}/profile`}
          />
        </div>
      </main>
    </DashboardLayout>
  );
}