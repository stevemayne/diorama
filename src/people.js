import { T, rand, range, pick } from './engine.js';
import { hall, platform, flights, updateGates } from './station.js';
const crowd = [],
  mod = (v, m) => ((v % m) + m) % m,
  clamp = (v) => Math.max(0, Math.min(1, v));
const coats = [
  '#35444d',
  '#5b5144',
  '#50616a',
  '#8a583a',
  '#797567',
  '#37423b',
  '#60414a',
  '#50505c',
  '#9d774d',
  '#4a4744',
  '#b4a28a',
  '#39444a',
];
function person(motion) {
  crowd.push({
    motion,
    scale: range(0.85, 1.1),
    coat: pick(coats),
    skin: pick(['#c8a68a', '#a77858', '#b99476', '#825d47', '#b99a80', '#775747']),
    hair: pick(['#45382d', '#50433a', '#312d2a', '#958472', '#675346']),
    legs: pick(['#354048', '#444542', '#555553', '#47464a']),
    bag: rand() < 0.35,
    hat: rand() < 0.26,
    longCoat: rand() < 0.33,
    longHair: rand() < 0.28,
    scarf: rand() < 0.42,
    umbrella: false,
    phase: rand() * 6.28,
  });
}
const at = (x, y, z, angle = 0, walk = 0) => ({ x, y, z, angle, walk, visible: true });
function path(points, t) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(...p.map((k, j) => k - points[i][j]))),
    total = lengths.reduce((a, b) => a + b, 0);
  let d = clamp(t) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (d <= lengths[i] || i === lengths.length - 1) {
      const a = points[i],
        b = points[i + 1],
        u = Math.min(1, d / (lengths[i] || 1)),
        ret = at(...a.map((v, j) => v + (b[j] - v) * u), Math.atan2(b[0] - a[0], b[2] - a[2]), 1);
      return ret;
    }
    d -= lengths[i];
  }
}
function flight(f, rev = false) {
  return rev
    ? [
        [f.end, f.low + 0.02, f.z],
        [f.x, f.top + 0.02, f.z],
      ]
    : [
        [f.x, f.top + 0.02, f.z],
        [f.end, f.low + 0.02, f.z],
      ];
}
function pedestrianRoutes() {
  const sy = 0.224;
  // Walk both ways along each pavement, passing behind end façades or returning at a shop.
  for (let i = 0; i < 25; i++) {
    const back = i % 3 !== 0,
      z = back ? range(-2.1, -1.99) : range(4.43, 5.3),
      off = rand() * 96,
      speed = i % 3 === 0 ? 48 : 96,
      span = range(5, 14),
      center = range(-16 + span, 16 - span);
    person((t) => {
      let phase = mod(t + off, speed) / speed;
      const a = phase * 2 * Math.PI;
      return at(
        center + span * Math.sin(a),
        sy,
        z + 0.12 * Math.cos(a),
        Math.atan2(span * Math.cos(a), -0.12 * Math.sin(a)),
        Math.min(1, Math.abs(Math.cos(a)) * 2),
      );
    });
    if (i === 5 || i === 11 || i === 16) crowd.at(-1).umbrella = true;
  }
  // Pairs pass in opposite directions during the all-red pedestrian interval.
  for (let i = 0; i < 8; i++) {
    const s = i % 2 === 0 ? 1 : -1,
      lane = i % 4,
      x = 0.43 + (i % 4) * 0.43 + (i >= 4 ? 0.13 : 0),
      delay = 0.16 + lane * 0.22 + (i >= 4 ? 1.08 : 0);
    person((t) => {
      const cycle = mod(t - 9, 64),
        first = cycle < 32,
        ph = cycle % 32,
        forward = first ? s : -s,
        a = forward > 0 ? -2.06 : 4.36,
        b = forward > 0 ? 4.36 : -2.06;
      const u = clamp((ph - delay) / 5.9),
        wait = ph > 8 ? (ph - 8) / 24 : 0;
      return at(
        x + 0.068 * Math.sin(wait * 2 * Math.PI),
        sy,
        a + (b - a) * u,
        forward > 0 ? 0 : Math.PI,
        u > 0 && u < 1 ? 1 : 0,
      );
    });
  }
  // A continuous stream uses the stairs and the two oppositely running escalators.
  for (let i = 0; i < 24; i++) {
    const off = (i / 24) * 192,
      gate = 5.425 + (i % 4) * 1.05,
      offset = ((i % 3) - 1) * 0.12,
      fy = hall + 0.028,
      py = platform + 0.077;
    const street = [-15.62, sy, 6.91 + offset],
      landing = [-5.5, fy, 6.91 + offset],
      waiting = [-6.4 - (i % 7) * 0.98, py, 7.67 + offset];
    const upper = flight(flights[0]).map((p) => [p[0], p[1], p[2] + offset]);
    const walkToGate = [
      landing,
      [-5.52, fy, 5.04],
      [-4.98, fy, 3.75],
      [gate, fy, 3.75],
      [gate, fy, 6.15],
    ];
    person((t) => {
      const cyc = mod(t + off, 192),
        down = cyc < 96,
        ph = down ? cyc : 192 - cyc;
      const escalator = flight(flights[down ? 1 : 2]).map((p) => [p[0], p[1], p[2] + offset * 0.5]);
      let state;
      if (ph < 3) state = path([street, upper[0]], ph / 3);
      else if (ph < 15) state = path(upper, (ph - 3) / 12);
      else if (ph < 38) state = path(walkToGate, (ph - 15) / 23);
      else if (ph < 44)
        state = path([walkToGate[4], [gate, fy, escalator[0][2]], escalator[0]], (ph - 38) / 6);
      else if (ph < 60) {
        state = path(escalator, (ph - 44) / 16);
        state.walk = 0.045;
      } else if (ph < 72)
        state = path([escalator[1], [-5.2, py, 7.59 + offset], waiting], (ph - 60) / 12);
      else state = at(...waiting, Math.PI, 0.015);
      if (!down) state.angle += Math.PI;
      return state;
    });
  }
  for (let i = 0; i < 10; i++) {
    let x = range(-14.7, 14.5),
      z = range(1.37, 3.02),
      offset = rand() * 6.28,
      travel = range(0.5, 2.6);
    person((t) => {
      const a = (t * 2 * Math.PI) / 48 + offset;
      return at(
        x + travel * Math.sin(a),
        hall + 0.032,
        z,
        Math.cos(a) > 0 ? Math.PI / 2 : -Math.PI / 2,
        Math.abs(Math.cos(a)) * 0.65,
      );
    });
  }
  // Waiting passengers step through the inner doors after the alighting wave clears.
  for (let i = 0; i < 24; i++) {
    const accessibleDoors = [-6.19 - 1.51, -6.19 + 1.47, 1.47, 6.19 - 1.51, 6.19 + 1.47];
    const baseX = accessibleDoors[i % accessibleDoors.length] * 1.37,
      delay = (Math.floor(i / 6) % 2) * 0.94 + (i % 3) * 0.11;
    const py = platform + 0.077,
      side = i % 2 ? 1 : -1,
      wait = [baseX + side * range(0.3, 0.85), py, range(6.67, 7.09)];
    const inside = [baseX, railLanding(), 5.09],
      edge = [baseX, py, 6.27],
      walkAway = [baseX + side * 0.43, py, 7.26];
    const mingle = [
      Math.max(-15.3, Math.min(15.3, baseX + side * range(1.4, 3.4))),
      py,
      range(7.69, 8.42),
    ];
    person((t) => {
      const ph = mod(t + (i >= 12 ? 48 : 0), 96),
        board = 17 + delay,
        leave = 60.0 + delay;
      if (ph < board) return at(...wait, Math.PI, 0);
      if (ph < board + 4.55) return path([wait, edge, inside], (ph - board) / 4.55);
      if (ph < leave) return { visible: false };
      if (ph < leave + 4.4) return path([inside, edge, walkAway], (ph - leave) / 4.4);
      if (ph < leave + 10.8) return path([walkAway, mingle], (ph - leave - 4.4) / 6.4);
      if (ph < 85.0 + delay) return at(...mingle, Math.PI + side * 0.65, 0);
      return path([mingle, wait], (ph - 85.0 - delay) / (11 - delay));
    });
  }
}
function railLanding() {
  return -7.435;
}
const transforms = new T.Object3D(),
  quat = new T.Quaternion(),
  up = new T.Vector3(0, 1, 0),
  aVec = new T.Vector3(),
  bVec = new T.Vector3(),
  col = new T.Color();
