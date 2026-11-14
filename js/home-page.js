/**
 * home-page.js
 * Fills the home page product areas from the shared catalogue and starts the featured carousel.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;

  doc.addEventListener('DOMContentLoaded', function () {
    // Featured carousel slides
    var root = doc.querySelector('[data-carousel]');
    if (root) {
      var track = root.querySelector('.aag-carousel__track');
      AAG.products.filter(function (p) { return p.featured; }).forEach(function (p) {
        var li = doc.createElement('li');
        li.className = 'aag-carousel__slide';
        li.innerHTML = AAG.ui.productCard(p, 'featured');
        track.appendChild(li);
      });
      new AAG.Carousel(root);
    }

    // Popular products: one large card plus four smaller ones (as in the wireframe)
    var grid = doc.querySelector('[data-popular-grid]');
    if (grid) {
      var popular = AAG.products.filter(function (p) { return p.popular; }).sort(function (a, b) { return a.popular - b.popular; }).slice(0, 5);
      // The first card gets the "lead" variant: it sits in the first grid cell and spans two rows on large screens
      grid.innerHTML = popular.map(function (p, i) { return AAG.ui.productCard(p, i === 0 ? 'lead' : 'grid'); }).join('');
    }
  });
})(window);
