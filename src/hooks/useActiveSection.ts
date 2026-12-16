import { useEffect, useState } from 'react';
import { sections, type SectionId } from '../data/site';

/** Which section is crossing the middle band of the viewport right now. */
export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('about');

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return active;
}
