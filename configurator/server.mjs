import { exec } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readText } from '../build/sheets.mjs';
import { createThemeBuilder, readTheme, root, themesDirectory } from '../build/theme.mjs';

const Port = Number(process.env.PORT ?? 8766);
const Host = '127.0.0.1';
const OwnOrigins = new Set([`http://${Host}:${Port}`, `http://localhost:${Port}`]);
const ThemeId = /^[a-z0-9][a-z0-9-]{0,40}$/;
const SourceChangeDelayMs = 150;
const configuratorDirectory = path.dirname(fileURLToPath(import.meta.url));
const StaticFiles = {
    '/': [path.join(configuratorDirectory, 'index.html'), 'text/html; charset=utf-8'],
    '/panel.js': [path.join(configuratorDirectory, 'panel.js'), 'text/javascript; charset=utf-8'],
    '/generator.mjs': [path.join(root, 'src', 'settings', 'generator.mjs'), 'text/javascript; charset=utf-8'],
};

let builder = createThemeBuilder();
let previewTheme = readTheme('default');
let version = 1;
let previewCss = '';
let buildError = null;
const listeners = new Set();

rebuildPreview();

const server = http.createServer(async (request, response) => {
    try {
        await handle(request, response);
    }
    catch (error) {
        send(response, 500, { error: error.message });
    }
});
server.listen(Port, Host, () => {
    const url = `http://${Host}:${Port}/`;
    console.log(`Configurator: ${url}`);
    if (!process.argv.includes('--no-open'))
        openBrowser(url);
});

let sourceTimer = null;
fs.watch(path.join(root, 'src'), { recursive: true }, () => {
    clearTimeout(sourceTimer);
    sourceTimer = setTimeout(onSourcesChanged, SourceChangeDelayMs);
});

async function handle(request, response) {
    // A page on another site could reach this server through a DNS name that resolves to 127.0.0.1
    if (!OwnOrigins.has(`http://${request.headers.host}`))
        return send(response, 421, { error: 'Unknown host' });

    const url = new URL(request.url, `http://${request.headers.host}`);
    const route = `${request.method} ${url.pathname}`;
    if (route === 'GET /theme/cloud-theme.css')
        return sendText(response, previewCss, 'text/css; charset=utf-8', { 'access-control-allow-origin': '*' });

    if (request.method !== 'GET' && !OwnOrigins.has(request.headers.origin))
        return send(response, 403, { error: 'Requests that change data are accepted only from the configurator page' });

    if (request.method === 'GET' && url.pathname in StaticFiles)
        return sendText(response, readText(StaticFiles[url.pathname][0]), StaticFiles[url.pathname][1]);
    if (route === 'GET /api/settings')
        return send(response, 200, builder.settings);
    if (route === 'GET /api/events')
        return openEvents(request, response);
    if (route === 'GET /api/themes')
        return send(response, 200, listThemes());
    if (route === 'POST /api/preview') {
        const theme = await readJson(request);
        const errors = builder.themeErrors(theme);
        if (errors.length)
            return send(response, 400, { error: errors.join('; ') });

        previewTheme = theme;
        rebuildPreview();
        return send(response, 200, previewState());
    }

    const themeMatch = /^\/api\/themes\/([^/]+)$/.exec(url.pathname);
    if (themeMatch == null || !ThemeId.test(themeMatch[1]))
        return send(response, 404, { error: 'Not found' });

    const file = path.join(themesDirectory, themeMatch[1] + '.json');
    if (!fs.existsSync(file))
        return send(response, 404, { error: 'No such theme' });
    if (request.method === 'GET')
        return sendText(response, readText(file), 'application/json; charset=utf-8');
    if (request.method === 'PUT') {
        const theme = await readJson(request);
        const errors = builder.themeErrors(theme);
        if (errors.length)
            return send(response, 400, { error: errors.join('; ') });

        fs.writeFileSync(file, JSON.stringify({ name: theme.name, settings: theme.settings }, null, 2) + '\n');
        return send(response, 200, listThemes());
    }

    return send(response, 405, { error: 'Method not allowed' });
}

function rebuildPreview() {
    try {
        previewCss = builder.css(previewTheme);
        buildError = builder.errors.length ? builder.errors.join('\n') : null;
    }
    catch (error) {
        buildError = error.message;
    }
    version++;
}

function onSourcesChanged() {
    try {
        builder = createThemeBuilder();
    }
    catch (error) {
        buildError = error.message;
        broadcast(previewState());
        return;
    }
    rebuildPreview();
    console.log(buildError ? `Sources changed, errors:\n${buildError}` : `Sources changed, preview version ${version}`);
    broadcast(previewState());
}

function previewState() {
    return { href: `http://${Host}:${Port}/theme/cloud-theme.css?v=${version}`, version, error: buildError };
}

function listThemes() {
    return fs.readdirSync(themesDirectory).filter(f => f.endsWith('.json')).map(f => {
        const id = f.slice(0, -'.json'.length);
        return { id, name: readTheme(id).name ?? id };
    });
}

function openEvents(request, response) {
    response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    response.write(`data: ${JSON.stringify(previewState())}\n\n`);
    listeners.add(response);
    request.on('close', () => listeners.delete(response));
}

function broadcast(state) {
    for (const response of listeners)
        response.write(`data: ${JSON.stringify(state)}\n\n`);
}

async function readJson(request) {
    if (!request.headers['content-type']?.startsWith('application/json'))
        throw new Error('Expected application/json');

    let body = '';
    for await (const chunk of request)
        body += chunk;
    return JSON.parse(body);
}

function send(response, status, value) {
    sendText(response, JSON.stringify(value), 'application/json; charset=utf-8', {}, status);
}

function sendText(response, text, contentType, headers = {}, status = 200) {
    response.writeHead(status, { 'content-type': contentType, 'cache-control': 'no-store', ...headers });
    response.end(text);
}

function openBrowser(url) {
    const command = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
    exec(command, error => { if (error) console.log(`Open ${url} in the browser`); });
}
