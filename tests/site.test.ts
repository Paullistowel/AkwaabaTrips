import { expect, it } from "vitest";
import { whatsappLink } from "@/lib/site";

it("links WhatsApp in the international form wa.me needs", () => {
  expect(whatsappLink()).toBe("https://wa.me/233530813883");
  expect(whatsappLink("Hello & hi")).toBe("https://wa.me/233530813883?text=Hello%20%26%20hi");
});
