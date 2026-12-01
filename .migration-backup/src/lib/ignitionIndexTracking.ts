// Client-side tracking for Ignition Index signals.
// Persists to the user's profile so progress follows them across devices,
// with a localStorage cache for instant sync UI updates.

import { supabase } from "@/integrations/supabase/client";

const TOPICS_KEY = "daash.readTopics";
const TOOLS_KEY = "daash.toolsUsed";

function readSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function writeSet(key: string, set: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
    window.dispatchEvent(new CustomEvent("ignition-index-updated"));
  } catch {
    // ignore
  }
}

async function persistToProfile(column: "read_topics" | "tools_used", set: Set<string>) {
  try {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) return;
    const sb = supabase as any;
    await sb.from("profiles").update({ [column]: [...set] }).eq("user_id", userId);
  } catch {
    // ignore — localStorage still holds progress
  }
}

export function markTopicRead(slug: string) {
  if (!slug) return;
  const set = readSet(TOPICS_KEY);
  if (set.has(slug)) return;
  set.add(slug);
  writeSet(TOPICS_KEY, set);
  void persistToProfile("read_topics", set);
}

export function getReadTopics(): Set<string> {
  return readSet(TOPICS_KEY);
}

export function markToolUsed(tool: "affordability" | "interest-rate") {
  const set = readSet(TOOLS_KEY);
  if (set.has(tool)) return;
  set.add(tool);
  writeSet(TOOLS_KEY, set);
  void persistToProfile("tools_used", set);
}

export function getToolsUsed(): Set<string> {
  return readSet(TOOLS_KEY);
}

/**
 * Hydrate local cache from the user's profile. Merges server + local so
 * anything tracked while signed out isn't lost after signing in.
 */
export async function hydrateIgnitionProgressFromProfile(userId: string) {
  try {
    const sb = supabase as any;
    const { data } = await sb
      .from("profiles")
      .select("read_topics, tools_used")
      .eq("user_id", userId)
      .maybeSingle();
    if (!data) return;

    const serverTopics: string[] = Array.isArray(data.read_topics) ? data.read_topics : [];
    const serverTools: string[] = Array.isArray(data.tools_used) ? data.tools_used : [];

    const localTopics = readSet(TOPICS_KEY);
    const localTools = readSet(TOOLS_KEY);

    const mergedTopics = new Set<string>([...serverTopics, ...localTopics]);
    const mergedTools = new Set<string>([...serverTools, ...localTools]);

    writeSet(TOPICS_KEY, mergedTopics);
    writeSet(TOOLS_KEY, mergedTools);

    // Push merged state back if local had extras.
    if (mergedTopics.size > serverTopics.length) {
      await sb.from("profiles").update({ read_topics: [...mergedTopics] }).eq("user_id", userId);
    }
    if (mergedTools.size > serverTools.length) {
      await sb.from("profiles").update({ tools_used: [...mergedTools] }).eq("user_id", userId);
    }
  } catch {
    // ignore
  }
}

/**
 * Reset all Ignition Index tracking progress (read topics and tools used)
 * from both localStorage and the user's profile. This leaves actual app data
 * (vehicles, budgets, credit score, etc.) untouched.
 */
export async function clearIgnitionProgress() {
  try {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    const sb = supabase as any;

    localStorage.removeItem(TOPICS_KEY);
    localStorage.removeItem(TOOLS_KEY);

    if (userId) {
      await sb
        .from("profiles")
        .update({ read_topics: [], tools_used: [] })
        .eq("user_id", userId);
    }

    window.dispatchEvent(new CustomEvent("ignition-index-updated"));
  } catch {
    // ignore — localStorage is already cleared, UI will reflect that
  }
}
