import { ContainerManager } from "../container/ContainerManager.js";
import type { ContainerManagerOptions } from "../container/ContainerManager.js";

import { OptionsSectionManager } from "../options-section/OptionsSectionManager.js";
import type { OptionsSectionManagerOptions } from "../options-section/OptionsSectionManager.js";

import { SelectedSectionManager } from "../selected-section/SelectedSectionManager.js";
import type { SelectedSectionManagerOptions } from "../selected-section/SelectedSectionManager.js";

import { clickOutside } from "../unbind/clickOutside.js";

import type { Item } from "../types.js";

export type CompositeManagerOptions<T extends Item> = {
  select?: SelectedSectionManagerOptions<T>;
  options?: OptionsSectionManagerOptions<T>;
  container?: ContainerManagerOptions;
};

export class CompositeManager<T extends Item> {
  public container: ContainerManager;
  public selected: SelectedSectionManager<T>;
  public options: OptionsSectionManager<T>;
  private _unbindClickOutside: () => void;
  private _parent: HTMLDivElement;

  constructor(parent: HTMLDivElement, options: CompositeManagerOptions<T> = {}) {
    this._parent = parent;

    this.container = new ContainerManager(this._parent, options.container);

    {
      const target = this.container.getTarget();

      const div = document.createElement("div");

      target.appendChild(div);

      this.selected = new SelectedSectionManager(div, options.select);

      this.selected.getSubscriber().bind("onFocus", (e: FocusEvent) => {
        this.container.show();
        this.options.setFocus();
      });

      // With the filter of the dropdown hidden the focus stays in the input of the field,
      // so the keys pressed there (arrows, PageUp / PageDown, Home / End) have to move the highlight on the list too.
      div.addEventListener("keydown", (e: KeyboardEvent) => {
        if (e.target !== this.selected.propInputElement) return;
        if (!this.options.isNavigationKey(e)) return;
        if (!this.container.getPopover().matches(":popover-open")) {
          this.container.show();
        }
        this.options.handleNavigationKey(e);
      });
    }

    {
      const popover = this.container.getPopover();

      const div = document.createElement("div");

      popover.appendChild(div);

      this.options = new OptionsSectionManager(div, options.options);
    }

    this._unbindClickOutside = clickOutside([this.container.getParent()], () => {
      this.container.hide();
    });

    // Capturing phase: the filter of the dropdown handles Escape itself (removes the highlight) and stops it
    this._parent.addEventListener("keydown", this._onEscape, true);
  }

  /** Escape pressed anywhere in the component closes the open dropdown. The focus goes (stays) in the field */
  private _onEscape = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (!this.container.getPopover().matches(":popover-open")) return;
    // handled: an Escape which closed the dropdown should not close also e.g. a dialog the component is in
    e.preventDefault();
    e.stopPropagation();
    this.options.highlightAndScrollToElementOnTheList(null);
    const input = this.selected.propInputElement;
    if (input && document.activeElement !== input && this.container.getPopover().contains(document.activeElement)) {
      // false: without onFocus, which would open the dropdown again
      this.selected.setFocus(false);
    }
    this.container.hide();
  };

  public destroy(): void {
    this._unbindClickOutside();
    this._parent.removeEventListener("keydown", this._onEscape, true);
    this.options.destroy();
    if (typeof (this.selected as any).destroy === "function") {
      (this.selected as any).destroy();
    }
    this.container.destroy();
    this._parent.innerHTML = "";
  }
}
