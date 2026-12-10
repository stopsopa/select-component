import { test, expect, type Page, type Locator } from "@playwright/test";

import { demos, reactPage, vanillaPage } from "./demos.ts";

/**
 * The demo pages linked from the homepage (index.html): every example, in both flavours.
 * The two flavours render the same component, so the same steps and the same selectors are used for both:
 * each test below runs twice.
 *
 * Commands to run:
 * /bin/bash playwright.sh           -- demo/demo.e2e.ts
 * /bin/bash playwright.sh -t docker -- demo/demo.e2e.ts
 * /bin/bash playwright.sh -- --debug -g "react: basic" -- demo/demo.e2e.ts
 */
test.use({ actionTimeout: 3000 });

const flavours = {
  vanilla: vanillaPage,
  react: reactPage,
};

type Flavour = keyof typeof flavours;

/** opens the tab of an example (by its name in demo/demos.ts) and returns the area the example is rendered in */
async function open(page: Page, flavour: Flavour, slug: string, example: string, query = ""): Promise<Locator> {
  const demo = demos.find((demo) => demo.slug === slug)!;
  const tab = demo.examples.findIndex((e) => e.name === example) + 1;
  expect(tab, `example ${slug}/${example} exists in demos.ts`).toBeGreaterThan(0);
  await page.goto(`/${flavours[flavour](slug)}?t=${tab}${query}`);
  const live = page.locator(`#example-${example} [data-testid="live"]`);
  // the field of the component is rendered (the native JS flavour fetches its examples)
  await expect(live.locator(".selected-section")).toBeVisible();
  return live;
}

const field = (live: Locator) => live.locator(".selected-section input");
const pills = (live: Locator) => live.locator(".selected-section .element");
const dropdown = (live: Locator) => live.locator("[popover]");
const options = (live: Locator) => live.locator("[popover] .options .element");
const filter = (live: Locator) => live.locator("[popover] .filter input");
const isOpen = (live: Locator) => dropdown(live).evaluate((el) => el.matches(":popover-open"));

