import { useEffect, useRef, useState } from 'react';

// Longest delay plus duration in index.css (.drawing.is-playing), with a little slack.
const PLAY_MS = 2100;

/**
 * Class name for a drawing that plays once when it scrolls into view. It starts complete, so static
 * HTML, reduced motion, and drawings already on screen never show a half-finished diagram.
 */
export default function useDrawOnce() {
  const ref = useRef(null);
  const [phase, setPhase] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let armed = false;
    let settle;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35 && entry.boundingClientRect.top > 0) {
        // Only hide the roads of drawings the visitor has not reached yet.
        if (!armed && !entry.isIntersecting) { armed = true; setPhase('is-armed'); }
        return;
      }
      // Play it, or complete it if the visitor jumped straight past.
      const play = armed && entry.isIntersecting;
      setPhase(play ? 'is-playing' : '');
      // Back to the finished state, so resizing across a breakpoint cannot replay it.
      if (play) settle = setTimeout(() => setPhase(''), PLAY_MS);
      observer.disconnect();
    }, { threshold: [0, 0.35] });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(settle); };
  }, []);

  return [ref, `drawing ${phase}`];
}
