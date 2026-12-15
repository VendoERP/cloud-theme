// Configurator page: themes are the files in themes/, every change goes live to a Vendo window opened from this page
import { contrast, darkTextColors, fillColors, inkOf, lightTextColors, MinimumContrast, PaletteKeys, Palettes } from '/generator.mjs';

const DefaultThemeId = 'default';
const AppWindowName = 'vendo-app';
const AppUrl = new URL(new URLSearchParams(location.search).get('app') ?? 'https://app.vendo.cloud/').href;
const AppOrigin = new URL(AppUrl).origin;
const PreviewDelayMs = 80;
const ResendMs = 2000;
const CustomColor = '#custom';

const definition = await (await fetch('/api/settings')).json();
const themes = {};
for (const { id } of await (await fetch('/api/themes')).json())
    themes[id] = await (await fetch(`/api/themes/${id}`)).json();

let active = DefaultThemeId;
const drafts = {};
const closedSections = new Set();
let preview = null;
let previewTimer = null;
let appWindow = null;
let acknowledgedHref = null;
let message = '';
let confirmingSave = false;

const draft = () => drafts[active] ??= structuredClone(themes[active].settings);
const isChanged = () => JSON.stringify(draft()) !== JSON.stringify(themes[active].settings);
const isHidden = (setting, values) => setting.hideWhen != null && Object.entries(setting.hideWhen).every(([key, list]) => list.includes(values[key]));

// ---------- Elements ----------
const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className)
        element.className = className;
    if (text != null)
        element.textContent = text;
    return element;
};
const button = (text, onClick, title, className = 'btn') => {
    const b = make('button', className, text);
    b.type = 'button';
    b.title = title ?? '';
    b.onclick = onClick;
    return b;
};

const header = make('header');
const themeButtons = make('span', 'themes');
const themeName = make('span', 'name');
const statusLabel = make('span', 'status');
const appButton = button('Otwórz Vendo', openApp, `Otwiera ${AppUrl} w nowej karcie (albo przełącza na kartę otwartą stąd) i wysyła do niej styl z tego konfiguratora`, 'btn primary');
header.append(make('span', 'logo', 'cloud-theme'), themeButtons, themeName, make('span', 'spacer'), statusLabel, appButton);

const body = make('main');
const footer = make('footer');
const footerMessage = make('span', 'message');
const saveButton = button('Zapisz', saveTheme, 'Zapisz zmiany w pliku tego motywu w themes/');
const revertButton = button('Cofnij zmiany', () => { delete drafts[active]; apply(); }, 'Wróć do zapisanego pliku');
const defaultsButton = button('Domyślne', () => { drafts[active] = structuredClone(themes[DefaultThemeId].settings); apply(); },
    'Wszystkie ustawienia jak w themes/default.json, zapis osobno');
footer.append(footerMessage, make('span', 'spacer'), saveButton, revertButton, defaultsButton);
document.body.append(header, body, footer);

// ---------- Rows ----------
const optionName = (setting, value) => setting.options.find(o => o[0] === value)?.[1] ?? value;

function settingRow(setting) {
    const values = draft();
    const value = values[setting.key];
    const row = make('div', 'row');
    const label = make('span', 'label', setting.label);
    row.append(label);

    if (setting.hint) {
        const flag = make('span', value !== setting.options[0][0] ? 'flag' : 'flag off', '!');
        flag.title = setting.hint;
        label.append(flag);
    }
    const reference = themes[DefaultThemeId].settings[setting.key];
    if (active !== DefaultThemeId && value !== reference) {
        const difference = make('span', 'difference', '≠ domyślne');
        difference.title = `W themes/default.json: ${optionName(setting, reference)}`;
        label.append(difference);
    }

    const select = make('select', value !== themes[active].settings[setting.key] ? 'changed' : '');
    const options = setting.color ? [...setting.options, [CustomColor, 'Własny…']] : setting.options;
    for (const [id, name] of options) {
        const option = make('option', '', name);
        option.value = id;
        select.append(option);
    }
    const isCustom = setting.color && value.startsWith('#');
    select.value = isCustom ? CustomColor : value;
    select.onchange = () => change(setting.key, select.value === CustomColor ? picker.value : select.value);

    const picker = make('input', 'picker');
    picker.type = 'color';
    picker.value = isCustom ? value : '#888888';
    picker.hidden = !setting.color;
    picker.oninput = () => change(setting.key, picker.value, false);
    picker.onchange = () => render();

    const control = make('div', 'control');
    control.append(select, picker);
    row.append(control);
    if (setting.preview !== 'palette')
        return row;

    const box = make('div');
    box.append(row, palettePreview(value));
    return box;
}

