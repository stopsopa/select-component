---
name: composite-select-react
description: composite-select in React - a headless replacement of <select> (single select, multi-select, OK / Cancel, search, remote data, tag input). The <CompositeSelect> component from the npm package composite-select, with state as props, events as props, the managers through a ref. Use when the user needs a custom select / multi-select / autocomplete / tags field in a React application, or mentions composite-select.
license: MIT
metadata:
  author: stopsopa
  version: "1.0.0"
  website: https://github.com/stopsopa/select-component
  created: "2026-12-10 00:00:00"
---

# composite-select, React

Live demos, every example with its code and a "Use it in your project" version:
https://stopsopa.github.io/select-component/ (column "React"), the first one:
https://stopsopa.github.io/select-component/vite-project/dist/demo/react/basic.html?t=1 - API reference:
https://stopsopa.github.io/select-component/docs/api.html

No React (plain html page, web component, the class alone): use the skill `composite-select-vanilla` instead.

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

In React "your handler says so" means: the handler sets **your state**, and the state goes back in as a prop.
The component is fully controlled.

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

Nothing is copied from this skill. The library is the npm package `composite-select` (React 18 or newer, any
bundler which can import css: Vite, Next.js, webpack ...); one more file comes from another project.

```sh
npm install composite-select
```

Three stylesheets are always needed. Two are in the package. The third one, `popover.css` (it places the dropdown
next to the field and flips it at the edges of the window), is **not in the package**: it belongs to another
project and is only reused here.

- `popover.css`: home https://github.com/stopsopa/popover, the current file:
  https://stopsopa.github.io/popover/skills/popover/popover.css
  **Always download it fresh from there** into the project (below: `src/popover/popover.css`). Do not write your own, do not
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

```tsx
import { CompositeSelect } from "composite-select/composite-select/react";
import { togglePresenceOnTheList } from "composite-select"; // helpers, the class CompositeManager
import type { Item } from "composite-select";
import debounce from "composite-select/composite-select/debounce";

// once for the application (its entry file) or in the component
import "./popover/popover.css"; // downloaded from https://github.com/stopsopa/popover
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";
```

`<CompositeSelect>` registers the custom element itself: importing it is enough. That import needs a browser
(`customElements`, `HTMLElement`), so with server rendering load the component on the client only
(Next.js: `dynamic(() => import("./MySelect"), { ssr: false })`).

## Props

The attributes of the web component, with the same names, as props: `selected-*` the field, `options-*` the
dropdown, `container-*` the popover. Arrays and booleans are real values, not strings.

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

**Memoize `options-options` and `selected-selected`** (`useMemo` / state): a new array on every render sets the
list again on every render.

## Events

Props too: `<part>-onX`, one handler per event.

| part        | events                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `selected`  | `onFocus` `onInputChange` `onDelete(id: string)` `onClear` `onChange(selected)` `onComponentChange`        |
| `options`   | `onItemPick(item)` `onInputChange` `onOk` `onCancel` `onHighlightChange(id)` `onClear` `onComponentChange` |
| `container` | `onClose`                                                                                                  |

`onInputChange({ originalEvent, value, key, previousValue })`. In the field it also fires for `keydown` of Enter
and of Backspace in the empty input (`originalEvent.type === "keydown"`): use it to pick the highlighted option /
remove the last item.

## Getting to the managers

Props cover the state and the events. Everything imperative (open / close, focus, highlight, render functions)
is a method of a manager, reached through a ref. This is the React-specific part: there is no `document.getElementById`.

```tsx
import { useRef } from "react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";

const element = useRef<CompositeSelectElement>(null);
const mgr = () => element.current!.getManager()!; // CompositeManager: .selected .options .container

<CompositeSelect ref={element} ... />;

mgr().container.hide(); // in a handler
useEffect(() => { mgr().options.setRenderItem(...) }, []); // set up once, after the first render
```

- In handlers and effects only: the ref is empty during the first render.
- Do not call `mgr().selected.setSelected()` / `mgr().options.setOptions()` for a state which is also a prop: the
  next render sets the prop again. State through props, actions through the manager.
- For more than one handler of an event: `mgr().options.getSubscriber().bind("onItemPick", handler)` in an effect
  (returns the function which removes it).
- No element at all: `new CompositeManager(div, { select, options, container })` in an effect with
  `return () => mgr.destroy()`. Then it is the plain class, see the skill `composite-select-vanilla`.

## Scenarios

The same component in all of them. Only the handlers differ.

```tsx
const fruits: Item[] = [
  { id: 1, label: "Apple" },
  { id: 2, label: "Banana" },
  { id: 3, label: "Cherry" },
];
```

### Single select: a pick replaces the selection and closes the dropdown

