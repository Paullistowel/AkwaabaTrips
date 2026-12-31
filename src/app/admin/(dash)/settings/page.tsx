import { settingsAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { assistantModel, assistantOn, dailyLimit, hasCredentials } from "@/lib/server/assistant";
import { query } from "@/lib/server/db";
import { site } from "@/lib/site";
import { ActionForm, Submit } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

export default async function SettingsPage() {
  await requireUser("admin");
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from properties where is_sample");
  const on = await assistantOn();
  const connected = hasCredentials();
  const [used] = await query<{ questions: number; month: number }>("select coalesce(sum(questions) filter (where day = current_date), 0)::int as questions, coalesce(sum(questions), 0)::int as month from assistant_usage where day > current_date - 30");
  const contact: [string, string, string][] = [["Phone", site.contact.phone, "NEXT_PUBLIC_CONTACT_PHONE"], ["WhatsApp", site.contact.whatsapp, "NEXT_PUBLIC_CONTACT_WHATSAPP"], ["Email", site.contact.email, "NEXT_PUBLIC_CONTACT_EMAIL"], ["Address", site.contact.address, "NEXT_PUBLIC_CONTACT_ADDRESS"], ["Hours", site.contact.hours, "NEXT_PUBLIC_CONTACT_HOURS"]];
  return (
    <>
      <Title>Settings</Title>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="Sample apartments" note="Labelled examples that show how listings look. Remove them before you open to customers.">
          <p className="mb-4">{n ? `${n} sample apartments are on the website.` : "No sample apartments are on the website."}</p>
          <ActionForm action={settingsAction}>{n ? <Submit tone="danger" name="do" value="samples-remove" confirm="Remove every sample apartment?">Remove samples</Submit> : <Submit tone="quiet" name="do" value="samples-load">Add samples</Submit>}</ActionForm>
        </Panel>
        <Panel title="AI assistant" note="Answers visitors' questions in the help panel on every page. Conversations are not stored.">
          <dl className="mb-4 divide-y divide-mist">
            {[["Status", !on ? "Switched off" : connected ? "Answering questions" : "Not connected: showing written answers only"], ["Questions today", `${used.questions} of ${dailyLimit()}`], ["Last 30 days", String(used.month)], ["Model", assistantModel()]].map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-3 py-2.5"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          {!connected && <p className="mb-4 text-sm">To connect it, set ANTHROPIC_API_KEY in the server environment and restart the website.</p>}
          <ActionForm action={settingsAction}><Submit tone="quiet" name="do" value={on ? "assistant-off" : "assistant-on"}>{on ? "Switch off AI answers" : "Switch on AI answers"}</Submit></ActionForm>
        </Panel>
        <Panel title="Contact details" note="Set in src/lib/site.ts, or in the server environment. Empty ones are hidden from customers."><dl className="divide-y divide-mist">{contact.map(([k, v, env]) => <div key={k} className="flex flex-wrap justify-between gap-3 py-2.5"><dt>{k}</dt><dd className={v ? "font-semibold" : "font-mono text-sm text-graphite/80"}>{v || env}</dd></div>)}</dl></Panel>
      </div>
    </>
  );
}
