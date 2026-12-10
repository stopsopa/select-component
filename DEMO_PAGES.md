# Demo pages

How the demo site of `composite-select` works and what every file in it is for.

The site is the homepage (`index.html`) plus 7 demos. Every demo exists twice, with the same behaviour:

- **native JS**: plain html pages using the `<composite-select>` web component, native ES modules, no bundler
- **React**: pages built by Vite, using the React wrapper from the npm package

Each demo page is a row of tabs: "About" and one tab per example. An example is the running component next to
its code, and a second code tab with the complete snippet for a project.

## Run it

```bash
# terminal 1: the server of the repository, http://0.0.0.0:5678/
xx dev

# terminal 2: demo/*.ts -> demo/*.js, and watch (native JS flavour)
xx demo

# after changing anything in the React flavour or in the library
/bin/bash build.sh          # library -> dist/, demo glue -> .js, links.sh (old dist, see below)
/bin/bash links.sh          # the package again, with the fresh dist, into vite-project/node_modules
(cd vite-project && npm run build)
```

Then open `http://0.0.0.0:5678/`.

Two things which are easy to trip on:

- **The React pages are served from `vite-project/dist/`**, not from the Vite dev server. The links between the
  flavours, "up .." and "API" point to files of the repository, which Vite does not serve. `npm run dev` in
  `vite-project/` shows the React pages, but those links are dead there.
- **`build.sh` runs `links.sh` before it builds `dist/`**, so the package unpacked into
  `vite-project/node_modules/composite-select` has the previous `dist/`. After a change in `composition/` run
  `links.sh` once more (CI does: it has a separate "link" step after "build").

Tests: every example in both flavours, the same steps for both.

```bash
/bin/bash playwright.sh -- demo/demo.e2e.ts
```

## The big picture

```
                      demo/demos.ts            registry: demos, examples, all texts
                      demo/urlState.ts         what is kept in the url
                      demo/knobs.ts            radios which rewrite the code
                      demo/use.ts              "Use it in your project"
                            │
            ┌───────────────┴────────────────┐
            │                                │
   native JS flavour                   React flavour
   demo/vanilla/<slug>.html            vite-project/demo/react/<slug>.html
   demo/vanilla/page.ts                vite-project/demo/react/main.tsx + Page.tsx
   demo/vanilla/examples/              vite-project/demo/react/examples/
     <slug>/<name>.htm                   <slug>/<name>.tsx
            │                                │
   loads composition/*.js              imports "composite-select" from
   straight from the repository        node_modules (npm pack, links.sh)
```

The four shared files at the top have no dependencies and are plain TypeScript. The native JS pages load them
transpiled to `.js`, Vite imports the `.ts` directly. Because both flavours use the same registry and the same
url configs, a page of one flavour and its twin always have the same tabs, texts, radios and url keys.

### One page = one html file + `data-demo`

All 14 demo pages are nearly empty. What differs is one attribute:

```html
<html lang="en" data-demo="search">
```

The script of the page (`page.ts` or `main.tsx`) reads it, finds the demo in `demos.ts` and renders everything:
navigation, tabs, texts, examples, editors.

### Examples: what you read is what runs

| | native JS | React |
| --- | --- | --- |
| file | `demo/vanilla/examples/<slug>/<name>.htm` | `vite-project/demo/react/examples/<slug>/<name>.tsx` |
| how it runs | fetched as text, injected with `createContextualFragment` (its `<link>` and `<script type="module">` work) | imported as a component (`import.meta.glob`) |
| how it is shown | the same text in the editor | the same file imported as text (`?raw`) |
| live editing | yes: an edit is rendered again after 400 ms | no: a component can not be run from text |

Rules for a native JS example, because it is run again on every edit and all examples of a page are in the DOM
at once (one per tab):

- ids unique on the page (the examples use their own name: `id="single"`, `id="single-out"`)
- the script touches only its own elements
- no listeners on `document` / `window`, no timers left running

`<composite-select>` destroys its manager when it is removed from the page, so nothing is left behind.
(`manager/class.htm` is the exception: `new CompositeManager()` is not destroyed on an edit and leaves one
click listener on `document` per edit. Harmless on a demo page.)

A React example imports the package by its name and its own three css files (two of the package, and
`popover.css` is loaded by the html of the page, see below), so the file is complete on its own.

### "Use it in your project"

Not a second file: `demo/use.ts` makes it from the code of the example.

