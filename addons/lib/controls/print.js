// Printout of a list on A4: a window with the number of rows and the orientation, then the print window of the browser.
// The table header repeats on every page, and the margins have the title, the range, the date and the page number.
import { escapeHtml, formatDay } from './common.js';
import { showDialog } from './dialog.js';

/** The result is { count, orientation, onlySelected }, or null after a cancel. count is null for all rows. */
export function askPrintOptions({ total, selected = 0, orientation = 'portrait', title = 'Wydruk listy' }) {
    return showDialog({
        title,
        submit: 'Drukuj',
        body: `
            <div class="field">
                <label for="print-count">Liczba pozycji</label>
                <input class="input" type="number" id="print-count" min="1" step="1" inputmode="numeric" placeholder="Wszystkie (${total})" autocomplete="off">
                <span class="field-hint">Puste pole drukuje wszystkie pozycje.</span>
                <span class="field-error"></span>
            </div>
            <div class="field">
                <label id="print-orientation">Orientacja strony A4</label>
                <div class="segmented" role="radiogroup" aria-labelledby="print-orientation">
                    ${[['portrait', 'Pionowa'], ['landscape', 'Pozioma']].map(([id, caption]) => `<button type="button" role="radio" data-orientation="${id}" class="${id === orientation ? 'active' : ''}" aria-checked="${id === orientation}">${caption}</button>`).join('')}
                </div>
            </div>
            ${selected ? `<label class="check"><input type="checkbox" id="print-selected" checked>Tylko zaznaczone (${selected})</label>` : ''}`,
        setup(form) {
            form.querySelector('.segmented').addEventListener('click', e => {
                if (!e.target.dataset.orientation)
                    return;
                for (const button of form.querySelectorAll('[data-orientation]')) {
                    button.classList.toggle('active', button === e.target);
                    button.setAttribute('aria-checked', String(button === e.target));
                }
            });
            form.querySelector('#print-count').addEventListener('input', () => setError(form, ''));
        },
        getResult(form) {
            const text = form.querySelector('#print-count').value.trim();
            const count = text ? Number(text) : null;
            if (!form.querySelector('#print-count').validity.valid || count !== null && (!Number.isInteger(count) || count < 1)) {
                setError(form, 'Wpisz liczbę całkowitą większą od zera albo zostaw pole puste.');
                return undefined;
            }
            return { count, orientation: form.querySelector('[data-orientation].active').dataset.orientation, onlySelected: !!form.querySelector('#print-selected')?.checked };
        }
    });
}

function setError(form, text) {
    const field = form.querySelector('#print-count').closest('.field');
    field.classList.toggle('invalid', !!text);
    field.querySelector('.field-error').textContent = text;
    if (text)
        field.querySelector('.input').focus();
}

/**
 * Prints a table.
 * @param {object} options
 * @param {string} options.title title of the printout and of the left margin
 * @param {string} [options.range] range in the right margin, e.g. a period
 * @param {string[]} [options.details] conditions of the list below the title
 * @param {{ caption: string, value: (row) => *, right?: boolean }[]} options.columns
 * @param {object[]} options.rows
 * @param {string[]} [options.totals] cells of the row of totals in the order of columns
 */
export function printTable({ title, range = '', details = [], columns, rows, totals, orientation = 'portrait' }) {
    const cells = (values, tag) => values.map((x, i) => `<${tag} class="${columns[i].right ? 'right' : ''}">${escapeHtml(x)}</${tag}>`).join('');
    const root = document.createElement('div');
    root.id = 'print-root';
    root.innerHTML = `
        <h1>${escapeHtml(title)}</h1>
        ${details.length ? `<p>${details.map(escapeHtml).join(' · ')}</p>` : ''}
        <table>
            <thead><tr>${cells(columns.map(x => x.caption), 'th')}</tr></thead>
            <tbody>${rows.map(row => `<tr>${cells(columns.map(x => x.value(row)), 'td')}</tr>`).join('')}${totals ? `<tr class="total">${cells(totals, 'td')}</tr>` : ''}</tbody>
        </table>`;
    const style = document.createElement('style');
    style.id = 'print-style';
    const now = new Date();
    const margin = (place, content) => `@${place} { content: ${content}; font: 8pt "Segoe UI", Arial, sans-serif; color: #555; }`;
    style.textContent = `@page { size: A4 ${orientation}; margin: 14mm 10mm;
        ${margin('top-left', cssString(title))} ${margin('top-right', cssString(range))}
        ${margin('bottom-left', cssString(`Wydrukowano ${formatDay(now)} ${now.toLocaleTimeString('pl-PL', { timeStyle: 'short' })}`))}
        ${margin('bottom-right', '"Strona " counter(page) " z " counter(pages)')} }`;
    document.getElementById('print-root')?.remove();
    document.getElementById('print-style')?.remove();
    document.head.append(style);
    document.body.append(root);

    const cleanup = () => {
        root.remove();
        style.remove();
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
}

function cssString(text) {
    return `"${String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' ')}"`;
}
