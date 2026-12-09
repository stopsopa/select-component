# queryparams (copy)

Copied from the queryparams skill: https://github.com/stopsopa/queryParams. Do not edit, the files are generated there.

State of the demo pages kept in the url: open tab, knobs of the examples, edited code (`../urlState.ts`).

Two copies in this repository, as the skill prescribes for each kind of project:

- `demo/queryparams/core/*.js` (+ `.d.ts`): native JS pages, no build step.
  Imported in `demo/home.ts`, `demo/vanilla/page.ts`, `demo/vanilla/urlBar.ts`.
- `vite-project/demo/queryparams/core/*.ts` + `react/useQueryParams.ts`: React pages.
  Imported in `vite-project/demo/react/Page.tsx`, `UrlBar.tsx`.

To find usages search for: `createQueryParams`, `createLocationStore`, `createUseQueryParams`.
