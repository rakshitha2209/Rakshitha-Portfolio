import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Section } from './Section';
import styles from './YourTurn.module.css';

// The canvas code only downloads when the section is about to scroll into view.
const PaintCanvas = lazy(() => import('./PaintCanvas'));

function Placeholder() {
  return (
    <div className={styles.placeholder} aria-hidden="true">
      <div className={styles.paper} />
      <div className={styles.toolbar} />
    </div>
  );
}

export function YourTurn() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <Section
      id="canvas"
      index="04"
      eyebrow="Your turn"
      title={
        <>
          Paint me <em>something</em>
        </>
      }
      lede="A blank canvas in my palette. Nothing is uploaded: your painting stays on your device unless you save it."
    >
      <div ref={ref}>
        {near ? (
          <Suspense fallback={<Placeholder />}>
            <PaintCanvas />
          </Suspense>
        ) : (
          <Placeholder />
        )}
      </div>
    </Section>
  );
}
