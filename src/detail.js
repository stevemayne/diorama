import {
  T,
  solid,
  metal,
  brick,
  slate,
  soil,
  concrete,
  tile,
  lit,
  sign,
  roundel,
  glow,
  pick,
  range,
  rand,
} from './engine.js';
import { glaze } from './materials.js';
function guitar(b) {
  // The oversized Camden shopfront sculpture uses the outline of a double-cutaway guitar.
  const shape = new T.Shape();
  shape.moveTo(-0.18, 0.55);
  shape.bezierCurveTo(-0.26, 0.66, -0.34, 0.81, -0.39, 0.79);
  shape.bezierCurveTo(-0.63, 0.51, -0.26, 0.26, -0.48, 0.07);
  shape.bezierCurveTo(-0.88, -0.35, -0.45, -0.66, 0.02, -0.63);
  shape.bezierCurveTo(0.61, -0.69, 0.75, -0.24, 0.49, 0.03);
  shape.bezierCurveTo(0.29, 0.23, 0.38, 0.3, 0.42, 0.48);
  shape.bezierCurveTo(0.43, 0.6, 0.26, 0.38, 0.18, 0.42);
  shape.lineTo(-0.18, 0.55);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.039,
    bevelSize: 0.045,
    bevelSegments: 3,
    curveSegments: 12,
  });
  const x = -8.03,
    y = 3.82,
    z = -2.03,
    a = -0.32,
    s = 1.3;
  const pos = (lx, ly, lz) => [
    x + s * (Math.cos(a) * lx - Math.sin(a) * ly),
    y + s * (Math.sin(a) * lx + Math.cos(a) * ly),
    z + lz * s,
  ];
  b.add(geo, x, y, z, s, s, s, '#a74c39', metal, [0, 0, a]);
  const B = (xx, yy, zz, w, h, d, col, m) =>
    b.box(...pos(xx, yy, zz), w * s, h * s, d * s, col, m, [0, 0, a]);
  B(0, 1.03, 0.09, 0.17, 1.64, 0.115, '#a37c54', metal);
  B(0, 1.0, 0.162, 0.135, 1.59, 0.03, '#5c483c');
  B(0.014, 1.91, 0.105, 0.21, 0.35, 0.12, '#c3935e');
  B(0, -0.07, 0.188, 0.29, 0.085, 0.044, '#c7c2af', metal);
  B(0, 0.18, 0.188, 0.25, 0.065, 0.045, '#e5e0d4');
  B(0, -0.28, 0.177, 0.3, 0.059, 0.05, '#b0aea4', metal);
  for (let j = 0; j < 12; j++) B(0, 0.34 + j * 0.119, 0.184, 0.136, 0.009, 0.012, '#c0b9a8', metal);
  for (let j = 0; j < 4; j++)
    b.rod(
      pos((j - 1.5) * 0.029, -0.29, 0.216),
      pos((j - 1.5) * 0.029, 2.02, 0.185),
      0.0045,
      '#d1cabb',
      metal,
    );
  for (let j = 0; j < 3; j++)
    for (const d of [-1, 1]) {
      const pp = pos(d * 0.145, 1.79 + j * 0.095, 0.12);
      b.ball(...pp, 0.052, 0.033, 0.035, '#c5c3b2', metal);
    }
  for (const [u, v] of [
    [0.27, -0.24],
    [0.31, -0.1],
  ])
    b.ball(...pos(u, v, 0.17), 0.041, 0.041, 0.023, '#d4a05e', metal);
}
function aerial(b, x, y, z, axis) {
  b.rod([x, y, z], [x, y + 1.24, z], 0.018, '#858a7e', metal);
  b.rod([x - 0.52, y + 1.05, z - 0.2], [x + 0.52, y + 1.05, z + 0.2], 0.018, '#858a7e', metal);
  for (let i = 0; i < 6; i++) {
    let u = i / 5 - 0.5,
      xx = x + u * 0.98,
      zz = z + u * 0.38;
    b.rod(
      [xx - 0.115, y + 1.05, zz + 0.29],
      [xx + 0.115, y + 1.05, zz - 0.29],
      0.012,
      '#949a8d',
      metal,
    );
  }
}
function dormer(b, x, y, z) {
  b.box(x, y, z, 0.88, 0.72, 0.86, '#757772', slate);
  b.box(x, y, z + 0.45, 0.78, 0.65, 0.13, '#b8ae95');
  glaze(b, x, y, z + 0.525, 0.58, 0.47, 'night', 1);
  b.box(x, y, z + 0.54, 0.042, 0.51, 0.025, '#b0a58e');
  b.box(x, y + 0.38, z, 1.04, 0.105, 1.02, '#9d9a8f', metal);
}
function archSpandrel(b) {
  const center = 13,
    cy = -11.55,
    r = 2.04,
    top = -9.09;
  for (const side of [-1, 1]) {
    const s = new T.Shape();
    s.moveTo(center, top);
    s.lineTo(center + side * 2.68, top);
    s.lineTo(center + side * 2.68, -12.7);
    s.lineTo(center + side * r, -12.7);
    s.lineTo(center + side * r, cy);
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * 0.5 * i) / 20;
      s.lineTo(center + side * Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    s.lineTo(center, top);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.48, bevelEnabled: false });
    b.add(geo, 0, 0, 8.49, 1, 1, 1, '#ad9b87', soil);
  }
  for (let i = 0; i < 23; i++) {
    const a = ((i + 0.5) / 23) * Math.PI;
    b.box(
      center + Math.cos(a) * 2.115,
      cy + Math.sin(a) * 2.115,
      8.985,
      0.318,
      0.179,
      0.15,
      pick(['#968775', '#827664', '#ac9980']),
      concrete,
      [0, 0, a + Math.PI / 2],
    );
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++)
      b.box(
        center + side * 2.115,
        cy - 0.15 - j * 0.27,
        8.985,
        0.18,
        0.255,
        0.15,
        '#8c7e6f',
        concrete,
      );
}
function soilEdges(b) {
  // Gravel lenses and mineral seams are laid along one continuous cut face.
  const g = new T.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 1500; i++) {
    const x = range(-16.97, 10.33),
      band = pick([-9.72, -10.78, -12.21, -13.49]),
      y = band + 0.088 * Math.sin(x * 0.82) + 0.052 * Math.sin(x * 2.1) + range(-0.13, 0.13);
    let s = range(0.013, 0.081);
    b.add(
      g,
      x,
      y,
      9.012,
      s * range(0.7, 2.3),
      s * 0.49,
      s * 0.33,
      pick(['#90806b', '#86745e', '#706551', '#a4977d', '#62594b', '#4d473b']),
      solid,
      [0.03, 0.7, range(-0.25, 0.25)],
    );
  }
  for (const [y, r, c] of [
    [-10.8, 0.22, '#6d5946'],
    [-11.43, 0.113, '#595c55'],
  ]) {
    b.rod([-16.96, y, 9.08], [-5.64, y, 9.08], r, c, metal, 16);
    for (let x = -16.45; x < -5.8; x += 1.71) {
      b.rod([x - 0.043, y, 9.08], [x + 0.045, y, 9.08], r * 1.17, '#7c7262', metal, 16);
      b.box(x, y + 0.02, 9.08, 0.09, r * 2 + 0.32, 0.08, '#817866', metal);
    }
    b.rod([-5.64, y, 9.08], [-5.23, y - 0.39, 9.08], r, c, metal, 16);
    b.rod([-5.23, y - 0.39, 9.08], [-0.49, y - 0.39, 9.08], r, c, metal, 16);
    b.rod([-0.49, y - 0.39, 9.08], [-0.1, y - 0.39, 8.82], r, c, metal, 16);
  }
  // Retaining masonry and its fractured soil backfill frame the open station.
  for (const side of [-1, 1]) {
    let x = side * 16.59;
    b.box(x, -1.98, 5.05, 0.77, 3.37, 3.87, '#9a8877', soil);
    b.box(x - side * 0.45, -1.97, 5.05, 0.16, 3.39, 3.95, '#938e82', concrete);
    b.box(x, -6.35, 2.7, 0.77, 3.7, 3.16, '#928172', soil);
    b.box(x - side * 0.43, -6.34, 2.72, 0.14, 3.64, 3.15, '#91918b', tile);
  }
}
export function addDetail(b) {
  guitar(b);
  dormer(b, -4.45, 8.93, -4.04);
  dormer(b, -0.93, 8.93, -4.04);
  aerial(b, -12.1, 8.2, -5.45);
  aerial(b, -1.2, 9.12, -6.5);
  aerial(b, 6.7, 7.41, -5.2);
  // Paired flues, rainwater heads and stepped parapets break the roof silhouette.
  for (const x of [1.1, 4.95]) {
    b.box(x, 7.44, -4.12, 0.95, 0.84, 0.19, '#b3a38c', brick);
    for (let j = 0; j < 3; j++)
      b.box(x, 7.82 + j * 0.11, -4.12, 1.11 - j * 0.26, 0.13, 0.27, '#b6a68e', concrete);
  }
  for (const x of [-16.74, -10.68]) {
    b.box(x, 4.82, -2.41, 0.33, 4.22, 0.33, '#a49980', brick);
    for (let j = 0; j < 8; j++)
      b.box(x, 3.08 + j * 0.5, -2.27, 0.39, 0.18, 0.16, '#baad90', concrete);
  }
  // A Victorian pub's projecting fascia, hanging flower baskets and wall lanterns.
  for (const x of [-16.29, -11.3]) {
    b.rod([x, 2.95, -2.27], [x, 3.24, -1.83], 0.026, '#404a3e', metal);
    b.rod([x, 3.23, -1.83], [x, 2.73, -1.83], 0.013, '#474c42', metal);
    b.ball(x, 2.65, -1.83, 0.28, 0.16, 0.26, '#66503a');
    for (let j = 0; j < 30; j++) {
      const a = range(0, 6.283),
        r = range(0.04, 0.26);
      b.ball(
        x + r * Math.cos(a),
        2.72 + range(-0.04, 0.11),
        -1.83 + r * Math.sin(a),
        0.065,
        0.052,
        0.067,
        pick(['#526340', '#627143', '#594638', '#b38476', '#a37765']),
      );
    }
  }
  for (const x of [10.9, 13.06, 15.21]) {
    b.box(x, 0.94, -2.396, 0.043, 1.45, 0.065, '#4e4438');
    b.box(x, 1.53, -2.39, 1.51, 0.075, 0.07, '#4d463a');
    b.box(x, 1.9, -2.389, 1.52, 0.085, 0.07, '#77694f');
  }
  // A glazed street sign and side-wall vents keep the end elevation inhabited.
  sign(
    b,
    16.967,
    2.06,
    -4.28,
    2.45,
    0.44,
    'CAMDEN HIGH ST.  NW1',
    '#c1bbae',
    '#393a36',
    'bold',
    Math.PI / 2,
  );
  for (let j = 0; j < 2; j++) {
    b.box(16.962, 1.01, -7.42 + j * 0.68, 0.095, 0.49, 0.49, '#5d5e53', metal);
    for (let k = 0; k < 5; k++)
      b.box(17.018, 0.86 + k * 0.068, -7.42 + j * 0.68, 0.018, 0.022, 0.403, '#383e38');
  }
  // Small advertising cases on the concourse face the open section.
  for (const [x, z, title, bg, ink] of [
    [-12.2, 3.1, 'GIGS', '#84664f', '#e1b478'],
    [12.55, 3.1, 'LONDON', '#5c7470', '#d0c397'],
  ]) {
    b.box(x, -2.14, z, 1.1, 2.28, 0.2, '#434e4d', metal);
    b.box(x, -1.95, z + 0.112, 0.94, 1.75, 0.018, bg);
    b.ball(x, -1.8, z + 0.135, 0.32, 0.45, 0.021, ink, lit);
    sign(b, x, -2.41, z + 0.15, 0.88, 0.28, title, bg, ink);
    b.box(x, -1.02, z + 0.1, 1.05, 0.062, 0.14, '#f5e6b9', lit);
  }
  // Longitudinal illuminated signs are readable even under the overhanging deck.
  for (const x of [-9.9, 10.9]) {
    b.rod([x - 0.92, -4.5, 4.68], [x - 0.92, -4.99, 4.68], 0.028, '#858a80', metal);
    b.rod([x + 0.92, -4.5, 4.68], [x + 0.92, -4.99, 4.68], 0.028, '#858a80', metal);
    b.box(x, -5.17, 4.68, 2.58, 0.41, 0.15, '#303837', metal);
    sign(b, x, -5.17, 4.765, 2.45, 0.29, 'High Barnet   1 min', '#222a28', '#dbae6a');
  }
  archSpandrel(b);
  soilEdges(b);
}

