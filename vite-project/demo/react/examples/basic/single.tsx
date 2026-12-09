import { useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";
import type { Item } from "composite-select";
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

export default function Single() {
  // the element: element.current.getManager() has every setter and getter of the component
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);

  // only for the demo page: the selection is kept in the url (?s1=2) and restored after a reload
  useUrlSelection(1, selected, setSelected, fruits);

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruit"
      selected-selected={selected}
      // the × of the selected item
      selected-onDelete={() => setSelected([])}
      // the clear button of the field
      selected-onClear={() => setSelected([])}
      options-options={fruits}
      options-show-filter={false}
      options-show-footer={false}
      // an option was clicked: the component only reports it, this handler decides what it means
      options-onItemPick={(item) => {
        // a copy: the component marks the selected objects with selected: true
        setSelected([{ ...item }]);
        element.current?.getManager()?.container.hide();
      }}
      container-position="bottom"
    />
  );
}
