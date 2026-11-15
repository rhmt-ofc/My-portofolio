import { useEffect } from 'react';
import { coverProgress, heroPinTop } from '../interaction/chapters.mjs';

function flowTop(element: HTMLElement | null) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

type Box = { el: HTMLElement | null; top: number; height: number };

/** Native scroll controls chapter transforms on direct leaf targets with zero per-frame layout reads. */
export function useExperience(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = enabled ? 'on' : 'off';
    const hero = document.querySelector<HTMLElement>('.hero');
    const heroRoom = hero?.querySelector<HTMLElement>('.hero-room') ?? null;
    const heroGrid = hero?.querySelector<HTMLElement>('.hero-grid') ?? null;
    const heroObject = hero?.querySelector<HTMLElement>('.hero-object') ?? null;
    const archive = document.querySelector<HTMLElement>('.archive');
    const header = document.querySelector<HTMLElement>('.site-header');

    const worksShelf: Box = { el: document.querySelector<HTMLElement>('#archive .works-shelf'), top: 0, height: 1 };
    const journey: Box = { el: document.querySelector<HTMLElement>('.journey'), top: 0, height: 1 };
    const techStack: Box = { el: document.querySelector<HTMLElement>('.technology-stack'), top: 0, height: 1 };
    const animeGallery: Box = { el: document.querySelector<HTMLElement>('.anime-gallery'), top: 0, height: 1 };

    let frame = 0;
    let settleTimer = 0;
    let lastY = scrollY;
    let lastAt = performance.now();
    let headerHeight = header?.offsetHeight || 72;
    let heroHeight = hero?.offsetHeight || 0;
    let heroTop0 = flowTop(hero);
    let archiveTop0 = flowTop(archive);
    let initialArchiveTop = headerHeight + heroHeight;
    let viewportHeight = innerHeight;
    let viewportWidth = innerWidth;
    let scrollMax = Math.max(0, root.scrollHeight - viewportHeight);

    const cache = new WeakMap<HTMLElement, Record<string, string>>();
    const setCached = (el: HTMLElement | null, key: string, val: string, isProp = true) => {
      if (!el) return;
      let map = cache.get(el);
      if (!map) {
        map = {};
        cache.set(el, map);
      }
      if (map[key] === val) return;
      map[key] = val;
      if (isProp) el.style.setProperty(key, val);
      else (el.style as unknown as Record<string, string>)[key] = val;
    };

    const measureBox = (box: Box) => {
      if (!box.el) return;
      box.top = flowTop(box.el);
      box.height = box.el.offsetHeight || 1;
    };

    const isNearView = (box: Box, y: number) =>
      Boolean(box.el && y + viewportHeight + 80 >= box.top && y - 80 <= box.top + box.height);

    const measure = () => {
      headerHeight = header?.offsetHeight || 72;
      viewportHeight = innerHeight;
      viewportWidth = innerWidth;
      scrollMax = Math.max(0, root.scrollHeight - viewportHeight);
      if (hero) {
        heroTop0 = flowTop((hero.parentElement as HTMLElement | null) || hero);
        heroHeight = hero.offsetHeight;
        initialArchiveTop = headerHeight + heroHeight;
        setCached(hero, '--hero-pin-top', `${heroPinTop(heroHeight, viewportHeight, headerHeight)}px`);
      }
      if (archive) archiveTop0 = flowTop(archive);
      measureBox(worksShelf);
      measureBox(journey);
      measureBox(techStack);
      measureBox(animeGallery);
    };

    const settle = () => {
      setCached(worksShelf.el, '--scroll-impulse', '0px');
      setCached(journey.el, '--scroll-velocity', '0deg');
      setCached(journey.el, '--scroll-impulse', '0px');
      setCached(techStack.el, '--scroll-velocity', '0deg');
      setCached(animeGallery.el, '--scroll-impulse', '0px');
    };

    const update = () => {
      frame = 0;
      const y = scrollY;
      const now = performance.now();
      const desktop = viewportWidth > 768;

      const progressStr = (scrollMax > 0 ? Math.min(1, Math.max(0, y / scrollMax)) : 0).toFixed(4);
      setCached(header, '--read-progress', progressStr);

      const arTop = archive ? archiveTop0 - y : viewportHeight;
      const cover = desktop && archive ? coverProgress(arTop, viewportHeight, headerHeight, initialArchiveTop) : 0;
      const offHero = desktop ? cover >= 1 : y > heroTop0 + heroHeight + 40;
      const covered = enabled && offHero ? 'true' : 'false';
      if (root.dataset.heroCovered !== covered) root.dataset.heroCovered = covered;

      if (!enabled) {
        setCached(hero, '--chapter-shade', '0');
        setCached(archive, '--cover-edge', '0');
        setCached(heroGrid, 'transform', '', false);
        setCached(heroRoom, 'transform', '', false);
        setCached(heroObject, 'transform', '', false);
        return;
      }

      if (desktop) {
        setCached(
          heroGrid,
          'transform',
          cover > 0
            ? `translate3d(0,${(cover * 16).toFixed(1)}px,0) scale(${(1 - cover * 0.038).toFixed(4)})`
            : '',
          false,
        );
        setCached(hero, '--chapter-shade', (cover * 0.56).toFixed(4));
        setCached(archive, '--cover-edge', Math.sin(cover * Math.PI).toFixed(4));

        const velocity = Math.max(-1, Math.min(1, (y - lastY) / Math.max(1, now - lastAt) / 4));
        lastY = y;
        lastAt = now;
        const absV = Math.abs(velocity);
        const velDeg = `${(velocity * 2.2).toFixed(2)}deg`;
        const impPx = `${(velocity * -10).toFixed(2)}px`;
        if (isNearView(worksShelf, y)) setCached(worksShelf.el, '--scroll-impulse', impPx);
        if (isNearView(techStack, y)) setCached(techStack.el, '--scroll-velocity', velDeg);
        if (isNearView(animeGallery, y)) setCached(animeGallery.el, '--scroll-impulse', impPx);
        clearTimeout(settleTimer);
        if (absV > 0.01) settleTimer = window.setTimeout(settle, 110);

        if (hero && !offHero && heroHeight > 0) {
          const heroProgress = Math.min(1, Math.max(0, (y - heroTop0) / heroHeight));
          setCached(heroRoom, 'transform', `translate3d(0,${(heroProgress * 36).toFixed(1)}px,0)`, false);
          setCached(
            heroObject,
            'transform',
            `rotateY(${((heroProgress + cover) * -4).toFixed(2)}deg)`,
            false,
          );
        }

        if (journey.el && isNearView(journey, y)) {
          const jrTop = journey.top - y;
          const jProgress = Math.min(1, Math.max(0, (viewportHeight * 0.65 - jrTop) / journey.height));
          setCached(journey.el, '--journey-progress', jProgress.toFixed(4));
          setCached(journey.el, '--journey-turn', `${((jProgress - 0.5) * 14).toFixed(2)}deg`);
          setCached(journey.el, '--journey-float', `${((jProgress - 0.5) * -28).toFixed(1)}px`);
          setCached(journey.el, '--scroll-velocity', `${(velocity * 2.4).toFixed(2)}deg`);
          setCached(journey.el, '--scroll-impulse', impPx);
        }
      } else {
        lastY = y;
        lastAt = now;
        setCached(hero, '--chapter-shade', '0');
        setCached(heroGrid, 'transform', '', false);
        setCached(heroObject, 'transform', '', false);
        if (hero && !offHero && heroHeight > 0) {
          const heroProgress = Math.min(1, Math.max(0, (y - heroTop0) / heroHeight));
          setCached(heroRoom, 'transform', `translate3d(0,${(heroProgress * 22).toFixed(1)}px,0)`, false);
        }
        setCached(archive, '--cover-edge', arTop < viewportHeight && arTop > headerHeight - 80 ? '0.65' : '0');
      }
    };

    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      measure();
      request();
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', resize);

    const geometry = new ResizeObserver(resize);
    geometry.observe(document.body);
    if (hero) geometry.observe(hero);
    if (header) geometry.observe(header);
    document.fonts?.ready?.then(resize);
    measure();
    update();

    const visibility = () => {
      root.dataset.pageHidden = document.hidden ? 'true' : 'false';
    };
    document.addEventListener('visibilitychange', visibility);
    visibility();

    const activity = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.classList.toggle('motion-outside', !entry.isIntersecting)),
      { rootMargin: '80px' },
    );
    document
      .querySelectorAll('.opening-sequence > section, main > section, main > .blueprint-divider, main > footer')
      .forEach((el) => activity.observe(el));

    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-depth]'));
    const tilt = (event: PointerEvent) => {
      if (!enabled || event.pointerType !== 'mouse') return;
      const el = event.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--card-x', `${-((event.clientY - r.top - r.height / 2) / r.height) * 6}deg`);
      el.style.setProperty('--card-y', `${((event.clientX - r.left - r.width / 2) / r.width) * 8}deg`);
    };
    const reset = (event: PointerEvent) => {
      const el = event.currentTarget as HTMLElement;
      el.style.setProperty('--card-x', '0deg');
      el.style.setProperty('--card-y', '0deg');
    };
    if (enabled) {
      cards.forEach((card) => {
        card.addEventListener('pointermove', tilt);
        card.addEventListener('pointerleave', reset);
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      geometry.disconnect();
      activity.disconnect();
      delete root.dataset.heroCovered;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', resize);
      cards.forEach((card) => {
        card.removeEventListener('pointermove', tilt);
        card.removeEventListener('pointerleave', reset);
        card.style.removeProperty('--card-x');
        card.style.removeProperty('--card-y');
      });
    };
  }, [enabled]);
}
