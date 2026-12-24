import { FiMove, FiRefreshCw } from 'react-icons/fi';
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
  angle: number; x: number; y: number; invalidate?: () => void; dragging: boolean;
};

class SceneBoundary extends Component<{ children: ReactNode; fallback: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fallback(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function WorkstationView({ theme }: { theme: ThemeId }) {
  const ref = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ stage:null, screen:null, angle:.5, x:0, y:0, dragging:false }).current;
  const drag = useRef({start:0, angle:0, moved:false});
  const active = useMotionVisibility(ref);
  const { paused } = useMotionSettings();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const still = paused || reduced;
  const [portrait, setPortrait] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [index, setIndex] = useState(11);
  const [displayed, setDisplayed] = useState(11);
  const accent = themes.find(item => item.id === theme)!.colors[1];

  useEffect(() => {
    if (still || !active || enabled || view.stage?.dataset.failed) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const probe = document.createElement('canvas');
    const context = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
    if (context) {
      context.getExtension('WEBGL_lose_context')?.loseContext();
      setEnabled(true);
    }
  }, [active, enabled, still, view]);

  useEffect(() => {
    const host = ref.current!;
    const observer = new ResizeObserver(([{contentRect}]) => {
      const scale = Math.min(contentRect.width / 960, contentRect.height / 800);
      host.style.setProperty('--fit', String(scale));
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const steer = (angle:number) => {
    view.angle=enabled ? angle : clamp(angle,-.6,.6);
    view.invalidate?.();
    if (!enabled) setIndex(Math.round(clamp((view.angle+.6)*10,0,12)));
  };
  const fallback = () => {
    if (view.stage) { view.stage.dataset.ready='false'; view.stage.dataset.failed='true'; }
    setEnabled(false);
  };
  const switchChannel = () => {
    if (!still && enabled && Math.cos(view.angle) < .65) steer(.3);
    setPortrait(old => !old);
  };
  return <div className="console-stage">
    <div ref={ref} className="workstation" role="group" aria-label={still ? "Workstation" : "3D workstation. Drag or use the arrow keys to rotate."}
      tabIndex={still ? -1 : 0} onKeyDown={event => {
        if (still) return;
        if (event.key === 'Home') steer(.5);
        if (['ArrowLeft','ArrowRight'].includes(event.key)) {
          event.preventDefault(); steer(view.angle + (event.key==='ArrowLeft' ? .14 : -.14));
        }
      }}
      onPointerDown={event => {
        drag.current.moved=false;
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
          view.invalidate?.();
        }
      }}
      onPointerUp={() => { view.dragging=false; }} onPointerCancel={() => { view.dragging=false; }}
      onPointerLeave={() => { view.x=0; view.y=0; view.invalidate?.(); if (!drag.current.moved) view.dragging=false; }}
      onClickCapture={event => { if (event.detail && drag.current.moved) event.stopPropagation(); }}>
      <div className="rig" ref={node => { view.stage=node; }}
        onLostPointerCapture={() => { view.dragging=false; }}>
        <img className="machine-still" draggable={false} onLoad={() => setDisplayed(index)} src={`/assets/workstation/${index}.webp`} alt="" />
        {enabled && <SceneBoundary fallback={fallback}><Suspense fallback={null}>
          <HeroScene view={view} accent={accent} active={active && !still} />
        </Suspense></SceneBoundary>}
        <div className="glass" ref={node => { view.screen=node; }} style={{transform:'matrix3d('+frames[displayed].join(',')+')'}}>
          {portrait ? <Portrait theme={theme} variant="hero" /> :
            <button className="city" type="button" aria-label="Show Joel on the monitor" onClick={switchChannel}>
              <span className="meteor" />
              <span className="beacon" />
            </button>}
          <div className="phosphor" aria-hidden="true" />
        </div>
      </div>
    </div>
    <div className="console-controls">
      {!still && <span><FiMove /> Drag to rotate</span>}
      <button type="button" onClick={switchChannel}><FiRefreshCw />{portrait ? 'Show skyline' : 'Show portrait'}</button>
    </div>
  </div>;
}
