import { defineConfig } from 'vitepress';

const origin = 'https://checkout.uxcart.de';
export default defineConfig({
    title: 'UxCart.Checkout – Stefan Eik Christiansen',
    locales: {
        root: { label: 'English', lang: 'en-GB' },
        de: { label: 'Deutsch', lang: 'de-DE' },
        en: { label: 'English', lang: 'en-GB' },
    },
    head: [['link', { rel: 'icon', href: '/mark.svg' }]],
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
