import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { join } from "node:path";
import { existsSync } from "node:fs";
export const root = join(homedir(), "Library/Application Support/Cra");
type Call = (name: string, args: Record<string, unknown>) => Promise<string>;
export async function session<T>(fn: (call: Call) => Promise<T>) {
  const socket = join(root, "mcp.sock");
  if (!existsSync(socket))
    throw Error("Open Cra and enable its MCP server first.");
  const child = spawn(
    "/Applications/Cra.app/Contents/MacOS/Cra",
    ["--mcp", socket],
    { stdio: ["pipe", "pipe", "ignore"] },
  );
  let id = 0,
    dead = false;
  const pending = new Map<
    number,
    { resolve: (v: string) => void; reject: (e: Error) => void }
  >();
  function fail() {
    dead = true;
    for (const p of pending.values())
      p.reject(Error("Cra disconnected. Check MCP access."));
    pending.clear();
  }
  child.on("error", fail);
  child.on("exit", fail);
  child.stdin.on("error", fail);
  const lines = createInterface({ input: child.stdout });
  lines.on("line", (line) => {
    try {
      const msg = JSON.parse(line),
        p = pending.get(msg.id);
      if (!p) return;
      const body = msg.result?.content?.[0]?.text || "";
      if (msg.error || msg.result?.isError)
        p.reject(
          Error(msg.error?.message || body || "Cra refused this action"),
        );
      else p.resolve(body);
      pending.delete(msg.id);
    } catch {
      fail();
    }
  });
  const send = (method: string, params: object, seq?: number) =>
    child.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", id: seq, method, params }) + "\n",
    );
  async function request(method: string, params: object) {
    if (dead) throw Error("Cra disconnected");
    const seq = ++id;
    const timer = setTimeout(
      () =>
        pending
          .get(seq)
          ?.reject(
            Error(
              "Cra timed out. Check its approval prompt and refresh before retrying.",
            ),
          ),
      20000,
    );
    try {
      return await new Promise<string>((resolve, reject) => {
        pending.set(seq, { resolve, reject });
        send(method, params, seq);
      });
    } finally {
      clearTimeout(timer);
      pending.delete(seq);
    }
  }
  try {
    await request("initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "cra-power-tools", version: "1.0.0" },
    });
    send("notifications/initialized", {});
    return await fn((name, args) =>
      request("tools/call", { name, arguments: args }),
    );
  } finally {
    lines.close();
    child.stdin.end();
    child.kill();
  }
}
