import { useMemo, useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";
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

export default function Control() {
  const element = useRef<CompositeSelectElement>(null);

  // three managers in one: mgr.selected (the field), mgr.options (the dropdown), mgr.container (the popover)
  const mgr = () => element.current!.getManager()!;

  // what is a state of the application is a prop ...
  const [selected, setSelected] = useState<Item[]>([]);
  const [disabled, setDisabled] = useState(false);
  const [error, setError] = useState(false);

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
  }, [selected]);

  // only for the demo page: the selection is kept in the url (?s1=2,4) and restored after a reload
  useUrlSelection(1, selected, setSelected, fruits);

  return (
    <>
      <CompositeSelect
        ref={element}
        style={{ display: "block", maxWidth: 420 }}
        selected-label="Fruits"
        selected-selected={selected}
        selected-disabled={disabled}
        selected-error={error}
        selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
        selected-onClear={() => setSelected([])}
        options-options={options}
        options-show-filter={false}
        options-show-footer={false}
        options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, item))}
        container-position="bottom"
      />

      <div className="row gcp-css" style={{ marginTop: 230 }}>
        {/* ... and what is an action is a method of the manager */}
        <button type="button" className="secondary" onClick={() => mgr().container.show()}>
          open
        </button>
        <button type="button" className="secondary" onClick={() => mgr().container.hide()}>
          close
        </button>
        <button type="button" className="secondary" onClick={() => setSelected(fruits.map((fruit) => ({ ...fruit })))}>
          select all
        </button>
        <button type="button" className="secondary" onClick={() => setSelected([])}>
          select none
        </button>
        {/* focus in the field: the same as a click on it, so the dropdown opens too */}
        <button type="button" className="secondary" onClick={() => mgr().selected.setFocus()}>
          focus
        </button>
        <button type="button" className="secondary" onClick={() => setDisabled(!disabled)}>
          disable / enable
        </button>
        <button type="button" className="secondary" onClick={() => setError(!error)}>
          error on / off
        </button>
      </div>
    </>
  );
}
