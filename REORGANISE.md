# popover.css

`popover.css` places the dropdown next to the field and flips it when there is no room. It is **not a part of
this library**: it is reused from the popover project, which is its home.

- repository: https://github.com/stopsopa/popover
- demo of what it does: https://stopsopa.github.io/popover/demo/vanilla/positions.html?t=2

Always take it from there, never from a copy found somewhere else:

```sh
npx skills add stopsopa/popover --skill popover-vanilla-toggletip -a claude-code universal -y
# -> .agents/skills/popover-vanilla-toggletip/popover.css
```

What changed here:

- `popover.css` in the root of this repository is removed (it was an outdated copy)
- the demos and examples load `.agents/skills/popover-vanilla-toggletip/popover.css`, installed by the command above
- `xx build` runs that command fresh before building
- the file is not in the npm package (`.npmignore`): "Use it in your project" snippets, the homepage and
  `skills/composite-select/SKILL.md` send the reader to the popover project for it
