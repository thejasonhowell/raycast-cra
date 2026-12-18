import { environment } from "@raycast/api";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { runAppleScript } from "@raycast/utils";
import { Space, Tab } from "./types";
import { newTabPreferences } from "./preferences";
const exec = promisify(execFile);
const asset = (name: string) => join(environment.assetsPath, name);
async function read<T>(
  kind: string,
  launch = true,
  id = "",
): Promise<T | undefined> {
  const { stdout } = await exec(
    "/usr/bin/osascript",
    ["-l", "JavaScript", asset("read.js"), kind, launch ? "yes" : "no", id],
    { maxBuffer: 32 * 1024 * 1024, timeout: 15000 },
  );
  return JSON.parse(stdout) ?? undefined;
}
async function control(op: string, id = "", url = "") {
  if (url && url !== "about:blank" && !/^https?:\/\//i.test(url))
    throw Error("Use an HTTP or HTTPS link");
  await exec(
    "/usr/bin/osascript",
    [asset("control.applescript"), op, id, url],
    { timeout: 20000 },
  );
}
export const getTabs = ({ launch = true } = {}) => read<Tab[]>("all", launch);
export const getTabsWithSpaceInfo = () => read<Tab[]>("tabs");
export const getTabsInSpace = (id: string) => read<Tab[]>("tabs", true, id);
export const getSpaces = ({ launch = true } = {}) =>
  read<Space[]>("spaces", launch);
export const getActiveSpace = async () =>
  (await getSpaces())?.find((s) => s.isActive);
export const getFocusedTab = async () =>
  (await read<(Tab & { spaceId: string })[]>("focused"))?.[0];
export const findTab = async (url: string) =>
  (await getTabs())?.find((t) => t.url === url);
const tabId = (t: Tab | string) => (typeof t === "string" ? t : t.id);
export const selectTab = (t: Tab | string) => control("select", tabId(t));
export const reloadTab = (t: Tab | string) => control("reload", tabId(t));
export const closeTab = (t: Tab | string) => control("close", tabId(t));
export const selectSpaceById = (id: string) => control("space", id);
export const selectSpace = (s: Space) => selectSpaceById(s.id);
export async function getValidatedSpaceTitle(value?: string) {
  if (!value) return undefined;
  const spaces = await getSpaces();
  const match =
    spaces?.find(
      (s) =>
        s.id === value || s.title?.toLowerCase() === value.trim().toLowerCase(),
    ) ?? spaces?.[Number(value) - 1];
  if (!match) throw Error("Cra Space not found: " + value);
  return match.id;
}
export const makeNewTab = async (url: string, space?: string) =>
  control(
    "tab",
    space ?? (await getValidatedSpaceTitle(newTabPreferences.space)),
    url,
  );
export const makeNewTabWithinSpace = (url: string, s: Space) =>
  control("tab", s.id, url);
export const makeNewLittleCraWindow = (url: string) =>
  control("little", "", url);
export const makeNewWindow = (
  options: { incognito?: boolean; url?: string; space?: string } = {},
) =>
  control(options.incognito ? "private" : "window", options.space, options.url);
export async function makeNewBlankWindow() {
  await runAppleScript(`tell application "/Applications/Cra.app" to activate
 delay 0.4
 tell application "System Events" to tell process "Cra" to click menu item "Blank Window" of menu "File" of menu bar 1`);
}
