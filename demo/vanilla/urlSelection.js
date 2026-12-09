// GENERATED from urlSelection.ts by demo/transpile.ts - do not edit, edit the .ts file
import { createQueryParams } from "../queryparams/core/queryParams.js";
import { createLocationStore } from "../queryparams/core/locationStore.js";
import { createUrlSelection, selectionStores } from "../selection.js";
/**
 * Keeps the selection of an example in the url (?s2=2,4) and restores it after a reload: see ../selection.ts.
 * In an example, after it is set up:
 *
 *   import urlSelection from "./urlSelection.js";
 *   urlSelection(2, mgr, fruits, select);
 */
export default createUrlSelection(selectionStores({ createQueryParams, createLocationStore }));
