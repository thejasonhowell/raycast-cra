import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { usePromise } from "@raycast/utils";
import { HistoryEntry, Download } from "./types";
async function records<T>(file: string): Promise<T[]> {
  try {
    const data = JSON.parse(
      await readFile(
        join(homedir(), "Library/Application Support/Cra", file + ".json"),
        "utf8",
      ),
    );
    if (!Array.isArray(data)) throw Error("Unsupported Cra file format");
    return data;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}
async function history(): Promise<HistoryEntry[]> {
  const rows = await records<{ title: string; url: string; lastVisit: string }>(
    "history",
  );
  return rows
    .filter((r) => /^https?:\/\//i.test(r.url))
    .map((r, id) => ({
      id,
      title: r.title || r.url,
      url: r.url,
      lastVisitedAt: r.lastVisit,
      profileName: undefined,
    }))
    .sort((a, b) => b.lastVisitedAt.localeCompare(a.lastVisitedAt));
}
function filtered(rows: HistoryEntry[], query = "", limit = 100) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return rows
    .filter((r) =>
      words.every((w) => (r.title + " " + r.url).toLowerCase().includes(w)),
    )
    .slice(0, limit);
}
export async function getHistory(q = "", limit = 50) {
  return filtered(await history(), q, limit);
}
export function useHistorySearch(q: string, limit = 100) {
  const { data, isLoading } = usePromise(history);
  return {
    data: filtered(data ?? [], q, limit),
    isLoading,
    permissionView: null,
  };
}
export async function downloads(): Promise<Download[]> {
  const rows = await records<{ path: string; date: string }>("downloads");
  return rows
    .filter((r) => r.path?.startsWith("/"))
    .map((r, id) => ({
      id,
      current_path: r.path,
      target_path: r.path,
      tab_url: "",
      download_time: r.date,
    }))
    .sort((a, b) => b.download_time.localeCompare(a.download_time));
}