for (const flavour of Object.keys(flavours) as Flavour[]) {
  test(`${flavour}: basic / single select`, async ({ page }) => {
    const live = await open(page, flavour, "basic", "single");

    await field(live).click();
    await expect(options(live)).toHaveCount(5);
    await options(live).nth(1).click();

    await expect(pills(live)).toHaveText(["Banana"]);
    expect(await isOpen(live)).toBe(false);

    // another pick replaces the selection
    await field(live).click();
    await options(live).nth(3).click();
    await expect(pills(live)).toHaveText(["Grape"]);

    await pills(live).locator("[data-remove]").click();
    await expect(pills(live)).toHaveCount(0);
  });

  test(`${flavour}: basic / multi-select`, async ({ page }) => {
    const live = await open(page, flavour, "basic", "multi");

    await field(live).click();
    await options(live).nth(1).click();
    await options(live).nth(3).click();

    await expect(pills(live)).toHaveText(["Banana", "Grape"]);
    expect(await isOpen(live)).toBe(true);
    await expect(live.locator("[popover] .options .element.selected")).toHaveText(["Banana", "Grape"]);

    // picking a selected one removes it
    await options(live).nth(1).click();
    await expect(pills(live)).toHaveText(["Grape"]);

    await live.locator(".selected-section .clear-btn").click();
    await expect(pills(live)).toHaveCount(0);
    await expect(live.locator("[popover] .options .element.selected")).toHaveCount(0);
  });

  test(`${flavour}: basic / initial value`, async ({ page }) => {
    const live = await open(page, flavour, "basic", "value");

    await expect(pills(live)).toHaveText(["Banana", "Grape"]);
    await expect(live.locator(".out")).toHaveText('[{"id":2,"label":"Banana"},{"id":4,"label":"Grape"}]');

    await pills(live).first().locator("[data-remove]").click();
    await expect(live.locator(".out")).toHaveText('[{"id":4,"label":"Grape"}]');
  });

  test(`${flavour}: confirm / cancel throws the draft away, ok commits it`, async ({ page }) => {
    const live = await open(page, flavour, "confirm", "footer");

    await field(live).click();
    await options(live).nth(0).click();
    await options(live).nth(2).click();
    await expect(live.locator("[popover] .options .element.selected")).toHaveCount(2);
    await expect(pills(live)).toHaveCount(0);

    await live.locator('[popover] [data-role="cancel"]').click();
    expect(await isOpen(live)).toBe(false);
    await expect(pills(live)).toHaveCount(0);

    // the cancelled draft is gone. The focus is still in the field: leave it and come back
    await page.locator("h1").click();
    await field(live).click();
    await expect(live.locator("[popover] .options .element.selected")).toHaveCount(0);

    await options(live).nth(0).click();
    await options(live).nth(2).click();
    await live.locator('[popover] [data-role="ok"]').click();
    expect(await isOpen(live)).toBe(false);
    await expect(pills(live)).toHaveText(["Apple", "Cherry"]);
  });

  test(`${flavour}: search / filter in the dropdown`, async ({ page }) => {
    const live = await open(page, flavour, "search", "filter");

    await field(live).click();
    await expect(options(live)).toHaveCount(20);

    await filter(live).pressSequentially("land");
    await expect(options(live)).toHaveText(["Finland", "Iceland", "Ireland", "Netherlands", "Poland"]);
    await expect(live.locator("[popover] .options .element.highlighted")).toHaveText("Finland");

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(pills(live)).toHaveText(["Iceland"]);

    // Escape closes the dropdown, the focus goes back to the field: an arrow opens it again
    expect(await isOpen(live)).toBe(true);
    await page.keyboard.press("Escape");
    expect(await isOpen(live)).toBe(false);
    await expect(field(live)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    expect(await isOpen(live)).toBe(true);
  });

  test(`${flavour}: search / typing in the field`, async ({ page }) => {
    const live = await open(page, flavour, "search", "inline");

    await field(live).click();
    await field(live).pressSequentially("pol");
    await expect(options(live)).toHaveText(["Poland"]);

    await page.keyboard.press("Enter");
    await expect(pills(live)).toHaveText(["Poland"]);
    await expect(field(live)).toHaveValue("");
    await expect(options(live)).toHaveCount(20);

    await page.keyboard.press("Backspace");
    await expect(pills(live)).toHaveCount(0);

    // arrows in the field move the highlight on the list
    const highlighted = live.locator("[popover] .options .element.highlighted");
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Argentina");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowUp");
    await expect(highlighted).toHaveText("Australia");
    await page.keyboard.press("Enter");
    await expect(pills(live)).toHaveText(["Australia"]);

    // End / Home (the input is empty), PageUp / PageDown: a jump longer than one option, not past the ends
    await page.keyboard.press("End");
    await expect(highlighted).toHaveText("Sweden");
    await expect(highlighted).toBeInViewport();
    await page.keyboard.press("PageUp");
    const afterPageUp = await highlighted.textContent();
    expect(["Sweden", "Spain"]).not.toContain(afterPageUp);
    await expect(highlighted).toBeInViewport();
    await page.keyboard.press("Home");
    await expect(highlighted).toHaveText("Argentina");
    await page.keyboard.press("PageDown");
    expect(["Argentina", "Australia"]).not.toContain(await highlighted.textContent());
    for (let i = 0; i < 6; i += 1) await page.keyboard.press("PageDown");
    await expect(highlighted).toHaveText("Sweden");

    // Escape closes the dropdown, the focus stays in the field: an arrow opens it again
    await page.keyboard.press("Escape");
    expect(await isOpen(live)).toBe(false);
    await expect(field(live)).toBeFocused();
    await page.keyboard.press("ArrowUp");
    expect(await isOpen(live)).toBe(true);
    await expect(highlighted).toHaveText("Sweden");

    // with a text in the input Home / End belong to the caret
    await field(live).pressSequentially("an");
    await expect(highlighted).toHaveText("Canada");
    await page.keyboard.press("End");
    await expect(highlighted).toHaveText("Canada");
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Finland");
  });

  test(`${flavour}: search / remote`, async ({ page }) => {
    const live = await open(page, flavour, "search", "remote");

    // the first page of results arrives after the delay of the "server"
    await expect(options(live)).toHaveCount(8, { timeout: 5000 });

    await field(live).click();
    await filter(live).pressSequentially("new");
    await expect(live.locator(".selected-section .loader")).toBeVisible();
    await expect(options(live)).toHaveText(["Newton"], { timeout: 5000 });
    await expect(live.locator(".selected-section .loader")).toHaveCount(0);

    await options(live).first().click();
    await expect(pills(live)).toHaveText(["Newton"]);
  });

  test(`${flavour}: states / knobs change the field, its code and the url`, async ({ page }) => {
    const live = await open(page, flavour, "states", "field");
    const section = live.locator(".selected-section");

    await expect(section).not.toHaveClass(/error/);
    await expect(pills(live)).toHaveCount(2);

    await page.locator("#knob-1-error-true").check();
    await expect(section).toHaveClass(/error/);
    await expect(page).toHaveURL(/k1=false,false,true,true,Fruit/);

    await page.locator("#knob-1-disabled-true").check();
    await expect(section).toHaveClass(/disabled/);

    await page.locator("#knob-1-delete-false").check();
    await expect(section).toHaveClass(/hide-delete/);

    // what you read is what runs
    const code = page.locator("#example-field .code ace-editor").first();
    await expect
      .poll(() => code.evaluate((el: HTMLElement & { value: string }) => el.value))
      .toMatch(flavour === "react" ? /selected-error=\{true\}/ : /selected-error="true"/);
  });

  test(`${flavour}: "reset" keeps only the open tab, the code is right of the example`, async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 700 });
    const live = await open(page, flavour, "states", "field", "&c=1");

    await page.locator("#knob-1-error-true").check();
    await expect(page).toHaveURL(/k1=/);

    // two columns also in a narrow window: the explanation and the example left, the editor right
    const left = (await page.locator("#example-field .side").boundingBox())!;
    const right = (await page.locator("#example-field .code-tabs").boundingBox())!;
    expect(right.x).toBeGreaterThanOrEqual(left.x + left.width);
    expect(Math.abs(right.y - left.y)).toBeLessThan(2);
    await expect(page.locator("#example-field .side alert-box")).toBeVisible();

    await page.getByTestId("reset").click();
    await expect(page).toHaveURL(/\.html\?t=1$/);
    await expect(live.locator(".selected-section")).not.toHaveClass(/error/);
  });

  test(`${flavour}: the selection is kept in the url and restored after a reload`, async ({ page }) => {
    const live = await open(page, flavour, "basic", "multi");

    await field(live).click();
    await options(live).nth(1).click();
    await options(live).nth(3).click();
    await expect(pills(live)).toHaveText(["Banana", "Grape"]);
    await expect(page).toHaveURL(/[?&]s2=2,4/);

    await page.reload();
    await expect(pills(live)).toHaveText(["Banana", "Grape"]);
    // the marks in the list follow
    await field(live).click();
    await expect(live.locator("[popover] .options .element.selected")).toHaveText(["Banana", "Grape"]);

    // the code for a project has nothing of it
    const use = page.locator("#example-multi .code ace-editor").nth(1);
    expect(await use.evaluate((el: HTMLElement & { value: string }) => el.value)).not.toMatch(
      /urlSelection|demo page/i,
    );

    // "reset": the selection is gone, the tab stays
    await page.getByTestId("reset").click();
    await expect(page).toHaveURL(/\.html\?t=2$/);
    await expect(live.locator(".selected-section")).toBeVisible();
    await expect(pills(live)).toHaveCount(0);
  });

  test(`${flavour}: an example which starts with a selection: emptied, it stays empty after a reload`, async ({
    page,
  }) => {
    const live = await open(page, flavour, "basic", "value");
    await expect(pills(live)).toHaveText(["Banana", "Grape"]);
    await expect(page).not.toHaveURL(/s3=/);

    await pills(live).first().locator("[data-remove]").click();
    await expect(page).toHaveURL(/[?&]s3=4/);
    await pills(live).first().locator("[data-remove]").click();
    await expect(page).toHaveURL(/[?&]s3=(&|$)/);

    await page.reload();
    await expect(live.locator(".selected-section")).toBeVisible();
    await expect(pills(live)).toHaveCount(0);
  });

  for (const [slug, example, query, labels] of [
    ["basic", "single", "s1=3", ["Cherry"]],
    ["confirm", "footer", "s1=1,5", ["Apple", "Mango"]],
    ["search", "filter", "s1=9,17", ["France", "Poland"]],
    ["search", "inline", "s2=9,17", ["France", "Poland"]],
    ["search", "remote", "s3=27,9", ["Newton", "Einstein"]],
    ["states", "field", "s1=1", ["Apple"]],
    ["states", "dropdown", "s2=8,1", ["Plum", "Apple"]],
    ["render", "items", "s1=7", ["Poland"]],
    ["render", "empty", "s2=5", ["Mango"]],
    ["manager", "control", "s1=1,2", ["Apple", "Banana"]],
    ["manager", "events", "s2=1,2", ["Apple", "Banana"]],
    ["manager", "class", "s3=5,nothing,1", ["Mango", "Apple"]],
    ["tags", "create", "s1=react,my-tag", ["react", "my-tag"]],
  ] as const) {
    test(`${flavour}: ${slug} / ${example} selection from the url`, async ({ page }) => {
      const live = await open(page, flavour, slug, example, `&${query}`);
      await expect(pills(live)).toContainText(labels);
      await expect(pills(live)).toHaveCount(labels.length);
    });
  }

  test(`${flavour}: states / dropdown restored from the url`, async ({ page }) => {
    // position=bottom, offset=8px, max-height=140px, show-filter=false, show-footer=false
    const live = await open(page, flavour, "states", "dropdown", "&k2=bottom,8px,140px,false,false");

    await field(live).click();
    await expect(dropdown(live)).toHaveClass(/\bbottom\b/);
    await expect(live.locator("[popover] .filter")).toBeHidden();
    await expect(live.locator("[popover] .footer")).toBeHidden();
    expect(await dropdown(live).evaluate((el: HTMLElement) => el.style.getPropertyValue("--popover-offset"))).toBe(
      "8px",
    );
  });

  test(`${flavour}: render / options and selected items`, async ({ page }) => {
    const live = await open(page, flavour, "render", "items");

    await expect(pills(live)).toHaveText(["🇮🇸 Iceland"]);
    await field(live).click();
    await expect(options(live).first()).toContainText("capital: Brasília");
    await options(live).first().click();
    await expect(pills(live)).toHaveText(["🇮🇸 Iceland", "🇧🇷 Brazil"]);
  });

  test(`${flavour}: render / empty list`, async ({ page }) => {
    const live = await open(page, flavour, "render", "empty");

    await field(live).click();
    await filter(live).pressSequentially("xyz");
    await expect(live.locator("[popover] .options")).toHaveText("No fruit matches xyz 🍂");
  });

  test(`${flavour}: manager / control from outside`, async ({ page }) => {
    const live = await open(page, flavour, "manager", "control");
    const button = (name: string) => live.getByRole("button", { name, exact: true });

    await button("open").click();
    expect(await isOpen(live)).toBe(true);
    await button("close").click();
    expect(await isOpen(live)).toBe(false);

    await button("select all").click();
    await expect(pills(live)).toHaveCount(5);
    await button("select none").click();
    await expect(pills(live)).toHaveCount(0);

    await button("error on / off").click();
    await expect(live.locator(".selected-section")).toHaveClass(/error/);
    await button("disable / enable").click();
    await expect(field(live)).toBeDisabled();
  });

  test(`${flavour}: manager / every event`, async ({ page }) => {
    const live = await open(page, flavour, "manager", "events");
    const out = live.locator(".out");

    await field(live).click();
    await expect(out).toContainText("selected.onFocus(focusin)");

    await options(live).nth(1).click();
    await expect(out).toContainText("options.onItemPick(Banana)");
    // a pick only marks the option: the field changes on OK
    await expect(pills(live)).toHaveCount(0);

    await live.locator('[popover] [data-role="ok"]').click();
    await expect(out).toContainText("options.onOk()");
    await expect(out).toContainText("selected.onChange([Banana])");
    await expect(out).toContainText("container.onClose()");
    await expect(pills(live)).toHaveText(["Banana"]);

    // Cancel keeps the previous selection. The focus is still in the field: leave it and come back
    await page.locator("h1").click();
    await field(live).click();
    await options(live).nth(0).click();
    await options(live).nth(1).click();
    await live.locator('[popover] [data-role="cancel"]').click();
    await expect(out).toContainText("options.onCancel()");
    expect(await isOpen(live)).toBe(false);
    await expect(pills(live)).toHaveText(["Banana"]);

    // the cancelled draft is gone
    await page.locator("h1").click();
    await field(live).click();
    await expect(live.locator("[popover] .options .element.selected")).toHaveText(["Banana"]);
  });

  test(`${flavour}: manager / the class without the web component`, async ({ page }) => {
    const live = await open(page, flavour, "manager", "class");

    await expect(live.locator("composite-select")).toHaveCount(0);
    await expect(pills(live)).toHaveText(["Banana"]);

    await field(live).click();
    await options(live).nth(0).click();
    await expect(pills(live)).toHaveText(["Banana", "Apple"]);
  });

  test(`${flavour}: tags / pick or create`, async ({ page }) => {
    const live = await open(page, flavour, "tags", "create");

    await field(live).click();
    await field(live).pressSequentially("re");
    await expect(options(live)).toHaveText(["preact", "react", "+ create re"]);

    // an existing one
    await options(live).nth(1).click();
    await expect(pills(live)).toHaveText(["react"]);

    // a new one, with Enter
    await field(live).pressSequentially("htmx");
    await expect(options(live)).toHaveText(["+ create htmx"]);
    await page.keyboard.press("Enter");
    await expect(pills(live)).toHaveText(["react", "htmx"]);
    await expect(live.locator(".out")).toHaveText('[{"id":3,"label":"react"},{"id":7,"label":"htmx"}]');

    // it is a known tag from now on
    await field(live).pressSequentially("ht");
    await expect(options(live)).toHaveText(["htmx", "+ create ht"]);

    // arrows in the field reach "+ create ...", Enter creates it
    const highlighted = live.locator("[popover] .options .element.highlighted");
    await expect(highlighted).toHaveText("htmx");
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("+ create ht");
    await page.keyboard.press("Enter");
    await expect(pills(live)).toHaveText(["react", "htmx", "ht"]);
  });

  test(`${flavour}: the link to the other flavour carries the state`, async ({ page }) => {
    await open(page, flavour, "states", "dropdown");

    await page.locator("#knob-2-position-top").check();
    await page.locator("#example-dropdown .code-tabs > [data-buttons] > :nth-child(2)").click();
    await expect(page).toHaveURL(/t=2&c=1&k2=top,0px,220px,true,true/);

    await page.getByTestId("other-flavour").click();

    const other = flavour === "react" ? "vanilla" : "react";
    await expect(page).toHaveURL(new RegExp(`${flavours[other]("states").replace(/\./g, "\\.")}\\?t=2&c=1&k2=top`));
    await expect(page.locator("#knob-2-position-top")).toBeChecked();
    await expect(page.locator(".nav .flavour")).toHaveText(other === "react" ? "React" : "native JS");
  });
}

