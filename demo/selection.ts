/**
 * The selection of an example (what is picked in its <composite-select>) kept in the url, so a reload,
 * a shared link and the back button restore it. Through the queryparams library, like the rest of the
 * state of the demo pages (./urlState.ts).
 *
 *   ?s2=2,4     ids of the selected items of example 2, in their order
 *   ?s2=        nothing selected, in an example which starts with a selection
 *   (no key)    the selection the example starts with
 *
 * Only the ids are in the url: the items themselves (label, flag ...) stay where they are, in the code of the
 * example, which is given here as `known`. An example where items are not known up front (tags created by
 * the user) gives its own `token` (what identifies an item in the url) and `known` as a function.
 *
 * Used by the examples through one call, the only line in them which is there for the demo page and
 * not for the component (../use.ts removes it from "Use it in your project"):
 *
 *   native JS   urlSelection(2, mgr, fruits, select);                      ./vanilla/urlSelection.ts
 *   React       useUrlSelection(2, selected, setSelected, fruits);         vite-project/demo/react/urlSelection.ts
 *
 * The two flavours have their own copy of the queryparams library, so it is an argument here.
 */
export type SelectionItem = { id: number | string; label: string };

/** the items an url can point to, or a function which finds (or makes) them */
export type Known<T> = readonly T[] | ((tokens: readonly string[]) => T[]);

export const byId = (item: SelectionItem) => String(item.id);

export const sameTokens = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value, i) => value === b[i]);

/** tokens from the url -> items. Unknown tokens are dropped: the url is user input */
export function resolve<T extends SelectionItem>(
  known: Known<T>,
  tokens: readonly string[],
  token: (item: T) => string = byId,
): T[] {
  if (typeof known === "function") return known(tokens);
  return tokens.flatMap((value) => {
    const found = known.find((item) => token(item) === value);
    if (!found) return [];
    // a copy without the mark of the list: the component marks the objects it is given
    const { selected, ...copy } = found as T & { selected?: boolean };
    return [copy as unknown as T];
  });
}

/** s1, s2 ... (number of the example, as on its tab). defaults: what the example starts with */
export const selectionConfig = (example: number, defaults: string[]) => ({
  selected: {
    default: defaults,
    key: `s${example}`,
    // a token can be anything (a typed tag): , inside of it is escaped
    encode: (value: string[]) => value.map(encodeURIComponent).join(","),
    decode: (value: string) => (value === "" ? [] : value.split(",").map(decodeURIComponent)),
  },
});

export type SelectionStore = {
  getParams: () => { readonly selected: readonly string[] };
  setParam: (name: "selected", value: string[]) => void;
  subscribe: (listener: () => void) => () => void;
  destroy: () => void;
};

/** createQueryParams and createLocationStore of the queryparams library */
type Library = {
  createQueryParams: (config: ReturnType<typeof selectionConfig>) => unknown;
  createLocationStore: (queryParams: any) => SelectionStore;
};

/**
 * Returns open(example, defaults): the store of the selection of an example. One per example: an example
 * which runs again (native JS: after every edit of its code) replaces the store of its previous run.
 */
export function selectionStores({ createQueryParams, createLocationStore }: Library) {
  const stores = new Map<number, SelectionStore>();
  return function open(example: number, defaults: string[]): SelectionStore {
    stores.get(example)?.destroy();
    const store = createLocationStore(createQueryParams(selectionConfig(example, defaults)));
    stores.set(example, store);
    return store;
  };
}

/** the part of a manager (mgr = element.getManager(), new CompositeManager()) used here */
type Manager<T> = {
  selected: {
    getSelected: () => T[];
    setSelected: (list: T[]) => void;
    getSubscriber: () => { bind: (event: "onChange", listener: (list: T[]) => void) => unknown };
  };
};

/**
 * urlSelection(example, mgr, known, select?, token?): binds the selection of a manager to the url.
 * Call it once the example is set up: what is selected at that moment is the default (not in the url).
 *
 *   select   how the example changes its selection, when that is more than mgr.selected.setSelected()
 *            (marks in the list ...)
 */
export function createUrlSelection(open: ReturnType<typeof selectionStores>) {
  return function urlSelection<T extends SelectionItem>(
    example: number,
    mgr: Manager<T>,
    known: Known<T>,
    select: (list: T[]) => void = (list) => mgr.selected.setSelected(list),
    token: (item: T) => string = byId,
  ) {
    const current = () => mgr.selected.getSelected().map(token);

    const store = open(example, current());

    // url -> component: now, and on back / forward of the browser
    const apply = () => {
      const tokens = store.getParams().selected;
      if (!sameTokens(tokens, current())) select(resolve(known, tokens, token));
    };
    apply();
    store.subscribe(apply);

    // component -> url: after every change of the selection, whatever caused it
    mgr.selected.getSubscriber().bind("onChange", (list) => store.setParam("selected", list.map(token)));
  };
}

/**
 * The code of an example without the lines which keep its selection in the url: the import of
 * urlSelection / useUrlSelection, its call (one line, or several up to the line which closes it) and the
 * comment above the call
 */
export function withoutUrlSelection(code: string): string {
  const out: string[] = [];
  /** indentation of the call being skipped: it ends with the line of the same indentation which closes it */
  let inside: string | null = null;
  for (const line of code.split("\n")) {
    if (inside !== null) {
      if (line.startsWith(inside) && /^\S.*\);$/.test(line.slice(inside.length))) inside = null;
      continue;
    }
    if (/urlSelection/i.test(line)) {
      if (!/^\s*import\b/.test(line)) {
        // the comment above the call, which is about it
        if (/^\s*\/\/.*demo page/.test(out[out.length - 1] ?? "")) out.pop();
        // and the empty line which separated it from the code above
        if (out[out.length - 1]?.trim() === "") out.pop();
        if (!/\);$/.test(line)) inside = line.match(/^\s*/)![0];
      }
      continue;
    }
    out.push(line);
  }
  return out.join("\n");
}
