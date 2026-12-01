import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileSearch, Send, Loader2, Trash2, ExternalLink, Save, BookmarkCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { FeaturePaywall } from "@/components/dashboard/FeaturePaywall";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

interface AnalysisMessage {
  role: "user" | "assistant";
  content: string;
  citations?: string[];
  saved?: boolean;
}

interface SavedAnalysis {
  id: string;
  disclaimer_text: string;
  analysis_result: string;
  rating: string | null;
  citations: string[] | null;
  created_at: string;
}

interface VehicleDisclaimerAnalystProps {
  vehicleProfileId: string;
  vehicleName: string;
}

const WELCOME_MESSAGE: AnalysisMessage = {
  role: "assistant",
  content: `👋 **Paste any dealership ad text, fine print, or disclaimer below** and I'll perform a **Disclaimer Autopsy** — breaking down hidden fees, unreachable rebates, and bait-and-switch tactics.

You can **save** any analysis to this vehicle profile for future reference.`,
};

export function VehicleDisclaimerAnalyst({ vehicleProfileId, vehicleName }: VehicleDisclaimerAnalystProps) {
  const { user } = useAuth();
  const { hasPurchased, loading: purchaseLoading } = useHasPurchased();
  const [messages, setMessages] = useState<AnalysisMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const locked = !purchaseLoading && !hasPurchased;

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  // Load saved analyses
  useEffect(() => {
    const loadSaved = async () => {
      const { data } = await supabase
        .from("disclaimer_analyses")
        .select("*")
        .eq("vehicle_profile_id", vehicleProfileId)
        .order("created_at", { ascending: false });
      if (data) setSavedAnalyses(data);
    };
    loadSaved();
  }, [vehicleProfileId]);

  const analyzeDisclaimer = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: AnalysisMessage = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const apiMessages = [...messages.filter((_, i) => i !== 0), userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const { data, error } = await supabase.functions.invoke("avery-disclaimer-analyst", {
        body: { messages: apiMessages },
      });

      if (error) throw error;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.content,
          citations: data.citations,
        },
      ]);
    } catch (error) {
      console.error("Error analyzing disclaimer:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error analyzing that disclaimer. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveAnalysis = async (userMsgIndex: number, assistantMsgIndex: number) => {
    if (!user) return;
    const userMsg = messages[userMsgIndex];
    const assistantMsg = messages[assistantMsgIndex];

    // Extract rating from content
    let rating: string | null = null;
    if (assistantMsg.content.includes("🔴")) rating = "red";
    else if (assistantMsg.content.includes("🟡")) rating = "yellow";
    else if (assistantMsg.content.includes("🟢")) rating = "green";

    const { error } = await supabase.from("disclaimer_analyses").insert({
      vehicle_profile_id: vehicleProfileId,
      user_id: user.id,
      disclaimer_text: userMsg.content,
      analysis_result: assistantMsg.content,
      rating,
      citations: assistantMsg.citations || null,
    });

    if (error) {
      toast.error("Failed to save analysis");
      return;
    }

    // Mark as saved
    setMessages((prev) =>
      prev.map((m, i) => (i === assistantMsgIndex ? { ...m, saved: true } : m))
    );

    // Reload saved
    const { data } = await supabase
      .from("disclaimer_analyses")
      .select("*")
      .eq("vehicle_profile_id", vehicleProfileId)
      .order("created_at", { ascending: false });
    if (data) setSavedAnalyses(data);

    toast.success("Analysis saved to vehicle profile");
  };

  const deleteSavedAnalysis = async (id: string) => {
    const { error } = await supabase.from("disclaimer_analyses").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete analysis");
      return;
    }
    setSavedAnalyses((prev) => prev.filter((a) => a.id !== id));
    toast.success("Analysis deleted");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      analyzeDisclaimer();
    }
  };

  const clearHistory = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  const ratingBadge = (rating: string | null) => {
    if (rating === "red") return <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-medium">🔴 Red</span>;
    if (rating === "yellow") return <span className="text-xs bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded-full font-medium">🟡 Yellow</span>;
    if (rating === "green") return <span className="text-xs bg-green-500/10 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">🟢 Green</span>;
    return null;
  };

  return (
    <div className="space-y-4">
      {locked ? (
        <FeaturePaywall
          featureName="Dealer Disclaimer Analyst"
          description="Analyze dealership fine print, hidden fees, and bait-and-switch tactics. Unlock with a one-time lifetime purchase."
        />
      ) : (
        <>
          {/* Toggle between chat and saved */}
          <div className="flex gap-2">
        <Button
          variant={!showSaved ? "default" : "outline"}
          size="sm"
          onClick={() => setShowSaved(false)}
        >
          <FileSearch className="h-4 w-4 mr-2" />
          Analyze
        </Button>
        <Button
          variant={showSaved ? "default" : "outline"}
          size="sm"
          onClick={() => setShowSaved(true)}
        >
          <BookmarkCheck className="h-4 w-4 mr-2" />
          Saved ({savedAnalyses.length})
        </Button>
        {!showSaved && messages.length > 1 && (
          <Button variant="ghost" size="sm" onClick={clearHistory} className="ml-auto">
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
        )}
      </div>

      {showSaved ? (
        /* Saved Analyses View */
        <div className="space-y-3">
          {savedAnalyses.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No saved analyses yet. Analyze a disclaimer and save it for reference.
            </p>
          ) : (
            savedAnalyses.map((analysis) => (
              <Card key={analysis.id} className="overflow-hidden">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {ratingBadge(analysis.rating)}
                      <span className="text-xs text-muted-foreground">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => deleteSavedAnalysis(analysis.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="bg-primary/5 rounded p-3">
                    <p className="text-xs text-muted-foreground mb-1">Disclaimer Text:</p>
                    <p className="text-sm whitespace-pre-wrap">{analysis.disclaimer_text}</p>
                  </div>
                  <details className="group">
                    <summary className="text-sm font-medium cursor-pointer text-primary hover:underline">
                      View Full Analysis
                    </summary>
                    <div className="mt-2 prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                          ul: ({ children }) => <ul className="mb-2 ml-4 list-disc">{children}</ul>,
                          ol: ({ children }) => <ol className="mb-2 ml-4 list-decimal">{children}</ol>,
                          li: ({ children }) => <li className="mb-1">{children}</li>,
                          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                          a: ({ href, children }) => (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                              {children}
                            </a>
                          ),
                        }}
                      >
                        {analysis.analysis_result}
                      </ReactMarkdown>
                    </div>
                    {analysis.citations && analysis.citations.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {analysis.citations.slice(0, 3).map((citation, idx) => {
                          try {
                            return (
                              <a
                                key={idx}
                                href={citation}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                {new URL(citation).hostname}
                              </a>
                            );
                          } catch {
                            return null;
                          }
                        })}
                      </div>
                    )}
                  </details>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : (
        /* Chat View */
        <Card className="flex flex-col">
          <CardContent className="p-0 flex flex-col">
            <ScrollArea className="max-h-[320px] p-4" ref={scrollAreaRef}>
              <div className="space-y-3">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex",
                      message.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div className="max-w-[90%] space-y-1">
                      <div
                        className={cn(
                          "rounded-lg px-4 py-3 text-sm",
                          message.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        )}
                      >
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown
                            components={{
                              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                              ul: ({ children }) => <ul className="mb-2 ml-4 list-disc">{children}</ul>,
                              ol: ({ children }) => <ol className="mb-2 ml-4 list-decimal">{children}</ol>,
                              li: ({ children }) => <li className="mb-1">{children}</li>,
                              strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                              a: ({ href, children }) => (
                                <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                                  {children}
                                </a>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                        {message.citations && message.citations.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-border/50">
                            <p className="text-xs text-muted-foreground mb-1">Sources:</p>
                            <div className="flex flex-wrap gap-1">
                              {message.citations.slice(0, 3).map((citation, idx) => {
                                try {
                                  return (
                                    <a
                                      key={idx}
                                      href={citation}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                                    >
                                      <ExternalLink className="h-3 w-3" />
                                      {new URL(citation).hostname}
                                    </a>
                                  );
                                } catch {
                                  return null;
                                }
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                      {/* Save button for assistant responses (not welcome msg) */}
                      {message.role === "assistant" && index > 0 && index > 1 && !message.saved && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => saveAnalysis(index - 1, index)}
                        >
                          <Save className="h-3 w-3 mr-1" />
                          Save to {vehicleName}
                        </Button>
                      )}
                      {message.saved && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1 px-2">
                          <BookmarkCheck className="h-3 w-3" />
                          Saved
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg px-4 py-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analyzing disclaimer...
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Paste dealer ad text, fine print, or disclaimer here..."
                  disabled={isLoading}
                  className="flex-1 min-h-[60px] max-h-[150px] resize-y"
                  rows={2}
                />
                <Button
                  onClick={analyzeDisclaimer}
                  disabled={!input.trim() || isLoading}
                  className="self-end"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Ctrl+Enter to send • Powered by Daash
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )}
    </div>
  );
}
