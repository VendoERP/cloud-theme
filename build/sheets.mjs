import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';
import { BaseSettings, themeVariables } from '../src/settings/generator.mjs';

// Cascade order of the theme files; the variables of the theme settings go right after variables.css
export const ThemeFiles = ['variables', 'roles', 'lists', 'modules', 'phone', 'exceptions'];
export const ThemeRoot = 'html:not(#cloud-theme-off)';
export const MeshOff = '[data-vendo-mesh="off"]';

const StringOrComment = /("(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*')|\/\*[\s\S]*?\*\//g;

export const readText = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
// License comments (/*! ... */) stay, e.g. the Bootstrap notice
export const stripComments = css => css.replace(StringOrComment, (match, string) => string ?? (match.startsWith('/*!') ? match : ''));

export function readThemeSources(root) {
    return Object.fromEntries(ThemeFiles.map(name => [name, readText(path.join(root, 'src', 'theme', name + '.css'))]));
}

// Variables of the dark block of variables.css; a setting that writes one of them always writes its dark value too
export function darkVariables(sources) {
    const block = new RegExp(`${ThemeRoot.replace(/[()#[\]]/g, '\\$&')}\\[data-bs-theme=dark\\]\\s*\\{([\\s\\S]*?)\\}`).exec(sources.variables)[1];
    return new Set([...block.matchAll(/(--p-[\w-]+)\s*:/g)].map(m => m[1]));
}

// TagBites (Bootstrap with the TagBites layout) and the original vendo-theme rules; the vendored TagBites sources use old Sass syntax
export function compileFramework(root) {
    const compile = (name, options) => sass.compile(path.join(root, 'src', 'scss', name, 'style.scss'), { style: 'expanded', ...options }).css;
    const vendo = compile('vendo', { silenceDeprecations: ['import'] }).replace(/^@charset "[^"]*";\n/, '');
    return compile('tagbites', { logger: sass.Logger.silent }).trimEnd() + '\n\n' + vendo.trimEnd() + '\n';
}

// Comments and whitespace only, so the minified file gives the same computed styles
export function minifySource(css) {
    const strings = [];
    css = stripComments(css).replace(/"[^"]*"|'[^']*'/g, match => `\0${strings.push(match) - 1}\0`);
    css = css.replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/:\s+/g, ':').replaceAll(';}', '}');
    return css.replace(/\0(\d+)\0/g, (_, index) => strings[index]).trim();
}

export const tidyWhitespace = css => css.split('\n').map(line => line.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').trim();

// Variables of the theme settings with the mesh switch: the sheet without the form background, then the difference
// under :where(), which keeps the specificity, so the mesh values win only by their later position
export function themeSettingsCss(settings, dark) {
    const on = themeVariables(settings, dark);
    const off = themeVariables({ ...settings, 'form-background': BaseSettings['form-background'] }, dark);
    const difference = { light: {}, dark: {} };
    for (const block of ['light', 'dark']) {
        const extra = Object.keys(off[block]).filter(name => !(name in on[block]));
        if (extra.length)
            throw new Error(`The theme without a form background sets variables the full theme does not set (${block}): ${extra.join(', ')}`);

        for (const [name, value] of Object.entries(on[block]))
            if (off[block][name] !== value)
                difference[block][name] = value;
    }

    return formatVariables(off) + formatVariables(difference, `:where(:not(${MeshOff}))`);
}

function formatVariables({ light, dark }, condition = '') {
    const rule = (selector, variables) => Object.keys(variables).length
        ? `${selector}${condition} {\n${Object.entries(variables).map(([name, value]) => `  ${name}: ${value};\n`).join('')}}\n`
        : '';
    return rule(ThemeRoot, light) + rule(`${ThemeRoot}[data-bs-theme=dark]`, dark);
}

export function themeCss({ framework, sources, settings }) {
    const rules = ThemeFiles.slice(1).map(name => tidyWhitespace(stripComments(sources[name]))).join('\n\n');
    return framework.trimEnd() + '\n\n' + tidyWhitespace(stripComments(sources.variables)) + '\n\n' + settings.trim() + '\n\n' + rules + '\n';
}

// A comment before @charset would make the browser ignore the rule
export function withBanner(css, banner) {
    const charset = /^@charset "[^"]*";\n?/.exec(css)?.[0] ?? '';
    return (charset ? charset.trimEnd() + '\n' : '') + banner + '\n' + css.slice(charset.length);
}
