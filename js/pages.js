/* =========================================================
   Brasileirice — comportamento de cada página
   ========================================================= */
(function () {
  'use strict';
  const { DATA, STORE, ICONS, $, $$, esc, money, moneyHTML, params, norm, titleCase, productBySlug, productUrl, categoryName,
    varAttrs, variationAvailable, findVariation, termAvailable, isPurchasable, store, Shipping, Cart, Layout, productCard, bindProductCards } = window.BR;

  const PER_PAGE = 8;
  const page = document.body.dataset.page;

  /* ---------------- HOME ---------------- */
  function initHome() {
    const slider = $('.slider');
    if (slider) {
      const track = $('.slider__track', slider), slides = $$('.slider__slide', slider), dots = $('.slider__dots', slider.parentElement);
      let i = 0, timer = null, startX = null;
      dots.innerHTML = slides.map((_, n) => `<button type="button" aria-label="Ir para o slide ${n + 1}"></button>`).join('');
      const go = (n) => {
        i = (n + slides.length) % slides.length;
        track.style.transform = `translateX(${-i * 100}%)`;
        $$('button', dots).forEach((d, k) => d.classList.toggle('is-active', k === i));
      };
      const play = () => { stop(); timer = setInterval(() => go(i + 1), 5000); };
      const stop = () => clearInterval(timer);
      $('.slider__arrow--prev', slider).addEventListener('click', () => { go(i - 1); play(); });
      $('.slider__arrow--next', slider).addEventListener('click', () => { go(i + 1); play(); });
      $$('button', dots).forEach((d, k) => d.addEventListener('click', () => { go(k); play(); }));
      slider.addEventListener('mouseenter', stop); slider.addEventListener('mouseleave', play);
      slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; stop(); }, { passive: true });
      slider.addEventListener('touchend', (e) => {
        if (startX === null) return; const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); startX = null; play();
      });
      go(0); play();
    }
    const grid = $('#novidades');
    if (grid) {
      grid.innerHTML = DATA.novidades.map(productBySlug).filter(Boolean).map(productCard).join('');
      bindProductCards(grid);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    ({ home: initHome }[page] || (() => {}))();
    Layout.observeReveal(document);
  });
})();
