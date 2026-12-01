import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citations?: string[];
}

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content: "Hi! I'm Daash, your car shopping assistant. I can help you with negotiation tactics, understanding financing options, navigating this app's features, or any other car buying questions. What can I help you with today?",
};

export function useDaashChatMessages() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [loading, setLoading] = useState(true);

  // Load persisted messages on mount
  useEffect(() => {
    const loadMessages = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("chat_messages")
        .select("role, content, citations, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(100);

      if (error) {
        console.error("Error loading chat messages:", error);
        setLoading(false);
        return;
      }

      if (data && data.length > 0) {
        const loaded: ChatMessage[] = data.map((m: any) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
          citations: m.citations || undefined,
        }));
        setMessages([WELCOME_MESSAGE, ...loaded]);
      }

      setLoading(false);
    };

    loadMessages();
  }, []);

  const persistMessage = useCallback(async (message: ChatMessage) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("chat_messages").insert({
      user_id: user.id,
      role: message.role,
      content: message.content,
      citations: message.citations || null,
    });

    if (error) {
      console.error("Error persisting chat message:", error);
    }
  }, []);

  const addMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
    persistMessage(message);
  }, [persistMessage]);

  const clearHistory = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("chat_messages")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      console.error("Error clearing chat history:", error);
      return;
    }

    setMessages([WELCOME_MESSAGE]);
  }, []);

  return { messages, setMessages, addMessage, clearHistory, loading };
}