- `useVanilla(html)`: rewrites the paths of the repository to the cdn
  (`../../composition/x/y.js` -> `https://cdn.jsdelivr.net/npm/composite-select@latest/dist/esm/x/y.js`, css
  likewise) and wraps the fragment into a whole html document, `<link>` tags in `<head>`.
- `useReact(tsx)`: the same code with a header saying how to install.

`popover.css` is not a part of the package: it is reused from https://github.com/stopsopa/popover (`popover` in
`demo/use.ts`) and this repository has no copy of it. A native JS example has a `<link>` to the file on the
homepage of that project, the React pages have the same `<link>` in their html (an url can not be imported), the
example has a comment in that place. In "Use it in your project" a comment says where to get the file; the React
snippet imports it as `./popover/popover.css`.

The "Install" tab of the homepage uses the same two functions on the first example (`basic/single`).

### Knobs

An example can have radios above it (`knobs` in `demos.ts`). The chosen values are written **into its code**,
so the code shown is always the code which runs.

```
native JS (.htm)    selected-error="{{error}}"               ->  selected-error="true"
React (.tsx)        selected-error={knob<boolean>("error")}  ->  selected-error={true}
                    container-position={knob("position")}    ->  container-position="bottom"
```

In React the component reads the values with `useKnobs()` (a context filled by `Page.tsx`); the lines with
`useKnobs` are removed from the code shown. The first value of a knob is its default.

### What is kept in the url

Through the queryparams library, configs in `demo/urlState.ts`. `2` below is the number of the example, as on
its tab.

| key | what | set by |
| --- | --- | --- |
| `t=2` | open tab: 0 "About", then the examples. Homepage: 0 "Demos", 1 "Install", 2 "Skill", 3 "Development pages" | a click on a tab |
| `c=1` | open code sub-tab, the same for all examples: 0 "Code of this demo", 1 "Use it in your project" | a click on a sub-tab |
| `k2=bottom,8px` | values of the knobs of example 2, in their order | a radio |
| `s2=2,4` | ids of the items selected in the component of example 2 (`s2=` nothing selected, where the example starts with a selection). Only ids: the options stay in the code | picking / removing an item |
| `g=1` | homepage, tab "Skill": "Install globally (-g)" is ticked | the checkbox |
| `h2=...` | code of example 2 edited, native JS, lz-string | typing in the editor |
| `x2=...` | the same, React | |
| `u2=...` / `v2=...` | "Use it in your project" of example 2 edited: native JS / React | |

Tabs and knobs add an entry to the browser history (the back button returns), typing does not.
A value equal to its default is not in the url. "reset" in the navigation is the page with
only `t` left: everything back to its default, the open tab stays (`resetSearch` in `demo/urlState.ts`).

**"the same in React" / "the same in native JS"** is a link to the twin page with the whole current query
string. `t`, `c` and `k` mean the same in both flavours, so the other page opens on the same tab with the same
radios. Edited code has separate keys per flavour, because the two show different code.

## Files

### Root

| file | what |
| --- | --- |
| `index.html` | Homepage. Four tabs: the table of the demos (filled by `demo/home.ts`), "Install" (complete snippets in `<ace-editor>`), "Skill" (how to install the agent skill: name, commands with copy buttons, link to GitHub, "Install globally (-g)" adds `-g` to every command), "Development pages" (links to the pages used while developing the library). |
| `skills/composite-select-vanilla/SKILL.md`, `skills/composite-select-react/SKILL.md` | The agent skills presented on the "Skill" tab, one per flavour: how the managers are composed, how to load the library, the scenarios (single, multi, OK / Cancel, remote data, creating options), for a coding agent. One file each, the library comes from npm, `popover.css` from the popover project. Installed with `npx skills add stopsopa/select-component`. |
| `skills.sh.json` | Tells `npx skills` where the skills of the repository are (`./skills`). |
| `DEMO_PAGES.md` | This file. |
| `DEV.md` | Development notes; its "demo pages" section is the short version of this file. |
| `build.sh` | Builds the library; also runs `node demo/transpile.ts`. |
| `xx.cjs` | Commands: `xx dev` (the server), `xx demo` (transpile the demo glue and watch). |
| `.npmignore` | `/demo/`, `/skills/` and `skills.sh.json` are excluded: the demo site and the skill are not part of the npm package. |

### `demo/`: shared by both flavours, and the homepage

