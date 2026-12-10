---
name: composite-select-vanilla
description: composite-select in plain HTML / JavaScript / TypeScript, no framework - a headless replacement of <select> (single select, multi-select, OK / Cancel, search, remote data, tag input). The <composite-select> web component or the CompositeManager class, loaded as native ES modules from a cdn or bundled from npm. Use when the user needs a custom select / multi-select / autocomplete / tags field without React, or mentions composite-select.
license: MIT
metadata:
  author: stopsopa
  version: "1.0.0"
  website: https://github.com/stopsopa/select-component
  created: "2026-12-10 00:00:00"
---

# composite-select, plain HTML / JavaScript

Live demos, every example with its code and a complete "Use it in your project" page:
https://stopsopa.github.io/select-component/ (column "Native JS"), the first one:
https://stopsopa.github.io/select-component/demo/vanilla/basic.html?t=1 - API reference:
https://stopsopa.github.io/select-component/docs/api.html

React project: use the skill `composite-select-react` instead.

## The one thing to understand

The component is **headless**. It draws the field (selected items) and the dropdown (options) and reports what
the user did. **It never changes its own state.** A click on an option only fires `onItemPick`; the option becomes
selected when your handler says so. Without handlers nothing happens.

So the API is not "a select with options for the common cases". It is the **raw API of every part**, and you
compose the behaviour from it, granularly: what a pick means, whether the dropdown closes after it, whether there
is a filter, an OK / Cancel footer, a limit of selected items, where the options come from. Single select,
multi-select, confirm with OK, remote search, tag input are all the same component with different handlers.
When a requirement is unusual ("no more than 3", "the first pick closes, the next ones do not"), do not look for
an option: write it in the handler.

Two states, plain arrays of `{ id: number, label: string, ...anything }`:

- **options**: what the dropdown lists. `selected: true` on an option shows it as selected (marked) in the list
- **selected**: the items shown in the field

Marking an option in the list and having it in the field are two separate things, and both are yours to set.

## How it is composed

Four classes ("managers"), plain TypeScript, no framework. Each renders its part into a `<div>` it is given, has
setters / getters for its state and `getSubscriber()` for its events.

| manager                  | renders                                                                                                                                      | main methods                                                                                                                                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SelectedSectionManager` | the field: selected items, text input, clear button, floating label                                                                          | `setSelected(list)` `getSelected()` `setValue(text, fireEvent)` `getValue()` `setFocus()` `setLabel` `setDisabled` `setLoading` `setError` `setShowInput` `setShowDelete` `setRenderItem` `setRenderList`                                                              |
| `OptionsSectionManager`  | the dropdown: filter input, list of options, OK / Cancel footer                                                                              | `setOptions(list)` `getOptions()` `getValue()` `setValue` `setLabel` `setLoading` `setDisabled` `setShowFilter` `setShowFooter` `setMaxHeight` `highlightAndScrollToElementOnTheList(id \| null)` `pickHighlighted()` `setRenderItem` `setRenderList` `setRenderEmpty` |
| `ContainerManager`       | nothing of its own: shows one element next to another with the native Popover API                                                            | `show()` `hide()` `setPosition(position)` `setOffset(css length)`                                                                                                                                                                                                      |
| `CompositeManager`       | the three above wired together: the field is the anchor, the dropdown is the popover, focus of the field opens it, a click outside closes it | `.selected` `.options` `.container` (the three managers), `destroy()`                                                                                                                                                                                                  |

Layers on top, each a thin wrapper of the one below:

```
CompositeManager (class)          new CompositeManager(div, { select, options, container })
  └─ <composite-select>           web component: state as attributes, element.getManager() gives the CompositeManager
       └─ <CompositeSelect>       React component: attributes and events as props, ref.current.getManager()
