import { useEffect, useMemo, useRef, useState } from "react";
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

export default function Empty() {
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);
  const [search, setSearch] = useState("");

  const options = useMemo(
    () => fruits.filter((fruit) => fruit.label.toLowerCase().includes(search.trim().toLowerCase())),
    [search],
  );

  // functions can not be attributes: render functions are set on the manager, once
  useEffect(() => {
    const mgr = element.current!.getManager()!;

    // shown instead of the list when there are no options. An element (or a string of html)
    mgr.options.setRenderEmpty(() => {
      const element = document.createElement("div");
      element.style.cssText = "padding: 24px; text-align: center; color: #5f6368";
      const search = document.createElement("strong");
      search.textContent = mgr.options.getValue() ?? ""; // textContent: typed text is never html
      element.append("No fruit matches ", search, " 🍂");
      return element;
    });
  }, []);

  // only for the demo page: the selection is kept in the url (?s2=2) and restored after a reload
  useUrlSelection(2, selected, setSelected, fruits);

  return (
    <CompositeSelect
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Fruit"
      selected-selected={selected}
      selected-onDelete={() => setSelected([])}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-label="Try: xyz"
      options-show-footer={false}
      options-onInputChange={({ value }) => setSearch(value)}
      options-onItemPick={(item) => {
        setSelected([{ ...item }]);
        element.current?.getManager()?.container.hide();
      }}
    />
  );
}
