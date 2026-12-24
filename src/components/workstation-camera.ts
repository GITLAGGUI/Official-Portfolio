import { Matrix4, PerspectiveCamera } from 'three';
import { glass } from './workstation';

// The portrait remains an interactive DOM surface. Map the 640 x 458 CSS plane
// through the same lens as the bevels surrounding it, including perspective W.
const panel = new Matrix4().makeScale(glass.width / 640, -glass.height / 458, 1);
panel.setPosition(-glass.width/2, glass.y + glass.height/2, glass.z + .007);
const viewport = new Matrix4();
const projection = new Matrix4();

export function aim(camera: PerspectiveCamera, yaw: number, pitch: number, zoom: number) {
  const radius = 10.95 - zoom * 8.39;
  const targetY = 1.54 + zoom * .8, targetZ = .24 + zoom * .815;
  const depth = Math.cos(pitch) * radius;
  camera.position.set(Math.sin(yaw)*depth, targetY+Math.sin(pitch)*radius, targetZ+Math.cos(yaw)*depth);
  camera.lookAt(0,targetY,targetZ);
  camera.updateMatrixWorld();
}

export function projectGlass(camera: PerspectiveCamera, width: number, height: number) {
  viewport.makeScale(width/2, -height/2, 0).setPosition(width/2, height/2, 0);
  projection.copy(viewport).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(panel);
  // Preserve a non-singular Z axis so CSS can hit-test the projected button.
  projection.elements[10] = 1;
  projection.elements[11] = 0;
  return projection.elements;
}