test("homepage lists every demo in both flavours", async ({ page }) => {
  await page.goto("/");

  for (const demo of demos) {
    await expect(page.getByTestId(`react-${demo.slug}`)).toHaveAttribute("href", reactPage(demo.slug));
    await expect(page.getByTestId(`vanilla-${demo.slug}`)).toHaveAttribute("href", vanillaPage(demo.slug));
  }

  await page.getByTestId(`vanilla-${demos[0].slug}`).click();
  await expect(page.locator(".nav h1")).toHaveText(`1. ${demos[0].title}`);
});

test("homepage: the skill tab, install globally adds -g to every command", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("tab-skill").click();
  await expect(page).toHaveURL(/\?t=2$/);

  // one block per skill: the icon of its flavour, its name, its own install command
  const vanilla = page.getByTestId("skill-composite-select-vanilla");
  const react = page.getByTestId("skill-composite-select-react");
  await expect(vanilla.locator(".skill-name input")).toHaveValue("composite-select-vanilla");
  await expect(react.locator(".skill-name input")).toHaveValue("composite-select-react");
  await expect(vanilla.locator(".tech-icon svg")).toBeVisible();
  await expect(react.locator(".tech-icon svg")).toBeVisible();

  const commands = page.locator(".skill-list input[data-skill-cmd]");
  const install = (name: string) =>
    `npx skills add stopsopa/select-component --skill ${name} -a claude-code universal -y`;
  await expect(commands.nth(0)).toHaveValue(install("composite-select-vanilla"));
  await expect(commands.nth(1)).toHaveValue(install("composite-select-react"));
  // and a last row: both skills in one go
  const all = "npx skills add stopsopa/select-component -a claude-code universal --all -y";
  await expect(page.getByTestId("skill-all").locator("input[data-skill-cmd]")).toHaveValue(all);

  await page.getByTestId("skill-global").check();
  await expect(page).toHaveURL(/t=2&g=1/);
  await expect(commands.nth(0)).toHaveValue(`${install("composite-select-vanilla")} -g`);
  await expect(commands.nth(1)).toHaveValue(`${install("composite-select-react")} -g`);
  await expect(commands.nth(1).locator("+ button")).toHaveAttribute(
    "data-copy",
    `${install("composite-select-react")} -g`,
  );
  await expect(page.getByTestId("skill-all").locator("input[data-skill-cmd]")).toHaveValue(`${all} -g`);
  const editor = page.locator("#skill-install");
  await expect
    .poll(() => editor.evaluate((el: HTMLElement & { value: string }) => el.value))
    .toContain("npx skills add stopsopa/select-component -g\n");

  // a copy button copies its command and shows "copied" above itself. The page is opened on a plain http
  // address, where navigator.clipboard may not exist (demo/copy.ts has the old way for that)
  await page.evaluate(() => {
    document.addEventListener("copy", () => {
      (window as unknown as { copied: string }).copied = (document.activeElement as HTMLTextAreaElement).value;
    });
    if (navigator.clipboard) {
      navigator.clipboard.writeText = async (text: string) => {
        (window as unknown as { copied: string }).copied = text;
      };
    }
  });
  await commands.nth(0).locator("+ button").click();
  await expect(page.locator("#skill-copied")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(
    `${install("composite-select-vanilla")} -g`,
  );

  // restored from the url, and removed again
  await page.reload();
  await expect(page.getByTestId("skill-global")).toBeChecked();
  await expect(commands.nth(0)).toHaveValue(`${install("composite-select-vanilla")} -g`);
  await page.getByTestId("skill-global").uncheck();
  await expect(commands.nth(0)).toHaveValue(install("composite-select-vanilla"));
});
