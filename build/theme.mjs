import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSources, checkTheme } from './check-sources.mjs';
import { compileFramework, darkVariables, minifySource, readText, readThemeSources, themeCss, themeSettingsCss, withBanner } from './sheets.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const themesDirectory = path.join(root, 'themes');
export const settingsFile = path.join(root, 'src', 'settings', 'settings.json');

export const readTheme = name => JSON.parse(readText(path.join(themesDirectory, name + '.json')));
export const readSettings = () => JSON.parse(readText(settingsFile));

// Reads all sources once; the configurator creates a new builder after every change in src
export function createThemeBuilder() {
    const sources = readThemeSources(root);
    const settings = readSettings();
    const dark = darkVariables(sources);
    const framework = compileFramework(root);

    return {
        errors: checkSources(sources, settings, dark),
        settings,
        themeErrors: theme => checkTheme(theme, settings),
        css: theme => themeCss({ framework, sources, settings: themeSettingsCss(theme.settings, dark) }),
    };
}

export function distFiles(builder, theme, version) {
    const banner = `/*! cloud-theme v${version} | theme: ${theme.name} | includes TagBites.UI.Blazor.Bootstrap 0.1.97 (MIT) and Bootstrap (MIT) */`;
    const css = builder.css(theme);
    return {
        'cloud-theme.css': withBanner(css, banner),
        'cloud-theme.min.css': withBanner(minifySource(css), banner),
    };
}
