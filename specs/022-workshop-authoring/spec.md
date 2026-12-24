# Workshop authoring

Migrate the administrator journey to the Admin – Document Editor Figma frames (91:1723).

- FR-001 / AC-001. Authors can search, resume, open, create, edit, delete and order workshops within a section. Empty workshops open page creation. Keyboard reordering uses the complete list.
- FR-002 / AC-002. Creation opens the initial lesson. An outline shows the active item, its kind and position. Authors can place a lesson, lab or assessment, rename and reorder it, and change an activity link without replacing the outline entry. Confirmed writes are never repeated after a secondary failure.
- FR-003 / AC-003. Offer registered blocks, a read-only preview, visible save status, failed-save retry and recovery for unavailable pages. Do not record learner progress or discard edits on a fast navigation.
- FR-004 / AC-004. Preserve section management, existing admin navigation and theme choices. Support Academy and Rewind in both modes, narrow screens and keyboard interaction.

## Constitution Check

Use Angular standalone views, Material, typed requests and route tests. Retain current slugs, Mongo IDs, block JSON and federation pins. No publication state is implied.

## Beta UI review · 2026-12-22

[Document Editor](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=78-39270)

The active section had no count, the resume card omitted the page position and row thumbnails crowded long titles. Delete sat next to Edit. The form lacked a destination picker and buried the asset picker in a field. The lesson bar and outline used different offsets from the admin header.

## Section management · 2026-12-23

The explicit section catalog and the shared create/edit form follow Admin - Document Editor in Academy and Rewind, light and dark. Search matches names and descriptions. Row actions remain visible and separate from workshop links. Preview both artwork slots while editing. Use page scrolling and stack content on narrow screens. Back, Cancel and successful submissions return to the management catalog.
