import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, Loader2, X, Minimize2, Maximize2, Trash2, LockKeyhole } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useDaashChatMessages } from "@/hooks/useDaashChatMessages";
import { useDaashUserContext } from "@/hooks/useDaashUserContext";
import { DaashChatMessage } from "./DaashChatMessage";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { FeaturePaywall } from "./FeaturePaywall";
import { AiAvailabilityNotice } from "./AiAvailabilityNotice";
import { isAiAvailabilityError } from "@/lib/aiAvailability";

type DaashRequest = {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
};

export const DaashChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<unknown>(null);
  const [lastRequest, setLastRequest] = useState<DaashRequest | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages, addMessage, setMessages, clearHistory, loading: messagesLoading } = useDaashChatMessages();
  const userContext = useDaashUserContext();
  const { hasPurchased, loading: purchaseLoading } = useHasPurchased();
  const locked = !purchaseLoading && !hasPurchased;

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setIsMinimized(false);
    };
    window.addEventListener("open-daash-chat", handleOpen);
    return () => window.removeEventListener("open-daash-chat", handleOpen);
  }, []);

  const requestReply = async (request: DaashRequest) => {
    setAvailabilityError(null);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("daash-chat", {
        body: {
          messages: request.messages,
          userContext: userContext,
        },
      });

      if (error) throw error;

      // The server persists the assistant reply. Update local state only so
      // this response is not inserted into chat_messages a second time.
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.content,
          citations: data.citations,
        },
      ]);
      setLastRequest(null);
    } catch (error) {
      console.error("Error sending message:", error);
      if (isAiAvailabilityError(error)) {
        setAvailabilityError(error);
        setLastRequest(request);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = () => {
    if (!input.trim() || isLoading || locked) return;

    const userMessage = { role: "user" as const, content: input.trim() };
    const apiMessages = [...messages.filter((_, i) => i !== 0), userMessage].map((m) => ({
      role: m.role,
      content: m.content,
    }));
    addMessage(userMessage);
    setInput("");
    void requestReply({ messages: apiMessages });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
        aria-label={locked ? "Open locked daash premium assistant" : "Open daash assistant"}
        title={locked ? "Daash AI requires premium access" : "Open daash assistant"}
      >
        <MessageCircle className="h-6 w-6" />
        {locked && (
          <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-amber-500 text-white">
            <LockKeyhole className="h-3 w-3" />
          </span>
        )}
      </Button>
    );
  }

  return (
    <Card
      className={cn(
        "fixed bottom-6 right-6 z-50 shadow-xl transition-all duration-200",
        isMinimized ? "w-72 h-14" : "w-96 max-w-[calc(100vw-3rem)] top-14"
      )}
    >
      <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-primary" />
          Chat with Daash
        </CardTitle>
        <div className="flex items-center gap-1">
          {!isMinimized && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={clearHistory}
              title="Clear chat history"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            {isMinimized ? (
              <Maximize2 className="h-4 w-4" />
            ) : (
              <Minimize2 className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setIsOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {!isMinimized && (
        <CardContent className="p-0 flex flex-col h-[calc(100%-3.5rem)]">
          {locked ? (
            <div className="flex-1 overflow-auto p-4">
              <FeaturePaywall
                featureName="daash AI assistant"
                description="Chat with daash for personalized guidance on your deal, disclaimers, and negotiation tactics. Unlock with a one-time lifetime purchase."
                compact
              />
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                  {messagesLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    messages.map((message, index) => (
                      <DaashChatMessage key={index} message={message} />
                    ))
                  )}
                  {availabilityError !== null && lastRequest !== null && (
                    <AiAvailabilityNotice
                      error={availabilityError}
                       feature="Daash"
                      onRetry={() => void requestReply(lastRequest)}
                      retrying={isLoading}
                    />
                  )}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg px-3 py-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-3 border-t">
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask Daash anything..."
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!input.trim() || isLoading}
                    size="icon"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
};
