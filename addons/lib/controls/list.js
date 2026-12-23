// List of records in a panel: sorting, selection, rows to tick, pages, totals, loading, printout and export to Excel.
// print.js and excel.js load only with their first use, so a list without them loads neither.
import { escapeHtml, formatDay } from './common.js';
import { relatedAttributes, setupListClicks } from './list-clicks.js';
import { createPager } from './pager.js';

const collator = new Intl.Collator('pl', { numeric: true });

/**
 * Creates a list at the end of a panel, below its toolbar. Without rows it shows loading until the first setRows.
 * @param {HTMLElement} panel
 * @param {object} options
 * @param {Column[]} options.columns
 * @param {object[]} [options.rows]
 * @param {(row) => string | number} [options.key] key of a row, row.id by default
 * @param {{ id: string, descending?: boolean }} [options.sort] initial order, without it rows keep the order of setRows
 * @param {number[]} [options.sizes] choices of rows per page, the list starts with 100 or with the first choice
 * @param {boolean} [options.checkable] adds a column to tick rows
 * @param {string} [options.empty] message without rows
 * @param {(row) => void} [options.open] double click, Enter, and a tap on a phone
 * @param {(row) => void} [options.onSelect]
 * @param {(rows: object[]) => void} [options.onCheck] ticked rows after every change
 * @param {(link: string) => *} [options.openRelated] opens another record of a cell, vendo.ui.open by default
 *
 * @typedef {object} Column
 * @property {string} id
 * @property {string} caption
 * @property {(row) => string | number | Date | null} value value for sorting and Excel
 * @property {(value) => string} [format] text of a value, by default a date as yyyy.mm.dd and a number in Polish format
 * @property {(row) => string} [html] content of the cell instead of the text
 * @property {(row) => { link: string, what: string } | null} [related] another record that Ctrl + click opens
 * @property {boolean} [right] right alignment, e.g. of amounts
 * @property {boolean} [wide] takes the free width, and the whole width of a card on a phone
 * @property {boolean} [total] sum of the column in the last row
 * @property {'hide-md' | 'hide-sm'} [hide] hides the column below 1000 px or 700 px
 */
