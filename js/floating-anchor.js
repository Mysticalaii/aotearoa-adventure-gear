/**
 * floating-anchor.js
 * "Fancy floating anchor" for the home page (Task 2a, required element 2).
 * A round button fixed to the corner of the screen. Its ring fills as the visitor scrolls down the page.
 * Pressing it opens a small menu that jumps to each section with smooth scrolling; the section currently
 * on screen is highlighted (scroll-spy). Esc or a click elsewhere closes the menu.
 * Keyboard and screen-reader friendly: real buttons and links, aria-expanded, aria-current.
 */
(function (global) {
  'use strict';

  var doc = global.document;

  function FloatingAnchor(root) {
    this.root = root;
    this.fab = root.querySelector('[data-anchor-toggle]');
    this.menu = root.querySelector('[data-anchor-menu]');
    this.links = Array.prototype.slice.call(root.querySelectorAll('[data-anchor-target]'));
    this.ring = root.querySelector('.ring-fg');
    this.reduceMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.circumference = 2 * Math.PI * 21;               // ring radius is 21 in the SVG
    if (this.ring) { this.ring.style.strokeDasharray = this.circumference; this.ring.style.strokeDashoffset = this.circumference; }
    this.init();
  }

  FloatingAnchor.prototype.init = function () {
    var self = this;
    this.fab.addEventListener('click', function () { self.toggle(); });

    // jump to a section: smooth scroll, leaving room for the sticky header
    this.links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        var target = doc.querySelector(link.getAttribute('data-anchor-target'));
        if (!target) { return; }
        var header = doc.querySelector('.site-header');
        var offset = header ? header.offsetHeight : 0;
        var y = target.getBoundingClientRect().top + global.pageYOffset - offset + 1;
        global.scrollTo({ top: link.getAttribute('data-anchor-target') === '#top' ? 0 : y, behavior: self.reduceMotion ? 'auto' : 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });            // keyboard users land at the new section
        self.close();
      });
    });

    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && self.isOpen()) { self.close(); self.fab.focus(); } });
    doc.addEventListener('click', function (e) { if (self.isOpen() && !self.root.contains(e.target)) { self.close(); } });

    // progress ring follows the scroll position
    var ticking = false;
    var onScroll = function () {
      if (ticking) { return; }
      ticking = true;
      global.requestAnimationFrame(function () {
        var max = doc.documentElement.scrollHeight - global.innerHeight;
        var fraction = max > 0 ? Math.min(1, global.pageYOffset / max) : 0;
        if (self.ring) { self.ring.style.strokeDashoffset = self.circumference * (1 - fraction); }
        ticking = false;
      });
    };
    global.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    this.watchSections();
  };

  /** Highlight the menu entry for the section that is mostly on screen (scroll-spy). */
  FloatingAnchor.prototype.watchSections = function () {
    var self = this;
    if (!('IntersectionObserver' in global)) { return; }
    var ratios = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { ratios['#' + entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0; });
      var best = null, bestRatio = 0;
      Object.keys(ratios).forEach(function (id) { if (ratios[id] > bestRatio) { best = id; bestRatio = ratios[id]; } });
      self.links.forEach(function (link) {
        if (link.getAttribute('data-anchor-target') === best) { link.setAttribute('aria-current', 'true'); } else { link.removeAttribute('aria-current'); }
      });
    }, { threshold: [0.1, 0.25, 0.5, 0.75] });
    this.links.forEach(function (link) {
      var section = doc.querySelector(link.getAttribute('data-anchor-target'));
      if (section) { observer.observe(section); }
    });
  };

  FloatingAnchor.prototype.isOpen = function () { return this.root.classList.contains('is-open'); };
  FloatingAnchor.prototype.open = function () {
    this.root.classList.add('is-open');
    this.fab.setAttribute('aria-expanded', 'true');
    this.menu.removeAttribute('inert');
  };
  FloatingAnchor.prototype.close = function () {
    this.root.classList.remove('is-open');
    this.fab.setAttribute('aria-expanded', 'false');
    this.menu.setAttribute('inert', '');
  };
  FloatingAnchor.prototype.toggle = function () { if (this.isOpen()) { this.close(); } else { this.open(); } };

  doc.addEventListener('DOMContentLoaded', function () {
    var root = doc.querySelector('[data-floating-anchor]');
    if (root) { new FloatingAnchor(root); }
  });
})(window);
