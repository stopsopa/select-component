import { StrictMode } from "react";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";

import { demos } from "../../../demo/demos.ts";
import Page from "./Page.tsx";

/**
 * One entry for all React demo pages: <html data-demo="slug"> says which one.
 * Every example is loaded twice: as a component and as text (?raw) - what you read is what runs.
 */
const components = import.meta.glob<{ default: ComponentType }>("./examples/*/*.tsx");
const sources = import.meta.glob<string>("./examples/*/*.tsx", {
  query: "?raw",
  import: "default",
});

const slug = document.documentElement.dataset.demo;
const demo = demos.find((demo) => demo.slug === slug);

if (!demo) {
  throw new Error(`main.tsx: unknown demo "${slug}"`);
}

document.title = `${demo.title} (React) - composite-select`;

const examples = await Promise.all(
  demo.examples.map(async (example) => {
    const file = `./examples/${demo.slug}/${example.name}.tsx`;
    return {
      Component: (await components[file]()).default,
      source: await sources[file](),
    };
  }),
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page demo={demo} examples={examples} />
  </StrictMode>,
);