| file | what |
| --- | --- |
| `demos.ts` | **The registry.** Array of demos in the order they are presented (simplest first). A demo: `slug`, `title`, `summary` (homepage), `intro` (html of the "About" tab), `examples`. An example: `name` (its file), `title` (its tab), `text` (html above it), optional `knobs`. Also `vanillaPage(slug)` / `reactPage(slug)` (where a page is, from the root), `sourceUrl()`, `explanation()`. |
| `urlState.ts` | Configs of the url state: `pageConfig` (tab, code sub-tab), `codeConfig` (edited code, lz-string), `knobsConfig`, `codeKey` (adds the number of the example to a key). |
| `selection.ts` | The selection of an example in the url (`s2=2,4`): the config, `createUrlSelection` (binds a manager to the url), `withoutUrlSelection` (removes the call from a code). |
| `knobs.ts` | Knobs: `knobValues` (url -> values), `encodeKnobs` (values -> url), `applyKnobs` (writes the values into the code), `knobId`. Copied from the popover project. |
| `use.ts` | "Use it in your project": `useVanilla`, `useReact`, `cdnPaths`, and `cdn`, the url of the package with its major version. |
| `techIcons.ts` | The two svg icons (JS, React) and their names. |
| `home.ts` | Script of the homepage: fills the table from `demos.ts`, keeps its tabs in the url, fills the two "Install" editors from the files of `basic/single`, and runs the "Skill" tab (copy buttons with the "copied" tooltip, `-g` checkbox kept in the url). |
| `demo.css` | Layout of the frame only: url bar, navigation, columns, the dashed area of an example (`.live`), code cues, knobs, homepage. Two helper classes the examples use: `.out` (printed value / log), `.row` (buttons). Nothing here is needed to use the component. |
| `transpile.ts` | `x.ts` -> `x.js` next to it, for `demo/` and `demo/vanilla/` (not recursive, not `*.e2e.ts`). `--watch` to keep going. Rewrites `./x.ts` imports to `./x.js`. |
| `*.js` | Generated by `transpile.ts` from the `.ts` next to it. Do not edit. |
| `demo.e2e.ts` | Playwright. 16 tests run for both flavours with the same selectors, plus two for the homepage (the table, the "Skill" tab). |
| `favicon.svg` | Icon of the homepage and the native JS pages. |

### `demo/vanilla/`: the native JS flavour

| file | what |
| --- | --- |
| `<slug>.html` (7) | The pages: `basic`, `confirm`, `search`, `states`, `render`, `manager`, `tags`. Load the css of the frame, `<ace-editor>`, lz-string (cdn, global), `<alert-box>`, and `page.js`. |
| `page.ts` | Renders a page: navigation, tabs, for every example its text, knobs, live area and two editors. Binds everything to the url. Renders an example from the editor (edited code from the url, or the file). |
| `urlSelection.ts` | `urlSelection()` for the examples: `demo/selection.ts` with the queryparams copy of this flavour. |
| `urlBar.ts` | The strip at the top with the current url and a copy button. |
| `examples/<slug>/<name>.htm` (15) | The examples. Three `<link>` tags, the markup, one `<script type="module">`. Paths are relative to the page: `../../composition/...`. |

### `vite-project/demo/`: the React flavour

Built by the existing Vite project as extra pages (`vite.config.ts`: every `demo/react/*.html` is an input) to
`vite-project/dist/demo/react/`.

| file | what |
| --- | --- |
| `react/<slug>.html` (7) | The pages. Load `<ace-editor>`, `<alert-box>` and `main.tsx`. |
| `react/main.tsx` | One entry for all pages: finds the demo, loads its examples as components and as text, renders `<Page>`. |
| `react/Page.tsx` | The page: the same frame as `page.ts`, as components. `Code` is one editor bound to its url key, `ExampleBody` one tab. `root` is the path from a built page to the root of the repository. |
| `react/UrlBar.tsx` | The strip with the current url. |
| `react/urlSelection.ts` | `useUrlSelection()` (state of an example <-> url) and `urlSelection()` (for `manager/class.tsx`). |
| `react/knobs.tsx` | `KnobsContext` and `useKnobs()` for the examples with knobs. |
| `react/custom-elements.d.ts` | JSX type of `<ace-editor>`. |
| `react/examples/<slug>/<name>.tsx` (15) | The examples: one default exported component each. |

### Copies of other libraries

