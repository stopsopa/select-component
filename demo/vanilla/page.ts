import { createQueryParams } from "../queryparams/core/queryParams.js";
import { createLocationStore, onLocationChange } from "../queryparams/core/locationStore.js";
import type { LocationStore } from "../queryparams/core/locationStore.js";

import vanillaTabs from "../tabs/vanilla-tabs.esm.js";

import { demos, explanation, gcpLinks, github, npm, reactPage, sourceUrl } from "../demos.ts";
import { codeConfig, codeKey, knobsConfig, pageConfig, resetSearch } from "../urlState.ts";
import { applyKnobs, encodeKnobs, knobId, knobValues } from "../knobs.ts";
import type { Knob } from "../knobs.ts";
import { useVanilla } from "../use.ts";
import urlBar from "./urlBar.ts";
import { techIcons, techNames } from "../techIcons.ts";

/**
 * Renders a native JS demo page: <html data-demo="slug"> says which one.
 *
 * The page is a row of tabs: "About" + one tab per example. The open tab is kept in the url (?t=2).
 *
 * Every example is a plain html file (./examples/<slug>/<name>.htm). It is fetched, injected into
 * the page exactly as it is (its <link>, <style> and <script type="module"> work) and the same text is
 * shown in the editor next to it: what you read is what runs.
 *
 * Every example is "live": an edit in the editor replaces the rendered example with the new html and
 * runs its script again. That is safe because of two rules the examples follow:
 *   - a script touches only the elements of its own example (found by an id unique on the page)
 *   - no listeners on document / window, no timers left running
 * so everything an example created goes away with its elements (<composite-select> destroys its
 * manager when it is removed from the page).
 *
 * The editor has a sibling in the next sub-tab, "Use it in your project": the same code as a whole html
 * document which loads the package from a cdn (../use.ts). The open sub-tab is in the url (?c=1).
 */
const slug = document.documentElement.dataset.demo;
const index = demos.findIndex((demo) => demo.slug === slug);
const demo = demos[index];

if (!demo) {
  throw new Error(`page.ts: unknown demo "${slug}"`);
}

// lz-string is loaded in the html of the page from cdn as a global
declare const LZString: {
  compressToEncodedURIComponent: (input: string) => string;
  decompressFromEncodedURIComponent: (compressed: string) => string | null;
};

/** from demo/vanilla/ to the root of the project */
const root = "../../";

const store = createLocationStore(createQueryParams(pageConfig));

// content of the editors, compressed: ?h2=...
const codeParams = createQueryParams(codeConfig(LZString), codeKey);

/** tab from the url, limited to the tabs which exist: 0 is "About", then the examples */
const openTab = () => Math.min(store.getParams().tab, demo.examples.length);

const prev = demos[index - 1];
const next = demos[index + 1];

document.title = `${demo.title} (native JS) - composite-select`;

const page = document.getElementById("page")!;

page.innerHTML = `
<div id="url-bar"></div>
<nav class="nav gcp-css">
  <span class="tech-icon" role="img" title="${techNames.vanilla}" aria-label="${techNames.vanilla}" data-testid="tech-icon">${techIcons.vanilla}</span>
  <h1>${index + 1}. ${demo.title}</h1>
  <span class="flavour">native JS</span>
  <!-- every state kept in the url back to its default, except the open tab (resetSearch) -->
  <a id="reset" data-testid="reset">reset</a>
  <a href="${root}" data-testid="up">up ..</a>
  <a id="other-flavour" class="gcp-css" data-testid="other-flavour">the same in React</a>
  <a href="${root}docs/api.html">API</a>
  <a href="${npm}" target="_blank">npm</a>
  <a href="${sourceUrl(`demo/vanilla/examples/${demo.slug}`)}" target="_blank">source</a>
  <span class="spacer"></span>
  ${prev ? `<a href="./${prev.slug}.html" data-testid="prev">&larr; ${index}. ${prev.title}</a>` : ""}
  ${next ? `<a href="./${next.slug}.html" data-testid="next">${index + 2}. ${next.title} &rarr;</a>` : ""}
</nav>
<div data-vanilla-tabs id="tabs">
  <div data-buttons><span>About</span></div>
  <div data-tabs><div><div class="intro">${gcpLinks(demo.intro)}</div></div></div>
</div>
`;

