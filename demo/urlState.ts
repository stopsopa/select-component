/**
 * What the demo pages keep in the url (https://github.com/stopsopa/queryParams, copied to demo/queryparams/
 * for the native JS pages and to vite-project/demo/queryparams/ for the React ones).
 * The same configs are used by both flavours, so the links "the same in React" / "the same in
 * native JS" carry the query string over and the other page opens in the same state.
 *
 *   ?t=2            open tab of the page: 0 "About", then the examples   (demo/vanilla/page.ts, Page.tsx)
 *                   homepage (../index.html): 0 "Demos", 1 "Install", 2 "Development pages"
 *   ?c=1            open sub-tab of the code of every example: 0 "Code of this demo", 1 "Use it in your project"
 *   ?k2=bottom,8px  values of the knobs of example 2 (radios above it, Example.knobs in demos.ts, knobs.ts)
 *   ?s2=2,4         ids of the items selected in the component of example 2 (./selection.ts)
 *   ?h2=N4Ig...     code of example 2 edited in the native JS flavour (html), compressed with lz-string
 *   ?x2=N4Ig...     code of example 2 edited in the React flavour (tsx)
 *                   Two keys: the two flavours show different code, each page restores its own.
 *   ?u2=... ?v2=... code of "Use it in your project" of example 2 edited: native JS (u), React (v)
 */
export const pageConfig = {
  tab: {
    default: 0,
    key: "t",
    history: "push" as const, // the back button of the browser returns to the previous tab
    encode: (value: number) => String(value),
    decode: (value: string) => {
      const index = Number(value);
      return Number.isInteger(index) && index >= 0 ? index : 0;
    },
  },
  // the same for all examples of a page: chosen once, it stays while going through the tabs
  code: {
    default: 0,
    key: "c",
    history: "push" as const,
    encode: (value: number) => String(value),
    decode: (value: string) => (value === "1" ? 1 : 0),
  },
};

type LZ = {
  compressToEncodedURIComponent: (input: string) => string;
  decompressFromEncodedURIComponent: (compressed: string) => string | null;
};

/**
 * Content of the editors. "" (the default, nothing in the url) means: not edited, the file is shown.
 * The lz-string library is an argument, because the native JS pages get it from the cdn (a global)
 * and the React pages from node_modules (bundled).
 */
export function codeConfig(LZString: LZ) {
  const code = (key: string) => ({
    default: "",
    key,
    fastChanging: true, // typing
    encode: (value: string) => LZString.compressToEncodedURIComponent(value),
    // the url is user input: a damaged value gives null - back to the file
    decode: (value: string) => LZString.decompressFromEncodedURIComponent(value) || "",
  });
  return {
    html: code("h"),
    tsx: code("x"),
    useHtml: code("u"),
    useTsx: code("v"),
  };
}

/** radios of an example with knobs (Example.knobs, ./knobs.ts): k1, k2 ... values joined with , */
export const knobsConfig = {
  knobs: {
    default: "",
    key: "k",
    history: "push" as const,
    encode: (value: string) => value,
    decode: (value: string) => value,
  },
};

/**
 * Query string of the "reset" link of a demo page: everything kept in the url back to its default,
 * except the open tab (?t=2) - the reader stays on the example they are looking at
 */
export const resetSearch = (tab: number) => (tab > 0 ? `?${pageConfig.tab.key}=${pageConfig.tab.encode(tab)}` : "");

/** one editor per example: h1, h2 ... / x1, x2 ... (number of the example, as on its tab) */
export const codeKey = (key: string, example: number) => `${key}${example}`;
