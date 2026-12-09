/**
 * Web components used by the frame of the demo pages (not by the examples): types for JSX.
 * <ace-editor>: https://github.com/stopsopa/ace-editor-webcomponent, loaded in the html of every page.
 */
import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "ace-editor": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        lang?: string;
        value?: string;
        readonly?: boolean;
      };
    }
  }
}
