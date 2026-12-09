import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import { togglePresenceOnTheList } from "composite-select";
import debounce from "composite-select/composite-select/debounce";
import type { Item } from "composite-select";
import { useUrlSelection } from "../../urlSelection.ts";

// popover.css is loaded by the html of the page: https://stopsopa.github.io/popover/skills/popover/popover.css
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";

// stands in for the server: the first 8 matches, after 700 ms.
// In a project: const response = await fetch(`/api/people?q=${encodeURIComponent(text)}`); return response.json();
const names =
  "Archimedes Babbage Bohr Boole Copernicus Curie Darwin Dirac Einstein Euclid Euler Faraday Fermi Feynman Franklin Galileo Gauss Goodall Hawking Heisenberg Hopper Hubble Kepler Lovelace Maxwell Mendel Newton Noether Pascal Pasteur Planck Ramanujan Sagan Tesla Turing".split(
    " ",
  );
async function searchOnServer(text: string): Promise<Item[]> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return names
    .map((label, i) => ({ id: i + 1, label }))
    .filter((person) => person.label.toLowerCase().includes(text.trim().toLowerCase()))
    .slice(0, 8);
}

export default function Remote() {
  const [selected, setSelected] = useState<Item[]>([]);

  // what the server returned last
  const [found, setFound] = useState<Item[]>([]);

  const [busy, setBusy] = useState(false);

  const lastRequest = useRef(0);

  const load = useCallback(async (text: string) => {
    const request = ++lastRequest.current;
    setBusy(true);
    const result = await searchOnServer(text);
    // a newer request was sent in the meantime: this answer is out of date
    if (request !== lastRequest.current) return;
    setFound(result);
    setBusy(false);
  }, []);

  useEffect(() => {
    load("");
  }, [load]);

  // one request 300 ms after the last keystroke, not one per key
  const search = useMemo(() => debounce(load, 300), [load]);

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return found.map((person) => ({ ...person, selected: ids.includes(person.id) }));
  }, [found, selected]);

  // only for the demo page: the selection is kept in the url (?s3=2,4) and restored after a reload
  useUrlSelection(3, selected, setSelected, names.map((label, i) => ({ id: i + 1, label })));

  return (
    <CompositeSelect
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Scientists"
      selected-selected={selected}
      // loader in the field
      selected-loading={busy}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-label="Search on the server..."
      options-max-height="260px"
      options-show-footer={false}
      // loader in the filter
      options-loading={busy}
      // the stale list can not be picked from
      options-disabled={busy}
      options-onInputChange={({ value }) => search(value)}
      options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, item))}
    />
  );
}
