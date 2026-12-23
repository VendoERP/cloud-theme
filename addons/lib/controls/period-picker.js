// Choice of a period: the arrows move the period by its length, and the caption between them opens ready periods and dates.
//
// A value describes a period like DateTimeRange of Vendo, so "this month" saved today is the current month also in a year:
//   { preset: 'month', offset: 0 }     day, week, month, quarter, year moved by offset units from today
//   { preset: 'ytd' }                  from the start of the year to today, also 'toEndOfYear', 'fromToday', 'toToday', 'all'
//   { from: '2026-01-01', to: null }   own dates, null is no limit
// Dates are texts YYYY-MM-DD in local time, a week starts on Monday.

import { placeMenu } from './common.js';

const UNITS = ['day', 'week', 'month', 'quarter', 'year'];
const MONTHS_OF = { month: 1, quarter: 3, year: 12 };
const MONTH_NAMES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const ROMAN = ['I', 'II', 'III', 'IV'];

// Ready periods in the columns past, current and future, and below a line the periods from today and to today
const COLUMNS = ['Minione', 'Bieżące', 'Przyszłe'];
const UNIT_ROWS = [['yesterday', 'today', 'tomorrow'], ...['week', 'month', 'quarter', 'year'].map(unit => [`${unit}-1`, unit, `${unit}+1`])];
const TODAY_ROWS = [['ytd', 'all', 'toEndOfYear'], ['toToday', null, 'fromToday']];

export const DEFAULT_PRESETS = [...UNIT_ROWS, ...TODAY_ROWS].flat().filter(Boolean);

// short is the name on a phone, where the heading of the column says the rest
const ITEMS = {
    yesterday: { caption: 'Wczoraj', value: { preset: 'day', offset: -1 } },
    today: { caption: 'Dziś', value: { preset: 'day', offset: 0 } },
    tomorrow: { caption: 'Jutro', value: { preset: 'day', offset: 1 } },
    ytd: { caption: 'Od początku roku', value: { preset: 'ytd' } },
    toEndOfYear: { caption: 'Do końca roku', value: { preset: 'toEndOfYear' } },
    toToday: { caption: 'Do dziś', value: { preset: 'toToday' } },
    fromToday: { caption: 'Od dziś', value: { preset: 'fromToday' } },
    all: { caption: 'Cały okres', value: { preset: 'all' } }
};
for (const [unit, name] of [['week', 'tydzień'], ['month', 'miesiąc'], ['quarter', 'kwartał'], ['year', 'rok']]) {
    const short = name[0].toUpperCase() + name.slice(1);
    ITEMS[`${unit}-1`] = { caption: `Poprzedni ${name}`, short, value: { preset: unit, offset: -1 } };
    ITEMS[unit] = { caption: `Ten ${name}`, short, value: { preset: unit, offset: 0 } };
    ITEMS[`${unit}+1`] = { caption: `Następny ${name}`, short, value: { preset: unit, offset: 1 } };
}


// Dates

export function toIso(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Noon, so daylight saving time does not move the day
export function fromIso(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text ?? '');
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12) : null;
}

// A typed date: 2026.10.01, 2026-10-01, 20261001, or with the day first 1.10.2026, 01-10-26, 01102026.
// Returns YYYY-MM-DD, or undefined for a wrong one
function parseDate(text) {
    const value = text.trim();
    // Eight digits with the year first have a month in the middle, and the same digits with the day first would give a year before 1300
    const iso = /^(\d{4})[.\-/ ](\d{1,2})[.\-/ ](\d{1,2})$/.exec(value) ?? /^(\d{4})(0[1-9]|1[0-2])(\d{2})$/.exec(value);
    const local = /^(\d{1,2})[.\-/ ](\d{1,2})[.\-/ ](\d{4}|\d{2})$/.exec(value) ?? /^(\d{2})(\d{2})(\d{4}|\d{2})$/.exec(value);
    if (!iso && !local)
        return undefined;
    const [year, month, day] = iso ? iso.slice(1).map(Number) : [Number(local[3].length === 2 ? `20${local[3]}` : local[3]), Number(local[2]), Number(local[1])];
    const date = new Date(year, month - 1, day, 12);
    return date.getMonth() === month - 1 && date.getDate() === day ? toIso(date) : undefined;
}

export function formatDate(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text ?? '');
    return match ? `${match[1]}.${match[2]}.${match[3]}` : '';
}

function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

function lastDayOfMonth(year, month) {
    return new Date(year, month + 1, 0, 12).getDate();
}

