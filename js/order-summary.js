/**
 * order-summary.js
 * Draws the "Summary" panel and the free-shipping banner used on the cart, shipping and payment pages.
 * Every figure comes from AAG.cart.totals(), so all three pages always agree.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var esc = AAG.escapeHTML;
  var money = AAG.formatNZD;

  function line(label, value, extraClass) {
    return '<div class="summary-line' + (extraClass ? ' ' + extraClass : '') + '"><span>' + label + '</span><span>' + value + '</span></div>';
  }

  AAG.summary = {
    /** Totals block: subtotal, discount, shipping, GST (already included in prices) and the order total. */
    renderTotals: function (el, method) {
      if (!el) { return; }
      var t = AAG.cart.totals(method);
      var code = AAG.cart.coupon();
      var html = line('Subtotal', money(t.subtotal));
      if (t.discount > 0) { html += line('Discount (' + esc(code) + ')', '-' + money(t.discount), 'summary-line--discount'); }
      html += line('Shipping', t.shipping === 0 ? '<strong class="text-success">FREE</strong>' : money(t.shipping));
      html += line('GST (15%, included)', money(t.gst));
      html += line('Total', money(t.total), 'summary-line--total');
      el.innerHTML = html;
    },

    /** Compact list of the items being bought (shipping and payment pages). */
    renderMiniItems: function (el) {
      if (!el) { return; }
      var items = AAG.cart.items();
      if (!items.length) { el.innerHTML = '<p class="text-secondary mb-0">Your cart is empty.</p>'; return; }
      el.innerHTML = items.map(function (i) {
        return '<div class="d-flex gap-3 align-items-center mb-3">' +
          '<img src="' + esc(i.product.image) + '" alt="" width="72" height="72" class="rounded border" style="object-fit:cover">' +
          '<div class="flex-grow-1"><div class="fw-bold">' + esc(i.product.name) + '</div>' +
          '<div class="small text-secondary">' + esc(i.modelLabel) + ' &times; ' + i.qty + '</div></div>' +
          '<div class="fw-bold">' + money(i.lineTotal) + '</div></div>';
      }).join('');
    },

    /**
     * Free shipping banner. Under the threshold it shows how much more to spend with a progress bar;
     * over it, it confirms that standard delivery is free.
     */
    renderFreeShipping: function (el) {
      if (!el) { return; }
      var threshold = AAG.config.freeShippingThreshold;
      if (AAG.cart.count() === 0) { el.classList.add('d-none'); return; }
      el.classList.remove('d-none');
      if (AAG.cart.qualifiesForFreeShipping()) {
        el.className = 'free-ship-banner is-unlocked';
        el.innerHTML = '<i class="bi bi-gift-fill me-1" aria-hidden="true"></i> <strong>Free shipping unlocked!</strong> Your order is over ' + money(threshold) + ', so standard delivery is free.' +
          '<div class="progress mt-2" role="progressbar" aria-label="Progress to free shipping" aria-valuenow="100" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:100%"></div></div>';
      } else {
        var pct = Math.min(100, Math.round(AAG.cart.goodsTotal() / threshold * 100));
        el.className = 'free-ship-banner';
        el.innerHTML = '<i class="bi bi-truck me-1" aria-hidden="true"></i> Spend <strong>' + money(AAG.cart.amountToFreeShipping()) + '</strong> more to get <strong>free shipping</strong> (orders over ' + money(threshold) + ').' +
          '<div class="progress mt-2" role="progressbar" aria-label="Progress to free shipping" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:' + pct + '%"></div></div>';
      }
    },

    /** Coupon form shared by the cart page and the voucher area on the shipping and payment pages. */
    bindCouponForm: function (form, onChange) {
      if (!form) { return; }
      var status = form.querySelector('[data-coupon-status]');
      AAG.validation.attach(form, {
        onValid: function (f, values) {
          var result = AAG.cart.applyCoupon(values.couponCode);
          if (status) {
            status.textContent = result.message;
            status.className = 'small mt-2 fw-bold ' + (result.ok ? 'text-success' : 'text-danger');
          }
          if (!result.ok) {
            var field = f.querySelector('#couponCode');
            AAG.validation.showError(field, result.message);
            field.focus();
          } else {
            f.querySelector('#couponCode').value = '';
          }
          if (onChange) { onChange(); }
        }
      });
    }
  };

  doc.addEventListener('DOMContentLoaded', function () {
    // The Next / Cancel / steps are plain links, nothing else to wire here
  });
})(window);
