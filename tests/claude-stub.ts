import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

/* A local stand-in for the Claude API that streams replies in its wire format. */
export type Reply = { text?: string; tool?: { name: string; input: unknown }; stop?: string; status?: number; delay?: number };
type Sent = { model: string; system: { text: string; cache_control?: unknown }[]; messages: { role: string; content: unknown }[]; tools: { name: string }[]; [k: string]: unknown };

export async function startStub(reply: (body: Sent, n: number) => Reply) {
  const requests: Sent[] = [];
  const server: Server = createServer((req, res) => {
    let raw = "";
    req.on("data", (d) => (raw += d));
    req.on("end", async () => {
      const body = JSON.parse(raw) as Sent;
      requests.push(body);
      const r = reply(body, requests.length);
      if (r.status) {
        res.writeHead(r.status, { "content-type": "application/json", "x-should-retry": "false" });
        return res.end(JSON.stringify({ type: "error", error: { type: "authentication_error", message: "stub" } }));
      }
      res.writeHead(200, { "content-type": "text/event-stream" });
      const send = (e: { type: string; [k: string]: unknown }) => res.write(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`);
      send({ type: "message_start", message: { id: `msg_${requests.length}`, type: "message", role: "assistant", model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 100, output_tokens: 1 } } });
      let index = 0;
      if (r.text !== undefined) {
        send({ type: "content_block_start", index, content_block: { type: "text", text: "" } });
        for (const part of r.text.match(/[\s\S]{1,12}/g) ?? []) {
          send({ type: "content_block_delta", index, delta: { type: "text_delta", text: part } });
          if (r.delay) await new Promise((ok) => setTimeout(ok, r.delay));
        }
        send({ type: "content_block_stop", index: index++ });
      }
      if (r.tool) {
        send({ type: "content_block_start", index, content_block: { type: "tool_use", id: `toolu_${requests.length}`, name: r.tool.name, input: {} } });
        send({ type: "content_block_delta", index, delta: { type: "input_json_delta", partial_json: JSON.stringify(r.tool.input) } });
        send({ type: "content_block_stop", index });
      }
      send({ type: "message_delta", delta: { stop_reason: r.stop ?? (r.tool ? "tool_use" : "end_turn"), stop_sequence: null }, usage: { output_tokens: 20 } });
      send({ type: "message_stop" });
      res.end();
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, requests, close: () => server.close() };
}
