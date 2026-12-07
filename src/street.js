import { glaze, roadSkin, spill } from './materials.js';
import {
  T,
  solid,
  metal,
  lit,
  brick,
  concrete,
  tile,
  slate,
  road,
  soil,
  sign,
  roundel,
  glow,
  range,
  rand,
  pick,
} from './engine.js';
const cream = '#c3b59e',
  black = '#282d2b',
  glass = '#343e42';
const windowLights = ['#977a55', '#dfb875', '#323e42', '#424b4b', '#5e5d50', '#cca06b', '#455056'];
const potColors = ['#795e4e', '#625d56', '#77564b'];
function sash(b, x, y, z, w, h, paint = cream, side = 0) {
  const v = pick(windowLights),
    B = (u, vv, zz, ww, hh, dd, c, m) =>
      side
        ? b.box(x + zz, y + vv, z - u, dd, hh, ww, c, m)
        : b.box(x + u, y + vv, z + zz, ww, hh, dd, c, m);
  B(0, 0, 0.03, w + 0.19, h + 0.18, 0.14, '#655d50');
  B(0, 0, 0.11, w + 0.09, h + 0.08, 0.1, paint);
  B(0, 0, 0.175, w - 0.11, h - 0.11, 0.043, v, lit);
  glaze(
    b,
    x + (side ? 0.199 : 0),
    y,
    z + (side ? 0 : 0.199),
    w - 0.12,
    h - 0.12,
    ['#977a55', '#dfb875', '#cca06b'].includes(v) ? 'warm' : 'night',
    Math.floor(rand() * 4),
    side ? Math.PI / 2 : 0,
  );
  B(-w * 0.39, 0, 0.204, 0.1, h - 0.15, 0.018, '#5a564a');
  B(w * 0.39, 0, 0.205, 0.095, h - 0.15, 0.018, '#615a4b');
  B(0, 0.03, 0.22, w - 0.03, 0.066, 0.055, paint);
  B(0, 0, 0.224, 0.044, h - 0.05, 0.048, paint);
  B(0, -h * 0.5 - 0.07, 0.1, w + 0.34, 0.13, 0.34, paint);
  B(0, h * 0.5 + 0.09, 0.08, w + 0.3, 0.15, 0.29, paint);
}
function cornice(b, x, y, z, w, d, paint) {
  b.box(x, y, z, w + 0.12, 0.13, d + 0.13, paint);
  b.box(x, y + 0.1, z, w + 0.29, 0.09, d + 0.31, paint);
  b.box(x, y + 0.19, z, w + 0.37, 0.095, d + 0.39, paint);
}
function chimney(b, x, y, z, sz) {
  b.box(x, y + 0.54, z, sz, 1.08, 0.56, '#945f49', brick);
  b.box(x, y + 1.06, z, sz + 0.13, 0.16, 0.68, '#9e8b72', concrete);
  for (let i = 0; i < Math.floor(sz / 0.29); i++) {
    let xx = x - sz / 2 + 0.18 + i * 0.3;
    b.rod([xx, y + 1.14, z], [xx, y + 1.59, z], 0.105, pick(potColors), solid, 12, 0.133);
    b.rod([xx, y + 1.55, z], [xx, y + 1.66, z], 0.151, '#9a6850', solid, 12);
    b.rod([xx, y + 1.662, z], [xx, y + 1.669, z], 0.102, '#292827', solid, 12);
  }
}
function shop(b, x, w, h, floors, facade, name, theme, accent, kind) {
  const front = -2.52,
    back = -8.78,
    d = front - back,
    z = (front + back) / 2,
    top = 2.72;
  b.box(x, h / 2 + 0.13, z, w - 0.048, h, d, facade, brick);
  b.box(x, 0.28, front + 0.08, w - 0.04, 0.34, 0.2, '#7b756c', concrete);
  b.box(x, 1.47, front + 0.12, w - 0.13, 2.72, 0.32, theme);
  const cols = kind === 3 ? 4 : Math.round(w / 1.45),
    bay = (w - 0.34) / cols;
  for (let j = 0; j < cols; j++) {
    const xx = x - w * 0.5 + 0.17 + bay * (j + 0.5),
      door = j === Math.floor(cols * 0.5),
      ww = bay - 0.14;
    b.box(xx, 1.22, front + 0.305, ww, 1.82, 0.06, door ? '#3d352e' : '#c89660', lit);
    b.box(xx, 0.55, front + 0.37, ww - 0.2, 0.5, 0.065, door ? theme : '#7a5742');
    if (!door) glaze(b, xx, 1.31, front + 0.425, ww - 0.1, 1.57, 'shop', j % 3);
    if (door) {
      b.box(xx, 1.48, front + 0.36, ww * 0.67, 1.05, 0.041, '#80694c', lit);
      b.box(xx + ww * 0.32, 0.99, front + 0.44, 0.038, 0.23, 0.048, '#cfb87c', metal);
    } else {
      for (let k = 0; k < 2; k++) {
        const yy = 0.78 + k * 0.45;
        b.box(xx, yy, front + 0.386, ww - 0.11, 0.046, 0.085, '#684b35');
        for (let q = 0; q < 5; q++) {
          const px = xx + (q - 2) * ww * 0.15,
            hh = range(0.08, 0.29);
          b.box(
            px,
            yy + hh / 2 + 0.022,
            front + 0.395,
            range(0.057, 0.16),
            hh,
            0.03,
            pick(['#524f43', '#8f4c34', '#c8aa72', '#455447', '#9e643d', '#cdba8b']),
            lit,
          );
        }
      }
      b.box(xx, 1.65, front + 0.4, 0.047, 1.13, 0.048, theme);
    }
    b.box(xx, 1.91, front + 0.42, ww, 0.061, 0.08, theme);
    b.box(xx - bay / 2, 1.28, front + 0.38, 0.126, 2.17, 0.2, theme);
    b.box(xx - bay / 2, 0.38, front + 0.44, 0.24, 0.49, 0.26, theme);
  }
  b.box(x, 2.53, front + 0.35, w + 0.05, 0.58, 0.36, theme);
  b.box(x, 2.85, front + 0.37, w + 0.22, 0.12, 0.47, accent);
  b.box(x, 2.21, front + 0.52, w, 0.064, 0.08, accent);
  sign(
    b,
    x,
    2.54,
    front + 0.544,
    w * 0.9,
    0.39,
    name,
    theme,
    accent,
    'bold',
    0,
    kind === 0 || kind === 3,
  );
  // Canvas awnings with a separate scalloped valance.
  if (kind === 1 || kind === 3) {
    const n = Math.round(w / 0.3);
    for (let j = 0; j < n; j++) {
      let col = j % 2 === 0 ? theme : kind === 1 ? '#bdad90' : '#bca27a',
        xx = x - w / 2 + ((j + 0.5) * w) / n;
      b.box(xx, 2.08, front + 0.91, w / n + 0.009, 0.069, 1.12, col, solid, [0.19, 0, 0]);
      b.box(xx, 1.9, front + 1.447, w / n, 0.17, 0.07, col);
    }
  }
  for (const xx of [x - w * 0.5 + 0.14, x + w * 0.5 - 0.14]) {
    b.box(xx, 1.45, front + 0.45, 0.21, 2.66, 0.3, theme);
    b.box(xx, 2.1, front + 0.57, 0.27, 0.17, 0.31, accent);
  }
  const floorHeight = (h - top - 0.25) / floors,
    colsUp = w > 5.5 ? 3 : 2;
  for (let f = 0; f < floors; f++) {
    const yy = top + (f + 0.5) * floorHeight + 0.04;
    for (let j = 0; j < colsUp; j++) {
      sash(
        b,
        x + ((j + 0.5) / colsUp - 0.5) * w,
        yy,
        front,
        Math.min(1.05, (w / colsUp) * 0.61),
        floorHeight * 0.62,
        kind === 0 ? '#bdaf8c' : kind === 2 ? '#ada798' : '#c1ac8d',
      );
    }
    if (f === 0 || kind === 0)
      b.box(x, yy + floorHeight * 0.46, front + 0.06, w + 0.06, 0.105, 0.19, '#b1a18a');
  }
  cornice(b, x, h + 0.13, z, w, d, kind === 0 ? '#ad9b76' : '#a49a88');
  // Shallow pitched slate roofs with lead flashing at the ridge.
  const slope = kind === 2 ? 0.19 : 0.31,
    span = d / 2,
    yroof = h + 0.26;
  for (const s of [-1, 1])
    b.box(
      x,
      yroof + (span * Math.tan(slope)) / 2,
      z + (s * d) / 4,
      w + 0.17,
      0.16,
      span / Math.cos(slope) + 0.04,
      '#62666a',
      slate,
      [s * slope, 0, 0],
    );
  b.box(x, yroof + span * Math.tan(slope) + 0.065, z, w + 0.2, 0.12, 0.19, '#888579');
  for (const s of [-1, 1]) {
    b.box(x + s * (w / 2 - 0.1), yroof + 0.28, z, 0.21, 0.54, d + 0.15, '#847969', brick);
  }
  chimney(b, x - w * 0.34, yroof + 0.46, back + 1.43, 1.1);
  if (kind % 2 === 0) chimney(b, x + w * 0.3, yroof + 0.5, front - 1.9, 0.92);
  // Downpipes, wall lamps, rear sash windows and service doors.
  const pipeX = x + w * 0.5 - 0.21;
  b.rod([pipeX, 0.35, front + 0.19], [pipeX, h + 0.15, front + 0.19], 0.062, '#414a48', metal);
  for (let y = 1; y < h; y += 1.5)
    b.box(pipeX, y, front + 0.18, 0.2, 0.058, 0.177, '#66645b', metal);
  for (let f = 0; f < floors; f++)
    for (let k = 0; k < 3; k++) {
      let xx = x + (k - 1) * w * 0.28,
        yy = 3.25 + f * floorHeight;
      b.box(xx, yy, back - 0.02, 0.89, 1.21, 0.1, '#9e9480');
      b.box(xx, yy, back - 0.08, 0.71, 1.04, 0.034, pick(windowLights), lit);
      b.box(xx, yy, back - 0.12, 0.73, 0.055, 0.035, cream);
    }
  for (const s of [-1, 1]) {
    const xx = x + s * w * 0.34;
    b.rod([xx, 2.94, front + 0.14], [xx, 3.09, front + 0.66], 0.035, black);
    b.ball(xx, 3.03, front + 0.64, 0.125, 0.075, 0.13, '#b88c51', metal);
    b.ball(xx, 2.99, front + 0.65, 0.09, 0.05, 0.091, '#ffd38b', lit);
    glow(b, xx, 2.92, front + 0.67, 0.9, 0.77, '#cf914a');
  }
  spill(b, x, 0.242, front + 1, w, 3.45, '#d9944a');
  if (kind === 0) {
    b.rod([x - w * 0.38, 3.85, front], [x - w * 0.38, 3.85, front + 1.25], 0.045, '#8d8062');
    b.box(x - w * 0.38, 3.28, front + 0.97, 0.097, 0.86, 0.65, '#9f8a5f');
    sign(
      b,
      x - w * 0.38 + 0.055,
      3.3,
      front + 0.97,
      0.6,
      0.7,
      'EH',
      '#343d31',
      '#e3bd78',
      'bold',
      Math.PI / 2,
      true,
    );
  }
}
function stationHouse(b) {
  const x = 13.35,
    w = 7.15,
    z = -5.69,
    d = 6.14,
    front = z + d / 2;
  b.box(x, 2.45, z, w, 4.75, d, '#a24332', tile);
  for (const [yy, hh, col] of [
    [0.27, 0.32, '#5e332b'],
    [2.63, 0.15, '#d0b496'],
    [3.32, 0.17, '#944536'],
    [4.7, 0.19, '#bb805f'],
  ])
    b.box(x, yy, z, w + 0.12, hh, d + 0.14, col, tile);
  for (let i = -1; i <= 1; i++) {
    const xx = x + i * 2.15;
    b.box(xx, 1.17, front + 0.05, 1.81, 2.05, 0.13, '#513a2e');
    b.box(xx, 1.05, front + 0.139, 1.53, 1.77, 0.079, '#c59661', lit);
    b.box(xx, 1.02, front + 0.195, 0.085, 1.72, 0.06, '#5d4232');
    b.ball(xx, 3.56, front + 0.05, 0.88, 0.81, 0.085, '#c28c6b', solid);
    b.ball(xx, 3.53, front + 0.155, 0.7, 0.63, 0.04, '#716859', lit);
    b.box(xx, 3.24, front + 0.198, 1.6, 0.39, 0.07, '#9b4a37', tile);
    for (const a of [-0.83, 0, 0.83])
      b.rod(
        [xx, 3.4, front + 0.201],
        [xx + Math.sin(a) * 0.64, 3.4 + Math.cos(a) * 0.75, front + 0.201],
        0.033,
        '#4c4339',
      );
    b.box(xx, 3.76, front + 0.22, 1.36, 0.049, 0.05, '#493f34');
  }
  sign(
    b,
    x,
    2.92,
    front + 0.16,
    w * 0.94,
    0.42,
    'CAMDEN TOWN STATION',
    '#a05a47',
    '#f3debe',
    'bold',
    0,
    true,
  );
  cornice(b, x, 4.83, z, w, d, '#ae9a81');
  b.box(x, 4.99, z, w - 0.19, 0.13, d - 0.17, '#615f58', concrete);
  for (const s of [-1, 1]) {
    b.box(x, 5.13, z + s * (d / 2 - 0.1), w, 0.26, 0.18, '#a38b72');
    b.box(x + s * (w / 2 - 0.1), 5.13, z, 0.18, 0.26, d, '#a38b72');
  }
  for (const zz of [-4.5, -6.95]) sash(b, x + w / 2, 2.5, zz, 1.13, 1.56, '#987763', 1);
  roundel(b, x, 3.18, front + 0.79, 0.88);
  b.rod([x, 3.2, front + 0.12], [x, 3.2, front + 0.74], 0.055, '#6d5c44');
  for (let i = 0; i < 2; i++) {
    b.box(x - 1.5 + i * 2.3, 5.27, z - 0.54, 1.5, 0.42, 0.88, '#8a8d85', metal);
    for (let k = 0; k < 7; k++)
      b.box(x - 2.13 + i * 2.3 + k * 0.18, 5.49, z - 0.54, 0.053, 0.02, 0.7, '#39413f');
  }
}
// Folded, overlapping leaves catch small rim highlights without alpha textures.
function foliageSprig() {
  const positions = [],
    indices = [],
    uv = [];
  for (let i = 0; i < 17; i++) {
    const a = range(0, Math.PI * 2),
      r = range(0.12, 0.85),
      cx = Math.cos(a) * r,
      cz = Math.sin(a) * r,
      cy = range(-0.57, 0.6),
      length = range(0.5, 1.08),
      w = range(0.16, 0.32);
    const dx = Math.cos(a) * length,
      dz = Math.sin(a) * length,
      up = range(-0.52, 0.28),
      base = positions.length / 3;
    positions.push(
      cx - dx * 0.5,
      cy,
      cz - dz * 0.5,
      cx - dz * w,
      cy + up * 0.4,
      cz + dx * w,
      cx,
      cy + 0.12 + up * 0.48,
      cz,
      cx + dz * w,
      cy + up * 0.4,
      cz - dx * w,
      cx + dx * 0.5,
      cy + up,
      cz + dz * 0.5,
    );
    indices.push(
      base,
      base + 2,
      base + 1,
      base + 1,
      base + 2,
      base + 4,
      base,
      base + 3,
      base + 2,
      base + 2,
      base + 3,
      base + 4,
    );
    for (let j = 0; j < 5; j++) uv.push(0, 0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const leafG = foliageSprig(),
  leafMaterial = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.72,
  });
function tree(b, x, z, h) {
  b.box(x, 0.2, z, 1.34, 0.045, 1.23, '#484943', metal);
  for (let i = -3; i <= 3; i++) b.box(x + i * 0.13, 0.229, z, 0.037, 0.016, 1.0, '#282c29');
  b.rod([x, 0.23, z], [x + 0.08, h * 0.69, z], 0.14, '#665141', solid, 9, 0.075);
  for (let j = 0; j < 14; j++) {
    const theta = range(0, Math.PI * 2),
      rad = range(0.35, 1.18),
      ex = x + rad * Math.cos(theta),
      ez = z + rad * Math.sin(theta),
      ey = h + range(-1.5, 0.12);
    b.rod([x + 0.05, h * range(0.42, 0.67), z], [ex, ey, ez], 0.079, '#645143', solid, 7, 0.024);
    for (let k = 0; k < 48; k++) {
      const a = range(0, 6.283),
        u = range(-1, 1),
        r = Math.cbrt(rand()) * 0.74,
        xx = ex + r * Math.sqrt(1 - u * u) * Math.cos(a),
        yy = ey + u * r * 0.9,
        zz = ez + r * Math.sqrt(1 - u * u) * Math.sin(a);
      let s = range(0.12, 0.25);
      b.add(
        leafG,
        xx,
        yy,
        zz,
        s * 1.18,
        s * 1.13,
        s * 1.25,
        pick(['#414832', '#525537', '#646442', '#777247', '#384633', '#756444', '#6b633b']),
        leafMaterial,
        [rand(), rand(), rand()],
      );
    }
  }
}
export const signals = [];
function signal(b, x, z, dir) {
  b.rod([x, 0.15, z], [x, 2.91, z], 0.069, '#424744', metal);
  b.box(x, 2.39, z, 0.33, 0.95, 0.31, '#252b2a');
  for (let i = 0; i < 3; i++) {
    const y = 2.7 - i * 0.29;
    b.rod([x + dir * 0.159, y, z], [x + dir * 0.19, y, z], 0.105, '#302f29', solid, 16);
    const m = new T.MeshBasicMaterial({ color: 0x44342e });
    const l = new T.Mesh(new T.SphereGeometry(0.091, 12, 8), m);
    l.scale.x = 0.28;
    l.position.set(x + dir * 0.195, y, z);
    b.group.add(l);
    signals.push({ m, i });
    b.box(x + dir * 0.214, y + 0.1, z, 0.17, 0.037, 0.24, '#242b29');
  }
  // Pedestrian indications face the crossing.
  b.box(x, 1.43, z, 0.26, 0.35, 0.19, '#b99a57');
  b.box(x, 1.46, z + 0.106, 0.17, 0.13, 0.018, '#25292a');
}
function lamp(b, x, z, dir) {
  b.rod([x, 0.17, z], [x, 0.59, z], 0.14, '#404440', metal, 12, 0.1);
  b.rod([x, 0.55, z], [x, 4.48, z], 0.078, '#696e65', metal, 12, 0.048);
  b.rod([x, 4.46, z], [x + 0.18, 4.75, z + dir * 0.57], 0.05, '#81847a', metal);
  b.rod([x + 0.18, 4.75, z + dir * 0.57], [x + 0.18, 4.73, z + dir * 0.9], 0.05, '#6e7169', metal);
  b.ball(x + 0.18, 4.69, z + dir * 0.86, 0.17, 0.086, 0.36, '#515752', metal);
  b.ball(x + 0.18, 4.64, z + dir * 0.86, 0.14, 0.054, 0.29, '#ffe4ac', lit);
  glow(b, x + 0.18, 4.65, z + dir * 0.88, 1.9, 1.75, '#ffc47c');
  glow(b, x, 0.242, z + dir * 1.75, 5.2, 5, '#bc8950', true);
}
export function buildStreet(b) {
  const deck = (x, z, w, d) => {
    b.box(x, -0.19, z, w, 0.45, d, '#a69b87', soil);
    b.box(x, 0.072, z, w, 0.125, d, '#a19b8e', concrete);
  };
  deck(0, -1.68, 34, 14.64);
  deck(0, 8.5, 34, 0.99);
  deck(-15.42, 6.83, 3.16, 2.39);
  deck(5.86, 6.83, 22.28, 2.39);
  b.box(0, 0.153, 0.99, 34.06, 0.14, 5.95, '#555b60', road); // Road crown and both sidewalks have separate surfaces.
  roadSkin(b);
  // Pavement joints and kerbs.
  for (const [z0, z1] of [
    [-3.0, -1.99],
    [4.0, 5.64],
    [8.02, 8.98],
  ]) {
    for (let z = z0; z < z1 - 0.02; z += 0.56) {
      let h = Math.min(0.55, z1 - z);
      for (let i = 0; i < 35; i++) {
        let x = -17 + i,
          shift = (Math.round(z * 2) % 2) * 0.41,
          w = Math.min(1, 17 - x - shift);
        if (x + shift < -17 || w <= 0) continue;
        b.box(
          x + shift + w / 2,
          0.159,
          z + h / 2,
          w - 0.013,
          0.097,
          h - 0.014,
          pick(['#94928b', '#aba79b', '#9c9a91', '#97968e']),
          concrete,
        );
      }
    }
  }
  for (const [xa, xb] of [
    [-17, -13.84],
    [-5.26, 17],
  ])
    for (let x = xa; x < xb; x += 1.16)
      for (let z = 5.64; z < 8.02; z += 0.61) {
        let w = Math.min(1.16, xb - x),
          d = Math.min(0.61, 8.02 - z);
        b.box(x + w / 2, 0.156, z + d / 2, w - 0.018, 0.095, d - 0.013, '#aaa69b', concrete);
      }
  for (const z of [-1.96, 3.98])
    for (let x = -16.5; x < 17; x++) b.box(x, 0.223, z, 0.985, 0.17, 0.16, '#c5beb0', concrete);
  for (let x = -16.7; x < 17; x += 2.17)
    if (Math.abs(x - 1.2) > 2.5) b.box(x, 0.228, 1, 0.99, 0.009, 0.066, '#a7aaa3');
  for (const z of [-1.66, -1.51, 3.52, 3.66]) b.box(0, 0.229, z, 33.97, 0.012, 0.053, '#bab16b');
  for (let z = -1.43; z < 3.53; z += 0.6)
    b.box(1.2, 0.232, z, 2.08, 0.015, 0.28, '#c9c9bb', concrete);
  b.box(-0.66, 0.234, -0.21, 0.12, 0.015, 2.22, '#c6c9bb');
  b.box(3.05, 0.234, 2.3, 0.12, 0.015, 2.22, '#c6c9bb');
  for (let i = 0; i < 115; i++) {
    let x = range(-16.9, 16.9),
      z = range(-1.65, 3.55);
    if (Math.abs(x - 1.2) < 1.4) continue;
    b.box(
      x,
      0.23,
      z,
      range(0.04, 0.54),
      0.002,
      range(0.012, 0.033),
      pick(['#5f6057', '#68655a', '#555a5d', '#454d50']),
      metal,
    );
  }
  for (const [x, z] of [
    [-7, 0.5],
    [10, 2.5],
    [-14, 3.6],
    [5, -1.6],
  ]) {
    b.box(x, 0.233, z, 0.73, 0.011, 0.38, '#424846', metal);
    for (let k = 0; k < 9; k++) b.box(x - 0.3 + k * 0.073, 0.24, z, 0.024, 0.008, 0.3, '#242b2d');
  }
  shop(b, -13.72, 6.45, 7.1, 2, '#b6a488', 'THE ELEPHANT’S HEAD', '#293d32', '#dabe87', 0);
  shop(b, -7.99, 4.91, 6.33, 2, '#b47e64', 'CAMDEN RECORDS', '#673d32', '#eed1a4', 1);
  shop(b, -2.66, 5.64, 8.13, 3, '#aa8063', 'NORTH YARD', '#30474c', '#e6d5ac', 2);
  shop(b, 3.14, 5.84, 6.97, 2, '#b1a080', 'THE GOOD MIXER', '#484331', '#e6c78c', 3);
  shop(b, 7.88, 3.52, 6.45, 2, '#996f5d', 'BOOKSHOP', '#414645', '#dcc6a8', 2);
  stationHouse(b);
  // Entrance parapet, railings and the pole-mounted roundel.
  for (const z of [5.76, 7.99]) {
    b.box(-9.54, 0.31, z, 8.57, 0.33, 0.18, '#9d9380', concrete);
    for (let x = -13.71; x <= -5.26; x += 0.3)
      b.rod([x, 0.45, z], [x, 1.13, z], 0.022, '#344440', metal);
    for (const y of [0.65, 1.13]) b.rod([-13.81, y, z], [-5.27, y, z], 0.039, '#394d47', metal);
  }
  for (const x of [-13.71, -5.33])
    for (const z of [5.78, 7.97]) {
      b.rod([x, 0.2, z], [x, 1.22, z], 0.068, '#394941', metal);
      b.ball(x, 1.26, z, 0.082, 0.082, 0.082, '#a9915f', metal);
    }
  b.rod([-12.3, 0.18, 5.61], [-12.3, 3.16, 5.61], 0.09, '#4e5854', metal);
  roundel(b, -12.3, 3.04, 5.61, 1.37);
  sign(b, -9.55, 0.86, 8.02, 4.0, 0.36, 'CAMDEN TOWN  ↓', '#283e47', '#e0ded2');
  tree(b, -15.31, 4.97, 4.84);
  tree(b, 12.6, 5.36, 4.65);
  for (const [x, z, dir] of [
    [-11.7, -2.05, 1],
    [-4.5, 4.28, -1],
    [7.35, -2.03, 1],
    [15.65, 4.27, -1],
  ])
    lamp(b, x, z, dir);
  signal(b, -0.37, -2.09, -1);
  signal(b, 2.73, 4.19, 1);
  for (const x of [-2.5, 3.2, 4.9]) {
    b.rod([x, 0.19, 4.32], [x, 0.88, 4.32], 0.066, black, metal);
    b.rod([x, 0.77, 4.32], [x, 0.82, 4.32], 0.073, '#bcab87');
  }
  // Pavement clutter, newspaper boxes, bins, a bus-stop flag and an A-board.
  for (const x of [-16.2, 7.4]) {
    b.rod([x, 0.19, 4.57], [x, 0.99, 4.57], 0.225, '#3f4a43', metal, 16);
    b.rod([x, 0.93, 4.57], [x, 1.06, 4.57], 0.236, '#736f56', metal, 16);
    b.rod([x, 1.061, 4.57], [x, 1.07, 4.57], 0.157, '#262b28');
  }
  b.rod([9.8, 0.23, 4.24], [9.8, 3.08, 4.24], 0.047, '#9e9c8b', metal);
  b.box(9.8, 2.87, 4.25, 0.41, 0.56, 0.09, '#d3c3a4');
  sign(b, 9.8, 2.93, 4.31, 0.39, 0.23, 'BUS', '#a33c30', '#fce0c7');
  b.box(9.8, 1.63, 4.26, 0.31, 0.53, 0.09, '#b7b6a6');
  for (const x of [-11, -3.9]) {
    b.box(x, 0.57, -1.99, 0.48, 0.79, 0.07, '#897450', solid, [-0.15, 0, 0.05]);
    b.box(x, 0.57, -1.93, 0.39, 0.65, 0.03, '#313d35', solid, [-0.15, 0, 0.05]);
    sign(b, x, 0.65, -1.865, 0.31, 0.15, 'OPEN', '#324039', '#ddd0b5');
  }
}
