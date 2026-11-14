/**
 * shop-page.js
 * Shop page behaviour: live search, category filter, price range, sorting and "Browse all".
 * The search term and category can arrive in the address (shop.html?q=tent&cat=camp) from the home page and
 * the category cards. Price fields are validated as non-negative money with min no greater than max.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;
  var PAGE_SIZE = 6;                  // products shown before "Browse all" is pressed

  var state = { q: '', cat: 'all', min: null, max: null, sort: 'featured', showAll: false };

  function params() {
    var p = new global.URLSearchParams(global.location.search);
    var cat = p.get('cat');
    var valid = AAG.categories.some(function (c) { return c.id === cat; });
    return { q: AAG.validation.clean(p.get('q') || '').slice(0, 60), cat: valid ? cat : 'all' };
  }

  function sorted(list) {
    var by = {
      featured: function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.name.localeCompare(b.name); },
      'price-asc': function (a, b) { return AAG.priceFor(a, AAG.defaultModel(a)) - AAG.priceFor(b, AAG.defaultModel(b)); },
      'price-desc': function (a, b) { return AAG.priceFor(b, AAG.defaultModel(b)) - AAG.priceFor(a, AAG.defaultModel(a)); },
      rating: function (a, b) { return b.rating - a.rating; },
      name: function (a, b) { return a.name.localeCompare(b.name); }
    };
    return list.slice().sort(by[state.sort] || by.featured);
  }

  function matches(p) {
    var price = AAG.priceFor(p, AAG.defaultModel(p));
    if (state.cat !== 'all' && p.category !== state.cat) { return false; }
    if (state.min !== null && price < state.min) { return false; }
    if (state.max !== null && price > state.max) { return false; }
    if (state.q) {
      var hay = (p.name + ' ' + p.summary + ' ' + p.category).toLowerCase();
      return state.q.toLowerCase().split(/\s+/).every(function (word) { return hay.indexOf(word) !== -1; });
    }
    return true;
  }

  function render() {
    var list = sorted(AAG.products.filter(matches));
    var shown = state.showAll ? list : list.slice(0, PAGE_SIZE);
    var container = doc.getElementById('product-list');
    var count = doc.getElementById('results-count');
    var browse = doc.getElementById('browse-all');

    if (!list.length) {
      container.innerHTML = '<div class="alert alert-info mb-0" role="status">No products match those filters. Try a different search or press Reset filters.</div>';
    } else {
      container.innerHTML = shown.map(function (p) { return AAG.ui.productCard(p, 'row'); }).join('');
    }
    var label = list.length + (list.length === 1 ? ' product' : ' products');
    var cat = AAG.categories.filter(function (c) { return c.id === state.cat; })[0];
    count.textContent = 'Showing ' + shown.length + ' of ' + label + (cat ? ' in ' + cat.name : '') + (state.q ? ' for "' + state.q + '"' : '') + '.';

    // "Browse All" only matters when there is more than one page of results
    var more = list.length > PAGE_SIZE;
    browse.classList.toggle('d-none', !more);
    browse.textContent = state.showAll ? 'Show fewer' : 'Browse all';
    browse.setAttribute('aria-expanded', state.showAll ? 'true' : 'false');
  }

  function syncInputs() {
    doc.getElementById('shopSearch').value = state.q;
    doc.getElementById('filterCategory').value = state.cat;
    doc.getElementById('filterSort').value = state.sort;
    doc.getElementById('filterMin').value = state.min === null ? '' : state.min;
    doc.getElementById('filterMax').value = state.max === null ? '' : state.max;
  }

  doc.addEventListener('DOMContentLoaded', function () {
    var start = params();
    state.q = start.q;
    state.cat = start.cat;

    // Category drop-down
    var select = doc.getElementById('filterCategory');
    AAG.categories.forEach(function (c) {
      var opt = doc.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      select.appendChild(opt);
    });
    syncInputs();
    render();

    // Hero search form: validated, then filters the list (and scrolls to it)
    AAG.validation.attach(doc.getElementById('shop-search-form'), {
      onValid: function (f, values) {
        state.q = values.q || '';
        state.showAll = false;
        render();
        doc.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Filter form: category, price range, sort
    AAG.validation.attach(doc.getElementById('filter-form'), {
      extraCheck: function (form) {
        var min = form.querySelector('#filterMin'), max = form.querySelector('#filterMax');
        if (min.value !== '' && max.value !== '' && parseFloat(min.value) > parseFloat(max.value)) {
          return [{ field: min, message: 'The minimum price cannot be higher than the maximum price.' }];
        }
        return [];
      },
      onValid: function (form, values) {
        state.cat = values.filterCategory || 'all';
        state.sort = values.filterSort || 'featured';
        state.min = values.filterMin === '' ? null : parseFloat(values.filterMin);
        state.max = values.filterMax === '' ? null : parseFloat(values.filterMax);
        state.showAll = false;
        render();
      }
    });

    doc.getElementById('reset-filters').addEventListener('click', function () {
      state = { q: '', cat: 'all', min: null, max: null, sort: 'featured', showAll: false };
      syncInputs();
      doc.querySelectorAll('#filter-form .is-invalid, #filter-form .is-valid').forEach(function (el) { el.classList.remove('is-invalid', 'is-valid'); });
      doc.querySelectorAll('#filter-form .invalid-feedback').forEach(function (el) { el.textContent = ''; });
      var summary = doc.querySelector('#filter-form [data-error-summary]');
      if (summary) { summary.classList.add('d-none'); }
      render();
    });

    doc.getElementById('browse-all').addEventListener('click', function () { state.showAll = !state.showAll; render(); });
  });
})(window);
