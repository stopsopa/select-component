// GENERATED from selection.ts by demo/transpile.ts - do not edit, edit the .ts file
export const byId = (item) => String(item.id);
export const sameTokens = (a, b) => a.length === b.length && a.every((value, i) => value === b[i]);
/** tokens from the url -> items. Unknown tokens are dropped: the url is user input */
export function resolve(known, tokens, token = byId) {
    if (typeof known === "function")
        return known(tokens);
    return tokens.flatMap((value) => {
        const found = known.find((item) => token(item) === value);
        if (!found)
            return [];
        // a copy without the mark of the list: the component marks the objects it is given
        const { selected, ...copy } = found;
        return [copy];
    });
}
/** s1, s2 ... (number of the example, as on its tab). defaults: what the example starts with */
export const selectionConfig = (example, defaults) => ({
    selected: {
        default: defaults,
        key: `s${example}`,
        // a token can be anything (a typed tag): , inside of it is escaped
        encode: (value) => value.map(encodeURIComponent).join(","),
        decode: (value) => (value === "" ? [] : value.split(",").map(decodeURIComponent)),
    },
});
/**
 * Returns open(example, defaults): the store of the selection of an example. One per example: an example
 * which runs again (native JS: after every edit of its code) replaces the store of its previous run.
 */
export function selectionStores({ createQueryParams, createLocationStore }) {
    const stores = new Map();
    return function open(example, defaults) {
        stores.get(example)?.destroy();
        const store = createLocationStore(createQueryParams(selectionConfig(example, defaults)));
        stores.set(example, store);
        return store;
    };
}
/**
 * urlSelection(example, mgr, known, select?, token?): binds the selection of a manager to the url.
 * Call it once the example is set up: what is selected at that moment is the default (not in the url).
 *
 *   select   how the example changes its selection, when that is more than mgr.selected.setSelected()
 *            (marks in the list ...)
 */
export function createUrlSelection(open) {
    return function urlSelection(example, mgr, known, select = (list) => mgr.selected.setSelected(list), token = byId) {
        const current = () => mgr.selected.getSelected().map(token);
        const store = open(example, current());
        // url -> component: now, and on back / forward of the browser
        const apply = () => {
            const tokens = store.getParams().selected;
            if (!sameTokens(tokens, current()))
                select(resolve(known, tokens, token));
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
export function withoutUrlSelection(code) {
    const out = [];
    /** indentation of the call being skipped: it ends with the line of the same indentation which closes it */
    let inside = null;
    for (const line of code.split("\n")) {
        if (inside !== null) {
            if (line.startsWith(inside) && /^\S.*\);$/.test(line.slice(inside.length)))
                inside = null;
            continue;
        }
        if (/urlSelection/i.test(line)) {
            if (!/^\s*import\b/.test(line)) {
                // the comment above the call, which is about it
                if (/^\s*\/\/.*demo page/.test(out[out.length - 1] ?? ""))
                    out.pop();
                // and the empty line which separated it from the code above
                if (out[out.length - 1]?.trim() === "")
                    out.pop();
                if (!/\);$/.test(line))
                    inside = line.match(/^\s*/)[0];
            }
            continue;
        }
        out.push(line);
    }
    return out.join("\n");
}
