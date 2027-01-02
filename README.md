# checkout. – Stefan Eik Christiansen

Open-source Shopware projects and portfolio in [English](https://checkout.uxcart.de/en/) and [German](https://checkout.uxcart.de/de/).

## Shared design

[UxCart](https://uxcart.de/) serves the shared stylesheet, fonts, icons, project illustrations
and cookie banner. Checkout adds its own price tags and catalog layout. The choice made
under “Cookies” in either footer applies to both sites.

## Local development

Use Node.js 24 and npm. Run `npm ci` and `npm run docs:dev` for development.
Build and check both languages with `npm run docs:build && npm test`. Run
`npm run docs:preview` to preview the build.

On localhost, both servers use the shared files from `../uxcart-de/public/` when available
and fetch missing assets from uxcart.de. The cookie banner keeps your choice in memory
until you reload the page. Local previews never load Matomo or store an analytics cookie.
Do Not Track and Global Privacy Control still suppress the banner.

The VitePress theme in `website/.vitepress/theme/` contains the bilingual
project catalog and profile in `Layout.vue`. Keep serial numbers stable when
reordering projects. The root redirects to English.

## GitHub Pages

Use **GitHub Actions** as the Pages source and keep the custom domain
`checkout.uxcart.de`. Pushes to main build, test and publish the site.
Project Pages remain independent and use their repository paths.
