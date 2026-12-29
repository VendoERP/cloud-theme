# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.17] - 2026-12-29

### Changed

- The `info` color is light blue instead of violet, e.g. in a pop-up message with information, in icons, badges and event labels.

### Performance

- A list of several hundred rows reacts at once when the cursor enters it or a row is selected. Before, each of them took seconds with 500 rows.

## [0.1.16] - 2026-12-28

### Changed

- With setting `tab-strips` = `standard`, the tabs of document kinds no longer take the color of the kind icons in the list.

### Performance

- Typing in a text field that grows with its text, e.g. the description of an event, is not slower beside a long list. Before, one letter took up to 0.4 s in the preview card.

## [0.1.15] - 2026-12-28

### Added

- Attribute `data-vendo-animations="off"` on `<html>` turns off every animation and transition, e.g. for work over RDP or TeamViewer.

- The menu slides in when it opens.

- On a touch screen, the menu button lights up on tap, before the menu opens.

### Changed

- A card window rises over the list below it in 0.25 s. Before, it faded in from an empty background in 0.4 s.

### Fixed

- The line under a tab does not slide across its text when the pointer enters the tab.

### Performance

- A menu, a card window or a dialog opens over a long list without a delay. Before, each one styled the whole page again, which took seconds with 8 000 elements.

- In a long list, a click on a record, the pointer over the list and a change of a cell respond about ten times faster.

- The screen behind a dialog is not blurred, so typing in the dialog does not slow down.

## [0.1.14] - 2026-12-24

### Changed

- On the phone, a value of several lines in a record card stands on the right like the other values. Before, its lines started on the left.

- On the phone, a long label in a record card wraps, and a short value such as a date stays on one line. Before, the label was cut and the value wrapped.

### Fixed

- On the phone, a value with a background color in a record card, e.g. a flag, shows its whole text. Before, it was cut to 32 x 14 px.

- On the phone, several icons in one field of a record card, e.g. `Statusy`, stand next to each other. Before, wide gaps pushed them into two lines.

- On the phone, an icon in the first line of a record card stands in line with the title. Before, it was 1.5 px too low.

## [0.1.13] - 2026-12-23

### Changed

- A context menu and the drop-down list of a field have the border of a field and a stronger shadow. The first item is gray instead of blue, so it does not look chosen.

- On the phone, the tabs of the main window are 44 px high instead of 36 px.

## [0.1.12] - 2026-12-23

### Changed

- On the phone, a record card starts with one line of its icons and its main column, e.g. `Numer` or `Temat`, without column names. The fields below stand closer together without lines, with values on the right and a dash for an empty value.

- On the phone, a record card at least 560 px wide shows its fields in two columns.

- On the phone, a record card has the border and the corners of a field instead of a shadow. The selected card has a border in the main color with a light ring around it.

### Fixed

- On the phone, a tap on a link that opens only with Ctrl, e.g. `Numer`, selects the record. Before, it did nothing.

- A record held for a drag, e.g. in `Zdarzenia - Priorytety`, has a frame in the main color and keeps the color of its text. A dashed line shows where it lands. Before, its text turned white.

## [0.1.11] - 2026-12-23

### Changed

- With `window-tabs` and `tab-strips` = `underline`, the line of a tab is as wide as its text, and the line of the tab bar starts and ends with the content below it.

### Fixed

- With `panels` = `flat`, a card opened as a dialog, e.g. `Rozszerzenia`, has the same title of a group and the same margins as in a window. Before, its fields stood 12 px further in than the title.

- A list in the tabs under the fields of a card, e.g. `Najnowsze wersje`, shows its last row in full.

- With `panels` = `flat`, fields without their own label and a list in a group, e.g. `GIT` and `Referencje` in `Weryfikacja kodu`, stand in line with the label of the group and with each other.

## [0.1.10] - 2026-12-23

### Changed

- With `panels` = `flat`, a group on a settings page, e.g. `Uprawnienia` or `Parametry pracy`, has the title of a section, with the size and the line of `section-titles`.

### Fixed

- On the phone, the fade at the bottom of record cards stays at the bottom of the screen in `Uprawnienia` and in lists without filters. Before, it stayed in the middle of a card after scrolling.

- On the phone, a check box in a record card, e.g. in `Uprawnienia`, shows all its edges.

- A field without a label, e.g. `Wybór schematu` on the card of an event, ends with the other fields and has one frame with its buttons. Before, it stuck out on the right and its last button was cut.

- With `panels` = `flat`, a list in a subgroup, e.g. `Grupy` in `Uprawnienia`, stands in line with the fields above it. Before, it was 14 px further in and out of line with its title.

## [0.1.9] - 2026-12-23

### Changed

- The tabs inside an add-on page with the shared styles 0.2 stand on the line of the tab text of the main window, like the tabs of the program.

