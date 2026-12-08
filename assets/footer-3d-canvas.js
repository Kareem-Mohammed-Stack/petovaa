/**
 * Petovaa footer — "Night Walk Horizon"
 * Always-on faux-3D canvas: parallax paw prints, firefly orbs,
 * orange aurora ribbons over deep navy. Pauses when off-screen.
 */
(function () {
  if (window.__petovaaFooter3dInit) return;
  window.__petovaaFooter3dInit = true;

  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NAVY = [3, 38, 92];
  var ORANGE = [251, 127, 32];

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  function init(footer) {
    if (!footer || footer.__footer3d) return;
    var canvas = footer.querySelector('[data-footer-3d-canvas]');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var state = {
      running: false,
      raf: 0,
      w: 0,
      h: 0,
      dpr: 1,
      t0: performance.now(),
      mx: 0.5,
      my: 0.5,
      tx: 0.5,
      ty: 0.5,
      paws: [],
      orbs: [],
      ribbons: []
    };
    footer.__footer3d = state;

    function seed() {
      var i;
      state.paws = [];
      for (i = 0; i < 18; i++) {
        state.paws.push({
          x: Math.random(),
          y: Math.random(),
          z: 0.15 + Math.random() * 0.85,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25,
          speed: 0.015 + Math.random() * 0.04,
          side: Math.random() > 0.5 ? 1 : -1
        });
      }
      state.orbs = [];
      for (i = 0; i < 28; i++) {
        state.orbs.push({
          x: Math.random(),
          y: Math.random(),
          z: 0.2 + Math.random() * 0.8,
          r: 1.2 + Math.random() * 3.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.2,
          warm: Math.random() > 0.35
        });
      }
      state.ribbons = [
        { amp: 0.08, freq: 1.4, speed: 0.18, y: 0.28, a: 0.22 },
        { amp: 0.06, freq: 2.1, speed: -0.14, y: 0.48, a: 0.16 },
        { amp: 0.1, freq: 1.1, speed: 0.1, y: 0.68, a: 0.12 }
      ];
    }

    function resize() {
      var rect = footer.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width));
      var h = Math.max(1, Math.round(rect.height));
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = w;
      state.h = h;
      canvas.width = Math.round(w * state.dpr);
      canvas.height = Math.round(h * state.dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    }

    function drawPaw(x, y, size, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = rgba([255, 255, 255], alpha);
      // pad
      ctx.beginPath();
      ctx.ellipse(0, size * 0.15, size * 0.55, size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      // toes
      var toes = [
        [-0.55, -0.55],
        [-0.18, -0.75],
        [0.18, -0.75],
        [0.55, -0.55]
      ];
      for (var i = 0; i < toes.length; i++) {
        ctx.beginPath();
        ctx.ellipse(toes[i][0] * size, toes[i][1] * size, size * 0.22, size * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawHorizon(t, parallaxX) {
      var w = state.w;
      var h = state.h;
      var vanishX = w * (0.5 + (parallaxX - 0.5) * 0.12);
      var vanishY = h * 0.18;
      var groundY = h * 0.55;

      // perspective ground wash
      var g = ctx.createLinearGradient(0, groundY, 0, h);
      g.addColorStop(0, 'rgba(2, 20, 52, 0)');
      g.addColorStop(0.35, 'rgba(2, 24, 60, 0.55)');
      g.addColorStop(1, 'rgba(1, 14, 36, 0.9)');
      ctx.fillStyle = g;
      ctx.fillRect(0, groundY - 2, w, h - groundY + 2);

      // vanishing path lines
      ctx.strokeStyle = 'rgba(251, 127, 32, 0.12)';
      ctx.lineWidth = 1;
      var lanes = 9;
      for (var i = 0; i < lanes; i++) {
        var u = i / (lanes - 1);
        var edgeX = lerp(-w * 0.15, w * 1.15, u);
        ctx.beginPath();
        ctx.moveTo(vanishX, vanishY);
        ctx.lineTo(edgeX + (parallaxX - 0.5) * 40, h + 10);
        ctx.stroke();
      }

      // cross rings approaching viewer
      for (var r = 0; r < 6; r++) {
        var progress = (t * 0.08 + r / 6) % 1;
        var y = lerp(vanishY, h * 1.05, progress * progress);
        var spread = lerp(8, w * 0.7, progress * progress);
        var alpha = 0.18 * (1 - progress);
        ctx.strokeStyle = rgba(ORANGE, alpha);
        ctx.beginPath();
        ctx.ellipse(vanishX, y, spread, spread * 0.12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function drawRibbons(t, parallaxX, parallaxY) {
      var w = state.w;
      var h = state.h;
      for (var i = 0; i < state.ribbons.length; i++) {
        var rib = state.ribbons[i];
        var baseY = h * (rib.y + (parallaxY - 0.5) * 0.04);
        ctx.beginPath();
        for (var x = 0; x <= w; x += 8) {
          var nx = x / w;
          var y =
            baseY +
            Math.sin(nx * Math.PI * 2 * rib.freq + t * rib.speed * Math.PI * 2) * h * rib.amp +
            Math.sin(nx * 5 + t) * 6 +
            (parallaxX - 0.5) * 18 * (i + 1);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(ORANGE, rib.a);
        ctx.lineWidth = 2.5 + i;
        ctx.lineCap = 'round';
        ctx.stroke();

        // soft glow under ribbon
        ctx.strokeStyle = rgba(ORANGE, rib.a * 0.35);
        ctx.lineWidth = 10 + i * 3;
        ctx.stroke();
      }
    }

    function drawOrbs(t, parallaxX, parallaxY) {
      for (var i = 0; i < state.orbs.length; i++) {
        var o = state.orbs[i];
        var depth = o.z;
        var px = (o.x + Math.sin(t * o.speed + o.phase) * 0.04 + (parallaxX - 0.5) * 0.08 * (1 - depth)) % 1;
        if (px < 0) px += 1;
        var py = (o.y + Math.cos(t * o.speed * 0.7 + o.phase) * 0.03 + (parallaxY - 0.5) * 0.06 * (1 - depth)) % 1;
        if (py < 0) py += 1;

        var scale = lerp(0.5, 2.2, 1 - depth);
        var x = px * state.w;
        var y = py * state.h;
        var pulse = 0.55 + 0.45 * Math.sin(t * o.speed * 2 + o.phase);
        var color = o.warm ? ORANGE : [180, 210, 255];
        var r = o.r * scale;

        var grd = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        grd.addColorStop(0, rgba(color, 0.55 * pulse * (1.1 - depth * 0.5)));
        grd.addColorStop(0.35, rgba(color, 0.18 * pulse));
        grd.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(x, y, r * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgba([255, 255, 255], 0.55 * pulse);
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.8, r * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawPaws(t, parallaxX) {
      for (var i = 0; i < state.paws.length; i++) {
        var p = state.paws[i];
        p.z += p.speed * 0.008;
        if (p.z > 1.15) {
          p.z = 0.12;
          p.x = 0.2 + Math.random() * 0.6;
          p.y = 0.35 + Math.random() * 0.55;
          p.rot = Math.random() * Math.PI * 2;
        }
        p.rot += p.spin * 0.01;

        var depth = p.z;
        var scale = Math.pow(depth, 1.35);
        var x = state.w * (0.5 + (p.x - 0.5) * lerp(0.15, 1.35, scale) + (parallaxX - 0.5) * 0.1 * (1 - depth));
        // walk offset left/right prints
        x += p.side * scale * 18;
        var y = state.h * lerp(0.42, 1.05, scale * scale);
        var size = lerp(4, 28, scale);
        var alpha = 0.05 + 0.22 * (1 - Math.abs(depth - 0.55));
        drawPaw(x, y, size, p.rot + Math.sin(t + i) * 0.1, alpha);
      }
    }

    function drawBackdrop() {
      var w = state.w;
      var h = state.h;
      // deep navy base
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#021833');
      bg.addColorStop(0.45, '#03265c');
      bg.addColorStop(1, '#011226');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // warm top wash (brand orange kiss)
      var wash = ctx.createRadialGradient(w * 0.7, 0, 0, w * 0.55, h * 0.15, h * 0.7);
      wash.addColorStop(0, 'rgba(251, 127, 32, 0.16)');
      wash.addColorStop(0.45, 'rgba(251, 127, 32, 0.05)');
      wash.addColorStop(1, 'rgba(251, 127, 32, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      // cool vignette
      var vig = ctx.createRadialGradient(w * 0.5, h * 0.45, h * 0.1, w * 0.5, h * 0.5, h * 0.9);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0, 8, 24, 0.45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    function frame(now) {
      if (!state.running) return;
      var t = (now - state.t0) / 1000;
      state.tx += (state.mx - state.tx) * 0.06;
      state.ty += (state.my - state.ty) * 0.06;

      drawBackdrop();
      drawHorizon(t, state.tx);
      drawRibbons(t, state.tx, state.ty);
      drawPaws(t, state.tx);
      drawOrbs(t, state.tx, state.ty);

      // top brand accent line glow
      var line = ctx.createLinearGradient(0, 0, state.w, 0);
      line.addColorStop(0, 'rgba(251,127,32,0.15)');
      line.addColorStop(0.5, 'rgba(251,127,32,0.85)');
      line.addColorStop(1, 'rgba(251,127,32,0.15)');
      ctx.fillStyle = line;
      ctx.fillRect(0, 0, state.w, 3);

      state.raf = requestAnimationFrame(frame);
    }

    function start() {
      if (state.running) return;
      resize();
      if (!state.paws.length) seed();
      state.running = true;
      state.t0 = performance.now();
      cancelAnimationFrame(state.raf);
      state.raf = requestAnimationFrame(frame);
    }

    function stop() {
      state.running = false;
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }

    function onPointer(e) {
      var rect = footer.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.mx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      state.my = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    }

    footer.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener(
      'resize',
      function () {
        if (state.running) resize();
      },
      { passive: true }
    );

    if (REDUCE.matches) {
      resize();
      seed();
      drawBackdrop();
      drawHorizon(0, 0.5);
      drawRibbons(0, 0.5, 0.5);
      return;
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) start();
            else stop();
          });
        },
        { rootMargin: '80px', threshold: 0.05 }
      );
      io.observe(footer);
    } else {
      start();
    }
  }

  function boot() {
    document.querySelectorAll('footer.volas-footer[data-footer-3d]').forEach(init);
  }

  ready(boot);
  document.addEventListener('shopify:section:load', boot);
})();
