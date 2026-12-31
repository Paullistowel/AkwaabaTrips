import { reviewAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

export default async function ReviewsPage() {
  await requireUser("admin");
  const [reviews, properties] = await Promise.all([
    query<{ id: number; author: string; rating: number; body: string; source: string; verified: boolean; property: string | null }>("select r.*, p.name as property from reviews r left join properties p on p.id = r.property_id order by r.created_at desc"),
    query<{ id: number; name: string }>("select id, name from properties where not is_sample order by name"),
  ]);
  return (
    <>
      <Title>Reviews and testimonials</Title>
      <div className="grid items-start gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel>{reviews.length ? <ul className="divide-y divide-mist">{reviews.map((r) => <li key={r.id} className="py-4 first:pt-0"><p className="font-semibold">{r.author}, {r.rating} out of 5 <span className="font-normal text-graphite/80">for {r.property ?? "the agency"}</span></p><p className="mt-1">{r.body}</p><p className="mt-1 text-sm text-graphite/80">{r.source || "No source recorded"}. {r.verified ? "Published." : "Hidden until verified."}</p><ActionForm action={reviewAction} className="mt-2 flex flex-wrap gap-2"><input type="hidden" name="review" value={r.id} /><Submit tone="quiet" name="do" value="toggle">{r.verified ? "Hide" : "Verify and publish"}</Submit><Submit tone="danger" name="do" value="delete" confirm="Remove this review?">Remove</Submit></ActionForm></li>)}</ul> : <p className="text-graphite/80">No reviews yet. The website shows none until you add a genuine one.</p>}</Panel>
        <Panel title="Add a review" note="Only add reviews from real customers, with their permission."><ActionForm action={reviewAction} reset className="grid gap-3">
          <label className={label}>About<select name="property" className={input}><option value="">Akwaaba Trips (homepage testimonial)</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className={label}>Customer name<input name="author" required className={input} /></label><label className={label}>Rating<select name="rating" defaultValue="5" className={input}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className={label}>Review<textarea name="body" rows={4} required className={input} /></label><label className={label}>Source, for example a booking reference<input name="source" className={input} /></label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="verified" className="size-4 accent-midnight" />I have verified this review. Publish it.</label><div><Submit>Add review</Submit></div></ActionForm></Panel>
      </div>
    </>
  );
}
