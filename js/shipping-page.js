/**
 * shipping-page.js
 * Step 2 of checkout: delivery details form, delivery options and the FREE SHIPPING offer (Task 2a, required element 3).
 *
 * Offer rule: when the goods total (after any discount) is OVER $600, standard delivery is free automatically.
 * Below that, the page shows how much more to spend. Next-day delivery is always charged.
 * Totals come from AAG.cart so they match the cart and payment pages.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var money = AAG.formatNZD;
  var STORE_KEY = 'aag.shipping.v1';
  var form, deliveryDate;

  function currentMethod() {
    var checked = doc.querySelector('input[name="shippingMethod"]:checked');
    return checked ? checked.value : 'standard';
  }

  /** Update the two option cards and the summary after the cart, discount or choice changes. */
  function refresh() {
    var cfg = AAG.config;
    var free = AAG.cart.qualifiesForFreeShipping();
    doc.getElementById('standard-price').innerHTML = free ? '<strong class="text-success">FREE</strong>' : money(cfg.standardShippingFee);
    doc.getElementById('standard-note').textContent = free ? 'Between 2 and 5 working days. Free because your order is over ' + money(cfg.freeShippingThreshold) + '.' : 'Between 2 and 5 working days.';
    doc.getElementById('nextday-price').textContent = money(cfg.nextDayShippingFee);

    AAG.summary.renderFreeShipping(doc.getElementById('free-ship-banner'));
    AAG.summary.renderMiniItems(doc.getElementById('mini-items'));
    AAG.summary.renderTotals(doc.getElementById('summary-totals'), currentMethod());
    updateDateLimits();
  }

  /** Earliest delivery: tomorrow for next-day, two days away for standard. Latest: 90 days. */
  function updateDateLimits() {
    var today = new Date();
    var earliest = AAG.validation.addDays(today, currentMethod() === 'nextday' ? 1 : 2);
    deliveryDate.min = AAG.validation.toISODate(earliest);
    deliveryDate.max = AAG.validation.toISODate(AAG.validation.addDays(today, 90));
    if (deliveryDate.value) { AAG.validation.validateField(deliveryDate, form); }
  }

  function saved() {
    try { return JSON.parse(global.sessionStorage.getItem(STORE_KEY)) || null; } catch (e) { return null; }
  }
  function save(values) {
    try { global.sessionStorage.setItem(STORE_KEY, JSON.stringify(values)); } catch (e) { /* storage blocked: payment page will ask again */ }
  }

  doc.addEventListener('DOMContentLoaded', function () {
    form = doc.getElementById('shipping-form');
    deliveryDate = doc.getElementById('deliveryDate');

    // Nothing to ship: explain and stop
    if (AAG.cart.count() === 0) {
      doc.getElementById('shipping-empty').classList.remove('d-none');
      doc.getElementById('shipping-content').classList.add('d-none');
      return;
    }

    // Restore details if the customer comes back from the payment page
    var prior = saved();
    if (prior) {
      Object.keys(prior).forEach(function (name) {
        var el = form.elements[name];
        if (!el) { return; }
        if (el.length && el[0] && el[0].type === 'radio') { Array.prototype.forEach.call(el, function (r) { r.checked = (r.value === prior[name]); }); }
        else { el.value = prior[name]; }
      });
    }

    refresh();
    doc.querySelectorAll('input[name="shippingMethod"]').forEach(function (r) { r.addEventListener('change', refresh); });
    doc.addEventListener('aag:cart-changed', refresh);

    // Voucher (discount code) can change the goods total and so unlock or lose free shipping
    AAG.summary.bindCouponForm(doc.getElementById('coupon-form'), refresh);

    // The postcode rule depends on the country, so recheck it when the country changes
    doc.getElementById('country').addEventListener('change', function () {
      var pc = doc.getElementById('postcode');
      if (pc.value) { AAG.validation.validateField(pc, form); }
    });

    AAG.validation.attach(form, {
      onValid: function (f, values) {
        values.shippingMethod = currentMethod();
        save(values);
        global.location.href = 'payment.html';
      }
    });

    doc.getElementById('cancel-btn').addEventListener('click', function () { global.location.href = 'cart.html'; });
  });
})(window);
