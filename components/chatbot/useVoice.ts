"use client";

/**
 * Browser-only voice for Sema Guide: Speech-to-Text via the Web Speech API's
 * SpeechRecognition, Text-to-Speech via speechSynthesis. No backend, no keys.
 * Every capability is feature-detected; when one is missing its controls
 * simply don't render.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// Minimal typings — SpeechRecognition isn't in every TS lib.dom version.
interface RecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface RecognitionResult extends ArrayLike<RecognitionAlternative> {
  isFinal: boolean;
}
interface RecognitionResultEvent {
  results: ArrayLike<RecognitionResult>;
}
interface RecognitionErrorEvent {
  error: string;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// English variants the browser speech services recognise well. Matching the
// speaker's own accent is the single biggest accuracy gain available here.
const ENGLISH_REGIONS = ["GB", "US", "IN", "AU", "CA", "NZ", "IE", "ZA", "SG", "PH", "NG", "KE", "PK", "GH", "TZ", "HK"];

/**
 * Pick the recognition language from the browser's own preferences: an
 * English variant listed there first (en-IN, en-US…), else English for the
 * region of the first listed locale (hi-IN → en-IN), else the fallback.
 */
function pickRecognitionLang(fallback: string): string {
  if (typeof navigator === "undefined") return fallback;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  const english = langs.find((l) => /^en-[a-z]{2}$/i.test(l));
  if (english) return english;
  for (const l of langs) {
    const region = l.split("-")[1]?.toUpperCase();
    if (region && ENGLISH_REGIONS.includes(region)) return `en-${region}`;
  }
  return fallback;
}

/** The most confident alternative of one result. */
function bestAlternative(result: RecognitionResult): string {
  let best = result[0];
  for (let i = 1; i < result.length; i++) {
    if ((result[i]?.confidence ?? 0) > (best?.confidence ?? 0)) best = result[i];
  }
  return best?.transcript ?? "";
}

/**
 * Join every result of the session into one transcript. Chrome on Android
 * repeats earlier text inside later results in continuous mode; when a
 * result starts with the previous one it replaces it instead of doubling it.
 */
function joinResults(results: ArrayLike<RecognitionResult>): string {
  const parts: string[] = [];
  for (let i = 0; i < results.length; i++) {
    const text = bestAlternative(results[i]).replace(/\s+/g, " ").trim();
    if (!text) continue;
    const prev = parts[parts.length - 1];
    if (prev && text.toLowerCase().startsWith(prev.toLowerCase())) parts[parts.length - 1] = text;
    else parts.push(text);
  }
  return parts.join(" ");
}

// Product names speech services commonly mishear.
const CORRECTIONS: [RegExp, string][] = [
  [/\b(?:zoiko|zoyko|zoico|zoeko|zoyco|zoe ?co|zoey ?co|zoy ?ko|joy ?ko|zo ?ko|zyko|soyko|zuko)\b/gi, "Zoiko"],
  [/\bZoiko (?:sema|seema|sima|semma|sehma|cinema|schema|seemer|sumer|summer|cema)\b/gi, "Zoiko Sema"],
  [/\b(?:sema|seema|semma|sehma|cinema|schema|sima) guide\b/gi, "Sema Guide"],
  [/\b(?:sema|seema|semma|sehma|sima) meet\b/gi, "Sema Meet"],
  [/\b(?:sema|seema|semma|sehma|sima) mail\b/gi, "Sema Mail"],
  [/\b(?:sema|seema|semma|sehma|sima) notes\b/gi, "Sema Notes"],
  [/\b(?:sema|seema|semma|sehma|sima) (?:ai|a\.i\.)(?=\W|$)/gi, "Sema AI"],
  [/\bZoiko ?time\b/gi, "ZoikoTime"],
];

const QUESTION_START = /^(?:how|what|why|when|where|who|which|can|could|do|does|did|is|are|will|would|should|may)\b/i;

/** Brand-name fixes and casing; `final` also adds closing punctuation. */
function polishTranscript(text: string, final: boolean): string {
  let out = text;
  for (const [pattern, replacement] of CORRECTIONS) out = out.replace(pattern, replacement);
  out = out.replace(/\bi\b/g, "I");
  out = out.charAt(0).toUpperCase() + out.slice(1);
  if (final && out && !/[.?!]$/.test(out)) out += QUESTION_START.test(out) ? "?" : "";
  return out;
}

function getSynth(): SpeechSynthesis | null {
  return typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
}

// en-GB female voices only. Names are matched as whole words, so "male"
// never matches inside "female".
const PREFERRED_VOICE = "google uk english female";
const FEMALE_NAMES = ["female", "sonia", "libby", "hazel", "kate", "susan", "serena", "maisie", "mia", "amy", "emma", "olivia", "bella", "fiona", "stephanie", "martha"];
const MALE_NAMES = ["male", "ryan", "george", "daniel", "thomas", "oliver", "arthur", "alfie", "elliot", "ethan", "noah", "james", "harry", "william"];
const hasWord = (name: string, words: string[]) => words.some((w) => new RegExp(`\\b${w}\\b`).test(name));

