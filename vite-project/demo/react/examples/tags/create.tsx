import { useEffect, useMemo, useRef, useState } from "react";
import { CompositeSelect } from "composite-select/composite-select/react";
import type { CompositeSelect as CompositeSelectElement } from "composite-select/composite-select/composite-select";
import { togglePresenceOnTheList } from "composite-select";
import type { Item } from "composite-select";
import { useUrlSelection } from "../../urlSelection.ts";

// popover.css is loaded by the html of the page: https://stopsopa.github.io/popover/skills/popover/popover.css
import "composite-select/composition/selected-section/SelectedSectionManager.css";
import "composite-select/composition/options-section/OptionsSectionManager.css";

const initial: Item[] = ["angular", "preact", "react", "solid", "svelte", "vue"].map((label, i) => ({ id: i + 1, label }));

// the id of the extra option "Create ..."
const CREATE = -1;

export default function Create() {
  const element = useRef<CompositeSelectElement>(null);
  const mgr = () => element.current!.getManager()!;

  // the tags known so far: created ones are added here
  const [known, setKnown] = useState(initial);
  const nextId = useRef(initial.length + 1);

  const [selected, setSelected] = useState<Item[]>([]);

  // text typed in the field
  const [text, setText] = useState("");

  // matching tags, plus "Create ..." when the typed text is not one of them
  const options = useMemo(() => {
    const ids = selected.map((item) => item.id);
    const found: Item[] = known
      .filter((tag) => tag.label.includes(text))
      .map((tag) => ({ ...tag, selected: ids.includes(tag.id) }));
    if (text && !known.some((tag) => tag.label === text)) {
      found.push({ id: CREATE, label: text });
    }
    return found;
  }, [known, selected, text]);

  // while typing the first option is highlighted: Enter picks it
  useEffect(() => {
    mgr().options.highlightAndScrollToElementOnTheList(text ? options[0]?.id : null);
  }, [text, options]);

  // "Create ..." looks different, the other options stay default
  useEffect(() => {
    mgr().options.setRenderItem((item, defaultRender, search) => {
      const element = defaultRender(item, search) as HTMLElement;
      if (item.id === CREATE) {
        element.querySelector("label")!.innerHTML = `+ create <strong>${item.label}</strong>`;
        element.style.borderTop = "1px solid #dadce0";
      }
      return element;
    });
  }, []);

  // only for the demo page: the selection is kept in the url (?s1=react,my-tag) and restored after a reload
  useUrlSelection(
    1,
    selected,
    (list) => {
      setKnown((known) => [...known, ...list.filter((tag) => !known.some((item) => item.id === tag.id))]);
      setSelected(list);
    },
    // a tag is its label in the url: one which is not known (created before the reload) is created again
    (labels) =>
      [...new Set(labels.map((label) => label.toLowerCase().replace(/[<>&"]/g, "")))]
        .filter(Boolean)
        .map((label) => known.find((tag) => tag.label === label) ?? { id: nextId.current++, label }),
    (tag) => tag.label,
  );

  return (
    <>
      <CompositeSelect
        ref={element}
        style={{ display: "block", maxWidth: 420 }}
        selected-label="Tags"
        selected-selected={selected}
        // the input of the field: typing, Enter, and Backspace when it is empty
        selected-onInputChange={({ originalEvent, key, value }) => {
          if (originalEvent.type === "keydown" && key === "Enter") {
            mgr().options.pickHighlighted(); // fires onItemPick
            return;
          }
          if (originalEvent.type === "keydown" && key === "Backspace") {
            setSelected(selected.slice(0, -1));
            return;
          }
          // labels are shown as html by the default renderers: keep what the user types plain
          setText(value.trim().toLowerCase().replace(/[<>&"]/g, ""));
        }}
        selected-onDelete={(id) => setSelected(selected.filter((item) => String(item.id) !== id))}
        selected-onClear={() => setSelected([])}
        options-options={options}
        options-max-height="220px"
        options-show-filter={false}
        options-show-footer={false}
        options-onItemPick={(item) => {
          let tag = item;
          if (item.id === CREATE) {
            // a new tag: an ordinary item from now on
            tag = { id: nextId.current++, label: item.label };
            setKnown([...known, tag]);
          }
          setSelected(togglePresenceOnTheList(selected, tag));
          mgr().selected.setValue("", false); // the typed text is used up
          setText("");
        }}
        container-position="bottom"
      />

      <pre className="out">{JSON.stringify(selected.map(({ id, label }) => ({ id, label })))}</pre>
    </>
  );
}
