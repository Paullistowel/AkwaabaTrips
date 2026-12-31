import Link from "next/link";
import type { ReactNode } from "react";
import { phoneLinks, site, whatsappLink } from "@/lib/site";

/** Only this website's pages and the agency's own published contact details become links. */
function safeHref(href: string) {
  if (/^\/(?![/\\])[^\s\\]*$/.test(href)) return href;
  const { email } = site.contact;
  if (email && href === `mailto:${email}`) return href;
  if (phoneLinks.some((p) => p.href === href)) return href;
  const wa = whatsappLink();
  return wa && href === wa ? href : null;
}

function inline(text: string, onNavigate: () => void): ReactNode[] {
  return text.split(/(\[[^\]\n]+\]\([^)\s]+\)|\*\*[^*\n]+\*\*)/g).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = safeHref(link[2]);
      const look = "font-semibold text-midnight underline decoration-gold decoration-2 underline-offset-[3px]";
      if (!href) return link[1];
      return href.startsWith("/") ? <Link key={i} href={href} onClick={onNavigate} className={look}>{link[1]}</Link> : <a key={i} href={href} className={look}>{link[1]}</a>;
    }
    return part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={i}>{inline(part.slice(2, -2), onNavigate)}</strong> : part;
  });
}

/** Shows the small part of Markdown the assistant uses. Everything else stays plain text. */
export function RichText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const bullet = raw.match(/^\s*[-*•]\s+(.*)$/);
    const last = blocks.at(-1);
    if (!raw.trim()) { if (last?.lines.length) blocks.push({ list: false, lines: [] }); continue; }
    if (last && (last.list === Boolean(bullet) || !last.lines.length)) { last.list = Boolean(bullet); last.lines.push(bullet ? bullet[1] : raw); }
    else blocks.push({ list: Boolean(bullet), lines: [bullet ? bullet[1] : raw] });
  }
  return (
    <div className="space-y-2.5 break-words">
      {blocks.filter((b) => b.lines.length).map((b, i) => b.list
        ? <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-graphite/50">{b.lines.map((l, j) => <li key={j}>{inline(l, onNavigate)}</li>)}</ul>
        : <p key={i} className="whitespace-pre-line">{inline(b.lines.join("\n"), onNavigate)}</p>)}
    </div>
  );
}
