import { useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";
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
  { id: 6, label: "Orange" },
  { id: 7, label: "Peach" },
  { id: 8, label: "Plum" },
];

export default function Dropdown() {
  const knob = useKnobs();
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);

  const hide = () => element.current?.getManager()?.container.hide();

  // props are ordinary props: put a state in any of them to change it later

  // only for the demo page: the selection is kept in the url (?s2=2,4) and restored after a reload
  useUrlSelection(2, selected, setSelected, fruits);

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 300, marginTop: 110 }}
      selected-label="Fruits"
      selected-selected={selected}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={fruits}
      options-label="Filter (not wired in this example)"
      options-max-height={knob("height")}
      options-show-filter={knob<boolean>("filter")}
      options-show-footer={knob<boolean>("footer")}
      options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, { ...item }))}
      // the buttons of the footer
      options-onOk={hide}
      options-onCancel={hide}
      container-position={knob("position")}
      container-offset={knob("offset")}
    />
  );
}
