/**
 * Keeps the selection of an example in the url (?s2=2,4) and restores it after a reload: see
 * ../../../demo/selection.ts. In an example:
 *
 *   import { useUrlSelection } from "../../urlSelection.ts";
 *   const [selected, setSelected] = useState<Item[]>([]);
 *   useUrlSelection(2, selected, setSelected, fruits);
 *
 * urlSelection() is for an example which has no state, only a manager (manager/class.tsx).
 */
import { useEffect, useRef } from "react";

import { createQueryParams } from "../queryparams/core/queryParams.ts";
import { createLocationStore } from "../queryparams/core/locationStore.ts";

import {
  byId,
  createUrlSelection,
  resolve,
  sameTokens,
  selectionStores,
} from "../../../demo/selection.ts";
import type { Known, SelectionItem, SelectionStore } from "../../../demo/selection.ts";

const open = selectionStores({ createQueryParams, createLocationStore });

export const urlSelection = createUrlSelection(open);

/**
 * selected / setSelected: the state of the example (setSelected can be its own function, when a change of
 * the selection is more than the state). The state of the first render is the default (not in the url).
 */
export function useUrlSelection<T extends SelectionItem>(
  example: number,
  selected: T[],
  setSelected: (list: T[]) => void,
  known: Known<T>,
  token: (item: T) => string = byId,
) {
  const tokens = selected.map(token);

  // always the values of the last render, for the listeners below
  const latest = useRef({
    tokens,
    setSelected,
    known,
    store: null as SelectionStore | null,
    /** selection asked for by the url, until the state has it */
    pending: null as string[] | null,
  });
  Object.assign(latest.current, { tokens, setSelected, known });

  const defaults = useRef(tokens).current;

  // url -> state: after the first render, and on back / forward of the browser
  useEffect(() => {
    const now = latest.current;
    const store = open(example, defaults);
    now.store = store;
    const apply = () => {
      const wanted = store.getParams().selected;
      if (sameTokens(wanted, now.tokens)) return;
      const list = resolve(now.known, wanted, token);
      const found = list.map(token);
      if (sameTokens(found, now.tokens)) {
        store.setParam("selected", found); // nothing of the url is known: it follows the state
        return;
      }
      now.pending = found;
      now.setSelected(list);
    };
    apply();
    store.subscribe(apply);
    return () => {
      store.destroy();
      now.store = null;
      now.pending = null;
    };
  }, []);

  // state -> url
  useEffect(() => {
    const now = latest.current;
    if (now.pending) {
      if (!sameTokens(now.pending, tokens)) return; // the state from the url is on its way
      now.pending = null;
    }
    now.store?.setParam("selected", tokens);
  }, [tokens.join("\n")]);
}
