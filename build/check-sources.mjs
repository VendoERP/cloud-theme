import { BaseSettings, knownValues, themeVariables } from '../src/settings/generator.mjs';
import { stripComments, ThemeFiles } from './sheets.mjs';

const CustomColor = /^#[0-9a-f]{6}$/i;

export const settingList = settings => settings.sections.flatMap(s => s.groups.flatMap(g => g.settings));

// Authoring rules of the theme and the settings; each message names the file and the rule it breaks
export function checkSources(sources, settings, dark) {
    const errors = [];
    const code = Object.fromEntries(ThemeFiles.map(name => [name, stripComments(sources[name])]));
    const all = Object.values(code).join('\n');
    const names = (text, pattern) => new Set([...text.matchAll(pattern)].map(m => m[1]));

    // Settings: one entry per generator setting, the base value among the options, options the generator knows
    const list = settingList(settings);
    const keys = list.map(s => s.key);
    for (const key of Object.keys(BaseSettings))
        if (keys.filter(k => k === key).length !== 1)
            errors.push(`settings.json: ${key} must occur exactly once`);
    for (const setting of list) {
        const values = setting.options.map(o => o[0]);
        const known = knownValues(setting.key);
        if (!(setting.key in BaseSettings))
            errors.push(`settings.json: the generator has no setting ${setting.key}`);
        else if (!values.includes(BaseSettings[setting.key]))
            errors.push(`settings.json: ${setting.key} has no option for its base value ${BaseSettings[setting.key]}`);
        for (const value of known ? values.filter(v => !known.includes(v)) : [])
            errors.push(`settings.json: the generator does not know ${setting.key} = ${value}`);
        for (const [key, hidden] of Object.entries(setting.hideWhen ?? {}))
            for (const value of hidden)
                if (!list.find(s => s.key === key)?.options.some(o => o[0] === value))
                    errors.push(`settings.json: ${setting.key} hides on ${key} = ${value}, which is not an option`);
    }

    // Variables the generator writes are read or declared somewhere in src/theme
    const written = new Set();
    for (const setting of list)
        for (const [value] of setting.options)
            for (const block of Object.values(themeVariables({ ...BaseSettings, [setting.key]: value }, dark)))
                for (const name of Object.keys(block))
                    if (name.startsWith('--p-'))
                        written.add(name);
    const used = new Set([...names(all, /var\((--p-[\w-]+)/g), ...names(all, /(--p-[\w-]+)\s*:/g)]);
    const unread = [...written].filter(name => !used.has(name)).sort();
    if (unread.length)
        errors.push('generator.mjs writes variables no rule in src/theme reads: ' + unread.join(', '));

    // Scrolled fields: every rule repeats the same selector list, with :hover, ::before and ::after variants
    const scrollLists = [...code.roles.matchAll(/([^{}]*\.tw-menu > \.page > nav[^{}]*)\{/g)]
        .map(m => [...new Set(splitSelectors(m[1]).map(s => s.replace(/(:hover|::before|::after)$/, '')))].sort().join('|'));
    if (scrollLists.length < 4 || new Set(scrollLists).size !== 1)
        errors.push(`roles.css: the selector lists of scrolled fields differ between rules (${scrollLists.length} copies)`);

    // A :has() inside :has() is invalid, and the browser drops the whole rule without a warning
    for (const name of ThemeFiles) {
        const text = code[name];
        for (const match of text.matchAll(/:has\(/g)) {
            let i = match.index + match[0].length, depth = 1;
            for (; depth && i < text.length; i++) {
                depth += (text[i] === '(') - (text[i] === ')');
                if (depth && text.startsWith(':has(', i)) {
                    errors.push(`${name}.css: :has() nested in :has(): ...${text.slice(Math.max(0, match.index - 50), i + 30)}...`);
                    break;
                }
            }
        }
    }

    // Every change of the `style` or `class` attribute, e.g. a text field that grows or a selected row, restyles the page when a :has() reads the attribute
    for (const name of ThemeFiles) {
        const text = code[name];
        for (const match of text.matchAll(/:has\(/g)) {
            let i = match.index + match[0].length;
            for (let depth = 1; depth && i < text.length; i++)
                depth += (text[i] === '(') - (text[i] === ')');
            const condition = text.slice(match.index, i);
            if (/\[(style|class)/.test(condition))
                errors.push(`${name}.css: :has() reads the style or class attribute: ${condition.slice(0, 90)}`);
        }
    }

    // Role index in roles.css: every listed selector occurs in the code
    const index = /Role index[^\n]*\n([\s\S]*?)\*\//.exec(sources.roles)?.[1] ?? '';
    const roles = [...index.matchAll(/^\s{3}(\S.*?) \.{2,} (.+?)\s*$/gm)].map(m => [m[1], m[2]]);
    const missing = roles.filter(([, selector]) => !all.includes(selector)).map(([role, selector]) => `${role} (${selector})`);
    if (!roles.length || missing.length)
        errors.push('roles.css role index: selector not found in the code - ' + (missing.join('; ') || 'the index is empty'));

    return errors;
}

// A theme names every setting with one of its options, a color setting may also have a #rrggbb color
export function checkTheme(theme, settings) {
    const errors = [];
    if (typeof theme?.name !== 'string' || typeof theme.settings !== 'object')
        return ['A theme is { name, settings }'];

    for (const setting of settingList(settings)) {
        const value = theme.settings[setting.key];
        if (value === undefined)
            errors.push(`${setting.key} is missing`);
        else if (!setting.options.some(o => o[0] === value) && !(setting.color && CustomColor.test(value)))
            errors.push(`${setting.key} = ${value} is not an option`);
    }
    for (const key of Object.keys(theme.settings))
        if (!(key in BaseSettings))
            errors.push(`${key} is not a setting`);

    return errors;
}

// Splits a selector list on top-level commas, commas inside :is(...) stay
function splitSelectors(list) {
    const result = [];
    let depth = 0, current = '';
    for (const char of list) {
        depth += (char === '(') - (char === ')');
        if (char === ',' && !depth) {
            result.push(current.trim());
            current = '';
        }
        else
            current += char;
    }

    return [...result, current.trim()];
}