```

Whatever layer you use, `mgr.selected`, `mgr.options` and `mgr.container` are the same three objects with the same
methods and events. Attributes / props are only a convenient way to set the initial and the declarative part of
the state; everything can be done through the manager.

(`<selected-section>` and `<options-section>` exist as separate web components / React wrappers too, for a field
or a list used alone. Rarely needed.)

## Load

Nothing is copied from this skill. The library is the npm package `composite-select`; one more file comes from
another project.

Three stylesheets are always needed. Two are in the package. The third one, `popover.css` (it places the dropdown
next to the field and flips it at the edges of the window), is **not in the package**: it belongs to another
project and is only reused here.

- `popover.css`: home https://github.com/stopsopa/popover, the current file:
  https://stopsopa.github.io/popover/skills/popover/popover.css
  **Always download it fresh from there** into the project (below: `./popover/popover.css`). Do not write your own, do not
  take a copy found elsewhere, do not look for it in `node_modules/composite-select`.

Optional, for the rest of the form around the component:

- `gcp-css.css`: home https://github.com/stopsopa/gcp-css, the current file:
  https://stopsopa.github.io/gcp-css/gcp-css/gcp-css.css
  The component looks like a field of gcp-css (the same floating label, borders, colours) and reads the same css
  variables (`--gcp-css-primary`, `--gcp-css-border`, `--gcp-css-error`, `--gcp-css-gray-text` ...), so inputs,
  checkboxes, radios and buttons styled by gcp-css match it. The component does not need the file. When the
  project wants the other controls to match, **download it fresh from its project**, do not write a look-alike.
  **Never put the class `gcp-css` on an element which contains the component**: put it on the other controls or
  on their own wrapper.

Browser: Popover API + CSS anchor positioning (Chrome / Edge 125+, Safari 26+, Firefox 147+).

### No build step: native ES modules of the browser

This is how the demo pages load it (open the "Use it in your project" tab of any example).

```html
<!-- downloaded from https://github.com/stopsopa/popover -->
<link rel="stylesheet" href="./popover/popover.css" />
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/composite-select@1/composition/selected-section/SelectedSectionManager.css"
/>
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/composite-select@1/composition/options-section/OptionsSectionManager.css"
/>

<composite-select id="fruits" selected-label="Fruits"></composite-select>

<script type="module">
  // registers <composite-select>
  import "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/composite-select.js";
  // helpers, each file on its own
  import { togglePresenceOnTheList } from "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/helpers.js";
  import debounce from "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/debounce.js";
  // the class, without the custom element
  import { CompositeManager } from "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/CompositeManager.js";
</script>
```

`@1` pins the major version. The modules import each other with relative paths, so nothing else is needed: no
import map, no bundler. To have no cdn at runtime, `npm install composite-select` and serve
`node_modules/composite-select/dist/esm/` and `node_modules/composite-select/composition/**/*.css` as static files,
with the same paths after the package name.

### With a bundler (Vite, webpack, esbuild ...)

```sh
npm install composite-select
```

```js
import "composite-select/composite-select/composite-select"; // registers <composite-select>
import { CompositeManager, togglePresenceOnTheList } from "composite-select"; // class, helpers, types (Item)
import debounce from "composite-select/composite-select/debounce";

import "./popover/popover.css"; // downloaded from https://github.com/stopsopa/popover
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";
```

Import the css once for the application. TypeScript: types are in the package (`Item`, `CompositeManager<T>`;
the element: `import type { CompositeSelect } from "composite-select/composite-select/composite-select"`).

## Getting to the managers

```js
// web component: after the module which registers it has been imported
const mgr = document.getElementById("fruits").getManager(); // CompositeManager

mgr.selected; // SelectedSectionManager: the field
mgr.options; // OptionsSectionManager: the dropdown
mgr.container; // ContainerManager: the popover