```tsx
export default function Single() {
  const element = useRef<CompositeSelectElement>(null);
  const [selected, setSelected] = useState<Item[]>([]);

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruit"
      selected-selected={selected}
      selected-onDelete={() => setSelected([])}
      selected-onClear={() => setSelected([])}
      options-options={fruits}
      options-show-filter={false}
      options-show-footer={false}
      options-onItemPick={(item) => {
        setSelected([{ ...item }]); // a copy: the component marks the selected objects with selected: true
        element.current?.getManager()?.container.hide();
      }}
      container-position="bottom"
    />
  );
}
```

### Multi-select: a pick toggles the item, the dropdown stays open

```tsx
export default function Multi() {
  const [selected, setSelected] = useState<Item[]>([]);

  // the marks in the list follow the selection
  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
  }, [selected]);

  return (
    <CompositeSelect
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruits"
      selected-selected={selected}
      // the × of one item. The id is always a string here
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

Closing after every pick is one more line in `options-onItemPick` (`container.hide()` through the ref). Your
decision, not an option.

### A rule of your own: no more than 3

```tsx
const [error, setError] = useState(false);

<CompositeSelect
  selected-error={error}
  options-onItemPick={(item) => {
    const isSelected = selected.some((s) => s.id === item.id);
    if (!isSelected && selected.length >= 3) return setError(true); // simply do not select
    setError(false);
    setSelected(togglePresenceOnTheList(selected, item));
  }}
  ...
/>;
```

Any other rule goes the same way: the handler decides, the component shows what it is told.

### OK / Cancel: marks in the list are a draft

Footer on. A pick only flips the mark of that option. OK makes the marked options the selection, Cancel closes
and the selection stays as it was.
Demo: https://stopsopa.github.io/select-component/vite-project/dist/demo/react/confirm.html?t=1

```tsx
export default function Confirm() {
  const element = useRef<CompositeSelectElement>(null);
  const [selected, setSelected] = useState<Item[]>([]);
  // the draft: ids marked in the open dropdown
  const [draft, setDraft] = useState<number[]>([]);

  const options = useMemo(() => fruits.map((fruit) => ({ ...fruit, selected: draft.includes(fruit.id) })), [draft]);

  const hide = () => element.current?.getManager()?.container.hide();

  // changes made in the field are immediate: the selection and the draft together
  const select = (list: Item[]) => {
    setSelected(list);
    setDraft(list.map((item) => item.id));
  };

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruits"
      selected-selected={selected}
      // the field got focus (the component opens the dropdown itself): the draft starts from what is selected
      selected-onFocus={() => setDraft(selected.map((item) => item.id))}
      selected-onDelete={(id) => select(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => select([])}
      options-options={options}
      options-show-filter={false}
      options-show-footer={true}
      // a pick changes only the mark of that option
      options-onItemPick={(item) =>
        setDraft(draft.includes(item.id) ? draft.filter((id) => id !== item.id) : [...draft, item.id])
      }
      // OK: the marked options become the selection
      options-onOk={() => {
        setSelected(fruits.filter((fruit) => draft.includes(fruit.id)).map((fruit) => ({ ...fruit })));
        hide();
      }}
      // Cancel: just close. The previous selection was never touched, the draft is rebuilt on the next focus
      options-onCancel={hide}
      container-position="bottom"
    />
  );
}
```

### Filter in the dropdown

`options-show-filter` on (the default). The component highlights the matching text; arrows and Enter work.

```tsx
const [search, setSearch] = useState("");

const options = useMemo(() => {
  const ids = selected.map((item) => item.id);
  return fruits
    .filter((fruit) => fruit.label.toLowerCase().includes(search.trim().toLowerCase()))
    .map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
}, [selected, search]);

// Enter picks the first match
useEffect(() => {
  mgr().options.highlightAndScrollToElementOnTheList(search ? options[0]?.id : null);
}, [search, options]);

