import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../website/.vitepress/dist/' + file, import.meta.url), 'utf8');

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
        assert.ok(html.includes(de ? 'Der Kopf dahinter' : 'The mind behind it'));
        assert.ok(html.includes(de ? '1 von 1' : '1 of 1'));
        assert.ok(html.includes('href="https://uxcart.de/brand.css"'));
        assert.ok(html.includes('href="https://uxcart.de/img/mark.svg"'));
        assert.ok(html.includes(`src="https://uxcart.de/img/SEC-001-${locale}.svg"`));
        const profile = 'https://uxcart.de/stefan-eik-christiansen/' + (de ? '' : 'en/');
        const footer = html.split('<footer>')[1].split('</footer>')[0];
        assert.ok(footer.includes('href="' + profile + '">Stefan Eik Christiansen</a>'));
        const legalLabel = de ? 'Impressum' : 'Legal notice (DE)';
        assert.ok(footer.includes(`href="https://uxcart.de/impressum/" hreflang="de">${legalLabel}</a>`));
        const privacy = de ? 'https://uxcart.de/datenschutz/' : 'https://uxcart.de/privacy/';
        const privacyLabel = de ? 'Datenschutz' : 'Privacy notice';
        assert.ok(footer.includes(`href="${privacy}">${privacyLabel}</a>`));
        const contact = html.split('<nav class="links" aria-label="' + (de ? 'Kontakt' : 'Contact') + '">')[1].split('</nav>')[0];
        const appointment = de ? 'https://uxcart.de/termin/' : 'https://uxcart.de/en/appointment/';
        assert.ok(contact.includes('href="' + appointment + '">' + (de ? 'Lass uns sprechen' : 'Let’s talk')));
        assert.doesNotMatch(contact, /mailto:/);
        assert.ok(contact.includes('href="https://www.linkedin.com/in/stefan-eik-christiansen/">LinkedIn ↗</a>'));
        assert.ok(contact.includes('href="https://github.com/stefan-eik-christiansen">GitHub ↗</a>'));
        const hint = de ? 'Öffnet in einem neuen Tab' : 'Opens in a new tab';
        assert.ok(html.includes('id="new-tab-hint" hidden>' + hint + '</span>'));
        const anchors = html.match(/<a [^>]+>/g);
        const home = de ? 'https://uxcart.de/' : 'https://uxcart.de/en/';
        const mode = de ? 'Dunkle Ansicht' : 'Dark mode';
        assert.ok(html.includes('aria-label="' + mode + '" aria-pressed="false"'));
        assert.ok(html.includes('id="check-dark-mode"'));
        const brand = html.split('<div class="brand">')[1].split('</div>')[0];
        assert.ok(brand.includes('href="' + home + '"'));
        assert.equal(brand.replace(/<[^>]*>|\s/g, ''), 'UxCart.Checkout');
        assert.match(brand, /<a class="brand-home"[^>]*>\s*UxCart\s*<\/a>/);
        assert.equal(brand.match(/<a /g).length, 1);
        assert.equal(anchors.length, 19);
        for (const anchor of anchors) {
            if (anchor.includes('href="https://') && !anchor.includes('href="' + home + '"')) {
                assert.match(anchor, /target="_blank"/);
                assert.match(anchor, /rel="noopener"/);
                assert.match(anchor, /aria-describedby="new-tab-hint"/);
            } else {
                assert.doesNotMatch(anchor, /target=|new-tab-hint/);
            }
        }
        for (const [action, name] of [
            ['Contact', 'Appointment'],
            ['Contact', 'LinkedIn'],
            ['Profile', 'Stefan Eik Christiansen'],
            ['Repository', 'GitHub'],
            ['Repository', 'All projects'],
            ['Language Switch', de ? 'EN' : 'DE'],
        ]) {
            assert.ok(html.includes('data-matomo-action="' + action + '" data-matomo-name="' + name + '"'));
        }
        const cards = html
            .split(/<article[^>]*>/)
            .slice(1)
            .map((part) => part.split('</article>')[0]);
        assert.equal(cards.length, 3);
        assert.deepEqual(
            [...html.matchAll(/data-matomo-action="Project Click" data-matomo-name="([^"]+)"/g)].map((m) => m[1]),
            ['Manual Spec', 'IP2Location', 'Co-Create'],
        );
        const destinations = [
            'https://checkout.uxcart.de/ShopwarePluginManualSpecification/' + (de ? 'de/' : ''),
            'https://github.com/stefan-eik-christiansen/SecIp2Location',
            'https://github.com/stefan-eik-christiansen/SecCoCreateElement',
        ];
        destinations.forEach((href, i) => {
            assert.ok(cards[i].includes('src="https://uxcart.de/img/SEC-00' + (i + 2) + '.svg"'));
            const links = [...cards[i].matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
            assert.deepEqual(links, [href, href, href]);
        });
    });
}

test('Checkout uses the shared consent module and brand assets', () => {
    assert.ok(read('checkout-analytics.mjs').includes('https://uxcart.de/consent/banner.js'));
    for (const locale of ['de', 'en']) {
        const html = read(locale + '/index.html');
        assert.doesNotMatch(html, /href="\/mark.svg"|href="\/assets\/[^"]+\.woff2"/);
    }
});
