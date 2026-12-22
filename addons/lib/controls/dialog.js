// Small window in the page, e.g. print options or a question with a field. Large forms and cards open with vendo.ui.openWindow.
import { escapeHtml } from './common.js';

/**
 * Shows the window and returns the result of getResult, or null after "Anuluj", ×, Esc and a click on the backdrop.
 * @param {object} options
 * @param {string} options.title
 * @param {string} options.body HTML of the content
 * @param {string} [options.submit] caption of the submit button
 * @param {(form: HTMLFormElement) => *} [options.getResult] the result, and undefined keeps the window open, e.g. for a wrong field
 * @param {(form: HTMLFormElement) => void} [options.setup] connects the fields after the window is created
 */
export function showDialog({ title, body, submit = 'OK', getResult = () => true, setup }) {
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'dialog';
        dialog.setAttribute('aria-label', title);
        dialog.innerHTML = `
            <form novalidate>
                <div class="dialog-head"><h2>${escapeHtml(title)}</h2><button type="button" class="icon-button" data-cancel aria-label="Zamknij">×</button></div>
                <div class="dialog-body">${body}</div>
                <div class="dialog-foot">
                    <button type="button" class="button" data-cancel>Anuluj</button>
                    <button type="submit" class="button main">${escapeHtml(submit)}</button>
                </div>
            </form>`;
        document.body.append(dialog);

        const form = dialog.querySelector('form');
        let result = null;
        dialog.addEventListener('close', () => {
            dialog.remove();
            resolve(result);
        });
        // A click on the backdrop has the window itself as its target. A text selection that starts in a field does not close the window
        let isBackdrop = false;
        dialog.addEventListener('pointerdown', e => isBackdrop = e.target === dialog);
        dialog.addEventListener('click', e => {
            if (e.target.closest('[data-cancel]') || isBackdrop && e.target === dialog)
                dialog.close();
        });
        form.addEventListener('submit', e => {
            e.preventDefault();
            const value = getResult(form);
            if (value === undefined)
                return;
            result = value;
            dialog.close();
        });

        setup?.(form);
        dialog.showModal();
        (dialog.querySelector('.dialog-body .input') ?? dialog.querySelector('[type="submit"]')).focus();
    });
}
