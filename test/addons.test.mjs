import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { addonsLibrary, addonsMinCss, addonsRoot, serveAddons } from '../build/addons.mjs';
import { root } from '../build/theme.mjs';
import { collectStyles, compareStyles } from './support/computed-styles.mjs';

const read = (...names) => fs.readFileSync(path.join(...names), 'utf8');
const css = read(addonsLibrary, 'theme.css');
const control = name => pathToFileURL(path.join(addonsLibrary, 'controls', name)).href;
// Playwright hides scrollbars, and the styles give them a fixed place
const launch = () => chromium.launch({ channel: 'chrome', headless: true, ignoreDefaultArgs: ['--hide-scrollbars'] });
const Tabs = ['list', 'elements', 'card'];
const Themes = ['light', 'dark'];

describe('add-on library', () => {
    test('min.css is built from theme.css', () => assert.equal(read(addonsLibrary, 'min.css'), addonsMinCss(), 'min.css is out of date, run npm run build'));

    test('the sample page shows every class', () => {
        const files = [...fs.readdirSync(path.join(addonsLibrary, 'controls')).map(x => read(addonsLibrary, 'controls', x)), read(addonsRoot, 'sample', 'sample.js')].join('\n');
        const names = new Set([...css.replace(/\/\*[\s\S]*?\*\/|"[^"]*"/g, '').matchAll(/\.(-?[a-z_][\w-]*)/gi)].map(x => x[1]));
        assert.deepEqual([...names].filter(x => !new RegExp(`(?<![\\w-])${x}(?![\\w-])`).test(files)), []);
    });

    test('a control loads nothing before its use', () => {
        for (const name of fs.readdirSync(path.join(addonsLibrary, 'controls')))
            assert.doesNotMatch(read(addonsLibrary, 'controls', name), /^import .*(https?:|print\.js|excel\.js)/m, name);
    });
});

describe('period', async () => {
    const { describePeriod, getRange, shiftValue } = await import(control('period-picker.js'));
    const today = new Date(2028, 0, 31, 12);
    const cases = [
        [{ preset: 'month', offset: 1 }, '2028-02-01', '2028-02-29', 'Następny miesiąc'],
        [{ preset: 'quarter', offset: -1 }, '2027-10-01', '2027-12-31', 'Poprzedni kwartał'],
        [{ preset: 'week', offset: 0 }, '2028-01-31', '2028-02-06', 'Ten tydzień'],
        [{ preset: 'year', offset: -2 }, '2026-01-01', '2026-12-31', '2026'],
        [{ preset: 'ytd' }, '2028-01-01', '2028-01-31', 'Od początku roku'],
        [{ preset: 'all' }, null, null, 'Cały okres'],
        [{ from: '2027-07-01', to: '2027-09-30' }, '2027-07-01', '2027-09-30', 'III kwartał 2027'],
        [{ preset: 'day', offset: -2 }, '2028-01-29', '2028-01-29', '2028.01.29'],
        [{ from: '2027-10-01', to: '2027-10-15' }, '2027-10-01', '2027-10-15', '2027.10.01–10.15'],
        [{ from: '2027-12-20', to: '2028-01-05' }, '2027-12-20', '2028-01-05', '2027.12.20–2028.01.05'],
        [{ from: '2027-12-20', to: null }, '2027-12-20', null, 'od 2027.12.20']
    ];
    for (const [value, from, to, name] of cases)
        test(JSON.stringify(value), () => {
            assert.deepEqual(getRange(value, today), { from, to });
            assert.equal(describePeriod(value, today), name);
        });

    test('a shift keeps a relative period and the end of a month', () => {
        assert.deepEqual(shiftValue({ preset: 'month', offset: 0 }, 'year', -1, today), { preset: 'month', offset: -12 });
        assert.deepEqual(shiftValue({ from: '2028-01-01', to: '2028-01-31' }, 'month', 1, today), { from: '2028-02-01', to: '2028-02-29' });
    });
});

describe('sample page', () => {
    let server, browser, page, errors;

    before(async () => {
        server = await serveAddons();
        browser = await launch();
        const context = await browser.newContext({ locale: 'pl-PL' });
        // No network: Excel gets a library that only remembers its input
        await context.route(url => !url.href.startsWith(server.origin), route => route.request().url().includes('xlsx')
            ? route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: `window.XLSX = { utils: { aoa_to_sheet: cells => ({ cells }), book_new: () => ({}), book_append_sheet: (book, sheet, name) => window.exported = { cells: sheet.cells, name } }, write: () => new Uint8Array(1) };` })
            : route.abort());
        page = await context.newPage();
        page.on('pageerror', e => errors.push(e.message));
    });
    after(async () => {
        await browser?.close();
        server?.close();
    });

    async function open(parameters = {}, width = 1440) {
        errors = [];
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`${server.origin}/sample/?${new URLSearchParams(parameters)}`, { waitUntil: 'load' });
        await page.waitForSelector('.page-tabs .active');
    }

    for (const theme of Themes)
        for (const tab of Tabs)
            test(`min.css looks like theme.css: ${tab}, ${theme}`, async () => {
                const styles = async parameters => {
                    await open({ tab, theme, ...parameters });
                    // The loading circle stops at its start
                    await page.evaluate(() => document.getAnimations().filter(x => x.timeline === document.timeline).forEach(x => x.cancel()));
                    return await page.evaluate(collectStyles, {});
                };
                const { count, sample } = compareStyles(await styles(), await styles({ css: 'min' }));
                assert.equal(count, 0, sample.join('\n'));
            });

    for (const width of [1440, 900, 650, 390])
        for (const tab of Tabs)
            test(`content fits and starts on one edge: ${tab}, ${width} px`, async () => {
                await open({ tab }, width);
                const { overflow, left, edges } = await page.evaluate(() => {
                    const range = document.createRange();
                    range.selectNodeContents(document.querySelector('.page-tabs button').firstChild);
                    return {
                        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                        left: document.body.getBoundingClientRect().left,
                        edges: [range, ...document.querySelectorAll('.page-content > *, .page-content > .stack > *:not(.summary), .toolbar')].map(x => x.getBoundingClientRect().left)
                    };
                });
                assert.ok(overflow <= 0, `${overflow} px too wide`);
                assert.deepEqual(edges.filter(x => Math.abs(x - left) > 1), []);
                assert.deepEqual(errors, []);
            });

    test('tabs fade only where more tabs follow', async () => {
        await open({}, 390);
        const fades = scroll => page.evaluate(async x => {
            const tabs = document.querySelector('.page-tabs');
            tabs.style.width = '180px';
            tabs.scrollLeft = x;
            await new Promise(resolve => setTimeout(resolve, 400));
            return ['::before', '::after'].map(name => getComputedStyle(tabs, name).opacity);
        }, scroll);
        assert.deepEqual(await fades(0), ['0', '1']);
        assert.deepEqual(await fades(20), ['1', '1']);
        assert.deepEqual(await fades(9999), ['1', '0']);
    });

    test('period: arrows, a ready period and typed dates', async () => {
        await open();
        const caption = page.locator('.period-caption');
        const year = new Date().getFullYear();
        assert.equal(await caption.textContent(), String(year));
        await page.getByRole('button', { name: 'Poprzedni okres' }).click();
        assert.equal(await caption.textContent(), String(year - 1));

        await caption.click();
        await page.getByRole('button', { name: 'Cały okres' }).click();
        assert.equal(await caption.textContent(), 'Cały okres');
        assert.ok(await page.getByRole('button', { name: 'Następny okres' }).isDisabled());

        await caption.click();
        await page.getByLabel('Data od').fill('1.2.26');
        await page.getByLabel('Data do').fill('31.02.2026');
        await page.getByLabel('Data do').press('Enter');
        assert.equal(await page.locator('.period .field.invalid').count(), 1);
        await page.getByLabel('Data do').fill('28022026');
        await page.getByLabel('Data do').press('Enter');
        assert.equal(await caption.textContent(), 'luty 2026');
        assert.ok(await page.locator('.period-menu').isHidden());

        await caption.click();
        for (const text of ['2026.02.10', '2026-02-10', '20260210', '10.2.2026', '10022026']) {
            await page.getByLabel('Data od').fill('2026.02.01');
            await page.getByLabel('Data od').blur();
            await page.getByLabel('Data od').fill(text);
            await page.getByLabel('Data od').blur();
            assert.equal(await page.getByLabel('Data od').inputValue(), '2026.02.10', text);
        }
        assert.equal(await caption.textContent(), '2026.02.10–02.28');
    });

    // The list of all periods, so the number of rows does not depend on the day of the test
    async function openWholeList(width) {
        await open({}, width);
        await page.locator('.period-caption').click();
        await page.locator('[data-key="all"]').click();
    }

    test('list: sorting, pages, selection and opening', async () => {
        await openWholeList();
        assert.match(await page.locator('.pager .meta').textContent(), /^1–100 z 240$/);
        await page.locator('th', { hasText: 'Brutto' }).click();
        const amounts = await page.locator('tbody td[data-label="Brutto"]').evaluateAll(x => x.map(cell => parseFloat(cell.textContent.replace(/\s/g, '').replace(',', '.'))));
        assert.deepEqual(amounts, [...amounts].sort((a, b) => a - b));
        assert.equal(await page.locator('th[aria-sort]').getAttribute('aria-sort'), 'ascending');

        const scrollTop = () => page.locator('.scroll').evaluate(x => x.scrollTop);
        await page.locator('.scroll').evaluate(x => x.scrollTop = x.scrollHeight);
        assert.ok(await scrollTop() > 0);
        await page.getByRole('button', { name: 'Następna strona' }).click();
        assert.equal(await scrollTop(), 0);
        assert.match(await page.locator('.pager .meta').textContent(), /^101–200 z 240$/);

        await page.evaluate(() => { window.calls = []; vendo.ui = { open: async x => calls.push(x), message: async x => calls.push(x) }; });
        const rows = page.locator('tbody tr[data-id]');
        await rows.nth(1).locator('td').nth(2).click();
        await page.keyboard.press('ArrowDown');
        assert.deepEqual(await rows.evaluateAll(x => x.map((row, i) => row.classList.contains('selected') ? i : -1).filter(i => i >= 0)), [2]);
        await page.keyboard.press('Enter');
        await rows.nth(0).locator('td').nth(2).dblclick();
        await rows.nth(0).locator('[data-rel]').click({ modifiers: ['Control'] });
        const calls = await page.evaluate(() => window.calls);
        assert.equal(calls.length, 3);
        assert.match(calls[1], /^Karta dokumentu FV/);
        assert.match(calls[2], /^client:/);
    });

    test('list: a double click in a narrow window opens a record once', async () => {
        await openWholeList(650);
        await page.evaluate(() => { window.calls = []; vendo.ui = { message: async x => calls.push(x) }; });
        await page.locator('tbody tr[data-id]').nth(1).locator('td').nth(2).dblclick();
        assert.equal(await page.evaluate(() => window.calls.length), 1);
    });

    test('list: a new page starts at the top also when the whole page scrolls', async () => {
        await openWholeList(390);
        await page.getByRole('button', { name: 'Następna strona' }).click();
        assert.match(await page.locator('.pager .meta').textContent(), /^101–200 z 240$/);
        const top = await page.locator('.panel').evaluate(x => x.getBoundingClientRect().top);
        assert.ok(top >= 0 && top < 100, `${top} px`);
    });

    test('list: totals do not cover each other at the bottom of a phone', async () => {
        await openWholeList(390);
        const cells = await page.evaluate(() => {
            const row = document.querySelector('.data.cards tfoot tr');
            window.scrollBy(0, row.getBoundingClientRect().top - innerHeight + 40);
            return [...row.cells].map(x => x.getBoundingClientRect()).filter(x => x.height > 0).map(x => [x.top, x.bottom]);
        });
        assert.ok(cells.length > 1 && cells.at(-1)[1] > cells[0][1] + 10, JSON.stringify(cells));
        for (let i = 1; i < cells.length; i++)
            assert.ok(cells[i][0] >= cells[i - 1][1] - 1, JSON.stringify(cells));
    });

    test('list: dates have the year first', async () => {
        await openWholeList();
        assert.match(await page.locator('td[data-label="Data"]').first().textContent(), /^\d{4}\.\d{2}\.\d{2}$/);
    });

    test('list: ticks survive a filter, and the printout has only ticked rows', async () => {
        await openWholeList();
        await page.locator('td.check-cell input').nth(0).check();
        await page.locator('td.check-cell input').nth(3).check();
        await page.locator('.search .input').fill('brak takiego');
        assert.equal(await page.locator('.scroll .empty').textContent(), 'Żaden dokument nie pasuje do filtrów.');
        await page.locator('.search .input').fill('');
        assert.equal(await page.locator('td.check-cell input:checked').count(), 2);
        assert.match(await page.locator('.pager .meta').textContent(), /zaznaczono 2$/);

        await page.evaluate(() => window.print = () => window.printed = true);
        await page.getByRole('button', { name: 'Drukuj' }).click();
        await page.locator('#print-count').fill('-1');
        await page.locator('.dialog [type=submit]').click();
        assert.match(await page.locator('.dialog .field-error').textContent(), /większą od zera/);
        await page.locator('#print-count').fill('');
        await page.locator('.dialog [type=submit]').click();
        await page.waitForFunction(() => window.printed);
        assert.equal(await page.locator('#print-root tbody tr').count(), 3);
        assert.match(await page.locator('#print-style').textContent(), /Wydrukowano \d{4}\.\d{2}\.\d{2} \d{2}:\d{2}"/);

        await page.emulateMedia({ media: 'print' });
        assert.ok(await page.locator('#print-root').isVisible());
        assert.ok(await page.locator('#app').isHidden());
        await page.emulateMedia({ media: null });
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        assert.equal(await page.locator('#print-root').count(), 0);
    });

    test('list: Excel gets all rows with numbers and dates', async () => {
        await openWholeList();
        const download = page.waitForEvent('download');
        await page.getByRole('button', { name: 'Eksport' }).click();
        assert.equal((await download).suggestedFilename(), 'Dokumenty sprzedaży.xlsx');
        const { cells, name } = await page.evaluate(() => window.exported);
        assert.equal(name, 'Dokumenty');
        assert.equal(cells.length, 241);
        assert.equal(cells[1][1].t, 'n');
        assert.equal(cells[1][1].z, 'yyyy.mm.dd');
        assert.equal(typeof cells[1][6], 'number');
    });

    test('list: loading covers the rows until new ones come', async () => {
        await open();
        await page.getByRole('button', { name: 'Odśwież' }).click();
        assert.equal(await page.locator('.scroll').getAttribute('aria-busy'), 'true');
        await page.waitForSelector('.scroll:not(.loading)');
        assert.equal(await page.locator('.scroll').getAttribute('aria-busy'), 'false');
    });

    test('list: the loading circle shows after a while in the visible part', async () => {
        await openWholeList();
        const { height, before, after } = await page.locator('.scroll').evaluate(x => {
            const table = x.querySelector('table');
            const top = () => table.getBoundingClientRect().top;
            x.scrollTop = 1500;
            const before = top();
            x.classList.add('loading');
            return { height: x.clientHeight, before, after: top() };
        });
        assert.equal(after, before);
        const opacity = () => page.locator('.scroll').evaluate(x => getComputedStyle(x, '::before').opacity);
        assert.equal(await opacity(), '0');
        await page.waitForTimeout(700);
        assert.equal(await opacity(), '1');
        // A pseudo-element has no position to read, so an element with the same rule gives it
        const top = await page.locator('.scroll').evaluate(x => {
            const style = getComputedStyle(x, '::before');
            const circle = Object.assign(document.createElement('i'), { style: `position: ${style.position}; top: ${style.top}; z-index: ${style.zIndex}; display: block; width: 28px; height: 28px; margin-bottom: -28px` });
            x.prepend(circle);
            return circle.getBoundingClientRect().top - x.getBoundingClientRect().top;
        });
        assert.ok(top >= 0 && top < height, `${top} px`);
    });
});

