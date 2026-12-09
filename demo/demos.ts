import type { Knob } from "./knobs.ts";
/**
 * Registry of the demos: the order, titles and texts. One source for the homepage (../index.html, home.ts)
 * and for both flavours of every demo:
 *
 *   native JS   demo/vanilla/<slug>.html                 rendered by demo/vanilla/page.ts
 *   React       vite-project/demo/react/<slug>.html      rendered by vite-project/demo/react/Page.tsx
 *
 * The code of an example lives in two files with the same name:
 *
 *   demo/vanilla/examples/<slug>/<name>.htm              plain html, injected to the page and shown as it is
 *   vite-project/demo/react/examples/<slug>/<name>.tsx   React component, rendered and shown as it is
 *
 * To add a demo: an entry here, the two <slug>.html pages (copies of an existing one with another
 * data-demo) and the files of its examples. The order of this array is the order everywhere:
 * from the simplest to the most difficult.
 */
export type Example = {
  name: string;
  title: string;
  /** html */
  text: string;
  /** radios above the example which change values in its code (see knobs.ts) */
  knobs?: Knob[];
};

export type Demo = {
  slug: string;
  title: string;
  /** one line for the homepage */
  summary: string;
  /** html */
  intro: string;
  examples: Example[];
};

export const github = "https://github.com/stopsopa/select-component";

export const npm = "https://www.npmjs.com/package/composite-select";

/** link to a file / directory of this project on GitHub */
export const sourceUrl = (path: string) => `${github}/tree/main/${path}`;

/** where the page of a demo is, relative to the root of the project */
export const vanillaPage = (slug: string) => `demo/vanilla/${slug}.html`;
export const reactPage = (slug: string) => `vite-project/dist/demo/react/${slug}.html`;

/**
 * Links of a text of the demo pages get the look of gcp-css (demo pages load it for their frame). The class is on
 * a <span> around every link and not on the text: gcp-css would restyle its paragraphs and headings too
 */
export const gcpLinks = (html: string) => html.replace(/<a\b[\s\S]*?<\/a>/g, '<span class="gcp-css">$&</span>');

/** html shown above an example (left column, above its knobs), the same in both flavours (<alert-box>: loaded in the html of every page) */
export function explanation(example: Example): string {
  return `<alert-box type="note">${gcpLinks(example.text)}</alert-box>`;
}

