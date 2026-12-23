// Turns theme settings into CSS variables, one set for light mode and one for dark mode.
// variables.css already holds the values of BaseSettings, so the result contains only what differs from them.

export const PaletteKeys = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'];

// [id, light colors, dark colors]; without dark colors the light ones are brightened for dark mode.
// Sources: Bootswatch 5.3.3 (MIT), Catppuccin, Dracula/Alucard, Nord, Solarized, Material (MUI), Fluent 2
export const Palettes = {
    bootstrap: null,
    minty: [['#78c2ad', '#f3969a', '#56cc9d', '#6cc3d5', '#ffce67', '#ff7851']],
    catppuccin: [['#1e66f5', '#7c7f93', '#40a02b', '#04a5e5', '#df8e1d', '#d20f39'], ['#89b4fa', '#9399b2', '#a6e3a1', '#89dceb', '#f9e2af', '#f38ba8']],
    nord: [['#5e81ac', '#4c566a', '#6f8f4e', '#4c8b9a', '#c9a35a', '#bf616a'], ['#88c0d0', '#81a1c1', '#a3be8c', '#8fbcbb', '#ebcb8b', '#bf616a']],
    quartz: [['#e83283', '#a991d4', '#41d7a7', '#39cbfb', '#ffc107', '#fd7e14']],
    vapor: [['#6f42c1', '#ea39b8', '#3cf281', '#1ba2f6', '#ffc107', '#e44c55']],
    dracula: [['#644ac9', '#635d97', '#14710a', '#036a96', '#846e15', '#cb3a2a'], ['#bd93f9', '#6272a4', '#50fa7b', '#8be9fd', '#f1fa8c', '#ff5555']],
    flatly: [['#2c3e50', '#95a5a6', '#18bc9c', '#3498db', '#f39c12', '#e74c3c']],
    cosmo: [['#2780e3', '#373a3c', '#3fb618', '#9954bb', '#ffb020', '#ff0039']],
    pulse: [['#593196', '#a991d4', '#13b955', '#009cdc', '#efa31d', '#fc3939']],
    united: [['#e95420', '#aea79f', '#38b44a', '#17a2b8', '#efb73e', '#df382c']],
    solar: [['#b58900', '#839496', '#2aa198', '#268bd2', '#cb4b16', '#d33682']],
    material: [['#1976d2', '#9c27b0', '#2e7d32', '#0288d1', '#ed6c02', '#d32f2f'], ['#90caf9', '#ce93d8', '#66bb6a', '#29b6f6', '#ffa726', '#f44336']],
    fluent: [['#0f6cbd', '#616161', '#107c10', '#0078d4', '#bc4b09', '#c50f1f'], ['#479ef5', '#adadad', '#54b054', '#62abf5', '#f7a56a', '#dc626d']],
};

// Every color used as text keeps at least 5:1 against its background, badge text at least 7:1
export const MinimumContrast = 5;
const BadgeContrast = 7;
const Ink = '#1f2633';

const channels = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
export const mix = (color, other, amount) => '#' + channels(color).map((v, i) => Math.round(v + (channels(other)[i] - v) * amount).toString(16).padStart(2, '0')).join('');
const luminance = color => {
    const [r, g, b] = channels(color).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b;
};
export const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const ensureContrast = (color, background, toward, minimum = MinimumContrast) => {
    let result = color;
    for (let t = .02; t <= 1 && contrast(result, background) < minimum; t += .02)
        result = mix(color, toward, t);
    return result;
};
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return `${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}`; };

// Fill: the original color when white or dark text on it reaches the contrast, otherwise darkened under white text
export const inkOf = color => contrast(color, '#ffffff') >= MinimumContrast ? '#ffffff' : Ink;
export const fillColors = ([light]) => light.map(c => contrast(c, '#ffffff') >= MinimumContrast || contrast(c, Ink) >= MinimumContrast ? c : ensureContrast(c, '#ffffff', '#000000'));
export const lightTextColors = ([light]) => light.map(c => ensureContrast(c, '#eef1f5', '#000000'));
export const darkTextColors = ([light, dark]) => (dark ?? light.map(c => luminance(c) < .25 ? mix(c, '#ffffff', .4) : c)).map(c => ensureContrast(c, '#23272e', '#ffffff'));
const subtleBackground = (color, dark) => dark ? mix(color, '#000000', .78) : mix(color, '#ffffff', .82);
const emphasis = (color, dark) => dark ? '#ffffff' : ensureContrast(mix(color, '#000000', .45), subtleBackground(color, false), '#000000', BadgeContrast);

// Values that variables.css already sets
export const BaseSettings = {
    'menu-background': 'glow', ribbon: 'flat', 'form-tabs': 'pills', 'row-height': '34', selection: 'standard', fields: 'standard',
    digits: 'proportional', font: 'system', 'column-header': 'standard', 'app-background': 'standard', 'list-search': 'full-width',
    'window-tabs': 'pills', 'inactive-tabs': 'lighter', 'menu-search': 'standard', account: 'standard', filters: 'lighter',
    'phone-list-background': 'white', 'form-background': 'none', 'form-background-mode': 'both', 'glow-color': 'cyan', 'window-title': 'badge',
    radius: 'medium', 'group-title-style': 'line', 'subgroup-title-style': 'gray-bar', 'group-title-text': 'bold', 'subgroup-title-text': 'bold',
    'column-title-text': 'bold', 'group-title-size': '14', 'subgroup-title-size': '14', 'column-title-size': '14', 'group-title-gap': '4',
    'subgroup-title-gap': '0', 'group-title-mark': 'dash', 'subgroup-title-mark': 'none', 'field-height': '30', 'field-gap': '34',
    'field-border': 'default', 'field-fill': 'default', 'column-header-height': '38', 'list-header-radius': '8', 'list-style': 'bar', 'row-hover': 'default',
    'row-selected-color': 'gray', 'menu-item-color': 'light', palette: 'cosmo', 'multiline-rows': '3', 'tile-min-width': '180',
    'tile-gap': '16', 'card-gap': '16', 'app-colors': 'standard', 'text-colors': 'standard', 'radius-scale': 'standard', shadows: 'standard',
    'workspace-spacing': 'standard', 'menu-line': 'standard', 'top-bar': 'standard', 'tab-strips': 'standard', 'column-header-bar': 'standard',
    'list-search-size': 'standard', 'row-avatars': 'standard', badges: 'standard', 'field-style': 'standard', 'group-bars': 'standard',
    'toggle-style': 'standard', 'micro-interactions': 'standard', 'focus-ring': 'standard',
    panels: 'standard', 'ribbon-icons': 'standard', 'section-titles': 'standard', 'toggle-text': 'standard', 'tab-scrollbar': 'standard',
    'lone-field': 'standard', 'filters-animation': 'standard',
};

