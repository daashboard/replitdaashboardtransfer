import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const { getToken, isLoaded } = useClerkAuth();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!isLoaded) return;
    if (!sessionId) {
      setError("Your checkout session is missing. Please return to the upgrade page.");
      setVerifying(false);
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const token = await getToken();
        const response = await fetch("/api/fn/verify-payment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ session_id: sessionId }),
        });
        const data = (await response.json()) as { success?: boolean; error?: string };
        if (!response.ok || !data.success) {
          throw new Error(data.error ?? "We could not verify this payment.");
        }
        if (!cancelled) setVerified(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "We could not verify this payment.");
        }
      } finally {
        if (!cancelled) setVerifying(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [getToken, isLoaded, sessionId]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md space-y-6 text-center">
          {verifying ? (
            <>
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
              <h1 className="text-2xl font-bold">Verifying your payment…</h1>
              <p className="text-muted-foreground">Please keep this page open for a moment.</p>
            </>
          ) : verified ? (
            <>
              <div className="mx-auto w-fit rounded-full bg-emerald-500/10 p-4">
                <CheckCircle className="h-12 w-12 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-bold">Payment successful!</h1>
              <p className="text-muted-foreground">
                You now have lifetime access to daashboard.
              </p>
              <Button asChild size="lg">
                <Link to="/daashboard">Go to daashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold">We couldn’t verify your payment</h1>
              <p className="text-muted-foreground">
                {error ?? "If you were charged, please contact support and include your checkout session."}
              </p>
              <Button asChild variant="outline">
                <Link to="/upgrade">Back to upgrade</Link>
              </Button>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentSuccess;