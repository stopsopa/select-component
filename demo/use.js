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
/** the published package (https://www.npmjs.com/package/composite-select), major version pinned */
export const cdn = "https://cdn.jsdelivr.net/npm/composite-select@1";
/** paths of this repository -> urls of the package on the cdn */
export function cdnPaths(html) {
    return (html
        // styles are shipped as they are: composition/**/*.css, and popover.css of the popover skill (.agents/skills/)
        .replace(/\.\.\/\.\.\/(composition\/[\w/.-]+\.css)/g, `${cdn}/$1`)
        .replace(/\.\.\/\.\.\/(\.agents\/skills\/[\w/.-]+\.css)/g, `${cdn}/$1`)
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
    const links = lines.filter(isLink).join("\n");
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

${withoutUrlSelection(tsx)}`;
}
