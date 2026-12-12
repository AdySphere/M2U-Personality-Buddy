"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

/**
 * Optional, private voice recording. Audio stays in the browser's memory only:
 * it is never uploaded, and it's discarded when the user deletes it or leaves.
 */
export function Recorder({ onDuration }: { onDuration: (seconds: number) => void }) {
  const [consented, setConsented] = useState(false);
  const [state, setState] = useState<"idle" | "recording" | "recorded" | "error">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startedAt = useRef(0);
  const stream = useRef<MediaStream | null>(null);

  useEffect(() => () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const supported = typeof window !== "undefined" && "MediaRecorder" in window && !!navigator.mediaDevices?.getUserMedia;

  const start = async () => {
    setError(null);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream.current);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType });
        setUrl(URL.createObjectURL(blob));
        setState("recorded");
        onDuration(Math.round((Date.now() - startedAt.current) / 1000));
        stream.current?.getTracks().forEach((t) => t.stop());
      };
      recorder.current = rec;
      startedAt.current = Date.now();
      rec.start();
      setState("recording");
    } catch {
      setError("We couldn't access your microphone. Check your browser's permission settings, or practise without recording.");
      setState("error");
    }
  };

  const stop = () => recorder.current?.state === "recording" && recorder.current.stop();
  const remove = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    chunks.current = [];
    setState("idle");
  };

  if (!supported) return <p className="text-sm text-slate-text">Recording isn't supported in this browser. You can still practise aloud and use the timer.</p>;

  if (!consented) {
    return (
      <div className="rounded-2xl border border-line p-4">
        <p className="text-sm font-semibold text-navy-900">Record yourself (optional)</p>
        <p className="mt-1 text-sm text-slate-text">
          Listening back can help you notice pace and clarity. If you continue, your browser will ask for microphone permission. Your recording stays on
          this device only: it isn't uploaded or analysed, and you can delete it at any time.
        </p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => setConsented(true)}><Mic aria-hidden className="h-4 w-4" /> I'd like to record</Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line p-4" aria-live="polite">
      {error && <Notice tone="error" className="mb-3">{error}</Notice>}
      {state !== "recording" && state !== "recorded" && <Button size="sm" variant="maroon" onClick={start}><Mic aria-hidden className="h-4 w-4" /> Start recording</Button>}
      {state === "recording" && (
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-maroon-700 opacity-60" /><span className="relative inline-flex h-3 w-3 rounded-full bg-maroon-800" /></span>
          <span className="text-sm font-semibold">Recording…</span>
          <Button size="sm" onClick={stop}><Square aria-hidden className="h-4 w-4" /> Stop</Button>
        </div>
      )}
      {state === "recorded" && url && (
        <div className="space-y-3">
          <audio controls src={url} className="w-full"><track kind="captions" /></audio>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => { remove(); void start(); }}><Mic aria-hidden className="h-4 w-4" /> Record again</Button>
            <Button size="sm" variant="danger" onClick={remove}><Trash2 aria-hidden className="h-4 w-4" /> Delete recording</Button>
          </div>
          <p className="text-xs text-slate-text">This recording exists only in this browser tab and isn't saved anywhere.</p>
        </div>
      )}
    </div>
  );
}
