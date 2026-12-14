/**
 * products-data.js
 * Single source of truth for the shop: configuration, categories, coupons and the product catalogue.
 * All content below is sample (dummy) data for the assessment; prices are in NZD and include GST.
 * Loaded first on every page; other scripts read window.AAG.
 */
(function (global) {
  'use strict';

  var AAG = (global.AAG = global.AAG || {});

  /** Business rules used by the cart, shipping and payment pages. */
  AAG.config = {
    currency: 'NZD',
    gstRate: 0.15,                 // New Zealand GST; prices are GST-inclusive
    freeShippingThreshold: 600,    // standard delivery is free when the order is OVER this amount
    standardShippingFee: 12,
    nextDayShippingFee: 20,
    maxQuantityPerLine: 10,
    maxPriceFilter: 100000
  };

  /** Shop categories shown on the shop page. */
  AAG.categories = [
    { id: 'camp',  name: 'Camp & Shelter', image: 'images/scenes/scene-camp.jpg',  blurb: 'Tents, sleeping bags and camp kitchens.' },
    { id: 'hike',  name: 'Hike & Trek',    image: 'images/scenes/scene-hike.jpg',  blurb: 'Packs, boots and trail essentials.' },
    { id: 'climb', name: 'Climb & Layers', image: 'images/scenes/scene-climb.jpg', blurb: 'Technical layers and climbing safety.' }
  ];

  /** Discount codes (demonstration). type: percent or fixed; minSpend is checked against the goods subtotal. */
  AAG.coupons = {
    KIWI10:   { type: 'percent', value: 10, minSpend: 0,   label: '10% off your order' },
    SUMMIT50: { type: 'fixed',   value: 50, minSpend: 300, label: '$50 off orders over $300' }
  };

  /** Product catalogue. "models" feed the Select Model drop-down; delta adjusts the base price. */
  AAG.products = [
    {
      id: 'ruapehu-3p-tent', name: 'Ruapehu 3P Alpine Tent', category: 'camp', price: 549, rating: 4.6, featured: true, popular: 1,
      image: 'images/products/tent.jpg', imageAlt: 'An orange and cream dome tent pitched in woodland', stock: 14,
      summary: 'Four-season, three-person tent that shrugs off alpine wind.',
      description: 'A freestanding four-season tent built for exposed ridgelines and sudden Southern Alps weather. Colour-coded poles pitch in under five minutes, the fly sheds heavy rain, and two porches keep wet packs out of the sleeping area.',
      models: [{ label: '2 person', delta: -120 }, { label: '3 person', delta: 0 }, { label: '4 person', delta: 90 }],
      reviews: [
        { name: 'Hemi T.', date: '2026-09-14', rating: 5, text: 'Held firm through a gale on the Tongariro crossing side trip. Easy to pitch with cold hands.' },
        { name: 'Sarah K.', date: '2026-08-02', rating: 4, text: 'Roomy for three and the porches are great. A little heavy, but worth it for the weather protection.' }
      ]
    },
    {
      id: 'tararua-55-pack', name: 'Tararua 55L Trekking Pack', category: 'hike', price: 289, rating: 4.7, featured: true, popular: 2,
      image: 'images/products/backpack.jpg', imageAlt: 'A green trekking backpack with side pockets and a hip belt', stock: 22,
      summary: 'Comfortable 55 litre pack with an adjustable back system.',
      description: 'A balanced multi-day pack with a ventilated back panel, hip belt pockets and a built-in rain cover. The torso length adjusts without tools so it fits whether you carry a day hut kit or a week of food.',
      models: [{ label: '45 litre', delta: -30 }, { label: '55 litre', delta: 0 }, { label: '65 litre', delta: 30 }],
      reviews: [
        { name: 'Aroha M.', date: '2026-10-01', rating: 5, text: 'Carried it for the Milford Track and my shoulders thanked me. The hip belt pockets are brilliant.' },
        { name: 'Liam P.', date: '2026-07-19', rating: 4, text: 'Great fit and plenty of straps. I would like one more side pocket.' }
      ]
    },
    {
      id: 'kaikoura-hiking-boots', name: 'Kaikoura Waterproof Hiking Boots', category: 'hike', price: 329, rating: 4.5, featured: true, popular: 3,
      image: 'images/products/boots.jpg', imageAlt: 'A pair of brown hiking boots on sandstone', stock: 18,
      summary: 'Grippy, waterproof leather boots for rough tracks.',
      description: 'Waterproof leather boots with a rugged outsole for loose scree and muddy bush tracks. Ankle support is firm without feeling stiff, and the cushioned midsole copes with long carries.',
      models: [{ label: "Women's EU 38 to 40", delta: 0 }, { label: "Men's EU 41 to 43", delta: 0 }, { label: "Men's EU 44 to 47", delta: 0 }],
      reviews: [
        { name: 'Mere W.', date: '2026-09-27', rating: 5, text: 'Dry feet through four river crossings. Broke in quickly.' },
        { name: 'Josh R.', date: '2026-06-30', rating: 4, text: 'Solid grip on wet rock. Runs slightly narrow.' }
      ]
    },
    {
      id: 'fiordland-rain-jacket', name: 'Fiordland Rain Shell Jacket', category: 'climb', price: 399, rating: 4.8, featured: true, popular: 4,
      image: 'images/products/jacket.jpg', imageAlt: 'A red hooded waterproof jacket on a mannequin', stock: 25,
      summary: 'Fully taped, breathable shell for Fiordland-grade rain.',
      description: 'A three-layer waterproof shell with fully taped seams, an adjustable helmet-compatible hood and pit zips to dump heat on the climb. It packs into its own pocket for the summit push.',
      models: [{ label: 'Small', delta: 0 }, { label: 'Medium', delta: 0 }, { label: 'Large', delta: 0 }, { label: 'X-Large', delta: 0 }],
      reviews: [
        { name: 'Tane H.', date: '2026-10-09', rating: 5, text: 'Stayed dry through a full day of Fiordland rain. Pit zips make a real difference.' },
        { name: 'Emma L.', date: '2026-08-21', rating: 5, text: 'Light, quiet fabric and a hood that actually works over a helmet.' }
      ]
    },
    {
      id: 'aoraki-sleeping-bag', name: 'Aoraki -5C Sleeping Bag', category: 'camp', price: 259, rating: 4.4, featured: true, popular: 5,
      image: 'images/products/sleeping-bag.jpg', imageAlt: 'An unrolled blue and yellow mummy sleeping bag', stock: 16,
      summary: 'Warm mummy bag rated to minus five degrees.',
      description: 'A down-blend mummy bag with a draught collar and a full-length zip. It compresses small, and the water-resistant shell copes with tent condensation on cold mornings.',
      models: [{ label: '-5C comfort', delta: 0 }, { label: '-10C extreme', delta: 60 }],
      reviews: [
        { name: 'Kiri B.', date: '2026-07-11', rating: 4, text: 'Toasty at the Arthur\'s Pass hut in July. Packs smaller than my old bag.' },
        { name: 'Dan S.', date: '2026-05-23', rating: 5, text: 'The draught collar is a game changer on frosty nights.' }
      ]
    },
    {
      id: 'kea-camp-stove', name: 'Kea Compact Camp Stove', category: 'camp', price: 119, rating: 4.3, featured: true,
      image: 'images/products/stove.jpg', imageAlt: 'A compact camp stove mounted on a red fuel canister', stock: 30,
      summary: 'Fast-boiling stove that packs down to the size of a mug.',
      description: 'A compact canister stove with a wind-resistant burner and fine flame control. Boils a litre in about three and a half minutes in calm conditions.',
      models: [{ label: 'Stove only', delta: 0 }, { label: 'With 1L pot set', delta: 40 }],
      reviews: [
        { name: 'Nina F.', date: '2026-09-02', rating: 4, text: 'Boils quickly and simmers well. Handy lighter igniter.' },
        { name: 'Ben C.', date: '2026-04-15', rating: 4, text: 'Tiny and reliable. Needs a windshield above 20 km/h.' }
      ]
    },
    {
      id: 'alpine-carbon-poles', name: 'Alpine Carbon Trekking Poles', category: 'hike', price: 129, rating: 4.5, popular: 6,
      image: 'images/products/poles.jpg', imageAlt: 'A pair of collapsed trekking poles with wrist straps', stock: 28,
      summary: 'Ultralight carbon poles with quick-lock adjusters.',
      description: 'Carbon fibre poles weighing less than 450 g a pair, with cork-blend grips, quick-lock adjusters and carbide tips for steady footing on steep descents.',
      models: [{ label: 'Standard 110 to 130 cm', delta: 0 }, { label: 'Short 100 to 120 cm', delta: 0 }],
      reviews: [
        { name: 'Pita A.', date: '2026-08-30', rating: 5, text: 'Saved my knees on the Rakiura descent. Locks never slipped.' },
        { name: 'Holly G.', date: '2026-06-12', rating: 4, text: 'Very light. The wrist straps are comfy.' }
      ]
    },
    {
      id: 'tui-headlamp', name: 'Tui 400 Lumen Headlamp', category: 'camp', price: 79, rating: 4.6, popular: 7,
      image: 'images/products/headlamp.jpg', imageAlt: 'A red and black LED headlamp with its head strap', stock: 40,
      summary: 'Rechargeable headlamp with a red night mode.',
      description: 'A rechargeable headlamp with spot and flood beams, a red night mode and an IPX6 waterproof rating. A single charge runs eight hours on medium.',
      models: [{ label: '400 lumen', delta: 0 }, { label: '800 lumen', delta: 30 }],
      reviews: [
        { name: 'Jo T.', date: '2026-09-18', rating: 5, text: 'Bright, light and the red mode saves my night vision.' },
        { name: 'Rewi N.', date: '2026-05-09', rating: 4, text: 'Great value. The strap is soft and does not slip.' }
      ]
    },
    {
      id: 'rimu-insulated-bottle', name: 'Rimu Insulated Bottle', category: 'hike', price: 34, rating: 4.7, popular: 8,
      image: 'images/products/bottle.jpg', imageAlt: 'A red insulated bottle standing on sandstone', stock: 60,
      summary: 'Double-wall steel bottle that keeps drinks hot or cold.',
      description: 'A double-wall stainless steel bottle that keeps drinks hot for 12 hours or cold for 24. The wide mouth fits ice cubes and the lid doubles as a cup.',
      models: [{ label: '750 mL', delta: -4 }, { label: '1 litre', delta: 0 }],
      reviews: [
        { name: 'Tessa V.', date: '2026-10-05', rating: 5, text: 'Tea was still hot at the top of the ridge, six hours later.' },
        { name: 'Matt O.', date: '2026-07-01', rating: 4, text: 'Solid and no leaks in my pack.' }
      ]
    },
    {
      id: 'merino-base-layer', name: 'Merino Base Layer Top', category: 'climb', price: 119, rating: 4.8, popular: 9,
      image: 'images/products/base-layer.jpg', imageAlt: 'A black long-sleeved thermal base layer top', stock: 35,
      summary: '100% merino wool, warm, soft and odour resistant.',
      description: 'A 200 gsm New Zealand merino base layer that stays warm when damp and resists odour over multi-day trips. Flat-lock seams avoid rubbing under a pack.',
      models: [{ label: 'Small', delta: 0 }, { label: 'Medium', delta: 0 }, { label: 'Large', delta: 0 }],
      reviews: [
        { name: 'Ana R.', date: '2026-08-12', rating: 5, text: 'Wore it for six days and it still smelled fine. Lovely and soft.' },
        { name: 'Cam D.', date: '2026-06-03', rating: 5, text: 'Perfect weight for shoulder-season tramping.' }
      ]
    },
    {
      id: 'rakiura-climbing-helmet', name: 'Rakiura Climbing Helmet', category: 'climb', price: 149, rating: 4.5,
      image: 'images/products/helmet.jpg', imageAlt: 'A ventilated black climbing helmet with an orange crown', stock: 20,
      summary: 'Lightweight, ventilated helmet certified for climbing.',
      description: 'An EPS-foam climbing helmet with a durable shell, large vents and a simple dial-fit system. Headlamp clips keep your light secure.',
      models: [{ label: 'Small / Medium', delta: 0 }, { label: 'Medium / Large', delta: 0 }],
      reviews: [
        { name: 'Zoe H.', date: '2026-09-08', rating: 5, text: 'Barely notice it is on. Ventilation is excellent.' },
        { name: 'Ian K.', date: '2026-05-27', rating: 4, text: 'Fits well over a beanie.' }
      ]
    },
    {
      id: 'pathfinder-compass-set', name: 'Pathfinder Compass and Map Set', category: 'hike', price: 39, rating: 4.4,
      image: 'images/products/compass.jpg', imageAlt: 'A clear baseplate compass on a contour map', stock: 45,
      summary: 'Liquid-filled compass with a waterproof topo map case.',
      description: 'A baseplate compass with a luminous bezel and declination adjustment, plus a waterproof map case. Essential navigation backup when batteries fail.',
      models: [{ label: 'Compass only', delta: -10 }, { label: 'Compass and map case', delta: 0 }],
      reviews: [
        { name: 'Fern J.', date: '2026-07-25', rating: 4, text: 'Accurate and easy to read in low light.' },
        { name: 'Callum E.', date: '2026-03-30', rating: 5, text: 'Every tramper should carry one. Great value.' }
      ]
    }
  ];

  /** Look up a product by id (returns undefined when not found). */
  AAG.getProduct = function (id) {
    return AAG.products.filter(function (p) { return p.id === id; })[0];
  };

  /** The standard model (the one with no price change) is the default shown on cards and preselected on the product page. */
  AAG.defaultModel = function (product) {
    for (var i = 0; i < product.models.length; i++) { if (product.models[i].delta === 0) { return i; } }
    return 0;
  };

  /** Price of a product for a chosen model index. */
  AAG.priceFor = function (product, modelIndex) {
    var model = product.models && product.models[modelIndex || 0];
    return Math.max(0, product.price + (model ? model.delta : 0));
  };

  /** Format a number as New Zealand dollars. */
  AAG.formatNZD = function (value) {
    return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(value);
  };

  /** Escape text before putting it into HTML (stops injected markup from running). */
  AAG.escapeHTML = function (value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };

  /** Build a five-star rating (full, half and empty icons) with an accessible label. */
  AAG.stars = function (rating) {
    var html = '<span class="aag-stars" role="img" aria-label="Rated ' + rating.toFixed(1) + ' out of 5">';
    for (var i = 1; i <= 5; i++) {
      var icon = rating >= i ? 'bi-star-fill' : (rating >= i - 0.5 ? 'bi-star-half' : 'bi-star');
      html += '<i class="bi ' + icon + '" aria-hidden="true"></i>';
    }
    return html + '</span>';
  };

  /** Return the review count for a product (sample reviews plus an indicative total). */
  AAG.reviewCount = function (product) {
    return product.reviews.length + 3;
  };
})(window);
