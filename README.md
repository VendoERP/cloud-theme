# cloud-theme

Complete stylesheet of Vendo.Cloud (Vendo Lite and Vendo B2B) in one file: Bootstrap with the TagBites layout, the original `vendo-theme` rules and the theme on top of them. The build turns `themes/default.json` into `dist/css`, which jsDelivr serves from the git tag.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/VendoERP/cloud-theme@0.1/dist/css/cloud-theme.min.css">
```

The file replaces both `TagBites.UI.Blazor.Bootstrap@0.1/css/style.css` and `vendo-theme@0.1/css/style.css`, so a page loads only this one.

## Runtime switches

The file has three switches on the `<html>` element. Every other setting is fixed by the theme at build time.

| Attribute | Values | Effect |
|---|---|---|
| `data-bs-theme` | `light`, `dark` | Color mode, the same attribute Bootstrap uses. |
| `data-vendo-mesh` | `off` | Turns off the form background of the theme, e.g. the lavender mesh. Lists keep their shape, which comes from setting `list-style`. |
| `data-vendo-animations` | `off` | Turns off every animation and transition, e.g. for work over a remote desktop. The fades at the scroll edges stay. |

```html
<html data-bs-theme="dark" data-vendo-mesh="off">
```

## Themes

A theme is a file in `themes/` with a value for every setting. `default.json` is the source of `dist`. It is a flat theme: each window is one surface, lines separate its parts, and every tab strip has the same underline. `old.json` is the previous default theme, with a card for each panel and pills for the tabs.

```json
{
  "name": "Domyślny",
  "settings": {
    "palette": "cosmo",
    "form-background": "none",
    "list-style": "bar",
    "row-height": "36"
  }
}
```

`src/settings/settings.json` lists the settings with their options, grouped as in the configurator. `src/settings/generator.mjs` turns the values of a theme into CSS variables.

## Build

Node.js 22 or newer is required.

```
npm install
npm run build
```

`npm run build` writes `dist/css/cloud-theme.css` and `dist/css/cloud-theme.min.css`. The minified file only drops comments and whitespace, so both files give the same computed styles.

Run `npm run build` before every commit. Only this command writes `dist`. The configurator saves only the files in `themes`, so a change of `default.json` or of `src` reaches `dist` with the next build. `dist` is part of the repository, because jsDelivr serves it from the git tag. CI and `npm test` fail when `dist` differs from the sources.

## Configurator

```
npm start
```

The configurator server starts on `http://127.0.0.1:8766/` and opens the configurator page in the browser. The page shows every setting of the selected theme, hides the settings that have no effect with the current values, and marks the values that differ from `default.json`. `Zapisz` writes the theme file in `themes/`.

`Otwórz Vendo` opens Vendo in a new tab and sends it the address of the preview stylesheet. Vendo replaces its theme stylesheet with the preview and stores the address in `localStorage`. Every change in the configurator or in `src` rebuilds the preview, and Vendo reloads only the stylesheet. After a page reload Vendo uses the stored address while the server answers, and removes it when the server is down. Vendo accepts the address only from `localhost` or `127.0.0.1`.

The application address is `https://app.vendo.cloud/` by default. Another address goes in the `app` parameter, e.g. `http://127.0.0.1:8766/?app=http://localhost:5173/`. Chrome may ask app.vendo.cloud for access to the local network the first time. Allow it, otherwise the preview stays off.

## Add-ons

`addons/` holds the shared styles of Vendo add-ons, a separate library with its own versions and its own `addons/CHANGELOG.md`. An add-on picks a version and keeps it, so a release of the main stylesheet never changes an add-on. The two stylesheets share no code, but they have to fit together: an add-on page runs in a frame inside Vendo Lite.

| Path | Content |
|---|---|
| `addons/lib` | The library as it is published: `theme.css`, `min.css` built from it, and the controls. |
| `addons/lib/controls` | Optional JavaScript modules. An add-on imports only the controls it uses, and the styles work without any of them. |
| `addons/sample` | A page with every class and every control. |

| Control | Content |
|---|---|
| `period-picker.js` | Choice of a period with arrows, ready periods and dates. |
| `list.js` | A list of records with sorting, selection, ticked rows, pages, totals, loading, printout and export to Excel. It loads `print.js` and `excel.js` only with their first use. |
| `list-clicks.js`, `pager.js`, `print.js`, `excel.js`, `dialog.js` | Parts of the list for a page with its own table. |

The loading circle needs no script: `<span class="spinner"></span>`, or the class `loading` on the element of a list.

```
npm run sample
```

The command serves the sample page at `http://127.0.0.1:8767/sample/`. `npm run build` writes `min.css`.

The store at `https://cdn.vendo.cloud` publishes a version at `/lib/theme/{version}/`. A published version never changes. This repository has no tag and no number of it. To release a version:

1. Write the number and the date over the changes in `addons/CHANGELOG.md`.
2. Run `npm run build` and `npm test`, then commit.
3. Run `npm run theme -- 0.2.1` in the repository of the store. The script copies `addons/lib` from the last commit and writes the number into `min.css`.

When a change needs both stylesheets, e.g. margins of the page, release the main one first.

## Sources

| Path | Content |
|---|---|
| `src/scss/tagbites` | TagBites.UI.Blazor.Bootstrap 0.1.97 with Bootstrap 5.3, compiled with Sass. MIT license in the folder. |
| `src/scss/vendo` | Original `vendo-theme` rules, compiled with Sass. |
| `src/theme` | Theme rules. The cascade order is `variables`, variables of the theme settings, `roles`, `lists`, `modules`, `phone`, `exceptions`. |
| `src/settings` | Settings of the configurator and the generator of the theme variables. |
| `themes` | Themes. |

