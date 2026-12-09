import { useEffect, useRef } from "react";
import { CompositeManager, togglePresenceOnTheList } from "composite-select";
import type { Item } from "composite-select";
import { urlSelection } from "../../urlSelection.ts";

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

export default function ClassOnly() {
  // any element: no custom element is registered or needed
  const parent = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // the initial state and the handlers of the three parts, in one object.
    // What the props of <CompositeSelect> are, in camelCase: selected-label -> select.label
    const mgr = new CompositeManager<Item>(parent.current!, {
      select: {
        label: "Fruits",
        selected: [{ id: 2, label: "Banana" }],
        onDelete: (id) => select(mgr.selected.getSelected().filter((item) => String(item.id) !== id)),
        onClear: () => select([]),
      },
      options: {
        showFilter: false,
        showFooter: false,
        onItemPick: (item) => select(togglePresenceOnTheList(mgr.selected.getSelected(), item)),
      },
    });

    // the same object <CompositeSelect> gives with ref.current.getManager()
    mgr.container.setPosition("bottom");

    function select(list: Item[]) {
      mgr.selected.setSelected(list);
      const ids = list.map((item) => item.id);
      mgr.options.setOptions(fruits.map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) })));
    }

    select(mgr.selected.getSelected());

    // only for the demo page: the selection is kept in the url (?s3=2,4) and restored after a reload
    urlSelection(3, mgr, fruits, select);

    // when the element goes away
    return () => mgr.destroy();
  }, []);

  return <div ref={parent} style={{ maxWidth: 420 }} />;
}
