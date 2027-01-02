const tracker = 'https://mat.uxcart.de/';
const origin = 'https://checkout.uxcart.de';
const choice = 'uxcart_analytics_v1';
const cookieOptions = '; Domain=uxcart.de; Path=/; Secure; SameSite=Lax';

function preference({ document, navigator, location }, previewChoice) {
    if (
        navigator.doNotTrack === '1' ||
        navigator.globalPrivacyControl === true ||
        /(?:^|;\s*)mtm_consent_removed=/.test(document.cookie)
    )
        return 'blocked';
    if (location.origin !== origin) return previewChoice;
    return document.cookie.match(/(?:^|;\s*)uxcart_analytics_v1=(yes|no)(?:;|$)/)?.[1];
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
    const footer = document.querySelector('footer');
    const choice = document.createElement('span');
    choice.hidden = true;
    choice.innerHTML = '<button type="button" aria-controls="ux-statistics" aria-expanded="false">Cookies</button>';
    (footer.querySelector('div') || footer).append(choice);
    const host = document.createElement('div');
    host.id = 'ux-statistics';
    host.hidden = true;
    document.body.append(host);

    let latest;
    let render;
    const moduleUrl = location.origin === origin ? 'https://uxcart.de/consent/banner.js' : '/consent/banner.js';
    import(moduleUrl).then(module => {
        render = module.consentControl(host, choice, choose);
        render(...latest);
    }).catch(() => {
        // Keep withdrawal available if the shared module cannot be loaded.
        const button = choice.querySelector('button');
        button.removeAttribute('aria-controls');
        button.removeAttribute('aria-expanded');
        button.onclick = () => choose('no');
        render = (language, state) => {
            choice.hidden = state !== 'yes';
            button.textContent = language === 'de' ? 'Statistik widerrufen' : 'Withdraw analytics consent';
        };
        render(...latest);
    });
    return (...args) => {
        latest = args;
        render?.(...args);
    };
}

export function startTracking(browser, control = consentControl) {
    const { document, location } = browser;
    const production = location.origin === origin;
    if (!production && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
    if (location.pathname === '/') return;
    let previewChoice;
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
        if (!production) {
            previewChoice = value;
            pageView(notFound, true);
            return;
        }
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
            render?.(document.documentElement.lang.split('-')[0], 'blocked');
            previous = undefined;
            return;
        }
        const language = document.documentElement.lang.split('-')[0];
        const state = preference(browser, previewChoice);
        render ??= control(document, choose);
        render(language, state, saved);
        if (!production || state !== 'yes') {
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

    if (production) {
        document.addEventListener('click', click, true);
        document.addEventListener('auxclick', click, true);
    }
    return pageView;
}