// Moves by months and keeps the end of a month: 31 Jan + 1 month is 28 Feb (29 Feb), 30 Apr as the end of a month is 31 May
function addMonths(date, months, keepMonthEnd) {
    const year = date.getFullYear();
    const month = date.getMonth() + months;
    const last = lastDayOfMonth(year, month);
    const isEnd = date.getDate() === lastDayOfMonth(year, date.getMonth());
    return new Date(year, month, keepMonthEnd && isEnd ? last : Math.min(date.getDate(), last), 12);
}

function startOfWeek(date) {
    return addDays(date, -((date.getDay() + 6) % 7));
}


// Values

export function isValidValue(value) {
    if (!value || typeof value !== 'object')
        return false;
    if (UNITS.includes(value.preset))
        return Number.isInteger(value.offset);
    if (['ytd', 'toEndOfYear', 'fromToday', 'toToday', 'all'].includes(value.preset))
        return true;
    const date = x => x === null || x === undefined || fromIso(x) !== null;
    return value.preset === undefined && date(value.from) && date(value.to);
}

// Dates of a period { from, to }, null is no limit
export function getRange(value, today = new Date()) {
    const now = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
    const offset = value?.offset ?? 0;
    switch (value?.preset) {
        case 'day': {
            const day = toIso(addDays(now, offset));
            return { from: day, to: day };
        }
        case 'week': {
            const start = addDays(startOfWeek(now), offset * 7);
            return { from: toIso(start), to: toIso(addDays(start, 6)) };
        }
        case 'month':
        case 'quarter':
        case 'year': {
            // The first month of the current month, quarter or year, moved by offset such periods
            const size = MONTHS_OF[value.preset];
            const start = new Date(now.getFullYear(), Math.floor(now.getMonth() / size) * size + offset * size, 1, 12);
            const end = new Date(start.getFullYear(), start.getMonth() + size, 0, 12);
            return { from: toIso(start), to: toIso(end) };
        }
        case 'ytd':
            return { from: `${now.getFullYear()}-01-01`, to: toIso(now) };
        case 'toEndOfYear':
            return { from: toIso(now), to: `${now.getFullYear()}-12-31` };
        case 'fromToday':
            return { from: toIso(now), to: null };
        case 'toToday':
            return { from: null, to: toIso(now) };
        case 'all':
            return { from: null, to: null };
        default:
            return { from: value?.from ?? null, to: value?.to ?? null };
    }
}

// Moves a period by step units. A period of the same unit changes its offset, so it stays relative,
// e.g. the current month moved back by a year is { month, offset: -12 }. Other periods become dates
export function shiftValue(value, unit, step, today = new Date()) {
    const preset = value?.preset;
    if (preset === unit)
        return { preset, offset: value.offset + step };
    if (MONTHS_OF[preset] && MONTHS_OF[unit] && MONTHS_OF[unit] % MONTHS_OF[preset] === 0)
        return { preset, offset: value.offset + step * MONTHS_OF[unit] / MONTHS_OF[preset] };
    if (preset === 'day' && unit === 'week')
        return { preset, offset: value.offset + step * 7 };

    const range = getRange(value, today);
    const move = text => {
        const date = fromIso(text);
        if (!date)
            return null;
        if (unit === 'day')
            return toIso(addDays(date, step));
        if (unit === 'week')
            return toIso(addDays(date, step * 7));
        return toIso(addMonths(date, step * MONTHS_OF[unit], true));
    };
    // The end moves on its own, so a whole month stays a whole month
    return { from: move(range.from), to: move(range.to) };
}

// A period moved by its length: a month by a month, a quarter by a quarter, own dates by the number of their months or days.
// A period without a limit has no length, so the result is null
function stepValue(value, step, today) {
    if (UNITS.includes(value.preset))
        return shiftValue(value, value.preset, step, today);
    if (value.preset === 'ytd' || value.preset === 'toEndOfYear')
        return shiftValue(value, 'year', step, today);

    const range = getRange(value, today);
    const from = fromIso(range.from);
    const to = fromIso(range.to);
    if (!from || !to)
        return null;
    if (from.getDate() === 1 && to.getDate() === lastDayOfMonth(to.getFullYear(), to.getMonth())) {
        const months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth() + 1;
        return { from: toIso(addMonths(from, step * months)), to: toIso(addMonths(to, step * months, true)) };
    }
    const days = Math.round((to - from) / 86400000) + 1;
    return { from: toIso(addDays(from, step * days)), to: toIso(addDays(to, step * days)) };
}

// Readable name of a period, like in Vendo: "Ten miesiąc", "Poprzedni rok", "październik 2026", "2026.10.01–10.15"
export function describePeriod(value, today = new Date()) {
    const named = Object.values(ITEMS).find(x => sameValue(x.value, value));
    if (named)
        return named.caption;

    const range = getRange(value, today);
    const start = fromIso(range.from);
    switch (value?.preset) {
        case 'day':
            return formatDate(range.from);
        case 'month':
            return `${MONTH_NAMES[start.getMonth()]} ${start.getFullYear()}`;
        case 'quarter':
            return `${ROMAN[Math.floor(start.getMonth() / 3)]} kwartał ${start.getFullYear()}`;
        case 'year':
            return String(start.getFullYear());
    }
    return describeRange(range);
}

