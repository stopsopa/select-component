import { useEffect, useMemo, useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";
import { togglePresenceOnTheList } from "composite-select";
import type { Item } from "composite-select";
import { useUrlSelection } from "../../urlSelection.ts";

// popover.css is loaded by the html of the page: https://stopsopa.github.io/popover/skills/popover/popover.css
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";

const countries: Item[] = [
  { id: 1, label: "Argentina" },
  { id: 2, label: "Australia" },
  { id: 3, label: "Austria" },
  { id: 4, label: "Belgium" },
  { id: 5, label: "Brazil" },
  { id: 6, label: "Canada" },
  { id: 7, label: "Denmark" },
  { id: 8, label: "Finland" },
  { id: 9, label: "France" },
  { id: 10, label: "Germany" },
  { id: 11, label: "Iceland" },
  { id: 12, label: "Ireland" },
  { id: 13, label: "Italy" },
  { id: 14, label: "Japan" },
  { id: 15, label: "Netherlands" },
  { id: 16, label: "Norway" },
  { id: 17, label: "Poland" },
  { id: 18, label: "Portugal" },
  { id: 19, label: "Spain" },
  { id: 20, label: "Sweden" },
];

export default function Inline() {
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);

  // text typed in the field
  const [search, setSearch] = useState("");

  // the options which match the text typed in the field, marked when selected
  const options = useMemo(() => {
    const text = search.trim().toLowerCase();
    const ids = selected.map((item) => item.id);
    return countries
      .filter((country) => country.label.toLowerCase().includes(text))
      .map((country) => ({ ...country, selected: ids.includes(country.id) }));
  }, [search, selected]);

  // the first match is highlighted while searching: Enter picks it
  useEffect(() => {
    element.current?.getManager()?.options.highlightAndScrollToElementOnTheList(search.trim() ? options[0]?.id : null);
  }, [search, options]);

  // only for the demo page: the selection is kept in the url (?s2=2,4) and restored after a reload
  useUrlSelection(2, selected, setSelected, countries);

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Countries"
      selected-selected={selected}
      // the input of the field: typing, and two keys - Enter, and Backspace when it is empty
      selected-onInputChange={({ originalEvent, key, value }) => {
        if (originalEvent.type === "keydown" && key === "Enter") {
          element.current?.getManager()?.options.pickHighlighted(); // fires onItemPick
          return;
        }
        if (originalEvent.type === "keydown" && key === "Backspace") {
          setSelected(selected.slice(0, -1));
          return;
        }
        setSearch(value);
      }}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-max-height="220px"
      options-show-filter={false}
      options-show-footer={false}
      options-onItemPick={(item) => {
        setSelected(togglePresenceOnTheList(selected, item));
        // ready for the next one: the typed text is used up. false: without firing onInputChange
        element.current?.getManager()?.selected.setValue("", false);
        setSearch("");
      }}
      container-position="bottom"
    />
  );
}
