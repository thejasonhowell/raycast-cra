export type Section = "favorites" | "pinned" | "today";
type Item = {
  id: string;
  title?: string;
  children: string[];
  data: {
    tab?: {
      _0: { url: string; savedTitle?: string; timeLastActiveAt?: string };
    };
    folder?: object;
    split?: object;
  };
};
export type Sidebar = {
  items: Item[];
  spaces: {
    id: string;
    title: string;
    favoritesContainerID: string;
    pinnedContainerID: string;
    todayContainerID: string;
  }[];
};
export type Tab = {
  id: string;
  title: string;
  url: string;
  space: string;
  sid: string;
  folder: string;
  section: Section;
  last: string;
  split: boolean;
};
export type Folder = {
  id: string;
  name: string;
  path: string;
  space: string;
  sid: string;
  tabs: Tab[];
};
export function parse(raw: Sidebar) {
  const nodes = new Map(raw.items.map((i) => [i.id, i])),
    seen = new Set<string>();
  const tabs: Tab[] = [],
    folders: Folder[] = [];
  const spaces = raw.spaces.map((s, i) => ({
    id: s.id,
    title: s.title || "Space " + (i + 1),
    named: !!s.title,
  }));
  raw.spaces.forEach((s, i) => {
    const space = spaces[i].title,
      sid = s.id;
    for (const section of ["favorites", "pinned", "today"] as const) {
      function walk(id: string, parents: Folder[], split = false) {
        if (seen.has(id)) return;
        seen.add(id);
        const node = nodes.get(id);
        if (!node) return;
        const data = node.data.tab?._0;
        if (data) {
          const tab = {
            id,
            url: data.url,
            title: node.title || data.savedTitle || data.url,
            space,
            sid,
            section,
            folder: parents.at(-1)?.path || "",
            last: data.timeLastActiveAt || "",
            split,
          };
          tabs.push(tab);
          parents.forEach((f) => f.tabs.push(tab));
          return;
        }
        if (node.data.folder) {
          const name = node.title || "Untitled";
          const f: Folder = {
            id,
            name,
            space,
            sid,
            path: [...parents.map((p) => p.name), name].join(" / "),
            tabs: [],
          };
          folders.push(f);
          parents = [...parents, f];
        }
        node.children.forEach((c) =>
          walk(c, parents, split || !!node.data.split),
        );
      }
      walk(s[`${section}ContainerID` as const], []);
    }
  });
  return { tabs, folders, spaces };
}
export function duplicates(tabs: Tab[]) {
  const groups = new Map<string, Tab[]>();
  for (const t of tabs) {
    if (!/^https?:\/\//i.test(t.url)) continue;
    const key = t.sid + " " + t.url;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(t);
  }
  return [...groups.values()]
    .filter((g) => g.length > 1)
    .map((g) =>
      g.sort(
        (a, b) =>
          Number(closable(a)) - Number(closable(b)) ||
          b.last.localeCompare(a.last),
      ),
    )
    .sort((a, b) => b.length - a.length);
}
export const closable = (t: Tab) => t.section === "today" && !t.split;
export function verify(
  selected: Tab[],
  live: Tab[],
  close: boolean,
  duplicateOnly = false,
) {
  if (close && duplicateOnly) {
    const extras = new Set(
      duplicates(live).flatMap((g) => g.slice(1).map((t) => t.id)),
    );
    if (selected.some((t) => !extras.has(t.id)))
      throw Error(
        "A duplicate group changed. Refresh to protect the remaining copy.",
      );
  }
  const byId = new Map(live.map((t) => [t.id, t]));
  for (const t of selected) {
    const now = byId.get(t.id);
    if (
      !now ||
      now.url !== t.url ||
      now.sid !== t.sid ||
      now.section !== t.section ||
      now.folder !== t.folder ||
      now.split ||
      (close && !closable(now))
    )
      throw Error("Selection changed or protected. Refresh and review.");
  }
}
export function snippet(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return "";
  return (
    (i > 55 ? "…" : "") +
    text.slice(Math.max(0, i - 55), i + q.length + 95).replace(/\s+/g, " ")
  );
}
export function host(url: string) {
  try {
    return new URL(url).hostname || "Local";
  } catch {
    return "Other";
  }
}
