import { useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import { togglePresenceOnTheList } from "composite-select";
import type { Item } from "composite-select";
import { useKnobs } from "../../knobs.tsx";
import { useUrlSelection } from "../../urlSelection.ts";

// popover.css is loaded by the html of the page: https://stopsopa.github.io/popover/skills/popover/popover.css
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";

const fruits: Item[] = [
  { id: 1, label: "Apple" },
  { id: 2, label: "Banana" },
  { id: 3, label: "Cherry" },
  { id: 4, label: "Grape" },
  { id: 5, label: "Mango" },
];

export default function Field() {
  const knob = useKnobs();
  const [selected, setSelected] = useState<Item[]>([
    { id: 2, label: "Banana" },
    { id: 4, label: "Grape" },
  ]);

  // props are ordinary props: put a state in any of them to change it later

  // only for the demo page: the selection is kept in the url (?s1=2,4) and restored after a reload
  useUrlSelection(1, selected, setSelected, fruits);

  return (
    <CompositeSelect
      style={{ display: "block", maxWidth: 420 }}
      selected-label={knob("label")}
      selected-disabled={knob<boolean>("disabled")}
      selected-loading={knob<boolean>("loading")}
      selected-error={knob<boolean>("error")}
      selected-show-delete={knob<boolean>("delete")}
      selected-selected={selected}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={fruits}
      options-show-filter={false}
      options-show-footer={false}
      options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, { ...item }))}
      container-position="bottom"
    />
  );
}
