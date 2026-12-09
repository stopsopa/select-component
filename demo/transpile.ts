/**
 * Transpiles the TypeScript glue of the native JS demo pages to JavaScript RIGHT NEXT to the source
 * (x.ts -> x.js), file by file, no bundling: the output is loaded in the browser as native ES modules.
 *
 *   node demo/transpile.ts            transpile once (build.sh does it)
 *   node demo/transpile.ts --watch    transpile once and then on every change
 *
 * Relative "./x.ts" imports are rewritten to "./x.js" (rewriteRelativeImportExtensions).
 * Only the two directories below, not recursive: demo/tabs and demo/queryparams are copies of other
 * libraries which come with their own .js files.
 *
 * The React pages (vite-project/demo/react) import the same .ts files directly, Vite needs no .js.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");

const watch = process.argv.includes("--watch");

const dirs = ["demo", "demo/vanilla"];

const isSource = (name: string) =>
  name.endsWith(".ts") && !name.endsWith(".d.ts") && !name.endsWith(".e2e.ts") && name !== "transpile.ts";

const header = (file: string) =>
  `// GENERATED from ${path.basename(file)} by demo/transpile.ts - do not edit, edit the .ts file\n`;

function run(file: string) {
  const { outputText } = ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), {
    fileName: file,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      verbatimModuleSyntax: true,
      rewriteRelativeImportExtensions: true,
    },
  });
  const target = path.join(root, file.replace(/\.ts$/, ".js"));
  const content = header(file) + outputText;
  if (fs.existsSync(target) && fs.readFileSync(target, "utf8") === content) {
    return;
  }
  fs.writeFileSync(target, content);
  console.log(`generated: ${path.relative(root, target)}`);
}

for (const dir of dirs) {
  for (const name of fs.readdirSync(path.join(root, dir))) {
    if (isSource(name)) run(path.join(dir, name));
  }
}

if (watch) {
  console.log(`watching: ${dirs.join(", ")}`);
  for (const dir of dirs) {
    fs.watch(path.join(root, dir), (_event, name) => {
      if (name && isSource(name) && fs.existsSync(path.join(root, dir, name))) {
        try {
          run(path.join(dir, name));
        } catch (e) {
          console.error(String(e));
        }
      }
    });
  }
}