- With `panels` = `flat`, the lines under the tabs of the main window and under the tabs inside a page start at one place and end where the content ends. Before, the line of the main window started 4 px further left, and both reached further right than the content.

- With `panels` = `flat`, the card next to a list, the settings pages, e.g. `Uprawnienia`, and a list under the label of its group end and start on the lines of the other panes. A group of fields in a window without group boxes has a title like in `Wersja`, and its fields are not indented.

- With `tab-strips` = `underline`, the tabs above a list and inside a window have 14 px text like the other tabs. Before, they had 13 px.

- Below 768 px, an add-on page with the shared styles 0.2 has 16 px side margins like the other pages.

### Fixed

- With `panels` = `standard`, an add-on page with the shared styles 0.2 keeps its side margins. Before, its content touched the edges of the tab.

- With `panels` = `flat`, a list alone in a tab of a window without a card, e.g. `Rozszerzenie`, no longer sticks out of the fields above it and shows the left edge of its search field.

- With `panels` = `flat`, the phone layout keeps the 16 px margin for document kinds, for the tree of the settings pages and for the lists among the settings. Before, the lists covered the edge of the tree.

## [0.1.8] - 2026-12-22

### Added

- The margins of an add-on page with the shared styles 0.2 come from the theme, and its scrollbar lies in the right margin of the tab. Pages with older shared styles keep their look.

### Changed

- With `panels` = `flat`, every list in the main window stands on the line of the tab text with even side margins, with or without filters, like the forms. Before, a list without filters started 12 px further left, a report 6 px further right.
- With `panels` = `flat`, a list below document kinds, such as Dokumenty sprzedaży, ends as close to the bottom of the window as the other lists. Before, it ended 10 px higher.

## [0.1.7] - 2026-12-22

### Fixed

- With `panels` = `flat`, a window with a form and lists in one pane, such as Wersja, has its title, fields, tabs and lists on one line with even side margins. The name of the field group is a title instead of a field label.
- The title of a window such as Wersja looks like the title of a card window. Before, it was gray and not bold in light mode.
- A window with one pane and no tab bar fills its height. Before, 36 px at the bottom stayed empty.

## [0.1.6] - 2026-12-22

### Added

- Setting `filters-animation` = `none` shows the filters next to a list at once, without the slide from the left that also plays on every return to the tab of the list. The default theme uses `none`.

### Changed

- A list on the phone has the column titles and the bold text of the desktop, e.g. `Temat` instead of `TEMAT`, and a wide list such as Zadania looks like on the desktop.
- The default theme and `dist` have the flat look of the former `themes/taste.json`, with the Cosmo palette and the ribbon icons in their own colors. The previous default look is `themes/old.json`.
- The classic theme `themes/classic.json` is removed.
- With `panels` = `flat`, the panel next to the calendar has no frame. A person is a title like in the filters, and lines only separate the rows and the persons.
- With `section-titles` = `heading`, the group titles in the filters next to a list or the calendar are 14 px without a line, instead of 16 px with a line like in a form.
- With `window-tabs` = `underline`, the ribbon tabs in the bottom bar on the phone have the 2 px line of the top bar instead of a pill.
- With `focus-ring` = `ring`, the window bar buttons and the tab close buttons also show the focus ring, drawn inside them.
- With `radius-scale` = `graded`, the list search has the corners of the fields instead of the corners of the buttons.

### Fixed

