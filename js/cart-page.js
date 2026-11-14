/**
 * cart-page.js
 * Step 1 of checkout. Lists the cart lines with quantity steppers and remove buttons, applies discount codes,
 * shows the free-shipping progress, and moves on to the shipping page.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var esc = AAG.escapeHTML;
  var money = AAG.formatNZD;

  function lineHTML(item) {
    var p = item.product;
    var limit = Math.min(AAG.config.maxQuantityPerLine, p.stock);
    var inputId = 'qty-' + p.id + '-' + item.modelIndex;
    return '<article class="cart-line" data-product="' + esc(p.id) + '" data-model="' + item.modelIndex + '">' +
      '<a href="product.html?id=' + encodeURIComponent(p.id) + '"><img src="' + esc(p.image) + '" alt=""></a>' +
      '<div class="d-flex flex-column flex-md-row justify-content-between gap-3">' +
        '<div><h3 class="h6 mb-1"><a href="product.html?id=' + encodeURIComponent(p.id) + '" class="text-decoration-none">' + esc(p.name) + '</a></h3>' +
        '<p class="small text-secondary mb-1">' + esc(item.modelLabel) + '</p>' +
        '<p class="mb-2 fw-bold">' + money(item.unitPrice) + ' each</p>' +
        '<button type="button" class="btn btn-link btn-sm p-0 text-danger" data-remove><i class="bi bi-trash3" aria-hidden="true"></i> Remove<span class="visually-hidden"> ' + esc(p.name) + '</span></button></div>' +
        '<div class="text-md-end"><label class="visually-hidden" for="' + inputId + '">Quantity for ' + esc(p.name) + '</label>' +
        '<div class="qty-stepper"><button type="button" class="btn btn-aag-outline" data-qty-step="-1" aria-label="Decrease quantity"><i class="bi bi-dash" aria-hidden="true"></i></button>' +
        '<input id="' + inputId + '" class="form-control" type="number" inputmode="numeric" min="1" max="' + limit + '" step="1" value="' + item.qty + '" data-qty-input data-rules="quantity" required>' +
        '<button type="button" class="btn btn-aag-outline" data-qty-step="1" aria-label="Increase quantity"><i class="bi bi-plus" aria-hidden="true"></i></button></div>' +
        '<div class="fw-bold mt-2">' + money(item.lineTotal) + '</div></div>' +
      '</div></article>';
  }

  function renderAll() {
    var items = AAG.cart.items();
    var empty = doc.getElementById('cart-empty');
    var content = doc.getElementById('cart-content');
    empty.classList.toggle('d-none', items.length > 0);
    content.classList.toggle('d-none', items.length === 0);
    doc.getElementById('cart-lines').innerHTML = items.map(lineHTML).join('');

    AAG.summary.renderTotals(doc.getElementById('summary-totals'), 'standard');
    AAG.summary.renderFreeShipping(doc.getElementById('free-ship-banner'));

    var applied = doc.getElementById('coupon-applied');
    var code = AAG.cart.coupon();
    var active = code && AAG.cart.discount() > 0;
    applied.classList.toggle('d-none', !active);
    if (active) { doc.getElementById('coupon-applied-text').textContent = 'Code ' + code + ' applied: ' + AAG.coupons[code].label; }
    doc.getElementById('item-count').textContent = AAG.cart.count() + (AAG.cart.count() === 1 ? ' item' : ' items');
  }

  doc.addEventListener('DOMContentLoaded', function () {
    renderAll();
    var lines = doc.getElementById('cart-lines');

    // One listener for steppers, typing a quantity and remove buttons
    lines.addEventListener('click', function (e) {
      var row = e.target.closest('.cart-line');
      if (!row) { return; }
      var id = row.getAttribute('data-product'), model = parseInt(row.getAttribute('data-model'), 10);
      var step = e.target.closest('[data-qty-step]');
      if (step) {
        var input = row.querySelector('[data-qty-input]');
        var next = (parseInt(input.value, 10) || 1) + parseInt(step.getAttribute('data-qty-step'), 10);
        var max = parseInt(input.max, 10);
        if (next > max) { AAG.ui.toast('The most you can order of this item is ' + max + '.', 'error'); return; }
        if (next < 1) { next = 1; }
        AAG.cart.setQty(id, model, next);
        renderAll();
      }
      if (e.target.closest('[data-remove]')) {
        AAG.cart.remove(id, model);
        AAG.ui.toast('Item removed from your cart.');
        renderAll();
      }
    });
    lines.addEventListener('change', function (e) {
      var input = e.target.closest('[data-qty-input]');
      if (!input) { return; }
      var row = input.closest('.cart-line');
      var message = AAG.validation.validateField(input, row);
      if (message) { return; }               // error shown beside the field; the cart keeps its old quantity
      AAG.cart.setQty(row.getAttribute('data-product'), parseInt(row.getAttribute('data-model'), 10), parseInt(input.value, 10));
      renderAll();
    });

    // Discount code
    AAG.summary.bindCouponForm(doc.getElementById('coupon-form'), renderAll);
    doc.getElementById('remove-coupon').addEventListener('click', function () { AAG.cart.removeCoupon(); renderAll(); AAG.ui.toast('Discount code removed.'); });

    // Next: only when there is something to buy
    doc.getElementById('next-btn').addEventListener('click', function () {
      if (AAG.cart.count() === 0) { AAG.ui.toast('Your cart is empty. Add something first.', 'error'); return; }
      global.location.href = 'shipping.html';
    });

    // Cancel: confirm before emptying the cart
    var modalEl = doc.getElementById('cancel-modal');
    var modal = new global.bootstrap.Modal(modalEl);
    doc.getElementById('cancel-btn').addEventListener('click', function () { if (AAG.cart.count() > 0) { modal.show(); } else { global.location.href = 'shop.html'; } });
    doc.getElementById('confirm-clear').addEventListener('click', function () { AAG.cart.clear(); modal.hide(); renderAll(); AAG.ui.toast('Your cart is now empty.'); });
  });
})(window);
