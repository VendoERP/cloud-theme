# Changelog of add-on styles

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the library uses [Semantic Versioning](https://semver.org/). `style.md` of the store describes how an add-on moves to a new version.

## [Unreleased]

## [0.2.4] - 2026-12-28

### Fixed

- Up to 700 px the totals of a `sticky cards` table do not cover each other at the bottom of the screen.

## [0.2.3] - 2026-12-24

### Changed

- Up to 700 px a value of several lines in a `cards` table stands on the right like the other values, and a long label wraps.

### Fixed

- Up to 700 px a text of several lines in a `cards` table does not cover the next field.

## [0.2.2] - 2026-12-23

### Changed

- Up to 700 px a row of a `cards` table is a card with a border, like a list in Vendo Lite. The first cell is the title, and the other cells have the label on the left and the value on the right, in two columns from 560 px. A table with fields keeps its labels above the fields.
- `menu` has the look of the context menu in Vendo Lite, with the border of a field and a stronger shadow. `--shadow` has the same shadow, and the new `--menu` is the background.
- The list of `select.input` has the same look in a browser with `appearance: base-select`. Other browsers show their own list.

### Fixed

- Below 700 px the choice of a period in a `toolbar` takes the whole width, so its menu is not cut.

## [0.2.1] - 2026-12-23

### Changed

- Dates have the year first, e.g. `2026.12.31`, in the list, the choice of a period, the printout and Excel.
- A list starts with 100 rows per page and offers 50, 100, 200 and 500.
- The loading circle shows after 300 ms, so a fast page does not flash.

### Fixed

- A double click in a window below 700 px opens a record once instead of three times.
- A new page of a list starts at its first row.
- The loading circle stays visible in a list that is scrolled down.
- The fields of a period accept a date with the year first and dots, e.g. `2026.12.31`.

## [0.2.0] - 2026-12-23

### Added

- Optional controls in `controls/`: a choice of a period and a list with sorting, ticked rows, pages, totals, printout and export to Excel.
- `spinner` and `loading` show that data loads.
- `banner` for a message, `badge` for a state, `input-group` for a field with buttons or a unit, and `stepper` for a value between a previous and a next button.
- The program sets the margins of the page through `--vendo-page-top`, `--vendo-page-right`, `--vendo-page-bottom` and `--vendo-page-left`.

### Changed

- The look is flat like the current Vendo Lite: a panel has no frame, no background and no side padding.
- `badge` replaces `status`.
- Colors of states are the colors of Vendo Lite, so `info` is purple. The program can set them through `--vendo-success`, `--vendo-danger`, `--vendo-warning` and `--vendo-info`, and the fill of a badge through `--vendo-success-fill`, `--vendo-danger-fill` and `--vendo-info-fill`.
- A check box, the current page of a list, a badge, a label, a button, a menu and the header of a list look like in Vendo Lite.
- The phone layout starts below 700 px instead of 600 px.
- Page tabs stay at the top while the page scrolls, stand in line with the tabs of the program, and fade at an edge with more tabs behind it.
- A scrollbar has a fixed place in the right margin, so the content does not move when a list becomes longer.
