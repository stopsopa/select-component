// @ts-ignore
import React from "react";
import "./composite-select.js";
import type { Item, InputChangeEvent } from "../types.js";
import type { OptionsSectionManagerOptions } from "../options-section/OptionsSectionManager.js";
import type { SelectedSectionManager, SelectedSectionManagerOptions } from "../selected-section/SelectedSectionManager.js";
import type { CompositeManager } from "./CompositeManager.js";

type BaseCompositeSelectProps<T extends Item = Item> = {
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  key?: React.Key;
  ref?: React.Ref<HTMLElement>;

  // selected-* properties
  "selected-selected"?: T[] | string;
  "selected-show-input"?: boolean;
  "selected-value"?: string;
  "selected-label"?: string;
  "selected-disabled"?: boolean;
  "selected-error"?: boolean;
  "selected-loading"?: boolean;
  "selected-show-delete"?: boolean;

  // Event handlers
  "selected-onDelete"?: (id: string) => void;
  "selected-onClear"?: () => void;
  "selected-onInputChange"?: (detail: {
    originalEvent: Event;
    value: string;
    key: string;
    previousValue?: string;
  }) => void;
  "selected-onFocus"?: (detail: { originalEvent: FocusEvent }) => void;
  "selected-onChange"?: (selected: T[]) => void;
  "selected-onComponentChange"?: (options: SelectedSectionManagerOptions<T>, reason: string) => void;

  // options-* properties
  "options-options"?: T[] | string;
  "options-loading"?: boolean;
  "options-value"?: string;
  "options-label"?: string;
  "options-disabled"?: boolean;
  "options-max-height"?: string;
  "options-show-footer"?: boolean;
  "options-show-filter"?: boolean;

  "options-onItemPick"?: (item: T) => void;
  "options-onInputChange"?: (detail: { originalEvent: Event; value: string; previousValue?: string }) => void;
  "options-onCancel"?: () => void;
  "options-onOk"?: () => void;
  "options-onHighlightChange"?: (id: string | number | null) => void;
  "options-onClear"?: () => void;
  "options-onComponentChange"?: (options: OptionsSectionManagerOptions<T>, reason: string) => void;
  "container-onClose"?: () => void;

  // container-* properties
  "container-position"?: string;
  "container-offset"?: string;
  children?: React.ReactNode;
};

export type CompositeSelectProps<T extends Item = Item> = BaseCompositeSelectProps<T> & {
  [K in string as K extends `${string}-${string}`
    ? K extends keyof BaseCompositeSelectProps<T>
      ? never
      : K
    : never]?: never;
};

