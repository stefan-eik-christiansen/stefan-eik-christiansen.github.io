const tracker = 'https://mat.uxcart.de/';
const origin = 'https://checkout.uxcart.de';
const choice = 'uxcart_analytics_v1';
const cookieOptions = '; Domain=uxcart.de; Path=/; Secure; SameSite=Lax';
const copy = {
    de: {
        settings: 'Statistik-Cookies',
        text: 'Darf UxCart mit Matomo Seitenaufrufe und Klicks auswerten? Ein Cookie auf uxcart.de erkennt diesen Browser bei späteren Besuchen auf UxCart und Checkout bis zu 13 Monate wieder. Deine Wahl gilt 6 Monate und lässt sich hier jederzeit ändern.',
        yes: 'Erlauben',
        no: 'Ablehnen',
        saved: 'Auswahl gespeichert',
    },
    en: {
        settings: 'Analytics cookies',
        text: 'May UxCart use Matomo to measure page views and clicks? A cookie on uxcart.de recognises this browser on return visits to UxCart and Checkout for up to 13 months. Your choice lasts 6 months and you can change it here at any time.',
        yes: 'Allow',
        no: 'Decline',
        saved: 'Choice saved',
    },
};

function preference({ document, navigator }) {
    if (
        navigator.doNotTrack === '1' ||
        navigator.globalPrivacyControl === true ||
        /(?:^|;\s*)mtm_consent_removed=/.test(document.cookie)
    )
        return 'blocked';
    return document.cookie
        .split(/;\s*/)
        .find((value) => value.startsWith(choice + '='))
        ?.split('=')[1];
}

function pageUrl(location) {
    const url = new URL(location.pathname, origin);
    for (const [key, value] of new URLSearchParams(location.search)) {
        if (/^(utm|mtm)_(source|medium|campaign|content|term|keyword|cid|group|placement)$/.test(key)) {
            url.searchParams.append(key, value);
        }
    }
    return url.href;
}

function consentControl(document, choose) {
    const details = document.createElement('details');
    details.className = 'ux-statistics';
    details.innerHTML = '<summary></summary><p></p><button type="button"></button><button type="button"></button>';
    const [summary, text, yes, no] = details.children;
    yes.onclick = () => choose('yes');
    no.onclick = () => choose('no');
    const style = document.createElement('style');
    style.textContent = `
        .ux-statistics {font: 14px/1.45 'Instrument Sans Variable', sans-serif; padding: 14px 0;}
        .ux-statistics summary {cursor: pointer; font-weight: 600;}
        .ux-statistics p {max-width: 76ch; margin: 8px 0;}
        .ux-statistics button {display:inline-block; font:inherit; border:1px solid currentColor; border-radius:24px;
            padding:10px 18px; margin-right:12px; background:transparent; color:inherit; cursor:pointer;}
        .ux-statistics button:hover, .ux-statistics button[aria-pressed=true] {background:var(--ink);color:var(--paper);}
    `;
    document.head.appendChild(style);
    document.querySelector('footer').after(details);
    return (language, state, saved) => {
        const labels = copy[language] || copy.en;
        details.hidden = state === 'blocked';
        details.open = !state;
        summary.textContent = labels.settings + (saved ? ' · ' + labels.saved : '');
        text.textContent = labels.text;
        yes.textContent = labels.yes;
        no.textContent = labels.no;
        yes.setAttribute('aria-pressed', String(state === 'yes'));
        no.setAttribute('aria-pressed', String(state === 'no'));
        if (saved) summary.focus();
    };
}

export function startTracking(browser, control = consentControl) {
    const { document, location } = browser;
    if (location.origin !== origin || location.pathname === '/') return;
    let previous;
    let initialized = false;
    let active = false;
    let notFound = false;
    let render;

    function send(...command) {
        (browser._paq ??= []).push(command);
    }

    function initialize() {
        initialized = true;
        send('setTrackerUrl', tracker + 'matomo.php');
        send('setSiteId', '1');
        send('setDomains', ['uxcart.de', 'checkout.uxcart.de']);
        send('setSecureCookie', true);
        send('setCookieDomain', '*.uxcart.de');
        send('setCookiePath', '/');
        send('setVisitorCookieTimeout', 33955200);
        const script = document.createElement('script');
        script.async = true;
        script.src = tracker + 'matomo.js';
        document.head.appendChild(script);
    }

    function choose(value) {
        document.cookie = choice + '=' + value + '; Max-Age=15552000' + cookieOptions;
        if (value === 'no') {
            if (initialized) send('deleteCookies');
            for (const entry of document.cookie.split(/;\s*/)) {
                const name = entry.split('=')[0];
                if (/^_pk_(id|ses|ref|cvar|hsr)\.1\.[a-f0-9]+$/i.test(name)) {
                    document.cookie = name + '=; Max-Age=0' + cookieOptions;
                }
            }
        }
        if (value === 'no' && preference(browser) === 'yes') {
            active = false;
            previous = undefined;
            return;
        }
        pageView(notFound, preference(browser) === value);
    }

    function pageView(isNotFound = false, saved = false) {
        notFound = isNotFound;
        const path = location.pathname;
        const portfolio = /^\/(en|de)\/(index.html)?$/.test(path);
        const spec = path.startsWith('/ShopwarePluginManualSpecification/');
        active = !isNotFound && (portfolio || spec);
        if (!active) {
            previous = undefined;
            return;
        }
        const language = document.documentElement.lang.split('-')[0];
        const state = preference(browser);
        render ??= control(document, choose);
        render(language, state, saved);
        if (state !== 'yes') {
            previous = undefined;
            return;
        }
        const url = pageUrl(location);
        if (previous === url) return;
        if (!initialized) initialize();
        if (previous) send('setReferrerUrl', previous);
        send('setCustomUrl', url);
        send('setCustomDimension', 1, portfolio ? 'Portfolio' : 'Documentation');
        send('setCustomDimension', 2, language.toUpperCase());
        send(
            'setDocumentTitle',
            (portfolio ? 'Portfolio' : 'Manual Spec') + ' / ' + language.toUpperCase() + ' / ' + document.title,
        );
        send('trackPageView');
        previous = url;
    }

    function click(event) {
        if (!active || !previous || preference(browser) !== 'yes' || (event.type === 'auxclick' && event.button !== 1))
            return;
        const link = event.target.closest('a');
        const item = link?.closest('[data-matomo-action]');
        if (!item) return;
        const { matomoAction, matomoName } = item.dataset;
        send('trackEvent', 'Portfolio', matomoAction, matomoName);
    }

    document.addEventListener('click', click, true);
    document.addEventListener('auxclick', click, true);
    return pageView;
}
