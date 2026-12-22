import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minifySource, readText, withBanner } from './sheets.mjs';

export const addonsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'addons');
export const addonsLibrary = path.join(addonsRoot, 'lib');

// Styles of add-ons have their own version, separate from the stylesheet of Vendo.Cloud
export function addonsMinCss() {
    const { version } = JSON.parse(readText(path.join(addonsRoot, 'package.json')));
    return withBanner(minifySource(readText(path.join(addonsLibrary, 'theme.css'))), `/*! Vendo add-on theme v${version} */`) + '\n';
}

const Types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

// Serves the sample page and the library from the sources
export async function serveAddons(port = 0) {
    const server = http.createServer((request, response) => {
        const name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        const file = path.join(addonsRoot, name.endsWith('/') ? name + 'index.html' : name);
        if (!file.startsWith(addonsRoot + path.sep) || !fs.existsSync(file) || !Types[path.extname(file)]) {
            response.writeHead(404);
            response.end();
            return;
        }

        response.writeHead(200, { 'content-type': Types[path.extname(file)], 'cache-control': 'no-store' });
        fs.createReadStream(file).pipe(response);
    });
    await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve));
    return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { origin } = await serveAddons(Number(process.env.PORT ?? 8767));
    console.log(`${origin}/sample/`);
}
