// Clicks on a list:
// - A click and the arrow keys select a row, a double click and Enter open its record.
// - On a phone a tap on a row opens the record at once.
// - A cell with another record has relatedAttributes(link, what). Ctrl + click opens that record and keeps the selection,
//   and the underline and the tooltip show only while Ctrl is down.
// A row needs data-id and tabindex="0".
import { PHONE } from './common.js';

const SKIP = 'input, button, select, textarea, label, a, .check-cell, .select-cell, [data-edit]';
const CTRL_CLASS = 'ctrl-down';
const narrow = matchMedia(PHONE);

let hovered = null;

export function relatedAttributes(link, what) {
    if (!link)
        return '';
    const hint = `Ctrl + kliknięcie otwiera ${what}`.replace(/"/g, '&quot;');
    return `data-rel="${String(link).replace(/"/g, '&quot;')}" data-rel-hint="${hint}"`;
}

export function setupListClicks(body, { row: rowSelector = 'tr[data-id]', select, open, openRelated = link => vendo.ui.open(link) }) {
    installCtrlHint();
    let opensOnClick = false;

    body.addEventListener('click', e => {
        const related = e.target.closest('[data-rel]');
        if (related && (e.ctrlKey || e.metaKey) && body.contains(related)) {
            e.preventDefault();
            e.stopPropagation();
            Promise.resolve(openRelated(related.dataset.rel)).catch(error => console.warn(error));
            return;
        }
        if (e.target.closest(SKIP))
            return;
        const row = e.target.closest(rowSelector);
        if (!row || !body.contains(row))
            return;
        opensOnClick = e.pointerType === 'touch' || narrow.matches;
        if (!opensOnClick)
            selectRow(row);
        // The second click of a double click does not open the record again
        else if (e.detail < 2)
            open(row);
    });

    body.addEventListener('dblclick', e => {
        if (opensOnClick || e.ctrlKey || e.metaKey || e.target.closest(SKIP))
            return;
        const row = e.target.closest(rowSelector);
        if (row && body.contains(row)) {
            window.getSelection()?.removeAllRanges();
            open(row);
        }
    });

    body.addEventListener('keydown', e => {
        const row = e.target.closest(rowSelector);
        if (!row || e.target !== row)
            return;
        if (e.key === 'Enter') {
            e.preventDefault();
            open(row);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            let next = e.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
            while (next && !next.matches(rowSelector))
                next = e.key === 'ArrowDown' ? next.nextElementSibling : next.previousElementSibling;
            if (next)
                selectRow(next);
        }
    });

    body.addEventListener('focusin', e => {
        const row = e.target.closest(rowSelector);
        if (row && e.target === row && !row.classList.contains('selected'))
            selectRow(row);
    });

    function selectRow(row) {
        body.querySelectorAll('.selected').forEach(x => x !== row && x.classList.remove('selected'));
        row.classList.add('selected');
        if (document.activeElement !== row)
            row.focus();
        select?.(row);
    }
}

// The class ctrl-down on <html> while Ctrl (Cmd) is down, the tooltip only then
function installCtrlHint() {
    if (document.documentElement.dataset.listClicks)
        return;
    document.documentElement.dataset.listClicks = '1';

    const set = down => {
        document.documentElement.classList.toggle(CTRL_CLASS, down);
        updateHint(down);
    };
    addEventListener('keydown', e => {
        if (e.key === 'Control' || e.key === 'Meta')
            set(true);
    });
    addEventListener('keyup', e => {
        if (e.key === 'Control' || e.key === 'Meta')
            set(false);
    });
    addEventListener('blur', () => set(false));
    // A key pressed outside the window: a mouse move tells the state of Ctrl
    document.addEventListener('mousemove', e => {
        const down = e.ctrlKey || e.metaKey;
        if (down !== document.documentElement.classList.contains(CTRL_CLASS))
            set(down);
    }, { passive: true });
    document.addEventListener('mouseover', e => {
        const target = e.target.closest?.('[data-rel]') ?? null;
        if (target === hovered)
            return;
        if (hovered)
            updateHint(false);
        hovered = target;
        if (hovered && hovered.dataset.relTitle === undefined)
            hovered.dataset.relTitle = hovered.getAttribute('title') ?? '';
        updateHint(document.documentElement.classList.contains(CTRL_CLASS));
    });
}

// Without Ctrl a cell has its usual title, e.g. a full name, and with Ctrl the hint about opening
function updateHint(down) {
    if (!hovered || !hovered.isConnected)
        return;
    const title = down ? hovered.dataset.relHint : hovered.dataset.relTitle;
    if (title)
        hovered.title = title;
    else
        hovered.removeAttribute('title');
}
