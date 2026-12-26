"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Cookie,
  ChevronRight,
  Download,
  FileText,
  Headset,
  HelpCircle,
  Info,
  LogIn,
  MessageSquare,
  Mic,
  Square,
  Volume2,
  VolumeX,
  MoreHorizontal,
  Power,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import ChatMessage, { SemaAvatar, formatTime } from "./ChatMessage";
import {
  starterSectionsForPath,
  isChatExcludedOnPath,
  type StarterIcon,
} from "./starterPrompts";
import { useVoice } from "./useVoice";
import { ConsentNotice, PrivacyPreferences } from "./ChatbotPrivacy";
import { isAllowed } from "./consent/store";
import { useConsent } from "./consent/useConsent";
import { sendPublicChatMessage, type ChatTurn, type ChatSource } from "@/lib/semaGuideApi";

interface DisplayTurn extends ChatTurn {
  verified?: boolean;
  sources?: ChatSource[];
  at?: number;
}

// Registered in consent/config.ts as a Functional technology.
const SESSION_KEY = "sema_guide_public_session_id";

// Brand indigo — matches the Sema Guide mark (public/sema-guide-icon.svg).
const INDIGO = "#2F2C80";

const ICONS: Record<StarterIcon, LucideIcon> = {
  calendar: CalendarDays,
  headset: Headset,
  doc: FileText,
  star: Star,
  help: HelpCircle,
  person: UserRound,
  shield: ShieldCheck,
  sparkles: Sparkles,
  chat: MessageSquare,
};

/**
 * The chat session id is kept in memory for the page load. It is stored on
 * the device only while the visitor allows Functional technologies (Group
 * cookie standard); without consent the consent store clears it.
 */
function newSessionId(): string {
  return crypto.randomUUID();
}

function storeSessionId(id: string) {
  if (!isAllowed("functional")) return;
  try {
    window.localStorage.setItem(SESSION_KEY, id);
  } catch {
    // Storage blocked — the in-memory id is enough.
  }
}

