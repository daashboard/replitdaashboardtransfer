import { useEffect, useRef, useState } from "react";
import { Play, Pause, Loader2, Volume2, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { toast } from "sonner";

interface ReadAloudButtonProps {
  /** Plain text to read. Used when `containerRef` is not provided. */
  text?: string;
  /** Preferred: ref to the DOM container holding the readable content. Charts, tables,
   *  graphs, SVGs, canvases, form controls, sliders, and elements marked
   *  `data-no-read` are automatically excluded. */
  containerRef?: React.RefObject<HTMLElement>;
  label?: string;
  className?: string;
}

/** Selector for elements that should NOT be spoken. */
const SKIP_SELECTOR = [
  "table",
  "svg",
  "canvas",
  "img",
  "video",
  "audio",
  "input",
  "button",
  "select",
  "textarea",
  '[role="slider"]',
  '[role="button"]',
  '[role="tablist"]',
  '[aria-hidden="true"]',
  ".recharts-wrapper",
  ".recharts-responsive-container",
  "[data-no-read]",
].join(",");

export function extractReadableText(root: HTMLElement): string {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(SKIP_SELECTOR).forEach((n) => n.remove());
  // innerText respects visibility & block boundaries (adds newlines).
  const raw = (clone as HTMLElement).innerText || clone.textContent || "";
  return raw.replace(/\s+/g, " ").trim();
}

const VOICES = [
  { id: "alloy", label: "Alloy — Neutral" },
  { id: "ash", label: "Ash — Warm" },
  { id: "ballad", label: "Ballad — Soft" },
  { id: "coral", label: "Coral — Bright" },
  { id: "echo", label: "Echo — Calm" },
  { id: "sage", label: "Sage — Measured" },
  { id: "shimmer", label: "Shimmer — Lively" },
  { id: "verse", label: "Verse — Expressive" },
  { id: "marin", label: "Marin — Friendly" },
  { id: "cedar", label: "Cedar — Deep" },
];

const LS_VOICE = "tts:voice";
const LS_SPEED = "tts:speed";

// First chunk is intentionally small so playback starts ASAP.
const FIRST_CHUNK_MAX = 500;
const REST_CHUNK_MAX = 1800;

export function stripForSpeech(input: string): string {
  if (!input) return "";
  return input
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*\|.*\|\s*$/gm, " ")
    .replace(/^\s*[:\-| ]+\s*$/gm, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function chunkText(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+\s*/g) ?? [text];
  const chunks: string[] = [];
  let cur = "";
  let isFirst = true;
  for (const s of sentences) {
    const cap = isFirst ? FIRST_CHUNK_MAX : REST_CHUNK_MAX;
    if ((cur + s).length > cap && cur) {
      chunks.push(cur.trim());
      cur = "";
      isFirst = false;
    }
    cur += s;
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks;
}

const fmt = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

export const ReadAloudButton = ({ text, containerRef, label = "Read aloud", className }: ReadAloudButtonProps) => {
  const { user } = useAuth();
  const { profile, updateProfile } = useUserProfile();
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const [voice, setVoice] = useState<string>(() => localStorage.getItem(LS_VOICE) || "alloy");
  const [speed, setSpeed] = useState<number>(() => Number(localStorage.getItem(LS_SPEED)) || 1.0);
  const [savingPref, setSavingPref] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [seeking, setSeeking] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const urlsRef = useRef<string[]>([]);
  const cancelledRef = useRef(false);
  const chunkPromisesRef = useRef<Promise<string>[]>([]);
  const chunkDurationsRef = useRef<number[]>([]);
  const currentIdxRef = useRef(0);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (profile?.tts_voice && profile.tts_voice !== voice) setVoice(profile.tts_voice);
    if (profile?.tts_speed && Number(profile.tts_speed) !== speed) setSpeed(Number(profile.tts_speed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.tts_voice, profile?.tts_speed]);

  const persistPrefs = async (nextVoice: string, nextSpeed: number) => {
    localStorage.setItem(LS_VOICE, nextVoice);
    localStorage.setItem(LS_SPEED, String(nextSpeed));
    if (!user) return;
    setSavingPref(true);
    try {
      await updateProfile({ tts_voice: nextVoice, tts_speed: nextSpeed } as never);
    } finally {
      setSavingPref(false);
    }
  };

  const stopTick = () => {
    if (tickRef.current != null) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const startTick = () => {
    stopTick();
    tickRef.current = window.setInterval(() => {
      if (seeking) return;
      const a = audioRef.current;
      if (!a) return;
      const priorReal = chunkDurationsRef.current
        .slice(0, currentIdxRef.current)
        .reduce((s, d) => s + d, 0);
      setCurrentTime(priorReal + (a.currentTime || 0));
    }, 200);
  };

  const recomputeTotal = () => {
    setTotalDuration(chunkDurationsRef.current.reduce((s, d) => s + (d || 0), 0));
  };

  const cleanup = () => {
    cancelledRef.current = true;
    abortRef.current?.abort();
    abortRef.current = null;
    stopTick();
    const a = audioRef.current;
    if (a) {
      try { a.pause(); } catch { /* noop */ }
      a.removeAttribute("src");
      try { a.load(); } catch { /* noop */ }
    }
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    chunkPromisesRef.current = [];
    chunkDurationsRef.current = [];
    currentIdxRef.current = 0;
  };

  useEffect(() => () => cleanup(), []);

  const stop = () => {
    cleanup();
    setStatus("idle");
    setCurrentTime(0);
    setTotalDuration(0);
  };

  const fetchChunk = async (chunk: string, signal: AbortSignal): Promise<string> => {
    const { data: { session } } = await supabase.auth.getSession();
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/text-to-speech`;
    const res = await fetch(url, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ text: chunk, voice, speed }),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`TTS error ${res.status}: ${err}`);
    }
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    urlsRef.current.push(objUrl);
    return objUrl;
  };

  // Measure duration of an audio file without playing audibly.
  const measureDuration = (src: string): Promise<number> =>
    new Promise((resolve) => {
      const probe = new Audio();
      probe.preload = "metadata";
      probe.src = src;
      const done = (d: number) => resolve(isFinite(d) ? d : 0);
      probe.addEventListener("loadedmetadata", () => done(probe.duration), { once: true });
      probe.addEventListener("error", () => done(0), { once: true });
    });

  const playChunkAt = (
    audio: HTMLAudioElement,
    src: string,
    startOffset = 0
  ) =>
    new Promise<void>((resolve, reject) => {
      const onEnd = () => { cleanupListeners(); resolve(); };
      const onErr = () => { cleanupListeners(); reject(new Error("audio playback failed")); };
      const onLoaded = () => {
        try {
          if (startOffset > 0) audio.currentTime = Math.min(startOffset, audio.duration || startOffset);
        } catch { /* noop */ }
      };
      const cleanupListeners = () => {
        audio.removeEventListener("ended", onEnd);
        audio.removeEventListener("error", onErr);
        audio.removeEventListener("loadedmetadata", onLoaded);
      };
      audio.addEventListener("ended", onEnd);
      audio.addEventListener("error", onErr);
      audio.addEventListener("loadedmetadata", onLoaded);
      audio.src = src;
      audio.playbackRate = speed;
      audio.play().catch(reject);
    });

  const start = (e: React.MouseEvent) => {
    e.preventDefault();
    const fromDom = containerRef?.current ? extractReadableText(containerRef.current) : "";
    const cleaned = fromDom || stripForSpeech(text || "");
    if (!cleaned) {
      toast.error("Nothing to read on this page.");
      return;
    }

    const audio = audioRef.current ?? new Audio();
    audio.preload = "auto";
    audio.autoplay = false;
    try { audio.play().catch(() => {}); audio.pause(); } catch { /* noop */ }
    audioRef.current = audio;

    cancelledRef.current = false;
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("loading");
    setCurrentTime(0);
    setTotalDuration(0);

    (async () => {
      try {
        const chunks = chunkText(cleaned);
        // Kick off ALL fetches in parallel immediately for fastest end-to-end load.
        chunkPromisesRef.current = chunks.map((c) => fetchChunk(c, controller.signal));
        chunkDurationsRef.current = new Array(chunks.length).fill(0);

        // As each chunk arrives, probe its duration so the timeline grows.
        chunkPromisesRef.current.forEach((p, i) => {
          p.then(async (u) => {
            const d = await measureDuration(u);
            chunkDurationsRef.current[i] = d;
            recomputeTotal();
          }).catch(() => {});
        });

        // Start playback as soon as the first chunk lands.
        const first = await chunkPromisesRef.current[0];
        if (cancelledRef.current) return;
        setStatus("playing");
        startTick();

        for (let i = 0; i < chunkPromisesRef.current.length; i++) {
          if (cancelledRef.current) return;
          currentIdxRef.current = i;
          const url = i === 0 ? first : await chunkPromisesRef.current[i];
          if (cancelledRef.current) return;
          await playChunkAt(audio, url);
        }
        if (!cancelledRef.current) stop();
      } catch (err) {
        const msg = (err as Error).message || "";
        if (!msg.includes("aborted") && !cancelledRef.current) {
          console.error(err);
          toast.error("Couldn't play audio. Try again.");
        }
        stop();
      }
    })();
  };

  const togglePlayPause = () => {
    const a = audioRef.current;
    if (!a) return;
    if (status === "playing") {
      a.pause();
      setStatus("paused");
      stopTick();
    } else if (status === "paused") {
      a.play().then(() => { setStatus("playing"); startTick(); }).catch(() => {});
    }
  };

  const onScrub = (vals: number[]) => {
    setSeeking(true);
    setCurrentTime(vals[0]);
  };

  const onScrubCommit = async (vals: number[]) => {
    const target = vals[0];
    setSeeking(false);
    const audio = audioRef.current;
    if (!audio || chunkPromisesRef.current.length === 0) return;

    // Find which chunk holds the target time.
    let acc = 0;
    let idx = 0;
    let offset = 0;
    for (let i = 0; i < chunkDurationsRef.current.length; i++) {
      const d = chunkDurationsRef.current[i] || 0;
      if (target <= acc + d || i === chunkDurationsRef.current.length - 1) {
        idx = i;
        offset = Math.max(0, target - acc);
        break;
      }
      acc += d;
    }

    try {
      // If seeking within current chunk, just set currentTime.
      if (idx === currentIdxRef.current) {
        audio.currentTime = Math.min(offset, audio.duration || offset);
        if (status === "paused") {
          audio.play().then(() => { setStatus("playing"); startTick(); }).catch(() => {});
        }
        return;
      }

      // Otherwise restart playback from chosen chunk.
      audio.pause();
      const url = await chunkPromisesRef.current[idx];
      if (cancelledRef.current) return;
      currentIdxRef.current = idx;
      setStatus("playing");
      startTick();
      // Play target, then continue with remaining chunks.
      await playChunkAt(audio, url, offset);
      for (let i = idx + 1; i < chunkPromisesRef.current.length; i++) {
        if (cancelledRef.current) return;
        currentIdxRef.current = i;
        const u = await chunkPromisesRef.current[i];
        if (cancelledRef.current) return;
        await playChunkAt(audio, u);
      }
      if (!cancelledRef.current) stop();
    } catch {
      /* noop */
    }
  };

  const onVoiceChange = (v: string) => {
    setVoice(v);
    persistPrefs(v, speed);
    if (status !== "idle") stop();
  };

  const onSpeedCommit = (v: number[]) => {
    const next = Math.round(v[0] * 100) / 100;
    setSpeed(next);
    persistPrefs(voice, next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const isActive = status !== "idle";
  const mainAction = () => {
    if (status === "idle") return; // handled by start
    if (status === "loading") return stop();
    togglePlayPause();
  };

  return (
    <div className={`inline-flex flex-col gap-2 ${className ?? ""}`}>
      <div className="inline-flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => (status === "idle" ? start(e) : mainAction())}
          aria-label={
            status === "playing" ? "Pause reading" :
            status === "paused" ? "Resume reading" :
            status === "loading" ? "Cancel" : label
          }
        >
          {status === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : status === "playing" ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          <span className="ml-2 text-xs font-medium">
            {status === "playing" ? "Pause"
              : status === "paused" ? "Resume"
              : status === "loading" ? "Loading…"
              : label}
          </span>
          <Volume2 className="h-3.5 w-3.5 ml-1.5 opacity-60" />
        </Button>

        {isActive && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={stop}
            className="px-2 text-xs"
            aria-label="Stop reading"
          >
            Stop
          </Button>
        )}

        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Voice and speed settings"
              className="px-2"
            >
              <Settings2 className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72" align="end">
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Voice</Label>
                <Select value={voice} onValueChange={onVoiceChange}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {VOICES.map((v) => (
                      <SelectItem key={v.id} value={v.id}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-xs font-medium">Reading speed</Label>
                  <span className="text-xs tabular-nums text-muted-foreground">{speed.toFixed(2)}×</span>
                </div>
                <Slider
                  min={0.5}
                  max={2}
                  step={0.05}
                  value={[speed]}
                  onValueChange={(v) => setSpeed(Math.round(v[0] * 100) / 100)}
                  onValueCommit={onSpeedCommit}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>0.5×</span><span>1×</span><span>2×</span>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground">
                {user
                  ? savingPref ? "Saving preferences…" : "Saved to your profile."
                  : "Saved on this device. Sign in to sync across devices."}
              </p>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {isActive && (
        <div className="flex items-center gap-2 w-full max-w-xs">
          <span className="text-[10px] tabular-nums text-muted-foreground w-9 text-right">
            {fmt(currentTime / Math.max(speed, 0.01))}
          </span>
          <Slider
            min={0}
            max={Math.max(totalDuration, currentTime, 1)}
            step={0.1}
            value={[Math.min(currentTime, totalDuration || currentTime)]}
            onValueChange={onScrub}
            onValueCommit={onScrubCommit}
            disabled={status === "loading" || totalDuration === 0}
            aria-label="Playback position"
          />
          <span className="text-[10px] tabular-nums text-muted-foreground w-9">
            {totalDuration > 0 ? fmt(totalDuration / Math.max(speed, 0.01)) : "…"}
          </span>
        </div>
      )}
    </div>
  );
};

export default ReadAloudButton;