// no custom element: any <div>
const mgr = new CompositeManager(document.getElementById("parent"), {
  select: { label: "Fruits", selected: [], onDelete: (id) => {}, onClear: () => {} },
  options: { showFilter: false, showFooter: false, onItemPick: (item) => {} },
  container: {},
});
// ... and when the element goes away
mgr.destroy();
```

The options of the class are the attributes of the element in camelCase (`selected-show-input` ->
`select.showInput`, `options-max-height` -> `options.maxHeight`) plus the events as `onX` functions.
`<composite-select>` destroys its manager when it is removed from the page.

## Attributes

Html booleans: present or any value but `"false"` = on, `="false"` = off. React: `true` / `false`.

| attribute / prop                            | default        | what                                                                                                 |
| ------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------- |
| `selected-selected`                         | `[]`           | selected items (html: JSON)                                                                          |
| `selected-label`                            | none           | floating label of the field                                                                          |
| `selected-show-input`                       | true           | text input of the field                                                                              |
| `selected-show-delete`                      | true           | the × of every selected item                                                                         |
| `selected-disabled` / `-loading` / `-error` | false          | states of the field                                                                                  |
| `options-options`                           | `[]`           | options (html: JSON)                                                                                 |
| `options-label`                             | `Search...`    | label of the filter                                                                                  |
| `options-show-filter`                       | true           | text input at the top of the dropdown                                                                |
| `options-show-footer`                       | true           | OK / Cancel                                                                                          |
| `options-max-height`                        | none           | of the whole dropdown, the list scrolls                                                              |
| `options-disabled` / `-loading`             | false          | states of the dropdown                                                                               |
| `container-position`                        | `cover-bottom` | `cover-*` opens over the field, `bottom` `top` `bottom-left` ... next to it (classes of popover.css) |
| `container-offset`                          | `0px`          | distance from the field                                                                              |

Filter and footer are independent: show both, one, or none (`options-show-filter`, `options-show-footer`,
`mgr.options.setShowFilter()` / `setShowFooter()`). Without the filter the user can still type in the field
(`selected.onInputChange`); without the footer a pick is usually final.

## Events

`mgr.<part>.getSubscriber().bind("onX", handler)`: returns the function which removes the listener. Any number
of handlers per event.

| part        | events                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `selected`  | `onFocus` `onInputChange` `onDelete(id: string)` `onClear` `onChange(selected)` `onComponentChange`        |
| `options`   | `onItemPick(item)` `onInputChange` `onOk` `onCancel` `onHighlightChange(id)` `onClear` `onComponentChange` |
| `container` | `onClose`                                                                                                  |

`onInputChange(event, previousValue)`: the text is `event.target.value`. In the field it also fires for `keydown`
of Enter and of Backspace in the empty input (`event.type === "keydown"`): use it to pick the highlighted option /
remove the last item.

## Scenarios

All of them start from the same element. Only the handlers differ.

```html
<composite-select
  id="fruits"
  style="display: block; max-width: 420px"
  selected-label="Fruits"
  options-show-filter="false"
  options-show-footer="false"
  container-position="bottom"
></composite-select>
```

```js
const fruits = [
  { id: 1, label: "Apple" },
  { id: 2, label: "Banana" },
  { id: 3, label: "Cherry" },
];
const mgr = document.getElementById("fruits").getManager();

// the one place which changes the selection: the field, and the marks in the list
function select(list) {
  mgr.selected.setSelected(list);
  const ids = list.map((item) => item.id);
  mgr.options.setOptions(fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) })));
}
select([]);

// the same in every scenario: the × of one item (the id is a string here) and the clear button
mgr.selected.getSubscriber().bind("onDelete", (id) => {
  select(mgr.selected.getSelected().filter((item) => String(item.id) !== id));
});
mgr.selected.getSubscriber().bind("onClear", () => select([]));
```

### Single select: a pick replaces the selection and closes the dropdown

```js
mgr.options.getSubscriber().bind("onItemPick", (item) => {
  select([{ ...item }]);
  mgr.container.hide();
});
```

### Multi-select: a pick toggles the item, the dropdown stays open

```js
mgr.options.getSubscriber().bind("onItemPick", (item) => {
  select(togglePresenceOnTheList(mgr.selected.getSelected(), item));
  // mgr.container.hide();  <- add it when every pick should close the dropdown. Your decision, not an option
});
```

### A rule of your own: no more than 3

```js
mgr.options.getSubscriber().bind("onItemPick", (item) => {
  const selected = mgr.selected.getSelected();
  const isSelected = selected.some((s) => s.id === item.id);
  if (!isSelected && selected.length >= 3) {
    mgr.selected.setError(true); // or a message next to the field: simply do not select
    return;
  }
  mgr.selected.setError(false);
  select(togglePresenceOnTheList(selected, item));
});
```

Any other rule goes the same way: the handler decides, the component shows what it is told.

### OK / Cancel: marks in the list are a draft

Footer on. A pick only flips the mark of that option. OK makes the marked options the selection, Cancel closes
and the selection stays as it was. Here with the class instead of the element, to show both
(demos: https://stopsopa.github.io/select-component/demo/vanilla/confirm.html?t=1 and
https://stopsopa.github.io/select-component/demo/vanilla/manager.html?t=3).

```html
<div id="parent" style="max-width: 420px"></div>
```

```js
import { CompositeManager } from "composite-select";

