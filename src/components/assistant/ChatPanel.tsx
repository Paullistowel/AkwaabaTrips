"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, RotateCcw, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useConsent } from "@/lib/consent";
import { helpTopics, MAX_QUESTION, type ChatEvent, type ChatMessage } from "@/lib/help";
import { RichText } from "./RichText";

type Item = ChatMessage & { failed?: boolean };
const KEY = "at_chat";
const KEEP_MS = 30 * 86_400_000;

function restore(): Item[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && Date.now() - saved.at < KEEP_MS && Array.isArray(saved.items))
      return saved.items.filter((m: Item) => (m?.role === "user" || m?.role === "assistant") && typeof m.text === "string");
  } catch { /* unreadable: start fresh */ }
  return [];
}

/** What the server needs: recent turns, starting with a question. Failed replies are left out. */
function toSend(items: Item[]): ChatMessage[] {
  const recent = items.filter((m) => m.text && !m.failed).slice(-12);
  while (recent[0]?.role === "assistant") recent.shift();
  return recent.map(({ role, text }) => ({ role, text: text.slice(0, role === "user" ? MAX_QUESTION : 6000) }));
}

export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const page = usePathname();
  const consent = useConsent();
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [live, setLive] = useState<boolean | null>(null);
  const abort = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const restored = useRef(false);
  const busy = status !== null;

  // The conversation outlives this page only when the visitor accepted cookies.
  useEffect(() => {
    if (consent === undefined) return;
    if (consent !== "all") { localStorage.removeItem(KEY); restored.current = true; return; }
    if (!restored.current) {
      restored.current = true;
      const saved = restore();
      if (saved.length) { setItems((now) => (now.length ? now : saved)); return; }
    }
    if (busy) return;
    if (items.length) localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), items: items.slice(-30) }));
    else localStorage.removeItem(KEY);
  }, [consent, items, busy]);

  useEffect(() => {
    if (!open) return;
    fetch("/api/chat").then((r) => r.json()).then((r) => setLive(Boolean(r.live))).catch(() => setLive(false));
    // On a phone, focusing the field would open the keyboard over the suggestions.
    (matchMedia("(pointer: fine)").matches ? input.current ?? panel.current : panel.current)?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, onClose]);

  useEffect(() => { if (pinned.current && log.current) log.current.scrollTop = log.current.scrollHeight; }, [items, status, open]);
  useEffect(() => () => abort.current?.abort(), []);

  const reply = (text: string, failed = false) => setItems((all) => {
    const last = all.at(-1);
    return last?.role === "assistant" ? [...all.slice(0, -1), { role: "assistant", text: last.text ? `${last.text}\n\n${text}` : text, failed }] : [...all, { role: "assistant", text, failed }];
  });

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    pinned.current = true;
    const history: Item[] = [...items, { role: "user", text }];
    setItems(history);
    setDraft("");
    setStatus("Thinking");
    const controller = new AbortController();
    abort.current = controller;
    let got = "";
    const offline = () => { setLive(false); reply("I can't answer typed questions right now. Please [send your question to the team](/enquire?service=general).", true); };
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: toSend(history), page }), signal: controller.signal });
      if (!res.ok || !res.body) {
        const { error } = await res.json().catch(() => ({ error: "" }));
        if (error === "offline") offline();
        else reply(error || "Something went wrong. Please try again.", true);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let ended = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const e = JSON.parse(line) as ChatEvent;
          if (e.t === "text") {
            got += e.v;
            setStatus("");
            setItems([...history, { role: "assistant", text: got }]);
          } else {
            if (e.t === "status") setStatus(e.v);
            if (e.t === "error") reply(e.v, true);
            if (e.t === "offline") offline();
            if (e.t !== "status") ended = true;
          }
        }
      }
      if (!ended) reply("The connection dropped before the answer was finished. Please ask again.", true);
    } catch {
      if (!controller.signal.aborted) reply("I couldn't connect. Please check your internet connection and try again.", true);
    } finally {
      if (abort.current === controller) { abort.current = null; setStatus(null); }
    }
  }

  function stop() { abort.current?.abort(); abort.current = null; setStatus(null); }
  function clear() { stop(); setItems([]); (input.current ?? panel.current)?.focus(); }
  const showTopic = (t: (typeof helpTopics)[number]) => { pinned.current = true; setItems((all) => [...all, { role: "user", text: t.q }, { role: "assistant", text: t.a }]); };
  // On a phone the panel covers the page, so following a link has to close it.
  const navigated = () => { if (matchMedia("(max-width: 639px)").matches) onClose(); };
  const iconButton = "grid size-11 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-gold";
  const unasked = helpTopics.filter((t) => !items.some((m) => m.text === t.q));

  return (
    <div
      ref={panel} role="dialog" aria-label="Akwaaba assistant" tabIndex={-1} hidden={!open}
      className="chat-in fixed inset-0 z-[60] flex h-dvh flex-col overflow-hidden bg-white text-graphite outline-none [&[hidden]]:hidden sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(40rem,calc(100dvh-7rem))] sm:w-[25rem] sm:rounded-2xl sm:shadow-[0_30px_80px_-20px_rgba(6,21,46,0.55)] sm:ring-1 sm:ring-midnight/10"
    >
      <header className="flex items-center gap-1 bg-midnight py-3 pl-5 pr-2 text-white">
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl leading-tight">Akwaaba assistant</p>
          <p className="text-xs text-white/70">{live === false ? "Answers to common questions" : "AI answers about our trips, stays and flights"}</p>
        </div>
        {items.length > 0 && <button type="button" onClick={clear} aria-label="Start a new conversation" title="Start a new conversation" className={iconButton}><RotateCcw className="size-[1.1rem]" aria-hidden /></button>}
        <button type="button" onClick={onClose} aria-label="Close" className={iconButton}><X className="size-5" aria-hidden /></button>
      </header>

      <div
        ref={log} role="log" aria-label="Conversation" aria-busy={busy} tabIndex={0}
        onScroll={(e) => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }}
        className="flex-1 space-y-4 overflow-y-auto overscroll-contain bg-ivory px-4 py-5 text-[0.95rem] leading-relaxed -outline-offset-2"
      >
        <p>Akwaaba! {live === false ? "Choose a question below, or send yours to our team." : "What would you like to know about travelling or staying in Ghana with us?"}</p>
        {items.map((m, i) => m.role === "user"
          ? <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-midnight px-4 py-2.5 text-white"><span className="sr-only">You: </span>{m.text}</p>
          : <div key={i} className="max-w-[92%] rounded-2xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-midnight/10"><span className="sr-only">Assistant: </span><RichText text={m.text} onNavigate={navigated} /></div>)}
        {status && <p className="chat-status text-sm text-graphite/80">{status}</p>}
        {!busy && (items.length === 0 || live === false) && unasked.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Common questions">
            {unasked.map((t) => <li key={t.q}><button type="button" onClick={() => showTopic(t)} className="min-h-10 rounded-full border border-midnight/20 bg-white px-4 py-2 text-left text-sm font-semibold text-midnight transition hover:border-midnight focus-visible:outline-2">{t.q}</button></li>)}
          </ul>
        )}
      </div>

      <div className="border-t border-midnight/10 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {live === false ? (
          <Link href="/enquire?service=general" onClick={navigated} className="flex min-h-12 items-center justify-center rounded-full bg-gold px-5 text-sm font-semibold text-midnight transition hover:bg-gold-warm">Send a question to our team</Link>
        ) : (
          <>
            <form onSubmit={(e) => { e.preventDefault(); ask(draft); }} className="flex items-end gap-2">
              <label htmlFor="chat-question" className="sr-only">Your question</label>
              <textarea
                id="chat-question" ref={input} rows={1} maxLength={MAX_QUESTION} value={draft} placeholder="Ask a question" enterKeyHint="send"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(draft); } }}
                className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-2xl border border-midnight/25 bg-white px-4 py-[0.7rem] text-base text-midnight outline-none placeholder:text-graphite/70 focus:border-midnight focus:ring-2 focus:ring-gold/60"
              />
              {busy
                ? <button type="button" onClick={stop} aria-label="Stop answering" className="grid size-12 shrink-0 place-items-center rounded-full bg-midnight text-white focus-visible:outline-2 focus-visible:outline-offset-2"><Square className="size-4 fill-current" aria-hidden /></button>
                : <button type="submit" disabled={!draft.trim()} aria-label="Send" className="grid size-12 shrink-0 place-items-center rounded-full bg-gold text-midnight transition hover:bg-gold-warm focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-45"><ArrowUp className="size-5" aria-hidden /></button>}
            </form>
            <p className="mt-2 text-xs leading-snug text-graphite/80">AI can make mistakes, and only our team can confirm a booking. Don&apos;t share card or ID numbers. <Link href="/legal/cookies#assistant" onClick={navigated} className="underline underline-offset-2">How your chat is used</Link></p>
          </>
        )}
      </div>
    </div>
  );
}
