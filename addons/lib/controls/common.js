/** Below this width a page has the phone layout, the same as in theme.css. */
export const PHONE = '(max-width: 700px)';

export function escapeHtml(text) {
    return String(text ?? '').replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]);
}

/** A day as 2026.12.31. */
export function formatDay(date) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(x => String(x).padStart(2, '0')).join('.');
}

/** Puts a drop-down below its field from the left edge, or above it and from the right edge when there is no room. */
export function placeMenu(menu, field) {
    menu.classList.remove('up', 'end');
    const box = menu.getBoundingClientRect();
    if (box.bottom > innerHeight - 4 && field.getBoundingClientRect().top > box.height)
        menu.classList.add('up');
    if (box.right > document.documentElement.clientWidth - 4)
        menu.classList.add('end');
}
