# Petovaa: Shopify Theme

Pet supplies store for toys, grooming, feeding and comfort products. Includes a 3D “virtual pet studio” section built with Three.js and 63 product-specific landing templates.

**Status:** in development; the storefront is password-protected at [https://petovaa.shop/](https://petovaa.shop/).

![Petovaa storefront](https://raw.githubusercontent.com/Kareem-Mohammed-Stack/Karieemmohamed/main/src/assets/projects/petovaa.jpg)

## Built with

- Liquid
- Three.js
- Product landing templates
- OS 2.0 sections
- Base theme: Beauty by LuminTheme (Online Store 2.0), customised

## Theme at a glance

| Sections | Snippets | Templates |
|---|---|---|
| 108 | 140 | 92 |

## Structure

```
assets/     CSS, JavaScript and images
config/     theme settings schema and data
layout/     theme.liquid and other layouts
locales/    translations
sections/   Online Store 2.0 sections
snippets/   reusable Liquid partials
templates/  JSON page templates
```

## Local development

Requires [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) and access to a Shopify store.

```bash
shopify theme dev --store <your-store>.myshopify.com      # local preview with hot reload
shopify theme check                                     # lint Liquid and JSON
shopify theme push --unpublished                        # upload as a new unpublished theme
```

Changes are previewed on an unpublished theme before going live.

## Author

**Kareem Mohamed**, Shopify Developer & Front-End Developer

[Portfolio](https://kareem-mohammed-stack.github.io/Karieemmohamed/) · [LinkedIn](https://www.linkedin.com/in/kareem-mohamed-00b921356/) · [GitHub](https://github.com/Kareem-Mohammed-Stack) · [CV (PDF)](https://github.com/Kareem-Mohammed-Stack/professional-cv/raw/main/Kareem_Mohamed_CV.pdf)
