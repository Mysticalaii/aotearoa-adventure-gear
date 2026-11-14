/**
 * site-chrome.js
 * Behaviour shared by every page: toast messages, product-card templates, the Help panel,
 * the header search box, newsletter sign-up forms, the current-page nav highlight and the footer year.
 * Depends on: products-data.js, cart-store.js, validation.js and Bootstrap's JavaScript bundle.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var ui = (AAG.ui = {});

  /* ---------- toast messages ------------------------------------------------------------ */
  function toastArea() {
    var area = doc.getElementById('toast-area');
    if (!area) {
      area = doc.createElement('div');
      area.id = 'toast-area';
      area.className = 'aag-toast-area';
      area.setAttribute('aria-live', 'polite');
      doc.body.appendChild(area);
    }
    return area;
  }

  /** Show a short message. type: '' (info), 'success' or 'error'. */
  ui.toast = function (message, type) {
    var el = doc.createElement('div');
    el.className = 'aag-toast' + (type ? ' aag-toast--' + type : '');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    var icon = doc.createElement('i');
    icon.className = 'bi ' + (type === 'error' ? 'bi-exclamation-octagon-fill' : 'bi-check-circle-fill');
    icon.setAttribute('aria-hidden', 'true');
    var text = doc.createElement('span');
    text.textContent = message;
    el.appendChild(icon);
    el.appendChild(text);
    toastArea().appendChild(el);
    global.setTimeout(function () { el.remove(); }, type === 'error' ? 6500 : 4000);
  };

  /* ---------- product card templates --------------------------------------------------- */
  /**
   * HTML for a product card. variant: 'grid' (default), 'lead' (large home card), 'row' (shop list), 'featured'.
   * All text from the data file is escaped before it is placed into markup.
   */
  ui.productCard = function (p, variant) {
    var esc = AAG.escapeHTML;
    var price = AAG.formatNZD(AAG.priceFor(p, AAG.defaultModel(p)));
    var link = 'product.html?id=' + encodeURIComponent(p.id);
    var rating = AAG.stars(p.rating) + ' <span class="aag-rating-count">(' + AAG.reviewCount(p) + ')</span>';
    var addBtn = '<button type="button" class="btn btn-aag btn-sm" data-add-to-cart="' + esc(p.id) + '"><i class="bi bi-cart-plus" aria-hidden="true"></i> Add to cart</button>';

    if (variant === 'row') {
      return '<article class="product-row">' +
        '<a href="' + link + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.image) + '" alt="" loading="lazy"></a>' +
        '<div class="d-flex flex-column gap-1">' +
          '<h3 class="product-card__name h6 mb-0"><a href="' + link + '" class="stretched-link text-decoration-none">' + esc(p.name) + '</a></h3>' +
          '<div>' + rating + '</div>' +
          '<div class="product-card__price">' + price + '</div>' +
          '<div class="position-relative" style="z-index:2">' + addBtn + '</div>' +
        '</div></article>';
    }
    var cls = 'product-card' + (variant === 'lead' ? ' product-card--lead' : '');
    return '<article class="' + cls + '">' +
      '<a class="product-card__media" href="' + link + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.image) + '" alt="" loading="lazy"></a>' +
      '<div class="product-card__body">' +
        '<h3 class="product-card__name"><a href="' + link + '">' + esc(p.name) + '</a></h3>' +
        '<div>' + rating + '</div>' +
        (variant === 'featured' ? '<p class="small text-secondary mb-1">' + esc(p.summary) + '</p>' : '') +
        '<div class="product-card__price">' + price + '</div>' +
        '<div class="product-card__actions">' + addBtn + '</div>' +
      '</div></article>';
  };

  /* One click handler for every "Add to cart" button on a card (event delegation). */
  doc.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-add-to-cart]');
    if (!btn) { return; }
    var id = btn.getAttribute('data-add-to-cart');
    var product = AAG.getProduct(id);
    var model = product ? AAG.defaultModel(product) : 0;
    var result = AAG.cart.add(id, model, 1);
    var detail = product && product.models.length > 1 ? ' (option: ' + product.models[model].label + '; change it on the product page)' : '';
    ui.toast(result.ok ? result.message + detail : result.message, result.ok ? 'success' : 'error');
  });

  /* ---------- Help panel (the "Help" link in the navigation) --------------------------------- */
  function buildHelpPanel() {
    if (doc.getElementById('help-panel')) { return; }
    var t = AAG.config;
    var panel = doc.createElement('div');
    panel.className = 'offcanvas offcanvas-end';
    panel.id = 'help-panel';
    panel.tabIndex = -1;
    panel.setAttribute('aria-labelledby', 'help-panel-title');
    panel.innerHTML =
      '<div class="offcanvas-header"><h2 class="offcanvas-title h4" id="help-panel-title">Help and delivery</h2>' +
      '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close help"></button></div>' +
      '<div class="offcanvas-body"><div class="accordion" id="help-accordion">' +
      helpItem('h1', 'How much is delivery?', 'Standard delivery (2 to 5 working days) is ' + AAG.formatNZD(t.standardShippingFee) + ', and it is <strong>free on orders over ' + AAG.formatNZD(t.freeShippingThreshold) + '</strong>, applied automatically at checkout. Next-day delivery is ' + AAG.formatNZD(t.nextDayShippingFee) + '.', true) +
      helpItem('h2', 'Do you accept discount codes?', 'Yes. Enter a code in the cart or at the voucher link in checkout. Try KIWI10 for 10% off, or SUMMIT50 for $50 off orders over $300.') +
      helpItem('h3', 'What is your returns policy?', 'Unused gear can be returned within 30 days in its original packaging for a full refund.') +
      helpItem('h4', 'How do I contact you?', 'Email <a href="mailto:hello@aotearoaadventuregear.example">hello@aotearoaadventuregear.example</a> or call 0800 555 0199 (Monday to Friday, 8:30am to 5pm).') +
      '</div><p class="small text-secondary mt-4 mb-0">This is a demonstration shop built for a web development assessment. No real orders or payments are processed.</p></div>';
    doc.body.appendChild(panel);
  }
  function helpItem(id, question, answerHTML, open) {
    return '<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button' + (open ? '' : ' collapsed') + '" type="button" data-bs-toggle="collapse" data-bs-target="#' + id + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="' + id + '">' + question + '</button></h3>' +
      '<div id="' + id + '" class="accordion-collapse collapse' + (open ? ' show' : '') + '" data-bs-parent="#help-accordion"><div class="accordion-body">' + answerHTML + '</div></div></div>';
  }
  buildHelpPanel();

  /* ---------- header search (home page): validated, then hands the term to the shop page ------------ */
  function initHeaderSearch() {
    doc.querySelectorAll('[data-header-search]').forEach(function (form) {
      AAG.validation.attach(form, {
        onValid: function (f, values) {
          global.location.href = 'shop.html?q=' + encodeURIComponent(values.q || '') + '#products';
        }
      });
    });
  }

  /* ---------- newsletter forms ------------------------------------------------------------------------- */
  function initNewsletter() {
    doc.querySelectorAll('[data-newsletter]').forEach(function (form) {
      AAG.validation.attach(form, {
        onValid: function (f, values) {
          // Demonstration only: the address is not sent anywhere or stored.
          var note = f.querySelector('[data-newsletter-note]');
          if (note) {
            note.textContent = 'Thanks! A confirmation would be sent to ' + values.email + ' (demonstration only, nothing was stored).';
            note.classList.remove('d-none');
          }
          f.reset();
          f.querySelectorAll('.is-valid, .is-invalid').forEach(function (el) { el.classList.remove('is-valid', 'is-invalid'); });
        }
      });
    });
  }

  /* ---------- current page highlight and footer year ------------------------------------------------ */
  function markCurrentPage() {
    var page = (global.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var group = { 'index.html': 'index.html', 'shop.html': 'shop.html', 'product.html': 'shop.html', 'cart.html': 'cart.html', 'shipping.html': 'cart.html', 'payment.html': 'cart.html' }[page];
    doc.querySelectorAll('.site-header .nav-link[href]').forEach(function (a) {
      if (a.getAttribute('href').indexOf('#') !== -1) { return; }          // anchors (About, Help) are not pages
      var target = a.getAttribute('href').split('#')[0].toLowerCase();
      if (target && target === group) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
    });
  }

  doc.addEventListener('DOMContentLoaded', function () {
    initHeaderSearch();
    initNewsletter();
    markCurrentPage();
    doc.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    AAG.cart.refreshBadges();
  });
})(window);
