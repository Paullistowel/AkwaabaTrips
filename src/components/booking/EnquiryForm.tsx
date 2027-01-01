"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Button, buttonClass } from "@/components/ui/Button";

type Props = {
  service: string;
  search?: Record<string, string | number>;
  packageCategory?: string;
  showBudget?: boolean;
  messageLabel?: string;
  messagePlaceholder?: string;
  submitLabel?: string;
};

/** The confirmation replaces the form, so bring it into view wherever the page was. */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: "start" });

const labelCls = "block text-sm font-semibold text-midnight";
const inputCls =
  "mt-1.5 block w-full rounded-xl border bg-white px-4 py-3 text-[0.95rem] font-medium text-midnight placeholder:text-graphite/50 transition focus:border-midnight/60 focus:outline-none focus:ring-4 focus:ring-gold/20";

export function EnquiryForm({ service, search, packageCategory, showBudget, messageLabel = "Anything else we should know?", messagePlaceholder = "Flexibility on dates, special requests, questions…", submitLabel = "Send request" }: Props) {
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      service,
      search,
      packageCategory,
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      contactPreference: fd.get("contactPreference"),
      budget: fd.get("budget") ?? "",
      message: fd.get("message"),
      consent: fd.get("consent") === "on",
      company: fd.get("company"),
    };
    setStatus("sending");
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFields(json.fields ?? {});
        setError(json.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        // The fields can be a screen above the button, so go to the first one that needs attention.
        requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid]")?.focus());
        return;
      }
      setReference(json.reference);
      setStatus("done");
    } catch {
      setError("We couldn't reach our servers. Check your connection and try again.");
      setStatus("error");
    }
  }

  const id = (n: string) => `${uid}-${n}`;
  const fieldErr = (n: string) =>
    fields[n] ? (
      <p id={`${id(n)}-err`} className="mt-1.5 text-xs font-medium text-red-600">
        {fields[n]}
      </p>
    ) : null;
  const errProps = (n: string) => (fields[n] ? { "aria-invalid": true, "aria-describedby": `${id(n)}-err` } : {});
  const border = (n: string) => (fields[n] ? "border-red-500/70" : "border-mist");

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "done" ? (
        <motion.div key="done" ref={reveal} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="scroll-mt-24 rounded-[1.25rem] bg-white p-5 ring-1 ring-mist sm:p-12 lg:scroll-mt-28" role="status">
          <CheckCircle2 className="check-draw size-12 text-gold" strokeWidth={1.4} />
          <h2 className="mt-4 font-display text-3xl text-midnight sm:mt-6 sm:text-4xl">Request received</h2>
          <p className="mt-3 max-w-lg text-graphite/75 sm:mt-4">
            This is a booking request, not a confirmed reservation. {site.name} will check availability and prices, then contact you. Nothing has been booked or charged.
          </p>
          <div className="mt-5 flex flex-col rounded-xl bg-ivory px-5 py-4 sm:mt-8 sm:inline-flex sm:px-6 ring-1 ring-mist">
            <span className="text-sm font-semibold text-graphite/75">Your booking reference</span>
            <span className="mt-1 font-mono text-lg font-semibold tracking-wider sm:text-xl text-midnight">{reference}</span>
          </div>
          <p className="mt-4 text-sm text-graphite/75">Keep this reference. You can check progress at any time with it and your email address.</p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Link href={`/account?ref=${reference}`} className={buttonClass("navy", "lg")}>Track this booking</Link>
            {whatsappLink() && (
              <a href={whatsappLink(`Hello ${site.name}, my booking reference is ${reference}.`)!} target="_blank" rel="noopener noreferrer" className={buttonClass("outline-dark", "lg")}>
                <WhatsAppIcon className="size-4" /> Continue on WhatsApp
              </a>
            )}
            <Link href="/" className={buttonClass("outline-dark", "lg")}>Back to home</Link>
          </div>
        </motion.div>
      ) : (
        <motion.form key="form" exit={{ opacity: 0, y: -12 }} onSubmit={onSubmit} noValidate className="relative rounded-[1.25rem] bg-white p-4 ring-1 ring-mist sm:p-10">
          <h2 className="font-display text-2xl text-midnight sm:text-4xl">Your details</h2>
          <p className="mt-1 text-sm text-graphite/75 sm:mt-2">We&apos;ll use these only to respond to this request.</p>

          <div className="mt-4 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5">
            <div className="sm:col-span-2">
              <label htmlFor={id("name")} className={labelCls}>Full name</label>
              <input id={id("name")} name="name" autoComplete="name" required className={`${inputCls} ${border("name")}`} placeholder="As shown on your ID" {...errProps("name")} />
              {fieldErr("name")}
            </div>
            <div>
              <label htmlFor={id("email")} className={labelCls}>Email</label>
              <input id={id("email")} name="email" type="email" inputMode="email" autoCapitalize="none" autoComplete="email" required className={`${inputCls} ${border("email")}`} placeholder="you@example.com" {...errProps("email")} />
              {fieldErr("email")}
            </div>
            <div>
              <label htmlFor={id("phone")} className={labelCls}>Phone / WhatsApp</label>
              <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={`${inputCls} ${border("phone")}`} placeholder="+233 …" {...errProps("phone")} />
              {fieldErr("phone")}
            </div>

            <fieldset className="sm:col-span-2">
              <legend className={labelCls}>Preferred way to contact you</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:flex">
                {[
                  ["email", "Email"],
                  ["phone", "Phone call"],
                  ["whatsapp", "WhatsApp"],
                ].map(([v, l], i) => (
                  <label key={v} className="cursor-pointer">
                    <input type="radio" name="contactPreference" value={v} defaultChecked={i === 0} className="peer sr-only" />
                    <span className="flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-mist px-2 text-sm max-[359px]:text-xs sm:px-4 font-semibold text-graphite/75 transition peer-checked:border-midnight peer-checked:bg-midnight peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-gold">
                      {l}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {showBudget && (
              <div className="sm:col-span-2">
                <label htmlFor={id("budget")} className={labelCls}>Approximate budget <span className="normal-case tracking-normal text-graphite/45">(optional)</span></label>
                <input id={id("budget")} name="budget" className={`${inputCls} border-mist`} placeholder="In cedis, for the whole trip" />
              </div>
            )}

            <div className="sm:col-span-2">
              <label htmlFor={id("message")} className={labelCls}>{messageLabel}</label>
              <textarea id={id("message")} name="message" rows={3} maxLength={2000} className={`${inputCls} min-h-24 resize-y sm:min-h-36 ${border("message")}`} placeholder={messagePlaceholder} />
              {fieldErr("message")}
            </div>

            {/* Honeypot: hidden from people, visible to naive bots */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
            </div>

            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-graphite/75">
                <input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-midnight" {...errProps("consent")} />
                <span>
                  I agree that {site.name} may contact me about this request and store my details as described in the{" "}
                  <Link href="/legal/privacy" className="font-semibold text-midnight underline underline-offset-2">privacy policy</Link>.
                </span>
              </label>
              {fieldErr("consent")}
            </div>
          </div>

          {status === "error" && error && (
            <p role="alert" className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle className="size-4 shrink-0" /> {error}
            </p>
          )}

          <Button type="submit" variant="navy" size="lg" loading={status === "sending"} className="mt-5 w-full sm:mt-8 sm:w-auto">
            {status === "sending" ? "Sending…" : submitLabel}
          </Button>
          <p className="mt-3 text-xs text-graphite/75">No payment is taken on this website.</p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
