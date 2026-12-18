function run([kind, launch, spaceId]) {
  const app = Application("/Applications/Cra.app");
  if (!app.running()) {
    if (launch !== "yes") return "null";
    app.activate();
    delay(0.8);
  }
  if (!app.windows.length) {
    if (launch !== "yes") return "null";
    app.windows.push(app.Window());
  }
  const w = app.windows[0];
  const active = w.activeSpace.id();
  const titles = w.spaces.title(),
    profiles = w.spaces.profile();
  const spaces = w.spaces
    .id()
    .map((id, i) => ({ id, title: titles[i], profile: profiles[i] }))
    .map((s, i) => ({
      id: s.id,
      title: s.title || "Space " + (i + 1),
      isActive: s.id === active,
      profile: s.profile,
    }));
  if (kind === "spaces") return JSON.stringify(spaces);
  const names = new Map();
  if (kind === "tabs" || spaceId) {
    spaces.forEach((s, i) => {
      if (!spaceId || s.id === spaceId)
        w.spaces[i].tabs.id().forEach((id) => names.set(id, s.title));
    });
  }
  const ids = w.tabs.id(),
    urls = w.tabs.url(),
    labels = w.tabs.title(),
    locations = w.tabs.location();
  if (ids.join() !== w.tabs.id().join())
    throw Error("Tabs changed. Try again.");
  const tabs = (
    kind === "focused"
      ? [w.activeTab.properties()]
      : ids.map((id, i) => ({
          id,
          url: urls[i],
          title: labels[i],
          location: locations[i],
        }))
  )
    .filter((t) => !spaceId || names.has(t.id))
    .map((t) => ({
      id: t.id,
      url: t.url || "",
      title: t.title || t.url || "Untitled",
      location: t.location,
      spaceName: names.get(t.id),
      spaceId: kind === "focused" ? active : undefined,
    }));
  return JSON.stringify(tabs);
}
