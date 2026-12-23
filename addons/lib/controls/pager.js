// Pages of a list in the footer of a panel: page numbers on the left, rows per page on the right.

/**
 * @param {HTMLElement} host footer of the panel, .panel-foot
 * @param {object} options
 * @param {number[]} [options.sizes] choices of rows per page, the list starts with 100 or with the first choice
 * @param {(state: { page: number, size: number }) => void} options.onChange page starts from zero
 */
export function createPager(host, { sizes = [50, 100, 200, 500], onChange }) {
    let state = { page: 0, size: sizes.includes(100) ? 100 : sizes[0], total: 0, selected: 0 };
    host.classList.add('pager');
    host.innerHTML = `
        <nav class="pages" aria-label="Strony"></nav>
        <span class="meta"></span>
        <label class="page-size">Wierszy <select class="input">${sizes.map(x => `<option>${x}</option>`).join('')}</select></label>`;
    const select = host.querySelector('select');
    const pages = host.querySelector('.pages');

    select.addEventListener('change', () => change({ page: 0, size: Number(select.value) }));
    pages.addEventListener('click', e => {
        const button = e.target.closest('[data-page]');
        if (button)
            change({ page: Number(button.dataset.page) });
    });

    const change = next => {
        state = { ...state, ...next };
        render();
        onChange({ page: state.page, size: state.size });
    };

    const render = () => {
        const { page, size, total } = state;
        const count = Math.max(1, Math.ceil(total / size));
        // The first, the last and the pages around the current one, an ellipsis for the rest. A single skipped page takes the same room, so it shows
        const near = new Set([0, page - 1, page, page + 1, count - 1]);
        const shown = Array.from({ length: count }, (_, i) => i).filter(x => near.has(x) || near.has(x - 1) && near.has(x + 1));
        const button = (target, caption, title, disabled) => `<button type="button" class="page-button ${title ? caption : ''}" data-page="${target}" ${title ? `title="${title}" aria-label="${title}"` : ''} ${disabled ? 'disabled' : ''} ${target === page && !title ? 'aria-current="page"' : ''}>${title ? '' : caption}</button>`;
        pages.hidden = count === 1;
        pages.innerHTML = button(page - 1, 'previous', 'Poprzednia strona', page === 0)
            + shown.map((x, i) => (i && x - shown[i - 1] > 1 ? '<span>…</span>' : '') + button(x, x + 1)).join('')
            + button(page + 1, 'next', 'Następna strona', page >= count - 1);
        host.querySelector('.meta').textContent = [total && `${page * size + 1}–${Math.min(total, (page + 1) * size)} z ${total}`, state.selected && `zaznaczono ${state.selected}`].filter(Boolean).join(' · ');
        select.value = String(size);
    };

    render();
    return {
        getState: () => ({ page: state.page, size: state.size }),
        /** After a change of filters pass page: 0. */
        update({ total = state.total, page = state.page, selected = state.selected }) {
            const last = Math.max(0, Math.ceil(total / state.size) - 1);
            state = { ...state, total, selected, page: Math.min(page, last) };
            render();
            return { page: state.page, size: state.size };
        }
    };
}
