# Workshop authoring handoff

Implemented the [Admin document editor designs](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=91-1723) in the routed admin remote. The library, metadata forms, outline, lesson editor and preview use the existing document and activity services. No draft or publishing workflow was added.

## Local verification

- All 159 Chrome tests passed, including nested settings links, real block insertion, save and retry navigation, linked activities and recovery after a partial save. The Angular app and spec compiler checks, source layout check and production build passed. The build emitted remoteEntry.js and the license file.
- An isolated host with fixture responses exercised direct workshop entry, the outline, page settings, preview and return in Chrome. Checked Academy light and Rewind dark, plus library, settings, canvas and picker widths at 390 × 844. This host used the built-in paragraph and heading blocks.
- The admin shell production build and seven browser tests passed. The document service build, generated contract build and 180 tests passed. The service tests used a model double.

## Delivery and remaining integration checks

Deploy service-document for activity relinking and mfe-shell-admin for themes and viewer clients before the remote. No editor version change or new package publication is needed. Verify a disposable workshop through the authenticated shell, including a custom block round trip, reload after relinking an activity, and failed-save recovery. No production writes, live database verification or deployment checks were performed. A full browser reload can discard unsaved work if the warning is ignored.

## Beta UI review · 2026-12-22

Use the authorized catalog for counts and resume position. Keep deletion behind a labelled menu with the existing name confirmation. Preserve draft fields when changing section on creation, keep the section fixed on edit and group thumbnail and form actions. Align the lesson bar, numbering and outline to the 72px admin header.

The production build and layout check passed. Tests ran with Angular AOT and Jasmine in JSDOM because local browser serving was unavailable. 157 of 160 Jasmine checks passed, including section switching and row actions. The same section focus, dialog focus and DataTransfer checks also failed on the unmodified baseline. The production build keeps script and style optimization and loads fonts through the existing stylesheet links, matching the other authoring remotes.

The shared header owns the 72px navigation bar and active menu. The admin shell resets scroll between authoring paths. Service contracts are unchanged.

## Section management · 2026-12-23

The [section catalog](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=122-1789) and [section form](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=122-2014) have desktop and mobile designs in Academy and Rewind, light and dark. Use the explicit management query when returning from the form. The ordinary entry route continues to open the first available workshop library.

The layout check, application and spec type checks and production build passed. The default local test builder aborted in esbuild. Angular AOT compilation and a standalone Jasmine run in Chrome passed all 162 specs. HTTP mocks cover saves and deletion.