export const demos: Demo[] = [
  {
    slug: "basic",
    title: "The simplest select",
    summary: "One element, a list of options, three event handlers: single select, multi-select, initial value.",
    intro: `
<p>
  <code>composite-select</code> is headless: it draws the field with the selected items and the dropdown with
  the options, and tells you what the user did. <strong>What happens next is your code.</strong> It never
  changes its own state: a click on an option calls <code>onItemPick</code>, and the option becomes selected
  only when your handler says so. That is the whole idea, and the reason the same component can be a single
  select, a multi-select, a tag input or a remote search.
</p>
<p>The two states you work with are plain arrays of <code>{ id, label }</code> objects:</p>
<ul>
  <li><strong>options</strong>: what the dropdown lists (<code>options-options</code>, <code>mgr.options.setOptions()</code>)</li>
  <li><strong>selected</strong>: the items shown in the field (<code>selected-selected</code>, <code>mgr.selected.setSelected()</code>)</li>
</ul>
<p>
  Attributes and props have a prefix saying which part they belong to: <code>selected-*</code> the field,
  <code>options-*</code> the dropdown, <code>container-*</code> the popover holding the dropdown.
  In native JS the events are bound on the manager (<code>element.getManager()</code>), in React they are props.
</p>`,
    examples: [
      {
        name: "single",
        title: "Single select",
        text: `
<p>
  Click the field, pick an option. <code>onItemPick</code> replaces the selection with the picked item and
  closes the dropdown. The <code>&times;</code> of the item and the clear button of the field only fire
  <code>onDelete</code> / <code>onClear</code>: both empty the selection here.
</p>
<p>The filter and the footer of the dropdown are switched off: they come back in the next demos.</p>`,
      },
      {
        name: "multi",
        title: "Multi-select",
        text: `
<p>
  The same component, another <code>onItemPick</code>: it toggles the picked item on the list of selected ones
  and leaves the dropdown open. An option with <code>selected: true</code> is shown as selected in the list, so
  the options are set again after every change, each with its flag. A click outside closes the dropdown.
</p>`,
      },
      {
        name: "value",
        title: "Initial value and reading the value",
        text: `
<p>
  <code>selected-selected</code> gives the items selected from the start. <code>onChange</code> fires after every
  change of the selection, with the whole list: the place to copy the value to a form, a store or the url.
  At any time the value is also available as <code>mgr.selected.getSelected()</code>.
</p>`,
      },
    ],
  },
  {
    slug: "confirm",
    title: "Confirm with OK / Cancel",
    summary: "The footer of the dropdown: marks in the list are a draft, OK commits them, Cancel throws them away.",
    intro: `
<p>
  With the footer switched on (<code>options-show-footer</code>, the default) the dropdown gets two buttons, and
  two more events: <code>onOk</code> and <code>onCancel</code>. The usual way to use them: while the dropdown is
  open, picking an option only marks it <em>in the list</em>. The field changes when the user presses OK.
</p>
<p>
  Nothing new in the component: the draft lives in the <code>selected</code> flag of the options, which is your
  data. The demo before changed <code>selected</code> on every pick, this one waits for OK.
</p>`,
    examples: [
      {
        name: "footer",
        title: "Mark, then OK",
        text: `
<p>
  Open, mark a few options, press <strong>Cancel</strong>: nothing changed. Open again, mark, press
  <strong>OK</strong>: the field gets the marked items. Every time the field gets focus the marks are set again
  from what is really selected, so a cancelled draft never comes back.
</p>`,
      },
    ],
  },
  {
    slug: "search",
    title: "Search",
    summary: "Filter in the dropdown, typing in the field itself, and a remote search with debounce and a loader.",
    intro: `
<p>
  There are two text inputs: one in the field (<code>selected-show-input</code>) and one at the top of the
  dropdown (<code>options-show-filter</code>). Both only report what was typed, through their
  <code>onInputChange</code>. Filtering is one call: <code>setOptions()</code> with the options which match.
  The typed text is highlighted in the labels by the component.
</p>
<p>
  Which input to use is a matter of taste, and of the position of the dropdown: with the default
  <code>cover-bottom</code> the dropdown covers the field, so its own filter is the natural one. With
  <code>bottom</code> the field stays visible and can be typed into.
</p>`,
    examples: [
      {
        name: "filter",
        title: "Filter in the dropdown",
        text: `
<p>
  Type in the dropdown: the list narrows and the match is highlighted. <kbd>&darr;</kbd> <kbd>&uarr;</kbd>
  move the highlight (<kbd>PageDown</kbd> <kbd>PageUp</kbd> by a screen of the list, <kbd>Home</kbd>
  <kbd>End</kbd> to its ends while the input is empty), <kbd>Enter</kbd> picks the highlighted option (it fires the same <code>onItemPick</code>
  as a click), <kbd>Esc</kbd> removes the highlight.
</p>`,
      },
      {
        name: "inline",
        title: "Typing in the field",
        text: `
<p>
  The filter of the dropdown is off and the dropdown is placed below the field
  (<code>container-position="bottom"</code>), so the input of the field does the search. One thing more comes
  for free: <kbd>Backspace</kbd> in the empty input also fires <code>onInputChange</code>, here it removes the
  last selected item. <kbd>&darr;</kbd> <kbd>&uarr;</kbd> pressed in the field move the highlight on the list, <kbd>PageDown</kbd> <kbd>PageUp</kbd>
  <kbd>Home</kbd> <kbd>End</kbd> as well.
</p>`,
      },
      {
        name: "remote",
        title: "Remote search",
        text: `
<p>
  The options come from a server (a function with a delay stands in for it). The handler is debounced, and
  while the request is running both parts show a loader and the list is disabled. Selected items are kept as
  whole objects, so they stay in the field also when they are not among the options any more.
</p>`,
      },
    ],
  },
  {
    slug: "states",
    title: "States, labels and placement",
    summary: "Every attribute of the component, to switch with radios: disabled, loading, error, position, height.",
    intro: `
<p>
  Everything which is not a list or a function is an attribute (a prop in React), and can be changed at any
  time. The radios above each example write the chosen values straight into its code: what you read is what
  runs. The values are kept in the url, so the link to the other flavour opens in the same state.
</p>
<table class="compare">
  <thead><tr><th>attribute</th><th>default</th><th>what</th></tr></thead>
  <tbody>
    <tr><td><code>selected-label</code></td><td>none</td><td>floating label of the field</td></tr>
    <tr><td><code>selected-disabled</code></td><td>false</td><td>field can not be used</td></tr>
    <tr><td><code>selected-loading</code></td><td>false</td><td>loader in place of the clear button</td></tr>
    <tr><td><code>selected-error</code></td><td>false</td><td>red border and label</td></tr>
    <tr><td><code>selected-show-input</code></td><td>true</td><td>text input of the field</td></tr>
    <tr><td><code>selected-show-delete</code></td><td>true</td><td>the &times; of every selected item</td></tr>
    <tr><td><code>options-label</code></td><td>Search...</td><td>label of the filter</td></tr>
    <tr><td><code>options-disabled</code></td><td>false</td><td>list can not be picked from</td></tr>
    <tr><td><code>options-loading</code></td><td>false</td><td>loader in the filter</td></tr>
    <tr><td><code>options-show-filter</code></td><td>true</td><td>text input of the dropdown</td></tr>
    <tr><td><code>options-show-footer</code></td><td>true</td><td>OK / Cancel</td></tr>
    <tr><td><code>options-max-height</code></td><td>none</td><td>of the whole dropdown: the list scrolls when it does not fit</td></tr>
    <tr><td><code>container-position</code></td><td>cover-bottom</td><td>where the dropdown opens</td></tr>
    <tr><td><code>container-offset</code></td><td>0px</td><td>distance from the field</td></tr>
  </tbody>
</table>
<p>
  Boolean attributes in html: present (or any value but <code>"false"</code>) is on,
  <code>="false"</code> is off.
</p>`,
    examples: [
      {
        name: "field",
        title: "States of the field",
        knobs: [
          { name: "disabled", values: [false, true] },
          { name: "loading", values: [false, true] },
          { name: "error", values: [false, true] },
          { name: "delete", label: "show-delete", values: [true, false] },
          {
            name: "label",
            values: ["Fruit", "Pick at least one fruit", ""],
          },
        ],
        text: `
<p>
  <code>disabled</code>, <code>loading</code> and <code>error</code> are independent: a field can be loading
  and still usable. <code>show-delete</code> hides the <code>&times;</code> of the items (e.g. while the
  dropdown is open, or for a selection which can only be replaced).
</p>`,
      },
      {
        name: "dropdown",
        title: "Dropdown: position, height, parts",
        knobs: [
          {
            name: "position",
            values: ["cover-bottom", "bottom", "top", "cover-top", "right-top"],
          },
          { name: "offset", values: ["0px", "8px", "24px"] },
          {
            name: "height",
            label: "max-height",
            values: ["220px", "140px", "400px"],
          },
          { name: "filter", label: "show-filter", values: [true, false] },
          { name: "footer", label: "show-footer", values: [true, false] },
        ],
        text: `
<p>
  <code>container-position</code> takes the classes of
  <a href="https://stopsopa.github.io/popover/demo/vanilla/positions.html?t=1" target="_blank">popover.css</a>
  (not a part of this package: reused from <a href="https://github.com/stopsopa/popover" target="_blank">the popover project</a>):
  <code>cover-*</code> opens over the field, the other ones next to it. When there is no room on that side
  the dropdown flips. Its width is always the width of the field. Open the dropdown after changing a radio.
</p>`,
      },
    ],
  },
  {
    slug: "render",
    title: "Custom rendering",
    summary: "Your own html for the options, for the selected items and for the empty list.",
    intro: `
<p>
  Items are objects with <code>id</code> and <code>label</code>, plus anything else you put in them. A render
  function gets the whole item and returns an element (for the options also a string of html). Three places can
  be replaced, in both parts: one item (<code>setRenderItem</code>), the whole list
  (<code>setRenderList</code>) and the empty state (<code>setRenderEmpty</code>).
</p>
<p>
  Functions can not be attributes, so they are always set on the manager:
  <code>element.getManager()</code> in native JS, the same through a <code>ref</code> in React.
  Every render function also receives the default one, to decorate instead of replacing. Called with no
  argument a setter brings the default back.
</p>`,
    examples: [
      {
        name: "items",
        title: "Options and selected items",
        text: `
<p>
  Each item carries a <code>flag</code> and a <code>capital</code>. The option shows all of it and is written
  from scratch, as a string of html. The selected item is the default element with the flag added.
</p>
<p>
  Building a selected item yourself: its root needs <code>class="element"</code> and <code>data-id</code>, and
  an element with <code>data-remove="id"</code> inside is its delete button.
</p>`,
      },
      {
        name: "empty",
        title: "Empty list",
        text: `
<p>
  Type something which matches nothing, e.g. <code>xyz</code>. The default text is replaced with a message
  which repeats the typed phrase. <code>setRenderEmpty</code> is called on every <code>setOptions([])</code>,
  so it always shows the current search.
</p>`,
      },
    ],
  },
  {
    slug: "manager",
    title: "The manager: control and events",
    summary:
      "getManager(): open, close and change everything from outside, every event in a log, the class without the element.",
    intro: `
<p>
  Behind the element there are three objects, each with its own setters, getters and events:
</p>
<table class="compare">
  <thead><tr><th>manager</th><th>what it is</th><th>events</th></tr></thead>
  <tbody>
    <tr>
      <td><code>mgr.selected</code></td><td>the field with the selected items</td>
      <td><code>onFocus</code> <code>onInputChange</code> <code>onDelete</code> <code>onClear</code> <code>onChange</code> <code>onComponentChange</code></td>
    </tr>
    <tr>
      <td><code>mgr.options</code></td><td>the dropdown: filter, list, footer</td>
      <td><code>onItemPick</code> <code>onInputChange</code> <code>onOk</code> <code>onCancel</code> <code>onHighlightChange</code> <code>onClear</code> <code>onFocus</code> <code>onComponentChange</code></td>
    </tr>
    <tr>
      <td><code>mgr.container</code></td><td>the popover holding the dropdown</td>
      <td><code>onClose</code></td>
    </tr>
  </tbody>
</table>
<p>
  <code>mgr.selected.getSubscriber().bind("onDelete", handler)</code> adds a listener and returns a function which
  removes it: any number of listeners per event. All of it is listed in the
  <a href="../../docs/api.html" data-root-link="docs/api.html">API reference</a>.
</p>`,
    examples: [
      {
        name: "control",
        title: "Control from outside",
        text: `
<p>
  Buttons next to the component do what the user would: open and close the dropdown, select, clear, focus,
  disable. Every setter is a method of one of the three managers. There is no "open" attribute: the dropdown is
  a popover, <code>mgr.container.show()</code> / <code>hide()</code> open and close it.
</p>`,
      },
      {
        name: "events",
        title: "Every event",
        text: `
<p>
  A working multi-select with a listener on every event: use the component and read the log. Picks only mark
  the options (<code>onItemPick</code>): the field changes on <b>OK</b> (<code>onOk</code>, then
  <code>onChange</code> caused by the handler), <b>Cancel</b> keeps the previous selection. Note also that
  <code>onComponentChange</code> fires for every setter, with its name as the reason.
</p>`,
      },
      {
        name: "class",
        title: "Without the web component",
        text: `
<p>
  The element is a thin layer over a plain class. <code>new CompositeManager(div, options)</code> builds the
  same component in any element: the same three managers, with the initial state and the handlers given in one
  object. Use it when custom elements are not an option, or to build your own wrapper.
  Call <code>destroy()</code> when the element goes away.
</p>`,
      },
    ],
  },
  {
    slug: "tags",
    title: "Create new options",
    summary:
      "A tag input: pick from the list or type a new value and press Enter. Everything from the previous demos together.",
    intro: `
<p>
  The last step: the user is not limited to the list. This demo puts together what the previous ones showed,
  nothing in the component is new:
</p>
<ul>
  <li>search by typing in the field (demo 3)</li>
  <li>an extra option "Create ..." added to the list when the typed text matches nothing exactly</li>
  <li>its own look (demo 5), <kbd>Enter</kbd> in the field picks it (demo 6: <code>pickHighlighted()</code>)</li>
  <li>created items are ordinary items: selected, removable, and offered again later</li>
</ul>`,
    examples: [
      {
        name: "create",
        title: "Pick or create",
        text: `
<p>
  Type <code>re</code>: the list narrows to "react" and "preact", and offers to create "re". Press
  <kbd>Enter</kbd> or click it. <kbd>Backspace</kbd> in the empty field removes the last tag. New tags get the
  next free id and join the list of known ones.
</p>`,
      },
    ],
  },
];
