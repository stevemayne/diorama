import { T, canvas, range, rand, pick, lit, metal, solid, glow, sign } from './engine.js';

// Painted glazing is generated at pane resolution. The mottled reflections and
// drawn interior frames survive downsampling when a whole window is only 8 px tall.
const materials = new Map(),
  plane = new T.PlaneGeometry(1, 1);
export function glaze(b, x, y, z, w, h, kind, variant, angle = 0) {
  const key = kind + variant;
  if (!materials.has(key)) {
    const map = canvas(192, 192, (c, W, H) => {
      const night = kind === 'night',
        warm = kind === 'warm' || kind === 'shop',
        vehicle = kind === 'transit',
        car = kind === 'auto';
      const palettes = night
        ? ['#384348', '#253134', '#596566']
        : warm
          ? ['#ffcf7a', '#79664e', '#e5a051']
          : car
            ? ['#3b464b', '#19272c', '#6f7a79']
            : ['#d6ceac', '#585e52', '#b3a77e'];
      const grad = c.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, palettes[1]);
      grad.addColorStop(0.2, palettes[0]);
      grad.addColorStop(1, palettes[2]);
      c.fillStyle = grad;
      c.fillRect(0, 0, W, H);
      if (vehicle) {
        c.fillStyle = '#6d6c57';
        c.fillRect(0, 18, W, 6);
        c.fillStyle = '#eee1b7';
        c.fillRect(0, 22, W, 3);
        c.fillStyle = '#7a7761';
        c.fillRect(28, 33, 43, 69);
        c.fillStyle = '#787863';
        c.fillRect(92, 33, 73, 69);
        c.fillStyle = '#99927a';
        c.fillRect(94, 36, 62, 62);
        for (let j = 0; j < 3; j++) {
          let px = range(0, 190),
            hh = range(95, 135);
          c.fillStyle = pick(['#5f5c4c', '#575847', '#6c624e', '#434a42']);
          c.beginPath();
          c.ellipse(px, hh + 50, 25, 38, 0, 0, 7);
          c.fill();
          c.fillStyle = pick(['#8c8068', '#746c59', '#a38e71']);
          c.beginPath();
          c.ellipse(px, hh + 9, 12, 18, range(-0.2, 0.2), 0, 7);
          c.fill();
          c.fillStyle = '#5b5749';
          c.beginPath();
          c.ellipse(px, hh + 2, 12, 12, -0.2, Math.PI, 2 * Math.PI);
          c.fill();
        }
        c.fillStyle = '#9d9673';
        c.fillRect(variant % 2 ? 35 : 144, 2, 3, H);
      } else if (kind === 'shop') {
        c.fillStyle = '#443b2f';
        c.fillRect(0, 18, 192, 9);
        c.fillStyle = '#e3b471';
        c.fillRect(0, 24, 192, 3);
        for (let j = 0; j < 3; j++) {
          const yy = 84 + 42 * j;
          for (let k = 0; k < 13; k++) {
            const h = range(9, 28);
            c.fillStyle = pick(['#9b744b', '#5b5946', '#78503c', '#ba8654', '#b5a079']);
            c.fillRect(k * 15 + 1, yy - h, range(6, 14), h);
          }
          c.fillStyle = '#6a5036';
          c.fillRect(0, yy, 192, 5);
        }
      } else if (warm) {
        c.fillStyle = '#b18656';
        c.fillRect(105, 42, 47, 45);
        c.fillStyle = '#ab7b4b';
        c.fillRect(109, 46, 39, 37);
        for (let i = 0; i < 10; i++) {
          c.fillStyle = i % 2 ? '#c39a62' : '#d1a870';
          c.beginPath();
          c.moveTo(i * 4 - 2, 0);
          c.lineTo(i * 3, 148);
          c.lineTo(i * 3 + 3, 192);
          c.lineTo(i * 4 + 4, 0);
          c.fill();
        }
        if (variant % 2) {
          c.fillStyle = '#805e3e';
          c.fillRect(110, 157, 57, 35);
          c.fillRect(143, 123, 4, 36);
          c.fillStyle = '#f6c875';
          c.beginPath();
          c.moveTo(127, 129);
          c.lineTo(139, 105);
          c.lineTo(151, 105);
          c.lineTo(163, 129);
          c.fill();
        }
      } else {
        for (let i = 0; i < 12; i++) {
          c.fillStyle = pick(['#82939322', '#16222655', '#a5a59915']);
          c.fillRect(i * 19 - 31, range(35, 83), range(14, 42), range(40, 90));
        }
      }
      const reflection = c.createLinearGradient(0, 0, 190, 125);
      reflection.addColorStop(0, '#c8d6d720');
      reflection.addColorStop(0.4, '#e9ece502');
      reflection.addColorStop(0.42, '#d8e2de22');
      reflection.addColorStop(0.6, '#c6d0c905');
      reflection.addColorStop(1, '#26383b22');
      c.fillStyle = reflection;
      c.fillRect(0, 0, W, H);
      for (let j = 0; j < 1700; j++) {
        c.fillStyle = rand() < 0.5 ? '#ffffff08' : '#00000008';
        c.fillRect(rand() * W, rand() * H, 1, range(1, 4));
      }
      const shade = c.createRadialGradient(90, 89, 50, 96, 89, 131);
      shade.addColorStop(0, '#12161400');
      shade.addColorStop(1, '#15181177');
      c.fillStyle = shade;
      c.fillRect(0, 0, W, H);
    });
    const mat = new T.MeshStandardMaterial({
      map,
      vertexColors: true,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity:
        kind === 'warm' ? 1.14 : kind === 'shop' ? 1.24 : kind === 'transit' ? 0.76 : 0.16,
      roughness: 0.37,
      metalness: 0.1,
    });
    materials.set(key, mat);
  }
  b.add(plane, x, y, z, w, h, 1, 0xffffff, materials.get(key), [0, angle, 0]);
}
export function roadSkin(b) {
  const map = canvas(2048, 512, (c, W, H) => {
    c.fillStyle = '#303637';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 115000; i++) {
      const a = rand();
      c.fillStyle = a > 0.55 ? '#b6b4aa18' : '#080f1240';
      c.fillRect(rand() * W, rand() * H, range(0.6, 3), range(0.5, 2));
    }
    for (let j = 0; j < 4; j++) {
      const y = [105, 183, 317, 416][j],
        g = c.createLinearGradient(0, y - 37, 0, y + 37);
      g.addColorStop(0, '#10131400');
      g.addColorStop(0.5, '#12151665');
      g.addColorStop(1, '#10131400');
      c.fillStyle = g;
      c.fillRect(0, y - 37, W, 74);
    }
    // Broken reflections follow the road camber, fading away from a shop or lamp.
    for (let j = 0; j < 17; j++) {
      const x = ((j + 0.5) * W) / 17 + range(-22, 22),
        power = range(0.3, 0.71),
        size = range(20, 53);
      for (let k = 0; k < 330; k++) {
        const y = rand() * H,
          reach = 1 - y / H,
          xx =
            x +
            Math.sin(y * 0.027 + j) * 4 +
            (rand() + rand() + rand() - 1.5) * size * (1 + (0.8 * y) / H),
          alpha = reach * rand() * power;
        c.fillStyle = 'rgba(230,167,84,' + alpha + ')';
        c.fillRect(xx, y, range(0.7, 9), range(0.5, 1.95));
      }
    }
    for (let j = 0; j < 110; j++) {
      let x = rand() * W,
        y = rand() * H;
      c.strokeStyle = '#0f191936';
      c.lineWidth = range(0.4, 1.3);
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += range(1, 10);
        y += range(-4, 4);
        c.lineTo(x, y);
      }
      c.stroke();
    }
  });
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: 0.32,
    metalness: 0.19,
    emissiveMap: map,
    emissive: '#a99374',
    emissiveIntensity: 0.13,
  });
  b.add(plane, 0, 0.225, 1.0, 34.05, 5.92, 1, 0xffffff, mat, [-Math.PI / 2, 0, 0]);
}
export function spill(b, x, y, z, w, d, color) {
  glow(b, x, y, z, w, d, color, true);
}
