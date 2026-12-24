import { useEffect, useRef } from 'react';
import { useMotionSettings } from './motion-context';

export default function CursorTrail() {
  const { paused } = useMotionSettings();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (paused) return;
    const root = ref.current!; const nodes = [...root.querySelectorAll<HTMLElement>('span')];
    const positions = nodes.map(() => ({ x: 0, y: 0 }));
    const media = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    let x = 0, y = 0, frame = 0, initialized = false, fade = 0, previous = 0;
    function draw(time: number) {
      frame = 0; const step = 1 - Math.exp(-Math.min((time - previous) / 1000 || .016, .05) * 34); previous = time;
      let travel = 0;
      positions.forEach((position, index) => {
        const target = index === 0 ? { x, y } : positions[index - 1];
        position.x += (target.x - position.x) * step; position.y += (target.y - position.y) * step;
        travel += Math.abs(target.x - position.x) + Math.abs(target.y - position.y);
        nodes[index].style.transform = `translate3d(${position.x}px,${position.y}px,0) translate(-50%,-50%)`;
      });
      if (travel > .25) frame = requestAnimationFrame(draw);
    }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') return;
      const target = event.target as Element;
      if (target.closest('input,textarea,select,dialog,video[controls]')) { hide(); return; }
      root.classList.toggle('on-control', !!target.closest('a,button,summary'));
      x = event.clientX; y = event.clientY; root.style.opacity = '1';
      clearTimeout(fade); fade = window.setTimeout(hide, 850);
      if (!initialized) { positions.forEach((position) => { position.x = x; position.y = y; }); initialized = true; }
      if (!frame) { previous = performance.now(); frame = requestAnimationFrame(draw); }
    };
    function hide() { root.style.opacity = '0'; clearTimeout(fade); cancelAnimationFrame(frame); frame = 0; initialized = false; }
    window.addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', hide); document.addEventListener('visibilitychange', hide); media.addEventListener('change', hide);
    return () => { hide(); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', hide); document.removeEventListener('visibilitychange', hide); media.removeEventListener('change', hide); };
  }, [paused]);
  return <div ref={ref} className="cursor-trail" aria-hidden="true">
    <span className="cursor-frame" />
    {[4, 3, 2, 2].map((size, index) => <span key={index} className="cursor-dot" style={{ width: size, height: size, opacity: .65 - index * .13 }} />)}
  </div>;
}
