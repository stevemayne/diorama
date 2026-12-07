import * as T from '../vendor/three.module.min.js';
export { T };
export const lengthScale = 1.16;
let seed = 472901;
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
export const range = (a, b) => a + (b - a) * rand();
export const pick = (a) => a[Math.floor(rand() * a.length)];
export function canvas(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}
export const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
export const metal = new T.MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.3,
  roughness: 0.42,
});
export const lit = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export function surface(map, size = 1, roughness = 0.85) {
  const m = new T.MeshStandardMaterial({ map, vertexColors: true, roughness });
  m.userData.tile = size;
  return m;
}
export function bricks(glazed = false, roof = false) {
  return canvas(512, 512, (c, w, h) => {
    c.fillStyle = roof ? '#363a3b' : glazed ? '#a8a89c' : '#9d9183';
    c.fillRect(0, 0, w, h);
    const rows = roof ? 22 : 16,
      rh = h / rows,
      bw = roof ? 56 : 64;
    for (let j = 0; j < rows; j++)
      for (let i = -1; i < Math.ceil(w / bw); i++) {
        let x = i * bw + ((j % 2) * bw) / 2,
          y = j * rh,
          v = Math.floor(glazed ? range(190, 206) : roof ? range(149, 178) : range(160, 190));
        c.fillStyle = 'rgb(' + [v, v - (glazed ? 1 : 9), v - (glazed ? 4 : 16)].join(',') + ')';
        c.fillRect(x + 1, y + 1, bw - 2, rh - 2);
        c.fillStyle = 'rgba(255,255,255,' + (glazed ? 0.16 : 0.09) + ')';
        c.fillRect(x + 2, y + 1, bw - 4, 2);
        c.fillStyle = 'rgba(12,9,7,.25)';
        c.fillRect(x + 1, y + rh - 3, bw - 1, 2);
      }
    for (let i = 0; i < 27000; i++) {
      c.fillStyle = rand() < 0.5 ? '#fff1' : '#0001';
      c.fillRect(rand() * w, rand() * h, range(0.4, 4), range(0.4, 2));
    }
  });
}
export const brick = surface(bricks(), 2.55),
  tile = surface(bricks(true), 3, 0.46),
  slate = surface(bricks(false, true), 3);
export function grit(base) {
  return canvas(256, 256, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 19000; i++) {
      c.fillStyle = rand() < 0.49 ? '#ffffff18' : '#00000025';
      c.fillRect(rand() * w, rand() * h, range(0.5, 2.8), range(0.5, 2.3));
    }
  });
}
export const concrete = surface(grit('#c3beb5'), 1.9),
  road = surface(grit('#686b6a'), 2.6, 0.42);
export const soil = surface(
  canvas(1024, 512, (c, w, h) => {
    c.fillStyle = '#49392e';
    c.fillRect(0, 0, w, h);
    const colors = [
      '#4b3f36',
      '#635044',
      '#534137',
      '#453a34',
      '#665747',
      '#393635',
      '#755c47',
      '#53453a',
      '#4e4640',
      '#51453b',
    ];
    for (let j = 0; j < 52; j++) {
      c.fillStyle = colors[Math.floor(rand() * colors.length)];
      c.beginPath();
      let freq = Math.floor(range(1, 5)),
        phase = rand() * 7;
      for (let x = 0; x <= w; x += 4) {
        let y =
          j * 10 +
          (Math.sin((x / w) * 6.283 * freq + phase) * 2.5 +
            Math.sin((x / w) * 18.85 + phase) * 1.5);
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.lineTo(w, j * 10 + 20);
      c.lineTo(0, j * 10 + 20);
      c.fill();
    }
    for (let i = 0; i < 130000; i++) {
      let v = Math.floor(range(25, 170));
      c.fillStyle = 'rgba(' + [v, (v * 0.88) | 0, (v * 0.75) | 0, 0.38] + ')';
      c.fillRect(rand() * w, rand() * h, range(0.5, 4.5), range(0.6, 2.4));
    }
    for (let i = 0; i < 180; i++) {
      let x = rand() * w,
        y = rand() * h;
      c.strokeStyle = '#302d27aa';
      c.lineWidth = range(1, 3);
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 5; j++) {
        x += range(-4, 7);
        y += range(1, 6);
        c.lineTo(x, y);
      }
      c.stroke();
    }
  }),
  9,
);
soil.color.setRGB(1.65, 1.59, 1.5);
soil.emissiveMap = soil.map;
soil.emissive.set('#d2bd9f');
soil.emissiveIntensity = 0.26;
const geoBox = new T.BoxGeometry(1, 1, 1),
  cylinders = new Map();
const sphere = new T.SphereGeometry(1, 10, 7);
const obj = new T.Object3D(),
  p = new T.Vector3(),
  n = new T.Vector3(),
  nm = new T.Matrix3(),
  color = new T.Color();
