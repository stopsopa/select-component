---
name: composite-select
description: Add composite-select to a web page or app - a headless replacement of <select> (single select, multi-select, search / filter, remote search, tag input with creating new options). One npm package with a <composite-select> web component, a React wrapper and a plain class (CompositeManager); the dropdown is a native popover. Use when the user needs a custom select / multi-select / autocomplete / tags field, or mentions composite-select.
license: MIT
metadata:
  author: stopsopa
  version: "1.0.0"
  website: https://github.com/stopsopa/select-component
  created: "2026-12-09 19:00:00"
---

# composite-select

Live demos, native JS and React side by side, every example with the code to copy:
https://stopsopa.github.io/select-component/ - API reference: https://stopsopa.github.io/select-component/docs/api.html

## The one thing to understand

The component is **headless**: it draws the field (selected items) and the dropdown (options) and reports what
the user did. **It never changes its own state.** A click on an option only fires `onItemPick`; the option becomes
selected when your handler calls `setSelected()` (React: sets your state). Without handlers nothing happens.
That is why one component is a single select, a multi-select or a tag input: the handlers decide.

Two states, plain arrays of `{ id: number, label: string, ...anything }`:

- **options**: what the dropdown lists. `selected: true` on an option shows it as selected in the list
- **selected**: the items shown in the field

Three parts, each with its prefix (attributes / props) and its manager:

| prefix        | manager         | what                             |
| ------------- | --------------- | -------------------------------- |
| `selected-*`  | `mgr.selected`  | the field with the selected items |
| `options-*`   | `mgr.options`   | the dropdown: filter, list, footer |
| `container-*` | `mgr.container` | the popover holding the dropdown |

## Load

Nothing is copied from this skill: the library is the npm package `composite-select`.
Three stylesheets are always needed: two from the package, and `popover.css`, which is NOT in the package. It is
reused from the popover project, its home: https://github.com/stopsopa/popover (demo:
https://stopsopa.github.io/popover/demo/vanilla/positions.html?t=2). Always get the file from that repository and
copy it into the project, below as `./popover/popover.css`. Do not write your own and do not look for it in
`node_modules/composite-select`.

Browser: Popover API + CSS anchor positioning (Chrome / Edge 125+, Safari 26+,
Firefox 147+).

Plain html, no build step:

```html
<link rel="stylesheet" href="./popover/popover.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/composite-select@1/composition/selected-section/SelectedSectionManager.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/composite-select@1/composition/options-section/OptionsSectionManager.css" />
<script type="module">
  import "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/composite-select.js";
  import { togglePresenceOnTheList } from "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/helpers.js";
</script>
```

Bundler / React: `npm install composite-select`, then

```ts
import "composite-select/composite-select/composite-select"; // registers <composite-select> (not needed with the React wrapper)
import { CompositeSelect } from "composite-select/composite-select/react"; // React
import { CompositeManager, togglePresenceOnTheList } from "composite-select"; // class, helpers, types (Item)
import debounce from "composite-select/composite-select/debounce";

import "./popover/popover.css"; // from https://github.com/stopsopa/popover, see above
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";
```

## Native JS: multi-select

```html
<composite-select
  id="fruits"
  style="display: block; max-width: 420px"
  selected-label="Fruits"
  options-show-filter="false"
  options-show-footer="false"
  container-position="bottom"
></composite-select>

<script type="module">
  import "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/composite-select.js";
  import { togglePresenceOnTheList } from "https://cdn.jsdelivr.net/npm/composite-select@1/dist/esm/composite-select/helpers.js";

  const fruits = [
    { id: 1, label: "Apple" },
    { id: 2, label: "Banana" },
  ];

  const mgr = document.getElementById("fruits").getManager();

  // the one place which changes the selection: the field, and the marks in the list
  function select(list) {
    mgr.selected.setSelected(list);
    const ids = list.map((item) => item.id);
    mgr.options.setOptions(fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) })));
  }
  select([]);

  mgr.options.getSubscriber().bind("onItemPick", (item) => {
    select(togglePresenceOnTheList(mgr.selected.getSelected(), item));
  });
  // the × of one item. The id is always a string here
  mgr.selected.getSubscriber().bind("onDelete", (id) => {
    select(mgr.selected.getSelected().filter((item) => String(item.id) !== id));
  });
  mgr.selected.getSubscriber().bind("onClear", () => select([]));
</script>
```

Single select: `onItemPick` -> `mgr.selected.setSelected([{ ...item }]); mgr.container.hide();`

## React: multi-select

```tsx
import { useMemo, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import { togglePresenceOnTheList } from "composite-select";
import type { Item } from "composite-select";
// + the three css imports

const fruits: Item[] = [
  { id: 1, label: "Apple" },
  { id: 2, label: "Banana" },
];

export default function Fruits() {
  const [selected, setSelected] = useState<Item[]>([]);

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
  }, [selected]);

  return (
    <CompositeSelect
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruits"
      selected-selected={selected}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-show-filter={false}
      options-show-footer={false}
      options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, item))}
      container-position="bottom"
    />
  );
}
```

Methods (open / close, render functions): through a ref.

