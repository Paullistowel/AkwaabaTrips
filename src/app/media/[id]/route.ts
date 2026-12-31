import type { NextRequest } from "next/server";
import sharp from "sharp";
import { query } from "@/lib/server/db";

const widths = [480, 960, 1600];

/** Serves agency-uploaded photos at a few fixed sizes. Ids are immutable, so responses cache forever. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) return new Response("Not found", { status: 404 });
  const [m] = await query<{ bytes: Uint8Array; width: number }>("select bytes, width from media where id = $1", [id]);
  if (!m) return new Response("Not found", { status: 404 });
  const asked = Number(req.nextUrl.searchParams.get("w")) || 1600;
  const width = widths.find((w) => w >= asked) ?? 1600;
  const body = m.width > width ? await sharp(m.bytes).resize({ width }).webp({ quality: 74 }).toBuffer() : m.bytes;
  return new Response(new Uint8Array(body), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
