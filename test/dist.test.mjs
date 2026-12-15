import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { createThemeBuilder, readTheme, root } from '../build/theme.mjs';
import { compareStyles, openMockBrowser, Pages } from './support/computed-styles.mjs';

// TagBites 0.1.97 from the CDN with the rest of an approved build: the default theme with and without mesh, the classic theme
const reference = name => fs.readFileSync(path.join(root, 'test', 'fixtures', 'reference', name), 'utf8');
const referenceTheme = name => ({ framework: reference('tagbites-0.1.97.css'), theme: reference(name) });
const dist = name => ({ theme: fs.readFileSync(path.join(root, 'dist', 'css', name), 'utf8') });
const MeshOff = { 'data-vendo-mesh': 'off' };

describe('computed styles', () => {
    const builder = createThemeBuilder();
    const themeClassic = { theme: builder.css(readTheme('classic')) };
    let browser;

    before(async () => browser = await openMockBrowser());
    after(async () => await browser?.close());

    for (const page of Pages) {
        const name = `${page.view}, ${page.mode}, ${page.width} px`;

        for (const file of ['cloud-theme.min.css', 'cloud-theme.css']) {
            test(`${file} looks like its approved reference: ${name}`, async () =>
                assertSameStyles(await browser.computedStyles(referenceTheme('default.css'), page), await browser.computedStyles(dist(file), page)));

            test(`${file} with mesh off looks like its approved reference: ${name}`, async () =>
                assertSameStyles(await browser.computedStyles(referenceTheme('default-mesh-off.css'), page), await browser.computedStyles(dist(file), page, MeshOff)));
        }

        test(`classic looks like its approved reference: ${name}`, async () =>
            assertSameStyles(await browser.computedStyles(referenceTheme('classic.css'), page), await browser.computedStyles(themeClassic, page)));
    }
});

function assertSameStyles(expected, actual) {
    const { count, sample } = compareStyles(expected, actual);
    assert.equal(count, 0, `${count} computed values differ:\n${sample.join('\n')}`);
}
