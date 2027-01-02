import { defineConfig } from 'vitepress';
import { localAssets } from './local-assets.mjs';

const origin = 'https://checkout.uxcart.de';
export default ({ command }) => defineConfig({
    vite: { plugins: [localAssets] },
    title: 'UxCart.Checkout – Stefan Eik Christiansen',
    locales: {
        root: { label: 'English', lang: 'en-GB' },
        de: { label: 'Deutsch', lang: 'de-DE' },
        en: { label: 'English', lang: 'en-GB' },
    },
    head: [
        ['link', { rel: 'icon', href: command === 'build' ? 'https://uxcart.de/img/mark.svg' : '/img/mark.svg' }],
        ['link', { rel: 'stylesheet', href: command === 'build' ? 'https://uxcart.de/brand.css' : '/brand.css' }],
    ],
    transformHead({ pageData }) {
        if (pageData.isNotFound) return [['meta', { name: 'robots', content: 'noindex' }]];
        const lang = pageData.relativePath.startsWith('de/') ? 'de' : 'en';
        return [
            ['link', { rel: 'canonical', href: origin + '/' + lang + '/' }],
            ...['de', 'en', 'x-default'].map((hreflang) => [
                'link',
                {
                    rel: 'alternate',
                    hreflang,
                    href: origin + (hreflang === 'de' ? '/de/' : '/en/'),
                },
            ]),
        ];
    },
});