export default function SemaGuideWidget() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const consent = useConsent();
  const functionalAllowed = consent.allowed.functional;
  const [messages, setMessages] = useState<DisplayTurn[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sessionIdRef = useRef<string>("");
  // Input text that was already there when the mic started; dictation is
  // inserted after it (and keeps building across repeated mic sessions).
  const dictationBaseRef = useRef("");
  const lastSpokenAtRef = useRef(0);

  const applyDictation = (transcript: string) => {
    const base = dictationBaseRef.current.trimEnd();
    setInput((base ? `${base} ${transcript}` : transcript).slice(0, 500));
  };
  const voice = useVoice({ onLive: applyDictation, onResult: applyDictation });
  const { stopAll, speak } = voice;

  useEffect(() => {
    sessionIdRef.current = newSessionId();
  }, []);

  // With Functional consent, continue the stored session (or store this
  // one); without it, nothing is stored and the store clears the key.
  useEffect(() => {
    if (!functionalAllowed) return;
    try {
      const stored = window.localStorage.getItem(SESSION_KEY);
      if (stored) sessionIdRef.current = stored;
      else storeSessionId(sessionIdRef.current);
    } catch {
      // Storage blocked — keep the in-memory id.
    }
  }, [functionalAllowed]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Read each new assistant reply aloud — only replies that arrive while the
  // panel is open, never anything already shown.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!open || !last || last.role !== "assistant" || !last.at || last.at <= lastSpokenAtRef.current) return;
    lastSpokenAtRef.current = last.at;
    speak(last.content);
  }, [messages, open, speak]);

  // A hard navigation to an excluded page closes the panel — never carry
  // an open chat over a payment/credential surface (WF-10).
  useEffect(() => {
    if (isChatExcludedOnPath(pathname)) {
      stopAll();
      setOpen(false);
    }
  }, [pathname, stopAll]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
      } else if (privacyOpen) {
        setPrivacyOpen(false);
      } else {
        stopAll();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, menuOpen, privacyOpen, stopAll]);

  // Grow the composer with its content, up to a few lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  if (isChatExcludedOnPath(pathname)) return null;

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    // Sending ends any dictation without letting it refill the input.
    if (voice.isListening) stopAll();
    setInput("");
    setRateLimited(false);
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: trimmed, at: Date.now() }]);
    setLoading(true);
    const result = await sendPublicChatMessage(trimmed, history, sessionIdRef.current);
    setLoading(false);
    if (result.error_code === "rate_limited") setRateLimited(true);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: result.response,
        verified: result.verified,
        sources: result.sources,
        at: Date.now(),
      },
    ]);
  }

  function clearConversation() {
    setMessages([]);
    setRateLimited(false);
    setMenuOpen(false);
  }

  function closePanel() {
    stopAll();
    setPrivacyOpen(false);
    setOpen(false);
  }

  function openPrivacy() {
    setMenuOpen(false);
    setPrivacyOpen(true);
  }

  function handleMic() {
    if (!voice.isListening) dictationBaseRef.current = input;
    voice.toggleListening();
  }

  function endSession() {
    clearConversation();
    sessionIdRef.current = newSessionId();
    storeSessionId(sessionIdRef.current);
    closePanel();
  }

  function downloadConversation() {
    const lines = messages.map((m) => {
      const who = m.role === "user" ? "You" : "Sema Guide";
      const time = m.at ? ` (${formatTime(m.at)})` : "";
      return `${who}${time}:\n${m.content}\n`;
    });
    const header = `Sema Guide conversation — ${new Date().toLocaleString()}\n\n`;
    const blob = new Blob([header + lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sema-guide-conversation.txt";
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  }

  const sections = starterSectionsForPath(pathname);
  const hasConversation = messages.length > 0;

  return (
    <>
      {/* Launcher. With a conversation in progress, the closed widget
          collapses to the "minimised" card so it can be resumed. */}
      {!open &&
        (hasConversation ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Resume Sema Guide conversation"
            className="fixed bottom-6 right-6 z-40 flex w-[240px] items-center gap-3 rounded-2xl border border-[#E8E9F2] bg-white py-2.5 pl-2.5 pr-3 text-left shadow-[0_8px_30px_rgba(31,35,64,0.14)] transition hover:-translate-y-0.5"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl" style={{ backgroundColor: "#474787" }}>
              <SemaAvatar size={44} />
            </span>
            <span className="flex flex-1 items-center gap-2 text-[14px] font-semibold text-[#1F2340]">
              Sema Guide
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            </span>
            <ChevronRight className="h-4 w-4 text-[#6B7280]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open Sema Guide"
            className="fixed bottom-6 right-6 z-40 grid h-16 w-16 place-items-center overflow-hidden rounded-[20px] border-[3px] border-white shadow-[0_6px_14px_rgba(31,35,64,0.18),0_16px_36px_rgba(47,44,128,0.28)] transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: "#474787" }}
          >
            <SemaAvatar size={58} />
          </button>
        ))}

      {open && (
        <>
          {/* Mobile scrim, dismissible by tapping outside the sheet. */}
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm sm:hidden"
            onClick={closePanel}
            aria-hidden
          />

          <aside
            role="dialog"
            aria-label="Sema Guide — Zoiko Sema AI assistant"
            aria-modal="true"
            className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-white font-[family-name:var(--font-inter)] sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100dvh-48px))] sm:w-[440px] sm:rounded-[22px] sm:border sm:border-[#E5E7F0] sm:shadow-[0_20px_60px_rgba(31,35,64,0.22)]"
          >
            {/* Header */}
            <div className="relative flex h-[72px] shrink-0 items-center gap-2 px-4 sm:h-[76px] sm:px-5" style={{ backgroundColor: INDIGO }}>
              <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-white/90" style={{ backgroundColor: "#474787" }}>
                <SemaAvatar size={40} />
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-[17px] font-semibold tracking-[-0.01em] text-white">Sema Guide</span>
                <span className="rounded-md border border-white/40 px-1.5 py-px text-[10.5px] font-semibold text-white/90">AI</span>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-white/90" title="Online">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                <span className="sr-only sm:not-sr-only">Online</span>
              </span>
              {voice.ttsAvailable && (
                <button
                  type="button"
                  onClick={voice.toggleMute}
                  aria-pressed={voice.muted}
                  aria-label={voice.muted ? "Unmute spoken replies" : "Mute spoken replies"}
                  title={voice.muted ? "Unmute spoken replies" : "Mute spoken replies"}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/90 transition hover:bg-white/10"
                >
                  {voice.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Sema Guide settings"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/90 transition hover:bg-white/10"
              >
                <MoreHorizontal className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close Sema Guide"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/90 transition hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden />
                  <div
                    role="menu"
                    className="absolute right-4 top-[calc(100%+8px)] z-20 w-[270px] rounded-2xl border border-[#E8E9F2] bg-white p-2 shadow-[0_16px_40px_rgba(31,35,64,0.18)]"
                  >
                    <p className="px-3 pb-1.5 pt-2 text-[13.5px] font-semibold text-[#1F2340]">Sema Guide settings</p>
                    <MenuItem icon={Download} label="Download conversation" onClick={downloadConversation} disabled={!hasConversation} />
                    <MenuItem icon={Trash2} label="Clear conversation" onClick={clearConversation} disabled={!hasConversation} danger />
                    <MenuItem icon={Cookie} label="Cookie Settings" onClick={openPrivacy} />
                    <MenuItem icon={ShieldCheck} label="Privacy & data" href="/privacy-data-protection" />
                    <div className="my-1.5 border-t border-[#F0F1F6]" />
                    <p className="px-3 pb-1 pt-1 text-[11px] font-medium uppercase tracking-wide text-[#9CA3AF]">Need a person?</p>
                    <MenuItem icon={HelpCircle} label="Get support" href="/customer-support" />
                    <MenuItem icon={UserRound} label="Talk to sales" href="/contact-sales" />
                    <MenuItem icon={LogIn} label="Sign in to Sema" href="https://meet.zoikosema.com/login" />
                    <div className="my-1.5 border-t border-[#F0F1F6]" />
                    <MenuItem icon={Power} label="End support session" onClick={endSession} danger />
                  </div>
                </>
              )}
            </div>

            {privacyOpen ? (
              <PrivacyPreferences onClose={() => setPrivacyOpen(false)} />
            ) : (
            <>
            {/* Conversation area */}
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-5">
              {consent.needsChoice && <ConsentNotice onManage={openPrivacy} />}

              {/* Welcome */}
              <div className="flex items-start gap-3">
                <SemaAvatar size={34} />
                <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-[#F6F7FB] px-4 py-3.5">
                  <p className="text-[13.5px] font-semibold leading-snug text-[#1F2340]">
                    Hello — I&apos;m Sema Guide, Zoiko Sema&apos;s AI support agent.
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#4B5068]">
                    I can answer questions, help you complete common tasks and point you to a person when needed.
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#8A8FA3]">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    AI responses may be inaccurate. Verify important information.
                  </p>
                </div>
              </div>

              {!hasConversation && !loading && (
                <div className="flex flex-col gap-3">
                  <h3 className="mt-1 text-[14.5px] font-semibold text-[#1F2340]">What would you like help with?</h3>
                  {sections.map((section) => (
                    <div key={section.label} className="flex flex-col gap-2">
                      <p className="text-[11.5px] font-medium text-[#6B7085]">{section.label}</p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {section.cards.map((card) => {
                          const Icon = ICONS[card.icon];
                          const className =
                            "flex min-w-0 items-center gap-3 rounded-xl border border-[#E8E9F2] bg-white px-3 py-2.5 text-left transition hover:border-[#C9CBE6] hover:bg-[#FAFAFE] hover:shadow-[0_4px_14px_rgba(47,44,128,0.08)]";
                          const body = (
                            <>
                              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} style={{ color: INDIGO }} />
                              <span className="min-w-0">
                                <span className="block truncate text-[12.5px] font-semibold text-[#1F2340]">{card.title}</span>
                                <span className="block truncate text-[11px] text-[#8A8FA3]">{card.subtitle}</span>
                              </span>
                            </>
                          );
                          return card.href ? (
                            <a key={card.title} href={card.href} className={className}>
                              {body}
                            </a>
                          ) : (
                            <button key={card.title} type="button" onClick={() => card.prompt && handleSend(card.prompt)} className={className}>
                              {body}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {messages.map((m, i) => (
                <ChatMessage key={i} turn={m} verified={m.verified} sources={m.sources} at={m.at} />
              ))}

              {loading && (
                <div className="flex items-start gap-3">
                  <SemaAvatar size={34} />
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-[#F6F7FB] px-4 py-3.5" aria-label="Sema Guide is typing">
                    {[0, 0.15, 0.3].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-[#A3A7BD]" style={{ animationDelay: `${d}s` }} />
                    ))}
                  </div>
                </div>
              )}

              {rateLimited && (
                <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12.5px] text-[#DC2626]">
                  You&apos;re sending messages too quickly. Please try again shortly.
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <div className="shrink-0 px-4 pb-3 pt-2 sm:px-5">
              <div className="flex items-end gap-2 rounded-2xl border border-[#E5E7F0] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(31,35,64,0.05)] focus-within:border-[#B9BBDF]">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => e.target.value.length <= 500 && setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(input);
                    }
                  }}
                  placeholder="Ask about Zoiko Sema…"
                  aria-label="Message Sema Guide"
                  disabled={loading}
                  rows={2}
                  maxLength={500}
                  className="min-h-[44px] flex-1 resize-none border-0 bg-transparent py-1 text-[13.5px] leading-snug text-[#1F2340] outline-none placeholder:text-[#9CA3AF]"
                />
                {voice.speechSupported && (
                  <button
                    type="button"
                    onClick={handleMic}
                    disabled={loading}
                    aria-pressed={voice.isListening}
                    aria-label={voice.isListening ? "Stop voice input" : "Speak your message"}
                    title={voice.isListening ? "Stop voice input" : "Speak your message"}
                    className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      voice.isListening
                        ? "bg-[#DC2626] text-white"
                        : "text-[#6B7085] hover:bg-[#F1F2F8] hover:text-[#2F2C80]"
                    }`}
                  >
                    {voice.isListening && <span className="absolute inset-0 animate-ping rounded-full bg-[#DC2626]/40" aria-hidden />}
                    {voice.isListening ? (
                      <Square className="relative h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Mic className="h-[18px] w-[18px]" strokeWidth={1.9} />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSend(input)}
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ backgroundColor: INDIGO }}
                >
                  <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.25} />
                </button>
              </div>
              <p
                role="status"
                aria-live="polite"
                className={`items-center gap-1.5 px-1 text-[11.5px] ${voice.status ? "mt-2 flex" : "sr-only"} ${
                  voice.isListening ? "text-[#DC2626]" : "text-[#6B7085]"
                }`}
              >
                {voice.isListening && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#DC2626]" aria-hidden />}
                {voice.status}
              </p>
              <p className="mt-2.5 flex items-center justify-between gap-3 px-1 text-[10.5px] leading-tight text-[#9CA3AF]">
                <span>Secure. Private. Your data is handled according to our privacy policy.</span>
                <a href="/privacy-data-protection" className="shrink-0 font-medium text-[#3B4BC8] hover:underline">
                  How your data is handled
                </a>
              </p>
            </div>
            </>
            )}
          </aside>
        </>
      )}
    </>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  href,
  danger,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  const className = `flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] transition disabled:cursor-not-allowed disabled:opacity-40 ${
    danger ? "text-[#DC2626] hover:bg-[#FEF2F2]" : "text-[#3A3F58] hover:bg-[#F5F6FB]"
  }`;
  const content = (
    <>
      <Icon className={`h-4 w-4 shrink-0 ${danger ? "" : "text-[#6B7085]"}`} strokeWidth={1.75} />
      <span className="flex-1">{label}</span>
      {!onClick && <ChevronRight className="h-3.5 w-3.5 text-[#B0B4C6]" />}
    </>
  );
  if (href) {
    return (
      <a role="menuitem" href={href} className={className}>
        {content}
      </a>
    );
  }
  return (
    <button role="menuitem" type="button" onClick={onClick} disabled={disabled} className={className}>
      {content}
    </button>
  );
}
