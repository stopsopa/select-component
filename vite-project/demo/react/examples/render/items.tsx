import { useEffect, useMemo, useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";
import { togglePresenceOnTheList } from "composite-select";
import type { Item } from "composite-select";
import { useUrlSelection } from "../../urlSelection.ts";

// popover.css is loaded by the html of the page: https://stopsopa.github.io/popover/skills/popover/popover.css
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";

// items are your objects: id and label are required, the rest is for you
type Country = Item & { flag: string; capital: string };

const countries: Country[] = [
  { id: 1, label: "Brazil", flag: "🇧🇷", capital: "Brasília" },
  { id: 2, label: "Canada", flag: "🇨🇦", capital: "Ottawa" },
  { id: 3, label: "France", flag: "🇫🇷", capital: "Paris" },
  { id: 4, label: "Iceland", flag: "🇮🇸", capital: "Reykjavík" },
  { id: 5, label: "Japan", flag: "🇯🇵", capital: "Tokyo" },
  { id: 6, label: "Norway", flag: "🇳🇴", capital: "Oslo" },
  { id: 7, label: "Poland", flag: "🇵🇱", capital: "Warsaw" },
  { id: 8, label: "Portugal", flag: "🇵🇹", capital: "Lisbon" },
];

export default function Items() {
  const element = useRef<CompositeSelectElement<Country>>(null);

  const [selected, setSelected] = useState<Country[]>([{ ...countries[3] }]);

  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return countries.map((country) => ({ ...country, selected: ids.includes(country.id) }));
  }, [selected]);

  // functions can not be attributes: render functions are set on the manager, once
  useEffect(() => {
    const mgr = element.current!.getManager()!;

    // one option. A string of html: the component adds class="element" and data-id to its root itself
    mgr.options.setRenderItem(
      (item) => `
        <div style="display: flex; align-items: center; gap: 10px">
          <span style="font-size: 22px">${item.flag}</span>
          <span style="flex: 1">
            <strong>${item.label}</strong><br />
            <small style="color: #5f6368">capital: ${item.capital}</small>
          </span>
          <span>${item.selected ? "✓" : ""}</span>
        </div>`,
    );

    // one selected item: always an element. Here the default one, decorated
    mgr.selected.setRenderItem((item, defaultRender) => {
      const element = defaultRender(item); // <div class="element" data-id><label /><div data-remove /></div>
      element.prepend(`${item.flag} `);
      element.title = `capital: ${item.capital}`;
      return element;
    });
  }, []);

  // only for the demo page: the selection is kept in the url (?s1=2,4) and restored after a reload
  useUrlSelection(1, selected, setSelected, countries);

  return (
    <CompositeSelect<Country>
      ref={element}
      style={{ display: "block", maxWidth: 420 }}
      selected-label="Countries"
      selected-selected={selected}
      selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
      selected-onClear={() => setSelected([])}
      options-options={options}
      options-max-height="280px"
      options-show-filter={false}
      options-show-footer={false}
      options-onItemPick={(item) => setSelected(togglePresenceOnTheList(selected, item))}
      container-position="bottom"
    />
  );
}