const mgr = new CompositeManager(document.getElementById("parent"), {
  select: {
    label: "Fruits",
    selected: [{ id: 2, label: "Banana" }],
    // the field got focus (the component opens the dropdown itself): the draft starts from what is selected
    onFocus: resetDraft,
    // changes made in the field are immediate
    onDelete: (id) => {
      mgr.selected.setSelected(mgr.selected.getSelected().filter((item) => String(item.id) !== id));
      resetDraft();
    },
    onClear: () => {
      mgr.selected.setSelected([]);
      resetDraft();
    },
  },
  options: {
    showFilter: false,
    showFooter: true,
    // a pick changes only the mark of that option
    onItemPick: (item) => {
      mgr.options.setOptions(
        mgr.options
          .getOptions()
          .map((option) => (option.id === item.id ? { ...option, selected: !option.selected } : option)),
      );
    },
    // OK: the marked options become the selection
    onOk: () => {
      mgr.selected.setSelected(mgr.options.getOptions().filter((option) => option.selected));
      mgr.container.hide();
    },
    // Cancel: just close. The previous selection was never touched, the draft is rebuilt on the next focus
    onCancel: () => mgr.container.hide(),
  },
});

mgr.container.setPosition("bottom");

function resetDraft() {
  const ids = mgr.selected.getSelected().map((item) => item.id);
  mgr.options.setOptions(fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) })));
}
resetDraft();
```

### Filter in the dropdown

`options-show-filter` on (the default). The component highlights the matching text; arrows and Enter work.

```js
function show() {
  const search = mgr.options.getValue().trim().toLowerCase();
  const ids = mgr.selected.getSelected().map((item) => item.id);
  const found = fruits
    .filter((fruit) => fruit.label.toLowerCase().includes(search))
    .map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
  mgr.options.setOptions(found);
  return search ? found[0] : undefined;
}
mgr.options.getSubscriber().bind("onInputChange", () => {
  mgr.options.highlightAndScrollToElementOnTheList(show()?.id); // Enter picks the first match
});
```

Typing in the field instead (no filter in the dropdown): `options-show-filter="false"`, the same code with
`mgr.selected.getValue()` and `mgr.selected.getSubscriber().bind("onInputChange", ...)`; Enter:
`mgr.options.pickHighlighted()`. Demo: https://stopsopa.github.io/select-component/demo/vanilla/search.html?t=2

### Data loaded asynchronously: loading state, disabled while waiting

```js
import debounce from "composite-select/composite-select/debounce";

let found = [];
let lastRequest = 0;

function show() {
  const ids = mgr.selected.getSelected().map((item) => item.id);
  mgr.options.setOptions(found.map((item) => ({ ...item, selected: ids.includes(item.id) })));
}

function busy(on) {
  mgr.selected.setLoading(on); // loader in the field
  mgr.options.setLoading(on); // loader in the filter
  mgr.options.setDisabled(on); // the stale list can not be picked from
}

async function load() {
  const request = ++lastRequest;
  busy(true);
  try {
    const result = await fetch(`/api/search?q=${encodeURIComponent(mgr.options.getValue())}`).then((r) => r.json());
    if (request !== lastRequest) return; // a newer request was sent in the meantime: this answer is out of date
    found = result; // [{ id, label }, ...]
    show();
  } finally {
    if (request === lastRequest) busy(false);
  }
}

load(); // the first page of results
mgr.options.getSubscriber().bind("onInputChange", debounce(load, 300)); // one request after the last keystroke

mgr.options.getSubscriber().bind("onItemPick", (item) => {
  mgr.selected.setSelected(togglePresenceOnTheList(mgr.selected.getSelected(), item));
  show();
});
```

The selected items are objects you keep (`mgr.selected.getSelected()`), so they stay in the field when the list
shows other results. Demo: https://stopsopa.github.io/select-component/demo/vanilla/search.html?t=3

### Creating new options (tag input)

An extra option "create ..." is added when the typed text matches nothing; picking it makes a real item.
Demo: https://stopsopa.github.io/select-component/demo/vanilla/tags.html?t=1

```js
const known = ["angular", "react", "vue"].map((label, i) => ({ id: i + 1, label }));
let nextId = known.length + 1;
const CREATE = -1; // the id of the extra option

