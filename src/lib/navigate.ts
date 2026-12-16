import type { SectionId } from '../data/site';

/** Scroll to a section and move focus there, so keyboard and screen-reader users land in the right place. */
export function goToSection(id: SectionId) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = document.documentElement.dataset.motion === 'reduce' || (document.documentElement.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
  history.replaceState(null, '', `#${id}`);
}
