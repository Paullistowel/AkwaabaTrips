import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { startStub, type Reply } from "./claude-stub";

let ip = "1.1.1.1";
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": ip }) }));

import { GET, POST } from "@/app/api/chat/route";
import { enquirySchema, type EnquiryInput } from "@/lib/booking";
import { assistantTools, instructions } from "@/lib/server/assistant";
import { createBooking } from "@/lib/server/bookings";
import { query } from "@/lib/server/db";

let script: Reply[] = [];
let stub: Awaited<ReturnType<typeof startStub>>;
const lookup = async (name: string, input: unknown, from = "9.9.9.9") => {
  const tool = assistantTools(from).find((t) => t.name === name)!;
  return JSON.parse((await tool.run(tool.parse(input) as never)) as string);
};
const post = (body: unknown, headers = {}) => POST(new NextRequest("http://localhost/api/chat", { method: "POST", body: JSON.stringify(body), headers }));
const ask = (text: string, extra = {}) => post({ messages: [{ role: "user", text }], ...extra });
const events = async (r: Response) => (await r.text()).trim().split("\n").map((l) => JSON.parse(l) as { t: string; v?: string });

beforeAll(async () => {
  stub = await startStub(() => script.shift() ?? { text: "Hello" });
  process.env.ANTHROPIC_BASE_URL = stub.url;
  process.env.ANTHROPIC_API_KEY = "test-key";
});
afterAll(() => stub.close());
beforeEach(() => { ip = `10.0.0.${Math.floor(Math.random() * 1e6)}`; script = []; stub.requests.length = 0; });

describe("lookups", () => {
  it("finds stays by city, region or area and labels samples", async () => {
    const near = await lookup("search_stays", { category: "apartment", place: "ayeduase" });
    expect(near.total).toBeGreaterThan(0);
    for (const s of near.stays) expect(s).toMatchObject({ area: "Ayeduase", sample_listing: true, url: `/apartments/${s.slug}` });
    expect((await lookup("search_stays", { category: "hotel", place: "Kumasi" })).stays.every((s: { city: string }) => s.city === "Kumasi")).toBe(true);
    expect((await lookup("search_stays", { place: "Ashanti Region" })).total).toBeGreaterThan(0);
    expect(await lookup("search_stays", { place: "Paris" })).toMatchObject({ total: 0 });
  });
  it("never reveals hidden listings", async () => {
    const hidden = await query<{ slug: string; category: string; name: string }>("select slug, category, name from properties where listing_status <> 'approved'");
    for (const h of hidden) {
      expect(await lookup("get_stay", { category: h.category, slug: h.slug })).toHaveProperty("error");
      expect((await lookup("search_stays", { text: h.name })).stays.map((s: { slug: string }) => s.slug)).not.toContain(h.slug);
    }
  });
  it("never passes an amount to the assistant", async () => {
    const [p] = await query<{ slug: string }>("update properties set price_per_night = 98765 where slug = (select slug from properties where category = 'apartment' and listing_status = 'approved' limit 1) returning slug");
    await query("insert into transfer_rates(vehicle_id, airport_slug, area, price) select id, 'accra', 'Osu', 98765 from vehicles limit 1");
    const all = [await lookup("search_stays", { category: "apartment" }), await lookup("get_stay", { category: "apartment", slug: p.slug }), await lookup("get_transfers", {})];
    expect(JSON.stringify(all)).not.toMatch(/98765|GHS|GH₵/);
    expect(all[1].rate).toBe("on request");
  });
  it("respects dates that are taken", async () => {
    const [p] = await query<{ id: number; slug: string; name: string }>("select id, slug, name from properties where category = 'apartment' and listing_status = 'approved' limit 1");
    await query("insert into availability_blocks(property_id, start_date, end_date) values ($1,'2090-01-02','2090-01-05')", [p.id]);
    const on = async (check_in: string, check_out: string) => (await lookup("search_stays", { text: p.name, check_in, check_out })).stays.map((s: { slug: string }) => s.slug);
    expect(await on("2090-01-03", "2090-01-04")).not.toContain(p.slug);
    expect(await on("2090-01-05", "2090-01-06")).toContain(p.slug);
  });
  it("reports flights, transfers and places from the database", async () => {
    const f = await lookup("get_flights", {});
    expect(f).toMatchObject({ international: "unavailable", flight_enquiries: "open" });
    expect(f.airports).toHaveLength(8);
    expect((await lookup("get_transfers", {})).vehicles.length).toBeGreaterThan(0);
    expect(await lookup("get_places", { place: "cape coast" })).toMatchObject({ url: "/destinations/cape-coast" });
    expect((await lookup("get_places", {})).regions).toHaveLength(16);
  });
  it("shows a booking only with the matching email, and limits guessing", async () => {
    const reference = await createBooking(enquirySchema.parse({ service: "general", name: "Ama Test", email: "ama@example.com", phone: "+233 200000000", contactPreference: "email", consent: true }) as EnquiryInput);
    const mine = await lookup("check_booking", { reference: reference.toLowerCase(), email: "AMA@example.com" });
    expect(mine).toMatchObject({ reference, status: "Pending" });
    expect(JSON.stringify(mine)).not.toMatch(/Ama Test|233/);
    expect(await lookup("check_booking", { reference, email: "other@example.com" })).toHaveProperty("error");
    for (let i = 0; i < 15; i++) await lookup("check_booking", { reference: "AT-1", email: "x@example.com" }, "7.7.7.7");
    expect((await lookup("check_booking", { reference, email: "ama@example.com" }, "7.7.7.7")).error).toMatch(/Too many/);
  });
});