// labels are shown as html by the default renderers: keep what the user types plain
const typed = () =>
  mgr.selected
    .getValue()
    .trim()
    .toLowerCase()
    .replace(/[<>&"]/g, "");

function show() {
  const text = typed();
  const ids = mgr.selected.getSelected().map((item) => item.id);
  const found = known
    .filter((tag) => tag.label.includes(text))
    .map((tag) => ({ ...tag, selected: ids.includes(tag.id) }));
  if (text && !known.some((tag) => tag.label === text)) found.push({ id: CREATE, label: text });
  mgr.options.setOptions(found);
  mgr.options.highlightAndScrollToElementOnTheList(text ? found[0]?.id : null);
}
show();

// "create ..." looks different, the other options stay default
mgr.options.setRenderItem((item, defaultRender, search) => {
  const element = defaultRender(item, search);
  if (item.id === CREATE) element.querySelector("label").innerHTML = `+ create <strong>${item.label}</strong>`;
  return element;
});

mgr.options.getSubscriber().bind("onItemPick", (item) => {
  if (item.id === CREATE) {
    item = { id: nextId++, label: item.label }; // a new tag: an ordinary item from now on
    known.push(item);
  }
  mgr.selected.setSelected(togglePresenceOnTheList(mgr.selected.getSelected(), item));
  mgr.selected.setValue("", false); // the typed text is used up
  show();
});

mgr.selected.getSubscriber().bind("onInputChange", (e) => {
  if (e.type === "keydown" && e.key === "Enter") return mgr.options.pickHighlighted(); // fires onItemPick
  if (e.type === "keydown" && e.key === "Backspace") mgr.selected.setSelected(mgr.selected.getSelected().slice(0, -1));
  show();
});
```

(with `options-show-filter="false"` and `onDelete` / `onClear` calling `show()` after `setSelected`.)

### More

| need                                   | how                                                                                                                                                                                          | demo page          |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| initial value                          | `selected-selected='[{"id":2,"label":"Banana"}]'`, read it with `mgr.selected.getSelected()` or `selected.onChange`                                                                          | `basic.html?t=3`   |
| own html of items                      | `mgr.options.setRenderItem((item, defaultRender, search) => string \| element)`, `mgr.selected.setRenderItem((item, defaultRender) => element)`, `mgr.options.setRenderEmpty(() => element)` | `render.html`      |
| open / close, focus, disable from code | `mgr.container.show()` / `hide()`, `mgr.selected.setFocus()`, `setDisabled()`, `setError()`                                                                                                  | `manager.html?t=1` |
| every event, live                      |                                                                                                                                                                                              | `manager.html?t=2` |
| placement of the dropdown              | `container-position`, `container-offset`, `options-max-height`                                                                                                                               | `states.html?t=2`  |

Pages: `https://stopsopa.github.io/select-component/demo/vanilla/<page>`.

## Do not

- Do not expect a pick to select anything by itself: handle `onItemPick`. The same for `onDelete` and `onClear`.
- Do not give `setSelected()` / `selected-selected` objects of your source list: the component writes
  `selected: true` into them. Give copies (`{ ...item }`), or rebuild the options from the source on every change
  as in the examples.
- Do not use `markSelectedByIds()` to clear marks: with an empty list of ids it returns the options unchanged.
  Mark inline: `list.map((o) => ({ ...o, selected: ids.includes(o.id) }))`.
- Do not put text typed by the user into `label` unescaped: the default renderers show labels as html.
- Do not hide the input of the field (`selected-show-input="false"`) and expect a click to open the dropdown:
  the dropdown opens on focus of that input. Open it yourself with `mgr.container.show()`.
- Do not put the component in a shadow root without loading the three stylesheets there: it uses light DOM and
  global css.
- Do not compare the `id` of `onDelete` with `===` to a number: it is a string.
- Do not write your own `popover.css` and do not copy it from this skill or from `node_modules`: download it
  from https://github.com/stopsopa/popover.