export class Batch {
  constructor() {
    this.group = new T.Group();
    this.parts = new Map();
  }
  add(geo, x, y, z, w, h, d, col = 0xffffff, mat = solid, rot = [0, 0, 0], opts = {}) {
    let part = this.parts.get(mat);
    if (!part) {
      part = { pos: [], norm: [], uv: [], color: [], idx: [] };
      this.parts.set(mat, part);
    }
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(...rot);
    if (opts.quat) obj.quaternion.copy(opts.quat);
    obj.updateMatrix();
    nm.getNormalMatrix(obj.matrix);
    color.set(col);
    const a = geo.attributes,
      base = part.pos.length / 3;
    for (let i = 0; i < a.position.count; i++) {
      p.fromBufferAttribute(a.position, i).applyMatrix4(obj.matrix);
      part.pos.push(p.x, p.y, p.z);
      n.fromBufferAttribute(a.normal, i);
      let sx = 1,
        sy = 1;
      if (mat.userData.tile) {
        const s = mat.userData.tile,
          axis = Math.abs(n.x) > 0.9 ? 'x' : Math.abs(n.y) > 0.9 ? 'y' : 'z';
        sx = (axis === 'x' ? d : w) / s;
        sy = (axis === 'y' ? d : h) / s;
      }
      n.applyNormalMatrix(nm);
      part.norm.push(n.x, n.y, n.z);
      part.color.push(color.r, color.g, color.b);
      const uv = opts.uv || [0, 0, 1, 1];
      part.uv.push(uv[0] + a.uv.getX(i) * sx * uv[2], uv[1] + a.uv.getY(i) * sy * uv[3]);
    }
    if (geo.index) {
      for (const index of geo.index.array) part.idx.push(base + index);
    } else {
      for (let i = 0; i < a.position.count; i++) part.idx.push(base + i);
    }
  }
  box(x, y, z, w, h, d, col, mat, rot) {
    this.add(geoBox, x, y, z, w, h, d, col, mat, rot);
  }
  ball(x, y, z, rx, ry, rz, col, mat) {
    this.add(sphere, x, y, z, rx, ry, rz, col, mat);
  }
  rod(a, b, r, col, mat = solid, segments = 8, r2 = r) {
    const key = segments + ':' + (r2 / r).toFixed(3);
    if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(r2 / r, 1, 1, segments));
    const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      len = v.length();
    if (!len) return;
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    this.add(
      cylinders.get(key),
      (a[0] + b[0]) * 0.5,
      (a[1] + b[1]) * 0.5,
      (a[2] + b[2]) * 0.5,
      r,
      len,
      r,
      col,
      mat,
      [],
      { quat: q },
    );
  }
  finish(shadows = true) {
    for (const [mat, b] of this.parts) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.norm, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(b.color, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
      g.setIndex(b.idx);
      const mesh = new T.Mesh(g, mat);
      mesh.castShadow = shadows && !mat.isMeshBasicMaterial;
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.parts.clear();
    return this.group;
  }
}
const atlas = document.createElement('canvas');
atlas.width = 2048;
atlas.height = 2048;
const ac = atlas.getContext('2d');
const at = new T.CanvasTexture(atlas);
at.colorSpace = T.SRGBColorSpace;
at.anisotropy = 8;
const signMat = new T.MeshBasicMaterial({
  map: at,
  vertexColors: true,
  toneMapped: false,
  side: T.DoubleSide,
});
const plane = new T.PlaneGeometry(1, 1);
let next = 0;
const signs = new Map();
export function sign(b, x, y, z, w, h, words, bg, ink, style = 'bold', angle = 0, serif = false) {
  const id = JSON.stringify([words, bg, ink, style, serif]);
  let uv = signs.get(id);
  if (!uv) {
    const i = next++,
      px = (i % 4) * 512,
      py = Math.floor(i / 4) * 84;
    ac.fillStyle = bg;
    ac.fillRect(px, py, 512, 84);
    ac.fillStyle = ink;
    ac.textAlign = 'center';
    ac.textBaseline = 'middle';
    ac.font = style + ' 52px ' + (serif ? 'Georgia' : 'Arial');
    ac.fillText(words, px + 256, py + 45, 486);
    uv = [(px + 1) / 2048, 1 - (py + 83) / 2048, 510 / 2048, 82 / 2048];
    signs.set(id, uv);
    at.needsUpdate = true;
  }
  b.add(plane, x, y, z, w, h, 1, 0xffffff, signMat, [0, angle, 0], { uv });
}
export const haloMap = canvas(128, 128, (c, w) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 63);
  g.addColorStop(0, '#ffffffbb');
  g.addColorStop(0.1, '#ffffff70');
  g.addColorStop(0.42, '#ffffff22');
  g.addColorStop(1, '#ffffff00');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
});
export const glowMat = new T.MeshBasicMaterial({
  map: haloMap,
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  side: T.DoubleSide,
  toneMapped: false,
});
export function glow(b, x, y, z, w, h, col, horizontal = false, angle = 0) {
  b.add(plane, x, y, z, w, h, 1, col, glowMat, [horizontal ? -Math.PI / 2 : 0, angle, 0]);
}
export function roundel(b, x, y, z, s = 1, words = 'UNDERGROUND', angle = 0) {
  const g = new T.TorusGeometry(0.44, 0.105, 8, 32);
  b.add(g, x, y, z, s, s, s, 0xc63b2f, lit, [0, angle, 0]);
  sign(
    b,
    x + Math.sin(angle) * 0.131 * s,
    y,
    z + Math.cos(angle) * 0.131 * s,
    s * 1.34,
    s * 0.23,
    words,
    '#172d4a',
    '#f1efe0',
    'bold',
    angle,
  );
}
