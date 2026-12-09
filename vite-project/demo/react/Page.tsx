import { useEffect, useRef } from "react";
import type { ComponentType, ReactNode } from "react";

import LZString from "lz-string";

import { createUseQueryParams, useLocationSearch } from "../queryparams/react/useQueryParams.ts";

import { Tabs, Tab } from "../tabs/Tabs.tsx";
import "../../../demo/tabs/vanilla-tabs.css";

import { demos, explanation, github, npm, sourceUrl, vanillaPage } from "../../../demo/demos.ts";
import type { Demo, Example } from "../../../demo/demos.ts";
import { codeConfig, codeKey, knobsConfig, pageConfig, resetSearch } from "../../../demo/urlState.ts";
import { applyKnobs, encodeKnobs, knobId, knobValues } from "../../../demo/knobs.ts";
import { useReact } from "../../../demo/use.ts";
import { techIcons, techNames } from "../../../demo/techIcons.ts";
import { KnobsContext } from "./knobs.tsx";
import UrlBar from "./UrlBar.tsx";

// look of the frame: radios of the knobs (class gcp-css). The examples import it themselves too
import "composite-select/floating-label-pattern.css";
import "../../../demo/demo.css";

export type Loaded = {
  Component: ComponentType;
  /** text of the file of the component */
  source: string;
};

/**
 * From the built page (vite-project/dist/demo/react/<slug>.html) to the root of the project, where the
 * homepage and the native JS flavour are. They are not served by the Vite dev server: these links work
 * in the build (npm run build, then the server of the repository: http://0.0.0.0:5678/).
 */
const root = "../../../../";

// the open tab is kept in the url (?t=2)
const { useQueryParams } = createUseQueryParams(pageConfig);

// content of the editors, compressed: ?x2=...
const { useQueryParams: useCode } = createUseQueryParams(codeConfig(LZString), codeKey);

// radios of an example with knobs: ?k2=bottom,8px
const { useQueryParams: useKnobParams } = createUseQueryParams(knobsConfig, codeKey);

/**
 * One editor <-> its param in the url (?x2 the component, ?v2 "Use it in your project"): shows the edited
 * version from the url, or the original text
 */
function Code({
  number,
  source,
  param,
  children,
}: {
  number: number;
  source: string;
  param: "tsx" | "useTsx";
  /** text of the cue above the editor */
  children: ReactNode;
}) {
  const { params, setParam } = useCode(number);

  const editor = useRef<HTMLElement & { value: string }>(null);

  // editor -> url. "input" fires only for edits made by the user. null: back to the original, key removed
  useEffect(() => {
    const element = editor.current!;
    const input = () => setParam(param, element.value === source ? null : element.value);
    element.addEventListener("input", input);
    return () => element.removeEventListener("input", input);
  }, [setParam, source, param]);

  return (
    <div className="code">
      <div className="cue">
        <span>{children}</span>
        <button type="button" hidden={!params[param]} onClick={() => setParam(param, null)}>
          reset the code
        </button>
      </div>
      <ace-editor ref={editor} lang="tsx" value={params[param] || source}></ace-editor>
    </div>
  );
}