function pickVoiceName(region: string): string | null {
  const synth = getSynth();
  if (!synth) return null;
  const wanted = region.toLowerCase();
  const candidates = synth
    .getVoices()
    .filter((v) => v.lang.replace("_", "-").toLowerCase() === wanted)
    .filter((v) => {
      const name = v.name.toLowerCase();
      return hasWord(name, FEMALE_NAMES) && !hasWord(name, MALE_NAMES);
    });
  const preferred = candidates.find((v) => v.name.toLowerCase().includes(PREFERRED_VOICE));
  return (preferred ?? candidates[0])?.name ?? null;
}

/** Strip markdown, HTML, URLs and emoji so only readable prose is spoken. */
function toSpeakable(text: string): string {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+|www\.\S+/g, " ")
    .replace(/[`*_#>|~]+/g, " ")
    .replace(/^\s*[-:]{3,}\s*$/gm, " ")
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

const ERROR_MESSAGES: Record<string, string> = {
  "not-allowed": "Microphone blocked — allow mic access in the browser, then retry.",
  "service-not-allowed": "Microphone blocked — allow mic access in the browser, then retry.",
  "audio-capture": "No microphone found.",
  network: "Network error reaching the speech service.",
  "no-speech": "No speech detected.",
  "language-not-supported": "Voice input isn't available for your language setting in this browser.",
};

const noopSubscribe = () => () => {};

function subscribeVoices(cb: () => void) {
  const synth = getSynth();
  if (!synth) return () => {};
  synth.addEventListener("voiceschanged", cb);
  return () => synth.removeEventListener("voiceschanged", cb);
}

export interface UseVoiceOptions {
  /** Fires on every interim result with the full transcript so far. */
  onLive: (text: string) => void;
  /** Fires once with the final transcript when the mic stops. */
  onResult: (text: string) => void;
  region?: string;
}

export function useVoice({ onLive, onResult, region = "en-GB" }: UseVoiceOptions) {
  const speechSupported = useSyncExternalStore(noopSubscribe, () => getRecognitionCtor() !== null, () => false);
  const voiceName = useSyncExternalStore(subscribeVoices, () => pickVoiceName(region), () => null);
  const ttsAvailable = voiceName !== null;

  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState("");
  const [muted, setMuted] = useState(false);

  const recRef = useRef<Recognition | null>(null);
  const transcriptRef = useRef("");
  const speakingRef = useRef(false);
  const mutedRef = useRef(false);
  const voiceNameRef = useRef<string | null>(null);
  const callbacksRef = useRef({ onLive, onResult });

  useEffect(() => {
    callbacksRef.current = { onLive, onResult };
    voiceNameRef.current = voiceName;
  });

  const cancelSpeech = useCallback(() => {
    getSynth()?.cancel();
    speakingRef.current = false;
  }, []);

  /** Ends the mic session without delivering its transcript. */
  const discardRecognition = useCallback(() => {
    const rec = recRef.current;
    recRef.current = null;
    rec?.abort();
    setIsListening(false);
  }, []);

  const stopAll = useCallback(() => {
    cancelSpeech();
    discardRecognition();
    setStatus("");
  }, [cancelSpeech, discardRecognition]);

  const toggleListening = useCallback(() => {
    if (recRef.current) {
      // Graceful stop: onend delivers the final transcript.
      recRef.current.stop();
      return;
    }
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;

    cancelSpeech();
    const rec = new Ctor();
    rec.lang = pickRecognitionLang(region);
    rec.continuous = true;
    rec.interimResults = true;
    // Several candidates per phrase; joinResults keeps the most confident.
    rec.maxAlternatives = 3;
    transcriptRef.current = "";

    rec.onresult = (e) => {
      if (recRef.current !== rec || speakingRef.current) return;
      const raw = joinResults(e.results);
      transcriptRef.current = raw;
      callbacksRef.current.onLive(polishTranscript(raw, false));
    };
    rec.onerror = (e) => {
      if (recRef.current !== rec || e.error === "aborted") return;
      setStatus(ERROR_MESSAGES[e.error] ?? "Voice input stopped unexpectedly.");
    };
    rec.onend = () => {
      if (recRef.current !== rec) return;
      recRef.current = null;
      setIsListening(false);
      setStatus((s) => (s === "Listening…" ? "" : s));
      if (transcriptRef.current) callbacksRef.current.onResult(polishTranscript(transcriptRef.current, true));
    };

    try {
      rec.start();
      recRef.current = rec;
      setIsListening(true);
      setStatus("Listening…");
    } catch {
      setStatus("Voice input couldn't start. Please try again.");
    }
  }, [region, cancelSpeech]);

  const speak = useCallback(
    (text: string) => {
      const synth = getSynth();
      const name = voiceNameRef.current;
      if (!synth || !name || mutedRef.current) return;
      const voice = synth.getVoices().find((v) => v.name === name);
      const clean = toSpeakable(text);
      if (!voice || !clean) return;

      // Echo prevention: the mic must never hear the assistant's own voice.
      discardRecognition();
      synth.cancel();
      speakingRef.current = true;

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.9;
      utterance.pitch = 1.06;
      utterance.onend = utterance.onerror = () => {
        speakingRef.current = false;
      };
      synth.speak(utterance);
    },
    [discardRecognition]
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    if (next) cancelSpeech();
    setMuted(next);
  }, [cancelSpeech]);

  // Never leave the mic open or speech playing after unmount.
  useEffect(
    () => () => {
      getSynth()?.cancel();
      recRef.current?.abort();
      recRef.current = null;
    },
    []
  );

  return { speechSupported, isListening, status, toggleListening, ttsAvailable, muted, toggleMute, speak, stopAll };
}
