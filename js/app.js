/* =========================================================
   Brasileirice — núcleo do site (layout, carrinho, busca, frete)
   ========================================================= */
(function () {
  'use strict';

  const DATA = window.BR_DATA;

  /* ---------- Configuração da loja ---------- */
  const STORE = {
    name: 'Brasileirice',
    whatsapp: '5518996094266',
    whatsappLabel: '(18) 9.9609-4266',
    phone: '(18) 3324-2484',
    email: 'brasileiricemodapraia@hotmail.com',
    address: 'R. Ângelo Bertoncine, 455 Centro, Assis',
    mapsUrl: 'https://maps.app.goo.gl/GuHuMBiAYaeJGEm48',
    instagram: 'https://www.instagram.com/brasileiricepraia/',
    facebook: 'https://www.facebook.com/brasileiricemodapraia/',
    cnpj: '07.946.856/0001-01',
    /* Tabela de frete estimada (saindo de Assis-SP).
       Valores-base medidos no site original para a Grande SP; demais regiões usam multiplicador. */
    shipping: {
      methods: [
        { id: 'pac', name: 'PAC', base: 23.17, days: 8 },
        { id: 'jadlog', name: 'Jadlog Package', base: 23.60, days: 7 },
        { id: 'sedex', name: 'Sedex', base: 26.46, days: 4 }
      ],
      regions: [
        { from: 1000, to: 19999, mult: 1.00, extraDays: 0 },   // SP
        { from: 20000, to: 39999, mult: 1.28, extraDays: 1 },  // RJ, ES, MG
        { from: 80000, to: 99999, mult: 1.25, extraDays: 1 },  // PR, SC, RS
        { from: 70000, to: 79999, mult: 1.45, extraDays: 2 },  // Centro-Oeste
        { from: 40000, to: 65999, mult: 1.75, extraDays: 3 },  // Nordeste
        { from: 66000, to: 69999, mult: 2.05, extraDays: 5 }   // Norte
      ]
    }
  };

  /* ---------- Ícones (SVG inline) ---------- */
  const ICONS = {
    search: '<svg class="icon" viewBox="0 0 51.539 51.361"><path d="M51.539 49.356 37.247 35.065a20.886 20.886 0 0 0 5.21-13.837C42.457 9.523 32.934 0 21.229 0 9.523 0 0 9.523 0 21.228s9.523 21.228 21.229 21.228c5.3 0 10.149-1.957 13.87-5.183l14.291 14.291 2.149-2.208zM3 21.228C3 11.177 11.178 3 21.229 3c10.05 0 18.228 8.177 18.228 18.228 0 10.051-8.178 18.229-18.228 18.229C11.178 39.457 3 31.279 3 21.228z"/></svg>',
    user: '<svg class="icon" viewBox="0 0 448 512"><path d="M224 256c70.7 0 128-57.3 128-128S294.7 0 224 0 96 57.3 96 128s57.3 128 128 128zm89.6 32h-16.7c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16h-16.7C60.2 288 0 348.2 0 422.4V464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48v-41.6c0-74.2-60.2-134.4-134.4-134.4z"/></svg>',
    menu: '<svg class="icon" viewBox="0 0 448 512"><path d="M432 416H16a16 16 0 0 0-16 16v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16v-32a16 16 0 0 0-16-16zm0-128H16a16 16 0 0 0-16 16v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16v-32a16 16 0 0 0-16-16zm0-128H16a16 16 0 0 0-16 16v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16v-32a16 16 0 0 0-16-16zm0-128H16A16 16 0 0 0 0 48v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16z"/></svg>',
    close: '<svg class="icon" viewBox="0 0 24 24"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"/></svg>',
    cart: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="fill:none"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.76L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>',
    bag: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="fill:none"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 24 24"><path d="M11 5h2v14h-2z"/><path d="M5 11h14v2H5z"/></svg>',
    up: '<svg class="icon" viewBox="0 0 10 10"><path d="M5 2 9.5 7 8.6 7.9 5 3.9 1.4 7.9.5 7z"/></svg>',
    down: '<svg class="icon" viewBox="0 0 10 10"><path d="M5 8 .5 3l.9-.9L5 6.1l3.6-4 .9.9z"/></svg>',
    arrowUp: '<svg class="icon" viewBox="0 0 26 14"><path d="M13 0 26 12.4 24.4 14 13 3.2 1.6 14 0 12.4z"/></svg>',
    chevL: '<svg class="icon" viewBox="0 0 320 512"><path d="M34.52 239.03 228.87 44.69c9.37-9.37 24.57-9.37 33.94 0l22.67 22.67c9.36 9.36 9.37 24.52.04 33.9L131.49 256l154.02 154.75c9.34 9.38 9.32 24.54-.04 33.9l-22.67 22.67c-9.37 9.37-24.57 9.37-33.94 0L34.52 272.97c-9.37-9.37-9.37-24.57 0-33.94z"/></svg>',
    chevR: '<svg class="icon" viewBox="0 0 320 512"><path d="M285.476 272.971 91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>',
    zoom: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="fill:none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/></svg>',
    instagram: '<svg class="icon" viewBox="0 0 448 512"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"/></svg>',
    facebook: '<svg class="icon" viewBox="0 0 512 512"><path d="M504 256C504 119 393 8 256 8S8 119 8 256c0 123.78 90.69 226.38 209.25 245V327.69h-63V256h63v-54.64c0-62.15 37-96.48 93.67-96.48 27.14 0 55.52 4.84 55.52 4.84v61h-31.28c-30.8 0-40.41 19.12-40.41 38.73V256h68.78l-11 71.69h-57.78V501C413.31 482.38 504 379.78 504 256z"/></svg>',
    facebookF: '<svg class="icon" viewBox="0 0 320 512"><path d="m279.14 288 14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"/></svg>',
    mapMarker: '<svg class="icon" viewBox="0 0 384 512"><path d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z"/></svg>',
    whatsapp: '<svg class="icon" viewBox="0 0 448 512"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>',
    envelope: '<svg class="icon" viewBox="0 0 512 512"><path d="M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V400c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.6c0-5 5.7-7.8 9.7-4.7 22.4 17.4 52.1 39.5 154.1 113.6 21.1 15.4 56.7 47.8 92.2 47.6 35.7.3 72-32.8 92.3-47.6 102-74.1 131.6-96.3 154-113.7zM256 320c23.2.4 56.6-29.2 73.4-41.4 132.7-96.3 142.8-104.7 173.4-128.7 5.8-4.5 9.2-11.5 9.2-18.9v-19c0-26.5-21.5-48-48-48H48C21.5 64 0 85.5 0 112v19c0 7.4 3.4 14.3 9.2 18.9 30.6 23.9 40.7 32.4 173.4 128.7 16.8 12.2 50.2 41.8 73.4 41.4z"/></svg>',
    lock: '<svg class="icon" viewBox="0 0 448 512"><path d="M400 224h-24v-72C376 68.2 307.8 0 224 0S72 68.2 72 152v72H48c-26.5 0-48 21.5-48 48v192c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V272c0-26.5-21.5-48-48-48zm-104 0H152v-72c0-39.7 32.3-72 72-72s72 32.3 72 72v72z"/></svg>',
    truck: '<svg class="icon" viewBox="0 0 640 512"><path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"/></svg>',
    undo: '<svg class="icon" viewBox="0 0 512 512"><path d="M212.333 224.333H12c-6.627 0-12-5.373-12-12V12C0 5.373 5.373 0 12 0h48c6.627 0 12 5.373 12 12v78.112C117.773 39.279 184.26 7.47 258.175 8.007c136.906.994 246.448 111.623 246.157 248.532C504.041 393.258 393.12 504 256.333 504c-64.089 0-122.496-24.313-166.51-64.215-5.099-4.622-5.334-12.554-.467-17.42l33.967-33.967c4.474-4.474 11.662-4.717 16.401-.525C170.76 415.336 211.58 432 256.333 432c97.268 0 176-78.716 176-176 0-97.267-78.716-176-176-176-58.496 0-110.28 28.476-142.274 72.333h98.274c6.627 0 12 5.373 12 12v48c0 6.627-5.373 12-12 12z"/></svg>',
    mapPin: '<svg class="icon" viewBox="0 0 288 512"><path d="M112 316.94v156.69l22.02 33.02c4.75 7.12 15.22 7.12 19.97 0L176 473.63V316.94a159.97 159.97 0 0 1-64 0zM144 0C64.47 0 0 64.47 0 144s64.47 144 144 144 144-64.47 144-144S223.53 0 144 0zm0 76c-37.5 0-68 30.5-68 68 0 6.62-5.38 12-12 12s-12-5.38-12-12c0-50.73 41.28-92 92-92 6.62 0 12 5.38 12 12s-5.38 12-12 12z"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>'
  };

  /* ---------- Utilidades ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const moneyHTML = (n) => `<span class="amount"><bdi><span class="currency">R$</span>&nbsp;${Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi></span>`;
  const params = () => new URLSearchParams(location.search);
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const titleCase = (s) => String(s).toLowerCase().replace(/(^|[\s(\-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

  const productBySlug = (slug) => DATA.products.find((p) => p.slug === slug);
  const productUrl = (p) => `produto.html?p=${encodeURIComponent(p.slug)}`;
  const categoryName = (slug) => (DATA.categories.find((c) => c.slug === slug) || {}).name || slug;

  /* Atributos de variação de um produto */
  const varAttrs = (p) => p.attributes.filter((a) => a.has_variations !== false && p.variations.length);
  const variationAvailable = (v) => v && v.in_stock && v.price > 0;
  const findVariation = (p, sel) => p.variations.find((v) =>
    Object.entries(v.attributes).every(([k, val]) => !val || norm(sel[k]) === norm(val)));
  /* Um termo está disponível se existir alguma variação compatível com a seleção atual */
  const termAvailable = (p, attrName, termSlug, sel) => p.variations.some((v) => {
    if (!variationAvailable(v)) return false;
    if (norm(v.attributes[attrName]) !== norm(termSlug)) return false;
    return Object.entries(sel).every(([k, val]) => k === attrName || !val || norm(v.attributes[k]) === norm(val));
  });
  const isPurchasable = (p) => p.type === 'variable' ? p.variations.some(variationAvailable) : p.price > 0;

  /* ---------- Armazenamento ---------- */
  const store = {
    get(key, fallback) { try { const v = JSON.parse(localStorage.getItem('br_' + key)); return v ?? fallback; } catch (e) { return fallback; } },
    set(key, value) { localStorage.setItem('br_' + key, JSON.stringify(value)); }
  };

  /* ---------- Frete ---------- */
  const Shipping = {
    cleanCep: (c) => String(c || '').replace(/\D/g, '').slice(0, 8),
    formatCep: (c) => { const d = Shipping.cleanCep(c); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; },
    quote(cep) {
      const d = Shipping.cleanCep(cep);
      if (d.length !== 8) return [];
      const n = parseInt(d.slice(0, 5), 10);
      const region = STORE.shipping.regions.find((r) => n >= r.from && n <= r.to) || { mult: 1.5, extraDays: 3 };
      const items = Cart.count();
      const extra = Math.max(0, items - 1) * 1.9; // pequeno acréscimo por peça adicional
      return STORE.shipping.methods.map((m) => ({
        id: m.id, name: m.name, days: m.days + region.extraDays,
        cost: Math.round((m.base * region.mult + extra) * 100) / 100
      }));
    },
    state() { return store.get('shipping', { cep: '', method: 'pac', address: '' }); },
    save(s) { store.set('shipping', { ...Shipping.state(), ...s }); document.dispatchEvent(new CustomEvent('br:shipping')); },
    selected() {
      const s = Shipping.state();
      const q = Shipping.quote(s.cep);
      if (!q.length) return null;
      return q.find((m) => m.id === s.method) || q[0];
    },
    async lookup(cep) {
      const d = Shipping.cleanCep(cep);
      if (d.length !== 8) return null;
      try {
        const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
        const j = await r.json();
        return j.erro ? null : j;
      } catch (e) { return null; }
    }
  };

  /* ---------- Carrinho ---------- */
  const Cart = {
    items() { return store.get('cart', []); },
    save(items) { store.set('cart', items); document.dispatchEvent(new CustomEvent('br:cart')); },
    count() { return Cart.items().reduce((s, i) => s + i.qty, 0); },
    subtotal() { return Cart.items().reduce((s, i) => s + i.qty * i.price, 0); },
    coupon() { return store.get('coupon', null); },
    discount() { return 0; },
    shipping() { const s = Shipping.selected(); return s ? s.cost : null; },
    total() { const sh = Cart.shipping(); return Cart.subtotal() - Cart.discount() + (sh || 0); },
    add(product, qty = 1, selection = {}) {
      const items = Cart.items();
      let variation = null;
      if (product.type === 'variable') {
        variation = findVariation(product, selection);
        if (!variationAvailable(variation)) return false;
      }
      const label = Object.entries(selection).filter(([, v]) => v).map(([k, v]) => {
        const attr = product.attributes.find((a) => a.name === k);
        const term = attr && attr.terms.find((t) => norm(t.slug) === norm(v));
        return term ? term.name : String(v).toUpperCase();
      }).join(', ');
      const key = product.id + ':' + (variation ? variation.id : 0);
      const price = variation ? variation.price : product.price;
      const found = items.find((i) => i.key === key);
      const maxStock = variation && variation.stock ? variation.stock : 99;
      if (found) found.qty = Math.min(maxStock, found.qty + qty);
      else items.push({ key, id: product.id, slug: product.slug, name: product.name, variation: label, selection, price, qty: Math.min(maxStock, qty), max: maxStock, img: product.images[0] ? product.images[0].thumb : '' });
      Cart.save(items);
      return true;
    },
    setQty(key, qty) {
      let items = Cart.items();
      const it = items.find((i) => i.key === key);
      if (!it) return;
      it.qty = Math.max(0, Math.min(it.max || 99, qty | 0));
      if (!it.qty) items = items.filter((i) => i.key !== key);
      Cart.save(items);
    },
    remove(key) { Cart.save(Cart.items().filter((i) => i.key !== key)); },
    clear() { Cart.save([]); },
    itemUrl(i) {
      const q = Object.entries(i.selection || {}).map(([k, v]) => `&${encodeURIComponent(k.toLowerCase())}=${encodeURIComponent(v)}`).join('');
      return `produto.html?p=${encodeURIComponent(i.slug)}${q}`;
    },
    itemName(i) { return i.name + (i.variation ? ' - ' + i.variation : ''); }
  };

  /* ---------- Cartão de produto (loop) ---------- */
  function productCard(p) {
    const img = p.images[0];
    const hover = p.images[1];
    const swatchAttrs = varAttrs(p);
    const swatches = swatchAttrs.map((a) => `<div class="swatches" data-attr="${esc(a.name)}">${a.terms.map((t) => {
      const ok = p.variations.some((v) => variationAvailable(v) && norm(v.attributes[a.name]) === norm(t.slug));
      return `<button type="button" class="swatch${ok ? '' : ' is-disabled'}" data-term="${esc(t.slug)}" ${ok ? '' : 'aria-disabled="true"'} title="${esc(t.name)}">${esc(t.name)}</button>`;
    }).join('')}</div>`).join('');
    const showPrice = p.price > 0;
    return `<li class="product-card reveal" data-slug="${esc(p.slug)}">
      <a class="product-card__media" href="${productUrl(p)}" aria-label="${esc(p.name)}">
        ${img ? `<img src="${img.thumb}" alt="${esc(img.alt || p.name)}" loading="lazy" width="300" height="420">` : ''}
        ${hover ? `<img class="img-hover" src="${hover.thumb}" alt="" loading="lazy" width="300" height="420">` : ''}
      </a>
      <button type="button" class="product-card__quick" data-quick aria-label="Adicionar ${esc(p.name)} ao carrinho" title="Adicionar ao carrinho">${ICONS.bag}</button>
      <h2 class="product-card__title"><a href="${productUrl(p)}">${esc(p.name)}</a></h2>
      ${showPrice ? `<span class="price">${moneyHTML(p.price)}</span>` : ''}
      ${swatches}
    </li>`;
  }

  /* Interação dos cartões: seleção de tamanho + botão rápido */
  function bindProductCards(root) {
    $$('.product-card', root).forEach((card) => {
      if (card.dataset.bound) return;
      card.dataset.bound = '1';
      const p = productBySlug(card.dataset.slug);
      const sel = {};
      const refresh = () => {
        $$('.swatches', card).forEach((group) => {
          const attr = group.dataset.attr;
          $$('.swatch', group).forEach((b) => {
            const ok = termAvailable(p, attr, b.dataset.term, sel);
            b.classList.toggle('is-disabled', !ok);
            b.classList.toggle('is-selected', norm(sel[attr]) === norm(b.dataset.term));
          });
        });
      };
      $$('.swatch', card).forEach((b) => b.addEventListener('click', () => {
        if (b.classList.contains('is-disabled')) return;
        const attr = b.closest('.swatches').dataset.attr;
        sel[attr] = norm(sel[attr]) === norm(b.dataset.term) ? '' : b.dataset.term;
        refresh();
        /* troca a imagem se a variação tiver foto própria */
      }));
      $('[data-quick]', card).addEventListener('click', () => {
        const attrs = varAttrs(p);
        const complete = attrs.every((a) => sel[a.name]);
        if (attrs.length && !complete) {
          const q = Object.entries(sel).filter(([, v]) => v).map(([k, v]) => `&${encodeURIComponent(k.toLowerCase())}=${encodeURIComponent(v)}`).join('');
          location.href = productUrl(p) + q;
          return;
        }
        if (!isPurchasable(p)) { location.href = productUrl(p); return; }
        if (Cart.add(p, 1, { ...sel })) { Layout.bumpCart('Adicionado ao carrinho'); Layout.openDrawer(); }
      });
      refresh();
    });
    Layout.observeReveal(root);
  }

  /* =========================================================
     LAYOUT — cabeçalho, rodapé, gaveta e botões flutuantes
     ========================================================= */
  const page = document.body.dataset.page || '';
  const currentCat = params().get('categoria');

  function headerHTML() {
    const nav = DATA.categories.filter((c) => c.slug !== 'saida-praia').map((c) =>
      `<li><a href="loja.html?categoria=${c.slug}"${currentCat === c.slug ? ' class="is-current"' : ''}>${esc(c.name)}</a></li>`).join('');
    const search = (id) => `<div class="search" role="search">
        <form action="loja.html" method="get" autocomplete="off">
          <label class="screen-reader-text" for="${id}">Pesquisar produtos</label>
          <input id="${id}" type="search" name="s" placeholder="Pesquisar produtos..." value="${esc(params().get('s') || '')}">
          <button type="submit" aria-label="Pesquisar">${ICONS.search}</button>
        </form>
        <div class="search-suggestions" role="listbox"></div>
      </div>`;
    const actions = `<div class="header-actions">
        <a class="cart-icon" href="carrinho.html" data-open-drawer title="Ver seu carrinho de compras"><span data-cart-count>0</span></a>
        <a class="account-icon" href="minha-conta.html" aria-label="Minha conta">${ICONS.user}</a>
      </div>`;
    return `<div class="topbar"><p>Nova coleção disponível</p></div>
    <header class="site-header" id="masthead">
      <div class="header-desktop">
        <div class="header-main">
          <a class="header-logo" href="index.html"><img src="assets/img/2026-07-brasileirice-praia-logo.webp" alt="Brasileirice" width="135" height="53"></a>
          ${search('search-desktop')}
          ${actions}
        </div>
        <div class="header-divider"></div>
        <nav class="main-nav" aria-label="Categorias"><ul>${nav}</ul></nav>
      </div>
      <div class="header-mobile">
        <div class="header-mobile__row">
          <div><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Menu">${ICONS.menu}</button></div>
          <a class="header-logo" href="index.html"><img src="assets/img/2026-07-brasileirice-praia-logo.webp" alt="Brasileirice" width="156" height="62"></a>
          ${actions}
        </div>
        <nav class="mobile-menu" id="mobile-menu" aria-label="Categorias"><ul>${nav}</ul></nav>
        ${search('search-mobile')}
      </div>
    </header>`;
  }

  function footerHTML() {
    return `<footer class="site-footer" id="colophon">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="index.html"><img src="assets/img/2026-07-brasileirice-praia-logo.webp" alt="Brasileirice" width="97" height="38"></a>
          <div class="footer-social">
            <a href="${STORE.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.instagram}</a>
            <a href="${STORE.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ICONS.facebook}</a>
          </div>
        </div>
        <div class="footer-col">
          <h3>Institucional</h3>
          <nav class="footer-menu"><a href="index.html">Home</a><a href="loja.html">Loja</a><a href="sobre.html">Sobre nós</a><a href="contato.html">Contato</a></nav>
        </div>
        <div class="footer-col">
          <h3>Políticas</h3>
          <nav class="footer-menu"><a href="entrega-e-frete.html">Entrega</a><a href="pagamento.html">Pagamento</a><a href="seguranca.html">Segurança</a><a href="trocas-e-devolucoes.html">Trocas e Devoluções</a><a href="direito-de-arrependimento.html">Direito de Arrependimento</a></nav>
        </div>
        <div class="footer-col">
          <h3>Atendimento</h3>
          <ul class="footer-contact">
            <li><a href="${STORE.mapsUrl}" target="_blank" rel="noopener">${ICONS.mapMarker}<span>${STORE.address}</span></a></li>
            <li><a href="https://api.whatsapp.com/send?phone=${STORE.whatsapp}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>${STORE.whatsappLabel}</span></a></li>
            <li>${ICONS.envelope}<span>${STORE.email}</span></li>
          </ul>
        </div>
      </div>
    </footer>
    <div class="footer-bar"><p>Copyright © ${new Date().getFullYear()} | Brasileirice ${STORE.cnpj} | Todos os direitos reservados</p></div>`;
  }

  function floatingHTML() {
    const pageLabel = document.title.replace(/ - Brasileirice$/, '');
    const msg = `Olá, *Brasileirice*! Preciso de mais informações sobre ${pageLabel} ${location.href}`;
    return `<div class="drawer-overlay" data-close-drawer></div>
    <aside class="drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">
      <div class="drawer__head">
        <button class="drawer__close" type="button" data-close-drawer aria-label="Fechar carrinho">${ICONS.close}</button>
        <span class="drawer__title" id="drawer-title">Revise seu carrinho</span>
        <span class="drawer__count" data-cart-count>0</span>
      </div>
      <div class="drawer__body" data-drawer-body></div>
      <div class="drawer__foot" data-drawer-foot></div>
    </aside>
    <button class="fab-cart" type="button" data-open-drawer aria-label="Abrir carrinho">
      <span class="fab-cart__count" data-cart-count>0</span>${ICONS.cart}
      <span class="fab-cart__toast" aria-live="polite"></span>
    </button>
    <div class="joinchat" id="joinchat">
      <div class="joinchat__box" role="dialog" aria-label="Conversar no WhatsApp">
        <div class="joinchat__head"><span>Brasileirice</span><button type="button" data-join-close aria-label="Fechar">${ICONS.close}</button></div>
        <div class="joinchat__body"><div class="joinchat__msg">Olá! 👋<br>Como podemos te ajudar?</div></div>
        <div class="joinchat__send"><a href="https://api.whatsapp.com/send?phone=${STORE.whatsapp}&text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Abrir conversa</a></div>
      </div>
      <span class="joinchat__tooltip">Precisa de ajuda?</span>
      <button class="joinchat__button" type="button" aria-label="Fale conosco no WhatsApp">${ICONS.whatsapp}</button>
    </div>
    <button class="scroll-top" type="button" aria-label="Voltar ao topo">${ICONS.arrowUp}</button>`;
  }

  const Layout = {
    mount() {
      const h = $('#site-header'); if (h) h.outerHTML = headerHTML();
      const f = $('#site-footer'); if (f) f.outerHTML = footerHTML();
      document.body.insertAdjacentHTML('beforeend', floatingHTML());
      this.bind();
      this.renderCart();
      this.observeReveal(document);
    },
    bind() {
      /* Menu mobile */
      const toggle = $('.menu-toggle'), menu = $('#mobile-menu');
      if (toggle) toggle.addEventListener('click', () => {
        const open = !menu.classList.contains('is-open');
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open);
        toggle.innerHTML = open ? ICONS.close : ICONS.menu;
      });
      /* Gaveta */
      document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-open-drawer]');
        if (opener) { e.preventDefault(); this.openDrawer(); return; }
        if (e.target.closest('[data-close-drawer]')) { e.preventDefault(); this.closeDrawer(); }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { this.closeDrawer(); $('#joinchat').classList.remove('is-chatting'); }
      });
      document.addEventListener('br:cart', () => this.renderCart());
      document.addEventListener('br:shipping', () => this.renderCart());
      window.addEventListener('storage', (e) => { if (e.key === 'br_cart' || e.key === 'br_shipping') this.renderCart(); });

      /* Joinchat (aparece após 3s, como no original) */
      const jc = $('#joinchat');
      setTimeout(() => jc.classList.add('is-visible'), 3000);
      $('.joinchat__button', jc).addEventListener('click', () => jc.classList.toggle('is-chatting'));
      $('[data-join-close]', jc).addEventListener('click', () => jc.classList.remove('is-chatting'));

      /* Voltar ao topo */
      const st = $('.scroll-top');
      const onScroll = () => st.classList.toggle('is-visible', scrollY > 300);
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
      st.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

      /* Busca com sugestões */
      $$('.search').forEach((box) => Search.bind(box));
    },
    openDrawer() {
      document.body.classList.add('drawer-open');
      $('#cart-drawer').setAttribute('aria-hidden', 'false');
      setTimeout(() => $('.drawer__close').focus(), 50);
    },
    closeDrawer() {
      if (!document.body.classList.contains('drawer-open')) return;
      document.body.classList.remove('drawer-open');
      $('#cart-drawer').setAttribute('aria-hidden', 'true');
    },
    bumpCart(text) {
      const fab = $('.fab-cart');
      fab.classList.remove('is-bump'); void fab.offsetWidth; fab.classList.add('is-bump');
      if (text) {
        const t = $('.fab-cart__toast', fab); t.textContent = text; t.classList.add('is-visible');
        clearTimeout(this._t); this._t = setTimeout(() => t.classList.remove('is-visible'), 1800);
      }
    },
    renderCart() {
      const items = Cart.items();
      $$('[data-cart-count]').forEach((el) => { el.textContent = Cart.count(); });
      const body = $('[data-drawer-body]'), foot = $('[data-drawer-foot]');
      if (!body) return;
      if (!items.length) {
        body.innerHTML = `<div class="drawer__empty">${ICONS.bag}<p>Seu carrinho está vazio.</p><a class="btn" href="loja.html">Voltar para a loja</a></div>`;
        foot.innerHTML = '';
        return;
      }
      body.innerHTML = items.map((i) => `<div class="drawer-item" data-key="${esc(i.key)}">
          <a href="${Cart.itemUrl(i)}"><img src="${i.img}" alt=""></a>
          <div>
            <a class="drawer-item__name" href="${Cart.itemUrl(i)}">${esc(Cart.itemName(i))}</a>
            <span class="drawer-item__price">${money(i.price * i.qty)}</span>
            <button class="drawer-item__remove" type="button" data-remove>Remover</button>
          </div>
          <div class="drawer-qty" aria-label="Quantidade">
            <button type="button" data-inc aria-label="Aumentar">${ICONS.up}</button>
            <input type="number" min="0" max="${i.max || 99}" value="${i.qty}" aria-label="Quantidade de ${esc(i.name)}">
            <button type="button" data-dec aria-label="Diminuir">${ICONS.down}</button>
          </div>
        </div>`).join('');
      const sh = Shipping.selected();
      foot.innerHTML = `<button class="coupon-toggle" type="button" aria-expanded="false">Tem um código de desconto? ${ICONS.plus}</button>
        <form class="coupon-form"><input type="text" placeholder="Código do cupom" aria-label="Código do cupom"><button type="submit">Aplicar</button></form>
        <p class="coupon-msg" role="alert"></p>
        <div class="totals">
          <div class="totals__row"><span>Subtotal</span><span>${money(Cart.subtotal())}</span></div>
          <div class="totals__row"><span>Envio</span><span>${sh ? money(sh.cost) : '<small>Calculado no carrinho</small>'}</span></div>
          <div class="totals__row totals__row--total"><span>Total</span><strong>${money(Cart.total())}</strong></div>
        </div>
        <div class="drawer__checkout"><a href="checkout.html">Fazer o check-out <span aria-hidden="true">→</span></a><a class="drawer__cartlink" href="carrinho.html">Ver carrinho completo</a></div>`;

      $$('.drawer-item', body).forEach((row) => {
        const key = row.dataset.key; const input = $('input', row);
        $('[data-inc]', row).addEventListener('click', () => Cart.setQty(key, +input.value + 1));
        $('[data-dec]', row).addEventListener('click', () => Cart.setQty(key, +input.value - 1));
        $('[data-remove]', row).addEventListener('click', () => { row.style.opacity = '.3'; setTimeout(() => Cart.remove(key), 150); });
        input.addEventListener('change', () => Cart.setQty(key, +input.value));
      });
      const ct = $('.coupon-toggle', foot), cf = $('.coupon-form', foot), cm = $('.coupon-msg', foot);
      ct.addEventListener('click', () => { const o = !cf.classList.contains('is-open'); cf.classList.toggle('is-open', o); ct.setAttribute('aria-expanded', o); if (o) $('input', cf).focus(); });
      cf.addEventListener('submit', (e) => { e.preventDefault(); const code = $('input', cf).value.trim(); cm.textContent = code ? `O cupom "${code}" não existe!` : 'Digite um código de cupom.'; cm.classList.add('is-visible'); });
    },
    observeReveal(root) {
      const els = $$('.reveal:not(.is-in)', root);
      if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
      if (!this._io) this._io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); this._io.unobserve(en.target); }
      }), { rootMargin: '0px 0px -40px 0px' });
      els.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; this._io.observe(e); });
    }
  };

  /* ---------- Busca com sugestões (estilo FiboSearch) ---------- */
  const Search = {
    match(q) {
      const n = norm(q).trim();
      if (n.length < 2) return [];
      return DATA.products.filter((p) => norm(p.name + ' ' + p.categories.map(categoryName).join(' ') + ' ' + p.sku).includes(n));
    },
    highlight(text, q) {
      const n = norm(q).trim(); const t = norm(text); const i = t.indexOf(n);
      if (i < 0) return esc(text);
      return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + n.length)) + '</mark>' + esc(text.slice(i + n.length));
    },
    bind(box) {
      const input = $('input[type="search"]', box), list = $('.search-suggestions', box);
      let active = -1;
      const render = () => {
        const q = input.value; const res = this.match(q).slice(0, 6); active = -1;
        if (norm(q).trim().length < 2) { list.classList.remove('is-open'); return; }
        list.innerHTML = res.length
          ? res.map((p) => `<a href="${productUrl(p)}" role="option"><img src="${p.images[0] ? p.images[0].thumb : ''}" alt=""><span>${this.highlight(p.name, q)}</span>${p.price > 0 ? `<span class="s-price">${money(p.price)}</span>` : '<span></span>'}</a>`).join('') +
            `<a class="s-all" href="loja.html?s=${encodeURIComponent(q)}">Ver todos os resultados</a>`
          : '<div class="s-empty">Nenhum resultado encontrado</div>';
        list.classList.add('is-open');
      };
      input.addEventListener('input', render);
      input.addEventListener('focus', render);
      input.addEventListener('keydown', (e) => {
        const links = $$('a', list); if (!links.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
          links.forEach((l, i) => l.classList.toggle('is-active', i === active));
        } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); location.href = links[active].href; }
        else if (e.key === 'Escape') list.classList.remove('is-open');
      });
      document.addEventListener('click', (e) => { if (!box.contains(e.target)) list.classList.remove('is-open'); });
    }
  };

  /* Exporta para as páginas */
  window.BR = { DATA, STORE, ICONS, $, $$, esc, money, moneyHTML, params, norm, titleCase, productBySlug, productUrl, categoryName, varAttrs, variationAvailable, findVariation, termAvailable, isPurchasable, store, Shipping, Cart, Layout, productCard, bindProductCards };

  document.addEventListener('DOMContentLoaded', () => Layout.mount());
})();
