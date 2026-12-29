import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTracking } from '../website/public/checkout-analytics.mjs';

const origin = 'https://checkout.uxcart.de';

function session(url = origin + '/de/', cookie = '') {
    const scripts = [];
    const listeners = {};
    const document = {
        cookie,
        title: 'checkout.',
        documentElement: { lang: 'de-DE' },
        createElement: () => ({}),
        head: { appendChild: (node) => scripts.push(node) },
        addEventListener: (type, listener) => {
            listeners[type] = listener;
        },
    };
    const browser = { location: new URL(url), document, navigator: {} };
    const state = { browser, document, scripts };
    state.visit = startTracking(browser, (_, choose) => {
        state.choose = choose;
        return (language, value) => {
            state.choice = { language, value };
        };
    });
    state.commands = (name) => (browser._paq || []).filter((command) => command[0] === name);
    state.click = (type = 'click', button = 0) => {
        const item = { dataset: { matomoAction: 'Contact', matomoName: 'Email' } };
        listeners[type]({ type, button, target: { closest: () => ({ closest: () => item }) } });
    };
    return state;
}

test('no tracking on local hosts, redirects or 404 pages', () => {
    assert.equal(session('http://127.0.0.1:4187/de/').visit, undefined);
    assert.equal(session(origin + '/').visit, undefined);
    const s = session(undefined, 'uxcart_analytics_v1=yes');
    s.browser.location.href = origin + '/de/';
    s.visit(true);
    assert.deepEqual(s.scripts, []);
    assert.equal(s.browser._paq, undefined);
});

test('load once after consent, respect decline, withdrawal and renewed permission', () => {
    const s = session();
    s.visit();
    s.click();
    s.choose('no');
    assert.equal(s.browser._paq, undefined);
    assert.deepEqual(s.scripts, []);
    s.choose('yes');
    assert.match(s.document.cookie, /Domain=uxcart.de; Path=\/; Secure; SameSite=Lax/);
    s.click();
    s.click('auxclick', 2);
    s.choose('no');
    s.click();
    assert.equal(s.commands('deleteCookies').length, 1);
    assert.deepEqual(s.commands('trackEvent'), [['trackEvent', 'Portfolio', 'Contact', 'Email']]);
    s.choose('yes');
    s.click('auxclick', 1);
    assert.equal(s.commands('trackEvent').length, 2);
    assert.deepEqual(s.scripts, [{ async: true, src: 'https://mat.uxcart.de/matomo.js' }]);
    assert.deepEqual(s.commands('setSiteId'), [['setSiteId', '1']]);
    assert.deepEqual(s.commands('setCookieDomain'), [['setCookieDomain', '*.uxcart.de']]);
    assert.equal(s.commands('enableLinkTracking').length, 0);
});

test('existing choice, language switch, history, clean campaign URLs and no duplicate views', () => {
    const s = session(origin + '/de/?utm_source=blog&email=private#section', 'uxcart_analytics_v1=yes');
    s.visit();
    s.visit();
    s.browser.location.hash = '#changed';
    s.visit();
    s.browser.location.href = origin + '/en/';
    s.document.documentElement.lang = 'en-GB';
    s.visit();
    assert.equal(s.choice.language, 'en');
    s.browser.location.href = origin + '/de/';
    s.visit();
    assert.deepEqual(
        s.commands('setCustomUrl').map((row) => row[1]),
        [origin + '/de/?utm_source=blog', origin + '/en/', origin + '/de/'],
    );
    assert.equal(s.commands('trackPageView').length, 3);
    assert.equal(s.commands('setReferrerUrl').length, 2);
    assert.equal(s.scripts.length, 1);
    const spec = session(origin + '/ShopwarePluginManualSpecification/de/', 'uxcart_analytics_v1=yes');
    spec.visit();
    assert.match(spec.commands('setDocumentTitle')[0][1], /^Manual Spec \/ DE/);
});

test('Matomo opt-out, Do Not Track and GPC override approval', () => {
    for (const key of ['cookie', 'doNotTrack', 'globalPrivacyControl']) {
        const s = session(undefined, 'uxcart_analytics_v1=yes');
        if (key === 'cookie') s.document.cookie += '; mtm_consent_removed=1';
        else s.browser.navigator[key] = key === 'doNotTrack' ? '1' : true;
        s.visit();
        s.click();
        assert.equal(s.browser._paq, undefined);
        assert.equal(s.scripts.length, 0);
    }
});

test('withdrawal in another tab stops events and page views without a reload', () => {
    const s = session(undefined, 'uxcart_analytics_v1=yes');
    s.visit();
    s.document.cookie = 'uxcart_analytics_v1=no';
    s.click();
    s.browser.location.href = origin + '/en/';
    s.visit();
    assert.equal(s.commands('trackEvent').length, 0);
    assert.equal(s.commands('trackPageView').length, 1);
});
