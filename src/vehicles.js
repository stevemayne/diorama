import { glaze } from './materials.js';
import { T, lengthScale, Batch, solid, metal, lit, sign, glow, pick, range } from './engine.js';
import { rail, deep } from './station.js';
const vehicles = [],
  trains = [];
const black = '#242929',
  rubber = '#202427',
  chrome = '#a7a69c';
const mod = (x, m) => ((x % m) + m) % m;
const ease = (x) => x * x * (3 - 2 * x);
function clip(group, axis, min, max) {
  const normal = axis === 'x' ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1);
  const scale = axis === 'x' ? lengthScale : 1;
  const planes = [
    new T.Plane(normal.clone(), -min * scale),
    new T.Plane(normal.clone().negate(), max * scale),
  ];
  const cache = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (!cache.has(m)) {
      const mat = m.clone();
      mat.clippingPlanes = planes;
      mat.clipShadows = true;
      cache.set(m, mat);
    }
    o.material = cache.get(m);
  });
}
// Cross-sections define the bonnet, belt line, sloped windscreen and rounded roof.
function loft(b, profiles, col, mat) {
  const pts = [],
    idx = [],
    uv = [],
    normal = new T.Vector3(),
    pa = new T.Vector3(),
    pb = new T.Vector3(),
    pc = new T.Vector3();
  const rings = profiles.map(([x, lo, hi, hw, top = 0.82]) => [
    [x, lo, -hw * 0.82],
    [x, lo + 0.075, -hw],
    [x, hi - 0.065, -hw * top],
    [x, hi, -hw * top * 0.82],
    [x, hi, hw * top * 0.82],
    [x, hi - 0.065, hw * top],
    [x, lo + 0.075, hw],
    [x, lo, hw * 0.82],
  ]);
  const normals = [];
  function face(a, d, c, bb) {
    const off = pts.length / 3;
    pa.fromArray(a);
    pb.fromArray(d);
    pc.fromArray(c);
    normal.crossVectors(pc.sub(pa), pb.sub(pa)).normalize();
    for (const v of [a, d, c, bb]) {
      pts.push(...v);
      normals.push(normal.x, normal.y, normal.z);
      uv.push(0, 0);
    }
    idx.push(off, off + 2, off + 1, off, off + 3, off + 2);
  }
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < 8; j++) {
      let k = (j + 1) % 8;
      face(rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k]);
    }
  for (const [ii, flip] of [
    [0, false],
    [rings.length - 1, true],
  ]) {
    const r = rings[ii];
    for (let j = 1; j < 7; j++) {
      const a = r[0],
        d = r[flip ? j + 1 : j],
        c = r[flip ? j : j + 1];
      face(a, d, c, c);
    }
  }
  // Blend shallow changes of slope while retaining sharp trim and end-panel edges.
  const adjacent = new Map();
  for (let i = 0; i < pts.length; i += 3) {
    const key = pts.slice(i, i + 3).join(',');
    if (!adjacent.has(key)) adjacent.set(key, []);
    adjacent.get(key).push(normals.slice(i, i + 3));
  }
  for (let i = 0; i < pts.length; i += 3) {
    const base = new T.Vector3(normals[i], normals[i + 1], normals[i + 2]),
      sum = base.clone();
    for (const nn of adjacent.get(pts.slice(i, i + 3).join(','))) {
      const v = new T.Vector3(...nn);
      if (base.dot(v) > 0.61) sum.add(v);
    }
    sum.normalize().toArray(normals, i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  b.add(g, 0, 0, 0, 1, 1, 1, col, mat);
}
function wheels(b, x, z, r) {
  for (const s of [-1, 1]) {
    const a = s * z;
    b.rod([x, r, a - s * 0.115], [x, r, a + s * 0.036], r, rubber, solid, 20);
    b.rod([x, r, a + s * 0.038], [x, r, a + s * 0.059], r * 0.62, '#727570', metal, 16);
    b.rod([x, r, a + s * 0.06], [x, r, a + s * 0.067], r * 0.33, '#343a39', metal, 12);
    for (let q = 0; q < 5; q++) {
      let ang = q * 1.257;
      b.box(
        x + Math.cos(ang) * r * 0.43,
        r + Math.sin(ang) * r * 0.43,
        a + s * 0.071,
        r * 0.16,
        0.008,
        r * 0.025,
        '#a4a49a',
        metal,
        [0, 0, ang],
      );
    }
  }
}
function car(color, taxi) {
  const b = new Batch(),
    L = taxi ? 3.55 : 3.43,
    W = taxi ? 0.77 : 0.745,
    h = taxi ? 1.48 : 1.24;
  loft(
    b,
    [
      [-L * 0.5, 0.3, 0.65, W * 0.85],
      [-L * 0.43, 0.24, 0.78, W],
      [-0.89, 0.24, 0.81, W],
      [0.64, 0.24, 0.8, W],
      [1.35, 0.275, 0.7, W * 0.97],
      [L * 0.5, 0.34, 0.61, W * 0.87],
    ],
    color,
    metal,
  );
  loft(
    b,
    [
      [-1.2, 0.76, 0.82, W * 0.92],
      [-0.89, 0.78, h - 0.05, W * 0.94],
      [-0.61, 0.78, h, W * 0.96],
      [0.44, 0.78, h - 0.02, W * 0.95],
      [0.91, 0.77, 0.83, W * 0.92],
    ],
    '#49565a',
    metal,
  );
  loft(
    b,
    [
      [-0.94, h - 0.073, h - 0.021, W * 0.76],
      [-0.68, h - 0.018, h + 0.03, W * 0.79],
      [0.39, h - 0.043, h + 0.004, W * 0.8],
      [0.52, h - 0.083, h - 0.045, W * 0.77],
    ],
    color,
    metal,
  );
  for (const s of [-1, 1]) {
    const xx = (x, y) => [x, y, s * (W * 0.93 - (y - 0.78) * 0.21)];
    for (const [xa, ya, xb, yb] of [
      [-0.89, 0.77, -0.72, h - 0.02],
      [-0.12, 0.79, -0.13, h - 0.012],
      [0.86, 0.79, 0.43, h - 0.047],
    ])
      b.rod(xx(xa, ya), xx(xb, yb), 0.034, color, metal);
    for (const seam of [-0.25, 0.73])
      b.rod(
        [seam, 0.33, s * W * 0.979],
        [seam + 0.008, 0.76, s * W * 0.98],
        0.009,
        '#393d3c',
        metal,
      );
    b.box(-0.77, 0.697, s * W * 0.983, 0.145, 0.031, 0.032, chrome, metal);
    b.box(-0.1, 0.793, s * W * 0.963, 1.93, 0.036, 0.046, chrome, metal);
    b.box(-0.4, 0.7, s * W * 0.98, 0.16, 0.04, 0.049, chrome, metal);
    b.box(0.71, 0.86, s * (W + 0.032), 0.19, 0.11, 0.16, color, metal);
    b.box(L * 0.487, 0.56, s * 0.48, 0.073, 0.135, 0.31, '#fff0c4', lit);
    b.box(-L * 0.493, 0.56, s * 0.5, 0.046, 0.124, 0.22, '#ef553e', lit);
    glow(b, L * 0.5 + 0.1, 0.058, s * 0.48, 1.55, 0.78, '#d1b581', true);
  }
  b.box(L * 0.505, 0.45, 0, 0.035, 0.14, 0.57, '#373d3d');
  b.box(L * 0.509, 0.36, 0, 0.041, 0.08, 0.31, '#d9d8bc', lit);
  b.box(-L * 0.504, 0.45, 0, 0.031, 0.095, 0.34, '#cfac5c', lit);
  wheels(b, -1.02, W, 0.3);
  wheels(b, 1.03, W, 0.3);
  if (taxi) {
    b.box(1.762, 0.528, 0, 0.04, 0.29, 0.49, '#b8b5a5', metal);
    b.box(1.787, 0.532, 0, 0.017, 0.224, 0.421, '#303635', metal);
    for (let k = 0; k < 7; k++)
      b.box(1.803, 0.532, -0.175 + k * 0.058, 0.015, 0.219, 0.013, '#aaa99b', metal);
    for (const side of [-1, 1]) {
      b.rod([1.67, 0.58, side * 0.536], [1.77, 0.58, side * 0.536], 0.116, '#8f9489', metal, 16);
      b.rod([1.773, 0.58, side * 0.536], [1.787, 0.58, side * 0.536], 0.093, '#ffedc1', lit, 16);
      b.ball(1.09, 0.59, side * 0.58, 0.54, 0.125, 0.225, color, metal);
    }
    b.box(-0.02, h + 0.105, 0, 0.29, 0.13, 0.35, '#dfa44d', lit);
    sign(b, -0.02, h + 0.1, 0.184, 0.25, 0.081, 'TAXI', '#d79d49', '#332918');
  }
  return b.finish();
}
function bus() {
  const b = new Batch(),
    red = '#b83529',
    redLight = '#c23c2c',
    len = 7.35;
  b.box(0, 0.49, 0, len - 0.1, 0.43, 1.67, '#343a38', metal);
  loft(
    b,
    [
      [-3.67, 0.48, 2.96, 0.76, 0.96],
      [-3.48, 0.4, 3.09, 0.9, 0.97],
      [3.23, 0.4, 3.09, 0.9, 0.97],
      [3.58, 0.46, 3.02, 0.87, 0.95],
      [3.68, 0.51, 2.92, 0.73, 0.98],
    ],
    red,
    metal,
  );
  b.box(0, 3.11, 0, 6.72, 0.085, 1.49, '#bf4b38', metal);
  for (const s of [-1, 1])
    for (let upper = 0; upper < 2; upper++) {
      const y = upper ? 2.48 : 1.38,
        ht = upper ? 0.72 : 0.69;
      for (let j = 0; j < 8; j++) {
        let x = -3.11 + j * 0.84;
        b.box(x, y, s * 0.894, 0.735, ht, 0.033, '#28373b', metal);
        b.box(
          x,
          y + 0.044,
          s * 0.919,
          0.652,
          ht - 0.14,
          0.02,
          pick(['#796c52', '#796d54', '#918161', '#8d8064']),
          lit,
        );
        glaze(
          b,
          x,
          y + 0.044,
          s * 0.942,
          0.646,
          ht - 0.145,
          'transit',
          (j + upper) % 3,
          s === 1 ? 0 : Math.PI,
        );
        b.box(x - 0.22, y + 0.015, s * 0.947, 0.034, ht - 0.12, 0.018, '#474c43');
      }
    }
  for (const s of [-1, 1]) {
    b.box(-0.3, 1.95, s * 0.924, 5.8, 0.26, 0.045, '#bcae91');
    sign(
      b,
      -0.3,
      1.95,
      s * 0.951,
      5.55,
      0.206,
      'CAMDEN   •   KING’S CROSS   •   WATERLOO',
      '#d1c1a5',
      '#614e3d',
      'bold',
      s === 1 ? 0 : Math.PI,
    );
    b.box(3.6, 1.4, s * 0.38, 0.084, 0.67, 0.63, '#465451', metal);
    b.box(3.6, 2.43, s * 0.39, 0.075, 0.64, 0.69, '#6e7566', lit);
    b.box(3.665, 0.79, s * 0.57, 0.078, 0.115, 0.27, '#fff0c8', lit);
    b.box(-3.65, 0.77, s * 0.57, 0.05, 0.14, 0.15, '#ee533a', lit);
  }
  // The curved front panel sits proud of the body shell, with the driver and destination behind glass.
  for (const [y, h] of [
    [1.345, 0.81],
    [2.49, 0.77],
  ]) {
    b.box(3.688, y, 0, 0.048, h, 1.42, '#293536', metal);
    for (const side of [-1, 1]) {
      glaze(b, 3.72, y, side * 0.34, 0.637, h - 0.085, y > 2 ? 'transit' : 'auto', 1, Math.PI / 2);
    }
    b.box(3.733, y, 0, 0.022, h - 0.05, 0.033, '#474d49', metal);
  }
  b.rod([3.751, 1.03, -0.49], [3.751, 1.32, -0.01], 0.018, '#353b37', metal);
  b.rod([3.751, 1.03, 0.12], [3.751, 1.32, 0.6], 0.018, '#353b37', metal);
  b.box(3.68, 0.55, 0, 0.1, 0.16, 1.48, '#6b6d60', metal);
  b.box(3.739, 0.7, 0, 0.025, 0.1, 0.43, '#e3d9b8', lit);
  for (let k = 0; k < 4; k++)
    b.box(3.728, 0.82 + k * 0.04, 0, 0.017, 0.013, 0.62, '#5e4a3f', metal);
  sign(b, 3.728, 2.004, 0, 1.44, 0.31, '24  PIMLICO', '#202724', '#ffcb72', 'bold', Math.PI / 2);
  for (let j = 0; j < 2; j++) {
    let x = 2.23 + j * 0.52;
    b.box(x, 1.13, -0.937, 0.49, 1.35, 0.044, '#2a312f', metal);
    b.box(x, 1.34, -0.965, 0.38, 0.83, 0.015, '#6e776b');
  }
  wheels(b, -2.23, 0.916, 0.438);
  wheels(b, 2.37, 0.916, 0.438);
  return b.finish();
}
function trainCar(isCab, last) {
  const b = new Batch(),
    len = 5.87,
    hw = 1.04;
  b.box(0, 0.46, 0, len - 0.18, 0.4, 1.72, '#323b3a', metal);
  b.box(0, 0.74, 0, len - 0.07, 0.26, 2.05, '#35434c', metal);
  for (const x of [-1.85, 1.85])
    for (const s of [-1, 1])
      b.rod([x, 0.23, s * 0.69], [x, 0.23, s * 0.85], 0.235, '#444b47', metal, 18);
  b.box(0, 0.88, 0, len - 0.08, 0.13, 2.07, '#777a72', metal);
  b.box(0, 1.56, 0, len - 0.18, 1.4, 0.22, '#b5ad98');
  // Window bays and door openings are modelled separately so the sliding leaves expose the interior.
  const doorX = [-1.51, 1.47],
    doors = [];
  for (const side of [-1, 1]) {
    const z = side * hw;
    for (const [x, w] of [
      [-2.55, 0.63],
      [-0.015, 1.82],
      [2.55, 0.65],
    ]) {
      b.box(x, 1.2, z, w, 0.68, 0.12, '#c8c8b7', metal);
      b.box(x, 1.89, z, w, 0.77, 0.066, '#303c3f', metal);
      b.box(x, 1.9, z + side * 0.047, w - 0.12, 0.59, 0.034, '#a5ad9c', lit);
      glaze(
        b,
        x,
        1.9,
        z + side * 0.074,
        w - 0.13,
        0.58,
        'transit',
        Math.round(w * 9) % 3,
        side === 1 ? 0 : Math.PI,
      );
      if (w > 1) b.box(x, 1.89, z + side * 0.083, 0.045, 0.65, 0.024, '#676d65');
    }
    b.box(0, 2.32, z, len - 0.1, 0.2, 0.13, '#d4d2c1', metal);
    for (const x of doorX)
      for (const signX of [-1, 1]) {
        const door = new Batch();
        door.box(0, 1.58, 0, 0.62, 1.47, 0.1, '#aa392e', metal);
        door.box(0, 1.89, side * 0.059, 0.43, 0.54, 0.028, '#323c3c', metal);
        door.box(0, 1.91, side * 0.08, 0.35, 0.44, 0.015, '#9b9e8b', lit);
        door.box(-signX * 0.283, 1.55, side * 0.069, 0.027, 1.35, 0.025, '#59483f');
        const obj = door.finish();
        obj.position.set(x + signX * 0.32, 0, z + side * 0.092);
        b.group.add(obj);
        doors.push({ obj, x: obj.position.x, sign: signX, side });
      }
  }
  loft(
    b,
    [
      [-2.94, 2.39, 2.52, 1.055, 0.91],
      [-2.76, 2.39, 2.69, 1.07, 0.85],
      [2.73, 2.39, 2.69, 1.07, 0.85],
      [2.94, 2.39, 2.53, 1.06, 0.91],
    ],
    '#bcbdb2',
    metal,
  );
  for (let j = 0; j < 4; j++) b.box(-1.8 + j * 1.22, 2.68, 0, 0.72, 0.07, 0.59, '#8f958d', metal);
  for (const s of [-1, 1]) {
    const cab = s === 1 ? isCab : last,
      x = s * 2.93;
    b.box(x, 1.59, 0, 0.16, 1.91, 2.01, cab ? '#ae3c2e' : '#727770', metal);
    if (cab) {
      loft(
        b,
        [
          [x - 0.18, 1.02, 2.52, 1.03, 0.91],
          [x, 1.02, 2.54, 1.04, 0.91],
          [x + 0.18, 1.08, 2.43, 0.98, 0.9],
        ],
        '#a43b30',
        metal,
      );
      for (const side of [-1, 1]) {
        b.box(x + s * 0.21, 1.96, side * 0.49, 0.08, 0.68, 0.75, '#303c3c', metal);
        b.box(x + s * 0.259, 1.99, side * 0.49, 0.047, 0.51, 0.61, '#627570', metal);
        b.rod(
          [x + s * 0.2, 1.2, side * 0.75],
          [x + s * 0.263, 1.2, side * 0.75],
          0.102,
          s === 1 ? '#fff4d4' : '#e65540',
          lit,
          14,
        );
        if (s === 1) {
          glow(b, x + 0.289, 1.2, side * 0.75, 0.94, 1.0, '#ebd4a7', false, Math.PI / 2);
          glow(b, x + 1.38, 0.07, side * 0.68, 4.7, 1.5, '#c4bea0', true);
        }
      }
      sign(
        b,
        x + s * 0.223,
        2.41,
        0,
        1.2,
        0.18,
        'HIGH BARNET',
        '#202823',
        '#f1c17a',
        'bold',
        (s * Math.PI) / 2,
      );
    } else b.box(x + s * 0.1, 1.59, 0, 0.14, 1.68, 0.79, '#323939');
  }
  return { group: b.finish(), doors };
}
export function buildVehicles(scene) {
  const models = [
    { slot: -3.6, lane: 1, bus: true },
    { slot: -10.12, lane: 1, taxi: true },
    { slot: -15.02, lane: 1, col: '#597a80' },
    { slot: 12.9, lane: 1, col: '#a4a5a0' },
    { slot: 4.95, lane: -1, taxi: true },
    { slot: 9.75, lane: -1, col: '#807463' },
    { slot: 14.75, lane: -1, col: '#813f34' },
    { slot: -9.4, lane: -1, col: '#505c63' },
  ];
  for (const [i, v] of models.entries()) {
    let group = v.bus ? bus() : car(v.col || '#282e31', v.taxi);
    group.rotation.y = v.lane === 1 ? 0 : Math.PI;
    group.position.y = 0.246;
    group.position.z = v.lane === 1 ? -0.38 : 2.4;
    const lights = new Batch(),
      brake = new T.MeshBasicMaterial({ color: '#ff4d32' }),
      rear = v.bus ? -3.692 : v.taxi ? -1.8 : -1.74;
    for (const side of [-1, 1]) {
      lights.box(
        rear,
        v.bus ? 0.81 : 0.565,
        side * (v.bus ? 0.61 : 0.51),
        0.038,
        0.1,
        0.161,
        0xffffff,
        brake,
      );
      glow(lights, rear - 0.49, 0.018, side * 0.51, 1.67, 0.59, '#8c3827', true);
    }
    group.add(lights.finish(false));
    clip(group, 'x', -17, 17);
    scene.add(group);
    // Clipping clones the material, including the small animated brake-light pair.
    const rearLights = group.children.at(-1).children[0].material;
    vehicles.push({ ...v, group, rearLights, delay: (i % 4) * 0.29 });
  }
  for (const lower of [false, true]) {
    const group = new T.Group(),
      doors = [];
    const num = 3;
    for (let j = 0; j < num; j++) {
      const car = trainCar(j === 0, j === num - 1);
      car.group.scale.x = 1.37;
      car.group.position.x = (num * 0.5 - 0.5 - j) * 6.19 * 1.37;
      group.add(car.group);
      doors.push(...car.doors);
    }
    group.position.set(lower ? 13.03 : 0, (lower ? deep : rail) + 0.28, lower ? 0 : 4.97);
    group.rotation.y = lower ? -Math.PI / 2 : 0;
    clip(group, lower ? 'z' : 'x', lower ? -8.99 : -16.99, lower ? 8.99 : 16.99);
    scene.add(group);
    const beam = new T.SpotLight('#ffe5b3', 40, 10, 0.48, 0.7, 1.65);
    scene.add(beam, beam.target);
    trains.push({ group, doors, lower, beam });
  }
}
export function trainState(t) {
  const phase = mod(t, 48);
  let x,
    door = 0;
  if (phase < 10) x = -37 * (1 - ease(phase / 10));
  else if (phase < 27) x = 0;
  else if (phase < 38) x = 39 * ease((phase - 27) / 11);
  else x = 39;
  if (phase >= 10.3 && phase < 12) door = ease((phase - 10.3) / 1.7);
  else if (phase >= 12 && phase < 24.3) door = 1;
  else if (phase >= 24.3 && phase < 26) door = 1 - ease((phase - 24.3) / 1.7);
  return { phase, x, door };
}
export function updateVehicles(t, signals) {
  const phase = mod(t - 9, 32),
    red = phase < 8.8 || phase > 29.7,
    amber = (phase > 7.7 && phase < 8.8) || (phase > 26.9 && phase < 29.7);
  for (const { m, i } of signals)
    m.color.set(
      i === 0
        ? red
          ? '#ff5538'
          : '#552c25'
        : i === 1
          ? amber
            ? '#ffc564'
            : '#534830'
          : !red && !amber
            ? '#87e0aa'
            : '#30483b',
    );
  for (const v of vehicles) {
    let u = Math.max(0, Math.min(1, (phase - 8.8 - v.delay) / (20.9 - v.delay))),
      dist = 48 * (u - Math.sin(u * Math.PI * 2) / (Math.PI * 2));
    v.group.position.x = mod(v.slot + v.lane * dist + 24, 48) - 24;
    v.rearLights.color.setRGB(red || u > 0.82 ? 1.48 : 0.55, 0.066, 0.031);
  }
  const st = trainState(t);
  for (const tr of trains) {
    if (tr.lower) {
      const phase = mod(t, 32);
      tr.group.position.z = -23 + (46 * phase) / 32;
      tr.group.visible = Math.abs(tr.group.position.z) < 22.1;
    } else {
      tr.group.position.x = st.x;
      tr.group.visible = Math.abs(st.x) < 31;
      for (const d of tr.doors) d.obj.position.x = d.x + d.sign * (d.side > 0 ? st.door * 0.57 : 0);
    }
    const nose = (tr.lower ? tr.group.position.z : tr.group.position.x) + 12.54,
      limit = tr.lower ? 9 : 17;
    tr.beam.position.copy(tr.group.position);
    tr.beam.position.y += 1.23;
    if (tr.lower) tr.beam.position.z = nose;
    else tr.beam.position.x = nose;
    tr.beam.target.position.copy(tr.beam.position);
    tr.beam.target.position.y -= 0.76;
    if (tr.lower) tr.beam.target.position.z += 5;
    else tr.beam.target.position.x += 5;
    tr.beam.intensity =
      37 *
      Math.min(1, Math.max(0, (limit + 0.72 - nose) / 1.4), Math.max(0, (nose + limit + 4) / 4));
  }
}
