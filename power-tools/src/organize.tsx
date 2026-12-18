import {
  List,
  Action,
  ActionPanel,
  Icon,
  Color,
  Form,
  useNavigation,
  confirmAlert,
  Alert,
  showToast,
  Toast,
  closeMainWindow,
} from "@raycast/api";
import { usePromise, showFailureToast } from "@raycast/utils";
import { useState } from "react";
import { snapshot, select, change, Destination, Snapshot } from "./data";
import { duplicates, Tab, closable, host } from "./model";
import { Find } from "./find";
type Apply = (dest?: Destination) => Promise<boolean>;
export function Create({
  data,
  apply,
  initial,
}: {
  data: Snapshot;
  apply: Apply;
  initial?: string;
}) {
  const { pop } = useNavigation();
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Create Folder"
            onSubmit={async (v: { name: string; space: string }) => {
              if (!v.name.trim())
                return void (await showToast(
                  Toast.Style.Failure,
                  "Enter a folder name",
                ));
              if (await apply({ space: v.space, create: v.name.trim() })) pop();
            }}
          />
        </ActionPanel>
      }
    >
      <Form.TextField id="name" title="Folder Name" />
      <Form.Dropdown id="space" title="Space" defaultValue={initial}>
        {data.spaces.map((s) => (
          <Form.Dropdown.Item key={s.id} value={s.title} title={s.title} />
        ))}
      </Form.Dropdown>
    </Form>
  );
}
export async function commit(
  tabs: Tab[],
  refresh: () => void,
  dest?: Destination,
  duplicateOnly = false,
) {
  const target = dest
    ? [dest.space, dest.create || dest.folder || dest.section].join(" / ")
    : "";
  const label = dest
    ? dest.create
      ? "Create folder"
      : "Move tabs"
    : "Close tabs";
  if (
    !(await confirmAlert({
      title: label + (target ? " · " + target : "") + "?",
      message:
        tabs.length +
        " selected" +
        (dest ? "" : " · Unsaved work could be lost.") +
        "\n" +
        tabs
          .slice(0, 5)
          .map((t) => t.title)
          .join("\n") +
        (tabs.length > 5 ? "\n…" : ""),
      primaryAction: {
        title: label,
        style: dest ? Alert.ActionStyle.Default : Alert.ActionStyle.Destructive,
      },
    }))
  )
    return false;
  const toast = await showToast(Toast.Style.Animated, label);
  try {
    await change(tabs, dest, duplicateOnly);
    toast.style = Toast.Style.Success;
    toast.title = dest?.create
      ? "Folder created"
      : tabs.length + (dest ? " moved" : " closed");
    return true;
  } catch (e) {
    toast.hide();
    await showFailureToast(e);
    return false;
  } finally {
    await new Promise((r) => setTimeout(r, 500));
    refresh();
  }
}
export function Browser({
  mode = "all",
  folder,
  space,
  site,
}: {
  mode?: "all" | "duplicates" | "content";
  folder?: string;
  space?: string;
  site?: string;
}) {
  const { data, isLoading, revalidate } = usePromise(snapshot);
  const [ids, set] = useState<string[]>([]);
  const [filter, choose] = useState("all");
  const [q, search] = useState("");
  const [review, show] = useState(false);
  const all = data?.tabs || [];
  const marked = all.filter((t) => ids.includes(t.id));
  const groups = duplicates(all);
  const dup = mode === "duplicates";
  const refresh = () => {
    set([]);
    show(false);
    revalidate();
  };
  const rows = (
    folder ? data?.folders.find((f) => f.id === folder)?.tabs || [] : all
  ).filter(
    (t) =>
      (!space || space === t.sid) &&
      (!site || host(t.url) === site) &&
      (filter === "all" || filter === t.sid) &&
      (!review || ids.includes(t.id)) &&
      q
        .toLowerCase()
        .split(/\s+/)
        .every((w) =>
          [t.title, t.url, t.space, t.folder, t.section]
            .join(" ")
            .toLowerCase()
            .includes(w),
        ),
  );
  const visible = new Set(rows.map((t) => t.id));
  const keepers = new Set(groups.map((g) => g[0].id));
  const candidates = groups
    .flatMap((g) => g.slice(1).filter((t) => closable(t) && visible.has(t.id)))
    .map((t) => t.id);
  function item(t: Tab, keep = false) {
    const selected = ids.includes(t.id);
    const batch = marked.length ? marked : [t];
    const apply: Apply = (dest) => commit(batch, refresh, dest, dup);
    const toggle = () => {
      set(selected ? ids.filter((id) => id !== t.id) : [...ids, t.id]);
      if (selected && ids.length === 1) show(false);
    };
    const find = (
      <Action.Push
        title="Search Page Content"
        icon={Icon.MagnifyingGlass}
        target={<Find tabs={batch} />}
      />
    );
    return (
      <List.Item
        key={t.id}
        id={t.id}
        title={t.title}
        subtitle={{ value: host(t.url), tooltip: t.url }}
        icon={
          selected
            ? { source: Icon.CheckCircle, tintColor: Color.Green }
            : Icon.Circle
        }
        accessories={[
          ...(keep ? [{ tag: "Keep" }] : []),
          { text: t.folder || t.space, tooltip: t.space + " / " + t.folder },
          { tag: t.split ? "Split" : t.section },
        ]}
        actions={
          <ActionPanel>
            <ActionPanel.Section
              title={
                marked.length
                  ? marked.length + " selected across filters"
                  : "Current tab"
              }
            >
              {mode === "content" && find}
              <Action
                title={selected ? "Deselect Tab" : "Select Tab"}
                icon={Icon.CheckCircle}
                onAction={toggle}
                shortcut={{ modifiers: ["cmd"], key: "s" }}
              />
              <Action
                title="Switch to Tab"
                icon={Icon.Globe}
                onAction={async () => {
                  try {
                    await select(t.id);
                    await closeMainWindow();
                  } catch (e) {
                    await showFailureToast(e);
                  }
                }}
                shortcut={{ modifiers: ["cmd"], key: "enter" }}
              />
              {marked.length > 0 && (
                <Action
                  title={review ? "Show All" : "Review Selection"}
                  onAction={() => {
                    choose("all");
                    search("");
                    show(!review);
                  }}
                />
              )}
              {marked.length > 0 && (
                <Action
                  title="Clear Selection"
                  onAction={() => {
                    set([]);
                    show(false);
                  }}
                />
              )}
              {dup && candidates.length > 0 && (
                <Action
                  title={"Review " + candidates.length + " Extra Today Tabs"}
                  onAction={() => {
                    set(candidates);
                    show(true);
                    search("");
                    choose("all");
                  }}
                />
              )}
              {!dup && rows.length <= 100 && (
                <Action
                  title="Select All Filtered Tabs"
                  onAction={() => set(rows.map((r) => r.id))}
                />
              )}
              <Action.CopyToClipboard
                title="Copy Links"
                content={batch.map((b) => b.url).join("\n")}
              />
              {mode !== "content" && find}
            </ActionPanel.Section>
            {data && !batch.some((t) => t.split) && (
              <ActionPanel.Section
                title={"Organize " + batch.length + " tab(s)"}
              >
                {(["today", "pinned", "favorites"] as const).map((section) => (
                  <ActionPanel.Submenu
                    key={section}
                    title={"Move to " + section}
                    icon={Icon.ArrowRight}
                  >
                    {data.spaces.map((s) => (
                      <Action
                        key={s.id}
                        title={s.title}
                        onAction={async () => {
                          await apply({ space: s.title, section });
                        }}
                      />
                    ))}
                  </ActionPanel.Submenu>
                ))}
                <ActionPanel.Submenu title="Move to Folder" icon={Icon.Folder}>
                  {data.folders.map((f) => (
                    <Action
                      key={f.id}
                      title={f.space + " / " + f.path}
                      onAction={async () => {
                        await apply({ space: f.space, folder: f.name });
                      }}
                    />
                  ))}
                </ActionPanel.Submenu>
                <Action.Push
                  title="Group in New Folder"
                  target={
                    <Create data={data} apply={apply} initial={t.space} />
                  }
                />
                {batch.every(
                  (b) => closable(b) && (!dup || !keepers.has(b.id)),
                ) && (
                  <Action
                    title={"Close " + batch.length + " Today Tab(s)"}
                    style={Action.Style.Destructive}
                    onAction={async () => {
                      await apply();
                    }}
                  />
                )}
              </ActionPanel.Section>
            )}
            <Action
              title="Refresh"
              icon={Icon.ArrowClockwise}
              shortcut={{ modifiers: ["cmd"], key: "r" }}
              onAction={refresh}
            />
          </ActionPanel>
        }
      />
    );
  }
  return (
    <List
      isLoading={isLoading}
      filtering={false}
      searchText={q}
      onSearchTextChange={search}
      navigationTitle={review ? "Review selection" : undefined}
      searchBarPlaceholder={
        mode === "content"
          ? "Choose a page · ⌘S selects multiple"
          : "Search title, URL, Space or folder · Enter selects"
      }
      searchBarAccessory={
        <List.Dropdown tooltip="Space" value={filter} onChange={choose}>
          <List.Dropdown.Item title="All Spaces" value="all" />
          {data?.spaces.map((s) => (
            <List.Dropdown.Item key={s.id} title={s.title} value={s.id} />
          ))}
        </List.Dropdown>
      }
    >
      <List.EmptyView
        title={isLoading ? "Reading Cra…" : "No matching tabs"}
        actions={
          <ActionPanel>
            <Action
              title="Reset Filters"
              onAction={() => {
                show(false);
                search("");
                choose("all");
              }}
            />
          </ActionPanel>
        }
      />
      {dup ? (
        groups
          .filter((g) => g.some((t) => visible.has(t.id)))
          .map((g) => (
            <List.Section
              key={g[0].id}
              title={g[0].space + " · " + host(g[0].url)}
              subtitle={g.length + " copies"}
            >
              {g
                .filter((t) => visible.has(t.id))
                .map((t) => item(t, t === g[0]))}
            </List.Section>
          ))
      ) : (
        <List.Section
          title={marked.length + " selected"}
          subtitle={rows.length + " tabs"}
        >
          {rows.map((t) => item(t))}
        </List.Section>
      )}
    </List>
  );
}
export default function Command() {
  return <Browser />;
}
