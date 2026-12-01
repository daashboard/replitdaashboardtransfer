import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      setVerifying(false);
      return;
    }

    const verify = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("verify-payment", {
          body: { session_id: sessionId },
        });
        setVerified(!error && data?.success);
      } catch {
        setVerified(false);
      } finally {
        setVerifying(false);
      }
    };

    verify();
  }, [sessionId]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md space-y-6">
          {verifying ? (
            <>
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
              <h1 className="text-2xl font-bold">Verifying your payment...</h1>
            </>
          ) : verified ? (
            <>
              <div className="p-4 bg-emerald-500/10 rounded-full w-fit mx-auto">
                <CheckCircle className="h-12 w-12 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-bold">Payment Successful!</h1>
              <p className="text-muted-foreground">
                You now have full access to daashboard. Start organizing your car shopping journey.
              </p>
              <Button asChild size="lg" className="glow-cyan">
                <Link to="/daashboard">Go to daashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold">Something went wrong</h1>
              <p className="text-muted-foreground">
                We couldn't verify your payment. If you were charged, please contact support.
              </p>
              <Button asChild variant="outline">
                <Link to="/daashboard">Back to daashboard</Link>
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
