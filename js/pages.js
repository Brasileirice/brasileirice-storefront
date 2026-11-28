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

  /* ---------------- LOJA ---------------- */
  function sortProducts(list, orderby) {
    const byName = (a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
    const l = [...list];
    switch (orderby) {
      case 'date': return l.sort((a, b) => b.date - a.date);
      case 'price': return l.sort((a, b) => a.price - b.price || byName(a, b));
      case 'price-desc': return l.sort((a, b) => b.price - a.price || byName(a, b));
      case 'popularity': case 'rating': return l.sort((a, b) => b.date - a.date);
      default: return l.sort(byName);
    }
  }

  function initShop() {
    const p = params();
    const cat = p.get('categoria');
    const q = (p.get('s') || '').trim();
    const orderby = p.get('orderby') || 'menu_order';
    let list = DATA.products;
    if (cat) list = list.filter((x) => x.categories.includes(cat));
    if (q) { const n = norm(q); list = list.filter((x) => norm(x.name + ' ' + x.sku + ' ' + x.categories.map(categoryName).join(' ')).includes(n)); }
    list = sortProducts(list, orderby);

    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / PER_PAGE));
    const cur = Math.min(pages, Math.max(1, parseInt(p.get('pagina') || '1', 10)));
    const slice = list.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);

    /* Banner + título */
    const title = q ? `Resultados da pesquisa: “${q}”` : cat ? categoryName(cat) : 'Loja';
    $('#shop-title').textContent = title;
    document.title = `${title} - Brasileirice`;
    $('#shop-crumbs').innerHTML = `<a href="index.html">Início</a><span class="sep">»</span>` + (cat || q
      ? `<a href="loja.html">Loja</a><span class="sep">»</span><span>${esc(title)}</span>` : '<span>Loja</span>');

    const count = $('#result-count');
    if (!total) count.textContent = '';
    else if (total === 1) count.textContent = 'Exibindo o único resultado';
    else if (pages === 1) count.textContent = `Exibindo todos os ${total} resultados`;
    else count.textContent = `Exibindo ${(cur - 1) * PER_PAGE + 1}–${Math.min(cur * PER_PAGE, total)} de ${total} resultados`;

    const sel = $('#orderby');
    sel.value = orderby;
    sel.addEventListener('change', () => { const np = params(); np.set('orderby', sel.value); np.delete('pagina'); location.search = np.toString(); });

    const grid = $('#shop-grid');
    if (!total) {
      $('.shop-toolbar').style.display = 'none';
      grid.outerHTML = `<div class="empty-state">Nenhum produto foi encontrado para sua seleção.</div>`;
    } else {
      grid.innerHTML = slice.map(productCard).join('');
      bindProductCards(grid);
    }

    const pag = $('#pagination');
    if (pages > 1) {
      const link = (n) => { const np = params(); if (n === 1) np.delete('pagina'); else np.set('pagina', n); const s = np.toString(); return 'loja.html' + (s ? '?' + s : ''); };
      let html = cur > 1 ? `<a href="${link(cur - 1)}" aria-label="Página anterior">←</a>` : '';
      for (let n = 1; n <= pages; n++) html += n === cur ? `<span class="current" aria-current="page">${n}</span>` : `<a href="${link(n)}">${n}</a>`;
      if (cur < pages) html += `<a href="${link(cur + 1)}" aria-label="Próxima página">→</a>`;
      pag.innerHTML = html;
    } else pag.remove();
  }

  document.addEventListener('DOMContentLoaded', () => {
    ({ home: initHome, shop: initShop }[page] || (() => {}))();
    Layout.observeReveal(document);
  });
})();
