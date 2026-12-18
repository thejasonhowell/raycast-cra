import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { root, session } from "./bridge";
import { parse, Tab, verify, snippet } from "./model";
import { runAppleScript } from "@raycast/utils";
export async function snapshot() {
  return parse(JSON.parse(await readFile(join(root, "sidebar.json"), "utf8")));
}
export type Snapshot = Awaited<ReturnType<typeof snapshot>>;
export async function select(id: string) {
  if (!/^[a-f0-9-]{36}$/i.test(id)) throw Error("Invalid tab ID");
  await runAppleScript(`tell application "/Applications/Cra.app"
 tell first window to select (first tab whose id is "${id}")
 activate
 end tell`);
}
export type Destination = {
  space: string;
  folder?: string;
  section?: "today" | "pinned" | "favorites";
  create?: string;
};
export async function change(
  selected: Tab[],
  dest?: Destination,
  duplicateOnly = false,
) {
  const live = await snapshot();
  verify(selected, live.tabs, !dest, duplicateOnly);
  if (dest) {
    const match = live.spaces.filter(
      (s) => s.title.toLowerCase() === dest.space.toLowerCase(),
    );
    if (match.length !== 1 || !match[0].named)
      throw Error("Choose a uniquely named Space.");
    const folders = live.folders.filter(
      (f) =>
        f.space === dest.space &&
        f.name.toLowerCase() === (dest.folder || dest.create)?.toLowerCase(),
    );
    if (
      (dest.folder && folders.length !== 1) ||
      (dest.create && folders.length)
    )
      throw Error("Use a unique folder name.");
  }
  let count = 0;
  await session(async (call) => {
    if (dest?.create) {
      await call("folder_create", {
        space: dest.space,
        name: dest.create,
        tabIds: selected.map((t) => t.id),
      });
      return;
    }
    for (const t of selected) {
      try {
        await call(dest ? "tab_move" : "tab_close", { tabId: t.id, ...dest });
        count++;
      } catch (e) {
        throw Error(
          count + " of " + selected.length + " completed. " + String(e),
        );
      }
    }
  });
}
export async function searchPages(tabs: Tab[], query: string) {
  const hits: { tab: Tab; excerpt: string }[] = [];
  let failed = 0,
    partial = 0;
  await session(async (call) => {
    for (const tab of tabs) {
      try {
        let offset = 0,
          tail = "";
        for (let i = 0; i < 6; i++) {
          const r = JSON.parse(
            await call("page_read", { tabId: tab.id, offset }),
          );
          if (typeof r.text !== "string" || !r.text.trim())
            throw Error("Unreadable");
          const excerpt = snippet(tail + r.text, query);
          if (excerpt) {
            hits.push({ tab, excerpt });
            break;
          }
          if (!r.nextOffset || r.nextOffset <= offset) break;
          if (i === 5) partial++;
          tail = r.text.slice(-query.length);
          offset = r.nextOffset;
        }
      } catch {
        failed++;
      }
    }
  });
  return { hits, failed, partial };
}
