import { PhotoInput } from "@/components/admin/PhotoInput";
import Image from "next/image";
import { saveDestinationAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { getDestinations, getRegions } from "@/lib/server/catalog";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

export default async function AdminDestinationsPage() {
  await requireUser("admin");
  const [destinations, regions] = await Promise.all([getDestinations(), getRegions()]);
  return (
    <>
      <Title>Destinations</Title>
      <div className="grid gap-5 xl:grid-cols-2">
        {[...destinations, null].map((d) => (
          <Panel key={d?.slug ?? "new"} title={d?.name ?? "Add a destination"}>
            <ActionForm action={saveDestinationAction} reset={!d} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="slug" value={d?.slug ?? ""} />
              {d?.image_src && <span className="relative block aspect-[16/9] overflow-hidden rounded-md bg-mist sm:col-span-2"><Image src={d.image_src} alt={d.image_alt ?? ""} fill sizes="500px" className="object-cover" /></span>}
              <label className={label}>Name<input name="name" required defaultValue={d?.name} className={input} /></label>
              <label className={label}>Region<select name="region" defaultValue={d?.region_slug} className={input}>{regions.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select></label>
              <label className={`${label} sm:col-span-2`}>Short line<input name="descriptor" maxLength={120} defaultValue={d?.descriptor} className={input} /></label>
              <label className={`${label} sm:col-span-2`}>Introduction<textarea name="intro" rows={3} required defaultValue={d?.intro} className={input} /></label>
              <label className={`${label} sm:col-span-2`}>Highlights, one per line<textarea name="highlights" rows={3} defaultValue={d?.highlights.join("\n")} className={input} /></label>
              <label className={label}>{d ? "Replace photo" : "Photo"}<PhotoInput name="photo" required={!d} className={input} /></label>
              <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="featured" defaultChecked={d?.featured} className="size-4 accent-midnight" />Feature on the homepage</label>
              <div className="sm:col-span-2"><Submit>{d ? "Save" : "Add destination"}</Submit></div>
            </ActionForm>
          </Panel>
        ))}
      </div>
    </>
  );
}
