# Aotearoa Adventure Gear: demonstration online store

A six-page, responsive e-commerce front end for a fictional New Zealand outdoor equipment retailer, built for
BIT703 Web Technologies, Assessment 2 (Cristopher Pathoumphanh, 5141146).

Everything runs in the browser. **Open `index.html` directly (double-click it); no web server, build step or internet
connection is needed.** There is no real ordering or payment: product data, reviews and discount codes are sample data.

## Pages (each follows its wireframe in `wireframes/`)

| Page | File | Wireframe |
|---|---|---|
| Home | `index.html` | `01-HomePage.png` |
| Shop | `shop.html` | `02-ShopPage.png` |
| Product detail | `product.html?id=...` | `03-ProductDetailPage.png` |
| Shopping cart (step 1) | `cart.html` | `04-ShoppingCartPage.png` |
| Shipping details (step 2) | `shipping.html` | `05-ShippingDetailPage.png` |
| Payment options (step 3) | `payment.html` | `06-PaymentOptionsPage.png` |

## Interactive features (JavaScript)

* **Featured products carousel** (home): autoplay, pause button, arrows, dots, swipe, keyboard, 2 products per view from 768px.
* **Floating anchor** (home): round button with a scroll-progress ring that opens a section menu with scroll-spy and smooth scrolling.
* **Free shipping over $600** (shipping page): standard delivery becomes free automatically when the goods total is over $600;
  a progress bar shows how much more to spend; next-day delivery is always $20.
* **Shopping cart**: add, change quantity, remove, discount codes (`KIWI10`, `SUMMIT50`), stored in `localStorage`.
* **Shop tools**: live search, category filter, price range, sorting, "Browse all".
* **Form validation** on every form: HTML5 attributes plus native JavaScript rules (`js/validation.js`).

Try it: add the Ruapehu tent and the Fiordland jacket to the cart, press **Next**, and see free shipping applied.
Test card number: `4242 4242 4242 4242`, any future expiry, any 3-digit code.

## Folder layout

```
index.html shop.html product.html cart.html shipping.html payment.html
css/        bootstrap.min.css, bootstrap-icons.min.css, fonts/, custom-theme.css, custom-layout.css, custom-components.css
js/         bootstrap.bundle.min.js (framework), products-data.js, cart-store.js, validation.js, site-chrome.js,
            carousel-featured.js, floating-anchor.js, order-summary.js, home-page.js, shop-page.js,
            product-page.js, cart-page.js, shipping-page.js, payment-page.js
images/     logo.png, logo-white.png, favicon.png, products/*.jpg, scenes/*.jpg
wireframes/ the six supplied wireframes and the supplied logo
```

Custom CSS is kept only in the three `custom-*.css` files. Responsive breakpoints: 576px, 768px, 992px and 1200px.

## Technology

* HTML5 structural elements, CSS3, native JavaScript (no jQuery).
* UI framework: **Bootstrap 5.3.9** and **Bootstrap Icons 1.13.2** (stored locally, MIT licence).
* Web fonts: **Lato** and **Montserrat** via Fontsource (stored locally, SIL Open Font Licence 1.1).
* The category photos are from Unsplash. The product photos come from Wikimedia Commons and show examples of the equipment in this fictional catalogue. See THIRD-PARTY.md for photographers, sources and licences. The client supplied the logo.

See `THIRD-PARTY.md` for licences.

## Browser support

Tested in Microsoft Edge (Chromium) at five screen widths. The code uses only standard HTML, CSS and JavaScript features
that current versions of Chrome, Edge, Firefox and Safari support, but it was not tested in the other browsers.
Pages respect the "reduce motion" setting (the carousel starts paused).

## Accessibility

Skip link, landmarks, labelled form controls, visible focus, error summaries that take focus, `aria-live` status messages
and a keyboard-operable carousel and menu. All text and key graphics were measured against WCAG 2.2 contrast
(text at least 4.5:1).