export const CompositeSelect = React.forwardRef(
  <T extends Item = Item>(props: BaseCompositeSelectProps<T>, ref: React.ForwardedRef<HTMLElement>) => {
    const {
      "selected-selected": selectedSelected,
      "selected-show-input": selectedShowInput,
      "selected-value": selectedValue,
      "selected-label": selectedLabel,
      "selected-disabled": selectedDisabled,
      "selected-error": selectedError,
      "selected-loading": selectedLoading,
      "selected-show-delete": selectedShowDelete,

      "selected-onDelete": selectedOnDelete,
      "selected-onClear": selectedOnClear,
      "selected-onInputChange": selectedOnChangeValue,
      "selected-onFocus": selectedOnFocus,
      "selected-onChange": selectedOnChange,
      "selected-onComponentChange": selectedOnSelectedItemsChanged,

      "options-options": optionsOptions,
      "options-loading": optionsLoading,
      "options-value": optionsValue,
      "options-label": optionsLabel,
      "options-disabled": optionsDisabled,
      "options-max-height": optionsMaxHeight,
      "options-show-footer": optionsShowFooter,
      "options-show-filter": optionsFilter,

      "options-onItemPick": optionsOnItemPick,
      "options-onInputChange": optionsOnInputChange,
      "options-onCancel": optionsOnCancel,
      "options-onOk": optionsOnOk,
      "options-onHighlightChange": optionsOnHighlightChange,
      "options-onClear": optionsOnClear,
      "options-onComponentChange": optionsOnOptionsChanged,

      "container-position": containerPosition,
      "container-offset": containerOffset,

      "container-onClose": containerOnClose,

      children,
      ...rest
    } = props;

    const internalRef = React.useRef<HTMLElement>(null);

    const setRef = React.useCallback(
      (node: HTMLElement | null) => {
        internalRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLElement | null>).current = node;
        }
      },
      [ref],
    );

    React.useLayoutEffect(() => {
      const el = internalRef.current as any;
      if (el && el.getManager && el.getManager()) {
        const mgr = el.getManager() as CompositeManager<T>;
        const unbinds: (() => void)[] = [];

        // SelectedSection events
        const selSub = mgr.selected.getSubscriber();
        if (selSub) {
          if (selectedOnDelete) {
            unbinds.push(selSub.bind("onDelete", (id) => selectedOnDelete(id)));
          }
          if (selectedOnClear) {
            unbinds.push(selSub.bind("onClear", () => selectedOnClear()));
          }
          if (selectedOnChangeValue) {
            unbinds.push(
              selSub.bind("onInputChange", (e, previousValue) =>
                selectedOnChangeValue({
                  originalEvent: e,
                  value: e.target.value,
                  key: e.key || "",
                  previousValue,
                }),
              ),
            );
          }
          if (selectedOnFocus) {
            unbinds.push(selSub.bind("onFocus", (e) => selectedOnFocus({ originalEvent: e })));
          }
          if (selectedOnChange) {
            unbinds.push(selSub.bind("onChange", (selected) => selectedOnChange(selected)));
          }
          if (selectedOnSelectedItemsChanged) {
            unbinds.push(selSub.bind("onComponentChange", (options, reason) => selectedOnSelectedItemsChanged(options, reason)));
          }
        }

        // OptionsSection events
        const optSub = mgr.options.getSubscriber();
        if (optSub) {
          if (optionsOnItemPick) {
            unbinds.push(optSub.bind("onItemPick", (item) => optionsOnItemPick(item)));
          }
          if (optionsOnInputChange) {
            unbinds.push(
              optSub.bind("onInputChange", (e, previousValue) =>
                optionsOnInputChange({
                  originalEvent: e,
                  value: e.target.value,
                  previousValue,
                }),
              ),
            );
          }
          if (optionsOnCancel) {
            unbinds.push(optSub.bind("onCancel", () => optionsOnCancel()));
          }
          if (optionsOnOk) {
            unbinds.push(optSub.bind("onOk", () => optionsOnOk()));
          }
          if (optionsOnHighlightChange) {
            unbinds.push(
              optSub.bind("onHighlightChange", (id) => optionsOnHighlightChange(id)),
            );
          }
          if (optionsOnClear) {
            unbinds.push(optSub.bind("onClear", () => optionsOnClear()));
          }
          if (optionsOnOptionsChanged) {
            unbinds.push(optSub.bind("onComponentChange", (options, reason) => optionsOnOptionsChanged(options, reason)));
          }
        }

        // Container events
        const conSub = mgr.container.getSubscriber();
        if (conSub) {
          if (containerOnClose) {
            unbinds.push(conSub.bind("onClose", () => containerOnClose()));
          }
        }

        return () => {
          unbinds.forEach((u) => u());
        };
      }
    }, [
      selectedOnDelete,
      selectedOnClear,
      selectedOnChangeValue,
      selectedOnFocus,
      selectedOnChange,
      selectedOnSelectedItemsChanged,
      optionsOnItemPick,
      optionsOnInputChange,
      optionsOnCancel,
      optionsOnOk,
      optionsOnHighlightChange,
      optionsOnClear,
      optionsOnOptionsChanged,
      containerOnClose,
    ]);

    React.useLayoutEffect(() => {
      const el = internalRef.current as any;
      if (el && el.getManager && el.getManager()) {
        if (selectedSelected !== undefined) {
          el.getManager().selected.setSelected(
            typeof selectedSelected === "string" ? JSON.parse(selectedSelected) : selectedSelected,
          );
        }

        if (optionsOptions !== undefined) {
          el.getManager().options.setOptions(
            typeof optionsOptions === "string" ? JSON.parse(optionsOptions) : optionsOptions,
          );
        }
      }
    }, [selectedSelected, optionsOptions]);

    const wcProps: Record<string, any> & { ref: React.RefCallback<HTMLElement> } = { ...rest, ref: setRef };

    /**
     * Boolean props -> attributes of the web component.
     *   true       ="true"
     *   false      ="false"   explicit: some of them are on by default (show-input, show-delete, show-footer,
     *                          show-filter), a removed attribute would mean "on" for them when the element mounts
     *   undefined  no attribute: the default of the web component
     */
    const bool = (name: string, value: boolean | undefined) => {
      if (value === undefined || value === null) {
        delete wcProps[name];
      } else {
        wcProps[name] = String(value) === "true" ? "true" : "false";
      }
    };

    // Map selected-* attributes
    bool("selected-show-input", selectedShowInput);

    if (selectedValue !== undefined) wcProps["selected-value"] = selectedValue;

    if (selectedLabel !== undefined) wcProps["selected-label"] = selectedLabel;

    bool("selected-disabled", selectedDisabled);

    bool("selected-error", selectedError);

    bool("selected-loading", selectedLoading);

    bool("selected-show-delete", selectedShowDelete);

    // Map options-* attributes
    bool("options-loading", optionsLoading);

    if (optionsValue !== undefined) wcProps["options-value"] = optionsValue;

    if (optionsLabel !== undefined) wcProps["options-label"] = optionsLabel;

    bool("options-disabled", optionsDisabled);

    if (optionsMaxHeight !== undefined) wcProps["options-max-height"] = optionsMaxHeight;

    bool("options-show-footer", optionsShowFooter);

    bool("options-show-filter", optionsFilter);

    // Map container-* attributes
    if (containerPosition !== undefined) wcProps["container-position"] = containerPosition;

    if (containerOffset !== undefined) wcProps["container-offset"] = containerOffset;

    return React.createElement("composite-select", wcProps, children);
  },
) as <T extends Item = Item>(props: CompositeSelectProps<T> & React.RefAttributes<HTMLElement>) => React.ReactElement;

export default CompositeSelect;
