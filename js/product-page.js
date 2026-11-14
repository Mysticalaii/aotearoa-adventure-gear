/**
 * product-page.js
 * Product detail page. The product is chosen by the address (product.html?id=tararua-55-pack).
 * Shows the large image, price, rating, model selector, quantity, add to cart, similar products and reviews.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var esc = AAG.escapeHTML;

  function formatDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function renderReviews(product) {
    return product.reviews.map(function (r) {
      return '<article class="review"><div class="review__avatar" aria-hidden="true"><i class="bi bi-person"></i></div><div>' +
        '<h3 class="h6 mb-0">' + esc(r.name) + '</h3>' +
        '<p class="small text-secondary mb-1"><time datetime="' + esc(r.date) + '">' + formatDate(r.date) + '</time></p>' +
        '<div class="mb-2">' + AAG.stars(r.rating) + '</div><p class="mb-0">' + esc(r.text) + '</p></div></article>';
    }).join('');
  }

  doc.addEventListener('DOMContentLoaded', function () {
    var id = new global.URLSearchParams(global.location.search).get('id');
    var product = AAG.getProduct(id) || null;
    var mount = doc.getElementById('product-mount');
    var missing = doc.getElementById('product-missing');

    if (!product) {                                  // unknown or missing id
      mount.classList.add('d-none');
      doc.querySelectorAll('[data-product-only]').forEach(function (el) { el.classList.add('d-none'); });
      missing.classList.remove('d-none');
      doc.title = 'Product not found | Aotearoa Adventure Gear';
      return;
    }

    doc.title = product.name + ' | Aotearoa Adventure Gear';
    doc.getElementById('product-image').src = product.image;
    doc.getElementById('product-image').alt = product.name + ' (illustration)';
    doc.getElementById('product-title').textContent = product.name;
    doc.getElementById('product-rating').innerHTML = AAG.stars(product.rating) + ' <a href="#reviews" class="ms-2">' + AAG.reviewCount(product) + ' reviews</a>';
    doc.getElementById('product-description').textContent = product.description;
    doc.getElementById('product-stock').textContent = product.stock + ' in stock';
    doc.getElementById('breadcrumb-name').textContent = product.name;

    // Model (size / variant) selector: changing it changes the price
    var modelSelect = doc.getElementById('productModel');
    product.models.forEach(function (m, i) {
      var opt = doc.createElement('option');
      opt.value = i;
      opt.textContent = m.label + (m.delta ? ' (' + (m.delta > 0 ? '+' : '-') + AAG.formatNZD(Math.abs(m.delta)) + ')' : '');
      modelSelect.appendChild(opt);
    });
    modelSelect.value = AAG.defaultModel(product);                // start on the standard model
    var priceEl = doc.getElementById('product-price');
    function updatePrice() { priceEl.textContent = AAG.formatNZD(AAG.priceFor(product, parseInt(modelSelect.value, 10))); }
    modelSelect.addEventListener('change', updatePrice);
    updatePrice();

    // Quantity limit comes from the catalogue stock and the per-line maximum
    var qty = doc.getElementById('productQty');
    var limit = Math.min(AAG.config.maxQuantityPerLine, product.stock);
    qty.max = limit;
    doc.getElementById('qty-help').textContent = 'Choose 1 to ' + limit + '.';

    AAG.validation.attach(doc.getElementById('add-form'), {
      onValid: function (form, values) {
        var result = AAG.cart.add(product.id, parseInt(values.productModel, 10), parseInt(values.productQty, 10));
        AAG.ui.toast(result.message, result.ok ? 'success' : 'error');
      }
    });

    // Similar products: same category first, then others, three in total
    var similar = AAG.products.filter(function (p) { return p.id !== product.id && p.category === product.category; });
    AAG.products.forEach(function (p) { if (p.id !== product.id && similar.indexOf(p) === -1) { similar.push(p); } });
    doc.getElementById('similar-list').innerHTML = similar.slice(0, 3).map(function (p) { return '<div class="col-md-4">' + AAG.ui.productCard(p, 'row') + '</div>'; }).join('');

    doc.getElementById('review-list').innerHTML = renderReviews(product);
  });
})(window);