describe("chat endpoint", () => {
  it("looks things up, streams the answer and records usage", async () => {
    script = [{ tool: { name: "get_flights", input: {} } }, { text: "You can fly from Accra to [Kumasi](/flights)." }];
    const out = await events(await ask("Where can I fly?", { page: "/flights" }));
    expect(out[0]).toEqual({ t: "status", v: "Checking routes" });
    expect(out.filter((e) => e.t === "text").map((e) => e.v).join("")).toBe("You can fly from Accra to [Kumasi](/flights).");
    expect(out.at(-1)).toEqual({ t: "done" });

    const [first, second] = stub.requests;
    expect(first).toMatchObject({ model: "claude-opus-5-6", output_config: { effort: "low" }, fallbacks: "default" });
    expect(first).not.toHaveProperty("thread");
    expect(first.system[0]).toMatchObject({ text: instructions, cache_control: { type: "ephemeral" } });
    expect(first.system[1].text).toContain("/flights");
    expect(second.system).toEqual(first.system);
    expect(JSON.stringify(second.messages.at(-1))).toContain("international");
    const [usage] = await query<{ questions: number; output_tokens: number }>("select questions, output_tokens::int from assistant_usage");
    expect(usage).toEqual({ questions: 1, output_tokens: 40 });
  });
  it("turns bad input from the model into an error it can recover from", async () => {
    script = [{ tool: { name: "get_stay", input: { category: "castle" } } }, { text: "Sorry, which stay?" }];
    expect((await events(await ask("Tell me about it"))).at(-1)).toEqual({ t: "done" });
    expect(JSON.stringify(stub.requests[1].messages.at(-1))).toContain('"is_error":true');
  });
  it("handles refusals, cut-off answers and endless lookups", async () => {
    script = [{ text: "", stop: "refusal" }];
    expect((await events(await ask("x"))).at(-1)).toMatchObject({ t: "error", v: expect.stringContaining("can't help") });
    script = [{ text: "Half an ans", stop: "max_tokens" }];
    expect((await events(await ask("x"))).at(-1)?.t).toBe("error");
    script = Array.from({ length: 9 }, () => ({ tool: { name: "get_flights", input: {} } }));
    expect((await events(await ask("x"))).at(-1)?.t).toBe("error");
    expect(stub.requests.length).toBeLessThanOrEqual(8);
  });
  it("rejects malformed, oversized and cross-site requests", async () => {
    expect((await post({})).status).toBe(400);
    expect((await ask("a".repeat(1001))).status).toBe(400);
    expect((await post({ messages: [{ role: "assistant", text: "hi" }] })).status).toBe(400);
    expect((await post({ messages: [{ role: "system", text: "hi" }] })).status).toBe(400);
    expect((await ask("a".repeat(70_000))).status).toBe(413);
    expect((await post({ messages: [{ role: "user", text: "hi" }] }, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect(stub.requests).toHaveLength(0);
  });
  it("limits questions per visitor and per day", async () => {
    let last = 200;
    for (let i = 0; i < 31; i++) last = (await post({})).status;
    expect(last).toBe(429);
    ip = "10.9.9.9";
    process.env.ASSISTANT_DAILY_LIMIT = "1";
    expect((await ask("x")).status).toBe(429);
    delete process.env.ASSISTANT_DAILY_LIMIT;
    expect(stub.requests).toHaveLength(0);
  });
  it("goes offline when switched off or when the key is rejected", async () => {
    await query("update settings set value = 'off' where key = 'assistant'");
    expect(await (await GET()).json()).toEqual({ live: false });
    expect((await ask("x")).status).toBe(503);
    await query("update settings set value = 'on' where key = 'assistant'");
    expect(await (await GET()).json()).toEqual({ live: true });
    script = [{ status: 401 }];
    expect((await events(await ask("x"))).at(-1)?.t).toBe("offline");
    expect(await (await GET()).json()).toEqual({ live: false });
  });
});