export function streetFurniture(b) {
  const x = 15.5,
    z = 6.58,
    red = '#a8392b',
    edge = '#c64d38';
  b.box(x, 0.29, z, 0.93, 0.18, 0.92, '#776e5c', concrete);
  b.box(x, 0.4, z, 0.86, 0.13, 0.84, red, metal);
  b.box(x, 1.28, z, 0.68, 1.77, 0.67, '#4f5145', metal);
  for (const d of [-1, 1]) {
    b.box(x + d * 0.375, 1.3, z, 0.075, 1.82, 0.8, red, metal);
    b.box(x, 1.3, z + d * 0.375, 0.8, 1.82, 0.085, red, metal);
    for (const side of [false, true]) {
      const B = (u, y, ww, hh, off, c, m) =>
        side
          ? b.box(x + d * off, y, z + u, 0.024, hh, ww, c, m)
          : b.box(x + u, y, z + d * off, ww, hh, 0.024, c, m);
      B(0, 1.27, 0.61, 1.34, 0.427, '#7d8070', metal);
      for (let k = -1; k <= 1; k++)
        for (let j = 0; j < 6; j++)
          B(
            k * 0.203,
            0.72 + j * 0.211,
            0.16,
            0.16,
            0.447,
            pick(['#7d7862', '#747e70', '#94927a', '#676e61']),
            metal,
          );
      for (let k = -1; k < 1; k++) B(k * 0.204 + 0.103, 1.27, 0.032, 1.38, 0.462, red, metal);
      for (let j = 0; j < 7; j++) B(0, 0.616 + j * 0.21, 0.635, 0.035, 0.462, red, metal);
    }
  }
  b.box(x, 2.13, z, 0.92, 0.24, 0.92, edge, metal);
  sign(b, x, 2.13, z + 0.469, 0.76, 0.16, 'TELEPHONE', '#d8c9a4', '#342e21', 'bold');
  sign(b, x + 0.469, 2.13, z, 0.76, 0.16, 'TELEPHONE', '#d8c9a4', '#342e21', 'bold', Math.PI / 2);
  b.ball(x, 2.25, z, 0.463, 0.16, 0.46, red, metal);
  b.box(x, 2.24, z, 0.91, 0.056, 0.91, edge, metal);
  // A London bus shelter with a rolled red canopy and backlit timetable.
  const bx = 8.34,
    bz = 6.39;
  for (const dx of [-1.62, 0, 1.62]) {
    b.box(bx + dx, 1.37, bz, 0.063, 2.31, 0.09, '#676e68', metal);
    b.box(bx + dx, 0.22, bz, 0.19, 0.06, 0.22, '#a6a596', metal);
  }
  b.box(bx, 2.54, bz - 0.5, 3.74, 0.105, 1.3, '#555f5a', metal);
  b.box(bx, 2.54, bz + 0.16, 3.76, 0.145, 0.088, '#ae4235', metal);
  b.box(bx, 2.54, bz - 1.16, 3.76, 0.145, 0.085, '#a54337', metal);
  b.box(bx, 2.47, bz - 0.73, 2.91, 0.028, 0.055, '#f3d29f', lit);
  b.box(bx - 0.03, 0.78, bz - 0.19, 2.51, 0.14, 0.34, '#a24f3c', metal);
  for (const dx of [-0.96, 0.96])
    b.box(bx + dx, 0.48, bz - 0.21, 0.065, 0.55, 0.071, '#6d746b', metal);
  for (const y of [0.79, 1.79, 2.38]) b.box(bx, y, bz, 3.24, 0.033, 0.066, '#969b90', metal);
  b.box(bx - 1.63, 1.35, bz - 0.45, 0.095, 1.83, 1.01, '#5b635d', metal);
  sign(
    b,
    bx - 1.697,
    1.35,
    bz - 0.45,
    0.86,
    1.54,
    '24',
    '#b89169',
    '#705a48',
    'bold',
    -Math.PI / 2,
  );
  const glass = new T.MeshPhysicalMaterial({
    color: '#9eb9b6',
    roughness: 0.18,
    metalness: 0.14,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
    side: T.DoubleSide,
  });
  b.add(new T.PlaneGeometry(1, 1), bx, 1.43, bz + 0.007, 3.21, 1.76, 1, 0xffffff, glass);
}

