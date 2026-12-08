/**
 * Header logo always rendered as a 3D canvas (no hover required).
 * Idle tilt + pointer-follow when available. Falls back to <img> for reduced motion.
 */
(function () {
  if (window.__petovaaLogo3dInit) return;
  window.__petovaaLogo3dInit = true;

  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MAX_TILT = 14;
  var GRID = 10;
  var IDLE_AMP = 0.12;

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  function initHost(host) {
    if (host.__logo3d) return;
    var img = host.querySelector('[data-logo-3d-img]');
    var canvas = host.querySelector('[data-logo-3d-canvas]');
    if (!img || !canvas) return;

    var ctx = canvas.getContext('2d');
    var state = {
      active: false,
      raf: 0,
      mx: 0.5,
      my: 0.5,
      tx: 0.5,
      ty: 0.5,
      pointer: false,
      bitmap: null,
      w: 0,
      h: 0,
      dpr: 1,
      t0: performance.now()
    };
    host.__logo3d = state;

    function sizeCanvas() {
      var rect = host.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width || img.clientWidth || img.naturalWidth || 80));
      var h = Math.max(1, Math.round(rect.height || img.clientHeight || w * 0.69 || 55));
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = w;
      state.h = h;
      canvas.width = Math.round(w * state.dpr);
      canvas.height = Math.round(h * state.dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    }

    function ensureBitmap(cb) {
      if (state.bitmap) {
        cb();
        return;
      }
      var src = img.currentSrc || img.src;
      if (!src) return;

      function done(source) {
        state.bitmap = source;
        cb();
      }

      if (img.complete && img.naturalWidth) {
        done(img);
        return;
      }

      var loader = new Image();
      loader.decoding = 'async';
      loader.onload = function () {
        done(loader);
      };
      loader.onerror = function () {
        if (img.complete && img.naturalWidth) done(img);
      };
      loader.src = src;
    }

    function project(x, y, rx, ry) {
      var cosX = Math.cos(rx);
      var sinX = Math.sin(rx);
      var cosY = Math.cos(ry);
      var sinY = Math.sin(ry);
      var z = x * sinY + y * sinX;
      var pz = 1 / (1.35 - z * 0.55);
      var px = (x * cosY - z * 0.15) * pz;
      var py = (y * cosX + z * 0.1) * pz;
      return {
        x: (px + 0.5) * state.w,
        y: (py + 0.5) * state.h
      };
    }

    function drawTri(image, sx0, sy0, sx1, sy1, sx2, sy2, dx0, dy0, dx1, dy1, dx2, dy2) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dx0, dy0);
      ctx.lineTo(dx1, dy1);
      ctx.lineTo(dx2, dy2);
      ctx.closePath();
      ctx.clip();

      var denom = sx0 * (sy1 - sy2) + sx1 * (sy2 - sy0) + sx2 * (sy0 - sy1);
      if (Math.abs(denom) < 1e-6) {
        ctx.restore();
        return;
      }
      var m11 = (dx0 * (sy1 - sy2) + dx1 * (sy2 - sy0) + dx2 * (sy0 - sy1)) / denom;
      var m12 = (dx0 * (sx2 - sx1) + dx1 * (sx0 - sx2) + dx2 * (sx1 - sx0)) / denom;
      var m21 = (dy0 * (sy1 - sy2) + dy1 * (sy2 - sy0) + dy2 * (sy0 - sy1)) / denom;
      var m22 = (dy0 * (sx2 - sx1) + dy1 * (sx0 - sx2) + dy2 * (sx1 - sx0)) / denom;
      var dx = (dx0 * (sx1 * sy2 - sx2 * sy1) + dx1 * (sx2 * sy0 - sx0 * sy2) + dx2 * (sx0 * sy1 - sx1 * sy0)) / denom;
      var dy = (dy0 * (sx1 * sy2 - sx2 * sy1) + dy1 * (sx2 * sy0 - sx0 * sy2) + dy2 * (sx0 * sy1 - sx1 * sy0)) / denom;

      ctx.setTransform(
        m11 * state.dpr,
        m21 * state.dpr,
        m12 * state.dpr,
        m22 * state.dpr,
        dx * state.dpr,
        dy * state.dpr
      );
      ctx.drawImage(image, 0, 0);
      ctx.restore();
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    }

    function draw() {
      if (!state.bitmap || !state.active) return;
      var w = state.w;
      var h = state.h;
      ctx.clearRect(0, 0, w, h);

      var rx = (state.ty - 0.5) * ((MAX_TILT * Math.PI) / 180) * -2;
      var ry = (state.tx - 0.5) * ((MAX_TILT * Math.PI) / 180) * 2;

      ctx.save();
      ctx.translate(w / 2, h / 2 + 2);
      ctx.scale(0.92 + Math.abs(state.tx - 0.5) * 0.08, 0.22);
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(3, 38, 92, 0.16)';
      ctx.fill();
      ctx.restore();

      var bw = state.bitmap.naturalWidth || state.bitmap.width;
      var bh = state.bitmap.naturalHeight || state.bitmap.height;
      var cols = GRID;
      var rows = GRID;

      for (var row = 0; row < rows; row++) {
        for (var col = 0; col < cols; col++) {
          var u0 = col / cols;
          var v0 = row / rows;
          var u1 = (col + 1) / cols;
          var v1 = (row + 1) / rows;

          var p00 = project(u0 - 0.5, v0 - 0.5, rx, ry);
          var p10 = project(u1 - 0.5, v0 - 0.5, rx, ry);
          var p01 = project(u0 - 0.5, v1 - 0.5, rx, ry);
          var p11 = project(u1 - 0.5, v1 - 0.5, rx, ry);

          var sx0 = u0 * bw;
          var sy0 = v0 * bh;
          var sx1 = u1 * bw;
          var sy1 = v1 * bh;

          drawTri(state.bitmap, sx0, sy0, sx1, sy0, sx0, sy1, p00.x, p00.y, p10.x, p10.y, p01.x, p01.y);
          drawTri(state.bitmap, sx1, sy0, sx1, sy1, sx0, sy1, p10.x, p10.y, p11.x, p11.y, p01.x, p01.y);
        }
      }
    }

    function isHostVisible() {
      var hostCs = window.getComputedStyle(host);
      if (hostCs.opacity === '0' || hostCs.visibility === 'hidden' || hostCs.display === 'none') {
        return false;
      }
      // Transparent-header swap sets .logo { opacity: 0 }
      if (img.classList.contains('logo')) {
        var logoRule = window.getComputedStyle(img);
        // When img is forced to 0 by theme CSS, hide canvas too via host opacity inheritance —
        // host also has .logo class so this should already be covered. Extra guard:
        if (parseFloat(logoRule.opacity) === 0 && !host.classList.contains('is-logo-3d-active')) {
          /* ignore */
        }
      }
      return parseFloat(hostCs.opacity) > 0.05;
    }

    function tick(now) {
      if (!state.active) return;

      if (!state.pointer) {
        var t = ((now || performance.now()) - state.t0) / 1000;
        state.mx = 0.5 + Math.sin(t * 0.9) * IDLE_AMP;
        state.my = 0.5 + Math.cos(t * 0.7) * IDLE_AMP * 0.7;
      }

      state.tx += (state.mx - state.tx) * 0.12;
      state.ty += (state.my - state.ty) * 0.12;
      draw();
      state.raf = requestAnimationFrame(tick);
    }

    function start() {
      if (REDUCE.matches || state.active) return;
      if (host.classList.contains('logo-light') || img.classList.contains('logo-light')) return;

      ensureBitmap(function () {
        sizeCanvas();
        state.active = true;
        host.classList.add('is-logo-3d-active');
        state.mx = state.tx = 0.5;
        state.my = state.ty = 0.5;
        state.t0 = performance.now();
        cancelAnimationFrame(state.raf);
        state.raf = requestAnimationFrame(tick);
      });
    }

    function onMove(e) {
      if (!state.active) return;
      var rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.pointer = true;
      state.mx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      state.my = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    }

    function onLeave() {
      state.pointer = false;
    }

    var link = host.closest('a') || host;
    link.addEventListener('pointermove', onMove);
    link.addEventListener('pointerleave', onLeave);
    link.addEventListener('pointerenter', function () {
      state.pointer = true;
    });

    window.addEventListener(
      'resize',
      function () {
        if (state.active) sizeCanvas();
      },
      { passive: true }
    );

    // Kick off as soon as the image can paint
    if (img.complete) {
      start();
    } else {
      img.addEventListener('load', start, { once: true });
      // Safety timeout in case load already fired
      setTimeout(start, 400);
    }
  }

  function boot() {
    if (REDUCE.matches) return;
    document.querySelectorAll('[data-logo-3d]').forEach(initHost);
  }

  ready(boot);
  document.addEventListener('shopify:section:load', boot);
})();
