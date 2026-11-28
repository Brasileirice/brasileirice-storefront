let revealObserver: IntersectionObserver | undefined;
let revealCount = 0;

/** Anima o elemento quando ele entra na tela. */
export const observeReveal = (element: Element) => {
  if (element.classList.contains('is-in')) return;
  if (!('IntersectionObserver' in window)) {
    element.classList.add('is-in');
    return;
  }
  revealObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        revealObserver?.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -40px 0px' },
  );
  /* Pequeno escalonamento entre itens vizinhos. */
  (element as HTMLElement).style.transitionDelay = `${(revealCount++ % 4) * 70}ms`;
  revealObserver.observe(element);
};

/** Lê a query string atual; vazia durante o build. */
export const currentQuery = () =>
  new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
