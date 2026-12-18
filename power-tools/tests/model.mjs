import test from "node:test";
import assert from "node:assert/strict";
import { duplicates, verify, parse, snippet } from "../src/model.ts";
const tab = (id, fields = {}) => ({
  id,
  url: "https://example.org/?a=1#x",
  sid: "home",
  section: "today",
  last: "2026-01-0" + id,
  ...fields,
});
const a = tab("1"),
  b = tab("2"),
  pin = tab("3", { section: "pinned" });
test("Groups preserve query, fragments and Space boundaries", () => {
  assert.deepEqual(
    duplicates([
      a,
      b,
      tab("3", { sid: "work" }),
      tab("4", { url: a.url + "y" }),
      tab("5", { url: "about:blank" }),
      tab("6", { url: "about:blank" }),
    ]),
    [[b, a]],
  );
});
test("Keep protected copies before recent Today tabs", () =>
  assert.deepEqual(duplicates([a, b, pin]), [[pin, b, a]]));
test("Reject stale selections, moved tabs, and protected closures", () => {
  for (const x of [
    pin,
    tab("4", { section: "favorites" }),
    tab("5", { split: true }),
  ])
    assert.throws(() => verify([x], [x], true));
  for (const delta of [
    { url: "https://example.net" },
    { sid: "work" },
    { folder: "new" },
  ])
    assert.throws(() => verify([a], [{ ...a, ...delta }], true));
  assert.throws(() => verify([a], [], true));
});
test("Refuse to close keeper or last copy after review", () => {
  verify([a], [a, b], true, true);
  assert.throws(() => verify([a], [a], true, true));
  assert.throws(() => verify([a, b], [a, b], true, true));
});
test("Nested folder includes split children once", () => {
  const items = [
    { id: "p", data: { folder: {} }, title: "A", children: ["s"] },
    { id: "s", data: { split: {} }, children: ["t", "p"] },
    { id: "t", data: { tab: { _0: a } }, children: [] },
  ];
  const r = parse({
    items,
    spaces: [{ id: "x", title: "Work", pinnedContainerID: "p" }],
  });
  assert.equal(r.folders[0].tabs.length, 1);
  assert.equal(r.tabs[0].split, true);
});
test("Content search is literal and case insensitive", () => {
  assert.equal(snippet("My [EXAMPLE]", "[example]"), "My [EXAMPLE]");
  assert.equal(snippet("abc", ".*"), "");
});
