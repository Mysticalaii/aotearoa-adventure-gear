/**
 * cart-store.js
 * The shopping cart: add / change / remove lines, coupons, shipping choice and all totals.
 * State is kept in localStorage (so it survives moving between pages) with an in-memory fallback
 * when storage is blocked. Every page asks this one module for totals, so the cart, shipping and
 * payment summaries can never disagree.
 *
 * The free shipping rule lives here: standard delivery is automatically free when the goods total
 * (after any discount) is OVER $600. Next-day delivery is always charged.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var CART_KEY = 'aag.cart.v1';
  var COUPON_KEY = 'aag.coupon.v1';
  var memory = {};                     // fallback if localStorage is unavailable (private mode, blocked)

  /* ---------- storage helpers -------------------------------------------------- */
  function read(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return memory[key] !== undefined ? memory[key] : fallback;
    }
  }
  function write(key, value) {
    memory[key] = value;
    try {
      if (value === null) { global.localStorage.removeItem(key); } else { global.localStorage.setItem(key, JSON.stringify(value)); }
    } catch (e) { /* storage unavailable: keep the in-memory copy */ }
  }

  /* ---------- cart lines ---------------------------------------------------------
     A line is { productId, modelIndex, qty }. Lines are keyed by product + model. */
  function lineKey(line) { return line.productId + '#' + line.modelIndex; }

  function getLines() {
    var lines = read(CART_KEY, []);
    // Drop anything that no longer matches a product (protects against edited storage)
    return lines.filter(function (l) {
      return AAG.getProduct(l.productId) && Number.isInteger(l.qty) && l.qty > 0;
    });
  }
  function saveLines(lines) { write(CART_KEY, lines); announce(); }

  function announce() {
    updateBadges();
    global.document.dispatchEvent(new CustomEvent('aag:cart-changed'));
  }

  function updateBadges() {
    var count = AAG.cart.count();
    global.document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.setAttribute('aria-label', count + (count === 1 ? ' item' : ' items') + ' in cart');
    });
  }

  /* ---------- public API ------------------------------------------------------------ */
  AAG.cart = {
    /** Add a product. Quantity is clamped to the allowed range and the stock level. */
    add: function (productId, modelIndex, qty) {
      var product = AAG.getProduct(productId);
      if (!product) { return { ok: false, message: 'That product is no longer available.' }; }
      qty = parseInt(qty, 10);
      if (!Number.isInteger(qty) || qty < 1) { return { ok: false, message: 'Please choose a quantity of at least 1.' }; }
      var lines = getLines();
      var limit = Math.min(AAG.config.maxQuantityPerLine, product.stock);
      var key = productId + '#' + (modelIndex || 0);
      var existing = lines.filter(function (l) { return lineKey(l) === key; })[0];
      if (existing) {
        if (existing.qty + qty > limit) {
          existing.qty = limit;
          saveLines(lines);
          return { ok: true, message: 'Quantity limited to ' + limit + ' per order for this item.' };
        }
        existing.qty += qty;
      } else {
        lines.push({ productId: productId, modelIndex: modelIndex || 0, qty: Math.min(qty, limit) });
      }
      saveLines(lines);
      return { ok: true, message: product.name + ' added to your cart.' };
    },

    /** Set the quantity of one line (0 or less removes it). */
    setQty: function (productId, modelIndex, qty) {
      var lines = getLines();
      var product = AAG.getProduct(productId);
      var limit = Math.min(AAG.config.maxQuantityPerLine, product ? product.stock : 1);
      qty = Math.max(0, Math.min(parseInt(qty, 10) || 0, limit));
      var key = productId + '#' + modelIndex;
      lines = lines.map(function (l) { return lineKey(l) === key ? { productId: l.productId, modelIndex: l.modelIndex, qty: qty } : l; })
                   .filter(function (l) { return l.qty > 0; });
      saveLines(lines);
    },

    remove: function (productId, modelIndex) { this.setQty(productId, modelIndex, 0); },
    clear: function () { write(CART_KEY, null); write(COUPON_KEY, null); announce(); },

    /** Number of items (sum of quantities). */
    count: function () { return getLines().reduce(function (n, l) { return n + l.qty; }, 0); },

    /** Lines with the product and price details filled in, ready to render. */
    items: function () {
      return getLines().map(function (l) {
        var product = AAG.getProduct(l.productId);
        var unit = AAG.priceFor(product, l.modelIndex);
        return {
          product: product, modelIndex: l.modelIndex, modelLabel: (product.models[l.modelIndex] || {}).label || '',
          qty: l.qty, unitPrice: unit, lineTotal: unit * l.qty
        };
      });
    },

    /* ----- coupons ----- */
    coupon: function () { return read(COUPON_KEY, null); },
    applyCoupon: function (codeRaw) {
      var code = String(codeRaw || '').trim().toUpperCase();
      var def = AAG.coupons[code];
      if (!def) { return { ok: false, message: 'Sorry, "' + code + '" is not a valid code.' }; }
      var subtotal = this.subtotal();
      if (subtotal < def.minSpend) {
        return { ok: false, message: 'Code ' + code + ' needs a spend of at least ' + AAG.formatNZD(def.minSpend) + '.' };
      }
      write(COUPON_KEY, code);
      announce();
      return { ok: true, message: 'Code ' + code + ' applied: ' + def.label + '.' };
    },
    removeCoupon: function () { write(COUPON_KEY, null); announce(); },

    subtotal: function () { return this.items().reduce(function (n, i) { return n + i.lineTotal; }, 0); },

    discount: function () {
      var code = this.coupon();
      var def = code && AAG.coupons[code];
      var subtotal = this.subtotal();
      if (!def || subtotal < def.minSpend) { return 0; }
      var amount = def.type === 'percent' ? subtotal * def.value / 100 : def.value;
      return Math.min(subtotal, Math.round(amount * 100) / 100);
    },

    /** Goods total after discount: this is the figure compared with the free shipping threshold. */
    goodsTotal: function () { return Math.max(0, this.subtotal() - this.discount()); },

    /** Is standard delivery free? Strictly OVER the threshold. */
    qualifiesForFreeShipping: function () { return this.goodsTotal() > AAG.config.freeShippingThreshold; },

    /** Amount still needed to unlock free shipping (0 when already unlocked). */
    amountToFreeShipping: function () {
      if (this.qualifiesForFreeShipping()) { return 0; }
      // "over $600" means $600.01 or more, so one cent above the gap
      return Math.round((AAG.config.freeShippingThreshold - this.goodsTotal() + 0.01) * 100) / 100;
    },

    /** Shipping cost for a method: 'standard' or 'nextday'. */
    shippingCost: function (method) {
      if (this.count() === 0) { return 0; }
      if (method === 'nextday') { return AAG.config.nextDayShippingFee; }
      return this.qualifiesForFreeShipping() ? 0 : AAG.config.standardShippingFee;
    },

    /** Full totals object for any summary panel. */
    totals: function (method) {
      var subtotal = this.subtotal();
      var discount = this.discount();
      var shipping = this.shippingCost(method || 'standard');
      var total = Math.max(0, subtotal - discount) + shipping;
      var gst = Math.round(total * AAG.config.gstRate / (1 + AAG.config.gstRate) * 100) / 100;   // GST already inside prices
      return { subtotal: subtotal, discount: discount, shipping: shipping, gst: gst, total: total,
               freeShipping: this.qualifiesForFreeShipping(), method: method || 'standard' };
    },

    refreshBadges: updateBadges
  };

  // Keep the header badge right when the page loads and when another tab changes the cart
  global.document.addEventListener('DOMContentLoaded', updateBadges);
  global.addEventListener('storage', function (e) { if (e.key === CART_KEY || e.key === COUPON_KEY) { announce(); } });
})(window);
