import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Cabinet front faces +Z. All dimensions, including the glass, use this space.
export const glass = { width: 2.84, height: 2.03, y: 2.34, z: 1.055 };

export function makeWorkstation(accent: string) {
  const root = new T.Group();
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  const shell = new T.MeshStandardMaterial({ vertexColors: true, roughness: .56, metalness: .16 });
  const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .62 });
  const light = new T.MeshBasicMaterial({ vertexColors: true });
  const bone = '#cdc7b4', inset = '#767975', dark = '#191f25', black = '#070b10', orange = '#ff581e';

  function part(source: T.BufferGeometry, color: string, x: number, y: number, z: number,
    material: T.Material = shell, rx = 0, ry = 0, rz = 0) {
    const g = source.index ? source.toNonIndexed() : source;
    if (g !== source) source.dispose();
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const rgb = new T.Color(color), colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material)!.push(g);
  }
  function box(w: number, h: number, d: number, x: number, y: number, z: number,
    color: string, radius = 0, mat: T.Material = shell) {
    part(radius ? new RoundedBoxGeometry(w,h,d, radius > .09 ? 3 : 1, radius) :
      new T.BoxGeometry(w,h,d), color,x,y,z,mat);
  }
  function wire(points: number[][], radius: number, color: string) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    part(new T.TubeGeometry(path,64,radius,8,false),color,0,0,0);
  }

  // Tapered tube housing, face moulding, stepped bezel and smoked glass.
  box(3.23,2.79,1.91,0,2.22,-.33,inset,.19);
  box(2.95,2.5,1.58,0,2.21,-1.01,'#4c5350',.22);
  // Rear vents, port recess, serial plate and power socket.
  for (let row=0;row<9;row++) {
    for (const side of [-1,1]) box(.97,.042,.024,side*.626,3.04-row*.09,-1.8,black);
  }
  box(2.46,.46,.044,0,1.51,-1.798,dark,.02);
  for (const x of [.17,.8]) {
    box(.52,.23,.055,x,1.51,-1.821,inset,.024,metal);
    box(.375,.163,.055,x,1.51,-1.842,black,.022);
    for (let i=0;i<6;i++) box(.019,.054,.01,x-.13+i*.052,1.51,-1.87,bone);
  }
  box(.34,.31,.072,-.95,1.51,-1.84,black,.035);
  box(.6,.18,.025,-.75,1.985,-1.8,bone);
  for (let i=0;i<19;i++) box(i%3===0?.023:.009,.091,.01,-.99+i*.026,1.99,-1.816,dark);
  box(3.56,3.01,.18,0,2.18,.48,dark,.087);
  box(3.64,3.08,.55,0,2.18,.74,bone,.15);
  box(3.29,2.45,.14,0,2.34,.967,'#85877e',.07);
  box(3.13,2.33,.12,0,2.34,.99,dark,.06);
  box(2.96,2.16,.1,0,2.34,1.008,black,.05);
  for (let i=0; i<22; i++) {
    for (const side of [-1,1]) box(.032,1.27,.041,side*1.614,2.59,.31-i*.065,black);
    box(2.47,.018,.036,0,3.615,.29-i*.064,dark);
  }
  for (let i=0; i<16; i++) box(.025,.18,.014,-.61+i*.067,.913,1.016,dark);
  for (let i=0; i<3; i++) box(.104,.044,.04,.71+i*.16,.91,1.028,i===2?accent:dark,.012,i===2?light:shell);
  part(new T.CylinderGeometry(.147,.147,.083,32),dark,1.385,.918,1.03,metal,Math.PI/2);
  part(new T.CylinderGeometry(.105,.105,.11,32),orange,1.385,.918,1.05,shell,Math.PI/2);
  box(.02,.068,.012,1.385,.964,1.108,bone);
  box(.53,.169,.018,-1.29,.91,1.016,dark);
  for (let i=0;i<3;i++) part(new T.BoxGeometry(.078,.105,.012),[accent,bone,orange][i],-1.43+i*.14,.91,1.03,light,0,0,-.3);

  // Disk drive, isolation feet and dark plinth.
  box(2.8,.18,1.82,0,.64,-.04,black,.056);
  box(3.87,.55,2.63,0,.319,-.104,'#afa996',.082);
  box(3.75,.118,2.48,0,.064,-.09,black,.034);
  box(1.61,.23,.032,.832,.34,1.215,dark,.015);
  box(1.295,.054,.03,.76,.36,1.238,black);
  box(.155,.063,.047,1.479,.319,1.26,bone,.012);
  for (let i=0; i<19; i++) box(.028,.25,.019,-1.68+i*.072,.33,1.215,dark);
  box(.104,.042,.021,-.128,.34,1.22,accent,0,light);
  for (const side of [-1,1]) for (let i=0;i<11;i++) box(.024,.258,.058,side*1.934,.325,.86-i*.09,dark);

  // Keyboard with individually bevelled keycaps and staggered rows.
  box(3.31,.14,1.065,-.23,.103,2.08,bone,.065);
  box(3.17,.112,.958,-.23,.14,2.08,black,.035);
  for (let row=0;row<5;row++) {
    let left=-1.76;
    const widths = row === 4 ? [1,1,1.3,6.4,1.3,1,1,1,1] :
      [1+row*.23,...Array(12).fill(1),2-row*.23];
    widths.forEach((units,i) => {
      const w = units*.204, x = left+w/2, z = 1.717+row*.181;
      const fn = !i || i===widths.length-1 || row===4;
      const color = (row===0 && i===0) || (row===2 && i===13) ? orange : fn ? '#747979' : '#ddd5bf';
      box(w-.017,.10,.166,x,.226,z,color,.022);
      if (units < 2) box(.048,.003,.014,x,.277,z-.014,fn?bone:inset);
      left+=w;
    });
  }
  box(.52,.23,.77,1.969,.137,1.926,'#cac3ac',.11);
  box(.014,.012,.29,1.969,.25,1.76,dark);
  box(.065,.062,.12,1.969,.26,1.839,black,.025);
  wire([[1.97,.14,1.62],[2.31,.12,1.21],[2.66,.07,.44],[2.47,.085,-.88],[1.34,.23,-1.64]],.035,black);
  wire([[-1.56,.09,1.7],[-2.18,.088,1.16],[-2.45,.11,.68],[-2.39,.082,-.65],[-1.41,.27,-1.62]],.041,dark);

  // Cabinet and keyboard grounding. These soft contact patches never need a shadow pass.
  const canvas = document.createElement('canvas'); canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d')!;
  const gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#000e'); gradient.addColorStop(.52,'#000a'); gradient.addColorStop(1,'#0000');
  ctx.fillStyle=gradient; ctx.fillRect(0,0,128,128);
  const shade = new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false});
  for (const [x,z,w,d] of [[0,0,6.4,4.9],[-.23,2.08,4.9,1.7],[1.969,1.926,.94,1.4]]) {
    const patch = new T.Mesh(new T.PlaneGeometry(w,d),shade);
    patch.rotation.x=-Math.PI/2; patch.position.set(x,-.01,z); root.add(patch);
  }
  const foot = new T.Mesh(new T.PlaneGeometry(5.05,3.72),shade);
  foot.rotation.x=-Math.PI/2; foot.position.set(0,.598,-.1); root.add(foot);
  for (const [material,parts] of batches) {
    root.add(new T.Mesh(mergeGeometries(parts),material));
    parts.forEach(p=>p.dispose());
  }
  return root;
}
