import { settingsAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { site } from "@/lib/site";
import { ActionForm, Submit } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

export default async function SettingsPage() {
  await requireUser("admin");
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from properties where is_sample");
  const contact: [string, string, string][] = [["Phone", site.contact.phone, "NEXT_PUBLIC_CONTACT_PHONE"], ["WhatsApp", site.contact.whatsapp, "NEXT_PUBLIC_CONTACT_WHATSAPP"], ["Email", site.contact.email, "NEXT_PUBLIC_CONTACT_EMAIL"], ["Address", site.contact.address, "NEXT_PUBLIC_CONTACT_ADDRESS"], ["Hours", site.contact.hours, "NEXT_PUBLIC_CONTACT_HOURS"]];
  return (
    <>
      <Title>Settings</Title>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="Sample apartments" note="Labelled examples that show how listings look. Remove them before you open to customers.">
          <p className="mb-4">{n ? `${n} sample apartments are on the website.` : "No sample apartments are on the website."}</p>
          <ActionForm action={settingsAction}>{n ? <Submit tone="danger" name="do" value="samples-remove" confirm="Remove every sample apartment?">Remove samples</Submit> : <Submit tone="quiet" name="do" value="samples-load">Add samples</Submit>}</ActionForm>
        </Panel>
        <Panel title="Contact details" note="Set in the server environment. Empty ones are hidden from customers."><dl className="divide-y divide-mist">{contact.map(([k, v, env]) => <div key={k} className="flex flex-wrap justify-between gap-3 py-2.5"><dt>{k}</dt><dd className={v ? "font-semibold" : "font-mono text-sm text-graphite/80"}>{v || env}</dd></div>)}</dl></Panel>
      </div>
    </>
  );
}
