import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v), delete: (k: string) => jar.delete(k) }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`redirect:${to}`); } }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

import * as actions from "@/lib/server/admin-actions";
import { query } from "@/lib/server/db";

const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const signIn = async (email: string) => {
  jar.clear();
  await expect(actions.loginAction({}, form({ email, password: "a-long-password" }))).rejects.toThrow("redirect:/admin");
};

beforeAll(async () => {
  await expect(actions.setupAction({}, form({ name: "Owner", email: "owner@example.com", password: "a-long-password" }))).rejects.toThrow("redirect:/admin");
  expect(await actions.teamAction({}, form({ name: "Staff", email: "staff@example.com", password: "a-long-password", role: "staff" }))).toHaveProperty("ok");
});
beforeEach(() => jar.clear());

/** Everything that changes inventory, prices, team or settings. */
const adminOnly = ["savePropertyAction", "setListingStatusAction", "deletePropertyAction", "uploadPhotosAction", "photoAction", "roomAction", "blockAction", "saveAirportAction", "routeAction", "saveDestinationAction", "saveVehicleAction", "rateAction", "reviewAction", "teamAction", "settingsAction"] as const;
const staffToo = ["updateStatusAction", "saveBookingAction", "addNoteAction"] as const;

describe("permissions", () => {
  it("covers every exported action", () => {
    expect(Object.keys(actions).sort()).toEqual([...adminOnly, ...staffToo, "loginAction", "logoutAction", "setupAction"].sort());
  });
  it.each([...adminOnly, ...staffToo])("%s needs a session", async (name) => {
    await expect(actions[name]({}, form({}))).rejects.toThrow("redirect:/admin/login");
  });
  it("staff are turned away from admin actions", async () => {
    await signIn("staff@example.com");
    for (const name of adminOnly) await expect(actions[name]({}, form({}))).rejects.toThrow("redirect:/admin?denied=1");
    expect(await actions.addNoteAction({}, form({ id: "1", note: "" }))).toHaveProperty("error");
  });
  it("setup closes after the first account", async () => {
    expect(await actions.setupAction({}, form({ name: "Intruder", email: "x@example.com", password: "a-long-password" }))).toHaveProperty("error");
  });
  it("wrong passwords and deactivated accounts can't sign in", async () => {
    expect(await actions.loginAction({}, form({ email: "owner@example.com", password: "nope" }))).toHaveProperty("error");
    await signIn("owner@example.com");
    const [{ id }] = await query<{ id: number }>("select id from users where role = 'staff'");
    await actions.teamAction({}, form({ do: "toggle", user: String(id) }));
    expect(await actions.loginAction({}, form({ email: "staff@example.com", password: "a-long-password" }))).toHaveProperty("error");
  });
});

describe("inventory", () => {
  const base = { category: "hotel", kind: "hotel", name: "Test Hotel", region: "ashanti", description: "A hotel used by the tests.", availability: "available", listing: "draft" };
  it("creates, prices and archives a listing", async () => {
    await signIn("owner@example.com");
    await expect(actions.savePropertyAction({}, form({ ...base, price: "450.50" }))).rejects.toThrow(/created=1/);
    const [p] = await query<{ id: number; price_per_night: number }>("select * from properties where slug = 'test-hotel'");
    expect(p.price_per_night).toBe(450.5);
    expect(await actions.roomAction({}, form({ id: String(p.id), name: "Double", price: "500", max_guests: "2" }))).toHaveProperty("ok");
    expect(await actions.blockAction({}, form({ id: String(p.id), start: "2027-03-02", end: "2027-03-01" }))).toHaveProperty("error");
    expect(await actions.setListingStatusAction({}, form({ id: String(p.id), listing: "approved" }))).toHaveProperty("ok");
  });
  it("rejects bad values with a message", async () => {
    await signIn("owner@example.com");
    expect(await actions.savePropertyAction({}, form({ ...base, price: "-5" }))).toHaveProperty("error");
    expect(await actions.savePropertyAction({}, form({ ...base, kind: "villa" }))).toHaveProperty("error");
    expect(await actions.savePropertyAction({}, form({ ...base, region: "nowhere" }))).toHaveProperty("error");
    expect(await actions.routeAction({}, form({ from: "accra", to: "accra", service_status: "confirm" }))).toHaveProperty("error");
  });
  it("rejects files that aren't images", async () => {
    await signIn("owner@example.com");
    const fd = form({ id: "1" });
    fd.set("photos", new File(["<script>"], "x.png", { type: "image/png" }));
    expect((await actions.uploadPhotosAction({}, fd)).error).toMatch(/could not be read/);
  });
});
