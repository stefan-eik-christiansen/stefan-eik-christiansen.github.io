import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const publicRoot = new URL('../../../uxcart-de/public/', import.meta.url);
const types = {
    '.mjs': 'text/javascript',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
};

// Only these files may be served from the sibling project.
const shared = new Set([
    '/brand.css',
    '/consent/banner.js',
    '/consent/banner.css',
    '/consent/statistics.svg',
    '/fonts/instrument-sans-latin-wght-normal.woff2',
    '/fonts/geist-mono-latin-wght-normal.woff2',
    ...['bag', 'appearance', 'mark', 'SEC-001-de', 'SEC-001-en', 'SEC-002', 'SEC-003', 'SEC-004']
        .map(name => '/img/' + name + '.svg'),
]);

async function asset(path) {
    try {
        return await readFile(new URL(path.slice(1), publicRoot));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        // A standalone Checkout clone can use the published assets.
        const response = await fetch('https://uxcart.de' + path, { redirect: 'error' });
        if (!response.ok) throw new Error('Cannot load ' + path + ' from UxCart');
        return Buffer.from(await response.arrayBuffer());
    }
}

function serveAssets(server, dev = true) {
    server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0];
        // Vite dev does not allow dynamic imports directly from public/.
        const analytics = dev && path === '/checkout-analytics.mjs';
        if (!analytics && !shared.has(path)) return next();
        try {
            const file = analytics
                ? await readFile(new URL('../public/checkout-analytics.mjs', import.meta.url))
                : await asset(path);
            res.setHeader('Content-Type', types[extname(path)]);
            res.end(file);
        } catch (error) {
            next(error);
        }
    });
}

export const localAssets = {
    name: 'uxcart-local-assets',
    configureServer: serveAssets,
    configurePreviewServer(server) {
        serveAssets(server, false);
        // Keep the published HTML intact and resolve its shared assets locally in preview.
        server.middlewares.use(async (req, res, next) => {
            const path = req.url.split('?')[0];
            if (!/^\/(de|en)\/(index\.html)?$/.test(path)) return next();
            try {
                const file = new URL('./dist/' + path.split('/')[1] + '/index.html', import.meta.url);
                const html = await readFile(file, 'utf8');
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(html.replaceAll(/https:\/\/uxcart\.de(?=\/(?:brand\.css|img\/))/g, ''));
            } catch (error) {
                next(error);
            }
        });
    },
};

export default {
    appType: 'mpa',
    plugins: [localAssets],
};