export function describeRange({ from, to }) {
    if (!from && !to)
        return 'Cały okres';
    if (!from)
        return `do ${formatDate(to)}`;
    if (!to)
        return `od ${formatDate(from)}`;
    if (from === to)
        return formatDate(from);
    // A whole month, quarter and year in short, other ranges as dates
    const start = fromIso(from);
    const end = fromIso(to);
    if (start.getDate() === 1 && end.getDate() === lastDayOfMonth(end.getFullYear(), end.getMonth())) {
        if (start.getMonth() === 0 && end.getMonth() === 11 && start.getFullYear() === end.getFullYear())
            return String(start.getFullYear());
        if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear())
            return `${MONTH_NAMES[start.getMonth()]} ${start.getFullYear()}`;
        if (start.getMonth() % 3 === 0 && end.getMonth() === start.getMonth() + 2 && start.getFullYear() === end.getFullYear())
            return `${ROMAN[start.getMonth() / 3]} kwartał ${start.getFullYear()}`;
    }
    return start.getFullYear() === end.getFullYear()
        ? `${formatDate(from)}–${formatDate(to).slice(5)}`
        : `${formatDate(from)}–${formatDate(to)}`;
}

// Exact dates for a tooltip, and an empty text for a period without limits
function daysOf({ from, to }) {
    if (!from && !to)
        return '';
    return from === to ? formatDate(from) : `${formatDate(from) || '…'} – ${formatDate(to) || '…'}`;
}

function sameValue(a, b) {
    return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}


// Component

/**
 * Creates the control in the element host.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {object} [options.value] initial value, { preset: 'month', offset: 0 } by default
 * @param {string[]} [options.presets] ready periods, DEFAULT_PRESETS by default
 * @param {(value, range) => void} [options.onChange] called after every change by the user
 * @param {() => Date} [options.today] the current date, e.g. for tests
 */
