# Cra Power Tools

An independent, unofficial macOS extension for Cra. Install alongside the original port. Start in **Session Statistics** to explore your browser without changing it.

| Command | How to use it |
| --- | --- |
| Session Statistics | Browse counts by Space, tab type and site. Press Enter to drill down. |
| Organize Tabs | Filter by Space, title, URL or folder. Enter toggles selection. Use ⌘K to review, copy links, move, pin, group or close. |
| Review Duplicate Tabs | Compare exact HTTP(S) URLs within one Space. Use ⌘K → Review Extra Today Tabs, inspect the selection, then choose Close and confirm. |
| Browse Folders | Open a folder to browse its tabs, including nested folders. Use ⌘K to create a folder or copy links. |
| Search Archived Tabs | Search titles, URLs and original Spaces. Enter reopens the link in Cra. The archived record stays intact. |
| Search Page Content | Use ⌘S to select up to ten pages. Press Enter and enter a literal phrase. Reading may wake sleeping tabs. |
| Pause All Media | Immediately ask Cra to pause playback across windows and profiles. This command does not resume playback. |

## Selection and safety

Selections persist across filters. With nothing selected, actions affect the highlighted tab. Use ⌘K → Review Selection before bulk changes. Refresh with ⌘R in the organizer. Select All is available for at most 100 filtered tabs.

Duplicate matching preserves query strings and fragments. The suggested keeper prefers protected tabs, then recent activity. Cleanup excludes Favorites, pinned tabs and split panes. Identical URLs can still contain different unsaved work. Check before closing. Changes run sequentially and partial changes can remain if Cra stops a batch. Moving tabs between Spaces may change their profile. Use unique Space and folder names for move actions.

## Setup and data

Requires macOS, /Applications/Cra.app and Raycast. Open Cra and enable its local MCP server for moves, folder creation, closing and page reading. Check Cra for approval prompts. Allow Raycast to control Cra under Privacy & Security → Automation for tab switching and pausing.

The extension reads sidebar.json and archive.json from Cra's Application Support folder. It does not edit either file. Counts describe the saved sidebar, including sleeping tabs. Newly changed tabs may take a moment to appear. Tested with Cra 1.0.1. Cra can change its file formats.

Page search uses Cra's page_read tool, up to six chunks per page, and shows the first matching excerpt. It skips unavailable or restricted pages. The extension does not store page text or send queries to a search provider. Waking a page can cause the site to load.

## Development

From this directory with Node 22.22.2 or newer, run npm ci, npm test, npm run build and npm run dev. Stop the watcher with Control-C. The bundled icon comes from the installed Cra app for private use. Review branding before public distribution.