// Fill, text and their contrast for each palette color, in light and dark mode; below 5:1 marked with ⚠
function palettePreview(id) {
    const colors = Palettes[id];
    const box = make('div', 'palette');
    if (colors == null) {
        box.append(make('div', 'note', 'Kolory Bootstrapa bez zmian'));
        return box;
    }

    for (const [mode, background, texts] of [['Tryb jasny', '#ffffff', lightTextColors(colors)], ['Tryb ciemny', '#1c2026', darkTextColors(colors)]]) {
        box.append(make('div', 'mode', mode));
        const fills = make('div', 'swatches'), textRow = make('div', 'swatches');
        textRow.style.background = background;
        fillColors(colors).forEach((fill, i) => {
            const ink = inkOf(fill), k = contrast(fill, ink);
            const swatch = make('div', 'swatch', `${k < MinimumContrast ? '⚠ ' : ''}${k.toFixed(1)}`);
            swatch.style.cssText = `background:${fill};color:${ink}`;
            swatch.title = `${PaletteKeys[i]} ${fill}, tekst ${k.toFixed(1)}:1`;
            fills.append(swatch);
        });
        texts.forEach((text, i) => {
            const k = contrast(text, background);
            const swatch = make('div', 'swatch', `${k < MinimumContrast ? '⚠ ' : ''}${k.toFixed(1)}`);
            swatch.style.color = text;
            swatch.title = `${PaletteKeys[i]} ${text} na ${background}, ${k.toFixed(1)}:1`;
            textRow.append(swatch);
        });
        box.append(fills, textRow);
    }
    return box;
}

function section(sectionDefinition) {
    const details = make('details', 'section');
    details.open = !closedSections.has(sectionDefinition.name);
    details.ontoggle = () => details.open ? closedSections.delete(sectionDefinition.name) : closedSections.add(sectionDefinition.name);
    const summary = make('summary', '', sectionDefinition.name);
    const inner = make('div', 'inner');
    for (const group of sectionDefinition.groups) {
        const rows = group.settings.filter(s => !isHidden(s, draft())).map(settingRow);
        if (rows.length)
            inner.append(make('div', 'group', group.name), ...rows);
    }
    const differences = inner.querySelectorAll('.difference').length;
    if (differences)
        summary.append(make('span', 'difference', `≠ domyślne: ${differences}`));
    details.append(summary, inner);
    return details;
}

// ---------- View ----------
function render() {
    const columns = new Map();
    for (const sectionDefinition of definition.sections) {
        if (!columns.has(sectionDefinition.column))
            columns.set(sectionDefinition.column, make('div', 'column'));
        columns.get(sectionDefinition.column).append(section(sectionDefinition));
    }
    body.replaceChildren(...[...columns.entries()].sort(([a], [b]) => a - b).map(([, column]) => column));

    const ids = Object.keys(themes).sort((a, b) => (b === DefaultThemeId) - (a === DefaultThemeId) || a.localeCompare(b));
    themeButtons.replaceChildren(...ids.map(id => button(themes[id].name, () => { active = id; confirmingSave = false; apply(); },
        `themes/${id}.json`, id === active ? 'theme active' : 'theme')));
    themeName.textContent = `themes/${active}.json${isChanged() ? ' (zmieniony)' : ''}`;

    const changed = isChanged();
    saveButton.disabled = !changed;
    saveButton.textContent = confirmingSave ? 'Na pewno nadpisać themes/default.json?' : 'Zapisz';
    revertButton.disabled = !changed;
    defaultsButton.disabled = JSON.stringify(draft()) === JSON.stringify(themes[DefaultThemeId].settings);
    footerMessage.textContent = message || 'Zmiany idą na żywo do okna Vendo otwartego stąd. Plik dist/ buduje npm run build z themes/default.json.';
    renderStatus();
}

