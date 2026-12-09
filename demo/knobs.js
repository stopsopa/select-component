// GENERATED from knobs.ts by demo/transpile.ts - do not edit, edit the .ts file
/** values from the url (decoded string): unknown / missing ones are the defaults */
export function knobValues(knobs, raw) {
    const parts = raw ? raw.split(",") : [];
    return Object.fromEntries(knobs.map((knob, i) => [knob.name, knob.values.find((value) => String(value) === parts[i]) ?? knob.values[0]]));
}
/** values -> the url, null when all are the defaults (the key goes away) */
export function encodeKnobs(knobs, values) {
    if (knobs.every((knob) => values[knob.name] === knob.values[0]))
        return null;
    return knobs.map((knob) => String(values[knob.name])).join(",");
}
const call = String.raw `knob(?:<[^>]*>)?\("(\w+)"\)`;
/** the file with the values written in, see the top of this file */
export function applyKnobs(source, values) {
    const value = (name) => (name in values ? values[name] : `{{${name}}}`);
    return source
        .split("\n")
        .filter((line) => !line.includes("useKnobs"))
        .join("\n")
        .replace(new RegExp(String.raw `\$\{${call}\}`, "g"), (_, name) => String(value(name)))
        .replace(new RegExp(`=\\{${call}\\}`, "g"), (_, name) => {
        const v = value(name);
        return typeof v === "string" ? `="${v}"` : `={${v}}`;
    })
        .replace(new RegExp(call, "g"), (_, name) => JSON.stringify(value(name)))
        .replace(/\{\{(\w+)\}\}/g, (_, name) => String(value(name)));
}
/** the radios (gcp-css), the same markup for both flavours. Ids: knob-<example>-<name>-<value> */
export const knobId = (example, name, value) => `knob-${example}-${name}-${String(value).replace(/\W+/g, "_")}`;
