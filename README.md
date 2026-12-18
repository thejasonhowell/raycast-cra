# Cra for Raycast

**[Cra Power Tools](power-tools/README.md)** is a separate companion extension with seven commands for duplicates, bulk organization, folders, statistics, archive search, page text search and media controls. The root project remains the original Arc port.

Local macOS port of the [Arc extension](https://github.com/raycast/extensions/tree/main/extensions/arc) by Thomas and contributors, under the included MIT license. The icon comes from the installed Cra app and is for local use. This is an unofficial port.

## Start here

Run **Search Cra** for tabs, history and web search. Use **Search Tabs** to filter by Favorites, Pinned or Unpinned, **Search Space Tabs** for the active Space, and **Search Spaces** to switch profiles and Spaces. Press ⌘K for actions. On a tab, ⇧⌘R reloads and ⇧⌘W closes it.

**Search History** shows the newest 100 matches. **Search Downloads** can reveal a file or copy its path. Cra does not record the source URL in downloads.json. The menu bar command is optional. Live suggestions are off by default. Enabling them sends queries to your chosen provider. The extension uses Raycast’s favicon helper and includes 13 Raycast AI tools. Only invoke AI tools with data you want to share with Raycast AI.

Cra must be at /Applications/Cra.app. Allow Raycast to control Cra under System Settings → Privacy & Security → Automation if asked. Blank Window, New Easel, Release Notes and Reset Space Tabs use the English menus through System Events and may need Accessibility. Reset invokes Cra’s own reset command. Arc Boost Gallery is omitted.

## Rebuild

Use Node 22.22.2 or newer. Run `npm ci`, then `npm run build` for a local distribution or `npm run dev` to register with Raycast and watch changes. Stop the watcher with Control-C. Keep the project folder for future development.

Cra 1.0.1 exposes live tabs and Spaces via Apple Events. History and downloads are read from Cra’s JSON files in Application Support. The extension never edits those files. Future Cra updates could change these formats.
