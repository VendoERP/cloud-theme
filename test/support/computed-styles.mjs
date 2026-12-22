import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');

// View of the mock page, its color mode and window width; mlist is the phone layout of a list
export const Pages = ['list', 'event', 'invoice'].flatMap(view => ['light', 'dark'].map(mode => ({ view, mode, width: 1440 })))
    .concat(['light', 'dark'].map(mode => ({ view: 'mlist', mode, width: 500 })));

// Serves the mock page with the framework stylesheet as tagbites.css and the theme as theme.css; the browser gets no other network access
export async function openMockBrowser() {
    let styles = { framework: '', theme: '' };
    const server = http.createServer((request, response) => {
        const name = new URL(request.url, 'http://localhost').pathname.slice(1);
        if (name === 'theme.css' || name === 'tagbites.css') {
            response.writeHead(200, { 'content-type': 'text/css', 'cache-control': 'no-store' });
            response.end(name === 'theme.css' ? styles.theme : styles.framework);
            return;
        }

        const file = path.join(fixtures, name);
        if (name !== 'mock.html' || !fs.existsSync(file)) {
            response.writeHead(404);
            response.end();
            return;
        }

        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        fs.createReadStream(file).pipe(response);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;

    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext();
    await context.route(url => !url.href.startsWith(origin), route => route.abort());
    const page = await context.newPage();

    return {
        // A theme that includes the framework comes with an empty framework stylesheet
        async computedStyles({ framework = '', theme }, { view, mode, width }, rootAttributes = {}) {
            styles = { framework, theme };
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`${origin}/mock.html?view=${view}&theme=${mode}`, { waitUntil: 'load' });
            return await page.evaluate(collectStyles, rootAttributes);
        },
        async close() {
            await browser.close();
            server.close();
        },
    };
}

// Runs in the page: one entry per element and pseudo-element, with every standard computed property
export async function collectStyles(rootAttributes) {
    for (const [name, value] of Object.entries(rootAttributes))
        document.documentElement.setAttribute(name, value);

    // Changed attributes start transitions, and the end values are the ones to compare
    getComputedStyle(document.body).color;
    for (const animation of document.getAnimations())
        if (animation instanceof CSSTransition)
            animation.finish();

    // Scroll-driven animations get their progress only after a frame, and one with an inactive timeline is never ready
    const ready = Promise.all(document.getAnimations().map(a => a.ready.catch(() => null)));
    await Promise.race([ready, new Promise(resolve => setTimeout(resolve, 500))]);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const properties = [...getComputedStyle(document.documentElement)].filter(p => !p.startsWith('--'));
    const elements = [document.documentElement, ...document.documentElement.querySelectorAll('*')];
    const path = element => {
        const parts = [];
        for (let e = element; e && e !== document.documentElement; e = e.parentElement)
            parts.unshift(`${e.tagName.toLowerCase()}:nth-child(${[...e.parentElement.children].indexOf(e) + 1})`);
        return parts.join('>') || 'html';
    };

    const result = {};
    for (const element of elements)
        for (const pseudo of [null, '::before', '::after']) {
            const style = getComputedStyle(element, pseudo);
            result[path(element) + (pseudo ?? '')] = properties.map(p => style.getPropertyValue(p));
        }

    return { properties, styles: result };
}

// Lists differing properties as "element: property expected -> actual", at most limit lines
export function compareStyles(expected, actual, limit = 20) {
    const differences = [];
    for (const [key, values] of Object.entries(expected.styles)) {
        const other = actual.styles[key];
        if (other == null) {
            differences.push(`${key}: missing`);
            continue;
        }

        values.forEach((value, i) => {
            if (other[i] !== value)
                differences.push(`${key}: ${expected.properties[i]} ${value} -> ${other[i]}`);
        });
    }

    return { count: differences.length, sample: differences.slice(0, limit) };
}