// [light, dark] of the color presets; "default" leaves the variable of variables.css
export const ColorPresets = {
    'field-border': { light: ['#e4e8ee', '#2d333c'], dark: ['#8a94a6', '#6b7484'], blue: ['#c4d3ea', '#34425a'] },
    'field-fill': { gray: ['#f8f9fb', '#1b1f25'], blue: ['#f6f9fe', '#182030'] },
    'row-hover': { blue: ['#f1f5fc', '#1d2430'], warm: ['#f5f3ef', '#221f1a'], strong: ['#eceff3', '#262a31'] },
    'row-selected-color': { blue: ['#dbe6f7', '#26354d'], gray: ['#e9ecf0', '#2a2f37'], yellow: ['#fff4d1', '#3a3320'] },
};

const Surface = 'var(--p-surface)';
const PrimaryTint = 'color-mix(in srgb, var(--bs-primary) 9%, var(--p-surface))';
const PackageTrack = 'color-mix(in srgb, var(--p-track) 72%, var(--p-border-strong))';
const FormBackgrounds = {
    'light-gray': 'var(--p-surface-2)',
    'glow-left': 'radial-gradient(ellipse 100% 100% at 0% 0%, color-mix(in srgb, var(--p-glow) 16%, var(--p-surface)) 0%, color-mix(in srgb, var(--p-glow) 8%, var(--p-surface)) 35%, color-mix(in srgb, var(--p-glow) 3%, var(--p-surface)) 70%, var(--p-surface) 100%)',
    'glow-right': 'radial-gradient(ellipse 100% 100% at 100% 0%, color-mix(in srgb, var(--p-glow) 16%, var(--p-surface)) 0%, color-mix(in srgb, var(--p-glow) 8%, var(--p-surface)) 35%, color-mix(in srgb, var(--p-glow) 3%, var(--p-surface)) 70%, var(--p-surface) 100%)',
    haze: 'radial-gradient(110% 40% at 8% 0%, color-mix(in srgb, var(--p-glow) 9%, transparent), transparent 70%), radial-gradient(95% 40% at 100% 45%, color-mix(in srgb, var(--bs-info) 7%, transparent), transparent 70%), radial-gradient(105% 40% at 10% 100%, color-mix(in srgb, var(--p-glow) 7%, transparent), transparent 70%), var(--p-surface-2)',
    mesh: 'radial-gradient(40% 32% at 34% 44% in oklab, color-mix(in oklab, var(--p-surface) 75%, transparent) 0%, color-mix(in oklab, var(--p-surface) 41%, transparent) 35%, transparent 70%), radial-gradient(40% 40% at 45% 64% in oklab, color-mix(in oklab, var(--p-surface) 89%, transparent) 0%, color-mix(in oklab, var(--p-surface) 49%, transparent) 35%, transparent 70%), radial-gradient(32% 39% at 44% 42% in oklab, color-mix(in oklab, var(--p-surface) 85%, transparent) 0%, color-mix(in oklab, var(--p-surface) 47%, transparent) 35%, transparent 70%), radial-gradient(30% 30% at 76% 13% in oklab, color-mix(in oklab, var(--p-surface) 87%, transparent) 0%, color-mix(in oklab, var(--p-surface) 48%, transparent) 35%, transparent 70%), radial-gradient(36% 46% at 20% 45% in oklab, color-mix(in oklab, var(--p-surface) 90%, transparent) 0%, color-mix(in oklab, var(--p-surface) 50%, transparent) 35%, transparent 70%), radial-gradient(42% 43% at 18% 33% in oklab, color-mix(in oklab, var(--p-surface) 88%, transparent) 0%, color-mix(in oklab, var(--p-surface) 48%, transparent) 35%, transparent 70%), radial-gradient(40% 44% at 75% 67% in oklab, color-mix(in oklab, var(--p-surface) 77%, transparent) 0%, color-mix(in oklab, var(--p-surface) 42%, transparent) 35%, transparent 70%), radial-gradient(29% 33% at 5% 83% in oklab, color-mix(in oklab, var(--p-surface) 79%, transparent) 0%, color-mix(in oklab, var(--p-surface) 43%, transparent) 35%, transparent 70%), radial-gradient(41% 45% at 64% 93% in oklab, color-mix(in oklab, var(--p-text) calc(2.9% * var(--p-mesh-k, 1)), transparent) 0%, color-mix(in oklab, var(--p-text) calc(1.6% * var(--p-mesh-k, 1)), transparent) 35%, transparent 70%), radial-gradient(39% 41% at 69% 19% in oklab, color-mix(in oklab, var(--p-text) calc(2.9% * var(--p-mesh-k, 1)), transparent) 0%, color-mix(in oklab, var(--p-text) calc(1.6% * var(--p-mesh-k, 1)), transparent) 35%, transparent 70%), radial-gradient(46% 47% at 76% 20% in oklab, color-mix(in oklab, var(--bs-primary) calc(6.8% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, var(--bs-primary) calc(6.8% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), radial-gradient(49% 55% at 10% 90% in oklab, color-mix(in oklab, var(--bs-primary) calc(6.8% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, var(--bs-primary) calc(6.8% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), radial-gradient(40% 49% at 2% 56% in oklab, color-mix(in oklab, color-mix(in srgb, var(--bs-primary) 45%, #8b5cf6) calc(6.8% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, color-mix(in srgb, var(--bs-primary) 45%, #8b5cf6) calc(6.8% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), radial-gradient(48% 43% at 63% 71% in oklab, color-mix(in oklab, color-mix(in srgb, var(--bs-primary) 45%, #8b5cf6) calc(6.8% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, color-mix(in srgb, var(--bs-primary) 45%, #8b5cf6) calc(6.8% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), radial-gradient(47% 61% at 46% 79% in oklab, color-mix(in oklab, var(--bs-warning) calc(0.88% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, var(--bs-warning) calc(0.88% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), radial-gradient(37% 48% at 45% 91% in oklab, color-mix(in oklab, var(--bs-warning) calc(0.88% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, var(--bs-warning) calc(0.88% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), radial-gradient(54% 46% at 31% 8% in oklab, color-mix(in oklab, var(--bs-warning) calc(2.2% * var(--p-mesh-k, 1)), var(--p-surface)) 0%, color-mix(in oklab, var(--bs-warning) calc(2.2% * var(--p-mesh-k, 1)), transparent) 30%, transparent 68%), var(--p-surface)',
};
const GlowColors = {
    accent: 'var(--bs-primary)', sea: 'var(--bs-info)', mint: 'var(--bs-success)', lavender: 'color-mix(in srgb, var(--bs-primary) 45%, #8b5cf6)',
    amber: 'var(--bs-warning)', peach: 'color-mix(in srgb, var(--bs-danger) 45%, var(--bs-warning))', graphite: 'var(--bs-secondary)',
};
const WindowTitles = {
    plain: { '--p-wt-bg': 'transparent', '--p-wt-bd': 'transparent' },
    'accent-badge': { '--p-wt-bg': PrimaryTint, '--p-wt-bd': 'color-mix(in srgb, var(--bs-primary) 35%, var(--p-border))', '--p-wt-fg': 'var(--p-active-text)' },
    'accent-text': { '--p-wt-bg': 'transparent', '--p-wt-bd': 'transparent', '--p-wt-fg': 'var(--p-active-text)' },
    'gray-background': { '--p-wt-bg': 'var(--p-track)', '--p-wt-bd': 'transparent' },
};
const Radii = { small: '4px', large: '12px', none: '0px' };
const Numbers = { 'multiline-rows': ['--p-wiel-lines', ''], 'tile-min-width': ['--p-kafelki-min', 'px'], 'tile-gap': ['--p-kafelki-gap', 'px'], 'card-gap': ['--p-fiszki-gap', 'px'] };
const SearchIcon = color => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='${color}' stroke-width='1.6' stroke-linecap='round'%3E%3Ccircle cx='7' cy='7' r='4.8'/%3E%3Cpath d='M10.6 10.6 14 14'/%3E%3C/svg%3E")`;