## Theme rules

The files in `src/theme` are plain CSS with native nesting, so DevTools shows the same rules as the source. `npm run build` stops when a source breaks one of the checked rules below.

**Root selector.** Every rule except the global scrollbar rules sits under `html:not(#cloud-theme-off)`. The `:not()` with an id gives the specificity (1,0,1), so theme rules win over framework rules without `!important`, and theme variables win over `:root`. A value tried by hand goes on the same selector in a later stylesheet, or as an inline style on `<html>`.

```css
html:not(#cloud-theme-off) { --p-row-h: 40px; }
```

**Variables.** A variable read in several places is declared in `variables.css`, with the light value. The dark mode and the phone below 600 px are blocks of values only. A variable read in one place is an optional parameter: it has no declaration, and the rule that reads it gives the default. A local variable is set by a rule for a state or a context. A default can point to a more general variable, e.g. a subgroup title follows the group box title.

```css
font-size: var(--p-sub-size, var(--p-grp-size));
```

**States.** Hover and selection change a variable, and one rule of the role reads it. A context with the same specificity then cannot turn off the state.

**Role index.** The header of `roles.css` maps each role to the exact selector of the Vendo DOM, e.g. `main window ....... .tw-window:not(.v-card)`. The build checks that every listed selector occurs in the code. A change of the framework DOM is a change of the selector in the index plus the same replacement in the rules that use it.

**Exceptions.** `!important` is allowed only in `exceptions.css`, inside `@layer theme-exceptions`. An `!important` declaration in a layer wins over `!important` in the unlayered framework sheets. Each use is a numbered W entry with its reason: `fw` for an `!important` in the framework, `bs` for a Bootstrap utility class, `inline` for a style attribute set by the application. The rule of the role points to its entry with a comment such as `+ W12`.

**Selectors and speed.** These rules come from measurements in Chrome on a page with 25,000 elements.

- `:has()` never goes inside `:has()`. The browser drops such a rule without a warning, and the build stops on it.
- `:has()` stays on single elements such as a pane, a panel or a modal, never on a rule that matches every row or cell.
- `&:hover` and `&::before` under a selector list fall into the universal bucket of the browser, so states are written out for each selector.
- A class alone in an ancestor keeps the ancestor filter of the browser, and `:is()` with several arguments loses it. `lists.css` writes out every list type class for this reason.
- The global scrollbar rules have no ancestor selector, because the ancestor would be checked for every element.
- A rule whose class is not on the page costs almost nothing, so `modules.css` is always part of the stylesheet.
- `roles.css` repeats the selector list of scrolled panes in several rules. The build checks that the copies are the same.

**Phone.** `phone.css` has two breakpoints. Below 768 px the framework switches its DOM, e.g. detail cards instead of a table and ribbon tabs at the bottom. Below 600 px the phone layout starts: white to the edge and the card window on the full screen.

**Limits.** The theme is CSS only. The content of an iframe, e.g. chat, task timeline, AI assistant or map, is a separate document and keeps the framework look. The primary button of a footer is the only right-aligned button, so a footer with several buttons on the right has no primary button.

### New setting

1. Add the base value to `BaseSettings` in `src/settings/generator.mjs`. It is the value that `variables.css` already gives.
2. Add the variables of the other options: a select goes to `VariantSettings`, a value computed from the option goes to `ValueSettings`, a number goes to `Numbers`.
3. Add the setting with its options to `src/settings/settings.json`. `hideWhen` hides it in the configurator while other settings make it irrelevant.
4. Read the variable in a rule of `src/theme`, with a default when it is an optional parameter.
5. Add a value for the setting to every file in `themes`. A theme names every setting.

The build stops when the generator writes a variable that no rule reads.

### New list type

The header of `lists.css` maps list classes to the list styles: rows, multiline, tiles and detail cards. A new class joins the blocks of an existing style, or gets its own block of variables and layout. The application sets the class on `.td-datagrid`.

## Tests

```
npm test
```

The tests check the settings and themes, then open a mock of Vendo pages in Chrome and compare the computed style of every element and pseudo-element with a reference in `test/fixtures/reference`. Each reference is TagBites 0.1.97 from the CDN with the rest of an approved build. `dist` is compared with `default.css`, with mesh on and off, and `themes/old.json` with `old.css`. The tests cover the list, the event card, the invoice card and the phone list, in light and dark mode. Google Chrome must be installed.

The tests of the add-on library open its sample page: every class is on the page, `min.css` looks like `theme.css`, nothing is too wide from 390 to 1440 px, and the controls work. A page in the frame of a mocked main window has to line up with the tabs of Vendo Lite and have its colors.

A deliberate change of the look needs a new reference, e.g. `default.css` after a change of `themes/default.json`.

## Release

1. Update `version` in `package.json` and `CHANGELOG.md`.
2. Run `npm run build` and `npm test`, then commit `dist` with the sources.
3. Tag the commit with the version, e.g. `0.1.0`, and push the tag.

jsDelivr serves `@0.1` as the newest `0.1.x` tag. A version range is cached for a while, so a new tag may need a purge at `https://purge.jsdelivr.net/gh/VendoERP/cloud-theme@0.1/dist/css/cloud-theme.min.css`.
