// Lightweight carousel without libraries: scroll-snap + arrows + dots. Initializes every [data-carousel].
export function initCarousels() {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-carousel-track]');
    if (!track) return;
    if (root.dataset.ready) return;
    root.dataset.ready = '1';
    const items = Array.from(track.children) as HTMLElement[];
    const dots = Array.from(root.querySelectorAll<HTMLElement>('[data-carousel-dot]'));
    const prev = root.querySelector<HTMLButtonElement>('[data-carousel-arrow="prev"]');
    const next = root.querySelector<HTMLButtonElement>('[data-carousel-arrow="next"]');
    const current = () => {
      const left = track.scrollLeft;
      let best = 0;
      items.forEach((el, i) => { if (Math.abs(el.offsetLeft - track.offsetLeft - left) < Math.abs(items[best].offsetLeft - track.offsetLeft - left)) best = i; });
      return best;
    };
    const update = () => {
      const i = current();
      dots.forEach((d, k) => d.setAttribute('data-active', String(k === i)));
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i >= items.length - 1 || track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    const go = (i: number) => track.scrollTo({ left: items[Math.max(0, Math.min(items.length - 1, i))].offsetLeft - track.offsetLeft, behavior: 'smooth' });
    prev?.addEventListener('click', () => go(current() - 1));
    next?.addEventListener('click', () => go(current() + 1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    update();
  });
}
