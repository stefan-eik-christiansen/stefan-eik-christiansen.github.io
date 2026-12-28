import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../website/.vitepress/dist/' + file, import.meta.url), 'utf8');

test('default route opens English', () => {
    assert.match(read('index.html'), /content="0;url=\/en\/"/);
});

for (const locale of ['de', 'en']) {
    test(locale + ' portfolio and project links', () => {
        const html = read(locale + '/index.html');
        const de = locale === 'de';
        assert.ok(html.includes('lang="' + (de ? 'de-DE' : 'en-GB') + '"'));
        assert.ok(html.includes('href="/' + (de ? 'en' : 'de') + '/"'));
        assert.ok(html.includes('https://checkout.uxcart.de/' + locale + '/'));
        assert.ok(html.includes(de ? 'Der Kopf dahinter.' : 'The mind behind it.'));
        assert.ok(html.includes(de ? '1 von 1' : '1 of 1'));
        assert.match(html, />\s*SEC-001\s*<\/text>/);
        const profile = 'https://uxcart.de/stefan-eik-christiansen/' + (de ? '' : 'en/');
        const footer = html.split('<footer>')[1].split('</footer>')[0];
        assert.ok(footer.includes('<a href="' + profile + '">Stefan Eik Christiansen</a>'));
        const contact = html.split('<nav aria-label="' + (de ? 'Kontakt' : 'Contact') + '">')[1].split('</nav>')[0];
        assert.ok(contact.includes('href="mailto:order@uxcart.de">' + (de ? 'Lass uns sprechen' : 'Let’s talk')));
        assert.ok(contact.includes('href="https://www.linkedin.com/in/stefan-eik-christiansen/"'));
        assert.ok(contact.includes('href="https://github.com/stefan-eik-christiansen"'));
        const cards = html.split('<article>').slice(1).map(part => part.split('</article>')[0]);
        assert.equal(cards.length, 3);
        const destinations = [
            'https://checkout.uxcart.de/ShopwarePluginManualSpecification/',
            'https://github.com/stefan-eik-christiansen/SecIp2Location',
            'https://github.com/stefan-eik-christiansen/SecCoCreateElement',
        ];
        destinations.forEach((href, i) => {
            assert.ok(cards[i].includes('>SEC-00' + (i + 2) + '</text>'));
            const links = [...cards[i].matchAll(/href="([^"]+)"/g)].map(match => match[1]);
            assert.deepEqual(links, [href, href, href]);
        });
    });
}
