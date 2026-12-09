import { useMemo, useRef, useState } from "react";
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

export default function Footer() {
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);

  // the draft: ids marked in the open dropdown
  const [draft, setDraft] = useState<number[]>([]);

  const options = useMemo(() => fruits.map((fruit) => ({ ...fruit, selected: draft.includes(fruit.id) })), [draft]);

  const hide = () => element.current?.getManager()?.container.hide();

  // changes made in the field are immediate: the selection and the draft together
  const select = (list: Item[]) => {
    setSelected(list);
    setDraft(list.map((item) => item.id));
  };

  // only for the demo page: the selection is kept in the url (?s1=2,4) and restored after a reload
  useUrlSelection(1, selected, select, fruits);

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruits"
      selected-selected={selected}
      // the field got focus (the component opens the dropdown itself): start from what is selected
      selected-onFocus={() => setDraft(selected.map((item) => item.id))}
      selected-onDelete={(id) => select(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => select([])}
      options-options={options}
      options-show-filter={false}
      options-show-footer={true}
      // a pick changes only the mark of that option
      options-onItemPick={(item) =>
        setDraft(draft.includes(item.id) ? draft.filter((id) => id !== item.id) : [...draft, item.id])
      }
      // OK: the marked options become the selection
      options-onOk={() => {
        setSelected(fruits.filter((fruit) => draft.includes(fruit.id)).map((fruit) => ({ ...fruit })));
        hide();
      }}
      // Cancel: just close, the draft is rebuilt on the next focus
      options-onCancel={hide}
      container-position="bottom"
    />
  );
}
