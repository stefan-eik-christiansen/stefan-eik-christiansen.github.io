# checkout. – Stefan Eik Christiansen

Open-source Shopware projects and portfolio in [English](https://checkout.uxcart.de/en/) and [German](https://checkout.uxcart.de/de/).

## Local development

Use Node.js 24 and npm. Run `npm ci` and `npm run docs:dev` for development.
Build and check both languages with `npm run docs:build && npm test`.

The VitePress theme in `website/.vitepress/theme/` contains the bilingual
project catalog and profile in `Layout.vue`. Keep serial numbers stable when
reordering projects. The root redirects to English.

## GitHub Pages

Use **GitHub Actions** as the Pages source and keep the custom domain
`checkout.uxcart.de`. Pushes to main build, test and publish the site.
Project Pages remain independent and use their repository paths.
