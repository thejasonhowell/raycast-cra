import { List, Action, ActionPanel, Icon } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { readFile } from "node:fs/promises";
import { root } from "./bridge";
import { snapshot } from "./data";
import { host } from "./model";
async function archive() {
  const { spaces } = await snapshot();
  const rows: {
    archivedAt: string;
    sourceSpaceID: string;
    item: {
      title?: string;
      data: { tab?: { _0: { url: string; savedTitle?: string } } };
    };
  }[] = JSON.parse(await readFile(root + "/archive.json", "utf8"));
  return rows
    .flatMap((r) => {
      const t = r.item.data.tab?._0;
      if (!t || !/^https?:\/\//i.test(t.url)) return [];
      return [
        {
          url: t.url,
          title: r.item.title || t.savedTitle || t.url,
          space:
            spaces.find((s) => s.id === r.sourceSpaceID)?.title ||
            "Former Space",
          date: new Date(r.archivedAt),
        },
      ];
    })
    .sort((a, b) => +b.date - +a.date);
}
export default function Command() {
  const { data, isLoading } = usePromise(archive);
  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search archived titles, URLs or Spaces"
    >
      {data?.map((r, i) => (
        <List.Item
          key={i}
          title={r.title}
          icon={Icon.Clock}
          keywords={[r.url, r.space]}
          subtitle={{ value: host(r.url), tooltip: r.url }}
          accessories={[{ text: r.space }, { date: r.date }]}
          actions={
            <ActionPanel>
              <Action.Open
                title="Reopen in Cra"
                target={r.url}
                application="/Applications/Cra.app"
              />
              <Action.CopyToClipboard title="Copy URL" content={r.url} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