export function serviceElevation(b) {
  for (const [x, h] of [
    [-14.5, 7.1],
    [-8.9, 6.3],
    [-3.9, 8.1],
    [1.2, 6.95],
    [6.9, 6.45],
  ]) {
    b.rod([x, 0.34, -8.89], [x, h - 0.11, -8.89], 0.056, '#565c54', metal);
    b.rod([x, h - 0.11, -8.89], [x + 0.27, h + 0.05, -8.7], 0.058, '#5b6059', metal);
    for (let y = 0.49; y < h; y += 1.35) b.box(x, y, -8.9, 0.18, 0.043, 0.13, '#817a6b', metal);
    b.box(x + 0.96, 1.23, -8.842, 0.95, 2.1, 0.091, '#4f5147');
    b.box(x + 0.96, 1.22, -8.899, 0.79, 1.92, 0.041, '#616355');
    b.box(x + 0.69, 1.18, -8.934, 0.1, 0.032, 0.027, '#b4ac8f', metal);
    b.box(x + 0.98, 2.48, -8.9, 0.42, 0.16, 0.17, '#55564b', metal);
    b.box(x + 0.98, 2.43, -8.995, 0.34, 0.076, 0.039, '#eac792', lit);
    glow(b, x + 0.98, 2.46, -9.015, 0.82, 0.63, '#b89967', false, Math.PI);
    b.box(x - 0.52, 2.42, -8.9, 0.56, 0.61, 0.16, '#8f9285', metal);
    for (let j = 0; j < 7; j++)
      b.box(x - 0.52, 2.23 + j * 0.065, -8.985, 0.442, 0.03, 0.031, '#4c534d', metal);
  }
  for (let j = 0; j < 4; j++) {
    const yy = -3.06 - j * 0.22,
      r = j === 0 ? 0.16 : 0.067;
    b.rod([-16.85, yy, -9.015], [-5.17, yy, -9.015], r, '#5e6760', metal, 12);
    b.rod([-5.17, yy, -9.015], [-4.35, yy - 0.71, -9.015], r, '#5e6760', metal, 12);
    b.rod([-4.35, yy - 0.71, -9.015], [16.8, yy - 0.71, -9.015], r, '#5e6760', metal, 12);
  }
  for (let x = -16; x < 17; x += 1.38)
    b.box(x, -3.33 - (x > -4.5 ? 0.71 : 0), -9.048, 0.09, 1.16, 0.13, '#858275', metal);
}