describe('add-on in Vendo Lite', () => {
    let server, browser, page;

    before(async () => {
        server = await serveAddons();
        browser = await launch();
        page = await browser.newPage();
        await page.route(url => !url.href.startsWith(server.origin), route => route.abort());
        // The main window of Vendo Lite with the sample page in the frame of a tab
        await page.route(`${server.origin}/vendo-lite`, route => route.fulfill({
            contentType: 'text/html',
            body: `<!DOCTYPE html><html data-ui-mode="mini" data-bs-theme="light"><head><style>${read(root, 'dist', 'css', 'cloud-theme.min.css').replaceAll('</style', '')}</style></head>
                <body><app><div><div class="tw tw-window"><div class="page"><section><div class="tc-workspace"><div class="tc tc-tabs">
                <header><ul><li><a>Zdarzenia</a></li><li class="tf-active"><a>Dodatek</a></li></ul></header>
                <section style="height: 700px"><iframe class="td td-webview tf-nomargin tf-fill" style="display: block; width: 100%; height: 100%; border: 0"></iframe></section>
                </div></div></section></div></div></div></app></body></html>`
        }));
    });
    after(async () => {
        await browser?.close();
        server?.close();
    });

    // What AddonApi.js of VendoStandard does with the frame of a page
    const connect = () => {
        const frame = document.querySelector('iframe'), page = frame.contentDocument.documentElement;
        const main = getComputedStyle(document.documentElement);
        frame.style.padding = '0';
        page.dataset.bsTheme = document.documentElement.dataset.bsTheme;
        for (const [name, variable] of Object.entries({ primary: '--bs-primary', 'primary-rgb': '--bs-primary-rgb', surface: '--p-surface', 'surface-muted': '--p-surface-2', text: '--p-text', line: '--p-border', 'line-strong': '--p-border-strong' }))
            page.style.setProperty('--vendo-' + name, main.getPropertyValue(variable).trim());
        frame.toggleAttribute('data-page-edge', getComputedStyle(page).getPropertyValue('--page-edge').trim() === '1');
        for (const side of ['top', 'right', 'bottom', 'left'])
            page.style.setProperty('--vendo-page-' + side, getComputedStyle(frame).getPropertyValue('--p-addon-' + side).trim());
    };

    async function open(theme, tab) {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(`${server.origin}/vendo-lite`);
        await page.evaluate(async ([theme, source]) => {
            document.documentElement.dataset.bsTheme = theme;
            const frame = document.querySelector('iframe');
            const loaded = new Promise(resolve => frame.onload = resolve);
            frame.src = source;
            await loaded;
        }, [theme, `/sample/?tab=${tab}`]);
        await page.frameLocator('iframe').locator('.page-tabs .active').waitFor();
        await page.evaluate(connect);
    }

    for (const tab of Tabs)
        test(`tabs and content line up with the main window: ${tab}`, async () => {
            await open('light', tab);
            const { outer, inner } = await page.evaluate(() => {
                const textLeft = element => {
                    const range = element.ownerDocument.createRange();
                    range.selectNodeContents(element.firstChild);
                    return range.getBoundingClientRect().left;
                };
                const frame = document.querySelector('iframe'), offset = frame.getBoundingClientRect(), content = frame.contentDocument;
                const bar = content.querySelector('.page-tabs').getBoundingClientRect(), body = content.body.getBoundingClientRect();
                const list = document.querySelector('header > ul').getBoundingClientRect(), header = document.querySelector('header').getBoundingClientRect();
                return {
                    outer: { text: textLeft(document.querySelector('header a')), end: list.right, line: header.bottom },
                    inner: { text: offset.left + textLeft(content.querySelector('.page-tabs button')), content: offset.left + body.left, end: offset.left + bar.right, top: offset.top + bar.top }
                };
            });
            const near = (actual, expected, name) => assert.ok(Math.abs(actual - expected) <= 1, `${name}: ${actual}, expected ${expected}`);
            near(inner.text, outer.text, 'text of the first tab');
            near(inner.content, outer.text, 'content');
            near(inner.end, outer.end, 'end of the tab line');
            near(inner.top, outer.line + 10, 'top of the tabs');
        });

    for (const theme of Themes)
        test(`the page has the colors of the program: ${theme}`, async () => {
            await open(theme, 'list');
            const colors = await page.evaluate(() => {
                const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
                const color = (owner, value) => {
                    const element = owner.body.appendChild(owner.createElement('i'));
                    element.style.color = value;
                    canvas.fillStyle = owner.defaultView.getComputedStyle(element).color;
                    element.remove();
                    canvas.fillRect(0, 0, 1, 1);
                    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
                };
                const content = document.querySelector('iframe').contentDocument;
                // The same colors without the program are the default values of the library
                const pairs = [['--bg', '--p-surface'], ['--text', '--p-text'], ['--text-soft', '--p-text-2'], ['--text-faint', '--p-muted'], ['--tab', '--p-tab-inactive'], ['--line', '--p-border'], ['--line-strong', '--p-border-strong'], ['--primary', '--bs-primary']];
                const compare = () => pairs.map(([own, program]) => [own, color(content, `var(${own})`), color(document, `var(${program})`)]);
                const given = compare();
                for (const name of [...content.documentElement.style].filter(x => x.startsWith('--vendo-')))
                    content.documentElement.style.removeProperty(name);
                return [...given, ...compare().map(([name, ...x]) => [`${name} by default`, ...x])];
            });
            // Mixed grays differ by a few units, which the eye does not see
            const different = colors.filter(([, own, program]) => own.some((x, i) => Math.abs(x - program[i]) > 16));
            assert.deepEqual(different, []);
        });
});