const pixels = name => value => ({ light: { [name]: value + 'px' } });
const lightWeight = { '--p-pill-weight': '400', '--p-pill-on-weight': '400' };
const isFormBackgroundOn = s => s['form-background'] !== 'none';
const isFormBackgroundDarkOnly = s => isFormBackgroundOn(s) && s['form-background-mode'] === 'dark-only';

// The form background package: the same rules get other values, e.g. white lists on the tinted form
const formBackground = value => ({
    light: {
        '--p-form-bg': FormBackgrounds[value],
        '--p-form-attach': value === 'light-gray' ? 'scroll' : 'fixed', '--p-form-fade': value === 'light-gray' ? 'var(--p-surface-2)' : Surface,
        '--p-wall': Surface,
        '--p-form-pane': 'transparent', '--p-track-bg': PackageTrack, '--p-track-ring': 'inset 0 0 0 1px var(--p-border)',
        '--p-pill-shadow': '0 1px 2px rgba(16, 24, 40, .12)', '--p-seg-track': PackageTrack, '--p-grp-line': 'var(--p-border-strong)',
        '--p-filters-bg': 'transparent', '--p-filters-fade': 'var(--p-surface-2)',
        '--p-frame-wall': 'transparent', '--p-sub-card-bg': 'transparent',
    },
    dark: { '--p-seg-track': PackageTrack },
});

const letterCase = (prefix, value) => ({ light: { [`--p-${prefix}-case`]: value.startsWith('caps') ? 'uppercase' : 'none', [`--p-${prefix}-weight`]: value === 'caps-bold' || value === 'bold' ? '600' : '400' } });

// Title style of a group or subgroup: a bar, or a title with a line that is stronger where the form background is on
const titleStyle = (prefix, value, settings) => value === 'gray-bar' || value === 'blue-bar'
    ? { light: { [`--p-${prefix}-bg`]: value === 'gray-bar' ? 'var(--p-surface-2)' : PrimaryTint, [`--p-${prefix}-line`]: 'transparent', [`--p-${prefix}-belka`]: '1' } }
    : value === 'none' || value === 'accent-line' || !isFormBackgroundOn(settings)
        ? { light: { [`--p-${prefix}-bg`]: 'transparent', [`--p-${prefix}-belka`]: '0', [`--p-${prefix}-line`]: value === 'none' ? 'transparent' : value === 'accent-line' ? 'var(--bs-primary)' : 'var(--p-line)' } }
        : { light: { [`--p-${prefix}-bg`]: 'transparent', [`--p-${prefix}-belka`]: '0', [`--p-${prefix}-line`]: isFormBackgroundDarkOnly(settings) ? 'var(--p-line)' : 'var(--p-border-strong)' },
            dark: { [`--p-${prefix}-line`]: 'var(--p-border-strong)' } };

const color = (variable, key) => value => {
    if (value.startsWith('#'))
        return { light: { [variable]: value }, dark: { [variable]: value } };

    const preset = ColorPresets[key][value];
    return preset ? { light: { [variable]: preset[0] }, dark: { [variable]: preset[1] } } : {};
};

