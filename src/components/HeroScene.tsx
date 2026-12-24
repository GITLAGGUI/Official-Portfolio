import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { PerspectiveCamera, type Mesh } from 'three';
import { makeWorkstation } from './workstation';
import { aim, projectGlass } from './workstation-camera';
import type { View } from './WorkstationView';

type Props = { view: View; accent: string; active: boolean };

function Machine({ view, accent, active }: Props) {
  const model = useMemo(() => makeWorkstation(accent), [accent]);
  const rotation = useRef({ yaw: .5, pitch: .345 });
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    if (!active) return;
    view.invalidate = invalidate;
    invalidate();
    return () => { view.invalidate = undefined; };
  }, [active, invalidate, view]);
  useEffect(() => () => {
    model.children.forEach(child => {
      const mesh = child as Mesh;
      mesh.geometry.dispose();
      for (const material of [mesh.material].flat()) {
        if ('map' in material) (material.map as { dispose(): void } | null)?.dispose();
        material.dispose();
      }
    });
  }, [model]);

  useFrame(({camera}, delta) => {
    if (!(camera instanceof PerspectiveCamera) || !view.screen) return;
    const rot = rotation.current;
    const step = Math.min(.05, delta);
    const ease = 1 - Math.exp(-step * (view.dragging ? 22 : 7));
    const yaw = view.angle + view.x * .16;
    const pitch = .345 + view.y * .09;
    const remaining = Math.abs(yaw - rot.yaw) + Math.abs(pitch - rot.pitch);
    if (active && remaining > .0005) {
      rot.yaw += (yaw - rot.yaw) * ease;
      rot.pitch += (pitch - rot.pitch) * ease;
      invalidate();
    } else {
      rot.yaw = yaw;
      rot.pitch = pitch;
    }
    aim(camera, rot.yaw, rot.pitch, 0);
    view.screen.style.visibility = camera.position.z > 1.22 ? 'visible' : 'hidden';
    view.screen.style.transform = 'matrix3d(' + projectGlass(camera,960,800).join(',') + ')';
    if (view.stage && view.stage.dataset.ready !== 'true') view.stage.dataset.ready='true';
  });
  return <primitive object={model} />;
}

function FrameBudget({ active }: { active: boolean }) {
  const sample = useRef({ warmup: 0, frames: 0, seconds: 0 });
  useEffect(() => { sample.current = { warmup: 0, frames: 0, seconds: 0 }; }, [active]);
  useFrame((state, delta) => {
    if (!active || delta > .1) return;
    const current = sample.current;
    current.warmup += delta;
    if (current.warmup < .75) return;
    current.frames++; current.seconds += delta;
    if (current.frames < 30) return;
    // Lower pixel cost after sustained slow rendering, not a single loading hiccup.
    if (current.seconds / current.frames > 1 / 50 && state.viewport.dpr > 1) state.setDpr(Math.max(1, state.viewport.dpr - .25));
    current.frames = 0; current.seconds = 0;
  });
  return null;
}

export default function HeroScene(props: Props) {
  const density = matchMedia('(pointer:coarse)').matches ? .625 : 1.25;
  return <Canvas resize={{offsetSize:true}} frameloop="demand" dpr={[.625,density]}
    camera={{ fov:32, near:.1, far:60 }} gl={{ alpha:true, antialias:true, powerPreference:'low-power' }}>
    <FrameBudget active={props.active} />
    <hemisphereLight args={['#e1f0ff','#aca187',1.4]} />
    <directionalLight color="#ffe2bc" intensity={2.35} position={[-4,6,4]} />
    <directionalLight color={props.accent} intensity={3} position={[2,3,-4]} />
    <directionalLight color="#a4c7ff" intensity={1.05} position={[5,1,2]} />
    <Machine {...props} />
  </Canvas>;
}
