
# launch for development

```bash
# terminal 1
xx dev

# terminal 2
xx transpile

# ocassionally run
xx typecheck

# terminal 3
cd vite-project
/bin/bash dev.sh
  # when any changes done beyond vite-project/ 
  # then stop and run again /bin/bash dev.sh


```

urls

```
http://0.0.0.0:5678/vite-project/dist/

```

# to run tests

```
/bin/bash pw.sh
# that will run server, run build, run playwright tests and stop server

# go see
xx playwright
# for more sophisticated ways to run tests

```

# demo pages

The homepage (`index.html`) lists the demos, each in two flavours with the same behaviour. One registry drives
everything: `demo/demos.ts` (order, titles, texts, examples).

```
demo/demos.ts                                        registry: add a demo / an example here
demo/vanilla/<slug>.html                             native JS page, rendered by demo/vanilla/page.ts
demo/vanilla/examples/<slug>/<name>.htm              one example: plain html + <script type="module">
vite-project/demo/react/<slug>.html                  React page, rendered by vite-project/demo/react/Page.tsx
vite-project/demo/react/examples/<slug>/<name>.tsx   the same example as a React component
demo/urlState.ts                                     what the pages keep in the url (tab, knobs, edited code)
demo/use.ts                                          "Use it in your project": generated from the code of the example
demo/demo.e2e.ts                                     Playwright: every example, both flavours
```

- native JS pages are not built: `demo/*.ts` is transpiled to `demo/*.js` next to it (`xx demo` to watch,
  `build.sh` does it once). The examples load the library straight from `composition/`.
- React pages are built by Vite together with the old app: `cd vite-project && npm run build`, then open
  `http://0.0.0.0:5678/` (the links between the flavours point to `vite-project/dist/`).
- an example in the native JS flavour is live (edited code is run again), so its script may touch only its own
  elements (unique ids on the page) and must not leave listeners on `document` / `window`.

```
/bin/bash playwright.sh -- demo/demo.e2e.ts
```
