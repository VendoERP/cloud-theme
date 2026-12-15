import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { settingList } from '../build/check-sources.mjs';
import { readText } from '../build/sheets.mjs';
import { createThemeBuilder, distFiles, readTheme, root, themesDirectory } from '../build/theme.mjs';
import { BaseSettings, themeVariables } from '../src/settings/generator.mjs';

describe('settings and themes', () => {
    const builder = createThemeBuilder();
    const settings = settingList(builder.settings);

    test('sources pass the authoring checks', () => assert.deepEqual(builder.errors, []));

    for (const file of fs.readdirSync(themesDirectory).filter(f => f.endsWith('.json')))
        test(`themes/${file} names every setting with a valid value`, () => assert.deepEqual(builder.themeErrors(readTheme(file.slice(0, -5))), []));

    test('dist is built from the current sources', () => {
        const { version } = JSON.parse(readText(path.join(root, 'package.json')));
        for (const [name, text] of Object.entries(distFiles(builder, readTheme('default'), version)))
            assert.equal(fs.readFileSync(path.join(root, 'dist', 'css', name), 'utf8'), text, `${name} is out of date, run npm run build`);
    });

    // --p-glow is read only by the glow and haze form backgrounds, so the glow color changes nothing visible without them
    const variables = values => {
        const { light, dark } = themeVariables(values, new Set());
        delete light['--p-glow'];
        return JSON.stringify([Object.entries(light).sort(), Object.entries(dark).sort()]);
    };

    for (const setting of settings.filter(s => s.hideWhen))
        test(`${setting.key} changes nothing while hidden`, () => {
            const conditions = Object.entries(setting.hideWhen).reduce((all, [key, values]) => all.flatMap(c => values.map(v => ({ ...c, [key]: v }))), [{}]);
            for (const condition of conditions) {
                const base = { ...BaseSettings, ...condition };
                for (const [value] of setting.options)
                    assert.equal(variables({ ...base, [setting.key]: value }), variables(base), `${setting.key} = ${value} with ${JSON.stringify(condition)}`);
            }
        });
});
