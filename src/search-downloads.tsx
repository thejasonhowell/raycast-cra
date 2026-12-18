import { Icon, LaunchProps, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useState } from "react";
import { DownloadListItem } from "./list";

import { Download } from "./types";

import { downloads } from "./history";

function SearchDownloads(props: LaunchProps) {
  const [searchText, setSearchText] = useState(props.fallbackText ?? "");
  const { data: rows, isLoading } = usePromise(downloads);
  const data = rows?.filter((r) =>
    r.current_path.toLowerCase().includes(searchText.toLowerCase()),
  );
  return (
    <List
      searchBarPlaceholder="Search download"
      searchText={searchText}
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
    >
      <List.EmptyView
        icon={Icon.MagnifyingGlass}
        title="Nothing found ¯\_(ツ)_/¯"
      />
      <List.Section
        title="Downloads"
        subtitle={
          data
            ? `${data.length} ${data.length === 1 ? "entry" : "entries"}`
            : undefined
        }
      >
        {data?.map((download: Download) => (
          <DownloadListItem key={download.id} download={download} />
        ))}
      </List.Section>
    </List>
  );
}

export default function Command(props: LaunchProps) {
  return <SearchDownloads {...props} />;
}