// links of the texts to files of the project (data-root-link="docs/api.html"): the two flavours live at different depths
page.querySelectorAll<HTMLAnchorElement>("a[data-root-link]").forEach((a) => {
  a.href = root + a.dataset.rootLink;
});

urlBar(page.querySelector<HTMLElement>("#url-bar")!);

const tabs = page.querySelector<HTMLElement>("#tabs")!;
const buttons = tabs.querySelector("[data-buttons]")!;
const panels = tabs.querySelector("[data-tabs]")!;

// the link to the other flavour carries the whole state: the other page opens exactly the same
const otherFlavour = page.querySelector<HTMLAnchorElement>("#other-flavour")!;
const linkOtherFlavour = () => {
  otherFlavour.href = `${root}${reactPage(demo.slug)}${window.location.search}`;
};
onLocationChange(linkOtherFlavour);
linkOtherFlavour();

// "reset" keeps only the open tab
const resetLink = page.querySelector<HTMLAnchorElement>("#reset")!;
const linkReset = () => {
  resetLink.href = `./${demo.slug}.html${resetSearch(openTab())}`;
};
onLocationChange(linkReset);
linkReset();

/** radios of the knobs of an example (gcp-css: input and its label in one wrapper), the same markup as Page.tsx renders */
function knobsHtml(n: number, knobs: Knob[]) {
  return `<div class="gcp-css knobs">${knobs
    .map(
      (knob) =>
        `<div class="knob"><span class="knob-label">${knob.label ?? knob.name}</span>${knob.values
          .map(
            (value) =>
              `<div class="radio-wrapper"><input type="radio" name="knob-${n}-${knob.name}" id="${knobId(n, knob.name, value)}" value="${value}" /><label for="${knobId(n, knob.name, value)}">${value === "" ? "(none)" : value}</label></div>`,
          )
          .join("")}</div>`,
    )
    .join("")}</div>`;
}

const sections = demo.examples.map((example, i) => {
  const button = document.createElement("span");
  button.textContent = `${i + 1}. ${example.title}`;
  button.dataset.testid = `tab-${example.name}`;
  buttons.append(button);

  const section = document.createElement("section");
  section.className = "example";
  section.id = `example-${example.name}`;
  section.innerHTML = `
<div class="columns">
  <div class="side">
    <div class="text">${explanation(example)}</div>
    ${example.knobs ? knobsHtml(i + 1, example.knobs) : ""}
    <div class="live" data-testid="live"></div>
  </div>
  <div data-vanilla-tabs class="code-tabs">
    <div data-buttons><span>Code of this demo</span><span>Use it in your project</span></div>
    <div data-tabs>
      <div><div class="code" data-code="demo"><div class="cue"></div><ace-editor lang="html"></ace-editor></div></div>
      <div><div class="code" data-code="use"><div class="cue"></div><ace-editor lang="html"></ace-editor></div></div>
    </div>
  </div>
</div>`;
  const panel = document.createElement("div");
  panel.append(section);
  panels.append(panel);
  return section;
});

// the tab from the url is open from the start, the same for the sub-tabs of the code
buttons.children[openTab()].classList.add("active");
const codeTabs = () => tabs.querySelectorAll<HTMLElement>(".code-tabs");
codeTabs().forEach((element) => {
  element.querySelector("[data-buttons]")!.children[store.getParams().code].classList.add("active");
});

tabs.addEventListener("vanilla-tabs:change", (event) => {
  const { parent, tab, index } = (event as CustomEvent<{ parent: Element; tab: Element; index: number }>).detail;
  if (parent.matches(".code-tabs")) {
    store.setParam("code", index); // every example shows the same sub-tab
    return;
  }
  if (parent !== tabs) return;
  // a dropdown is a popover, rendered in the top layer: it would stay on the screen after its tab is hidden
  tabs.querySelectorAll<HTMLElement>(":popover-open").forEach((popover) => {
    if (!tab.contains(popover)) popover.hidePopover();
  });
  // user opened a tab -> url
  store.setParam("tab", index);
});

vanillaTabs.autoenable();

// url -> tab (back / forward of the browser)
store.subscribe(() => {
  vanillaTabs.activeByIndex(tabs, openTab());
  codeTabs().forEach((element) => vanillaTabs.activeByIndex(element, store.getParams().code));
});

function render(live: HTMLElement, html: string) {
  // unlike innerHTML, a fragment created this way runs the <script> tags of the example.
  // replaceChildren: the previous version goes away with its elements, managers and listeners
  live.replaceChildren(document.createRange().createContextualFragment(html));
}

