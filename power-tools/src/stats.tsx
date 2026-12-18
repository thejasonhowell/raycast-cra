import { List, Action, ActionPanel, Icon } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { snapshot } from "./data";
import { host, duplicates } from "./model";
import { Browser } from "./organize";
export default function Command() {
  const { data, isLoading, revalidate } = usePromise(snapshot);
  const tabs = data?.tabs || [],
    groups = duplicates(tabs),
    sites = new Map<string, number>();
  for (const t of tabs) {
    const name = host(t.url);
    sites.set(name, (sites.get(name) || 0) + 1);
  }
  const refresh = <Action title="Refresh" onAction={revalidate} />;
  return (
    <List isLoading={isLoading}>
      <List.Section
        title={
          tabs.length + " tabs · " + (data?.folders.length || 0) + " folders"
        }
        subtitle={sites.size + " sites"}
      >
        <List.Item
          title="Duplicate URLs"
          icon={Icon.Document}
          accessories={[
            { text: groups.length + " groups" },
            {
              tag:
                groups.reduce((n, g) => n + g.length - 1, 0) + " extra copies",
            },
          ]}
          actions={
            <ActionPanel>
              <Action.Push
                title="Compare Copies"
                target={<Browser mode="duplicates" />}
              />
              {refresh}
            </ActionPanel>
          }
        />
      </List.Section>
      <List.Section title="Spaces">
        {data?.spaces.map((s) => {
          const a = tabs.filter((t) => t.sid === s.id);
          return (
            <List.Item
              key={s.id}
              title={s.title}
              icon={Icon.Sidebar}
              accessories={[
                ...["favorites", "pinned", "today"].map((k) => ({
                  text: a.filter((t) => t.section === k).length + " " + k,
                })),
                { tag: String(a.length) },
              ]}
              actions={
                <ActionPanel>
                  <Action.Push
                    title="Browse Space"
                    target={<Browser space={s.id} />}
                  />
                  {refresh}
                </ActionPanel>
              }
            />
          );
        })}
      </List.Section>
      <List.Section title="Sites">
        {[...sites]
          .sort((a, b) => b[1] - a[1])
          .map(([site, n]) => (
            <List.Item
              key={site}
              title={site}
              icon={Icon.Globe}
              accessories={[{ tag: String(n) }]}
              actions={
                <ActionPanel>
                  <Action.Push
                    title="Browse Site Tabs"
                    target={<Browser site={site} />}
                  />
                  {refresh}
                </ActionPanel>
              }
            />
          ))}
      </List.Section>
    </List>
  );
}
