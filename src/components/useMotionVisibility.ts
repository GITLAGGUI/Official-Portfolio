import { RefObject, useEffect, useState } from 'react';
import { useMotionSettings } from './motion-context';

export default function useMotionVisibility(ref: RefObject<Element>) {
  return useMotionState(ref).active;
}

// A manual video can still play in reduced-motion mode, but must stop offscreen.
export function useMotionState(ref: RefObject<Element>) {
  const { paused } = useMotionSettings();
  const [state, setState] = useState<'hidden' | 'still' | 'active'>('hidden');
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)'); let visible = false;
    const update = () => {
      const shown = visible && !document.hidden && document.documentElement.dataset.startup !== 'loading';
      setState(!shown ? 'hidden' : media.matches ? 'still' : 'active');
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .05; update(); }, { threshold: .05 });
    if (ref.current) observer.observe(ref.current);
    media.addEventListener('change', update); document.addEventListener('visibilitychange', update); window.addEventListener('joel-studio-visibility', update);
    return () => { observer.disconnect(); media.removeEventListener('change', update); document.removeEventListener('visibilitychange', update); window.removeEventListener('joel-studio-visibility', update); };
  }, [ref]);
  const active = state === 'active' && !paused;
  const autoplay = active && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return { active, visible: state !== 'hidden', autoplay };
}