const parts = {};
export function buildPeople(scene) {
  pedestrianRoutes();
  const capsule = new T.SphereGeometry(1, 8, 6),
    coat = new T.CylinderGeometry(0.84, 1, 1, 9),
    box = new T.BoxGeometry(1, 1, 1);
  const parasol = new T.ConeGeometry(1, 1, 10, 1, false);
  const geometries = {
    body: coat,
    shoulder: capsule,
    head: capsule,
    hair: capsule,
    shoe: capsule,
    limb: capsule,
    hand: capsule,
    bag: box,
    nose: capsule,
    scarf: coat,
    collar: box,
    fringe: capsule,
    canopy: parasol,
    shaft: coat,
  };
  const mat = new T.MeshStandardMaterial({ roughness: 0.94 });
  for (const [key, g] of Object.entries(geometries)) {
    let mesh = new T.InstancedMesh(
      g,
      mat,
      crowd.length * (key === 'limb' ? 8 : key === 'hand' || key === 'shoe' ? 2 : 1),
    );
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parts[key] = { mesh, count: 0 };
    scene.add(mesh);
  }
}
function emit(key, x, y, z, sx, sy, sz, angle, color, q) {
  const { mesh, count } = parts[key];
  transforms.position.set(x, y, z);
  transforms.scale.set(sx, sy, sz);
  if (q) transforms.quaternion.copy(q);
  else transforms.rotation.set(0, angle, 0);
  transforms.updateMatrix();
  mesh.setMatrixAt(count, transforms.matrix);
  mesh.setColorAt(count, col.set(color));
  parts[key].count++;
}
export function updatePeople(t) {
  const commuters = [];
  Object.values(parts).forEach((p) => (p.count = 0));
  for (const p of crowd) {
    const m = p.motion(t);
    if (!m.visible) continue;
    if (Math.abs(m.y - hall) < 0.18) commuters.push(m);
    const s = p.scale,
      A = m.angle,
      ca = Math.cos(A),
      sa = Math.sin(A),
      step = Math.sin(t * Math.PI * 2 * 1.125 + p.phase) * m.walk;
    const pt = (x, y, z) => [m.x + s * (x * ca + z * sa), m.y + s * y, m.z + s * (z * ca - x * sa)];
    const piece = (key, x, y, z, w, h, d, color) =>
      emit(key, ...pt(x, y, z), w * s, h * s, d * s, A, color);
    const bone = (v1, v2, r, color) => {
      aVec.set(...pt(...v1));
      bVec.set(...pt(...v2)).sub(aVec);
      const len = bVec.length();
      quat.setFromUnitVectors(up, bVec.normalize());
      aVec.addScaledVector(bVec, len / 2);
      emit('limb', aVec.x, aVec.y, aVec.z, r * s, len * 0.555, r * s, 0, color, quat);
    };
    const bob = Math.abs(step) * 0.028;
    piece(
      'body',
      0,
      (p.longCoat ? 0.838 : 0.91) + bob,
      0,
      p.longCoat ? 0.229 : 0.215,
      p.longCoat ? 0.66 : 0.51,
      0.148,
      p.coat,
    );
    piece('shoulder', 0, 1.135 + bob, 0, 0.246, 0.108, 0.152, p.coat);
    piece('head', 0, 1.368 + bob, 0.004, 0.127, 0.163, 0.123, p.skin);
    piece(
      'hair',
      0,
      1.46 + bob,
      -0.015,
      0.131,
      p.hat ? 0.099 : 0.087,
      0.126,
      p.hat ? p.coat : p.hair,
    );
    piece('nose', 0, 1.358 + bob, 0.117, 0.032, 0.038, 0.038, p.skin);
    if (p.longHair) piece('fringe', 0, 1.33 + bob, -0.089, 0.129, 0.157, 0.063, p.hair);
    if (p.scarf) {
      piece('scarf', 0, 1.214 + bob, 0, 0.117, 0.089, 0.116, p.legs);
      piece('collar', 0.068, 1.087 + bob, 0.122, 0.082, 0.196, 0.039, p.legs);
    }
    if (p.umbrella) {
      piece('canopy', 0.16, 1.91 + bob, 0.04, 0.56, 0.255, 0.56, p.coat);
      piece('shaft', 0.16, 1.43 + bob, 0.04, 0.01, 0.86, 0.01, '#9d9e94');
    }
    for (const side of [-1, 1]) {
      const sw = side * step,
        hip = [side * 0.107, 0.72 + bob, 0],
        knee = [side * 0.11, 0.391, sw * 0.13 + 0.02],
        ankle = [side * 0.115, 0.105, sw * 0.21];
      bone(hip, knee, 0.091, p.legs);
      bone(knee, ankle, 0.069, p.legs);
      piece('shoe', ankle[0], 0.069, ankle[2] + 0.052, 0.081, 0.073, 0.135, '#303331');
      const sh = [side * 0.205, 1.125 + bob, 0],
        el = [side * 0.256, 0.921 + bob, -sw * 0.11 - 0.02],
        ha = [side * 0.255, 0.735 + bob, -sw * 0.17 + 0.045];
      bone(sh, el, 0.084, p.coat);
      bone(el, ha, 0.067, p.coat);
      piece('hand', ...ha, 0.051, 0.064, 0.049, p.skin);
    }
    if (p.bag) piece('bag', 0.25, 0.64 + bob, 0.035, 0.115, 0.235, 0.26, p.hair);
  }
  updateGates(commuters);
  for (const { mesh, count } of Object.values(parts)) {
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}
