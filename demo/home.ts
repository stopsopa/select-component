import { createQueryParams } from "./queryparams/core/queryParams.js";
import { createLocationStore } from "./queryparams/core/locationStore.js";

import vanillaTabs from "./tabs/vanilla-tabs.esm.js";

import { demos, github, reactPage, vanillaPage } from "./demos.ts";
import { pageConfig } from "./urlState.ts";
import { techIcons, techNames } from "./techIcons.ts";
import { useReact, useVanilla } from "./use.ts";
import { copyText } from "./copy.ts";

/**
 * Homepage (../index.html): the table of the demos from the registry, the snippets of the "Install" tab,
 * its tabs kept in the url (?t=1), and the "Skill" tab: one block per skill (name, install command, copy
 * buttons) and "Install globally (-g)" (?g=1).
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

/** what every install command of the tab starts with */
const SKILL_CMD = "npx skills add stopsopa/select-component";

// one block per skill, like https://stopsopa.github.io/queryParams/?tab=1
type Skill = {
  /** name of the skill = name of its directory in skills/ */
  name: string;
  /** the flavour it is for: its icon is on the left of the name */
  tech: keyof typeof techIcons;
  /** html */
  description: string;
};

const skills: Skill[] = [
  {
    name: "composite-select-vanilla",
    tech: "vanilla",
    description:
      "Plain HTML / JavaScript / TypeScript, no framework: the <code>&lt;composite-select&gt;</code> web component or the <code>CompositeManager</code> class, loaded as native ES modules from a cdn or with a bundler.",
  },
  {
    name: "composite-select-react",
    tech: "react",
    description:
      "React: the <code>&lt;CompositeSelect&gt;</code> component from the npm package, state and events as props, the managers through a ref.",
  },
];

const copyIcon = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;

/** read-only input with a text to copy (selected on focus) + a button copying it. command: follows "Install globally" */
const copyField = (value: string, label: string, { command = false, before = "", className = "" } = {}) =>
  `<div class="skill ${className}">${before}<input type="text" readonly value="${value}" size="${value.length + 2}" aria-label="${label}"${command ? " data-skill-cmd" : ""} /><button type="button" class="copy" data-copy="${value}" title="copy" aria-label="copy ${label}">${copyIcon}</button></div>`;

const skillsDirectory = `${github}/tree/main/skills`;

document.getElementById("skills")!.innerHTML = skills
  .map(
    ({ name, tech, description }) => `
<section class="skill-block" data-testid="skill-${name}">
  ${copyField(name, `name of the skill ${name}`, {
    className: "skill-name",
    before: `<span class="tech-icon" role="img" title="${techNames[tech]}" aria-label="${techNames[tech]}">${techIcons[tech]}</span>`,
  })}
  <p>${description}</p>
  ${copyField(`${SKILL_CMD} --skill ${name} -a claude-code universal -y`, `command installing ${name}`, { command: true })}
  <p class="github gcp-css">GitHub:
    <a href="${skillsDirectory}/${name}" target="_blank">skills/${name}/</a>
    <a href="${github}/blob/main/skills/${name}/SKILL.md" target="_blank">SKILL.md</a>
  </p>
</section>`,
  )
  .concat(
    `
<section class="skill-block" data-testid="skill-all">
  <p>Both skills in one go, no questions:</p>
  ${copyField(`${SKILL_CMD} -a claude-code universal --all -y`, "command installing both skills", { command: true })}
</section>`,
  )
  .join("");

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
  await copyText(button.dataset.copy || "");
  clearTimeout(hideCopied);
  copied.hidePopover(); // shown at another button: show again, anchored to this one
  (copied as unknown as { showPopover: (options: { source: Element }) => void }).showPopover({ source: button });
  hideCopied = setTimeout(() => copied.hidePopover(), 1200);
});

// "Install globally (-g)": adds / removes -g at the end of every "npx skills add ..." of the tab
// (the editor, the inputs and what their copy buttons copy). Kept in the url (?g=1)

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
const skillCommands = `# both skills, in your project (asks which skills and for which agents)
${SKILL_CMD}

# both skills, for Claude Code, no questions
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
