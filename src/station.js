import {
  T,
  canvas,
  Batch,
  solid,
  lit,
  metal,
  soil,
  tile,
  concrete,
  sign,
  roundel,
  glow,
  rand,
  range,
  pick,
} from './engine.js';
export const hall = -3.85,
  rail = -8.65,
  platform = -7.54,
  deep = -12.65;
export const flights = [
  { x: -13.6, end: -5.5, z: 6.91, top: 0.14, low: hall + 0.05, width: 1.78 },
  { x: 3.45, end: -4.56, z: 6.94, top: hall + 0.05, low: platform + 0.03, width: 1.31 },
  { x: 3.45, end: -4.56, z: 8.34, top: hall + 0.05, low: platform + 0.03, width: 1.3 },
];
const movingSteps = [],
  gates = [];
export function updateGates(commuters) {
  for (const { pivot, x } of gates) {
    let open = 0;
    for (const p of commuters) {
      if (Math.abs(p.x - x) < 0.39)
        open = Math.max(open, Math.min(1, Math.max(0, (1.16 - Math.abs(p.z - 4.91)) / 0.53)));
    }
    pivot.rotation.y = -1.45 * open;
  }
}
function staircase(b, f, moving, reverse) {
  const count = moving ? 27 : 28,
    dx = f.end - f.x,
    dy = f.low - f.top,
    step = Math.abs(dx) / count;
  for (const side of [-1, 1]) {
    const z = f.z + side * (f.width / 2 + 0.025);
    b.rod([f.x, f.top + 0.08, z], [f.end, f.low + 0.08, z], 0.12, '#666964', metal);
    b.rod(
      [f.x, f.top + 0.69, z],
      [f.end, f.low + 0.69, z],
      moving ? 0.083 : 0.045,
      moving ? '#1c2225' : '#949b93',
      metal,
    );
    for (let k = 0; k <= count; k += moving ? 2 : 5) {
      const u = k / count;
      b.box(f.x + u * dx, f.top + dy * u + 0.36, z, 0.055, 0.66, 0.055, '#778284', metal);
    }
    if (moving) {
      const len = Math.hypot(dx, dy);
      b.box((f.x + f.end) / 2, (f.top + f.low) / 2 + 0.29, z, len, 0.48, 0.09, '#828d8a', metal, [
        0,
        0,
        Math.atan2(dy, dx),
      ]);
    }
  }
  if (moving)
    b.box(
      (f.x + f.end) / 2,
      (f.top + f.low) / 2 - 0.19,
      f.z,
      Math.hypot(dx, dy),
      0.28,
      f.width - 0.1,
      '#444b4b',
      metal,
      [0, 0, Math.atan2(dy, dx)],
    );
  else
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      b.box(
        f.x + dx * u,
        f.top + dy * u - 0.15,
        f.z,
        step + 0.012,
        0.29,
        f.width - 0.12,
        moving ? '#454c50' : '#a19983',
        moving ? metal : concrete,
      );
    }
  if (moving) {
    const g = new T.BoxGeometry(step * 0.94, 0.12, f.width - 0.115),
      m = new T.MeshStandardMaterial({ color: '#a5a599', metalness: 0.46, roughness: 0.48 });
    const tex = canvas(128, 64, (c) => {
      c.fillStyle = '#b5b6ae';
      c.fillRect(0, 0, 128, 64);
      for (let i = 0; i < 64; i += 3) {
        c.fillStyle = '#535a59';
        c.fillRect(0, i, 128, 1);
      }
      c.fillStyle = '#b6a466';
      c.fillRect(0, 0, 7, 64);
    });
    m.map = tex;
    const treads = new T.InstancedMesh(g, m, count);
    treads.receiveShadow = true;
    b.group.add(treads);
    movingSteps.push({ f, count, treads, reverse });
  } else
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      b.box(
        f.x + dx * u + step * 0.38,
        f.top + dy * u + 0.006,
        f.z,
        0.032,
        0.018,
        f.width - 0.16,
        '#b6ae87',
      );
    }
}
const transform = new T.Object3D();
export function updateSteps(t) {
  for (const { f, count, treads, reverse } of movingSteps) {
    for (let i = 0; i < count; i++) {
      const u = ((((i + (reverse ? -1 : 1) * t * (count / 16)) % count) + count) % count) / count;
      transform.position.set(f.x + (f.end - f.x) * u, f.top + (f.low - f.top) * u + 0.035, f.z);
      transform.updateMatrix();
      treads.setMatrixAt(i, transform.matrix);
    }
    treads.instanceMatrix.needsUpdate = true;
  }
}
function poster(b, x, y, z, w, h, kind) {
  const colors = [
    ['#b78960', '#263f43', 'JAZZ', 'CAMDEN LIVE'],
    ['#7e4940', '#d2b98a', 'NORTH', 'LONDON'],
    ['#496d71', '#d5b47c', 'LATE', 'NIGHT MUSIC'],
  ];
  const [a, d, t, s] = colors[kind % 3];
  b.box(x, y, z, w + 0.12, h + 0.12, 0.085, '#626969', metal);
  b.box(x, y, z + 0.05, w, h, 0.04, a);
  b.ball(x - w * 0.12, y + h * 0.16, z + 0.082, w * 0.28, h * 0.21, 0.013, d, lit);
  sign(b, x, y - h * 0.17, z + 0.1, w * 0.9, h * 0.24, t, a, d);
  sign(b, x, y - h * 0.35, z + 0.1, w * 0.84, h * 0.105, s, a, d);
}
function fluorescent(b, x, y, z, w) {
  b.box(x, y, z, w, 0.13, 0.22, '#49514f', metal);
  b.box(x, y - 0.075, z + 0.01, w - 0.1, 0.055, 0.16, '#def9ff', lit);
  glow(b, x, y - 0.09, z, w * 1.19, 0.65, '#406475');
  glow(b, x, y - 0.085, z + 0.09, w * 0.98, 0.25, '#92b4bc');
}
function track(b, alongX, center, y, from, to) {
  const box = (a, h, c, l, hh, ww, color, mat) =>
    alongX ? b.box(a, h, c, l, hh, ww, color, mat) : b.box(c, h, a, ww, hh, l, color, mat);
  box((from + to) / 2, y - 0.1, center, to - from, 0.17, 2.9, '#554c43', concrete);
  for (let a = from + 0.16; a < to; a += 0.58) {
    box(a, y + 0.015, center, 0.18, 0.13, 2.1, '#494039');
    for (const s of [-0.74, 0.74]) box(a, y + 0.12, center + s, 0.22, 0.05, 0.19, '#797776', metal);
  }
  for (const s of [-0.73, 0.73, 1.09]) {
    box((from + to) / 2, y + 0.14, center + s, to - from, 0.18, 0.08, '#595453', metal);
    box((from + to) / 2, y + 0.25, center + s, to - from, 0.045, 0.12, '#aaa7a0', metal);
  }
}
function tunnelRib(b, x, y, z, alongX, r, depth, color) {
  const point = (a) =>
    alongX
      ? [x, y + r * Math.sin(a), z + r * Math.cos(a)]
      : [x + r * Math.cos(a), y + r * Math.sin(a), z];
  let prev = point(0);
  for (let i = 1; i <= 18; i++) {
    let p = point((Math.PI * i) / 18);
    b.rod(prev, p, depth, color, metal);
    prev = p;
  }
}
export function buildStation(b) {
  // The deeper bore opens at the front. Its longitudinal outer wall is also sliced.
  b.box(0, -13.4, 0, 34, 1.3, 18, '#aa9787', soil);
  b.box(-3.3, -10.9, 0, 27.4, 3.7, 18, '#a99b8e', soil);
  b.box(16.25, -12.07, 0, 1.5, 1.35, 18, '#b3a28d', soil);
  b.box(13, -9.12, 0, 8, 0.74, 18, '#8c8074', soil);
  b.box(-0.1, -8.96, 0, 34.2, 0.63, 18.08, '#aa9988', soil);
  track(b, false, 13.06, deep, -8.96, 8.96);
  b.box(10.47, -11.07, 0, 0.14, 2.94, 17.95, '#777a78', tile);
  for (let z = -8.74; z < 9; z += 1.2) {
    tunnelRib(b, 13, -11.58, z, false, 2.02, 0.105, '#747576');
    b.rod([10.99, -12.7, z], [10.99, -11.58, z], 0.1, '#6d6e6f', metal);
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      b.rod(
        [13 + s * 1.94, -11.93 + j * 0.14, -8.93],
        [13 + s * 1.94, -11.93 + j * 0.14, 8.93],
        0.038,
        '#343635',
        metal,
      );
  for (let z = -7; z <= 8; z += 3) {
    b.box(11.03, -11.25, z, 0.08, 0.18, 0.5, '#ffcb76', lit);
    glow(b, 11.08, -11.25, z, 0.7, 0.75, '#e6a75b', false, Math.PI / 2);
  }
  // A maintenance conduit and its exposed cross-section run through the clay.
  for (let i = 0; i < 3; i++) {
    let yy = -10.12 - i * 0.28;
    b.rod(
      [-16.95, yy, 9.04],
      [2.7 + i * 0.3, yy, 9.04],
      0.085,
      i === 0 ? '#806346' : '#424b48',
      metal,
    );
    b.rod([2.7 + i * 0.3, yy, 9.04], [3.2 + i * 0.3, yy - 0.59, 9.04], 0.085, '#59554b', metal);
    b.rod([3.2 + i * 0.3, yy - 0.59, 9.04], [9.9, yy - 0.59, 9.04], 0.085, '#555550', metal);
  }
  for (let x = -16.3; x < 10; x += 1.28)
    b.box(x, -10.48 - (x > 3 ? 0.58 : 0), 9.1, 0.09, 0.91, 0.12, '#87847b', metal);
  // Deep platform with track along its exposed front side.
  b.box(0, -8.29, -4.04, 34, 0.69, 9.92, '#9e9c91', concrete);
  b.box(0, -8.11, 7.6, 34, 1.06, 2.8, '#8c8a7f', concrete);
  b.box(0, platform - 0.02, 7.6, 34, 0.16, 2.8, '#a7a69f', tile);
  b.box(0, platform + 0.09, 6.43, 33.85, 0.07, 0.31, '#cfb86c');
  b.box(0, platform + 0.065, 6.24, 34, 0.08, 0.12, '#e4e4d6');
  track(b, true, 4.97, rail, -16.96, 16.96);
  b.box(0, -6.26, 0.56, 33.9, 3.54, 0.34, '#b9c4c1', tile);
  b.box(0, -6.35, 0.76, 33.9, 0.22, 0.06, '#273a40');
  b.box(0, -6.06, 0.76, 33.9, 0.08, 0.07, '#283938');
  for (let i = 0; i < 6; i++) {
    let x = -14 + i * 5.45;
    if (i % 2 === 0) roundel(b, x, -6.23, 0.8, 1.35, 'CAMDEN TOWN');
    else poster(b, x, -6.19, 0.82, 1, 1.49, i);
  }
  for (const x of [-13, -4.2, 4.8, 13]) {
    fluorescent(b, x, -4.65, 6.75, 4.4);
    glow(b, x, platform + 0.14, 7.45, 6, 4, '#66838a', true);
    b.box(x, -6.24, 1.17, 0.22, 3.36, 0.32, '#8b9893', tile);
  }
  for (const x of [-10.8, 8.4, 14.3]) {
    b.box(x, platform + 0.43, 8.54, 2.13, 0.13, 0.54, '#866340');
    b.box(x, platform + 0.77, 8.81, 2.13, 0.47, 0.1, '#896a47');
    for (const off of [-0.79, 0.79])
      b.box(x + off, platform + 0.18, 8.54, 0.11, 0.4, 0.29, '#565e5d', metal);
  }
  // Short sections of cast iron tunnel at each end frame the train.
  for (const x of [-16.75, -15.95, 15.95, 16.75]) {
    tunnelRib(b, x, -7.12, 4.97, true, 1.75, 0.145, '#676b68');
    for (const s of [-1, 1])
      b.rod([x, rail, 4.97 + s * 1.75], [x, -7.12, 4.97 + s * 1.75], 0.14, '#676b68', metal);
  }
  for (const x of [-16.4, 16.4]) {
    b.box(x, -7.05, 6.74, 0.95, 3.12, 0.23, '#796e62', soil);
    b.box(x, -6.99, 3.16, 0.95, 3.23, 0.25, '#71685c', soil);
  }
  // The ticket floor has a true opening above its pair of escalators.
  const slab = (x, z, w, d) => {
    b.box(x, hall - 0.35, z, w, 0.68, d, '#ae9785', soil);
    b.box(x, hall - 0.042, z, w, 0.12, d, '#b1afa4', tile);
  };
  slab(0, -1.6, 34, 14.8);
  slab(-11.03, 7.4, 11.94, 3.2);
  slab(10.49, 7.4, 13.02, 3.2);
  b.box(0, -1.99, -0.82, 33.92, 3.62, 0.35, '#c1c3af', tile);
  for (const z of [-8.83]) b.box(0, -4.5, z, 33.94, 8.65, 0.29, '#917e70', soil);
  for (const x of [-16.84, 16.84]) {
    b.box(x, -4.28, -4.8, 0.32, 8.53, 8.17, '#998777', soil);
    for (let i = 0; i < 4; i++)
      b.rod(
        [x * 1.009, -2.8 - i * 0.19, -8.9],
        [x * 1.009, -2.8 - i * 0.19, -0.55],
        0.065,
        '#484b47',
        metal,
      );
  }
  for (let j = 0; j < 3; j++)
    b.box(0, -1.75 + j * 0.1, -0.6, 33.92, 0.067, 0.07, j === 1 ? '#638b80' : '#508174');
  sign(b, 7, -1.63, -0.59, 3.12, 0.48, 'WAY OUT  ↗', '#292d2a', '#f7d36d');
  roundel(b, -6.3, -1.75, -0.56, 1.67, 'CAMDEN TOWN');
  for (const x of [-14, -10, 2.4, 10, 14.8])
    poster(b, x, -1.82, -0.56, 0.98, 1.49, Math.floor(range(0, 3)));
  for (const x of [-13, -5.8, 1.5, 8.7, 15.55]) {
    fluorescent(b, x, -0.49, 6.14, 3.1);
    glow(b, x, hall + 0.03, 6.7, 5.9, 3.6, '#82979a', true);
  }
  // Slender iron columns and overhead beams carry the sidewalk slab.
  for (const x of [-15.8, -8.3, 8.9, 16.4]) {
    for (const [floor, ceil, z] of [
      [hall, -0.42, 7.87],
      [platform, -4.46, 7.94],
    ]) {
      b.box(x, floor + 0.15, z, 0.44, 0.3, 0.49, '#87908b', concrete);
      b.box(x, (floor + ceil) / 2, z, 0.23, ceil - floor, 0.28, '#657572', metal);
      b.box(x, ceil - 0.2, z, 0.49, 0.38, 0.45, '#74837e', metal);
      b.box(x, ceil - 0.03, z, 0.8, 0.19, 0.48, '#70807c', metal);
    }
  }
  b.box(0, -0.47, 7.88, 34, 0.2, 0.27, '#555c54', metal);
  b.box(-10.98, -4.53, 7.94, 12.04, 0.2, 0.28, '#5d6968', metal);
  b.box(10.49, -4.53, 7.94, 13.02, 0.2, 0.28, '#5d6968', metal);
  for (let i = 0; i < 5; i++) {
    let x = 4.9 + i * 1.05;
    b.box(x, hall + 0.47, 4.91, 0.43, 0.94, 1.24, '#728480', metal);
    b.box(x, hall + 0.96, 4.91, 0.45, 0.1, 1.21, '#343c3c', metal);
    b.box(x, hall + 0.96, 5.39, 0.24, 0.06, 0.22, '#dcb449', lit);
    b.box(x, hall + 0.72, 5.545, 0.16, 0.11, 0.03, '#7fe8b1', lit);
    if (i < 4) {
      const pivot = new T.Group(),
        flap = new T.Mesh(
          new T.BoxGeometry(0.64, 0.43, 0.055),
          new T.MeshStandardMaterial({ color: '#667c7b', metalness: 0.26, roughness: 0.34 }),
        );
      flap.position.x = 0.32;
      pivot.add(flap);
      pivot.position.set(x + 0.19, hall + 0.59, 4.91);
      b.group.add(pivot);
      gates.push({ pivot, x: x + 0.525 });
    }
  }
  sign(b, 7, -1.23, 6.32, 3.08, 0.43, 'Northern line   ↓', '#192c36', '#e6e6d9');
  b.rod([5.78, -1.02, 6.31], [5.78, -0.32, 6.31], 0.023, '#888c88');
  b.rod([8.23, -1.02, 6.31], [8.23, -0.32, 6.31], 0.023, '#888c88');
  for (const x of [-10.5, -9.64]) {
    b.box(x, hall + 0.82, 1.18, 0.7, 1.65, 0.55, '#41585c', metal);
    b.box(x, hall + 1.09, 1.47, 0.45, 0.37, 0.04, '#91baca', lit);
    b.box(x, hall + 0.71, 1.49, 0.38, 0.08, 0.05, '#1d2528');
  }
  flights.forEach((f, i) => {
    staircase(b, f, i !== 0, i === 2);
    if (i) {
      b.box(3.78, f.top - 0.045, f.z, 0.75, 0.125, f.width + 0.091, '#7e8884', metal);
      for (let j = 0; j < 12; j++)
        b.box(3.49 + j * 0.05, f.top + 0.023, f.z, 0.012, 0.013, f.width - 0.065, '#525c59', metal);
    }
  });
  for (let j = 0; j < 4; j++) {
    const y = -0.96 - j * 0.13;
    b.rod([-16.9, y, 8.67], [-11.1, y, 8.67], 0.044, '#595a52', metal);
    b.rod([-11.1, y, 8.67], [-10.12, y - 0.46, 8.67], 0.045, '#595a52', metal);
    b.rod([-10.12, y - 0.46, 8.67], [-5.45, y - 0.46, 8.67], 0.045, '#595a52', metal);
  }
}
