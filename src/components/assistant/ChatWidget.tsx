"use client";

import dynamic from "next/dynamic";
import { MessageCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { site, whatsappLink } from "@/lib/site";

const whatsapp = whatsappLink(`Hello ${site.name}, I have a question.`);
const look = "inline-flex h-12 items-center rounded-full sm:h-13 bg-midnight text-sm font-semibold text-white shadow-[0_12px_32px_-10px_rgba(6,21,46,0.7)] ring-1 ring-white/20 transition-colors duration-300 hover:bg-graphite focus-visible:outline-2 focus-visible:outline-offset-3";

const ChatPanel = dynamic(() => import("./ChatPanel").then((m) => m.ChatPanel), { ssr: false });

/** WhatsApp and help buttons on every public page. The panel itself loads the first time it is opened. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  /** On phones the buttons would cover the first screen and the fields being filled in, so they wait for a scroll and step aside while typing. */
  const [away, setAway] = useState(true);
  useEffect(() => {
    const check = () => setAway(scrollY < 160 || !!document.activeElement?.matches("main :is(input:not([type=checkbox], [type=radio]), select, textarea)"));
    check();
    addEventListener("scroll", check, { passive: true });
    document.addEventListener("focusin", check);
    document.addEventListener("focusout", check);
    return () => { removeEventListener("scroll", check); document.removeEventListener("focusin", check); document.removeEventListener("focusout", check); };
  }, []);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => { setOpen(false); requestAnimationFrame(() => button.current?.focus({ preventScroll: true })); }, []);
  return (
    <>
      <div className={`chat-button fixed right-4 z-40 flex items-center gap-2 transition-[bottom,opacity,translate,visibility] duration-300 ease-premium sm:right-6 ${open ? "invisible" : ""} ${away ? "max-sm:invisible max-sm:translate-y-4 max-sm:opacity-0" : ""}`}>
        {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="WhatsApp" className={`${look} w-12 justify-center sm:w-13`}><WhatsAppIcon className="size-6 text-[#25d366]" /></a>}
        <button ref={button} type="button" aria-expanded={open} aria-haspopup="dialog" aria-label="Ask us" onClick={() => { setLoaded(true); setOpen(true); }} className={`${look} w-12 justify-center sm:w-auto sm:gap-2.5 sm:pl-4 sm:pr-5`}>
          <MessageCircle className="size-5 text-gold" strokeWidth={1.8} aria-hidden /> <span className="max-sm:hidden">Ask us</span>
        </button>
      </div>
      {loaded && <ChatPanel open={open} onClose={close} />}
    </>
  );
}
