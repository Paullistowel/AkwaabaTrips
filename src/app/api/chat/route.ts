import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { MAX_QUESTION, type ChatEvent } from "@/lib/help";
import { answer, assistantLive, takeQuestion } from "@/lib/server/assistant";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().trim().min(1).max(6000) })).min(1).max(20),
  page: z.string().max(120).regex(/^\/[\w\-/]*$/).optional().catch(undefined),
}).refine(({ messages: m }) => m[0].role === "user" && m.at(-1)!.role === "user" && m.every((x) => x.role === "assistant" || x.text.length <= MAX_QUESTION));

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Whether typed questions can be answered right now. */
export const GET = async () => NextResponse.json({ live: await assistantLive() }, { headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  // Other websites must not be able to spend this site's allowance.
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return fail("Not allowed.", 403);
  const ip = await clientIp();
  if (rateLimited(`chat:${ip}`, 30)) return fail("You've asked a lot of questions in a short time. Please try again in a few minutes.", 429);

  const raw = await req.text();
  if (raw.length > 60_000) return fail("This conversation is too long. Please start a new one.", 413);
  let input: z.infer<typeof body>;
  try {
    input = body.parse(JSON.parse(raw));
  } catch {
    return fail("Your question couldn't be read. Please try again.", 400);
  }
  if (!(await assistantLive())) return fail("offline", 503);
  if (!(await takeQuestion())) return fail("The assistant has reached its limit for today. Please [ask the team](/contact) instead.", 429);

  const abort = new AbortController();
  req.signal.addEventListener("abort", () => abort.abort());
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: ChatEvent) => { if (!abort.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); };
      await answer({ ...input, ip, signal: abort.signal, send });
      if (!abort.signal.aborted) controller.close();
    },
    cancel: () => abort.abort(),
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
