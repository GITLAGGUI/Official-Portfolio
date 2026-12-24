// Run with Node and FFmpeg. Coordinates in each existing 180px avatar's space.
import { spawnSync } from 'node:child_process';

const poses = {
  studio: [95, 58, 44, .105, '53ffc0'],
  dracula: [93, 73, 40, .14, 'ff79c6'],
  github: [93, 72, 40, .14, '80ff9b'],
  monokai: [90, 67, 40, .1, 'ffe570'],
  vscode: [93, 72, 40, .12, '54cfff'],
  rose: [90, 67, 40, .1, 'ffbcca'],
  nord: [101, 75, 40, .14, '98eeff'],
  light: [91, 67, 40, .09, '25cbd8'],
};
const dir = 'public/assets/profile/themes';
const shades = [
  '#########################',
  ' ####################### ',
  '  ##########  ########## ',
  '   #########  #########  ',
  '    #######    #######   ',
  '     #####      #####    ',
];
for (const [id, [x, y, width, tilt, hex]] of Object.entries(poses)) {
  const frames = [];
  const glow = Buffer.from(hex + 'ff', 'hex');
  const black = Buffer.from('060d13ff', 'hex');
  const size = 100;
  for (let t = 0; t < 32; t++) {
    const frame = Buffer.alloc(size * size * 4);
    const drop = [-80, -56, -34, -17, -6, 2, 0][t] ?? Math.max(0, t - 26) ** 2 * -4;
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const u = Math.floor((i - 50) * 25 / (width * 320 / 180) + 12.5);
        const v = Math.floor((j - 50 - drop - (i - 50) * tilt) * 25 / (width * 320 / 180) + 3);
        if (shades[v]?.[u] !== '#') continue;
        const glint = u + v - (t - 7) * 2;
        const color = v > 0 && v < 5 && (glint === 0 || glint === 2) ? glow : black;
        color.copy(frame, (j * size + i) * 4);
      }
    }
    frames.push(frame);
  }
  const filter = '[0:v][1:v]overlay=' + Math.round(x * 320 / 180 - 50) + ':' + Math.round(y * 320 / 180 - 50) +
    ':shortest=1:format=rgb,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle';
  const result = spawnSync('ffmpeg', [
    '-v', 'error', '-y', '-filter_complex_threads', '1', '-loop', '1', '-framerate', '16', '-i', dir + '/' + id + '-preview.webp',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '100x100', '-r', '16', '-i', 'pipe:0',
    '-filter_complex', filter, '-loop', '0', dir + '/' + id + '.gif',
  ], { input: Buffer.concat(frames) });
  if (result.status !== 0) throw result.error ?? new Error(result.stderr.toString());
}