<CompositeSelect ref={element} options-options={options} options-onInputChange={({ value }) => setSearch(value)} ... />;
```

Typing in the field instead: `options-show-filter={false}` and `selected-onInputChange` (Enter:
`mgr().options.pickHighlighted()`).
Demo: https://stopsopa.github.io/select-component/vite-project/dist/demo/react/search.html?t=2

### Data loaded asynchronously: loading state, disabled while waiting

```tsx
export default function Remote() {
  const [selected, setSelected] = useState<Item[]>([]);
  const [found, setFound] = useState<Item[]>([]); // what the server returned last
  const [busy, setBusy] = useState(false);
  const lastRequest = useRef(0);

  const load = useCallback(async (text: string) => {
    const request = ++lastRequest.current;
    setBusy(true);
    try {
      const result: Item[] = await fetch(`/api/search?q=${encodeURIComponent(text)}`).then((r) => r.json());
      if (request !== lastRequest.current) return; // a newer request was sent in the meantime: out of date
      setFound(result);
    } finally {
      if (request === lastRequest.current) setBusy(false);
    }
  }, []);

  // the first page of results
  useEffect(() => {
    load("");
  }, [load]);

  // one request 300 ms after the last keystroke, not one per key
  const search = useMemo(() => debounce(load, 300), [load]);

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return found.map((item) => ({ ...item, selected: ids.includes(item.id) }));
  }, [found, selected]);

  return (
    <CompositeSelect
      selected-label="Scientists"
      selected-selected={selected}
      selected-loading={busy} // loader in the field
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-label="Search on the server..."
      options-show-footer={false}
      options-loading={busy} // loader in the filter
      options-disabled={busy} // the stale list can not be picked from
      options-onInputChange={({ value }) => search(value)}
      options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, item))}
    />
  );
}
```

The selected items are objects in your state, so they stay in the field when the list shows other results.
Demo: https://stopsopa.github.io/select-component/vite-project/dist/demo/react/search.html?t=3

### Creating new options (tag input)

An extra option "create ..." is added when the typed text matches nothing; picking it makes a real item.
Demo: https://stopsopa.github.io/select-component/vite-project/dist/demo/react/tags.html?t=1

```tsx
const initial: Item[] = ["angular", "react", "vue"].map((label, i) => ({ id: i + 1, label }));
const CREATE = -1; // the id of the extra option

export default function Tags() {
  const element = useRef<CompositeSelectElement>(null);
  const mgr = () => element.current!.getManager()!;

  const [known, setKnown] = useState(initial); // created tags are added here
  const nextId = useRef(initial.length + 1);
  const [selected, setSelected] = useState<Item[]>([]);
  const [text, setText] = useState(""); // typed in the field

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    const found: Item[] = known
      .filter((tag) => tag.label.includes(text))
      .map((tag) => ({ ...tag, selected: ids.includes(tag.id) }));
    if (text && !known.some((tag) => tag.label === text)) found.push({ id: CREATE, label: text });
    return found;
  }, [known, selected, text]);

  // while typing the first option is highlighted: Enter picks it
  useEffect(() => {
    mgr().options.highlightAndScrollToElementOnTheList(text ? options[0]?.id : null);
  }, [text, options]);

  // "create ..." looks different, the other options stay default
  useEffect(() => {
    mgr().options.setRenderItem((item, defaultRender, search) => {
      const el = defaultRender(item, search) as HTMLElement;
      if (item.id === CREATE) el.querySelector("label")!.innerHTML = `+ create <strong>${item.label}</strong>`;
      return el;
    });
  }, []);

  return (
    <CompositeSelect
      ref={element}
      selected-label="Tags"
      selected-selected={selected}
      selected-onInputChange={({ originalEvent, key, value }) => {
        if (originalEvent.type === "keydown" && key === "Enter") return mgr().options.pickHighlighted(); // fires onItemPick
        if (originalEvent.type === "keydown" && key === "Backspace") return setSelected(selected.slice(0, -1));
        // labels are shown as html by the default renderers: keep what the user types plain
        setText(
          value
            .trim()
            .toLowerCase()
            .replace(/[<>&"]/g, ""),
        );
      }}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-show-filter={false}
      options-show-footer={false}
      options-onItemPick={(item) => {
        let tag = item;
        if (item.id === CREATE) {
          tag = { id: nextId.current++, label: item.label }; // a new tag: an ordinary item from now on
          setKnown([...known, tag]);
        }
        setSelected(togglePresenceOnTheList(selected, tag));
        mgr().selected.setValue("", false); // the typed text is used up
        setText("");
      }}
      container-position="bottom"
    />
  );
}
```

### More

| need                          | how                                                                                                                                                                                                              | demo page          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| initial value                 | the initial state: `useState<Item[]>([{ id: 2, label: "Banana" }])`. Reading the value: it is the state                                                                                                          | `basic.html?t=3`   |
| own html of items             | `mgr().options.setRenderItem((item, defaultRender, search) => string \| element)`, `mgr().selected.setRenderItem((item, defaultRender) => element)`, `mgr().options.setRenderEmpty(() => element)`, in an effect | `render.html`      |
| open / close, focus from code | `mgr().container.show()` / `hide()`, `mgr().selected.setFocus()`; disabled / error are props                                                                                                                     | `manager.html?t=1` |
| every event, live             |                                                                                                                                                                                                                  | `manager.html?t=2` |
| placement of the dropdown     | `container-position`, `container-offset`, `options-max-height`                                                                                                                                                   | `states.html?t=2`  |

Pages: `https://stopsopa.github.io/select-component/vite-project/dist/demo/react/<page>`.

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
- Do not pass a new array literal as `options-options` / `selected-selected` on every render: `useMemo` or state.
- Do not use the manager during the first render: the ref is empty. Handlers and effects only.
