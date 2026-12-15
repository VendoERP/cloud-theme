import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { readText } from './sheets.mjs';
import { createThemeBuilder, distFiles, readTheme, root } from './theme.mjs';

const { version } = JSON.parse(readText(path.join(root, 'package.json')));
const builder = createThemeBuilder();
const theme = readTheme('default');
const errors = [...builder.errors, ...builder.themeErrors(theme).map(error => `themes/default.json: ${error}`)];
if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
}

const directory = path.join(root, 'dist', 'css');
fs.mkdirSync(directory, { recursive: true });
for (const [name, text] of Object.entries(distFiles(builder, theme, version))) {
    fs.writeFileSync(path.join(directory, name), text);
    const gzip = zlib.gzipSync(text, { level: 9 }).length;
    const brotli = zlib.brotliCompressSync(text).length;
    console.log(`dist/css/${name}: ${Buffer.byteLength(text)} B, gzip ${gzip} B, brotli ${brotli} B`);
}