- A list cell that the app colors, such as Moja Flaga in Zadania or Kategoria Błędu in Błędy DRP, keeps its color in a table and in the selected row. Before, the color showed only on the detail cards of the phone, and white text on a red cell was not readable. In dark mode the color is darker, so the light text on it is readable.
- The names in the group bars of the calendar, e.g. one bar per user with Grupowanie, are black or white by the contrast with the bar color. Before, they were dark on every color.
- The edge fades of a tab bar, the ribbon, the side menu, a form pane and the filters go away when there is nothing left to scroll, e.g. after tabs fit again or a menu group folds. Before, a fade could stay after scrolling.
- With `column-header` = `no-background`, the header of an empty list keeps only its bottom line, like the header of a list with rows. Before, it became a box with a border and rounded corners.
- With `panels` = `flat`, a document list without filters, such as Zdarzenia with the filters hidden, shows its search field and grouping bar whole and keeps the same small gap on both sides. Before, 6 px on the left were cut off and the gap on the right was 23 px.
- A form in a tab of the main window, such as O aplikacji, fades out at the top and bottom edge while it scrolls, like a form in a card window. Before, it had no fades.
- With `panels` = `flat`, the labels of the filters next to the calendar line up with the text of the window tabs, like next to a list. Before, they stood 10 px to the left.
- With `filters` = `plain`, the filters fade out at the top and bottom edge while they scroll, like a list.
- With `panels` = `flat`, the tabs of a panel in the main window, such as in Panel programisty, line up with the main window tabs and stand 10 px below the line above them, like the main window tabs below the ribbon. The lists and fields of a panel line up with the tabs, and a list alone in a panel stands 10 px below their line. Before, the list touched the panel edge and its search field was cut on the left.
- With `panels` = `flat`, every tab bar stands 10 px below the line above it and the content starts 14 px below the tab line, in the main window and in a card window. A form or lists side by side in the main window, such as O aplikacji or Klient poczty, line up with the tab text. A list alone or a document list without filters, such as Plany emisyjne or Akceptacja, starts at the tab bar edge like a list in a panel. A group title first in a pane or in the filters drops the gap above it. Before, a card had the tabs 4 px and a form 4 px lower, a main window form stood 6 px to the right, and a list stood up to 18 px off the tab bar edge.
- With `panels` = `flat`, the main window and panel tabs keep their size and gaps when the window gets narrower than 768 px. Before, they moved closer together.
- With `panels` = `flat`, a main window from 600 px to 767 px wide has no margin around it, like a narrower one. Before, it had 12 px more on every side.
- Every pane with a hidden scrollbar fades out at the edge where content goes on. New are the underlined tab bars of cards and panels, a list in a panel such as Zadania in Panel programisty, and Klient poczty at the top and on the phone.
- A list in a panel, from 768 px, scrolls its rows under the search field and the column titles. Before, the search field and the titles scrolled away with the rows.
- A list or form that no longer scrolls has no leftover fade, e.g. over the search field of Dokumenty after scrolling the Ogólne tab of a card.
- The larger icons in the top bar of the main window and of a card window stand in the middle. Before, they were 1 screen pixel too high at 125 % scaling.
- With `panels` = `flat`, the empty corner of the calendar above the hours has no lines.
- The lines between the days in the calendar header and in the hours below meet at every window width. Before, they could stand 1 px apart.
- The info on the calendar background, such as Niedostępny, is plain text in a softer color. Before, it had the border and the text color of an event.
- A form pane of a card window keeps its fades at the edges after a visit to the Chat, Mapa or Oś czasu tab. Before, every tab of the card lost them, and with a hidden scrollbar nothing showed that the form goes on.
- The breadcrumbs above the content of a pane, such as in the Dokumentacja tab, line up with the search field and stand below the tab line like a form. Before, they stood 12 px to the left, close to the line.
- Below 768 px, the title of a group box inside a form section, such as 05. Podstawowe under Parametry, looks like on the desktop. Before, it had the size and the line of the section title with `section-titles` = `heading`.
- With `panels` = `flat`, the scrollbar of a form, a phone list or the filters lies in the right margin, so both side margins are even and the fields keep their width when a form starts to scroll. Before, it took 10 px more on the right.
- With `panels` = `flat`, a card window narrower than 768 px has its tab text, fields, lists and the × on one line 16 px from the edge. Before, the content stood from 0 px to 38 px from the edge, and room for a scrollbar stayed empty on the right.
- Below 768 px, the search field above detail cards in a card window, such as Użytkownicy, is whole. Before, the list stood 36 px too high and the tab bar cut the search field.
- Below 768 px, a list such as Zdarzenia has no horizontal scrollbar at its end.
- One line separates the ribbon at the bottom of the screen from the status bar. Before, three lines stood one under another.
- With `panels` = `flat`, the content of the main window ends 14 px above the line below it, the same distance as from the tab line to a list search, and the page numbers of a list start in line with its search field. Before, the page numbers stood 26 px above the line and 5 px to the right.
- With `panels` = `flat`, below 768 px the tab text and the content of the main window start on one line 16 px from the window edge, a panel tab bar stands 10 px and the first label or list search 14 px below the line above it, and the calendar keeps the full width. The list grouping bar stands on the same line, also in an empty or loading list, and a panel shows no frame below its tabs. Before, the panel tabs touched the main window tab line, the content started anywhere from 8 px to 28 px, and the grouping bar lost its left edge.
- With `panels` = `flat`, panels that the framework folds into one tab bar in a window from 767 px to 1360 px wide look like one panel without a frame, corners, shadow or a gap at the bottom.
- With `font` = `segoe`, the second line of a ribbon button label shows its descenders, such as in Tryb podglądu pozycji. Before, letters such as j and y lost their bottom.
- A list keeps one look while the window crosses 768 px, until the framework rebuilds it for the new width about 0.3 s later. Before, the desktop table showed the phone header and tiles for a moment, and the phone list showed framed cells and gray bars.
- A window from 767 px to 768 px wide, e.g. one step while resizing at 125 % scaling, shows the phone layout or the desktop layout alone. Before, the phone layout got the tab spacing, cell padding, lighter bold text and window frame of the desktop mini mode, and at 768 px the list records got a frame.
- Below 768 px, a list with one record per row, such as Zdarzenia, shows its records and groups as rows with a line between them, and the details of a record open under its row. The header looks the same while the list loads. Before, the records were tiles with gray bars between them, and the details of one record turned the whole list into cards with empty group rows and records without their text.
- Below 768 px, the list pane of the main window, e.g. Zdarzenia, fades out at the top and bottom edge while it scrolls, like the other panes.
- Below 768 px, the bottom fade of a pane with detail cards, such as Zadania in Panel programisty, stays at the pane edge. Before, it rose into the cards while scrolling and covered a part of a card with a white band.
- A detail card lights up as a whole under the cursor. Before, each row inside the card lit up alone with a rounded background.
- Below 768 px, the group titles of a list of detail cards, such as Prace with grouping, stand above the cards. Before, they were empty lines.
- With `window-tabs` = `underline`, the × of a main window tab keeps its 24 px square below 767 px, so the focus ring around it is square.
- With `tab-scrollbar` = `line`, every tab bar, also in a card and in a panel, keeps its height when its tabs do not fit, and the active tab line stays on the line. On hover a quarter of the line darkens and moves with the scroll in place of the scrollbar thumb. Before, only the main window tabs had the scrollbar under the line, and it took 8 px from them.