type CodeStore = LocationStore<{
  html: string;
  tsx: string;
  useHtml: string;
  useTsx: string;
}>;

/**
 * One editor (.code: cue + <ace-editor>) <-> its param in the url. The param is empty when the code is not
 * edited: the original is shown. change: called (debounced) with the new code after an edit, back or forward
 */
function bindEditor(
  code: HTMLElement,
  codeStore: CodeStore,
  param: "html" | "useHtml",
  /** the file (it can change: the knobs of the example) */
  original: () => string,
  { live, cue, change }: { live: boolean; cue: string; change?: (text: string) => void },
) {
  const editor = code.querySelector<HTMLElement & { value: string }>(":scope > ace-editor")!;
  const cueElement = code.querySelector(".cue")!;
  cueElement.innerHTML = `<span>${gcpLinks(cue)}</span><button type="button" class="gcp-css secondary" hidden>reset the code</button>`;
  const reset = cueElement.querySelector("button")!;
  code.classList.toggle("code-live", live);

  const current = () => codeStore.getParams()[param] || original();

  let timer: ReturnType<typeof setTimeout>;

  function show(rerender: boolean) {
    const text = current();
    reset.hidden = text === original();
    editor.value = text; // does nothing when it is what the editor already has
    if (change && rerender) {
      clearTimeout(timer);
      timer = setTimeout(() => change(text), 400);
    }
  }

  show(false);

  // editor -> url. "input" fires only for edits made by the user. null: back to the original, key removed
  editor.addEventListener("input", () => {
    codeStore.setParam(param, editor.value === original() ? null : editor.value);
  });

  reset.addEventListener("click", () => codeStore.setParam(param, null));

  // url -> editor (and example)
  codeStore.subscribe(() => show(true));

  // the original changed (knobs): the editor and the example follow
  return () => show(true);
}

for (const [i, example] of demo.examples.entries()) {
  const section = sections[i];

  const file = (await (await fetch(`./examples/${demo.slug}/${example.name}.htm`)).text()).trim();

  // the radios above the example: values written into its code, kept in the url (?k2=bottom,8px)
  const knobStore = createLocationStore(createQueryParams(knobsConfig, codeKey), i + 1);
  const knobs = () => knobValues(example.knobs || [], knobStore.getParams().knobs);

  /** the file with the values of the knobs written in */
  const original = () => applyKnobs(file, knobs());

  const area = section.querySelector<HTMLElement>(".live")!;

  const codeStore = createLocationStore(codeParams, i + 1);

  // the example is rendered from the editor: the edited version from the url, or the file
  render(area, codeStore.getParams().html || original());

  const refresh = bindEditor(section.querySelector<HTMLElement>("[data-code='demo']")!, codeStore, "html", original, {
    live: true,
    cue: "live: edit the code, the example on the left follows",
    change: (text) => render(area, text),
  });

  const refreshUse = bindEditor(
    section.querySelector<HTMLElement>("[data-code='use']")!,
    codeStore,
    "useHtml",
    () => useVanilla(original()),
    {
      live: false,
      cue: `not run here: a complete page for your project, the package comes from a cdn.
        Sources: <a href="${npm}" target="_blank">npm</a>, <a href="${github}" target="_blank">GitHub</a>`,
    },
  );

  if (example.knobs) {
    const radios = Array.from(section.querySelectorAll<HTMLInputElement>(".side > .knobs input"));
    const sync = () => {
      const values = knobs();
      for (const radio of radios) {
        radio.checked = String(values[radio.name.replace(`knob-${i + 1}-`, "")]) === radio.value;
      }
    };
    sync();
    // radios -> url. Edits of the code were made for other values: dropped
    section.querySelector(".side > .knobs")!.addEventListener("change", (e) => {
      const radio = e.target as HTMLInputElement;
      const name = radio.name.replace(`knob-${i + 1}-`, "");
      const knob = example.knobs!.find((k) => k.name === name)!;
      const value = knob.values.find((v) => String(v) === radio.value)!;
      codeStore.setParams({ html: null, useHtml: null });
      knobStore.setParam("knobs", encodeKnobs(example.knobs!, { ...knobs(), [name]: value }));
    });
    // url -> radios, editors, example (also back / forward)
    knobStore.subscribe(() => {
      sync();
      refresh();
      refreshUse();
    });
  }
}