```tsx
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";

const element = useRef<CompositeSelectElement>(null);
<CompositeSelect ref={element} ... />;
element.current?.getManager()?.container.hide();
```

Memoize `options-options` and `selected-selected` (`useMemo` / state): a new array on every render sets the list
again on every render.

## Attributes / props

Html booleans: present or any value but `"false"` = on, `="false"` = off. React: `true` / `false`.

| attribute              | default        | what                                                        |
| ---------------------- | -------------- | ----------------------------------------------------------- |
| `selected-selected`    | `[]`           | selected items (html: JSON)                                 |
| `selected-label`       | none           | floating label of the field                                 |
| `selected-show-input`  | true           | text input of the field                                     |
| `selected-show-delete` | true           | the × of every selected item                                |
| `selected-disabled` / `-loading` / `-error` | false | states of the field                             |
| `options-options`      | `[]`           | options (html: JSON)                                        |
| `options-label`        | `Search...`    | label of the filter                                         |
| `options-show-filter`  | true           | text input at the top of the dropdown                       |
| `options-show-footer`  | true           | OK / Cancel                                                 |
| `options-max-height`   | none           | of the whole dropdown, the list scrolls                     |
| `options-disabled` / `-loading` | false | states of the dropdown                                      |
| `container-position`   | `cover-bottom` | `cover-*` opens over the field, `bottom` `top` ... next to it |
| `container-offset`     | `0px`          | distance from the field                                     |

## Events

Native JS: `mgr.<part>.getSubscriber().bind("onX", handler)` returns the function which removes the listener.
React: a prop, `<part>-onX` (one handler per event).

| part        | events                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `selected`  | `onFocus` `onInputChange` `onDelete(id: string)` `onClear` `onChange(selected)` `onComponentChange` |
| `options`   | `onItemPick(item)` `onInputChange` `onOk` `onCancel` `onHighlightChange(id)` `onClear` `onComponentChange` |
| `container` | `onClose`                                                                                      |

`onInputChange`: native JS `(event, previousValue)`, the text is `event.target.value`; React
`({ originalEvent, value, key, previousValue })`. In the field it also fires for `keydown` of Enter and of
Backspace in the empty input (`event.type === "keydown"`): use it to pick the highlighted option / remove the
last item.

## Methods used most

- `mgr.selected`: `setSelected(list)` `getSelected()` `setValue(text, fireEvent)` `getValue()` `setFocus()`
  `setLabel` `setDisabled` `setLoading` `setError` `setShowInput` `setShowDelete` `setRenderItem` `setRenderList`
- `mgr.options`: `setOptions(list)` `getOptions()` `getValue()` `setValue` `setLoading` `setDisabled`
  `setShowFilter` `setShowFooter` `setMaxHeight` `highlightAndScrollToElementOnTheList(id | null)`
  `pickHighlighted()` `setRenderItem` `setRenderList` `setRenderEmpty`
- `mgr.container`: `show()` `hide()` `setPosition()` `setOffset()`

## Recipes

Each is a demo with full code in both flavours (`https://stopsopa.github.io/select-component/demo/vanilla/<page>`).

| need                         | how                                                                                                   | page            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- | --------------- |
| OK / Cancel                  | footer on; `onItemPick` flips `selected` of the option only; `onOk` -> `setSelected(options marked)`; reset the marks in `selected.onFocus` | `confirm.html`  |
| filter in the dropdown       | `options.onInputChange` -> `setOptions(matching)`; matches are highlighted by the component; arrows + Enter work | `search.html?t=1` |
| typing in the field          | `options-show-filter="false"`, `container-position="bottom"`, `selected.onInputChange`                  | `search.html?t=2` |
| remote search                | debounce the handler, ignore out of date answers, `setLoading` / `setDisabled` while waiting           | `search.html?t=3` |
| own html of items            | `mgr.options.setRenderItem((item, defaultRender, search) => string \| element)`, `mgr.selected.setRenderItem((item, defaultRender) => element)` | `render.html`   |
| open / close from code       | `mgr.container.show()` / `hide()`                                                                       | `manager.html`  |
| no custom element            | `new CompositeManager(div, { select: {...}, options: {...} })`, `destroy()` at the end                   | `manager.html?t=3` |
| create new options (tags)    | add an extra option "create ..." when the typed text matches nothing, give it a real id in `onItemPick` | `tags.html`     |

## Do not

- Do not expect a pick to select anything by itself: bind `onItemPick`. The same for `onDelete` and `onClear`.
- Do not give `setSelected()` objects of your source list: it writes `selected: true` into them. Give copies
  (`{ ...item }`), or rebuild the options from the source on every change as in the examples above.
- Do not use `markSelectedByIds()` to clear marks: with an empty list of ids it returns the options unchanged.
  Mark inline: `list.map((o) => ({ ...o, selected: ids.includes(o.id) }))`.
- Do not put text typed by the user into `label` unescaped: the default renderers show labels as html.
- Do not hide the input of the field (`selected-show-input="false"`) and expect a click to open the dropdown:
  the dropdown opens on focus of that input. Open it yourself with `mgr.container.show()`.
- Do not put the component in a shadow root without loading the four stylesheets there: it uses light DOM and
  global css.
- Do not compare the `id` of `onDelete` with `===` to a number: it is a string.