## [0.1.5] - 2026-12-18

### Fixed

- Modal with tabs above a filling list, such as the Konfiguracja window in design mode: the tabs grew to their content and the list did not scroll. They now fill the window and the list scrolls (W31).

## [0.1.4] - 2026-12-17

### Fixed

- Calendar: the range picked by dragging for a new event was transparent. It now has a light tint of the primary color with a primary border, in light and dark mode, and its time label uses the primary emphasis color.

## [0.1.3] - 2026-12-17

### Added

- Setting `lone-field` for the gap that a hidden field leaves in a card row: `close-up` removes the empty column and moves the fields after it to the left, `proportional` also spreads the row over the other fields in the proportions of their grid columns, from 992 px. `standard` keeps the gap.

### Changed

- The default theme uses `lone-field` = `proportional`, so the fields of a card row fill the place of a hidden field. The classic and taste themes keep the gap.

## [0.1.2] - 2026-12-16

### Added

- The filters next to the calendar are a card like the filters next to a list, and the calendar stands 12 px from them like a list.
- Setting `micro-interactions` presses buttons and ribbon buttons on click and lifts tiles and list cards by 2 px under the cursor, with no movement under reduced motion.
- Setting `focus-ring` draws a 2 px ring around a button that has keyboard focus.
- Setting `panels` = `flat` removes the frame, corners and margin of the main window and the card panels, and draws a 1 px line between panels side by side.
- Setting `ribbon-icons` = `mono` draws every ribbon icon in the label color.
- Setting `section-titles` = `heading` sets a form section title such as Schemat widoku in 16 px with a stronger line, so the group boxes below it read as nested.
- Setting `toggle-text` = `regular` sets the Nie / – / Tak segments in the weight of a field value.
- Setting `tab-scrollbar` = `line` shows the scroll position of the main window tabs as a 2 px thumb right under the line, with an 8 px grab area, and keeps the active tab line on the line.
- Theme `themes/taste.json`: flat panels, underlined tabs everywhere, filters without a card, a column header without a bar, section titles above plain group titles, single-color ribbon icons, the Fluent palette, Segoe UI Variable and tabular digits.

### Fixed

- With `window-tabs` = `underline`, a hovered main window tab shows only the gray underline. It showed a blue pill before.
- The scrollbar of a tab bar shows its thumb on hover. Before, the thumb had no visible height.
- The rounded end of the list header bar above the scrollbar fades with the right edge of a list scrolled sideways. Before, it stayed solid next to the faded header bar.
- The grouping bar of a list has space around and between its column chips. Before, the chips had no margin and 2 px padding.
- An avatar followed by a name in a list cell, such as Właściciel, stays on one line with the name, so the row keeps 34 px. Before, the name went below the avatar and the row grew to 55 px.

## [0.1.1] - 2026-12-15

### Performance

- The window behind an open card is no longer drawn, so the margin around the card shows the plain background instead of that window blurred.

## [0.1.0] - 2026-12-15

### Added

- One stylesheet for Vendo.Cloud: TagBites.UI.Blazor.Bootstrap 0.1.97 with Bootstrap, the original `vendo-theme` rules and the theme built from `themes/default.json`.
- `data-vendo-mesh="off"` on `<html>` turns off the form background of the theme.
- Minified file `dist/css/cloud-theme.min.css`.