| files | what |
| --- | --- |
| `demo/tabs/vanilla-tabs.css`, `vanilla-tabs.esm.js` (+ `.d.ts`) | Tabs, native JS (https://github.com/stopsopa/tabs). The css is the only copy, the React pages import it too. |
| `vite-project/demo/tabs/Tabs.tsx` | The same tabs as a React component. |
| `demo/queryparams/core/*.js` (+ `.d.ts`) | Url state, native JS (https://github.com/stopsopa/queryParams). See `demo/queryparams/README.md`. |
| `vite-project/demo/queryparams/core/*.ts`, `react/useQueryParams.ts` | The same library for React. |

Look of the frame: gcp-css (`https://stopsopa.github.io/gcp-css/gcp-css/gcp-css.css`, loaded by the html of every
demo page and of the homepage). It styles links, buttons, radios and checkboxes where the class `gcp-css` is: the
navigation, the url bar, the knobs, "reset the code", the checkbox of the "Skill" tab, the buttons of
`manager/control`, and every link of a text (`gcpLinks()` in `demo/demos.ts` puts a `<span class="gcp-css">` around
it). **Never put the class on an element which contains the component** (`.live`, the tabs, the page): the
component has to look the way its own css makes it. `demo/demo.css` is the layout only.

Loaded from a cdn, nothing in the repository: gcp-css, `<ace-editor>` (the editors), `<alert-box>` (the note above an
example), lz-string (native JS pages; the React pages have it from npm), the GitHub ribbon of the homepage.

## The demos

| # | slug | examples (`name`) | what it adds |
| --- | --- | --- | --- |
| 1 | `basic` | `single`, `multi`, `value` | one element, options, three handlers |
| 2 | `confirm` | `footer` | OK / Cancel: marks in the list are a draft |
| 3 | `search` | `filter`, `inline`, `remote` | filter in the dropdown, typing in the field, remote with debounce and loader |
| 4 | `states` | `field`, `dropdown` | every attribute, switched with knobs |
| 5 | `render` | `items`, `empty` | own html for options, selected items, empty list |
| 6 | `manager` | `control`, `events`, `class` | `getManager()`, every event, `CompositeManager` without the element |
| 7 | `tags` | `create` | tag input: pick or create, everything above together |

## Recipes

**Add an example to a demo**

1. `demo/demos.ts`: an entry in `examples` of the demo (`name`, `title`, `text`).
2. `demo/vanilla/examples/<slug>/<name>.htm`: copy a neighbour. Change the id.
3. `vite-project/demo/react/examples/<slug>/<name>.tsx`: copy a neighbour.
4. `demo/demo.e2e.ts`: a test inside the loop over the flavours.
5. `node demo/transpile.ts` and `(cd vite-project && npm run build)`.

**Add a demo**

1. `demo/demos.ts`: an entry in `demos`, at the place it should have in the order.
2. Copy `demo/vanilla/basic.html` and `vite-project/demo/react/basic.html` to `<slug>.html`, change `data-demo`
   (and the title, the comment).
3. Its examples, as above. The homepage, navigation and prev / next links follow the registry.
4. `demo/demo.e2e.ts`: the homepage test follows the registry by itself; add tests for the examples.

**The selection of an example in the url**: one call in the example, the only line in it which is there for the
demo page (`demo/selection.ts`; removed from "Use it in your project"). The number is the one of the example,
`fruits` the items the ids of the url point to, `select` how the example changes its selection when that is more
than `setSelected` (marks in the list):

```
native JS (.htm)    import urlSelection from "./urlSelection.js";
                    urlSelection(2, mgr, fruits, select);                    at the end of the script
React (.tsx)        import { useUrlSelection } from "../../urlSelection.ts";
                    useUrlSelection(2, selected, setSelected, fruits);       after the state
```

**Add a knob**: `knobs` of the example in `demos.ts` (first value = default), `{{name}}` in the `.htm`,
`knob("name")` / `knob<boolean>("name")` in the `.tsx`. Nothing else.

**A link from a text in `demos.ts` to a file of the repository**: `<a data-root-link="docs/api.html">`. The two
flavours are at different depths, each page fills in the `href`.

**The package got a new major version**: `cdn` in `demo/use.ts`.

## Things to know

- The examples mark the options inline (`fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }))`)
  instead of using `markSelectedByIds()`: with an empty list of ids the helper returns the options unchanged, so
  old `selected: true` flags survive.
- `setSelected()` writes `selected: true` into the objects it gets. The examples give it copies, or objects
  which are rebuilt from the source list on every change.
- The default renderers put `label` into the page as html. `tags/create` removes `< > & "` from typed text
  for that reason.
- Boolean props of the React wrapper: `false` is passed as `="false"`. That is what makes
  `options-show-footer={false}` work from the first render.
- GitHub Pages publishes the repository as it is after the CI build, so `demo/` and `vite-project/dist/` are
  both there and the relative links between them work the same as locally.
