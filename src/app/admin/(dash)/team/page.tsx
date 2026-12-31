import { teamAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

export default async function TeamPage() {
  const me = await requireUser("admin");
  const users = await query<{ id: number; name: string; email: string; role: string; active: boolean }>("select id, name, email, role, active from users order by name");
  return (
    <>
      <Title>Team</Title>
      <div className="grid items-start gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel><ul className="divide-y divide-mist">{users.map((u) => <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span><strong>{u.name}</strong> ({u.role}){!u.active && ", deactivated"}<span className="block text-sm text-graphite/80">{u.email}</span></span>{u.id !== me.id && <ActionForm action={teamAction}><input type="hidden" name="user" value={u.id} /><Submit tone={u.active ? "danger" : "quiet"} name="do" value="toggle">{u.active ? "Deactivate" : "Reactivate"}</Submit></ActionForm>}</li>)}</ul></Panel>
        <Panel title="Add a colleague" note="Staff handle bookings. Administrators also manage listings, prices, team and settings."><ActionForm action={teamAction} reset className="grid gap-3">
          <label className={label}>Name<input name="name" required className={input} /></label><label className={label}>Email<input name="email" type="email" required className={input} /></label><label className={label}>Temporary password, at least 10 characters<input name="password" type="password" minLength={10} required autoComplete="new-password" className={input} /></label>
          <label className={label}>Role<select name="role" className={input}><option value="staff">Staff</option><option value="admin">Administrator</option></select></label><div><Submit>Add colleague</Submit></div></ActionForm></Panel>
      </div>
    </>
  );
}
