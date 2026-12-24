import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { themes, type ThemeId } from '../data/themes';
import frames from '../data/monitor.json';
import Portrait from './Portrait';
import useMotionVisibility from './useMotionVisibility';
import useMediaQuery from './useMediaQuery';
import { useMotionSettings } from './motion-context';

const HeroScene = lazy(() => import('./HeroScene'));
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
export type View = {
  stage: HTMLDivElement | null; screen: HTMLDivElement | null;
  angle: number; x: number; y: number; progress: number; dragging: boolean;
};

class SceneBoundary extends Component<{ children: ReactNode; fallback: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fallback(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function WorkstationView({ theme }: { theme: ThemeId }) {
  const ref = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ stage:null, screen:null, angle:.5, x:0, y:0, progress:0, dragging:false }).current;
  const drag = useRef({start:0, angle:0, moved:false});
  const active = useMotionVisibility(ref);
  const { paused } = useMotionSettings();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const still = paused || reduced;
  const [enabled, setEnabled] = useState(false);
  const [index, setIndex] = useState(11);
  const accent = themes.find(item => item.id === theme)!.colors[1];

  useEffect(() => {
    if (still || !active || enabled || view.stage?.dataset.failed) return;
    const probe = document.createElement('canvas');
    const context = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
    if (context) {
      context.getExtension('WEBGL_lose_context')?.loseContext();
      setEnabled(true);
    }
  }, [active, enabled, still, view]);

  useEffect(() => {
    const host = ref.current!, hero = host.closest<HTMLElement>('.home-hero')!;
    const region = host.closest<HTMLElement>('.editor-scroll')!;
    const intro = hero.parentElement!;
    let height = 1, frame = 0;
    const draw = () => {
      frame = 0;
      const p = still ? 0 : clamp(region.scrollTop / height);
      view.progress = p;
      const shift = clamp((p-.05)/.56);
      const fade = clamp((p-.55)/.23);
      const copy = clamp(p/.42);
      intro.style.setProperty('--turn', String(shift*shift*(3-2*shift)));
      intro.style.setProperty('--copy', String(copy));
      intro.style.setProperty('--exit', String(fade));
      intro.style.setProperty('--boot', String(clamp((p-.23)/.18)));
      intro.parentElement?.style.setProperty('--backing', String(clamp(p/.16)));
      hero.inert = p > .83;
      if (!enabled) {
        setIndex(Math.round(clamp((view.angle*(1-p)+.6)*10,0,12)));
        host.style.setProperty('--push', String(1 + p*p*2.65));
      }
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const observer = new ResizeObserver(() => {
      height = Math.max(1,hero.clientHeight);
      host.style.setProperty('--fit', String(Math.min(host.clientWidth/960,host.clientHeight/800)));
      draw();
    });
    observer.observe(host); observer.observe(hero); draw();
    region.addEventListener('scroll',scroll,{passive:true});
    return () => { observer.disconnect(); cancelAnimationFrame(frame); region.removeEventListener('scroll',scroll); };
  }, [view, enabled, still]);

  const steer = (angle:number) => {
    view.angle=enabled ? angle : clamp(angle,-.6,.6);
    if (!enabled) setIndex(Math.round(clamp((view.angle+.6)*10,0,12)));
  };
  const fallback = () => {
    if (view.stage) { view.stage.dataset.ready='false'; view.stage.dataset.failed='true'; }
    setEnabled(false);
  };
  return <div ref={ref} className="workstation" role="group" aria-label="3D workstation. Drag or use the arrow keys to rotate."
    tabIndex={still ? -1 : 0} onKeyDown={event => {
      if (event.key === 'Home') steer(.5);
      if (!still && ['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault(); steer(view.angle + (event.key==='ArrowLeft' ? .14 : -.14));
      }
    }}
    onPointerDown={event => {
      if (!active || event.button!==0) return;
      drag.current = {start:event.clientX,angle:view.angle,moved:false};
      view.dragging=true;
    }}
    onPointerMove={event => {
      if (!active) return;
      if (view.dragging) {
        const dx=event.clientX-drag.current.start;
        if (Math.abs(dx)>6) { drag.current.moved=true; event.currentTarget.setPointerCapture(event.pointerId); }
        if (drag.current.moved) steer(drag.current.angle - dx*.011);
      } else if (event.pointerType==='mouse') {
        view.x = event.clientX/window.innerWidth*2-1;
        view.y = event.clientY/window.innerHeight*2-1;
      }
    }}
    onPointerUp={() => { view.dragging=false; }} onPointerCancel={() => { view.dragging=false; }}
    onPointerLeave={() => { view.x=0; view.y=0; if (!drag.current.moved) view.dragging=false; }}
    onClickCapture={event => { if (event.detail && drag.current.moved) event.stopPropagation(); }}>
    <div className="rig" ref={node => { view.stage=node; }}
      onLostPointerCapture={() => { view.dragging=false; }}>
      <img className="machine-still" draggable={false} src={`/assets/workstation/${index}.webp`} alt="" />
      {enabled && <SceneBoundary fallback={fallback}><Suspense fallback={null}>
        <HeroScene view={view} accent={accent} active={active && !still} />
      </Suspense></SceneBoundary>}
      <div className="glass" ref={node => { view.screen=node; }} style={{transform:'matrix3d('+frames[index].join(',')+')'}}>
        <Portrait theme={theme} variant="hero" />
        <div className="phosphor" aria-hidden="true"><b>&gt;_</b><span>JL / 404</span></div>
        <div className="crt-files" aria-hidden="true">
          <strong>$ ls ./projects</strong>
          <span>RiceGuardAI</span><span>LeadMaps</span><span>Web &amp; API Bug Bounty</span><span>Video &amp; Motion</span>
        </div>
      </div>
    </div>
  </div>;
}
