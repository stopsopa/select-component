import { useMemo, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import { togglePresenceOnTheList } from "composite-select";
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

export default function Value() {
  // the value lives in your state: the initial one is simply its initial state
  const [selected, setSelected] = useState<Item[]>([
    { id: 2, label: "Banana" },
    { id: 4, label: "Grape" },
  ]);

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
  }, [selected]);

  // only for the demo page: the selection is kept in the url (?s3=2,4) and restored after a reload
  useUrlSelection(3, selected, setSelected, fruits);

  return (
    <>
      <CompositeSelect
        style={{ display: "block", maxWidth: 420 }}
        selected-label="Fruits"
        selected-selected={selected}
        selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
        selected-onClear={() => setSelected([])}
        // after every change of what the field shows, whatever caused it
        selected-onChange={(list) => console.log("onChange", list)}
        options-options={options}
        options-show-filter={false}
        options-show-footer={false}
        options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, item))}
        container-position="bottom"
      />

      {/* reading the value: it is the state */}
      <pre className="out">{JSON.stringify(selected.map(({ id, label }) => ({ id, label })))}</pre>
    </>
  );
}
