import { addDetail, streetFurniture, serviceElevation } from './detail.js';
import { optics } from './optics.js';
import { T, lengthScale, Batch, canvas, haloMap } from './engine.js';
import { buildStation, updateSteps } from './station.js';
import { buildStreet, signals } from './street.js';
import { buildVehicles, updateVehicles } from './vehicles.js';
import { buildPeople, updatePeople } from './people.js';
const $ = (id) => document.getElementById(id),
  stage = $('stage'),
  view = $('world');
const paths = {
  play: '<path d="m7 4 9 6-9 6Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 4v12m6-12v12" stroke-width="2.6"/>',
  minus: '<path d="M4 10h12"/>',
  plus: '<path d="M4 10h12m-6-6v12"/>',
  home: '<path d="m3 7 7-4 7 4v7l-7 4-7-4z M3 7l7 4 7-4m-7 4v7"/>',
};
function icon(id, name) {
  $(id).innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true">' + paths[name] + '</svg>';
}
icon('play', 'pause');
['minus', 'plus', 'home'].forEach((id) => icon(id, id));
const notes = $('notebook');
$('notes').onclick = () => notes.showModal();
notes.onclick = (e) => {
  if (
    e.target === notes &&
    !(
      e.clientX >= notes.getBoundingClientRect().left &&
      e.clientX <= notes.getBoundingClientRect().right &&
      e.clientY >= notes.getBoundingClientRect().top &&
      e.clientY <= notes.getBoundingClientRect().bottom
    )
  )
    notes.close();
};
const levels = [
  ['Overview', -3.82, 1],
  ['Street level', 2.0, 1.52],
  ['Ticket hall', -2.2, 1.77],
  ['Upper platform', -6.7, 1.76],
  ['Deep line', -10.85, 1.82],
];
const homeAngle = 0.48,
  homePitch = 0.327;
let angle = homeAngle,
  pitch = homePitch,
  zoom = 1,
  aimY = levels[0][1],
  aimX = 0,
  aimZ = 0,
  wantedAngle = angle,
  wantedPitch = pitch,
  wantedZoom = 1,
  wantedY = aimY,
  wantedX = 0,
  wantedZ = 0,
  lastInput = performance.now() + 5500,
  selected = 0,
  paused = false;
function interact() {
  lastInput = performance.now();
}
function choose(i) {
  selected = i;
  document.body.classList.toggle('focused', i !== 0);
  const l = levels[i];
  wantedY = l[1];
  wantedZoom = l[2];
  wantedAngle =
    angle +
    Math.atan2(
      Math.sin((i === 4 ? 0.72 : homeAngle) - angle),
      Math.cos((i === 4 ? 0.72 : homeAngle) - angle),
    );
  wantedPitch = i === 0 ? homePitch : i === 1 ? 0.38 : i === 4 ? 0.13 : 0.11;
  wantedZ = i === 0 ? 0 : i === 1 ? 0.7 : 4.5;
  wantedX = i === 4 ? 8 : 0;
  interact();
  [...$('levels').children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
}
levels.forEach(([label], i) => {
  const b = document.createElement('button');
  b.className = 'level';
  b.innerHTML = '<i aria-hidden="true"></i>' + label;
  b.setAttribute('aria-pressed', String(i === 0));
  b.onclick = () => choose(i);
  $('levels').append(b);
});
$('home').onclick = () => choose(0);
function setZoom(f) {
  wantedZoom = T.MathUtils.clamp(wantedZoom * f, 0.6, 3.3);
  interact();
}
$('plus').onclick = () => setZoom(1.22);
$('minus').onclick = () => setZoom(1 / 1.22);
function pause() {
  paused = !paused;
  document.body.classList.toggle('paused', paused);
  $('status').textContent = paused ? 'Simulation paused' : 'Simulation live';
  icon('play', paused ? 'play' : 'pause');
  $('play').setAttribute('aria-label', paused ? 'Play simulation' : 'Pause simulation');
  $('play').title = $('play').getAttribute('aria-label');
}
$('play').onclick = pause;
const pointers = new Map();
view.addEventListener('pointerdown', (e) => {
  view.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  interact();
});
view.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  const old = pointers.get(e.pointerId),
    now = [e.clientX, e.clientY];
  if (pointers.size === 1) {
    wantedAngle -= (now[0] - old[0]) * 0.006;
    wantedPitch = T.MathUtils.clamp(wantedPitch + (now[1] - old[1]) * 0.003, -0.14, 1.12);
  } else {
    const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
    const dist = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]);
    if (dist(old) > 3) setZoom(dist(now) / dist(old));
  }
  pointers.set(e.pointerId, now);
  interact();
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
  view.addEventListener(ev, (e) => {
    pointers.delete(e.pointerId);
    interact();
  });
