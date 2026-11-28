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

  /* ---------------- PRODUTO ---------------- */
  function initProduct() {
    const p = productBySlug(params().get('p'));
    const root = $('#product-root');
    if (!p) {
      root.innerHTML = `<div class="container"><div class="empty-state" style="margin-top:60px">Produto não encontrado. <a href="loja.html">Voltar para a loja</a></div></div>`;
      return;
    }
    document.title = `${p.name} - Brasileirice`;
    const imgs = p.images;
    const attrs = varAttrs(p);
    const infoRows = Object.entries(p.info || {}).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('') +
      p.attributes.map((a) => `<tr><th>${esc(a.name)}</th><td>${esc(a.terms.map((t) => t.name).join(', '))}</td></tr>`).join('');
    const reviews = store.get('reviews_' + p.slug, []);

    root.innerHTML = `
      <div class="container page-title">
        <h1>${esc(p.name)}</h1>
        <nav class="breadcrumbs" aria-label="Trilha"><a href="index.html">Início</a><span class="sep">»</span><a href="loja.html">Produtos</a><span class="sep">»</span><span>${esc(p.name)}</span></nav>
      </div>
      <div class="container product-page">
        <div class="product-layout">
          <div class="gallery">
            <div class="gallery__main">
              <button class="gallery__trigger" type="button" aria-label="Ver imagem em tela cheia">${ICONS.zoom}</button>
              ${imgs[0] ? `<img id="main-img" src="${imgs[0].full}" alt="${esc(imgs[0].alt || p.name)}">` : ''}
            </div>
            ${imgs.length > 1 ? `<div class="gallery__thumbs">${imgs.map((im, i) => `<button type="button" class="${i ? '' : 'is-active'}" data-i="${i}" aria-label="Imagem ${i + 1}"><img src="${im.thumb}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
          </div>
          <div class="summary">
            <h1 class="product_title">${esc(p.name)}</h1>
            ${p.price > 0 ? `<p class="price">${moneyHTML(p.price)}</p><span class="shipping-text">Frete</span>` : ''}
            <div class="short-description">${p.short_description}</div>
            <form class="cart-form" novalidate>
              ${attrs.length ? `<div class="variations">${attrs.map((a) => `
                <div class="variations__row">
                  ${attrs.length > 1 ? `<span class="variations__label">${esc(a.name)}</span>` : ''}
                  <div class="swatches swatches--left" data-attr="${esc(a.name)}" role="radiogroup" aria-label="${esc(a.name)}">
                    ${a.terms.map((t) => `<button type="button" class="swatch" role="radio" aria-checked="false" data-term="${esc(t.slug)}">${esc(t.name)}</button>`).join('')}
                  </div>
                </div>`).join('')}
                <a href="#" class="reset-variations">Limpar</a>
              </div>` : ''}
              <div class="single-variation" aria-live="polite"></div>
              <div class="add-to-cart-row">
                <div class="qty"><button type="button" data-minus aria-label="Diminuir quantidade">-</button><input type="number" id="qty" value="1" min="1" max="99" aria-label="${esc(p.name)} quantidade"><button type="button" data-plus aria-label="Aumentar quantidade">+</button></div>
                <button type="submit" class="single-add">Adicionar ao carrinho</button>
              </div>
              <p class="product-notice" role="alert"></p>
            </form>
            <div class="tabs">
              <div class="tabs__list" role="tablist">
                <button type="button" role="tab" class="is-active" data-tab="desc">Descrição</button>
                <button type="button" role="tab" data-tab="info">Informação adicional</button>
                <button type="button" role="tab" data-tab="reviews">Avaliações (${reviews.length})</button>
              </div>
              <div class="tabs__panel is-active" data-panel="desc"><div class="description">${p.description || '<p>Sem descrição.</p>'}</div></div>
              <div class="tabs__panel" data-panel="info"><table class="shop-attributes">${infoRows}</table></div>
              <div class="tabs__panel reviews" data-panel="reviews"></div>
            </div>
          </div>
        </div>
      </div>
      <section class="related container" id="related"></section>
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Galeria">
        <span class="lb-count"></span>
        <button class="lb-close" type="button" aria-label="Fechar">${ICONS.close}</button>
        <button class="lb-prev" type="button" aria-label="Anterior">${ICONS.chevL}</button>
        <img alt="">
        <button class="lb-next" type="button" aria-label="Próxima">${ICONS.chevR}</button>
      </div>`;

    /* Galeria */
    let gi = 0;
    const main = $('#main-img'), wrap = $('.gallery__main');
    const show = (i) => {
      gi = (i + imgs.length) % imgs.length;
      if (main) { main.style.opacity = '.3'; setTimeout(() => { main.src = imgs[gi].full; main.style.opacity = '1'; }, 120); }
      $$('.gallery__thumbs button').forEach((b, k) => b.classList.toggle('is-active', k === gi));
    };
    $$('.gallery__thumbs button').forEach((b) => b.addEventListener('click', () => show(+b.dataset.i)));
    if (wrap && main && matchMedia('(hover: hover)').matches) {
      wrap.addEventListener('mousemove', (e) => {
        const r = wrap.getBoundingClientRect();
        main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
        wrap.classList.add('is-zooming');
      });
      wrap.addEventListener('mouseleave', () => wrap.classList.remove('is-zooming'));
    }
    const lb = $('.lightbox'), lbImg = $('img', lb);
    const lbShow = (i) => { gi = (i + imgs.length) % imgs.length; lbImg.src = imgs[gi].full; $('.lb-count', lb).textContent = `${gi + 1} / ${imgs.length}`; };
    const lbOpen = () => { lbShow(gi); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; };
    const lbClose = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; show(gi); };
    $('.gallery__trigger').addEventListener('click', (e) => { e.stopPropagation(); lbOpen(); });
    if (wrap) wrap.addEventListener('click', lbOpen);
    $('.lb-close', lb).addEventListener('click', lbClose);
    $('.lb-prev', lb).addEventListener('click', () => lbShow(gi - 1));
    $('.lb-next', lb).addEventListener('click', () => lbShow(gi + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lbShow(gi - 1); if (e.key === 'ArrowRight') lbShow(gi + 1);
    });

    /* Variações */
    const sel = {};
    const qp = params();
    attrs.forEach((a) => {
      const v = qp.get(a.name.toLowerCase());
      if (v && a.terms.some((t) => norm(t.slug) === norm(v))) sel[a.name] = a.terms.find((t) => norm(t.slug) === norm(v)).slug;
    });
    const sv = $('.single-variation'), reset = $('.reset-variations'), qty = $('#qty'), notice = $('.product-notice'), addBtn = $('.single-add');
    const current = () => (attrs.length && attrs.every((a) => sel[a.name]) ? findVariation(p, sel) : null);
    const refresh = () => {
      $$('.summary .swatches').forEach((group) => {
        const attr = group.dataset.attr;
        $$('.swatch', group).forEach((b) => {
          const on = norm(sel[attr]) === norm(b.dataset.term);
          const ok = termAvailable(p, attr, b.dataset.term, sel);
          b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on);
          b.classList.toggle('is-disabled', !ok && !on);
        });
      });
      if (reset) reset.classList.toggle('is-visible', Object.values(sel).some(Boolean));
      const v = current();
      if (v) {
        const avail = variationAvailable(v);
        sv.innerHTML = `${p.short_description ? `<p>${p.short_description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}</p>` : ''}
          <p class="stock-line"><strong>Disponibilidade:</strong> ${avail
            ? `<span class="in-stock">${v.stock ? v.stock + ' em estoque' : 'Em estoque'}</span>`
            : '<span class="out-of-stock">Desculpe, este produto não está disponível. Escolha uma combinação diferente.</span>'}</p>`;
        qty.max = v.stock || 99;
        if (+qty.value > +qty.max) qty.value = qty.max;
      } else sv.innerHTML = '';
      addBtn.classList.toggle('is-disabled', attrs.length > 0 && !(v && variationAvailable(v)));
      notice.classList.remove('is-visible');
    };
    $$('.summary .swatch').forEach((b) => b.addEventListener('click', () => {
      const attr = b.closest('.swatches').dataset.attr;
      if (b.classList.contains('is-disabled')) { Object.keys(sel).forEach((k) => { if (k !== attr) sel[k] = ''; }); }
      sel[attr] = norm(sel[attr]) === norm(b.dataset.term) ? '' : b.dataset.term;
      refresh();
    }));
    if (reset) reset.addEventListener('click', (e) => { e.preventDefault(); Object.keys(sel).forEach((k) => { sel[k] = ''; }); refresh(); });
    $('[data-minus]').addEventListener('click', () => { qty.value = Math.max(1, +qty.value - 1); });
    $('[data-plus]').addEventListener('click', () => { qty.value = Math.min(+qty.max || 99, +qty.value + 1); });
    $('.cart-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const say = (t) => { notice.textContent = t; notice.classList.add('is-visible'); };
      if (attrs.length && !attrs.every((a) => sel[a.name])) { say('Selecione as opções do produto antes de adicioná-lo ao seu carrinho.'); return; }
      if (!isPurchasable(p)) { say('Este produto ainda não está disponível para compra. Fale conosco pelo WhatsApp.'); return; }
      const v = current();
      if (attrs.length && !variationAvailable(v)) { say('Desculpe, este produto não está disponível. Escolha uma combinação diferente.'); return; }
      if (Cart.add(p, Math.max(1, +qty.value || 1), { ...sel })) { Layout.bumpCart('Adicionado ao carrinho'); Layout.openDrawer(); }
    });
    refresh();

    /* Abas */
    $$('.tabs__list button').forEach((b) => b.addEventListener('click', () => {
      $$('.tabs__list button').forEach((x) => x.classList.toggle('is-active', x === b));
      $$('.tabs__panel').forEach((x) => x.classList.toggle('is-active', x.dataset.panel === b.dataset.tab));
    }));

    /* Avaliações (salvas no navegador) */
    const renderReviews = () => {
      const list = store.get('reviews_' + p.slug, []);
      $('[data-tab="reviews"]').textContent = `Avaliações (${list.length})`;
      $('[data-panel="reviews"]').innerHTML = `<h3>Avaliações</h3>
        ${list.length ? list.map((r) => `<div class="review-item"><span class="stars-static">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span><p><strong>${esc(r.name)}</strong> – ${esc(r.date)}</p><p>${esc(r.text)}</p></div>`).join('') : '<p>Não há avaliações ainda.</p>'}
        <p style="margin-top:20px">${list.length ? 'Adicionar uma avaliação' : `Seja o primeiro a avaliar “${esc(p.name)}”`}</p>
        <form id="review-form">
          <div><label>Sua avaliação <span class="required" style="color:red">*</span></label><div class="stars" role="radiogroup">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} estrela${n > 1 ? 's' : ''}">★</button>`).join('')}</div></div>
          <div class="field"><label for="rv-text">Sua avaliação sobre o produto <span class="required">*</span></label><textarea id="rv-text" required></textarea></div>
          <div class="fields" style="padding:0"><div class="field field--half"><label for="rv-name">Nome <span class="required">*</span></label><input id="rv-name" required></div>
          <div class="field field--half"><label for="rv-email">E-mail <span class="required">*</span></label><input id="rv-email" type="email" required></div></div>
          <div><button class="btn" type="submit">Enviar</button></div>
        </form>`;
      let rating = 0;
      $$('[data-star]').forEach((b) => b.addEventListener('click', () => { rating = +b.dataset.star; $$('[data-star]').forEach((x) => x.classList.toggle('is-on', +x.dataset.star <= rating)); }));
      $('#review-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!rating) { alert('Por favor, selecione uma classificação'); return; }
        const r = { rating, text: $('#rv-text').value.trim(), name: $('#rv-name').value.trim(), date: new Date().toLocaleDateString('pt-BR') };
        if (!r.text || !r.name) return;
        store.set('reviews_' + p.slug, [...store.get('reviews_' + p.slug, []), r]);
        renderReviews();
      });
    };
    renderReviews();

    /* Produtos relacionados (mesma categoria) */
    const rel = DATA.products.filter((x) => x.slug !== p.slug && x.categories.some((c) => p.categories.includes(c))).slice(0, 4);
    const relEl = $('#related');
    if (rel.length) { relEl.innerHTML = `<h2>Produtos relacionados</h2><ul class="products">${rel.map(productCard).join('')}</ul>`; bindProductCards(relEl); }
    else relEl.remove();
  }

  /* ---------------- Frete (carrinho / checkout) ---------------- */
  function shippingBlock(name = 'shipping_method') {
    const s = Shipping.state();
    const q = Shipping.quote(s.cep);
    const selected = Shipping.selected();
    if (!q.length) {
      return `<p style="margin:0 0 6px">Informe seu CEP para calcular o frete.</p>
        <button type="button" class="link-btn" data-calc-toggle>Calcular frete</button>
        <form class="shipping-calc is-open" data-calc><input type="text" inputmode="numeric" placeholder="CEP" value="${esc(Shipping.formatCep(s.cep))}" aria-label="CEP"><button type="submit">Atualizar</button></form>`;
    }
    return `<ul class="shipping-methods">${q.map((m) => `<li><input type="radio" name="${name}" id="${name}-${m.id}" value="${m.id}" ${selected && selected.id === m.id ? 'checked' : ''}><label for="${name}-${m.id}">${m.name} (Entrega em ${m.days} dias úteis): ${moneyHTML(m.cost)}</label></li>`).join('')}</ul>
      <p class="shipping-destination">Entrega para <strong>${esc(s.address ? s.address + ', ' : '')}${esc(Shipping.formatCep(s.cep))}</strong>.</p>
      <button type="button" class="link-btn" data-calc-toggle>Mudar endereço</button>
      <form class="shipping-calc" data-calc><input type="text" inputmode="numeric" placeholder="CEP" value="${esc(Shipping.formatCep(s.cep))}" aria-label="CEP"><button type="submit">Atualizar</button></form>`;
  }
  function bindShipping(root) {
    $$('input[type="radio"]', root).forEach((r) => r.addEventListener('change', () => Shipping.save({ method: r.value })));
    const t = $('[data-calc-toggle]', root), f = $('[data-calc]', root);
    if (t) t.addEventListener('click', () => { f.classList.toggle('is-open'); $('input', f).focus(); });
    if (f) {
      const inp = $('input', f);
      inp.addEventListener('input', () => { inp.value = Shipping.formatCep(inp.value); });
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cep = Shipping.cleanCep(inp.value);
        if (cep.length !== 8) { inp.style.borderColor = '#e2401c'; inp.focus(); return; }
        $('button', f).textContent = '...';
        const a = await Shipping.lookup(cep);
        Shipping.save({ cep, address: a ? [a.logradouro, a.localidade, a.uf].filter(Boolean).join(', ') : '' });
      });
    }
  }

  /* ---------------- CARRINHO ---------------- */
  function initCart() {
    const root = $('#cart-root');
    const render = () => {
      const items = Cart.items();
      if (!items.length) {
        root.innerHTML = `<div class="notice">Seu carrinho está vazio.</div><div class="cart-empty"><a class="btn" href="loja.html">Retornar para a loja</a></div>`;
        return;
      }
      const cross = DATA.products.filter((p) => !items.some((i) => i.slug === p.slug) && isPurchasable(p)).slice(0, 2);
      const sh = Shipping.selected();
      root.innerHTML = `
        <form id="cart-form">
          <table class="shop-table">
            <thead><tr><th class="product-remove"><span class="screen-reader-text">Remover item</span></th><th class="product-thumbnail"><span class="screen-reader-text">Imagem</span></th><th>Produto</th><th>Preço</th><th>Quantidade</th><th>Subtotal</th></tr></thead>
            <tbody>
            ${items.map((i) => `<tr data-key="${esc(i.key)}">
              <td class="product-remove"><button type="button" class="remove" data-remove aria-label="Remover ${esc(i.name)}">×</button></td>
              <td class="product-thumbnail"><a href="${Cart.itemUrl(i)}"><img src="${i.img}" alt=""></a></td>
              <td class="product-name" data-title="Produto"><a href="${Cart.itemUrl(i)}">${esc(Cart.itemName(i))}</a></td>
              <td data-title="Preço">${moneyHTML(i.price)}</td>
              <td data-title="Quantidade"><div class="qty"><button type="button" data-dec aria-label="Diminuir">-</button><input type="number" min="0" max="${i.max || 99}" value="${i.qty}" aria-label="Quantidade"><button type="button" data-inc aria-label="Aumentar">+</button></div></td>
              <td data-title="Subtotal">${moneyHTML(i.price * i.qty)}</td>
            </tr>`).join('')}
            <tr class="cart-actions"><td colspan="6">
              <div class="coupon"><input type="text" id="coupon_code" placeholder="Código do cupom" aria-label="Código do cupom"><button type="button" class="btn" data-coupon>Aplicar cupom</button></div>
              <button type="button" class="btn" data-update>Atualizar carrinho</button>
            </td></tr>
            </tbody>
          </table>
        </form>
        <div class="cart-bottom">
          <div class="panel">${cross.length ? `<h2>Você pode se interessar por…</h2><ul class="products">${cross.map(productCard).join('')}</ul>` : '<h2>Continue comprando</h2><p><a class="btn" href="loja.html">Ver a loja</a></p>'}</div>
          <div class="panel">
            <h2>Total no carrinho</h2>
            <table class="totals-table">
              <tr><th>Subtotal</th><td>${moneyHTML(Cart.subtotal())}</td></tr>
              <tr><th>Envio</th><td id="cart-shipping">${shippingBlock()}</td></tr>
              <tr><th>Total</th><td><strong>${moneyHTML(Cart.total())}</strong>${sh ? '' : ' <small>(sem frete)</small>'}</td></tr>
            </table>
            <a class="checkout-btn" href="checkout.html">Continuar para Finalização</a>
          </div>
        </div>`;
      $$('tr[data-key]', root).forEach((row) => {
        const key = row.dataset.key, input = $('input', row);
        $('[data-remove]', row).addEventListener('click', () => Cart.remove(key));
        $('[data-inc]', row).addEventListener('click', () => { input.value = Math.min(+input.max, +input.value + 1); });
        $('[data-dec]', row).addEventListener('click', () => { input.value = Math.max(0, +input.value - 1); });
      });
      $('[data-update]', root).addEventListener('click', () => {
        $$('tr[data-key]', root).forEach((row) => Cart.setQty(row.dataset.key, +$('input', row).value));
        flash('Carrinho atualizado.', 'success');
      });
      $('[data-coupon]', root).addEventListener('click', () => {
        const c = $('#coupon_code').value.trim();
        flash(c ? `O cupom "${esc(c)}" não existe!` : 'Insira um código de cupom.', 'error');
      });
      bindShipping($('#cart-shipping'));
      bindProductCards(root);
    };
    const flash = (msg, type) => {
      const n = document.createElement('div'); n.className = `notice notice--${type}`; n.innerHTML = msg; n.setAttribute('role', 'alert');
      root.prepend(n); setTimeout(() => n.remove(), 5000);
    };
    render();
    document.addEventListener('br:cart', render);
    document.addEventListener('br:shipping', render);
  }

  /* ---------------- CHECKOUT ---------------- */
  const UFS = [['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'], ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'], ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'], ['PE', 'Pernambuco'], ['PI', 'Piauí'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'], ['RS', 'Rio Grande do Sul'], ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'], ['SP', 'São Paulo'], ['SE', 'Sergipe'], ['TO', 'Tocantins']];

  function addressFields(prefix, withEmail) {
    const ufOpts = `<option value="">Selecione uma opção…</option>` + UFS.map(([v, n]) => `<option value="${v}"${v === 'SP' ? ' selected' : ''}>${n}</option>`).join('');
    const req = '<abbr class="required" title="obrigatório">*</abbr>';
    return `<div class="fields">
      <p class="field field--half"><label for="${prefix}_first_name">Nome ${req}</label><input id="${prefix}_first_name" name="${prefix}_first_name" autocomplete="given-name" required></p>
      <p class="field field--half"><label for="${prefix}_last_name">Sobrenome ${req}</label><input id="${prefix}_last_name" name="${prefix}_last_name" autocomplete="family-name" required></p>
      <p class="field"><label for="${prefix}_country">País ${req}</label><select id="${prefix}_country" name="${prefix}_country"><option value="BR" selected>Brasil</option></select></p>
      <p class="field"><label for="${prefix}_postcode">CEP ${req}</label><input id="${prefix}_postcode" name="${prefix}_postcode" inputmode="numeric" autocomplete="postal-code" required><span class="field-hint" data-cep-hint></span></p>
      <p class="field"><label for="${prefix}_address_1">Endereço ${req}</label><input id="${prefix}_address_1" name="${prefix}_address_1" placeholder="Nome da rua e número da casa" autocomplete="address-line1" required><input id="${prefix}_address_2" name="${prefix}_address_2" placeholder="Apartamento, suíte, sala, etc. (opcional)" autocomplete="address-line2" aria-label="Complemento (opcional)"></p>
      <p class="field"><label for="${prefix}_city">Cidade ${req}</label><input id="${prefix}_city" name="${prefix}_city" autocomplete="address-level2" required></p>
      <p class="field"><label for="${prefix}_state">Estado ${req}</label><select id="${prefix}_state" name="${prefix}_state" autocomplete="address-level1" required>${ufOpts}</select></p>
      <p class="field"><label for="${prefix}_phone">Telefone <span class="optional">(opcional)</span></label><input id="${prefix}_phone" name="${prefix}_phone" type="tel" autocomplete="tel"></p>
      ${withEmail ? `<p class="field"><label for="${prefix}_email">Endereço de e-mail ${req}</label><input id="${prefix}_email" name="${prefix}_email" type="email" autocomplete="email" required></p>` : ''}
    </div>`;
  }

  function bindCep(prefix, root) {
    const cep = $(`#${prefix}_postcode`, root), hint = $('[data-cep-hint]', cep.parentElement);
    cep.addEventListener('input', () => { cep.value = Shipping.formatCep(cep.value); });
    cep.addEventListener('change', async () => {
      const d = Shipping.cleanCep(cep.value);
      if (d.length !== 8) return;
      hint.textContent = 'Buscando endereço…';
      const a = await Shipping.lookup(d);
      if (a) {
        const addr = $(`#${prefix}_address_1`, root);
        if (!addr.value) addr.value = [a.logradouro, a.bairro].filter(Boolean).join(', ') + (a.logradouro ? ', ' : '');
        $(`#${prefix}_city`, root).value = a.localidade || '';
        $(`#${prefix}_state`, root).value = a.uf || '';
        hint.textContent = '';
        addr.focus();
      } else hint.textContent = 'CEP não encontrado — preencha o endereço manualmente.';
      if (prefix === 'billing' && !$('#ship_different').checked || prefix === 'shipping') {
        Shipping.save({ cep: d, address: a ? [a.logradouro, a.localidade, a.uf].filter(Boolean).join(', ') : '' });
      }
    });
  }

  function initCheckout() {
    const root = $('#checkout-root');
    if (!Cart.items().length && !params().get('pedido')) {
      root.innerHTML = `<div class="notice">Seu carrinho está vazio.</div><div class="cart-empty"><a class="btn" href="loja.html">Retornar para a loja</a></div>`;
      return;
    }
    if (params().get('pedido')) { renderThankYou(root, params().get('pedido')); return; }

    const saved = store.get('customer', {});
    root.innerHTML = `
      <div class="notice">Tem um cupom? <a href="#" data-show-coupon>Clique aqui para digitar seu cupom</a></div>
      <form class="coupon-box" data-coupon-box><p>Se você tiver um cupom de desconto, aplique abaixo.</p><input type="text" placeholder="Código do cupom" aria-label="Código do cupom"><button class="btn" type="submit">Aplicar cupom</button></form>
      <form id="checkout-form" class="checkout-grid" novalidate>
        <div>
          <h3>Detalhes de cobrança</h3>
          ${addressFields('billing', true)}
          <h3 style="margin-top:20px"><label class="ship-different"><input type="checkbox" id="ship_different"> <span>Entregar em um endereço diferente?</span></label></h3>
          <div class="shipping-fields">${addressFields('shipping', false)}</div>
          <h3>Informação adicional</h3>
          <div class="fields"><p class="field"><label for="order_comments">Observações do pedido <span class="optional">(opcional)</span></label><textarea id="order_comments" name="order_comments" placeholder="Observações sobre seu pedido, ex.: observações especiais sobre entrega."></textarea></p></div>
        </div>
        <div class="order-review">
          <h3>Seu pedido</h3>
          <div class="order-review__box">
            <div id="review"></div>
            <ul class="payment-methods">
              <li class="is-active"><label><input type="radio" name="payment" value="Cartão de crédito" checked> Cartão de crédito <span class="pm-badges"><span>VISA</span><span>MC</span><span>ELO</span></span></label><p class="pm-desc">Pague com um toque. Após finalizar, enviamos o link de pagamento seguro do Mercado Pago pelo WhatsApp.</p></li>
              <li><label><input type="radio" name="payment" value="Pix"> Pix</label><p class="pm-desc">Aprovação imediata. A chave Pix e o QR Code são enviados pelo WhatsApp após finalizar o pedido.</p></li>
              <li><label><input type="radio" name="payment" value="Mercado Pago"> Mercado Pago</label><p class="pm-desc">Use o saldo da sua conta Mercado Pago, boleto ou parcelamento.</p></li>
            </ul>
            <p class="privacy">Seus dados pessoais serão usados para processar seu pedido, apoiar sua experiência em todo este site e para outros fins descritos em nossa <a href="seguranca.html">política de privacidade</a>.</p>
            <label class="terms"><input type="checkbox" id="terms" required> <span>Li e concordo com o(s) <a href="trocas-e-devolucoes.html" target="_blank">termos e condições</a> do site <span style="color:red">*</span></span></label>
            <button type="submit" class="place-order">Finalizar pedido</button>
          </div>
        </div>
      </form>`;

    /* Preenche com dados salvos */
    Object.entries(saved).forEach(([k, v]) => { const el = $(`[name="${k}"]`, root); if (el && v) el.value = v; });
    const st = Shipping.state();
    if (st.cep && !$('#billing_postcode').value) $('#billing_postcode').value = Shipping.formatCep(st.cep);

    bindCep('billing', root); bindCep('shipping', root);
    $('#ship_different').addEventListener('change', (e) => $('.shipping-fields').classList.toggle('is-open', e.target.checked));
    $('[data-show-coupon]').addEventListener('click', (e) => { e.preventDefault(); $('[data-coupon-box]').classList.toggle('is-open'); });
    $('[data-coupon-box]').addEventListener('submit', (e) => {
      e.preventDefault(); const c = $('input', e.target).value.trim();
      showErrors([c ? `O cupom "${esc(c)}" não existe!` : 'Insira um código de cupom.']);
    });
    $$('.payment-methods input').forEach((r) => r.addEventListener('change', () => $$('.payment-methods li').forEach((li) => li.classList.toggle('is-active', $('input', li).checked))));

    const renderReview = () => {
      const items = Cart.items(); const sh = Shipping.selected();
      $('#review').innerHTML = `<table class="review-table">
        <thead><tr><th>Produto</th><th>Subtotal</th></tr></thead>
        <tbody>${items.map((i) => `<tr><td>${esc(Cart.itemName(i))} <strong class="product-quantity">× ${i.qty}</strong></td><td>${moneyHTML(i.price * i.qty)}</td></tr>`).join('')}</tbody>
        <tfoot>
          <tr><th>Subtotal</th><td>${moneyHTML(Cart.subtotal())}</td></tr>
          <tr><th>Envio</th><td id="co-shipping" style="text-align:left">${shippingBlock('co_shipping')}</td></tr>
          <tr><th>Total</th><td><strong>${moneyHTML(Cart.total())}</strong></td></tr>
        </tfoot></table>`;
      bindShipping($('#co-shipping'));
    };
    renderReview();
    document.addEventListener('br:shipping', renderReview);
    document.addEventListener('br:cart', () => { if (!Cart.items().length) location.reload(); else renderReview(); });

    const showErrors = (errs) => {
      $$('.notice--error', root).forEach((n) => n.remove());
      const n = document.createElement('div'); n.className = 'notice notice--error'; n.setAttribute('role', 'alert');
      n.innerHTML = errs.map((e) => `<div>${e}</div>`).join('');
      root.prepend(n); n.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    $('#checkout-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target; const errs = [];
      const shipDiff = $('#ship_different').checked;
      $$('.field', form).forEach((f) => f.classList.remove('has-error'));
      $$('[required]', form).forEach((el) => {
        if (el.closest('.shipping-fields') && !shipDiff) return;
        if (el.type === 'checkbox') return;
        const label = $('label', el.closest('.field'));
        if (!el.value.trim()) { errs.push(`<strong>${label ? label.textContent.replace('*', '').trim() : el.name}</strong> é um campo obrigatório.`); el.closest('.field').classList.add('has-error'); }
      });
      const email = $('#billing_email');
      if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { errs.push('<strong>Endereço de e-mail</strong> não é válido.'); email.closest('.field').classList.add('has-error'); }
      if (Shipping.cleanCep($('#billing_postcode').value).length !== 8) errs.push('<strong>CEP</strong> não é um CEP válido.');
      if (!Shipping.selected()) errs.push('Selecione uma forma de entrega (calcule o frete pelo CEP).');
      if (!$('#terms').checked) errs.push('Leia e aceite os termos e condições para prosseguir com seu pedido.');
      if (errs.length) { showErrors(errs); return; }

      const data = Object.fromEntries(new FormData(form).entries());
      store.set('customer', Object.fromEntries(Object.entries(data).filter(([k]) => /^billing_|^shipping_/.test(k))));
      const items = Cart.items(); const sh = Shipping.selected();
      const order = {
        number: String(Date.now()).slice(-6), date: new Date().toLocaleDateString('pt-BR'),
        items, subtotal: Cart.subtotal(), shipping: sh, total: Cart.total(), payment: data.payment,
        email: data.billing_email, name: `${data.billing_first_name} ${data.billing_last_name}`,
        address: shipDiff
          ? [data.shipping_address_1, data.shipping_address_2, `${data.shipping_city}-${data.shipping_state}`, `CEP ${data.shipping_postcode}`].filter(Boolean).join(', ')
          : [data.billing_address_1, data.billing_address_2, `${data.billing_city}-${data.billing_state}`, `CEP ${data.billing_postcode}`].filter(Boolean).join(', '),
        phone: data.billing_phone, notes: data.order_comments, status: 'Aguardando pagamento'
      };
      store.set('orders', [order, ...store.get('orders', [])]);
      const msg = [
        `Olá, *Brasileirice*! Quero finalizar o pedido *#${order.number}*:`, '',
        ...items.map((i) => `• ${Cart.itemName(i)} × ${i.qty} — ${money(i.price * i.qty)}`), '',
        `Subtotal: ${money(order.subtotal)}`,
        `Frete (${sh.name}, ${sh.days} dias úteis): ${money(sh.cost)}`,
        `*Total: ${money(order.total)}*`, '',
        `Pagamento: ${order.payment}`,
        `Nome: ${order.name}`, `E-mail: ${order.email}`, order.phone ? `Telefone: ${order.phone}` : null,
        `Entrega: ${order.address.replace(/\s+/g, ' ')}`, order.notes ? `Obs.: ${order.notes}` : null
      ].filter((l) => l !== null).join('\n');
      order.whatsapp = `https://api.whatsapp.com/send?phone=${STORE.whatsapp}&text=${encodeURIComponent(msg)}`;
      store.set('orders', [order, ...store.get('orders', []).slice(1)]);
      Cart.clear();
      window.open(order.whatsapp, '_blank', 'noopener');
      location.href = `checkout.html?pedido=${order.number}`;
    });
  }

  function renderThankYou(root, number) {
    const o = store.get('orders', []).find((x) => x.number === number);
    if (!o) { root.innerHTML = '<div class="notice">Pedido não encontrado.</div>'; return; }
    $('.page-title h1').textContent = 'Pedido recebido';
    root.innerHTML = `<div class="order-done">
        <div class="check">${ICONS.check}</div>
        <h2>Obrigado. Seu pedido foi recebido.</h2>
        <p>Enviamos o resumo para o nosso WhatsApp. Se a conversa não abriu, <a href="${o.whatsapp}" target="_blank" rel="noopener"><strong>clique aqui para enviar</strong></a>.</p>
        <ul class="order-overview">
          <li>Número do pedido:<strong>#${o.number}</strong></li>
          <li>Data:<strong>${o.date}</strong></li>
          <li>E-mail:<strong>${esc(o.email)}</strong></li>
          <li>Total:<strong>${money(o.total)}</strong></li>
          <li>Método de pagamento:<strong>${esc(o.payment)}</strong></li>
        </ul>
      </div>
      <div class="panel" style="max-width:720px;margin:0 auto">
        <h2>Detalhes do pedido</h2>
        <table class="review-table"><tbody>
          ${o.items.map((i) => `<tr><td>${esc(Cart.itemName(i))} <strong class="product-quantity">× ${i.qty}</strong></td><td>${money(i.price * i.qty)}</td></tr>`).join('')}
          <tr><th>Subtotal</th><td>${money(o.subtotal)}</td></tr>
          <tr><th>Envio</th><td>${money(o.shipping.cost)} via ${esc(o.shipping.name)}</td></tr>
          <tr><th>Total</th><td><strong>${money(o.total)}</strong></td></tr>
        </tbody></table>
        <p style="margin-top:20px"><a class="btn" href="loja.html">Continuar comprando</a></p>
      </div>`;
  }

  /* ---------------- MINHA CONTA ---------------- */
  function initAccount() {
    const root = $('#account-root');
    const user = store.get('user', null);
    if (!user) {
      root.innerHTML = `<div class="account-grid">
        <div><h2>Acessar</h2>
          <form class="account-box" id="login-form" novalidate>
            <p class="field"><label for="login-user">Nome de usuário ou endereço de e-mail <span class="required">*</span></label><input id="login-user" autocomplete="username" required></p>
            <p class="field"><label for="login-pass">Senha <span class="required">*</span></label><input id="login-pass" type="password" autocomplete="current-password" required></p>
            <label class="remember"><input type="checkbox"> Lembrar-me</label>
            <button class="btn btn--solid" type="submit">Acessar</button>
            <p style="margin:14px 0 0"><a href="contato.html">Perdeu sua senha?</a></p>
          </form></div>
        <div><h2>Cadastre-se</h2>
          <form class="account-box" id="register-form" novalidate>
            <p class="field"><label for="reg-email">Endereço de e-mail <span class="required">*</span></label><input id="reg-email" type="email" autocomplete="email" required></p>
            <p style="margin-top:14px">Um link para definir uma nova senha será enviado para o seu endereço de e-mail.</p>
            <p class="privacy">Seus dados pessoais serão usados para apoiar sua experiência em todo este site, para gerenciar o acesso a sua conta e para outros fins descritos em nossa <a href="seguranca.html">política de privacidade</a>.</p>
            <button class="btn btn--solid" type="submit">Cadastre-se</button>
          </form></div>
      </div>`;
      const enter = (email) => { store.set('user', { email, since: new Date().toLocaleDateString('pt-BR') }); location.reload(); };
      const err = (form, msg) => { $$('.notice', form.parentElement).forEach((n) => n.remove()); form.insertAdjacentHTML('beforebegin', `<div class="notice notice--error" role="alert">${msg}</div>`); };
      $('#login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const u = $('#login-user').value.trim(), pw = $('#login-pass').value;
        if (!u || !pw) return err(e.target, '<strong>Erro:</strong> nome de usuário e senha são obrigatórios.');
        enter(u);
      });
      $('#register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const em = $('#reg-email').value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return err(e.target, '<strong>Erro:</strong> informe um endereço de e-mail válido.');
        enter(em);
      });
      return;
    }
    const orders = store.get('orders', []);
    const view = params().get('aba') || 'painel';
    const nav = [['painel', 'Painel'], ['pedidos', 'Pedidos'], ['enderecos', 'Endereços'], ['detalhes', 'Detalhes da conta']];
    const c = store.get('customer', {});
    let content = '';
    if (view === 'pedidos') {
      content = orders.length ? `<table class="orders-table"><thead><tr><th>Pedido</th><th>Data</th><th>Status</th><th>Total</th><th></th></tr></thead><tbody>
        ${orders.map((o) => `<tr><td>#${o.number}</td><td>${o.date}</td><td>${esc(o.status)}</td><td>${money(o.total)} para ${o.items.reduce((s, i) => s + i.qty, 0)} item(s)</td><td><a class="btn" style="padding:10px 14px" href="checkout.html?pedido=${o.number}">Visualizar</a></td></tr>`).join('')}
        </tbody></table>` : `<div class="notice">Nenhum pedido foi feito ainda. <a href="loja.html">Navegar pelos produtos</a></div>`;
    } else if (view === 'enderecos') {
      content = `<p>Os endereços a seguir serão usados na página de finalizar pedido.</p><h3>Endereço de cobrança</h3><address style="font-style:normal">${c.billing_first_name ? esc(`${c.billing_first_name} ${c.billing_last_name}`) + '<br>' + esc(c.billing_address_1 || '') + '<br>' + esc(`${c.billing_city || ''} - ${c.billing_state || ''}`) + '<br>' + esc(c.billing_postcode || '') : 'Você ainda não definiu este tipo de endereço.'}</address>`;
    } else if (view === 'detalhes') {
      content = `<p><strong>E-mail:</strong> ${esc(user.email)}</p><p><strong>Cliente desde:</strong> ${esc(user.since)}</p>`;
    } else {
      content = `<p>Olá <strong>${esc(user.email)}</strong> (não é <strong>${esc(user.email)}</strong>? <button class="link-btn" data-logout>Sair</button>)</p>
        <p>A partir do painel de controle de sua conta, você pode ver suas <a href="minha-conta.html?aba=pedidos">compras recentes</a>, gerenciar seus <a href="minha-conta.html?aba=enderecos">endereços de entrega e faturamento</a>, e <a href="minha-conta.html?aba=detalhes">editar sua senha e detalhes da conta</a>.</p>`;
    }
    root.innerHTML = `<div class="account-dashboard">
      <nav><ul class="account-nav">${nav.map(([k, n]) => `<li class="${k === view ? 'is-active' : ''}"><a href="minha-conta.html?aba=${k}">${n}</a></li>`).join('')}<li><button type="button" data-logout>Sair</button></li></ul></nav>
      <div>${content}</div></div>`;
    $$('[data-logout]', root).forEach((b) => b.addEventListener('click', () => { localStorage.removeItem('br_user'); location.href = 'minha-conta.html'; }));
  }

  /* ---------------- CONTATO ---------------- */
  function initContact() {
    const form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach((el) => {
        const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
        el.closest('.form-field').classList.toggle('has-error', bad);
        if (bad) ok = false;
      });
      if (!ok) return;
      const msg = `Olá, *Brasileirice*! Meu nome é ${form.nome.value.trim()} (${form.email.value.trim()}).\n\n${form.mensagem.value.trim()}`;
      window.open(`https://api.whatsapp.com/send?phone=${STORE.whatsapp}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      form.reset();
      $('.form-success').classList.add('is-visible');
    });
  }

  /* ---------------- POLÍTICAS ---------------- */
  function initPolicy() {
    const slug = document.body.dataset.policy;
    const pg = DATA.pages[slug];
    if (!pg) return;
    $('#policy-title').textContent = pg.title === 'Entrega' ? 'Entrega e Frete' : pg.title;
    $('#policy-content').innerHTML = pg.html;
  }

  document.addEventListener('DOMContentLoaded', () => {
    ({ home: initHome, shop: initShop, product: initProduct, cart: initCart, checkout: initCheckout, account: initAccount, contact: initContact, policy: initPolicy }[page] || (() => {}))();
    Layout.observeReveal(document);
  });
})();
