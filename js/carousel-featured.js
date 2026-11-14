/**
 * carousel-featured.js
 * Featured-products carousel for the home page (Task 2a, required element 1).
 * Built from scratch (no plugin) so behaviour is fully controlled:
 *   - shows 2 products per view from 768px and 1 below, as in the wireframe
 *   - previous / next buttons, clickable dots, keyboard arrows, touch / mouse swipe
 *   - auto-advances every 5.5 seconds, pauses on hover and keyboard focus, has a visible pause / play button
 *   - respects the "reduce motion" setting (starts paused) and pauses when the tab is hidden
 *   - screen-reader friendly: group role, labelled controls, off-screen slides are hidden from assistive tech
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;
  var doc = global.document;

  function Carousel(root) {
    this.root = root;
    this.viewport = root.querySelector('.aag-carousel__viewport');
    this.track = root.querySelector('.aag-carousel__track');
    this.slides = Array.prototype.slice.call(this.track.children);
    this.prevBtn = root.querySelector('[data-carousel-prev]');
    this.nextBtn = root.querySelector('[data-carousel-next]');
    this.dotsEl = root.querySelector('[data-carousel-dots]');
    this.toggleBtn = root.querySelector('[data-carousel-toggle]');
    this.status = root.querySelector('[data-carousel-status]');
    this.mq = global.matchMedia('(min-width: 768px)');
    this.reduceMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.interval = 5500;
    this.page = 0;
    this.timer = null;
    this.userPaused = this.reduceMotion;      // no automatic movement for people who asked for less motion
    this.hoverPaused = false;
    this.icon = this.toggleBtn.querySelector('i');       // the icon already in the markup (created later if missing)
    this.init();
  }

  Carousel.prototype.perView = function () { return this.mq.matches ? 2 : 1; };
  Carousel.prototype.pageCount = function () { return Math.ceil(this.slides.length / this.perView()); };

  Carousel.prototype.init = function () {
    var self = this;
    this.root.setAttribute('role', 'group');
    this.root.setAttribute('aria-roledescription', 'carousel');
    this.buildDots();
    this.update(false);

    this.prevBtn.addEventListener('click', function () { self.go(self.page - 1, true); });
    this.nextBtn.addEventListener('click', function () { self.go(self.page + 1, true); });
    this.toggleBtn.addEventListener('click', function () { self.userPaused = !self.userPaused; self.syncPlayState(); });

    // pause while the pointer is over the carousel or focus is inside it
    this.root.addEventListener('mouseenter', function () { self.hoverPaused = true; self.syncPlayState(); });
    this.root.addEventListener('mouseleave', function () { self.hoverPaused = false; self.syncPlayState(); });
    this.root.addEventListener('focusin', function () { self.hoverPaused = true; self.syncPlayState(); });
    this.root.addEventListener('focusout', function () { self.hoverPaused = false; self.syncPlayState(); });

    // keyboard: left and right arrows while focus is within the carousel
    this.root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); self.go(self.page - 1, true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); self.go(self.page + 1, true); }
    });

    // swipe with finger or mouse
    var startX = null;
    this.viewport.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    this.viewport.addEventListener('pointerup', function (e) {
      if (startX === null) { return; }
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) { self.go(self.page + (dx < 0 ? 1 : -1), true); }
    });
    this.viewport.addEventListener('pointercancel', function () { startX = null; });

    // change in screen size changes slides per view: rebuild the dots and keep the first visible product
    var onResize = function () { self.buildDots(); self.page = Math.min(self.page, self.pageCount() - 1); self.update(false); };
    if (this.mq.addEventListener) { this.mq.addEventListener('change', onResize); } else { this.mq.addListener(onResize); }

    doc.addEventListener('visibilitychange', function () { self.syncPlayState(); });
    this.syncPlayState();
  };

  Carousel.prototype.buildDots = function () {
    var self = this;
    this.dotsEl.innerHTML = '';
    for (var i = 0; i < this.pageCount(); i++) {
      var dot = doc.createElement('button');
      dot.type = 'button';
      dot.className = 'aag-carousel__dot';
      dot.setAttribute('aria-label', 'Show products ' + (i + 1) + ' of ' + this.pageCount());
      (function (index) { dot.addEventListener('click', function () { self.go(index, true); }); })(i);
      this.dotsEl.appendChild(dot);
    }
  };

  /** Move to a page (wraps around at both ends). */
  Carousel.prototype.go = function (page, byUser) {
    var count = this.pageCount();
    this.page = (page + count) % count;
    this.update(true);
    if (byUser) { this.restartTimer(); }
  };

  Carousel.prototype.update = function (announce) {
    var per = this.perView();
    var first = Math.min(this.page * per, this.slides.length - per);       // last page never leaves empty space
    this.track.style.transform = 'translateX(' + (-first * (100 / per)) + '%)';
    this.slides.forEach(function (slide, i) {
      var visible = i >= first && i < first + per;
      slide.setAttribute('aria-hidden', visible ? 'false' : 'true');
      if (visible) { slide.removeAttribute('inert'); } else { slide.setAttribute('inert', ''); }   // hidden slides cannot be tabbed to
    });
    var self = this;
    Array.prototype.forEach.call(this.dotsEl.children, function (dot, i) {
      if (i === self.page) { dot.setAttribute('aria-current', 'true'); } else { dot.removeAttribute('aria-current'); }
    });
    if (announce && this.status) { this.status.textContent = 'Showing products ' + (first + 1) + ' to ' + (first + per) + ' of ' + this.slides.length; }
  };

  Carousel.prototype.isPlaying = function () { return !this.userPaused && !this.hoverPaused && !doc.hidden; };

  Carousel.prototype.syncPlayState = function () {
    var playing = !this.userPaused;
    this.toggleBtn.setAttribute('aria-label', playing ? 'Pause automatic sliding' : 'Start automatic sliding');
    // Change the class on one persistent icon. Rebuilding the icon here would swap the element under the mouse
    // between pressing and releasing, and the browser would drop the click.
    if (!this.icon) {
      this.icon = doc.createElement('i');
      this.icon.setAttribute('aria-hidden', 'true');
      this.toggleBtn.appendChild(this.icon);
    }
    this.icon.className = 'bi ' + (playing ? 'bi-pause-circle' : 'bi-play-circle');
    this.track.setAttribute('aria-live', playing ? 'off' : 'polite');
    this.restartTimer();
  };

  Carousel.prototype.restartTimer = function () {
    var self = this;
    global.clearInterval(this.timer);
    this.timer = null;
    if (this.isPlaying()) { this.timer = global.setInterval(function () { self.go(self.page + 1, false); }, this.interval); }
  };

  AAG.Carousel = Carousel;
})(window);
