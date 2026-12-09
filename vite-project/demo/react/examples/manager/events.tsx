import { useCallback, useMemo, useRef, useState } from "react";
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

const labels = (list: Item[]) => `[${list.map((item) => item.label)}]`;

export default function Events() {
  const element = useRef<CompositeSelectElement>(null);

  const [selected, setSelected] = useState<Item[]>([]);
  const [search, setSearch] = useState("");

  // one line per event, the newest first
  const [lines, setLines] = useState<string[]>([]);
  const log = useCallback((line: string) => setLines((lines) => [line, ...lines].slice(0, 60)), []);

  // the component itself: a multi-select with a filter, closed with OK / Cancel.
  // The draft: ids marked in the open dropdown. The field changes only on OK, so Cancel keeps what it was
  const [draft, setDraft] = useState<(string | number)[]>([]);

  const options = useMemo(
    () =>
      fruits
        .filter((fruit) => fruit.label.toLowerCase().includes(search.trim().toLowerCase()))
        .map((fruit) => ({ ...fruit, selected: draft.includes(fruit.id) })),
    [search, draft],
  );

  // changes made in the field are immediate: the selection and the draft together
  const select = (list: Item[]) => {
    setSelected(list);
    setDraft(list.map((item) => item.id));
  };

  const hide = () => element.current?.getManager()?.container.hide();

  // every event is a prop: one handler per event. For more listeners of one event use the manager:
  //   const unbind = element.current.getManager().options.getSubscriber().bind("onItemPick", handler);

  // only for the demo page: the selection is kept in the url (?s2=2,4) and restored after a reload
  useUrlSelection(2, selected, select, fruits);

  return (
    <>
      <CompositeSelect
        ref={element}
        style={{ display: "block", maxWidth: 420 }}
        selected-label="Fruits"
        selected-selected={selected}
        // the field got focus (the component opens the dropdown itself): start from what is selected
        selected-onFocus={({ originalEvent }) => {
          log(`selected.onFocus(${originalEvent.type})`);
          setDraft(selected.map((item) => item.id));
        }}
        selected-onInputChange={({ originalEvent, value }) => log(`selected.onInputChange(${originalEvent.type}, "${value}")`)}
        selected-onDelete={(id) => {
          log(`selected.onDelete("${id}")`);
          select(selected.filter((item) => String(item.id) !== id));
        }}
        selected-onClear={() => {
          log("selected.onClear()");
          select([]);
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
          // a pick changes only the mark of that option
          setDraft(draft.includes(item.id) ? draft.filter((id) => id !== item.id) : [...draft, item.id]);
        }}
        // OK: the marked options become the selection
        options-onOk={() => {
          log("options.onOk()");
          setSelected(fruits.filter((fruit) => draft.includes(fruit.id)).map((fruit) => ({ ...fruit })));
          hide();
        }}
        // Cancel: just close, the selection stays as it was. The draft is rebuilt on the next focus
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
