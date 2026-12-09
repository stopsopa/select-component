import { useCallback, useMemo, useRef, useState } from "react";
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

const labels = (list: Item[]) => `[${list.map((item) => item.label)}]`;

export default function Events() {
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);
  const [search, setSearch] = useState("");

  // one line per event, the newest first
  const [lines, setLines] = useState<string[]>([]);
  const log = useCallback((line: string) => setLines((lines) => [line, ...lines].slice(0, 60)), []);

  // the component itself: a multi-select with a filter, closed with OK / Cancel
  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    return fruits
      .filter((fruit) => fruit.label.toLowerCase().includes(search.trim().toLowerCase()))
      .map((fruit) => ({ ...fruit, selected: ids.includes(fruit.id) }));
  }, [search, selected]);

  const hide = () => element.current?.getManager()?.container.hide();

  // every event is a prop: one handler per event. For more listeners of one event use the manager:
  //   const unbind = element.current.getManager().options.getSubscriber().bind("onItemPick", handler);

  // only for the demo page: the selection is kept in the url (?s2=2,4) and restored after a reload
  useUrlSelection(2, selected, setSelected, fruits);

  return (
    <>
      <CompositeSelect
        ref={element}
        style={{ display: "block", maxWidth: 420 }}
        selected-label="Fruits"
        selected-selected={selected}
        selected-onFocus={({ originalEvent }) => log(`selected.onFocus(${originalEvent.type})`)}
        selected-onInputChange={({ originalEvent, value }) => log(`selected.onInputChange(${originalEvent.type}, "${value}")`)}
        selected-onDelete={(id) => {
          log(`selected.onDelete("${id}")`);
          setSelected(selected.filter((item) => String(item.id) !== id));
        }}
        selected-onClear={() => {
          log("selected.onClear()");
          setSelected([]);
        }}
        selected-onChange={(list) => log(`selected.onChange(${labels(list)})`)}
        selected-onComponentChange={(_, reason) => log(`selected.onComponentChange({...}, "${reason}")`)}
        options-options={options}
        options-onInputChange={({ originalEvent, value }) => {
          log(`options.onInputChange(${originalEvent.type}, "${value}")`);
          setSearch(value);
        }}
        options-onItemPick={(item) => {
          log(`options.onItemPick(${item.label})`);
          setSelected(togglePresenceOnTheList(selected, item));
        }}
        options-onOk={() => {
          log("options.onOk()");
          hide();
        }}
        options-onCancel={() => {
          log("options.onCancel()");
          hide();
        }}
        options-onHighlightChange={(id) => log(`options.onHighlightChange(${id})`)}
        options-onClear={() => log("options.onClear()")}
        options-onComponentChange={(_, reason) => log(`options.onComponentChange({...}, "${reason}")`)}
        container-onClose={() => log("container.onClose()")}
      />

      <pre className="out" style={{ marginTop: 330 }}>
        {lines.join("\n")}
      </pre>
    </>
  );
}
