import { createQueryParams } from "./queryparams/core/queryParams.js";
import { createLocationStore } from "./queryparams/core/locationStore.js";

import vanillaTabs from "./tabs/vanilla-tabs.esm.js";

import { demos, reactPage, vanillaPage } from "./demos.ts";
import { pageConfig } from "./urlState.ts";
import { techIcons } from "./techIcons.ts";
import { useReact, useVanilla } from "./use.ts";

/**
 * Homepage (../index.html): the table of the demos from the registry, the snippets of the "Install" tab,
 * its tabs kept in the url (?t=1), and the "Skill" tab: copy buttons and "Install globally (-g)" (?g=1).
 */

document.getElementById("th-react")!.innerHTML = `${techIcons.react} React`;
document.getElementById("th-vanilla")!.innerHTML = `${techIcons.vanilla} Native JS`;

document.querySelector("#demos tbody")!.innerHTML = demos
  .map(
    (demo, i) => `
<tr>
  <td><strong>${i + 1}. ${demo.title}</strong><br /><small></small></td>
  <td><a href="${reactPage(demo.slug)}" class="flavour-link" data-testid="react-${demo.slug}">${techIcons.react} React</a></td>
  <td><a href="${vanillaPage(demo.slug)}" class="flavour-link" data-testid="vanilla-${demo.slug}">${techIcons.vanilla} Native JS</a></td>
</tr>`,
  )
  .join("");

document.querySelectorAll("#demos tbody small").forEach((small, i) => {
  small.textContent = demos[i].summary;
});

// ── tabs <-> url ──
const tabs = document.getElementById("tabs")!;
const count = tabs.querySelector("[data-buttons]")!.children.length;

const store = createLocationStore(
  createQueryParams({
    tab: pageConfig.tab,
    // "Install globally (-g)" of the "Skill" tab: ?g=1
    global: {
      default: false,
      key: "g",
      encode: (value: boolean) => (value ? "1" : "0"),
      decode: (value: string) => value === "1",
    },
  }),
);

const openTab = () => Math.min(store.getParams().tab, count - 1);

tabs.querySelector("[data-buttons]")!.children[openTab()].classList.add("active");

tabs.addEventListener("vanilla-tabs:change", (event) => {
  const { parent, index } = (event as CustomEvent<{ parent: Element; index: number }>).detail;
  if (parent === tabs) store.setParam("tab", index);
});

vanillaTabs.autoenable();

// back / forward of the browser
store.subscribe(() => vanillaTabs.activeByIndex(tabs, openTab()));

// ── "Install": the first example of the first demo, as the complete snippets of its "Use it in your project" ──
const text = async (file: string) => (await (await fetch(file)).text()).trim();

const editor = (id: string) => document.getElementById(id) as HTMLElement & { value: string };

editor("install-vanilla").value = useVanilla(await text("./demo/vanilla/examples/basic/single.htm"));

editor("install-react").value = useReact(await text("./vite-project/demo/react/examples/basic/single.tsx"));

// ── "Skill" ──

// a command in a read-only input: the whole text selected on focus / click
document.addEventListener("focusin", (e) => {
  const input = e.target;
  if (input instanceof HTMLInputElement && input.matches(".skill-list input")) input.select();
});

// copy button next to it: "copied" tooltip above the pressed button
// (one tooltip for all buttons, anchored to the pressed one through showPopover({ source }))
const copied = document.getElementById("skill-copied")!;
let hideCopied: ReturnType<typeof setTimeout> | undefined;
document.addEventListener("click", async (e) => {
  const button = (e.target as Element).closest?.(".skill-list button.copy");
  if (!(button instanceof HTMLButtonElement)) return;
  await navigator.clipboard.writeText(button.dataset.copy || "");
  clearTimeout(hideCopied);
  copied.hidePopover(); // shown at another button: show again, anchored to this one
  (copied as unknown as { showPopover: (options: { source: Element }) => void }).showPopover({ source: button });
  hideCopied = setTimeout(() => copied.hidePopover(), 1200);
});

// "Install globally (-g)": adds / removes -g at the end of every "npx skills add ..." of the tab
// (the editor, the inputs and what their copy buttons copy). Kept in the url (?g=1)
const SKILL_CMD = "npx skills add stopsopa/select-component";

const withGlobal = (text: string, global: boolean) =>
  text
    .split("\n")
    .map((line) => {
      if (!line.includes(SKILL_CMD)) return line;
      const bare = line.replace(/ -g\s*$/, "");
      return global ? bare + " -g" : bare;
    })
    .join("\n");

const globalCheckbox = document.getElementById("skill-global") as HTMLInputElement;
const skillEditor = editor("skill-install");

// the same text as in the html of the editor (index.html)
const skillCommands = `# in your project (asks for which agents)
${SKILL_CMD}

# globally (all your projects), for Claude Code, no questions
${SKILL_CMD} -a claude-code universal -y`;

function showGlobal() {
  const { global } = store.getParams();
  globalCheckbox.checked = global;
  skillEditor.value = withGlobal(skillCommands, global);
  document.querySelectorAll<HTMLInputElement>(".skill-list input[data-skill-cmd]").forEach((input) => {
    input.value = withGlobal(input.value, global);
    input.size = input.value.length + 2;
    (input.nextElementSibling as HTMLElement).dataset.copy = input.value;
  });
}

globalCheckbox.addEventListener("change", () => store.setParam("global", globalCheckbox.checked));

store.subscribe(showGlobal);
showGlobal();

// look of the links: gcp-css (loaded in index.html). A <span class="gcp-css"> around every link and not the class
// on .home: gcp-css would restyle the paragraphs and headings of the page too
document.querySelectorAll<HTMLAnchorElement>(".home a").forEach((a) => {
  if (a.closest(".gcp-css")) return;
  const span = document.createElement("span");
  span.className = "gcp-css";
  a.replaceWith(span);
  span.append(a);
});
