import { List, Action, ActionPanel, Icon } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { snapshot } from "./data";
import { Browser, Create, commit } from "./organize";
export default function Command() {
  const { data, isLoading, revalidate } = usePromise(snapshot);
  const create = data && (
    <Action.Push
      title="Create Folder"
      target={
        <Create data={data} apply={(dest) => commit([], revalidate, dest)} />
      }
    />
  );
  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search folders and Spaces"
    >
      <List.EmptyView
        title="No folders"
        actions={<ActionPanel>{create}</ActionPanel>}
      />
      {data?.folders.map((f) => (
        <List.Item
          key={f.id}
          title={f.path}
          subtitle={f.space}
          keywords={[f.space]}
          icon={Icon.Folder}
          accessories={[{ tag: String(f.tabs.length) }]}
          actions={
            <ActionPanel>
              <Action.Push
                title="Browse Tabs"
                target={<Browser folder={f.id} />}
              />
              {create}
              <Action.CopyToClipboard
                title="Copy Folder Links"
                content={f.tabs.map((t) => t.url).join("\n")}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
