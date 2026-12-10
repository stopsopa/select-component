// GENERATED from urlBar.ts by demo/transpile.ts - do not edit, edit the .ts file
import { onLocationChange } from "../queryparams/core/locationStore.js";
import { copyText } from "../copy.js";
/**
 * Current url of the page (what the library wrote to the address bar) at the very top of a demo,
 * in one line, with a button to copy it. Renders itself into the given element.
 */
export default function urlBar(parent) {
    parent.className = "url-bar gcp-css";
    parent.innerHTML = `<pre data-testid="url"></pre><button type="button" class="secondary" data-testid="copy">copy</button>`;
    const pre = parent.querySelector("pre");
    const button = parent.querySelector("button");
    function render() {
        pre.textContent = window.location.href;
    }
    // every url change made through the library (stores, navigate()) and browser back / forward
    onLocationChange(render);
    render();
    button.addEventListener("click", async () => {
        await copyText(window.location.href);
        button.textContent = "copied";
        setTimeout(() => (button.textContent = "copy"), 1000);
    });
}
