# Workshop authoring handoff

Implemented the [Admin document editor designs](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=91-1723) in the routed admin remote. The library, metadata forms, outline, lesson editor and preview use the existing document and activity services. No draft or publishing workflow was added.

## Local verification

- All 159 Chrome tests passed, including nested settings links, real block insertion, save and retry navigation, linked activities and recovery after a partial save. The Angular app and spec compiler checks, source layout check and production build passed. The build emitted remoteEntry.js and the license file.
- An isolated host with fixture responses exercised direct workshop entry, the outline, page settings, preview and return in Chrome. Checked Academy light and Rewind dark, plus library, settings, canvas and picker widths at 390 × 844. This host used the built-in paragraph and heading blocks.
- The admin shell production build and seven browser tests passed. The document service build, generated contract build and 180 tests passed. The service tests used a model double.

## Delivery and remaining integration checks

Deploy service-document for activity relinking and mfe-shell-admin for themes and viewer clients before the remote. No editor version change or new package publication is needed. Verify a disposable workshop through the authenticated shell, including a custom block round trip, reload after relinking an activity, and failed-save recovery. No production writes, live database verification or deployment checks were performed. A full browser reload can discard unsaved work if the warning is ignored.