function renderStatus() {
    const error = preview?.error;
    statusLabel.className = error ? 'status error' : 'status';
    statusLabel.title = error ?? '';
    statusLabel.textContent = error ? 'Błąd w źródłach — szczegóły w dymku i w konsoli serwera'
        : appWindow == null ? 'Vendo: niepołączone'
        : appWindow.closed ? 'Vendo: okno zamknięte'
        : acknowledgedHref === preview?.href ? `Vendo: styl na żywo (wersja ${preview.version})`
        : 'Vendo: wysyłam styl…';
}

function change(key, value, rerender = true) {
    draft()[key] = value;
    confirmingSave = false;
    message = '';
    apply(rerender);
}

// Every change goes to the server, which builds the preview stylesheet; the Vendo window reloads only the stylesheet
function apply(rerender = true) {
    if (rerender)
        render();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(sendPreview, PreviewDelayMs);
}

async function sendPreview() {
    const response = await fetch('/api/preview', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: themes[active].name, settings: draft() }) });
    const result = await response.json();
    if (!response.ok) {
        message = `Podgląd: ${result.error}`;
        render();
        return;
    }
    setPreview(result);
}

function setPreview(value) {
    preview = value;
    postToApp();
    renderStatus();
}

async function saveTheme() {
    if (active === DefaultThemeId && !confirmingSave) {
        confirmingSave = true;
        render();
        return;
    }
    confirmingSave = false;
    const theme = { name: themes[active].name, settings: draft() };
    const response = await fetch(`/api/themes/${active}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(theme) });
    if (response.ok) {
        themes[active] = structuredClone(theme);
        delete drafts[active];
        message = `Zapisano themes/${active}.json`;
    }
    else
        message = `Nie zapisano: ${(await response.json()).error}`;
    render();
}

// ---------- Vendo window ----------
// window.open('', name) finds the window opened earlier from this tab, also after a reload of this page;
// a new one is about:blank and gets the address of the application
function openApp() {
    const target = appWindow && !appWindow.closed ? appWindow : window.open('', AppWindowName);
    if (target == null) {
        message = 'Przeglądarka zablokowała nowe okno — zezwól na wyskakujące okna dla tej strony.';
        render();
        return;
    }

    let blank = false;
    try {
        blank = target.location.href === 'about:blank';
    }
    catch { /* ignored - another origin means the application is already loaded */ }
    if (blank)
        target.location.href = AppUrl;
    appWindow = target;
    acknowledgedHref = null;
    target.focus();
    postToApp();
    renderStatus();
}

function postToApp() {
    if (preview != null && appWindow != null && !appWindow.closed)
        appWindow.postMessage({ type: 'vendo-theme', href: preview.href }, AppOrigin);
}

addEventListener('message', event => {
    if (event.origin !== AppOrigin || event.data?.type !== 'vendo-theme-applied')
        return;

    acknowledgedHref = event.data.href;
    renderStatus();
});

// The application may still be loading, so the address goes again until the application confirms it
setInterval(() => {
    if (acknowledgedHref !== preview?.href)
        postToApp();
    renderStatus();
}, ResendMs);

new EventSource('/api/events').onmessage = event => setPreview(JSON.parse(event.data));

apply();
