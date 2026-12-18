import {
  List,
  Form,
  Action,
  ActionPanel,
  useNavigation,
  closeMainWindow,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { Tab } from "./model";
import { searchPages, select } from "./data";
export function Find({ tabs }: { tabs: Tab[] }) {
  const { push } = useNavigation();
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Search Selected Pages"
            onSubmit={(v: { query: string }) => {
              if (v.query.trim() && tabs.length <= 10)
                push(<Results tabs={tabs} query={v.query.trim()} />);
            }}
          />
        </ActionPanel>
      }
    >
      <Form.Description
        text={
          tabs.length > 10
            ? "Select at most 10 tabs."
            : tabs.length +
              " pages · Reading may wake sleeping tabs. Text stays in memory. Up to six chunks per page."
        }
      />
      <Form.TextField
        id="query"
        title="Find Text"
        placeholder="Enter a word or phrase"
      />
    </Form>
  );
}
function Results({ tabs, query }: { tabs: Tab[]; query: string }) {
  const { data, isLoading } = usePromise(searchPages, [tabs, query]);
  const summary =
    (data?.failed || 0) +
    " unreadable · " +
    (data?.partial || 0) +
    " partially searched";
  return (
    <List isLoading={isLoading} navigationTitle={query}>
      <List.EmptyView
        title={isLoading ? "Reading pages…" : "No matches"}
        description={summary}
      />
      <List.Section title={summary}>
        {data?.hits.map(({ tab, excerpt }) => (
          <List.Item
            key={tab.id}
            title={tab.title}
            subtitle={{ value: excerpt, tooltip: excerpt }}
            actions={
              <ActionPanel>
                <Action
                  title="Switch to Tab"
                  onAction={async () => {
                    await select(tab.id);
                    await closeMainWindow();
                  }}
                />
                <Action.CopyToClipboard content={excerpt} />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  );
}
