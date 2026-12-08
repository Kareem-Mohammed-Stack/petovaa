/* Petovaa product landing sections: scroll-to-buy, reveal on scroll, video facade. Scoped to [data-pl-*] / .pl-* hooks. */
(function () {
  if (window.__petovaaPl) return;
  window.__petovaaPl = true;

  var reduceMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  function buyBox() {
    return (
      document.querySelector('product-info[id^="ProductInfo-"]') ||
      document.querySelector('product-info') ||
      document.querySelector('[id^="MainProduct-"]')
    );
  }

  function stickyOffset() {
    var h = document.querySelector('sticky-header');
    return h ? h.getBoundingClientRect().height + 16 : 16;
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('[data-pl-scroll]') : null;
    if (link) {
      var box = buyBox();
      if (!box) return;
      e.preventDefault();
      var top = box.getBoundingClientRect().top + window.pageYOffset - stickyOffset();
      window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion() ? 'auto' : 'smooth' });
      var focusable = box.querySelector('variant-radios input:checked, variant-selects select, fieldset input, input[type="radio"], select');
      if (focusable) focusable.focus({ preventScroll: true });
      return;
    }

    var play = e.target.closest ? e.target.closest('[data-pl-video]') : null;
    if (play) {
      var frame = play.closest('.pl-video__frame');
      if (!frame) return;
      var embed = play.getAttribute('data-embed');
      if (embed) {
        var f = document.createElement('iframe');
        f.src = embed;
        f.title = play.getAttribute('data-title') || 'Video';
        f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        frame.replaceChildren(f);
        f.focus();
      } else {
        var tpl = frame.querySelector('template');
        if (!tpl) return;
        frame.replaceChildren(tpl.content.cloneNode(true));
        var v = frame.querySelector('video');
        if (v) {
          v.focus();
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        }
      }
    }
  });

  var observer = null;
  function initReveal() {
    var items = document.querySelectorAll('.pl-reveal:not([data-pl-seen])');
    if (!items.length) return;
    var design = window.Shopify && window.Shopify.designMode;
    if (design || reduceMotion() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.setAttribute('data-pl-seen', ''); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.remove('pl-pending');
            observer.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    items.forEach(function (el) {
      el.setAttribute('data-pl-seen', '');
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.95) {
        el.classList.add('pl-pending');
        observer.observe(el);
      }
    });
  }

  initReveal();
  document.addEventListener('shopify:section:load', initReveal);
})();
