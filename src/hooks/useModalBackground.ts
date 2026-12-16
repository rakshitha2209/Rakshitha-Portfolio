import { useEffect } from 'react';

const pageRegions = () =>
  [
    document.querySelector<HTMLElement>('body > #root > a'), // skip link
    document.querySelector<HTMLElement>('body > #root > header'),
    document.getElementById('main'),
    document.querySelector<HTMLElement>('body > #root > footer'),
    document.getElementById('chat-launcher'),
  ].filter((el): el is HTMLElement => !!el);

// Remember the last thing focused on the page itself (not inside a modal),
// so we can hand focus back when a modal closes.
let lastPageFocus: HTMLElement | null = null;
if (typeof document !== 'undefined') {
  document.addEventListener('focusin', (e) => {
    const t = e.target as HTMLElement;
    if (pageRegions().some((r) => r.contains(t))) lastPageFocus = t;
  });
}

/**
 * While a modal is open: make the page behind it inert (unfocusable and hidden
 * from assistive tech) and lock scrolling. When it closes, put focus back on
 * the last page element if nothing else has claimed it.
 */
export function useModalBackground(open: boolean) {
  useEffect(() => {
    if (!open) return;
    const returnTo = lastPageFocus;
    const regions = pageRegions();
    regions.forEach((el) => el.setAttribute('inert', ''));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      regions.forEach((el) => el.removeAttribute('inert'));
      document.body.style.overflow = prevOverflow;
      requestAnimationFrame(() => {
        const a = document.activeElement;
        if ((!a || a === document.body) && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
      });
    };
  }, [open]);
}
