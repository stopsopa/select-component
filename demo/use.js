// GENERATED from use.ts by demo/transpile.ts - do not edit, edit the .ts file
/**
 * "Use it in your project": the complete snippet shown in the second sub-tab of the code of every example.
 * It is made from the code of the demo itself, so the two can never drift apart. Only where the library is
 * loaded from differs:
 *
 *   native JS   the demo loads the files of this repository (../../composition/...), a project loads the
 *               published package from a cdn. The fragment is also wrapped into a whole html document.
 *   React       the demo already imports the package by its name: the code is the same, with how to install.
 */
import { withoutUrlSelection } from "./selection.js";
/** the published package (https://www.npmjs.com/package/composite-select), always the newest release */
export const cdn = "https://cdn.jsdelivr.net/npm/composite-select@latest";
/**
 * popover.css (placement of the dropdown next to the field, flipping at the edges) is NOT a part of
 * composite-select: it is reused from the popover project, which is its home. This repository has no copy
 * of it: the demos load it straight from the homepage of that project (`css` below). A project which uses
 * composite-select is always sent to that repository for the file.
 */
export const popover = {
    home: "https://github.com/stopsopa/popover",
    demo: "https://stopsopa.github.io/popover/demo/vanilla/positions.html?t=2",
    /** the current file, served by the homepage of the popover project: what the demos of both projects load */
    css: "https://stopsopa.github.io/popover/skills/popover/popover.css",
};
/** paths of this repository -> urls of the package on the cdn (popover.css is an url already) */
export function cdnPaths(html) {
    return (html
        // styles of the package are shipped as they are: composition/**/*.css
        .replace(/\.\.\/\.\.\/(composition\/[\w/.-]+\.css)/g, `${cdn}/$1`)
        // modules are built to dist/esm: composition/x/y.js -> dist/esm/x/y.js
        .replace(/\.\.\/\.\.\/composition\/([\w/.-]+\.js)/g, `${cdn}/dist/esm/$1`));
}
const indent = (text, spaces) => text
    .split("\n")
    .map((line) => (line ? " ".repeat(spaces) + line : line))
    .join("\n");
/** a whole page: the <link> tags of the example go to <head>, everything else to <body> */
export function useVanilla(html) {
    const lines = cdnPaths(withoutUrlSelection(html)).split("\n");
    const isLink = (line) => /^<link\b/.test(line);
    const links = lines
        .filter(isLink)
        .map((line) => line.includes(popover.css)
        ? `<!--
  popover.css is not a part of composite-select: get it from its home, ${popover.home}
  Here it is loaded straight from the homepage of that project.
-->
${line}`
        : line)
        .join("\n");
    const body = lines
        .filter((line) => !isLink(line))
        .join("\n")
        .trim();
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>composite-select</title>
    <!-- nothing to install or build: the package straight from the cdn -->
${indent(links, 4)}
  </head>
  <body>
${indent(body, 4)}
  </body>
</html>`;
}
export function useReact(tsx) {
    return `// npm install composite-select
//
// React 18 or newer, any bundler which can import css (Vite, Next.js, webpack ...).
// The three css files can be imported once for the whole application instead, in its entry file.
//
// popover.css is not a part of composite-select: get it from its home, ${popover.home}
// and copy it to your project (here: ./popover/popover.css).

${withoutUrlSelection(tsx).replace(/^\/\/ popover\.css is loaded by the html of the page.*$/m, 'import "./popover/popover.css";')}`;
}
