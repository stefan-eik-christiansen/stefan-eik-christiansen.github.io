<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import Edition from './Edition.vue';
import Package from './Package.vue';
const { lang, page, isDark } = useData();
const de = computed(() => lang.value.startsWith('de'));
const profile = 'https://uxcart.de/stefan-eik-christiansen/';
const newTab = { target: '_blank', rel: 'noopener', 'aria-describedby': 'new-tab-hint' };
const github = 'https://github.com/stefan-eik-christiansen';
const projectArrow = (href) => new URL(href).hostname === 'checkout.uxcart.de' ? '' : ' ↗';
const projects = computed(() => [
    {
        name: 'Manual Spec',
        serial: 'SEC-002',
        color: '#ac9afd',
        href: 'https://checkout.uxcart.de/ShopwarePluginManualSpecification/' + (de.value ? 'de/' : ''),
        de: [
            'Standardentwurf',
            'So lieferst du mit jeder Version deiner Shopware-Erweiterung das passende Handbuch aus.',
        ],
        en: ['Draft standard', 'Ship the right manual with every version of your Shopware extension.'],
    },
    {
        name: 'IP2Location',
        serial: 'SEC-003',
        color: '#ff8a53',
        href: github + '/SecIp2Location',
        de: ['Shopware-Plugin', 'Zeige Besuchern deines Shops passende Standorte in ihrer Nähe.'],
        en: ['Shopware plugin', 'Show visitors nearby locations on your Shopware pages.'],
    },
    {
        name: 'Co-Create',
        serial: 'SEC-004',
        color: '#aedce9',
        href: github + '/SecCoCreateElement',
        de: [
            'Shopware-Plugin',
            'Gestalte Shopware-Erlebniswelten gemeinsam mit deinem KI-Agenten in HTML, Twig und CSS.',
        ],
        en: ['Shopware plugin', 'Build Shopware Shopping Experiences with your AI agent using HTML, Twig and CSS.'],
    },
]);
</script>
<template>
    <div id="ux-shop">
        <span id="new-tab-hint" hidden>{{ de ? 'Öffnet in einem neuen Tab' : 'Opens in a new tab' }}</span>
        <header>
            <div class="brand">
                <a class="brand-home" :href="de ? 'https://uxcart.de/' : 'https://uxcart.de/en/'">
                    <svg
                        width="32"
                        height="32"
                        viewBox="0 0 32 32"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.4"
                        aria-hidden="true"
                    >
                        <path d="M4 10h24l2 19H2zM10 11V8a6 6 0 0 1 12 0v3M10 19l4 4 8-9" />
                    </svg>UxCart
                </a>
                <span class="brand-dot" aria-hidden="true">.</span>
                <span>Checkout</span>
            </div>
            <nav aria-label="Navigation">
                <a
                    data-matomo-action="Language Switch"
                    :data-matomo-name="de ? 'EN' : 'DE'"
                    :href="de ? '/en/' : '/de/'"
                    :hreflang="de ? 'en' : 'de'"
                    :aria-label="de ? 'English' : 'Deutsch'"
                    >{{ de ? 'EN' : 'DE' }}</a
                ><a v-bind="newTab" data-matomo-action="Repository" data-matomo-name="GitHub" :href="github"
                    >GitHub ↗</a
                >
                <button
                    class="appearance"
                    type="button"
                    :aria-label="de ? 'Dunkle Ansicht' : 'Dark mode'"
                    :aria-pressed="isDark"
                    @click="isDark = !isDark"
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" fill="none" stroke-width="1.7" />
                        <path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor" />
                    </svg>
                </button>
            </nav>
        </header>
        <main v-if="page.isNotFound">
            <h1>404</h1>
            <a href="/de/">Deutsch</a> · <a href="/en/">English</a>
        </main>
        <main v-else>
            <div class="hero">
                <h1 v-if="de">Ich checke ein.<br />Du checkst aus</h1>
                <h1 v-else>Check out what<br />I’ve checked in</h1>
                <p>
                    {{
                        de
                            ? 'Keine Kreditkarte. Versandkostenfrei. Open Source.'
                            : 'No credit card. Free Shipping. Open Source.'
                    }}
                </p>
                <div class="ticket" aria-hidden="true">
                    {{ de ? 'PREIS PRO PROJEKT' : 'PRICE PER PROJECT' }}<b>{{ de ? '0,00 €' : '€0.00' }}</b>
                    <div class="bars"></div>
                </div>
            </div>
            <div class="shelf">
                <article
                    data-matomo-action="Project Click"
                    :data-matomo-name="project.name"
                    v-for="project in projects"
                    :key="project.serial"
                >
                    <a v-bind="newTab" class="photo" :href="project.href" :aria-label="project.name"
                        ><Package :name="project.name" :serial="project.serial" :color="project.color"
                    /></a>
                    <small>{{ project[de ? 'de' : 'en'][0] }}</small>
                    <h2>
                        <a v-bind="newTab" :href="project.href">{{ project.name }}{{ projectArrow(project.href) }}</a>
                    </h2>
                    <p>{{ project[de ? 'de' : 'en'][1] }}</p>
                    <div class="row">
                        <span>{{ de ? '0,00 €' : '€0.00' }}</span
                        ><a
                            v-bind="newTab"
                            class="project"
                            :href="project.href"
                            :aria-label="(de ? 'Zum Projekt ' : 'Check out ') + project.name"
                            >{{ de ? 'Zum Projekt' : 'Check out' }}{{ projectArrow(project.href) }}</a
                        >
                    </div>
                </article>
            </div>
            <section class="profile" aria-labelledby="sec-title">
                <figure><Edition :de="de" /></figure>
                <div>
                    <template v-if="de"
                        ><small>Open Source. Offen für Neues.</small>
                        <h2 id="sec-title">Der Kopf dahinter</h2>
                        <p>
                            Ich bin <strong>Stefan Eik Christiansen</strong>. Ich entwickle Software für Shopware und
                            den E-Commerce. Dabei frage ich mich immer wieder, ob’s auch einfacher geht.
                        </p>
                        <h3>Die Software ist kostenlos.<br />Meine Erfahrung ist unbezahlbar</h3>
                        <p>Über mein Honorar können wir trotzdem reden.</p>
                        <p>
                            Ob Festanstellung, Beratung oder gemeinsames Projekt – ich freue mich darauf, dich
                            kennenzulernen.
                        </p>
                    </template>
                    <template v-else>
                        <small>Open source. Open to opportunities.</small>
                        <h2 id="sec-title">The mind behind it</h2>
                        <p>
                            I’m <strong>Stefan Eik Christiansen</strong>. I build software for Shopware and e-commerce.
                            I keep asking myself whether there’s a simpler way.
                        </p>
                        <h3>The software is free.<br />My experience is priceless</h3>
                        <p>We can still talk about my rates.</p>
                        <p>I’m open to a permanent role, consulting work or a project we can build together.</p>
                    </template>
                    <nav :aria-label="de ? 'Kontakt' : 'Contact'">
                        <a data-matomo-action="Contact" data-matomo-name="Email" href="mailto:order@uxcart.de"
                            >{{ de ? 'Lass uns sprechen' : 'Let’s talk' }}</a
                        >
                        <a
                            v-bind="newTab"
                            data-matomo-action="Contact"
                            data-matomo-name="LinkedIn"
                            href="https://www.linkedin.com/in/stefan-eik-christiansen/"
                            >LinkedIn ↗</a
                        >
                        <a v-bind="newTab" data-matomo-action="Repository" data-matomo-name="GitHub" :href="github"
                            >GitHub ↗</a
                        >
                    </nav>
                </div>
            </section>
        </main>
        <footer>
            <span>
                {{ de ? 'Von' : 'By' }}
                <a
                    v-bind="newTab"
                    data-matomo-action="Profile"
                    data-matomo-name="Stefan Eik Christiansen"
                    :href="de ? profile : profile + 'en/'"
                    >Stefan Eik Christiansen ↗</a
                >
            </span>
            <div>
                <a v-bind="newTab" href="https://uxcart.de/impressum/" hreflang="de"
                    >{{ de ? 'Impressum' : 'Legal notice (DE)' }} ↗</a
                >
                <a v-bind="newTab" :href="de ? 'https://uxcart.de/datenschutz/' : 'https://uxcart.de/privacy/'"
                    >{{ de ? 'Datenschutz' : 'Privacy notice' }} ↗</a
                >
                <a
                    v-bind="newTab"
                    data-matomo-action="Repository"
                    data-matomo-name="All projects"
                    :href="github + '?tab=repositories'"
                    >{{ de ? 'Alle Projekte' : 'All projects' }} ↗</a
                >
            </div>
        </footer>
    </div>
</template>