function palette(value) {
    const colors = Palettes[value];
    if (colors == null)
        return {};

    const block = (fills, texts, dark) => {
        const variables = {};
        PaletteKeys.forEach((key, i) => {
            const fill = fills[i], text = texts[i];
            Object.assign(variables, {
                [`--bs-${key}`]: fill, [`--bs-${key}-rgb`]: rgb(text), [`--p-ink-${key}`]: inkOf(fill), [`--p-fill-${key}`]: rgb(fill),
                [`--bs-${key}-text-emphasis`]: emphasis(fill, dark), [`--bs-${key}-bg-subtle`]: subtleBackground(fill, dark),
                [`--bs-${key}-border-subtle`]: dark ? mix(fill, '#000000', .55) : mix(fill, '#ffffff', .6),
            });
        });
        return Object.assign(variables, {
            '--bs-link-color': 'rgb(var(--bs-primary-rgb))', '--bs-link-color-rgb': 'var(--bs-primary-rgb)',
            '--p-active-text': dark ? mix(texts[0], '#ffffff', .2) : mix(fills[0], '#000000', .2),
            '--bs-blue': texts[0], '--bs-green': texts[2], '--bs-cyan': texts[3], '--bs-yellow': texts[4], '--bs-red': texts[5],
            '--bs-orange': mix(texts[4], texts[5], .5), '--bs-teal': mix(texts[2], texts[3], .5), '--bs-indigo': mix(texts[0], '#6610f2', .45),
            '--bs-purple': mix(texts[0], texts[5], .45), '--bs-pink': mix(texts[5], '#ffffff', .3), '--bs-gray': texts[1],
        });
    };
    return { light: block(fillColors(colors), lightTextColors(colors), false), dark: block(fillColors(colors), darkTextColors(colors), true) };
}

