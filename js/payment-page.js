/**
 * payment-page.js
 * Step 3 of checkout: choose Credit Card or PayPal, validate the card details and confirm the (demonstration) order.
 * Card details are checked in the browser only: they are never stored, logged or sent anywhere.
 * A real shop would hand card entry to a payment provider and validate again on the server.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var esc = AAG.escapeHTML;
  var STORE_KEY = 'aag.shipping.v1';

  function savedShipping() {
    try { return JSON.parse(global.sessionStorage.getItem(STORE_KEY)) || null; } catch (e) { return null; }
  }

  function orderNumber() {
    var d = new Date();
    var stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'AAG-' + stamp + '-' + String(Math.floor(10000 + Math.random() * 90000));
  }

  function selectedMethod() {
    var r = doc.querySelector('input[name="payMethod"]:checked');
    return r ? r.value : 'card';
  }

  /** Show only the fields for the chosen method; hidden fields are disabled so they are not validated. */
  function syncMethod() {
    var card = selectedMethod() === 'card';
    var fields = doc.getElementById('card-fields');
    fields.classList.toggle('d-none', !card);
    fields.querySelectorAll('input').forEach(function (i) { i.disabled = !card; });
    doc.getElementById('paypal-note').classList.toggle('d-none', card);
  }

  doc.addEventListener('DOMContentLoaded', function () {
    var ship = savedShipping();
    var blocked = doc.getElementById('payment-blocked');
    var content = doc.getElementById('payment-content');

    // Guard: need items and delivery details first
    if (AAG.cart.count() === 0 || !ship) {
      blocked.classList.remove('d-none');
      content.classList.add('d-none');
      doc.getElementById('blocked-text').textContent = AAG.cart.count() === 0
        ? 'Your cart is empty, so there is nothing to pay for yet.'
        : 'Please enter your delivery details before choosing how to pay.';
      doc.getElementById('blocked-link').setAttribute('href', AAG.cart.count() === 0 ? 'shop.html' : 'shipping.html');
      doc.getElementById('blocked-link').textContent = AAG.cart.count() === 0 ? 'Go to the shop' : 'Go to shipping details';
      return;
    }

    var method = ship.shippingMethod || 'standard';
    var refresh = function () {
      AAG.summary.renderMiniItems(doc.getElementById('mini-items'));
      AAG.summary.renderTotals(doc.getElementById('summary-totals'), method);
    };
    refresh();
    AAG.summary.bindCouponForm(doc.getElementById('coupon-form'), refresh);

    // Delivery address recap (text only, escaped)
    var countryNames = { NZ: 'New Zealand', AU: 'Australia', US: 'United States', GB: 'United Kingdom', CA: 'Canada', SG: 'Singapore' };
    var lines = [ship.firstName + ' ' + ship.lastName, ship.address1, ship.address2, ship.city + ' ' + ship.postcode, countryNames[ship.country] || ship.country];
    doc.getElementById('ship-recap').innerHTML = lines.filter(Boolean).map(esc).join('<br>') +
      '<br><span class="text-secondary">' + (method === 'nextday' ? 'Next-day delivery' : 'Standard delivery (2 to 5 working days)') + '</span>';

    // Card input helpers
    AAG.validation.formatCardNumber(doc.getElementById('cardNumber'));
    AAG.validation.formatExpiry(doc.getElementById('cardExpiry'));
    doc.querySelectorAll('input[name="payMethod"]').forEach(function (r) { r.addEventListener('change', syncMethod); });
    syncMethod();

    var form = doc.getElementById('payment-form');
    var payBtn = doc.getElementById('pay-btn');
    var modal = new global.bootstrap.Modal(doc.getElementById('confirm-modal'));

    AAG.validation.attach(form, {
      onValid: function (f) {
        // Demonstration: pretend to process, then confirm and empty the cart
        var total = AAG.cart.totals(method).total;
        f.setAttribute('data-submitting', 'true');
        payBtn.disabled = true;
        payBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Processing...';
        global.setTimeout(function () {
          var paypal = selectedMethod() === 'paypal';
          doc.getElementById('order-number').textContent = orderNumber();
          doc.getElementById('confirm-total').textContent = AAG.formatNZD(total);
          doc.getElementById('confirm-how').textContent = paypal ? 'PayPal (demonstration: you would normally be sent to PayPal to approve this)' : 'Credit card ending in ' + doc.getElementById('cardNumber').value.replace(/\D/g, '').slice(-4);
          // Wipe the sensitive fields straight away
          f.reset();
          AAG.cart.clear();
          try { global.sessionStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
          f.removeAttribute('data-submitting');
          payBtn.disabled = false;
          payBtn.textContent = 'Pay now';
          modal.show();
        }, 1200);
      }
    });

    doc.getElementById('cancel-btn').addEventListener('click', function () { global.location.href = 'cart.html'; });
    doc.getElementById('confirm-modal').addEventListener('hidden.bs.modal', function () { global.location.href = 'index.html'; });
  });
})(window);