view.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    setZoom(Math.exp(-T.MathUtils.clamp(e.deltaY * (e.deltaMode ? 15 : 1), -100, 100) * 0.002));
  },
  { passive: false },
);
view.addEventListener('keydown', (e) => {
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', 'Home', ' '];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  interact();
  if (e.key === 'ArrowLeft') wantedAngle -= 0.15;
  if (e.key === 'ArrowRight') wantedAngle += 0.15;
  if (e.key === 'ArrowUp') wantedPitch = Math.min(1.12, wantedPitch + 0.08);
  if (e.key === 'ArrowDown') wantedPitch = Math.max(-0.14, wantedPitch - 0.08);
  if (e.key === '+' || e.key === '=') setZoom(1.16);
  if (e.key === '-') setZoom(1 / 1.16);
  if (e.key === 'Home') choose(0);
  if (e.key === ' ') pause();
});
function run() {
  const renderer = new T.WebGLRenderer({
    canvas: view,
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.85));
  renderer.setClearColor(0x101314, 0);
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 260);
  // Generated studio sky provides soft reflected buildings and coloured highlights on painted metal.
  const env = canvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#73879b');
    g.addColorStop(0.46, '#798085');
    g.addColorStop(0.59, '#46413b');
    g.addColorStop(1, '#2f2b28');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (const [x, y, ww, hh, col] of [
      [38, 90, 46, 13, '#f5c797'],
      [185, 91, 73, 22, '#c1d2d5'],
      [320, 95, 48, 16, '#c99f78'],
      [428, 83, 33, 19, '#b5c1ca'],
    ]) {
      c.fillStyle = col;
      c.fillRect(x, y, ww, hh);
    }
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 0.28;
  scene.add(new T.HemisphereLight('#b7c8d6', '#736451', 0.43));
  const moon = new T.DirectionalLight('#e8d6bb', 0.99);
  moon.position.set(-17, 29, 23);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, {
    left: -26,
    right: 26,
    top: 23,
    bottom: -23,
    near: 0.1,
    far: 95,
  });
  moon.shadow.normalBias = 0.028;
  moon.shadow.bias = -0.00045;
  scene.add(moon);
  const rim = new T.DirectionalLight('#8ca9c4', 0.9);
  rim.position.set(14, 14, -16);
  scene.add(rim);
  const point = (x, y, z, color, power, dist) => {
    const l = new T.PointLight(color, power, dist, 2);
    l.position.set(x * lengthScale, y, z);
    scene.add(l);
  };
  for (const [x, z, dir] of [
    [-11.52, -1.19, 1],
    [-4.32, 3.42, -1],
    [7.53, -1.17, 1],
    [15.83, 3.41, -1],
  ]) {
    const lamp = new T.SpotLight('#ffb56d', 83, 11, 1.07, 0.75, 2);
    lamp.position.set(x * lengthScale, 4.57, z);
    lamp.target.position.set(x * lengthScale, 0.22, z + dir * 0.62);
    scene.add(lamp, lamp.target);
    point(x, 3.47, z, '#ffb876', 9.5, 8);
  }
  for (const x of [-11, 0.8, 11.5]) {
    point(x, -0.84, 6.1, '#caeeff', 23, 9);
    point(x, -4.91, 6.83, '#b1dcf7', 26, 9);
  }
  point(13.15, -10.1, 5, '#f4c797', 23, 8);
  const world = new T.Group();
  world.scale.x = lengthScale;
  scene.add(world);
  const b = new Batch();
  buildStation(b);
  buildStreet(b);
  addDetail(b);
  streetFurniture(b);
  serviceElevation(b);
  world.add(b.finish());
  buildVehicles(world);
  buildPeople(world);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(57, 37),
    new T.MeshBasicMaterial({
      map: haloMap,
      color: 0x000000,
      transparent: true,
      opacity: 0.79,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -15.2;
  scene.add(shadow);
  const lens = optics(renderer);
  let width = 1,
    height = 1,
    fit = 1,
    mobile = false;
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    mobile = width < 650;
    renderer.setSize(width, height, false);
    lens.resize(width, height);
    camera.aspect = width / height;
    fit = Math.max(mobile ? 37 : 40.2, (mobile ? 47 : 48) / camera.aspect);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  let time = 11.6,
    prev = 0,
    previousText = '',
    frame = 0;
  function draw(now) {
    const dt = prev ? Math.min(0.15, (now - prev) / 1000) : 0;
    prev = now;
    if (!paused && !notes.open) {
      time += dt;
      if (!pointers.size && now - lastInput > 4800) wantedAngle += 0.015 * dt;
    }
    const mix = 1 - Math.exp(-dt * 8.8);
    angle += (wantedAngle - angle) * mix;
    pitch += (wantedPitch - pitch) * mix;
    zoom += (wantedZoom - zoom) * mix;
    aimY += (wantedY - aimY) * mix;
    aimX += (wantedX - aimX) * mix;
    aimZ += (wantedZ - aimZ) * mix;
    const range = fit / (2 * Math.tan(Math.PI / 12) * zoom),
      cp = Math.cos(pitch);
    camera.position.set(
      aimX + Math.sin(angle) * cp * range,
      aimY + Math.sin(pitch) * range,
      aimZ + Math.cos(angle) * cp * range,
    );
    camera.lookAt(aimX, aimY, aimZ);
    camera.setViewOffset(
      width,
      height,
      mobile ? 0 : -width * 0.015,
      mobile ? -height * 0.003 : -height * 0.008,
      width,
      height,
    );
    updateVehicles(time, signals);
    updateSteps(time);
    updatePeople(time);
    if (frame % 8 === 0) {
      const deg = ((Math.round((angle * 180) / Math.PI) % 360) + 360) % 360;
      $('bearing').textContent = String(deg).padStart(3, '0') + '°';
      $('needle').style.transform = 'rotate(' + -deg + 'deg)';
      const min = Math.floor(time / 60) % 60,
        hr = (21 + Math.floor((48 + min) / 60)) % 24;
      const str = String(hr).padStart(2, '0') + ':' + String((48 + min) % 60).padStart(2, '0');
      if (str !== previousText) {
        $('time').textContent = str;
        previousText = str;
      }
    }
    lens.draw(scene, camera);
    if (!frame) $('loading').hidden = true;
    frame++;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
try {
  run();
} catch (error) {
  $('loading').textContent = 'The 3D view needs WebGL 2. Enable hardware acceleration and reload.';
  console.error(error);
}