export function createList(panel, options) {
    const { columns, key = row => row.id, checkable = false, empty = 'Brak pozycji.' } = options;
    const hasTotals = columns.some(x => x.total);
    const checked = new Map();
    let rows = [];
    let sort = options.sort ?? null;
    let selectedKey = null;

    const scroll = document.createElement('div');
    scroll.className = 'scroll';
    const foot = document.createElement('div');
    foot.className = 'panel-foot';
    panel.append(scroll, foot);

    const pager = createPager(foot, { sizes: options.sizes, onChange: showPage });
    const findRow = element => rows.find(x => String(key(x)) === element.dataset.id);

    setupListClicks(scroll, {
        select(element) {
            const row = findRow(element);
            selectedKey = key(row);
            options.onSelect?.(row);
        },
        open: element => options.open?.(findRow(element)),
        openRelated: options.openRelated
    });
    scroll.addEventListener('click', e => {
        const header = e.target.closest('th[data-sort]');
        if (header)
            sortBy(header.dataset.sort);
    });
    scroll.addEventListener('keydown', e => {
        if (!e.target.matches('th[data-sort]') || e.key !== 'Enter' && e.key !== ' ')
            return;
        e.preventDefault();
        sortBy(e.target.dataset.sort);
        scroll.querySelector('th[aria-sort]').focus();
    });
    scroll.addEventListener('change', e => {
        if (!e.target.matches('.check-cell input'))
            return;
        const boxes = e.target.closest('th') ? [...scroll.querySelectorAll('td.check-cell input')] : [e.target];
        for (const box of boxes) {
            box.checked = e.target.checked;
            const row = findRow(box.closest('tr'));
            if (box.checked)
                checked.set(key(row), row);
            else
                checked.delete(key(row));
        }
        renderChecked();
        options.onCheck?.([...checked.values()]);
    });

    function sortBy(id) {
        sort = { id, descending: sort?.id === id && !sort.descending };
        rows = sorted(rows);
        render();
    }

    function sorted(items) {
        const column = columns.find(x => x.id === sort?.id);
        if (!column)
            return [...items];

        const direction = sort.descending ? -1 : 1;
        return items.map(row => [column.value(row), row]).sort(([a], [b]) => {
            // An empty value is last in both orders
            if (a == null || b == null)
                return (a == null) - (b == null);
            return direction * (typeof a === 'string' ? collator.compare(a, b) : a - b);
        }).map(([, row]) => row);
    }

    function showPage() {
        render();
        scroll.scrollTop = 0;
        // On a phone the whole page scrolls instead of the list
        if (panel.getBoundingClientRect().top < 0)
            panel.scrollIntoView();
    }

    function render(page) {
        const state = pager.update({ total: rows.length, page, selected: checked.size });
        const shown = rows.slice(state.page * state.size, (state.page + 1) * state.size);
        if (!rows.length) {
            scroll.innerHTML = `<div class="empty">${escapeHtml(empty)}</div>`;
            return;
        }

        const classes = (...names) => `class="${names.filter(Boolean).join(' ')}"`;
        scroll.innerHTML = `
            <table class="data rows sticky cards">
                <thead><tr>
                    ${checkable ? '<th class="check-cell"><input type="checkbox" aria-label="Zaznacz stronę"></th>' : ''}
                    ${columns.map(c => `<th data-sort="${c.id}" tabindex="0" ${classes(c.right && 'right', c.hide)} ${sort?.id === c.id ? `aria-sort="${sort.descending ? 'descending' : 'ascending'}"` : ''}>${escapeHtml(c.caption)}</th>`).join('')}
                </tr></thead>
                <tbody>
                    ${shown.map(row => `
                    <tr data-id="${escapeHtml(key(row))}" tabindex="0" ${classes(key(row) === selectedKey && 'selected')}>
                        ${checkable ? `<td class="check-cell corner"><input type="checkbox" aria-label="Zaznacz" ${checked.has(key(row)) ? 'checked' : ''}></td>` : ''}
                        ${columns.map(c => `<td data-label="${escapeHtml(c.caption)}" ${classes(c.right && 'right num', c.wide && 'wrap span-all', c.hide)}>${cell(c, row)}</td>`).join('')}
                    </tr>`).join('')}
                    <tr class="filler">${checkable ? '<td></td>' : ''}${columns.map(c => `<td ${classes(c.hide)}></td>`).join('')}</tr>
                </tbody>
                ${hasTotals ? `<tfoot><tr>${columns.map((c, i) => i === 0
                    ? `<td class="span-all" colspan="${checkable ? 2 : 1}">Razem ${rows.length}</td>`
                    : `<td ${c.total ? `data-label="${escapeHtml(c.caption)}"` : ''} ${classes(c.right && 'right num', c.hide ?? (!c.total && 'hide-sm'))}>${c.total ? escapeHtml(sum(c, rows)) : ''}</td>`).join('')}</tr></tfoot>` : ''}
            </table>`;
        renderChecked();
    }

    function renderChecked() {
        pager.update({ selected: checked.size });
        const all = scroll.querySelector('th.check-cell input');
        if (!all)
            return;
        const boxes = [...scroll.querySelectorAll('td.check-cell input')];
        all.checked = boxes.every(x => x.checked);
        all.indeterminate = !all.checked && boxes.some(x => x.checked);
    }

    function setLoading(isLoading) {
        scroll.classList.toggle('loading', isLoading);
        scroll.setAttribute('aria-busy', String(isLoading));
    }

    if (options.rows)
        setRows(options.rows);
    else
        setLoading(true);

    function setRows(next, { keepPage = false } = {}) {
        rows = sorted(next);
        // A ticked row can change, and it stays ticked when a filter hides it
        for (const row of rows)
            if (checked.has(key(row)))
                checked.set(key(row), row);
        setLoading(false);
        render(keepPage ? undefined : 0);
        if (!keepPage)
            scroll.scrollTop = 0;
    }

    return {
        /** Shows rows from the first page, e.g. after a change of filters. keepPage stays on the page, e.g. after a refresh. */
        setRows,
        /** Shows loading over the list. setRows ends it. */
        setLoading,
        /** Rows in the shown order, from all pages. */
        getRows: () => [...rows],
        getSelected: () => rows.find(x => key(x) === selectedKey) ?? null,
        getChecked: () => sorted([...checked.values()]),
        clearChecked() {
            checked.clear();
            render();
        },
        /** Asks for the options and prints the rows of all pages, or only the ticked ones. */
        async print({ title, range, details, orientation }) {
            const { askPrintOptions, printTable } = await import('./print.js');
            const answer = await askPrintOptions({ total: rows.length, selected: checked.size, orientation });
            if (!answer)
                return;

            const printed = (answer.onlySelected ? sorted([...checked.values()]) : rows).slice(0, answer.count ?? undefined);
            printTable({
                title, range, details, orientation: answer.orientation, rows: printed,
                columns: columns.map(c => ({ caption: c.caption, right: c.right, value: row => textOf(c, c.value(row)) })),
                totals: hasTotals ? columns.map((c, i) => i === 0 ? `Razem ${printed.length}` : c.total ? sum(c, printed) : '') : undefined
            });
        },
        /** Saves the rows of all pages to an xlsx file. */
        async exportToExcel({ fileName, sheet }) {
            const { exportToExcel } = await import('./excel.js');
            await exportToExcel({ fileName, sheet, columns, rows });
        }
    };
}

function cell(column, row) {
    const content = column.html ? column.html(row) : escapeHtml(textOf(column, column.value(row)));
    const related = column.related?.(row);
    return related ? `<span ${relatedAttributes(related.link, related.what)}>${content}</span>` : content;
}

function textOf(column, value) {
    if (value == null)
        return '';
    if (column.format)
        return column.format(value);
    if (value instanceof Date)
        return formatDay(value);
    return typeof value === 'number' ? value.toLocaleString('pl-PL') : String(value);
}

const sum = (column, rows) => textOf(column, rows.reduce((total, row) => total + (column.value(row) ?? 0), 0));