export function createPeriodPicker(host, options = {}) {
    const presets = (options.presets ?? DEFAULT_PRESETS).filter(key => ITEMS[key]);
    const today = options.today ?? (() => new Date());
    let value = isValidValue(options.value) ? options.value : { preset: 'month', offset: 0 };

    const root = document.createElement('div');
    root.className = 'period';
    const dateField = (name, caption) => `
        <div class="field">
            <label>${caption}</label>
            <div class="input-group">
                <input class="input" data-date="${name}" inputmode="numeric" autocomplete="off" placeholder="rrrr.mm.dd" aria-label="Data ${caption.toLowerCase()}">
                <button type="button" class="calendar" data-calendar="${name}" tabindex="-1" aria-label="Kalendarz"></button>
                <input type="date" data-picker="${name}" max="9999-12-31" tabindex="-1" aria-hidden="true">
            </div>
        </div>`;
    // An empty cell keeps the columns when the add-on leaves a period out
    const presetButton = key => {
        if (!presets.includes(key))
            return '<span></span>';
        const { caption, short } = ITEMS[key];
        return `<button type="button" class="menu-item" data-key="${key}" aria-label="${caption}">${short ? `<span class="long">${caption}</span><span class="short">${short}</span>` : caption}</button>`;
    };
    root.innerHTML = `
        <div class="stepper" role="group" aria-label="Okres">
            <button type="button" data-step="-1" aria-label="Poprzedni okres"></button>
            <button type="button" class="period-caption" aria-haspopup="dialog" aria-expanded="false"></button>
            <button type="button" data-step="1" aria-label="Następny okres"></button>
        </div>
        <div class="menu period-menu" role="dialog" aria-label="Wybór okresu" hidden>
            <div class="period-presets">
                ${COLUMNS.map(x => `<div class="menu-group">${x}</div>`).join('')}
                ${[UNIT_ROWS, TODAY_ROWS].map(rows => rows.filter(row => row.some(key => presets.includes(key))).flat().map(presetButton).join('')).filter(Boolean).join('<hr>')}
            </div>
            <div class="period-dates">${dateField('from', 'Od')}${dateField('to', 'Do')}</div>
        </div>`;
    host.appendChild(root);

    const caption = root.querySelector('.period-caption');
    const menu = root.querySelector('.menu');
    const buttons = [...menu.querySelectorAll('[data-key]')];
    const steps = [...root.querySelectorAll('[data-step]')];
    const dates = Object.fromEntries(['from', 'to'].map(name => [name, menu.querySelector(`[data-date="${name}"]`)]));

    const render = () => {
        const range = getRange(value, today());
        caption.textContent = describeRange(range);
        const name = describePeriod(value, today());
        const days = daysOf(range);
        caption.title = days && name !== caption.textContent ? `${name}: ${days}` : days || name;
        for (const button of steps)
            button.disabled = !stepValue(value, Number(button.dataset.step), today());
        for (const button of buttons) {
            const preset = ITEMS[button.dataset.key].value;
            button.classList.toggle('selected', sameValue(preset, value));
            button.title = daysOf(getRange(preset, today())) || 'Nieskończoność';
        }
        for (const [name, input] of Object.entries(dates)) {
            input.value = formatDate(range[name]);
            input.closest('.field').classList.remove('invalid');
            menu.querySelector(`[data-picker="${name}"]`).value = range[name] ?? '';
        }
    };

    const commit = next => {
        const changed = !sameValue(next, value);
        value = next;
        render();
        if (changed)
            options.onChange?.(value, getRange(value, today()));
    };

    // A date changed by hand gives an own range, and the end cannot be before the start
    const setDate = (name, text) => {
        const date = text ? parseDate(text) : null;
        if (date === undefined) {
            dates[name].closest('.field').classList.add('invalid');
            return false;
        }
        const current = getRange(value, today());
        if (date === current[name]) {
            render();
            return true;
        }
        const range = { ...current, [name]: date };
        if (range.from && range.to && range.from > range.to)
            range[name === 'from' ? 'to' : 'from'] = date;
        commit(range);
        return true;
    };

    // A row can have empty cells, so a vertical arrow takes the button with the nearest column
    const nearestButton = (button, key) => {
        const direction = { ArrowDown: 1, ArrowUp: -1 }[key];
        const below = buttons.filter(x => direction * (x.offsetTop - button.offsetTop) > 0);
        const row = direction * Math.min(...below.map(x => direction * x.offsetTop));
        const distance = x => Math.abs(x.offsetLeft - button.offsetLeft);
        return below.filter(x => x.offsetTop === row).sort((a, b) => distance(a) - distance(b))[0];
    };

    const open = () => {
        render();
        menu.hidden = false;
        caption.setAttribute('aria-expanded', 'true');
        placeMenu(menu, root);
        (buttons.find(x => x.classList.contains('selected')) ?? buttons[0] ?? dates.from).focus();
        document.addEventListener('pointerdown', onOutside, true);
    };
    const close = focusCaption => {
        if (menu.hidden)
            return;
        menu.hidden = true;
        caption.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', onOutside, true);
        if (focusCaption)
            caption.focus();
    };
    const onOutside = e => {
        if (!root.contains(e.target))
            close(false);
    };

    caption.addEventListener('click', () => menu.hidden ? open() : close(true));
    caption.addEventListener('keydown', e => {
        if (e.key !== 'ArrowDown')
            return;
        e.preventDefault();
        open();
    });
    for (const button of steps)
        button.addEventListener('click', () => commit(stepValue(value, Number(button.dataset.step), today())));

    menu.addEventListener('click', e => {
        const item = e.target.closest('[data-key]');
        if (item) {
            close(true);
            commit({ ...ITEMS[item.dataset.key].value });
            return;
        }
        // The calendar of the browser opens at its hidden field
        const calendar = e.target.closest('[data-calendar]');
        if (calendar)
            menu.querySelector(`[data-picker="${calendar.dataset.calendar}"]`).showPicker();
    });
    menu.addEventListener('change', e => {
        const name = e.target.dataset.date ?? e.target.dataset.picker;
        if (name)
            setDate(name, e.target.value);
    });
    menu.addEventListener('keydown', e => {
        const index = buttons.indexOf(document.activeElement);
        if (e.key === 'Escape') {
            e.preventDefault();
            close(true);
        } else if (e.key === 'Enter' && e.target.dataset.date) {
            e.preventDefault();
            if (setDate(e.target.dataset.date, e.target.value))
                close(true);
        } else if (e.key.startsWith('Arrow') && index >= 0) {
            e.preventDefault();
            const next = { ArrowRight: buttons[index + 1], ArrowLeft: buttons[index - 1] }[e.key] ?? nearestButton(buttons[index], e.key);
            next?.focus();
        }
    });

    render();

    return {
        element: root,
        getValue: () => value,
        getRange: () => getRange(value, today()),
        describe: () => describePeriod(value, today()),
        // Sets the value without onChange
        setValue(next) {
            if (isValidValue(next)) {
                value = next;
                render();
            }
        },
        // Moves the period by step units and calls onChange
        shift(unit, step) {
            commit(shiftValue(value, unit, step, today()));
        },
        destroy() {
            close(false);
            root.remove();
        }
    };
}
