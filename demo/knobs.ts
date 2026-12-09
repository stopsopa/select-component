/**
 * Knobs: radios above an example (Example.knobs in demos.ts) which change values IN ITS CODE, so
 * "Code of this demo" always shows the code which runs, with the chosen values written in it.
 *
 * Markers in the files of the examples, replaced with the chosen value (shown and run):
 *   {{name}}             html (attributes, text): the value as it is        class="menu {{side}}-top"
 *   knob("name")         JS / TSX: the value as a literal                    show({ position: knob("position") })
 *   ${knob("name")}      in a template literal: the value as it is
 *   ={knob("name")}      JSX attribute: ="value" for text, ={3000} for numbers, ={true} for booleans
 *   knob<Position>("p")  the type is for TypeScript only, removed as well
 * Lines with useKnobs (the import, const knob = useKnobs()) are removed: React runs the file itself and
 * reads the values with the hook (react/knobs.tsx), the code shown has the values written in.
 *
 * The url: ?k2=bottom-left,3000 (values of the knobs of example 2, in their order), none = defaults.
 */
export type Knob = {
  name: string;
  /** shown before the radios. Default: the name */
  label?: string;
  /** the first one is the default */
  values: (string | number | boolean)[];
};

export type KnobValues = Record<string, string | number | boolean>;

/** values from the url (decoded string): unknown / missing ones are the defaults */
export function knobValues(knobs: Knob[], raw: string): KnobValues {
  const parts = raw ? raw.split(",") : [];
  return Object.fromEntries(
    knobs.map((knob, i) => [knob.name, knob.values.find((value) => String(value) === parts[i]) ?? knob.values[0]]),
  );
}

/** values -> the url, null when all are the defaults (the key goes away) */
export function encodeKnobs(knobs: Knob[], values: KnobValues): string | null {
  if (knobs.every((knob) => values[knob.name] === knob.values[0])) return null;
  return knobs.map((knob) => String(values[knob.name])).join(",");
}

const call = String.raw`knob(?:<[^>]*>)?\("(\w+)"\)`;

/** the file with the values written in, see the top of this file */
export function applyKnobs(source: string, values: KnobValues): string {
  const value = (name: string) => (name in values ? values[name] : `{{${name}}}`);
  return source
    .split("\n")
    .filter((line) => !line.includes("useKnobs"))
    .join("\n")
    .replace(new RegExp(String.raw`\$\{${call}\}`, "g"), (_, name) => String(value(name)))
    .replace(new RegExp(`=\\{${call}\\}`, "g"), (_, name) => {
      const v = value(name);
      return typeof v === "string" ? `="${v}"` : `={${v}}`;
    })
    .replace(new RegExp(call, "g"), (_, name) => JSON.stringify(value(name)))
    .replace(/\{\{(\w+)\}\}/g, (_, name) => String(value(name)));
}

/** the radios (gcp-css), the same markup for both flavours. Ids: knob-<example>-<name>-<value> */
export const knobId = (example: number, name: string, value: string | number | boolean) =>
  `knob-${example}-${name}-${String(value).replace(/\W+/g, "_")}`;
