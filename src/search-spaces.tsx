import { List } from "@raycast/api";
import { useCachedPromise } from "@raycast/utils";
import { getSpaces } from "./cra";
import { SpaceListItem } from "./list";

function SearchSpaces() {
  const { data, isLoading } = useCachedPromise(getSpaces);

  return (
    <List isLoading={isLoading}>
      {data?.map((space) => (
        <SpaceListItem key={space.id} space={space} />
      ))}
    </List>
  );
}

export default function Command() {
  return <SearchSpaces />;
}