// Options of the select settings that change variables; the option of BaseSettings changes nothing
const VariantSettings = {
    'menu-background': { glow: {}, plain: { light: { '--p-side-bg': 'var(--p-sidebar)' } },
        'cool-gray': { light: { '--p-side-bg': 'var(--p-track)' }, dark: { '--p-side-bg': 'var(--p-app-bg)' } },
        white: { light: { '--p-side-bg': Surface } }, gray: { light: { '--p-side-bg': 'var(--p-surface-2)' } } },
    ribbon: { flat: {}, compact: { light: { '--p-rb-k': '1' } } },
    'form-tabs': { pills: {},
        underline: { light: { '--p-track-bg': 'transparent', '--p-track-fade': 'var(--p-form-fade)', '--p-track-pad': '0px', '--p-pill-on-bg': 'transparent', '--p-pill-shadow': 'inset 0 -2px 0 var(--bs-primary)',
            '--p-pill-on-fg': 'var(--p-active-text)', '--p-pill-r': '0px',
            '--p-kind-off-fg': 'var(--p-tab-inactive)', '--p-kind-on-bg': 'transparent', '--p-kind-on-fg': 'var(--p-active-text)',
            '--p-tabs-ring': 'none' } },
        'gray-pills': { light: { '--p-track-bg': 'transparent', '--p-track-fade': 'var(--p-form-fade)', '--p-pill-on-bg': 'color-mix(in srgb, var(--p-text) 8%, transparent)' } } },
    'row-height': { 37: pixels('--p-row-h')(37), 34: {}, 36: pixels('--p-row-h')(36), 32: pixels('--p-row-h')(32), 40: pixels('--p-row-h')(40) },
    // Field without a neighbour: flags read by @container style() in roles.css, so "standard" leaves the framework grid as it is.
    // --p-solo hides the empty column of a hidden field, --p-solo-grow spreads its space over the other columns of the row.
    'lone-field': { standard: {}, 'close-up': { light: { '--p-solo': '1' } }, proportional: { light: { '--p-solo': '1', '--p-solo-grow': '1' } } },
    selection: { standard: {},
        blue: { light: { '--p-active-bg': '#e4ebf8', '--p-row-active-hover': '#dae3f5' }, dark: { '--p-active-bg': '#23314a', '--p-row-active-hover': '#2a3a56' } },
        neutral: { light: { '--p-active-bg': '#e6e7e9', '--p-row-active-hover': '#dddfe2' }, dark: { '--p-active-bg': '#2c2f35', '--p-row-active-hover': '#33363d' } } },
    fields: { standard: {},
        'solid-border': { light: { '--p-field-r': '6px', '--p-field-ring': 'inset 0 0 0 1px var(--p-focus)' } },
        'dark-border': { light: { '--p-field-bd': '#7e838b', '--p-field-ring': 'inset 0 0 0 1px var(--p-focus)' }, dark: { '--p-field-bd': '#80858e' } } },
    digits: { proportional: {}, tabular: { light: { '--p-num': 'tabular-nums' } } },
    font: { inter: { light: { '--p-font': 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' } },
        segoe: { light: { '--p-font': '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif', '--p-rb-desc': '2px' } }, system: {} },
    'column-header': { standard: {},
        // Without a bar there is no end to cap, so the header line stops before the scrollbar like the row lines.
        // The edge takes the header color, because a transparent top border shows the rows scrolled under the header
        'no-background': { light: { '--p-belt-bg': Surface, '--p-belt-r': '0px', '--p-belt-edge': Surface, '--p-belt-line': 'var(--p-border-strong)',
            '--p-belt-alone-edge': Surface, '--p-belt-alone-r': '0px',
            '--p-belt-cap': 'none' } },
        zebra: { light: { '--p-row-zebra': 'var(--p-app-bg)', '--p-row-line': 'transparent', '--p-row-r': '0px' }, dark: { '--p-row-zebra': 'color-mix(in srgb, var(--p-surface), #fff 3%)' } },
        'lines-and-stripes': { light: { '--p-row-zebra': 'var(--p-app-bg)', '--p-row-r': '0px' }, dark: { '--p-row-zebra': 'color-mix(in srgb, var(--p-surface), #fff 3%)' } } },
    'app-background': { standard: {},
        light: { light: { '--p-app-bg': '#f8f9fa', '--p-surface-2': '#fafbfb', '--p-border': '#e2e3e6', '--p-line': '#ebecee' },
            dark: { '--p-app-bg': '#17191c', '--p-surface-2': '#191b1f', '--p-border': '#2e3036', '--p-line': '#26282d' } },
        muted: { light: { '--p-app-bg': '#f3f4f6', '--p-surface-2': '#f7f8f9', '--p-border': '#e2e3e6', '--p-line': '#ebecee' },
            dark: { '--p-app-bg': '#111316', '--p-surface-2': '#17191c', '--p-border': '#2e3036', '--p-line': '#26282d' } },
        cool: { light: { '--p-app-bg': 'color-mix(in srgb, var(--bs-primary) 3%, #f3f4f6)', '--p-surface-2': 'color-mix(in srgb, var(--bs-primary) 2%, #f8f9fa)',
            '--p-border': 'color-mix(in srgb, var(--bs-primary) 5%, #e2e3e6)', '--p-line': 'color-mix(in srgb, var(--bs-primary) 4%, #ebecee)' },
        dark: { '--p-app-bg': 'color-mix(in srgb, var(--bs-primary) 4%, #101215)', '--p-surface-2': 'color-mix(in srgb, var(--bs-primary) 3%, #16181b)',
            '--p-border': 'color-mix(in srgb, var(--bs-primary) 6%, #2e3036)', '--p-line': 'color-mix(in srgb, var(--bs-primary) 5%, #26282d)' } },
        framed: { light: { '--p-app-bg': '#fafbfc', '--p-surface-2': '#f6f8fa', '--p-border': '#d9dde2', '--p-line': '#e9ecef' },
            dark: { '--p-app-bg': '#16181b', '--p-surface-2': '#191b1f', '--p-border': '#383b42', '--p-line': '#2a2d32' } } },
    'list-search': { 'full-width': {}, narrow: { light: { '--p-search-w': 'min(100%, 360px)' } } },
    // A card: one border around the list pane, a square header bar and square rows, the pane keeps the height of its rows
    'list-style': { bar: {},
        card: { light: { '--p-list-bw': '1px', '--p-list-r': 'var(--p-r-card)', '--p-list-bg': Surface, '--p-list-grow': '0',
            '--p-belt-bg': Surface, '--p-belt-edge': 'var(--p-belt-bg)', '--p-belt-r': '0px', '--p-row-r': '0px',
            '--p-list-pas': 'linear-gradient(var(--p-border), var(--p-border)), linear-gradient(var(--p-belt-bg), var(--p-belt-bg))',
            '--p-belt-cap': 'none', '--p-pick-h': '100%' } } },
    // Window tabs and the top bar tabs: text over the whole bar height, the active one with a 2 px primary line
    'window-tabs': { pills: {},
        underline: { light: { '--p-btab-r': '0px', '--p-btab-h': 'auto', '--p-btab-self': 'stretch', '--p-btab-bar-py': '0px', '--p-btab-hover-bg': 'transparent',
            '--p-btab-hover-line': 'inset 0 -2px 0 var(--p-border-strong)', '--p-btab-on-bg': 'transparent', '--p-btab-on-fg': 'var(--p-text)',
            '--p-btab-on-w': '500', '--p-btab-line': 'inset 0 -2px 0 var(--bs-primary)',
            '--p-wtab-h': '36px', '--p-wtab-bw': '0px', '--p-wtab-on-w': '500', '--p-wtab-line': 'inset 0 -2px 0 var(--bs-primary)',
            '--p-wtab-hover-line': 'inset 0 -2px 0 var(--p-border-strong)', '--p-wtab-x-on': '1', '--p-wtab-x-pe': 'auto',
            '--p-btab-px': '12px', '--p-wtab-on-fg': 'var(--p-text)', '--p-wtab-pl': '12px', '--p-wtab-x-d': 'inline-flex', '--p-wtab-x-c': 'center',
            '--p-wtab-x-w': '24px', '--p-wtab-x-ml': '4px', '--p-wtab-x-pad': '0px', '--p-wtab-plain': '1' } } },
    'inactive-tabs': { muted: { light: { '--p-tab-inactive': 'var(--p-muted)' }, dark: { '--p-tab-inactive': 'var(--p-muted)' } }, lighter: {},
        'lighter-regular': { light: lightWeight },
        'light-regular': { light: { '--p-tab-inactive': '#6e7279', ...lightWeight }, dark: { '--p-tab-inactive': '#81848b' } },
        'very-light-regular': { light: { '--p-tab-inactive': '#81848a', ...lightWeight }, dark: { '--p-tab-inactive': '#6f7378' } } },
    'menu-search': { standard: {},
        transparent: { light: { '--p-ms-bg': 'transparent', '--p-ms-bd': 'var(--p-border)' } },
        filled: { light: { '--p-ms-bg': 'color-mix(in srgb, var(--p-text) 5%, transparent)', '--p-ms-bd': 'transparent' } },
        pill: { light: { '--p-ms-bg': 'color-mix(in srgb, var(--p-text) 5%, transparent)', '--p-ms-bd': 'transparent', '--p-ms-r': '999px' } } },
    account: { standard: {},
        persona: { light: { '--p-acc-bd': 'transparent', '--p-acc-bd-h': 'transparent', '--p-acc-bg': 'transparent', '--p-acc-bg-h': 'var(--p-hover)',
            '--p-acc-shadow': 'none', '--p-acc-shadow-h': 'none', '--p-acc-img-r': '50%' } },
        filled: { light: { '--p-acc-bd': 'transparent', '--p-acc-bd-h': 'transparent', '--p-acc-bg': 'color-mix(in srgb, var(--p-text) 5%, transparent)',
            '--p-acc-bg-h': 'color-mix(in srgb, var(--p-text) 8%, transparent)', '--p-acc-shadow': 'none', '--p-acc-shadow-h': 'none' } },
        tinted: { light: { '--p-acc-bd': 'transparent', '--p-acc-bd-h': 'transparent', '--p-acc-bg': 'color-mix(in srgb, var(--bs-primary) 8%, transparent)',
            '--p-acc-bg-h': 'color-mix(in srgb, var(--bs-primary) 12%, transparent)', '--p-acc-shadow': 'none', '--p-acc-shadow-h': 'none', '--p-acc-img-r': '50%' } } },
    // Without a card the first label starts level with the list search: -4 px takes back the 8 px top margin of the field group
    filters: { plain: { light: { '--p-filters-bw': '0px', '--p-filters-bg': 'transparent', '--p-filters-fade': 'var(--p-form-fade)', '--p-filters-mt': '-4px' } },
        gray: { light: { '--p-filters-bg': 'var(--p-surface-2)' } }, lighter: {},
        'very-light': { light: { '--p-filters-bg': 'color-mix(in srgb, var(--p-surface-2) 40%, var(--p-surface))' } },
        'very-light-line': { light: { '--p-filters-bg': 'color-mix(in srgb, var(--p-surface-2) 40%, var(--p-surface))', '--p-filters-line': 'var(--p-border-strong)' } },
        cool: { light: { '--p-filters-bg': 'color-mix(in srgb, var(--bs-primary) 3%, var(--p-surface))', '--p-filters-line': 'color-mix(in srgb, var(--bs-primary) 12%, var(--p-border))' },
            dark: { '--p-filters-bg': 'color-mix(in srgb, var(--bs-primary) 5%, var(--p-surface))' } },
        // Docked panel: tone of the bar, line like the row lines, no margin and border; the shadow extends it to the left edge of the field
        docked: { light: { '--p-filters-bg': 'color-mix(in srgb, var(--p-surface-2) 40%, var(--p-surface))', '--p-filters-line': 'var(--p-line)',
            '--p-filters-bw': '0px', '--p-filters-ml': '0px', '--p-filters-mt': '0px', '--p-filters-r': '0 var(--p-r-card) var(--p-r-card) 0',
            '--p-filters-dock': 'inset 0 1px 0 var(--p-filters-line), inset -1px 0 0 var(--p-filters-line), inset 0 -1px 0 var(--p-filters-line), '
                + '-11px 0 0 -1px var(--p-filters-bg), -10px 0 0 0 var(--p-filters-line)',
            '--p-filters-direct-r': '0px', '--p-filters-direct-bg': 'transparent', '--p-filters-direct-sh': 'none',
            '--p-filters-fill': 'linear-gradient(var(--p-filters-bg), var(--p-filters-bg)) fill 0 / 0 / var(--p-pane-pt, 4px) 0 var(--p-pane-pb, 8px) 10px',
            '--p-split-h': '100%', '--p-split-bg': 'var(--p-filters-line)',
            '--p-split-sh': '0 calc(-1 * var(--p-pane-pt, 4px)) 0 var(--p-filters-line), 0 var(--p-pane-pb, 8px) 0 var(--p-filters-line)' } } },
};

// Settings with two options: "standard" writes nothing, the other option writes its set after all other settings
const SwitchOptions = {
    'app-colors': 'vendo', 'text-colors': 'neutral', 'radius-scale': 'graded', shadows: 'floating-only', 'workspace-spacing': 'framework',
    'menu-line': 'right-line', 'top-bar': 'plain-title', 'tab-strips': 'underline', 'column-header-bar': 'tab-tone', 'row-avatars': 'inline',
    badges: 'compact', 'list-search-size': 'compact', 'field-style': 'gray-border', 'group-bars': 'gray-bars', 'toggle-style': 'field',
    'micro-interactions': 'press-lift', 'focus-ring': 'ring', panels: 'flat', 'ribbon-icons': 'mono',
    'section-titles': 'heading', 'toggle-text': 'regular', 'tab-scrollbar': 'line', 'filters-animation': 'none',
};
const SwitchSettings = {
    // Application palette instead of the theme palette, accent and status text darker than the fill, status icons in fill colors
    'app-colors': { light: { '--p-active-text': '#1f56b0', '--bs-primary-rgb': '31, 86, 176', '--bs-success-rgb': '13, 115, 55',
        '--bs-warning-rgb': '138, 90, 0', '--bs-danger-rgb': '184, 41, 63',
        '--p-fill-primary': '59, 113, 202', '--p-fill-success': '20, 164, 77', '--p-fill-warning': '228, 161, 27', '--p-fill-danger': '220, 76, 100',
        '--p-page-on-bg': 'var(--p-active-bg)', '--p-page-on-fg': 'var(--p-active-text)', '--p-ico-fill': '1' },
    dark: { '--p-active-text': '#8cb2f0', '--bs-primary-rgb': '140, 178, 240', '--bs-success-rgb': '63, 194, 116',
        '--bs-warning-rgb': '224, 166, 64', '--bs-danger-rgb': '240, 122, 140' } },
    'text-colors': { light: { '--p-text': '#1b1d21', '--p-text-2': '#454950', '--p-muted': '#5f636b', '--p-label': '#565a61', '--p-tab-inactive': '#6b6f76',
        '--p-hover': 'rgba(0, 0, 0, .045)', '--p-search-icon': SearchIcon('%2371757c'), '--p-track': '#eff0f2',
        '--t-font-color': 'var(--p-text)', '--t-font-color-light': 'var(--p-text-2)', '--t-border-color': 'var(--p-border)',
        '--p-wtabs-bd': 'var(--t-border-color)' },
    dark: { '--p-text': '#e4e5e8', '--p-text-2': '#b6b9bf', '--p-muted': '#959aa1', '--p-label': '#9da1a8', '--p-tab-inactive': '#868a91',
        '--p-hover': 'rgba(255, 255, 255, .05)', '--p-search-icon': SearchIcon('%238a8e95'), '--p-track': '#2a2d33', '--p-surface': '#1b1d21' } },
    'radius-scale': { light: { '--p-r-pop': '8px', '--p-r-card': '10px', '--p-r-btn': '6px', '--p-check-r': '4px', '--p-search-r': 'var(--p-field-r, var(--p-r))' } },
    shadows: { light: { '--p-shadow-xs': 'none', '--p-shadow-sm': 'none', '--p-shadow-md': 'none',
        '--p-win-sh': '0 0 0 1px rgba(0, 0, 0, .06), 0 24px 48px -12px rgba(0, 0, 0, .28)' },
    dark: { '--p-win-sh': '0 0 0 1px #33363c, 0 24px 48px -12px rgba(0, 0, 0, .7)' } },
    'workspace-spacing': { light: { '--p-ws-t': '10px', '--p-pane-pt': '10px', '--p-pane-pb': '10px', '--p-wtabs-r': '10px', '--p-wtabs-glow': 'none' } },
    'menu-line': { light: { '--p-side-line': 'inset -1px 0 0 var(--p-border)', '--p-side-on-w': '500', '--p-sidebar': Surface } },
    'top-bar': { light: { '--p-bar-h': '40px', '--p-bar-fg': 'var(--p-text-2)',
        '--p-wt-flex': '1 1 auto', '--p-wt-m': '0', '--p-wt-pad': '0', '--p-wt-maxw': 'none', '--p-wt-bw': '0px', '--p-wt-r': '0px',
        '--p-wt-bg': 'transparent', '--p-wt-lh': 'var(--bs-body-line-height)' } },
    'tab-strips': { light: { '--p-track-bg': 'transparent', '--p-track-fade': 'var(--p-form-fade)', '--p-track-pad': '0px', '--p-tabs-ring': 'none', '--p-pill-r': '0px',
        '--p-pill-on-bg': 'transparent', '--p-pill-shadow': 'inset 0 -2px 0 var(--bs-primary)', '--p-pill-on-fg': 'var(--p-text)', '--p-pill-on-weight': '500',
        '--p-pill-hover-bg': 'transparent', '--p-pill-hover-line': 'inset 0 -2px 0 var(--p-border-strong)',
        '--p-kind-off-fg': 'var(--p-tab-inactive)', '--p-kind-on-bg': 'transparent', '--p-kind-on-fg': 'var(--p-text)',
        '--p-tor-w': 'auto', '--p-tor-top': '4px', '--p-tor-mb': '0px', '--p-tk-top': '4px', '--p-tk-x': '10px', '--p-list-pane-pt': '10px', '--p-tr-x': '10px',
        '--p-tor-line': '1px solid var(--p-border)', '--p-tor-h': '36px', '--p-tor-ai': 'stretch', '--p-tor-r': '0px',
        '--p-kind-pane-pb': '10px', '--p-pane-pt-kind': '0px',
        '--p-tor-li-pad': '0 12px', '--p-tor-gap': '4px', '--p-kind-fs': '14px' } },
    'column-header-bar': { light: { '--p-belt-bg': 'var(--p-surface-2)', '--p-belt-r': '0px', '--p-belt-bt': '0', '--p-belt-bb': '1px solid var(--p-border)',
        '--p-belt-sh': 'none', '--p-belt-h': '36px', '--p-belt-gap': '0px', '--p-belt-cap': 'none', '--p-sort-mt': '0px',
        '--bs-gray-700': 'var(--p-text-2)' } },
    'row-avatars': { light: { '--p-ava-d': 'inline', '--p-ava-m': '0', '--p-ava-h': '20px', '--p-ava-va': 'top' } },
    badges: { light: { '--p-badge-pad': '1px 6px', '--p-badge-fs': '12px', '--p-badge-w': '500', '--p-badge-ls': '0', '--p-badge-lh': '16px',
        '--p-badge-va': '1px', '--p-badge-k1': '.7', '--p-badge-ring': 'inset 0 0 0 1px color-mix(in srgb, var(--bs-primary) 25%, transparent)' } },
    'list-search-size': { light: { '--p-search-h': '32px', '--p-search-m': '4px', '--p-search-w': 'calc(100% - 8px)', '--p-search-bp': '10px center',
        '--p-search-bs': '16px 16px', '--p-search-gap': '12px' } },
    'field-style': { light: { '--p-border-strong': '#c4c7cc', '--p-border-hover': '#a9adb4', '--p-field-bg': '#ffffff', '--p-focus': 'var(--bs-primary)',
        '--p-field-ring': '0 0 0 3px color-mix(in srgb, var(--bs-primary) 20%, transparent)', '--p-check-bd': '#7e838b', '--p-ph': '#71757c',
        '--p-label-lh': '18px', '--p-label-top': '0px', '--p-label-ls': '0', '--p-btn-px': '0 12px' },
    dark: { '--p-border-strong': '#43464d', '--p-border-hover': '#565a62', '--p-field-bg': '#222429', '--p-focus': 'var(--bs-primary)',
        '--p-check-bd': '#80858e', '--p-ph': '#8a8e95' } },
    'group-bars': { light: { '--p-gh-gap': '6px', '--p-gh-size': '16px', '--p-gh-line': 'var(--p-border)',
        '--p-gbox-belka': '1', '--p-gbox-bg': 'var(--p-surface-2)', '--p-gbox-line': 'transparent', '--p-gbox-gap': '0px', '--p-gbox-size': '13px',
        '--p-gbox-r': 'var(--p-r-btn, var(--p-r))', '--p-gbox-card-r': '6px', '--p-gbox-mx': '-4px', '--p-gbox-pad': 'var(--p-pad)' } },
    'toggle-style': { light: { '--p-seg-track': 'var(--p-field-bg)', '--p-seg-ring': 'inset 0 0 0 1px var(--p-border-strong)',
        '--p-seg-ring-h': 'inset 0 0 0 1px var(--p-border-hover)', '--p-seg-h': '26px',
        '--p-seg-on-bg': 'color-mix(in srgb, var(--p-text) 10%, var(--p-field-bg))', '--p-seg-on-shadow': 'none' } },
    // Only @container style() conditions read these flags, so the standard option leaves every rule as it was
    'micro-interactions': { light: { '--p-micro': '1' } },
    'focus-ring': { light: { '--p-focus-ring': '1' } },
    // After 'workspace-spacing', so the window margin stays 0 with both on.
    // Filters -6 px: the 10 px pane padding minus the 4 px tab margin, so the fields start under the tab text
    panels: { light: { '--p-flat': '1', '--p-ws-t': '0px', '--p-wall': Surface, '--p-filters-ml': '-6px' } },
    'ribbon-icons': { light: { '--p-rb-mono': '1' } },
    // After 'group-bars': the section title gets its own size, space and line, the group box titles below keep theirs
    'section-titles': { light: { '--p-gh-size': '16px', '--p-gh-gap': '12px', '--p-gh-line': 'var(--p-border-strong)',
      '--p-gh-filters-size': '14px', '--p-gh-filters-line': 'transparent' } },
    'toggle-text': { light: { '--p-seg-w': '400' } },
    'tab-scrollbar': { light: { '--p-tabs-line': '1' } },
    'filters-animation': { light: { '--p-filters-anim': 'none' } },
};

// Settings in the order they are written; a later one wins over an earlier one for the same variable
const ValueSettings = [
    ['phone-list-background', v => v === 'gray' ? { light: { '--p-m-list-bg': 'var(--p-surface-2)' } } : {}],
    // "Visible only in dark mode": the whole package goes to the dark set, light stays like "none"
    ['form-background', (v, s) => v === 'none' ? {} : isFormBackgroundDarkOnly(s) ? (p => ({ light: {}, dark: { ...p.light, ...p.dark } }))(formBackground(v)) : formBackground(v)],
    ['glow-color', v => GlowColors[v] ? { light: { '--p-glow': GlowColors[v] } } : {}],
    ['window-title', v => ({ light: WindowTitles[v] ?? {} })],
    ['radius', v => Radii[v] ? { light: { '--p-r': Radii[v] } } : {}],
    ['group-title-style', (v, s) => titleStyle('grp', v, s)],
    ['subgroup-title-style', (v, s) => titleStyle('sub', v, s)],
    ['group-title-text', v => letterCase('grp', v)],
    ['subgroup-title-text', v => letterCase('sub', v)],
    ['column-title-text', v => letterCase('col', v)],
    ['group-title-size', pixels('--p-grp-size')],
    ['subgroup-title-size', pixels('--p-sub-size')],
    ['column-title-size', pixels('--p-col-size')],
    ['group-title-gap', pixels('--p-grp-gap')],
    ['subgroup-title-gap', pixels('--p-sub-gap')],
    ['group-title-mark', v => ({ light: { '--p-grp-mark': v === 'dash' ? 'inline-block' : 'none' } })],
    ['subgroup-title-mark', v => ({ light: { '--p-sub-mark': v === 'dash' ? 'inline-block' : 'none' } })],
    ['field-height', v => ({ light: { '--p-field-h': (+v + 2) + 'px' } })],
    ['field-gap', pixels('--p-field-gap')],
    ['field-border', color('--p-border-strong', 'field-border')],
    ['field-fill', color('--p-field-bg', 'field-fill')],
    ['column-header-height', pixels('--p-head-h')],
    ['list-header-radius', pixels('--p-r-bar')],
    ['row-hover', v => v === 'default' ? { light: { '--p-row-hover': 'var(--p-hover)' } } : color('--p-row-hover', 'row-hover')(v)],
    ['row-selected-color', v => v === 'default' ? { light: { '--p-row-active': 'var(--p-active-bg)' }, dark: { '--p-row-active': 'var(--p-active-bg)' } } : color('--p-row-active', 'row-selected-color')(v)],
    ['menu-item-color', v => ({ light: { '--p-side-item-fg': v === 'dark' ? 'var(--p-text)' : 'var(--p-text-2)' } })],
    // The application palette of "app-colors" replaces the theme palette
    ['palette', (v, s) => s['app-colors'] === SwitchOptions['app-colors'] ? {} : palette(v)],
    ...Object.entries(Numbers).map(([key, [variable, unit]]) => [key, v => ({ light: { [variable]: v + unit } })]),
    ...Object.entries(SwitchSettings).map(([key, set]) => [key, v => v === SwitchOptions[key] ? set : {}]),
];

// A subgroup follows the group in CSS (var(--p-sub-size, var(--p-grp-size))), so it is written whenever the group differs
const Inherits = { 'subgroup-title-size': 'group-title-size', 'subgroup-title-text': 'group-title-text', 'form-background': 'form-background-mode' };

// Settings without a value take the base value; the palette is always written, variables.css has no palette
export function themeVariables(settings, darkVariables) {
    const values = { ...BaseSettings, ...settings };
    const light = {}, dark = {};
    // A variable of the dark block of variables.css always gets a dark value too,
    // otherwise the dark block would win over the light value of the setting
    const add = result => {
        if (result == null)
            return;

        Object.assign(light, result.light);
        Object.assign(dark, result.dark);
        for (const name of Object.keys(result.light ?? {}))
            if (!(result.dark && name in result.dark)) {
                if (darkVariables.has(name))
                    dark[name] = result.light[name];
                else
                    delete dark[name];
            }
    };

    for (const [key, options] of Object.entries(VariantSettings))
        if (values[key] !== BaseSettings[key])
            add(options[values[key]]);
    for (const [key, write] of ValueSettings) {
        const parentChanged = key in Inherits && values[Inherits[key]] !== BaseSettings[Inherits[key]];
        if (key === 'palette' || values[key] !== BaseSettings[key] || parentChanged)
            add(write(values[key], values));
    }

    return { light, dark };
}

// Option values the generator knows, for checking settings.json and the themes
export function knownValues(key) {
    if (key in VariantSettings)
        return Object.keys(VariantSettings[key]);
    if (key in SwitchSettings)
        return ['standard', SwitchOptions[key]];
    if (key === 'palette')
        return Object.keys(Palettes);
    if (key in ColorPresets)
        return ['default', ...Object.keys(ColorPresets[key])];
    return null;
}