/** content of the tab of one example: explanation, its knobs, the example, the code */
function ExampleBody({
  demo,
  example,
  number,
  loaded,
  search,
}: {
  demo: Demo;
  example: Example;
  /** of the example, as on its tab: keys in the url x2, k2 ... */
  number: number;
  loaded: Loaded;
  search: string;
}) {
  const { params, setParam } = useQueryParams();
  const { setParams: setCode } = useCode(number);

  const { Component, source } = loaded;

  // the radios above the example (example.knobs): values for the component and written into the code shown
  const { params: knobParams, setParam: setKnobs } = useKnobParams(number);
  const knobs = example.knobs || [];
  const values = knobValues(knobs, knobParams.knobs);

  const code = applyKnobs(source.trim(), values);

  return (
    <section className="example" id={`example-${example.name}`}>
      <div className="columns">
        <div className="side">
          <div className="text" dangerouslySetInnerHTML={{ __html: explanation(example) }} />
          {example.knobs && (
            <div className="gcp-css knobs">
              {knobs.map((knob) => (
                <div className="knob" key={knob.name}>
                  <span className="knob-label">{knob.label ?? knob.name}</span>
                  {knob.values.map((value) => (
                    <div className="radio-wrapper" key={String(value)}>
                      <div className="radio-row">
                        <input
                          type="radio"
                          name={`knob-${number}-${knob.name}`}
                          id={knobId(number, knob.name, value)}
                          value={String(value)}
                          checked={values[knob.name] === value}
                          onChange={() => {
                            // edits of the code were made for other values: dropped
                            setCode({ tsx: null, useTsx: null });
                            setKnobs("knobs", encodeKnobs(knobs, { ...values, [knob.name]: value }));
                          }}
                        />
                        <div className="content-cell">
                          <label htmlFor={knobId(number, knob.name, value)}>{value === "" ? "(none)" : String(value)}</label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div className="live" data-testid="live">
            <KnobsContext.Provider value={values}>
              <Component />
            </KnobsContext.Provider>
          </div>
        </div>
        {/* the open sub-tab is the same for every example, kept in the url (?c=1) */}
        <Tabs className="code-tabs" index={params.code} onChange={(index) => setParam("code", index)}>
          <Tab label="Code of this demo">
            {/* a component can not be run from its text in the browser: only the native JS flavour is live */}
            <Code number={number} source={code} param="tsx">
              not live: source of the component. To edit and see the result use{" "}
              <a href={`${root}${vanillaPage(demo.slug)}${search}`}>the native JS flavour</a>
            </Code>
          </Tab>
          <Tab label="Use it in your project">
            <Code number={number} source={useReact(code)} param="useTsx">
              not run here: the same component with how to install the package. Sources:{" "}
              <a href={npm} target="_blank">
                npm
              </a>
              ,{" "}
              <a href={github} target="_blank">
                GitHub
              </a>
            </Code>
          </Tab>
        </Tabs>
      </div>
    </section>
  );
}

/**
 * A React demo page: the same texts as in the native JS flavour (demo/demos.ts), shown as a row of
 * tabs: "About" + one tab per example. Every example is a component from
 * ./examples/<slug>/<name>.tsx, rendered and shown as source next to it.
 */
export default function Page({ demo, examples }: { demo: Demo; examples: Loaded[] }) {
  const { params, setParam } = useQueryParams();

  // whole query string, for the link to the other flavour: it opens exactly in the same state
  const search = useLocationSearch();

  const index = demos.indexOf(demo);
  const prev = demos[index - 1];
  const next = demos[index + 1];

  // links of the texts to files of the project (data-root-link="docs/api.html"): the two flavours live at different depths
  const intro = useRef<HTMLDivElement>(null);
  useEffect(() => {
    intro.current!.querySelectorAll<HTMLAnchorElement>("a[data-root-link]").forEach((a) => {
      a.href = root + a.dataset.rootLink;
    });
  }, []);

  return (
    <>
      <UrlBar />
      <nav className="nav">
        <span
          className="tech-icon"
          role="img"
          title={techNames.react}
          aria-label={techNames.react}
          data-testid="tech-icon"
          dangerouslySetInnerHTML={{ __html: techIcons.react }}
        />
        <h1>
          {index + 1}. {demo.title}
        </h1>
        <span className="flavour">React</span>
        {/* every state kept in the url back to its default, except the open tab (resetSearch) */}
        <a href={`./${demo.slug}.html${resetSearch(Math.min(params.tab, demo.examples.length))}`} data-testid="reset">
          reset
        </a>
        <a href={root} data-testid="up">
          up ..
        </a>
        <a href={`${root}${vanillaPage(demo.slug)}${search}`} id="other-flavour" data-testid="other-flavour">
          the same in native JS
        </a>
        <a href={`${root}docs/api.html`}>API</a>
        <a href={npm} target="_blank">
          npm
        </a>
        <a href={sourceUrl(`vite-project/demo/react/examples/${demo.slug}`)} target="_blank">
          source
        </a>
        <span className="spacer"></span>
        {prev && (
          <a href={`./${prev.slug}.html`} data-testid="prev">
            &larr; {index}. {prev.title}
          </a>
        )}
        {next && (
          <a href={`./${next.slug}.html`} data-testid="next">
            {index + 2}. {next.title} &rarr;
          </a>
        )}
      </nav>
      <Tabs
        id="tabs"
        // limited to the tabs which exist: 0 is "About", then the examples
        index={Math.min(params.tab, demo.examples.length)}
        onChange={(index) => setParam("tab", index)}
        onShow={({ parent, tab }) => {
          // a dropdown is a popover, rendered in the top layer: it would stay on the screen after its tab is hidden
          parent.querySelectorAll<HTMLElement>(":popover-open").forEach((popover) => {
            if (!tab.contains(popover)) popover.hidePopover();
          });
        }}
      >
        <Tab label="About">
          <div className="intro" ref={intro} dangerouslySetInnerHTML={{ __html: demo.intro }} />
        </Tab>
        {demo.examples.map((example, i) => {
          return (
            <Tab key={example.name} label={`${i + 1}. ${example.title}`} data-testid={`panel-${example.name}`}>
              <ExampleBody demo={demo} example={example} number={i + 1} loaded={examples[i]} search={search} />
            </Tab>
          );
        })}
      </Tabs>
    </>
  );
}
