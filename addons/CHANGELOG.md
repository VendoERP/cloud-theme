# Changelog of add-on styles

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the library uses [Semantic Versioning](https://semver.org/). `style.md` of the store describes how an add-on moves to a new version.

## [Unreleased]

### Added

- Optional controls in `controls/`: a choice of a period and a list with sorting, ticked rows, pages, totals, printout and export to Excel.
- `spinner` and `loading` show that data loads.
- `banner` for a message, `badge` for a state, `input-group` for a field with buttons or a unit, and `stepper` for a value between a previous and a next button.
- The program sets the margins of the page through `--vendo-page-top`, `--vendo-page-right`, `--vendo-page-bottom` and `--vendo-page-left`.

### Changed

- The look is flat like the current Vendo Lite: a panel has no frame, no background and no side padding.
- `badge` replaces `status`.
- The phone layout starts below 700 px instead of 600 px.
- Page tabs stay at the top while the page scrolls, stand in line with the tabs of the program, and fade at an edge with more tabs behind it.
- A scrollbar has a fixed place in the right margin, so the content does not move when a list becomes longer.
