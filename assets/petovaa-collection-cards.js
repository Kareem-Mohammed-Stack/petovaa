/*
 * Petovaa — animated collection cards
 * Six painted 3D dioramas (toys, grooming, feeding, beds, best sellers, new
 * arrivals) drawn by ONE shared WebGL renderer and copied into a 2D canvas on
 * each card. Only cards that are on screen are animated.
 */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
let THREE;

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* Seeded random, so every visit paints the same picture. */
function seeded(seed) {
  let s = seed >>> 0 || 1;
  return (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
  };
}

/* ---------------------------------------------------------------- colour */
const hexToRgb = (hex) => {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a, b, t) => {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('');
};
const rgba = (hex, a) => `rgba(${hexToRgb(hex).join(',')},${a})`;

function makePalette(navy, orange) {
  return {
    navy,
    orange,
    navyDeep: mix(navy, '#000000', 0.45),
    navySoft: mix(navy, '#4f86d9', 0.38),
    orangeDeep: mix(orange, '#7a2800', 0.38),
    peach: mix(orange, '#ffffff', 0.62),
    apricot: mix(orange, '#ffffff', 0.3),
    cream: '#fff4e6',
    sand: '#efd3b0',
    gold: mix(orange, '#ffd84d', 0.6),
    white: '#ffffff',
    sky: mix(navy, '#9fd8ff', 0.75),
    kibble: mix(orange, '#4a2008', 0.58),
  };
}

/* --------------------------------------------------------- painted canvas */
function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function brush(ctx, x, y, len, wid, angle, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineCap = 'round';
  /* a stroke is a bundle of thin bristle lines */
  for (let i = -2; i <= 2; i++) {
    ctx.lineWidth = wid / 4;
    ctx.beginPath();
    ctx.moveTo(-len / 2 + Math.abs(i) * 2, (i * wid) / 5);
    ctx.quadraticCurveTo(0, (i * wid) / 5 - wid * 0.35, len / 2 - Math.abs(i) * 3, (i * wid) / 5);
    ctx.stroke();
  }
  ctx.restore();
}

function grain(ctx, w, h, amount, rnd) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/* Brush strokes and grain are painted once, then glazed over every colour. */
let glaze;
function brushGlaze() {
  if (glaze) return glaze;
  const [c, ctx] = canvas2d(256, 256);
  const rnd = seeded(7);
  for (let i = 0; i < 190; i++) {
    const x = rnd(0, 256);
    const y = rnd(0, 256);
    const len = rnd(18, 60);
    const wid = rnd(6, 16);
    const ang = rnd(-0.5, 0.5);
    const col = rnd() > 0.5 ? '#fff2dc' : '#02102b';
    const a = rnd(0.03, 0.085);
    /* repeat strokes that cross an edge, so the texture tiles without seams */
    const xs = [0, x < len ? 256 : null, x > 256 - len ? -256 : null];
    const ys = [0, y < len ? 256 : null, y > 256 - len ? -256 : null];
    for (const ox of xs) for (const oy of ys) if (ox !== null && oy !== null) brush(ctx, x + ox, y + oy, len, wid, ang, col, a);
  }
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.09)';
    ctx.fillRect(rnd(0, 255), rnd(0, 255), 1.5, 1.5);
  }
  glaze = c;
  return c;
}

function paintSurface(color, extra) {
  const [c, ctx] = canvas2d(256, 256);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);
  ctx.drawImage(brushGlaze(), 0, 0);
  if (extra) {
    extra(ctx, 256, 256);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(brushGlaze(), 0, 0);
  }
  return c;
}

/* ---------------------------------------------------------------- toolkit */
function makeKit(pal, seed) {
  const rnd = seeded(seed);
  const textures = new Map();

  const texture = (canvas, repeat = true) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };

  const paintMat = (color, opts = {}) => {
    const { extra, repeat, ...rest } = opts;
    let map = extra || repeat ? null : textures.get(color);
    if (!map) {
      map = texture(paintSurface(color, extra));
      if (repeat) map.repeat.set(repeat[0], repeat[1]);
      if (!extra && !repeat) textures.set(color, map);
    }
    return new THREE.MeshStandardMaterial({
      map,
      roughness: 0.6,
      metalness: 0.02,
      emissive: new THREE.Color(color),
      emissiveIntensity: 0.07,
      ...rest,
    });
  };

  const mesh = (geo, mat, parent, pos, scale, rot) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos);
    if (scale) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
    if (rot) m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  };

  const group = (parent, pos) => {
    const g = new THREE.Group();
    if (pos) g.position.set(...pos);
    if (parent) parent.add(g);
    return g;
  };

  const sphere = (r, d = 28) => new THREE.SphereGeometry(r, d, Math.round(d * 0.75));
  const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 16);
  const cyl = (rt, rb, h, s = 36, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
  const torus = (R, r, arc = TAU) => new THREE.TorusGeometry(R, r, 18, 64, arc);
  const lathe = (pts, s = 48) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), s);

  function extrude(shape, depth, bevel) {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 20,
    });
    g.center();
    return g;
  }

  function roundedBox(w, h, d, r) {
    const b = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
    const x = w / 2 - b;
    const y = h / 2 - b;
    const s = new THREE.Shape();
    s.moveTo(-x, -y);
    s.lineTo(x, -y);
    s.lineTo(x, y);
    s.lineTo(-x, y);
    s.closePath();
    return extrude(s, d - b * 2, b);
  }

  function starShape(points, outer, inner) {
    const s = new THREE.Shape();
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * TAU + Math.PI / 2;
      const r = i % 2 ? inner : outer;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return s;
  }

  /* soft round glow and four-point sparkle sprites */
  const glowCanvas = (() => {
    const [c, ctx] = canvas2d(128, 128);
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return c;
  })();
  const glowTex = texture(glowCanvas, false);
  const sparkTex = (() => {
    const [c, ctx] = canvas2d(128, 128);
    ctx.drawImage(glowCanvas, 32, 32, 64, 64);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(64, 2);
    ctx.quadraticCurveTo(69, 59, 126, 64);
    ctx.quadraticCurveTo(69, 69, 64, 126);
    ctx.quadraticCurveTo(59, 69, 2, 64);
    ctx.quadraticCurveTo(59, 59, 64, 2);
    ctx.fill();
    return texture(c, false);
  })();

  const sprite = (map, color, size, parent, pos, opacity = 1, additive = true) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      })
    );
    s.scale.setScalar(size);
    s.position.set(...pos);
    parent.add(s);
    return s;
  };

  /* many copies of one shape in a single draw call */
  function scatter(parent, geo, mat, items) {
    const inst = new THREE.InstancedMesh(geo, mat, items.length);
    const o = new THREE.Object3D();
    items.forEach(({ pos, scale = [1, 1, 1], rot = [0, 0, 0] }, i) => {
      o.position.set(...pos);
      o.scale.set(...scale);
      o.rotation.set(...rot);
      o.updateMatrix();
      inst.setMatrixAt(i, o.matrix);
    });
    inst.castShadow = true;
    inst.receiveShadow = true;
    parent.add(inst);
    return inst;
  }

  /* white texture that fades to black, for soft light beams */
  const fadeTex = (() => {
    const [c, ctx] = canvas2d(4, 128);
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#000');
    g.addColorStop(0.75, '#999');
    g.addColorStop(1, '#fff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 128);
    return texture(c, false);
  })();
  const beamMat = (color, opacity) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color), map: fadeTex, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

  function bone(mat, size = 1) {
    const g = new THREE.Group();
    mesh(capsule(0.11, 0.55), mat, g, null, null, [0, 0, Math.PI / 2]);
    for (const x of [-0.36, 0.36]) for (const y of [-0.13, 0.13]) mesh(sphere(0.17, 20), mat, g, [x, y, 0]);
    g.scale.setScalar(size);
    return g;
  }

  function paw(mat, size = 1) {
    const g = new THREE.Group();
    mesh(sphere(0.2, 20), mat, g, [0, -0.06, 0], [1.15, 0.95, 0.5]);
    [[-0.25, 0.14], [-0.095, 0.27], [0.095, 0.27], [0.25, 0.14]].forEach(([x, y]) =>
      mesh(sphere(0.085, 16), mat, g, [x, y, 0], [1, 1.2, 0.6])
    );
    g.scale.setScalar(size);
    return g;
  }

  function ball(base, line, r) {
    const mat = paintMat(base, {
      extra: (ctx, w, h) => {
        ctx.strokeStyle = line;
        ctx.lineWidth = 11;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const y = h / 2 + Math.sin((x / w) * TAU * 2) * h * 0.24;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      },
    });
    return new THREE.Mesh(sphere(r, 40), mat);
  }

  return { rnd, texture, paintMat, mesh, scatter, beamMat, group, sphere, capsule, cyl, torus, lathe, extrude, roundedBox, starShape, glowTex, sparkTex, sprite, bone, paw, ball, pal };
}

/* ------------------------------------------------- shared stage and light */
const THEMES = {
  toys: { sky: (p) => [p.navyDeep, p.navy, p.navySoft], glow: (p) => p.orange, plinth: (p) => p.navySoft, seed: 11 },
  grooming: { sky: (p) => [mix(p.sky, p.navy, 0.35), p.sky, p.cream], glow: (p) => p.white, plinth: (p) => p.cream, seed: 23 },
  feeding: { sky: (p) => [p.orangeDeep, p.orange, p.apricot], glow: (p) => p.cream, plinth: (p) => p.navy, seed: 37 },
  beds: { sky: (p) => [mix(p.navyDeep, '#000000', 0.2), p.navy, mix(p.navy, '#8d5bb0', 0.45)], glow: (p) => p.apricot, plinth: (p) => mix(p.navy, '#a77bc4', 0.35), seed: 41 },
  bestsellers: { sky: (p) => [p.navyDeep, p.navy, mix(p.navy, p.orange, 0.5)], glow: (p) => p.gold, plinth: (p) => p.navyDeep, seed: 53 },
  new: { sky: (p) => [p.orange, p.apricot, p.cream], glow: (p) => p.white, plinth: (p) => p.navy, seed: 67 },
};

function paintBackdrop(kit, theme, aspect, wide) {
  const pal = kit.pal;
  const w = Math.round(aspect >= 1 ? 640 : 640 * aspect);
  const h = Math.round(aspect >= 1 ? 640 / aspect : 640);
  const [c, ctx] = canvas2d(w, h);
  const [top, mid, low] = theme.sky(pal);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const gx = wide ? w * 0.68 : w * 0.5;
  const halo = ctx.createRadialGradient(gx, h * 0.42, 0, gx, h * 0.42, Math.max(w, h) * 0.5);
  halo.addColorStop(0, rgba(theme.glow(pal), 0.85));
  halo.addColorStop(0.45, rgba(theme.glow(pal), 0.28));
  halo.addColorStop(1, rgba(theme.glow(pal), 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  /* swirling brush strokes around the halo */
  const rnd = kit.rnd;
  for (let i = 0; i < 520; i++) {
    const x = rnd(0, w);
    const y = rnd(0, h);
    const around = Math.atan2(y - h * 0.42, x - gx) + Math.PI / 2;
    const t = y / h;
    const base = t < 0.5 ? mix(top, mid, t * 2) : mix(mid, low, t * 2 - 1);
    const col = rnd() > 0.45 ? mix(base, theme.glow(pal), rnd(0.2, 0.6)) : mix(base, pal.navyDeep, rnd(0.2, 0.5));
    brush(ctx, x, y, rnd(24, 90), rnd(6, 20), around + rnd(-0.25, 0.25), col, rnd(0.08, 0.2));
  }
  grain(ctx, w, h, 18, rnd);
  return kit.texture(c, false);
}

function buildStage(kit, theme, wide) {
  const { pal, mesh, lathe, paintMat, sprite, glowTex, rnd } = kit;
  const scene = new THREE.Scene();

  scene.add(new THREE.HemisphereLight(0xfff6ea, new THREE.Color(pal.navy), 1.5));
  const key = new THREE.DirectionalLight(0xfff0dd, 2.1);
  key.position.set(-2.6, 5, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 14 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(pal.orange), 1.6);
  rim.position.set(3.4, 2.2, -2.5);
  scene.add(rim);

  /* painted plinth */
  const R = 1.72;
  const plinth = mesh(
    lathe([[0, -0.32], [R - 0.12, -0.32], [R - 0.02, -0.26], [R, -0.14], [R - 0.03, -0.04], [R - 0.12, 0], [0, 0]], 72),
    paintMat(theme.plinth(pal), { repeat: [4, 1] }),
    scene
  );
  plinth.scale.set(wide ? 1.2 : 0.94, 1, 0.82);
  const trim = mesh(new THREE.TorusGeometry(R - 0.015, 0.022, 8, 96), paintMat(pal.orange), scene, [0, -0.15, 0], null, [Math.PI / 2, 0, 0]);
  trim.scale.set(plinth.scale.x * 1.005, plinth.scale.z * 1.005, 1);

  /* drifting bokeh */
  const motes = [];
  for (let i = 0; i < 14; i++) {
    const s = sprite(glowTex, i % 2 ? pal.cream : pal.apricot, rnd(0.08, 0.26), scene, [rnd(-2.8, 2.8), rnd(0.2, 3.4), rnd(-2.4, -0.6)], rnd(0.25, 0.6));
    motes.push({ s, y: s.position.y, x: s.position.x, p: rnd(0, TAU), v: rnd(0.2, 0.55) });
  }
  const drift = (t) =>
    motes.forEach((m) => {
      m.s.position.y = m.y + Math.sin(t * m.v + m.p) * 0.18;
      m.s.position.x = m.x + Math.cos(t * m.v * 0.7 + m.p) * 0.12;
    });

  return { scene, drift };
}

/* ----------------------------------------------------------------- scenes */
/* Each builder fills the scene and returns an update(t) function.
   `fit` is the height/width the camera must keep in view. */
const SCENES = {
  toys(kit, scene) {
    const { pal, mesh, group, sphere, cyl, torus, paintMat, ball, bone, paw } = kit;

    const tennis = ball(pal.orange, pal.cream, 0.5);
    tennis.castShadow = true;
    scene.add(tennis);

    const duck = group(scene, [0.74, 0.02, 0.2]);
    const yellow = paintMat(pal.gold);
    mesh(sphere(0.46), yellow, duck, [0, 0.36, 0], [1.1, 0.8, 0.92]);
    mesh(sphere(0.2), yellow, duck, [0.46, 0.5, 0], [1.2, 0.7, 0.75], [0, 0, 0.7]);
    const head = group(duck, [-0.22, 0.86, 0.05]);
    mesh(sphere(0.3), yellow, head);
    mesh(sphere(0.15), paintMat(pal.orange), head, [-0.25, -0.06, 0.14], [1.35, 0.5, 1]);
    for (const [x, z] of [[-0.2, 0.22], [0.03, 0.29]]) {
      mesh(sphere(0.047, 14), paintMat(pal.navyDeep, { roughness: 0.2 }), head, [x, 0.07, z]);
      mesh(sphere(0.015, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), head, [x - 0.015, 0.09, z + 0.042]);
    }
    const wing = mesh(sphere(0.22), yellow, duck, [0.08, 0.4, 0.4], [1.3, 0.75, 0.35]);
    duck.rotation.y = -0.12;

    const rope = group(scene, [-0.82, 1.4, -0.45]);
    const stripes = paintMat(pal.cream, {
      repeat: [10, 1],
      extra: (ctx) => {
        ctx.lineWidth = 40;
        [pal.navy, pal.orange, pal.navy].forEach((c, i) => {
          ctx.strokeStyle = c;
          for (const o of [-256, 0, 256]) {
            ctx.beginPath();
            ctx.moveTo(o + i * 85, 0);
            ctx.lineTo(o + i * 85 + 256, 256);
            ctx.stroke();
          }
        });
      },
    });
    mesh(torus(0.5, 0.14), stripes, rope);
    mesh(sphere(0.2), stripes, rope, [0, -0.52, 0], [1, 1.15, 1]);

    const chew = bone(paintMat(pal.cream), 0.95);
    chew.position.set(0.55, 1.95, -0.2);
    scene.add(chew);

    const prints = [
      [-0.9, 2.5, -0.5, pal.apricot, 0.55],
      [1.18, 1.25, -0.7, pal.cream, 0.45],
    ].map(([x, y, z, c, s]) => {
      const p = paw(paintMat(c), s);
      p.position.set(x, y, z);
      scene.add(p);
      return p;
    });
    mesh(cyl(0.24, 0.27, 0.13), paintMat(pal.cream), scene, [0.2, 0.07, 1.0]);
    mesh(cyl(0.18, 0.21, 0.12), paintMat(pal.orange), scene, [0.2, 0.19, 1.0]);

    return (t) => {
      const beat = (t * 0.85) % 1;
      const hop = 4 * beat * (1 - beat);
      const squash = Math.max(0, 1 - hop * 5);
      tennis.scale.set(1 + squash * 0.14, 1 - squash * 0.2, 1 + squash * 0.14);
      tennis.position.set(-0.48, 0.5 * (1 - squash * 0.2) + hop * 0.55, 0.62);
      tennis.rotation.set(t * 0.5, t * 0.9, 0.35);
      duck.rotation.z = Math.sin(t * 2.1) * 0.07;
      head.rotation.z = Math.sin(t * 2.1 + 0.8) * 0.1;
      wing.rotation.z = Math.max(0, Math.sin(t * 4.2)) * 0.28;
      rope.rotation.set(0.15, Math.sin(t * 0.7) * 0.7, Math.sin(t * 1.1) * 0.14);
      chew.position.y = 1.95 + Math.sin(t * 1.3) * 0.12;
      chew.rotation.set(Math.sin(t * 0.8) * 0.3, Math.sin(t * 0.55) * 0.75, -0.35);
      prints.forEach((p, i) => {
        p.position.y += Math.sin(t * 1.5 + i * 2.4) * 0.0016;
        p.rotation.z = Math.sin(t * 0.9 + i * 3) * 0.35;
      });
    };
  },

  grooming(kit, scene) {
    const { pal, mesh, group, sphere, capsule, cyl, lathe, torus, paintMat, paw, rnd, sprite, sparkTex } = kit;

    const tub = group(scene, [-0.12, 0, 0.18]);
    mesh(lathe([[0, 0.14], [0.62, 0.14], [0.84, 0.28], [0.98, 0.74], [0.9, 0.74], [0.78, 0.38], [0, 0.34]]), paintMat(pal.navy, { side: THREE.DoubleSide }), tub);
    mesh(torus(0.95, 0.065), paintMat(pal.orange), tub, [0, 0.75, 0], null, [Math.PI / 2, 0, 0]);
    for (const [x, z] of [[-0.55, 0.4], [0.55, 0.4], [-0.5, -0.4], [0.5, -0.4]]) mesh(sphere(0.13), paintMat(pal.gold), tub, [x, 0.12, z]);
    const foamMat = paintMat(pal.white, { roughness: 0.85, emissiveIntensity: 0.22 });
    const puffs = Array.from({ length: 46 }, () => {
      const a = rnd(0, TAU);
      const d = Math.sqrt(rnd()) * 0.76;
      const r = rnd(0.11, 0.24) * (1.2 - d * 0.45);
      return { pos: [Math.cos(a) * d, 0.68 + (1 - d) * 0.2 + rnd(-0.04, 0.07), Math.sin(a) * d], scale: [r, r, r] };
    });
    const foam = kit.scatter(tub, sphere(1, 16), foamMat, puffs);

    const bottle = group(scene, [1.05, 0, -0.4]);
    mesh(lathe([[0, 0], [0.3, 0], [0.34, 0.06], [0.34, 0.95], [0.28, 1.09], [0.12, 1.17], [0.12, 1.28], [0, 1.28]]), paintMat(pal.orange), bottle);
    mesh(cyl(0.352, 0.352, 0.48, 40, true), paintMat(pal.cream), bottle, [0, 0.55, 0]);
    const mark = paw(paintMat(pal.navy), 0.52);
    mark.position.set(0, 0.54, 0.36);
    bottle.add(mark);
    mesh(cyl(0.055, 0.055, 0.22), paintMat(pal.navy), bottle, [0, 1.38, 0]);
    mesh(capsule(0.065, 0.26), paintMat(pal.navy), bottle, [-0.11, 1.52, 0], null, [0, 0, Math.PI / 2]);
    bottle.rotation.y = -0.35;

    const comb = group(scene, [-0.78, 1.65, 0.15]);
    mesh(capsule(0.22, 0.42), paintMat(pal.apricot), comb, null, [1, 1, 0.55], [0, 0, Math.PI / 2]);
    mesh(capsule(0.095, 0.4), paintMat(pal.orange), comb, [-0.66, 0, 0], null, [0, 0, Math.PI / 2]);
    const bristle = paintMat(pal.navy);
    kit.scatter(comb, capsule(0.016, 0.13), bristle, Array.from({ length: 21 }, (_, i) => ({ pos: [-0.27 + (i % 7) * 0.09, -0.27, (Math.floor(i / 7) - 1) * 0.065] })));

    const towels = group(scene, [-1.15, 0, -0.45]);
    [pal.navySoft, pal.cream, pal.orange].forEach((c, i) =>
      mesh(capsule(0.12, 0.42), paintMat(c), towels, [0, 0.12 + i * 0.19, 0], [1, 0.85, 1.7], [0, 0, Math.PI / 2])
    );

    const bubbleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tint: { value: new THREE.Color(pal.orange) }, cool: { value: new THREE.Color(pal.navySoft) } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 tint; uniform vec3 cool; varying vec3 vN; varying vec3 vV;
        void main() {
          vec3 n = normalize(vN);
          float f = pow(1.0 - abs(dot(n, normalize(vV))), 2.0);
          float spot = pow(max(dot(n, normalize(vec3(-0.5, 0.6, 0.62))), 0.0), 30.0);
          vec3 c = mix(cool, tint, clamp(n.y * 0.7 + 0.45, 0.0, 1.0));
          c = mix(c, vec3(1.0), spot + f * 0.45);
          gl_FragColor = vec4(c, clamp(f * 0.85 + spot + 0.09, 0.0, 0.95));
          #include <colorspace_fragment>
        }`,
    });
    const bubbleGeo = sphere(1, 24);
    const bubbles = [];
    for (let i = 0; i < 15; i++) {
      const m = new THREE.Mesh(bubbleGeo, bubbleMat);
      scene.add(m);
      bubbles.push({ m, x: rnd(-1.35, 1.35), z: rnd(-0.3, 0.9), r: rnd(0.07, 0.21), v: rnd(0.09, 0.2), o: rnd(), p: rnd(0, TAU) });
    }
    const glints = [[-0.55, 1.15, 0.9], [0.6, 1.9, 0.1], [1.3, 1.75, -0.2]].map((p) => sprite(sparkTex, pal.white, 0.3, scene, p));

    return (t) => {
      foam.position.y = Math.sin(t * 1.8) * 0.018;
      comb.position.set(-0.42 + Math.sin(t * 1.5) * 0.14, 1.72 + Math.cos(t * 3) * 0.05, 0.15);
      comb.rotation.set(0.35, 0.3, -0.22 + Math.sin(t * 1.5) * 0.12);
      bubbles.forEach((b) => {
        const k = (b.o + t * b.v) % 1;
        b.m.position.set(b.x + Math.sin(t * 1.2 + b.p) * 0.12, 0.75 + k * 2.35, b.z);
        b.m.scale.setScalar(b.r * clamp(k * 6, 0, 1) * (k > 0.94 ? 1 + (k - 0.94) * 5 : 1));
      });
      glints.forEach((g, i) => g.scale.setScalar(0.34 * Math.max(0, Math.sin(t * 1.7 + i * 2.1))));
    };
  },

  feeding(kit, scene) {
    const { pal, mesh, group, sphere, cyl, lathe, torus, roundedBox, paintMat, bone, rnd, sprite, sparkTex } = kit;
    const kibbleGeo = new THREE.IcosahedronGeometry(0.075, 1);
    const kibbleMats = [pal.kibble, mix(pal.kibble, pal.gold, 0.35), mix(pal.kibble, '#000000', 0.2)].map((c) => paintMat(c, { roughness: 0.8 }));
    const crumb = (pos) => ({ pos, scale: [rnd(0.8, 1.2), rnd(0.6, 0.85), rnd(0.8, 1.2)], rot: [rnd(0, 3), rnd(0, 3), rnd(0, 3)] });
    const kibble = (parent, pos) => {
      const c = crumb(pos);
      return mesh(kibbleGeo, kibbleMats[Math.floor(rnd(0, 2.999))], parent, c.pos, c.scale, c.rot);
    };
    const pile = (parent, spots) => kibbleMats.forEach((m, k) => kit.scatter(parent, kibbleGeo, m, spots.filter((_, i) => i % 3 === k).map(crumb)));

    const feeder = group(scene, [-0.72, 0, -0.3]);
    mesh(roundedBox(1.05, 0.42, 0.85, 0.15), paintMat(pal.cream), feeder, [0, 0.22, 0]);
    mesh(roundedBox(0.5, 0.62, 0.5, 0.12), paintMat(pal.cream), feeder, [-0.12, 0.7, -0.05]);
    pile(feeder, Array.from({ length: 120 }, () => {
      const a = rnd(0, TAU);
      const d = Math.sqrt(rnd()) * 0.36;
      return [-0.12 + Math.cos(a) * d, rnd(1.1, 1.75), -0.05 + Math.sin(a) * d];
    }));
    const glass = new THREE.MeshStandardMaterial({ color: new THREE.Color(pal.white), transparent: true, opacity: 0.2, roughness: 0.08, depthWrite: false });
    mesh(cyl(0.45, 0.4, 1.0, 40, true), glass, feeder, [-0.12, 1.5, -0.05]).castShadow = false;
    mesh(cyl(0.08, 0.08, 0.9, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }), feeder, [-0.38, 1.5, 0.3], [0.45, 1, 0.45]).castShadow = false;
    mesh(lathe([[0, 0], [0.5, 0], [0.52, 0.07], [0.42, 0.16], [0.14, 0.2], [0, 0.2]]), paintMat(pal.navy), feeder, [-0.12, 2.0, -0.05]);
    mesh(sphere(0.1), paintMat(pal.orange), feeder, [-0.12, 2.24, -0.05]);
    mesh(roundedBox(0.62, 0.14, 0.34, 0.06), paintMat(pal.navy), feeder, [0.34, 0.93, 0.08], null, [0, -0.25, -0.38]);

    const dish = group(scene, [0.38, 0, 0.42]);
    mesh(lathe([[0, 0.02], [0.74, 0.02], [0.78, 0.1], [0.66, 0.42], [0.57, 0.43], [0.5, 0.22], [0, 0.18]]), paintMat(pal.navy, { side: THREE.DoubleSide, roughness: 0.35 }), dish);
    mesh(torus(0.718, 0.032), paintMat(pal.cream), dish, [0, 0.27, 0], null, [Math.PI / 2, 0, 0]);
    pile(dish, Array.from({ length: 90 }, () => {
      const a = rnd(0, TAU);
      const d = Math.sqrt(rnd()) * 0.48;
      return [Math.cos(a) * d, 0.25 + (0.5 - d) * 0.42 + rnd(-0.02, 0.03), Math.sin(a) * d];
    }));

    const from = new THREE.Vector3(-0.1, 0.84, -0.17);
    const to = new THREE.Vector3(0.38, 0.45, 0.42);
    const falling = [];
    for (let i = 0; i < 11; i++) falling.push({ m: kibble(scene, [0, 0, 0]), o: i / 11, x: rnd(-0.13, 0.13), z: rnd(-0.13, 0.13) });

    const treat = bone(paintMat(pal.cream), 0.72);
    treat.position.set(0.8, 1.65, -0.1);
    scene.add(treat);

    const fish = group(scene, [0.95, 2.25, -0.55]);
    const teal = paintMat(pal.navySoft);
    mesh(sphere(0.24), teal, fish, null, [1.45, 0.85, 0.45]);
    mesh(new THREE.ConeGeometry(0.2, 0.3, 4), teal, fish, [0.42, 0, 0], [1, 1, 0.35], [0, 0, Math.PI / 2]);
    mesh(sphere(0.04, 10), paintMat(pal.cream), fish, [-0.18, 0.05, 0.11]);

    mesh(cyl(0.34, 0.28, 0.2), paintMat(pal.cream), scene, [1.28, 0.1, -0.35]);
    const water = mesh(cyl(0.28, 0.28, 0.03), paintMat(pal.sky, { roughness: 0.15 }), scene, [1.28, 0.2, -0.35]);
    for (const p of [[-0.45, 0.06, 0.9], [-0.7, 0.06, 0.7], [1.15, 0.06, 0.45]]) kibble(scene, p);
    const glint = sprite(sparkTex, pal.white, 0.3, scene, [0.95, 0.5, 1.05]);

    return (t) => {
      falling.forEach((f) => {
        const k = (f.o + t * 0.75) % 1;
        f.m.position.set(
          lerp(from.x, to.x + f.x, k),
          lerp(from.y, to.y, k * k) + Math.sin(k * Math.PI) * 0.16,
          lerp(from.z, to.z + f.z, k)
        );
        f.m.rotation.set(k * 6 + f.o * 9, k * 4, 0);
      });
      treat.position.y = 1.65 + Math.sin(t * 1.4) * 0.11;
      treat.rotation.set(0.2, Math.sin(t * 0.8) * 0.7, 0.45 + Math.sin(t * 0.6) * 0.15);
      fish.position.set(0.68 + Math.sin(t * 0.7) * 0.15, 2.25 + Math.sin(t * 1.8) * 0.07, -0.55);
      fish.rotation.y = Math.sin(t * 3.2) * 0.22;
      water.scale.set(1 + Math.sin(t * 2.4) * 0.015, 1, 1 + Math.cos(t * 2.4) * 0.015);
      glint.scale.setScalar(0.32 * Math.max(0, Math.sin(t * 1.3)));
    };
  },

  beds(kit, scene) {
    const { pal, mesh, group, sphere, capsule, cyl, torus, extrude, starShape, paintMat, texture, sprite, sparkTex, glowTex, rnd } = kit;
    const plush = paintMat(pal.cream, { roughness: 0.95, repeat: [5, 2] });

    const bed = group(scene, [-0.05, 0, 0.2]);
    mesh(torus(0.96, 0.31), plush, bed, [0, 0.32, 0], null, [Math.PI / 2, 0, 0]);
    mesh(cyl(1.0, 1.06, 0.22), paintMat(pal.navySoft), bed, [0, 0.12, 0]);
    mesh(sphere(0.85, 40), paintMat(pal.peach, { roughness: 0.95 }), bed, [0, 0.2, 0], [1, 0.25, 1]);
    /* fur tufts over the rim */
    const tuftCount = 900;
    const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.024, 0.13, 5), plush, tuftCount);
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3();
    for (let i = 0; i < tuftCount; i++) {
      const a = rnd(0, TAU);
      const b = rnd(-0.5, Math.PI + 0.5);
      n.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).normalize();
      dummy.position.set(Math.cos(a) * 0.96, 0.32, Math.sin(a) * 0.96).addScaledVector(n, 0.31);
      n.x += rnd(-0.35, 0.35);
      n.z += rnd(-0.35, 0.35);
      dummy.quaternion.setFromUnitVectors(up, n.normalize());
      dummy.updateMatrix();
      tufts.setMatrixAt(i, dummy.matrix);
    }
    tufts.receiveShadow = true;
    bed.add(tufts);

    /* curled-up sleeping kitten */
    const fur = paintMat(pal.orange, {
      extra: (ctx, w, h) => {
        for (let x = 20; x < w; x += 52) brush(ctx, x, h * 0.3, h * 0.45, 15, Math.PI / 2, pal.orangeDeep, 0.65);
      },
    });
    const cat = group(bed, [0, 0.36, 0.02]);
    const body = mesh(sphere(0.55, 40), fur, cat, [0.08, 0.17, -0.06], [1.15, 0.66, 0.95]);
    const head = group(cat, [-0.34, 0.29, 0.36]);
    mesh(sphere(0.31), fur, head, null, [1.08, 0.92, 0.95]);
    for (const x of [-0.19, 0.19]) {
      mesh(new THREE.ConeGeometry(0.12, 0.22, 20), fur, head, [x, 0.29, 0], null, [0, 0, -x * 1.9]);
      mesh(new THREE.ConeGeometry(0.065, 0.13, 16), paintMat(pal.peach), head, [x, 0.27, 0.06], null, [0.12, 0, -x * 1.9]);
    }
    mesh(sphere(0.14), paintMat(pal.cream), head, [0, -0.09, 0.23], [1.25, 0.75, 0.65]);
    const ink = paintMat(pal.navyDeep);
    for (const x of [-0.125, 0.125]) mesh(new THREE.TorusGeometry(0.062, 0.013, 8, 20, Math.PI), ink, head, [x, 0.055, 0.288], null, [0, x * 1.3, Math.PI]);
    mesh(sphere(0.028, 12), paintMat(pal.orangeDeep), head, [0, -0.04, 0.327], [1.3, 0.85, 0.8]);
    head.rotation.set(0.1, -0.12, 0.2);
    for (const x of [-0.12, 0.12]) mesh(capsule(0.085, 0.13), paintMat(pal.cream), cat, [x, 0.06, 0.52], null, [0, 0, Math.PI / 2]);
    const tail = mesh(torus(0.52, 0.095, Math.PI * 0.95), fur, cat, [0.1, 0.11, 0.02], null, [Math.PI / 2, 0, -0.18]);

    const crescent = new THREE.Shape();
    crescent.moveTo(0.1, 0.36);
    crescent.bezierCurveTo(-0.46, 0.36, -0.46, -0.36, 0.1, -0.36);
    crescent.bezierCurveTo(-0.12, -0.2, -0.12, 0.2, 0.1, 0.36);
    const moonMat = paintMat(pal.gold, { emissiveIntensity: 0.55 });
    const moon = mesh(extrude(crescent, 0.08, 0.04), moonMat, scene, [-0.95, 2.25, -0.55]);
    sprite(glowTex, pal.apricot, 1.25, scene, [-0.95, 2.25, -0.75], 0.55);

    const stars = [[0.2, 2.7, -0.9], [1.15, 2.35, -0.6], [-1.35, 1.35, -0.8], [0.55, 1.95, -1], [-0.25, 1.9, -1.1]].map((p) =>
      sprite(sparkTex, pal.cream, 0.26, scene, p)
    );
    const hanging = [[0.78, 1.95, pal.cream], [1.25, 1.55, pal.orange]].map(([x, y, c]) => {
      const g = group(scene, [x, 3.3, -0.5]);
      mesh(cyl(0.006, 0.006, 3.3 - y, 6), paintMat(pal.cream), g, [0, -(3.3 - y) / 2, 0]).castShadow = false;
      mesh(extrude(starShape(5, 0.17, 0.082), 0.05, 0.025), paintMat(c, { emissiveIntensity: 0.35 }), g, [0, y - 3.3, 0]);
      return g;
    });

    const collar = group(scene, [1.2, 0.42, 0.35]);
    mesh(torus(0.31, 0.055), paintMat(pal.orange), collar, null, [1, 1, 1.6]);
    const tag = group(collar, [0, -0.31, 0.06]);
    mesh(cyl(0.12, 0.12, 0.04), paintMat(pal.gold, { metalness: 0.35, roughness: 0.3 }), tag, [0, -0.07, 0.03], null, [Math.PI / 2, 0, 0]);
    collar.rotation.y = -0.45;

    const [zc, zx] = canvas2d(64, 64);
    zx.fillStyle = '#fff';
    zx.font = '700 52px Poppins, Arial, sans-serif';
    zx.textAlign = 'center';
    zx.textBaseline = 'middle';
    zx.fillText('z', 32, 30);
    const zTex = texture(zc, false);
    const zs = [0, 1, 2].map(() => sprite(zTex, pal.cream, 0.3, scene, [0, 0, 0], 0, false));

    return (t) => {
      const breath = Math.sin(t * 1.6);
      body.scale.set(1.15 + breath * 0.012, 0.66 + breath * 0.032, 0.95 + breath * 0.012);
      head.position.y = 0.29 + breath * 0.012;
      tail.rotation.z = -0.18 + Math.max(0, Math.sin(t * 0.9)) * Math.sin(t * 5) * 0.045;
      moon.position.y = 2.25 + Math.sin(t * 0.8) * 0.07;
      moon.rotation.set(0, Math.sin(t * 0.5) * 0.3, -0.25);
      stars.forEach((s, i) => s.scale.setScalar(0.15 + 0.16 * Math.abs(Math.sin(t * 0.9 + i * 1.3))));
      hanging.forEach((h, i) => (h.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.07));
      tag.rotation.z = Math.sin(t * 2.2) * 0.3;
      zs.forEach((z, i) => {
        const k = (t * 0.28 + i / 3) % 1;
        z.position.set(-0.28 + k * 0.75 + Math.sin(k * 7) * 0.08, 1.15 + k * 1.05, 0.65);
        z.scale.setScalar(0.18 + k * 0.28);
        z.material.opacity = Math.sin(k * Math.PI);
      });
    };
  },

  bestsellers(kit, scene) {
    const { pal, mesh, group, sphere, cyl, lathe, extrude, starShape, roundedBox, paintMat, texture, ball, bone, sprite, sparkTex, glowTex, rnd } = kit;

    const numeral = (n) => {
      const [c, ctx] = canvas2d(128, 128);
      ctx.fillStyle = pal.cream;
      ctx.font = '700 96px Poppins, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n, 64, 70);
      return new THREE.MeshBasicMaterial({ map: texture(c, false), transparent: true });
    };
    [[0, 0.98, pal.orange, '1'], [-0.94, 0.66, pal.apricot, '2'], [0.94, 0.46, pal.navySoft, '3']].forEach(([x, h, c, n]) => {
      mesh(roundedBox(0.88, h, 0.82, 0.07), paintMat(c), scene, [x, h / 2, 0]);
      mesh(new THREE.PlaneGeometry(0.4, 0.4), numeral(n), scene, [x, Math.min(h / 2, h - 0.24), 0.416]).castShadow = false;
    });

    const gold = paintMat(pal.gold, { metalness: 0.4, roughness: 0.28, emissiveIntensity: 0.28 });
    const star = mesh(extrude(starShape(5, 0.56, 0.27), 0.13, 0.065), gold, scene, [0, 1.85, 0]);
    sprite(glowTex, pal.gold, 2.4, scene, [0, 1.85, -0.5], 0.55);

    const toy = ball(pal.cream, pal.orange, 0.27);
    toy.position.set(-0.94, 0.93, 0);
    toy.castShadow = true;
    scene.add(toy);

    const jar = group(scene, [0.94, 0.46, 0]);
    mesh(lathe([[0, 0], [0.2, 0], [0.23, 0.05], [0.23, 0.48], [0.14, 0.58], [0.1, 0.62], [0, 0.62]]), paintMat(pal.cream), jar);
    mesh(cyl(0.12, 0.12, 0.13), paintMat(pal.orange), jar, [0, 0.68, 0]);
    mesh(cyl(0.236, 0.236, 0.2, 32, true), paintMat(pal.navy), jar, [0, 0.28, 0]);

    const treat = bone(paintMat(pal.cream), 0.55);
    treat.position.set(1.35, 0.1, 0.72);
    treat.rotation.set(-1.45, 0, 0.4);
    scene.add(treat);

    const beams = [-1, 1].map((side) => {
      const g = group(scene, [side * 1.5, 3.7, -0.9]);
      const cone = new THREE.Mesh(cyl(0.05, 0.75, 4, 24, true), kit.beamMat(pal.apricot, 0.2));
      cone.position.y = -2;
      g.add(cone);
      return g;
    });

    const colors = [pal.orange, pal.cream, pal.gold, pal.sky].map((c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), emissive: new THREE.Color(c), emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    const flake = new THREE.PlaneGeometry(0.09, 0.14);
    const confetti = [];
    for (let i = 0; i < 46; i++) {
      const m = new THREE.Mesh(flake, colors[i % 4]);
      scene.add(m);
      confetti.push({ m, x: rnd(-2.1, 2.1), z: rnd(-1, 0.9), o: rnd(), v: rnd(0.07, 0.15), s: rnd(1.4, 3.4), p: rnd(0, TAU) });
    }
    const glints = [[-0.7, 2.2, 0.2], [0.72, 2.45, 0.1], [0.55, 1.45, 0.4], [-1.45, 1.5, 0]].map((p) => sprite(sparkTex, pal.white, 0.3, scene, p));

    return (t) => {
      star.position.y = 1.85 + Math.sin(t * 1.5) * 0.09;
      star.rotation.y = Math.sin(t * 0.9) * 0.75;
      star.rotation.z = Math.sin(t * 0.6) * 0.08;
      toy.rotation.y = t * 0.5;
      jar.rotation.y = Math.sin(t * 0.55) * 0.5;
      beams.forEach((b, i) => (b.rotation.z = (i ? -1 : 1) * (0.4 + Math.sin(t * 0.7 + i * 1.7) * 0.13)));
      confetti.forEach((c) => {
        const k = (c.o + t * c.v) % 1;
        c.m.position.set(c.x + Math.sin(t * 0.9 + c.p) * 0.14, 3.5 - k * 3.5, c.z);
        c.m.rotation.set(t * c.s + c.p, t * c.s * 0.6, c.p);
        c.m.scale.setScalar(clamp((1 - k) * 6, 0, 1));
      });
      glints.forEach((g, i) => g.scale.setScalar(0.36 * Math.max(0, Math.sin(t * 1.6 + i * 1.8))));
    };
  },

  new(kit, scene) {
    const { pal, mesh, group, sphere, cyl, torus, extrude, starShape, roundedBox, paintMat, ball, bone, paw, sprite, sparkTex, glowTex, rnd } = kit;
    const navy = paintMat(pal.navy);
    const ribbon = paintMat(pal.orange);

    const gift = group(scene, [0, 0, 0.1]);
    mesh(roundedBox(1.35, 0.95, 1.1, 0.07), navy, gift, [0, 0.48, 0]);
    mesh(roundedBox(0.22, 0.97, 1.13, 0.03), ribbon, gift, [0, 0.485, 0]);
    mesh(roundedBox(1.38, 0.97, 0.22, 0.03), ribbon, gift, [0, 0.485, 0]);

    const lid = group(scene, [0, 1.25, -0.1]);
    mesh(roundedBox(1.5, 0.24, 1.25, 0.07), navy, lid);
    mesh(roundedBox(0.24, 0.26, 1.28, 0.03), ribbon, lid);
    mesh(roundedBox(1.53, 0.26, 0.24, 0.03), ribbon, lid);
    for (const s of [-1, 1]) mesh(torus(0.2, 0.07), ribbon, lid, [s * 0.21, 0.27, 0], [1.15, 0.72, 1.3], [0, 0, s * 0.45]);
    mesh(sphere(0.12), ribbon, lid, [0, 0.18, 0]);

    const light = sprite(glowTex, pal.cream, 2.1, scene, [0, 1.15, 0.2], 0.8);
    const beamGeo = cyl(0.55, 1.05, 1.7, 32, true);
    const beam = new THREE.Mesh(beamGeo, kit.beamMat(pal.cream, 0.2));
    beam.rotation.x = Math.PI; /* wide, faded end points up */
    beam.position.set(0, 1.75, 0.1);
    scene.add(beam);

    const heart = new THREE.Shape();
    heart.moveTo(0, -0.2);
    heart.bezierCurveTo(-0.36, 0.04, -0.2, 0.32, 0, 0.12);
    heart.bezierCurveTo(0.2, 0.32, 0.36, 0.04, 0, -0.2);
    const toy = ball(pal.orange, pal.cream, 0.23);
    scene.add(toy);
    const treat = bone(paintMat(pal.cream), 0.6);
    const print = paw(paintMat(pal.navy), 0.75);
    const love = new THREE.Mesh(extrude(heart, 0.07, 0.045), paintMat(pal.orangeDeep));
    const spark = new THREE.Mesh(extrude(starShape(5, 0.2, 0.095), 0.06, 0.03), paintMat(pal.gold, { emissiveIntensity: 0.4 }));
    scene.add(treat, print, love, spark);
    const flyers = [
      { m: toy, x: -1.05, y: 1.9, z: 0.35 },
      { m: treat, x: 0.9, y: 2.2, z: 0.1 },
      { m: print, x: -0.3, y: 2.55, z: -0.2 },
      { m: love, x: 1.35, y: 1.35, z: 0.2 },
      { m: spark, x: -1.4, y: 1.05, z: -0.2 },
    ];

    const balloons = [[-1.6, 2.05, -0.65, pal.cream], [1.6, 2.2, -0.75, pal.navySoft]].map(([x, y, z, c]) => {
      const g = group(scene, [x, y, z]);
      const m = paintMat(c, { roughness: 0.25 });
      mesh(sphere(0.34), m, g, null, [1, 1.18, 1]);
      mesh(new THREE.ConeGeometry(0.07, 0.11, 12), m, g, [0, -0.43, 0]);
      mesh(cyl(0.006, 0.006, 1.2, 6), paintMat(pal.navy), g, [0, -1.06, 0]).castShadow = false;
      return g;
    });

    mesh(roundedBox(0.5, 0.42, 0.45, 0.05), ribbon, scene, [-1.3, 0.21, 0.35], null, [0, 0.45, 0]);
    mesh(roundedBox(0.09, 0.44, 0.47, 0.02), paintMat(pal.cream), scene, [-1.3, 0.21, 0.35], null, [0, 0.45, 0]);

    const motes = [];
    for (let i = 0; i < 22; i++) motes.push({ s: sprite(sparkTex, i % 3 ? pal.white : pal.gold, 0.2, scene, [0, 0, 0]), o: rnd(), v: rnd(0.12, 0.28), a: rnd(-1, 1), z: rnd(-0.3, 0.8), size: rnd(0.1, 0.26) });

    return (t) => {
      lid.position.set(0.04 * Math.sin(t * 0.9), 1.36 + Math.sin(t * 1.5) * 0.1, -0.2);
      lid.rotation.set(-0.2 + Math.sin(t * 1.1) * 0.05, Math.sin(t * 0.7) * 0.18, 0.13 + Math.sin(t * 1.5 + 1) * 0.05);
      light.material.opacity = 0.65 + Math.sin(t * 2.2) * 0.18;
      beam.rotation.y = t * 0.4;
      flyers.forEach((f, i) => {
        f.m.position.set(f.x + Math.cos(t * 0.8 + i) * 0.08, f.y + Math.sin(t * 1.25 + i * 1.6) * 0.14, f.z);
        f.m.rotation.set(Math.sin(t * 0.7 + i) * 0.35, Math.sin(t * 0.55 + i * 2) * 0.8, Math.sin(t * 0.9 + i) * 0.4);
      });
      balloons.forEach((b, i) => {
        b.rotation.z = Math.sin(t * 0.8 + i * 2.4) * 0.09;
        b.position.y = (i ? 2.2 : 2.05) + Math.sin(t * 0.9 + i * 3) * 0.09;
      });
      motes.forEach((m) => {
        const k = (m.o + t * m.v) % 1;
        m.s.position.set(m.a * (0.2 + k * 1.2), 1.0 + k * 2.1, m.z);
        m.s.scale.setScalar(m.size * Math.sin(k * Math.PI));
      });
    };
  },
};

/* ------------------------------------------------------------------- card */
class Card {
  constructor(el, index, palette) {
    this.el = el;
    this.name = SCENES[el.dataset.scene] ? el.dataset.scene : 'toys';
    this.wide = el.dataset.size === 'wide';
    this.canvas = el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.visible = false;
    this.drawnAt = 0;
    this.offset = index * 1.37 + 0.6;
    this.pointer = { x: 0, y: 0 };
    this.view = { x: 0, y: 0 };

    const theme = THEMES[this.name];
    this.kit = makeKit(palette, theme.seed);
    const stage = buildStage(this.kit, theme, this.wide);
    this.scene = stage.scene;
    this.drift = stage.drift;
    this.update = SCENES[this.name](this.kit, this.scene);
    this.theme = theme;
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

    this.onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      this.pointer.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      this.pointer.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    };
    this.onLeave = () => (this.pointer.x = this.pointer.y = 0);
    el.addEventListener('pointermove', this.onMove, { passive: true });
    el.addEventListener('pointerleave', this.onLeave, { passive: true });
  }

  /* match canvas, camera and painted backdrop to the card's current box */
  resize(dpr) {
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (!w || !h) return false;
    if (w === this.w && h === this.h) return true;
    this.w = this.canvas.width = w;
    this.h = this.canvas.height = h;
    const aspect = w / h;
    this.camera.aspect = aspect;

    let visibleH;
    let shiftX = 0;
    let shiftY = 0;
    if (this.wide) {
      /* scene sits to the right, leaving the left side for the title */
      shiftX = aspect > 1.7 ? 0.18 : 0.13;
      visibleH = Math.max(3.45, 4.35 / (1 - shiftX * 2) / aspect);
      shiftY = 0.035;
    } else {
      /* scene sits high, leaving the bottom for the title */
      visibleH = Math.max(3.95, 3.45 / aspect);
      shiftY = 0.095;
    }
    this.distance = visibleH / 2 / Math.tan((this.camera.fov * Math.PI) / 360);
    this.camera.setViewOffset(w, h, -w * shiftX, h * shiftY, w, h);

    const key = aspect.toFixed(1);
    if (key !== this.backdropKey) {
      this.backdropKey = key;
      this.scene.background?.dispose();
      this.scene.background = paintBackdrop(this.kit, this.theme, aspect, this.wide);
    }
    return true;
  }

  frame(renderer, t, dt) {
    /* each card starts at its own zero, so its first live frame matches the poster */
    this.born ??= t;
    const time = Math.max(0, t - this.born) + this.offset;
    const ease = 1 - Math.exp(-4 * dt);
    this.view.x = lerp(this.view.x, this.pointer.x, ease);
    this.view.y = lerp(this.view.y, this.pointer.y, ease);
    this.update(time);
    this.drift(time);

    const yaw = Math.sin(time * 0.22) * 0.07 + this.view.x * 0.2;
    const pitch = 0.19 - this.view.y * 0.07;
    const target = 1.22;
    this.camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * this.distance,
      target + Math.sin(pitch) * this.distance,
      Math.cos(yaw) * Math.cos(pitch) * this.distance
    );
    this.camera.lookAt(0, target, 0);

    const H = renderer.domElement.height;
    renderer.setViewport(0, 0, this.w, this.h);
    renderer.setScissor(0, 0, this.w, this.h);
    renderer.render(this.scene, this.camera);
    this.ctx.drawImage(renderer.domElement, 0, H - this.h, this.w, this.h, 0, 0, this.w, this.h);
    if (!this.painted) {
      this.painted = true;
      this.el.classList.add('is-ready');
    }
  }

  dispose() {
    this.el.removeEventListener('pointermove', this.onMove);
    this.el.removeEventListener('pointerleave', this.onLeave);
    this.el.classList.remove('is-ready');
    this.scene.background?.dispose();
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      const m = o.material;
      if (m) {
        m.map?.dispose();
        m.dispose();
      }
    });
  }
}

/* ---------------------------------------------------------------- element */
class PetovaaCollectionCards extends HTMLElement {
  connectedCallback() {
    this.cards = [];
    this.alive = true;
    /* wait until the section is close before downloading and building 3D */
    this.gate = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this.gate.disconnect();
        this.start().catch((err) => {
          console.warn('[collection-cards] showing scene posters:', err);
          this.stop();
        });
      },
      { rootMargin: '600px 0px' }
    );
    this.gate.observe(this);
  }

  disconnectedCallback() {
    this.alive = false;
    this.gate?.disconnect();
    this.stop();
  }

  async start() {
    THREE = await import(THREE_URL);
    if (!this.alive) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setScissorTest(true);
    this.renderer = renderer;
    this.onLost = (e) => {
      e.preventDefault();
      this.stop();
    };
    renderer.domElement.addEventListener('webglcontextlost', this.onLost);

    const palette = makePalette(this.dataset.primary || '#03265c', this.dataset.secondary || '#fb7f20');
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    this.dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
    this.maxPerFrame = coarse ? 2 : 3;
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* build one scene per task so scrolling stays smooth */
    const nodes = [...this.querySelectorAll('[data-scene]')];
    for (let i = 0; i < nodes.length; i++) {
      await new Promise((r) => setTimeout(r, 0));
      if (!this.alive || !this.renderer) return;
      this.cards.push(new Card(nodes[i], i, palette));
    }

    this.watch = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const card = this.cards.find((c) => c.el === e.target);
          if (card) card.visible = e.isIntersecting;
        });
        this.wake();
      },
      { rootMargin: '80px 0px' }
    );
    this.cards.forEach((c) => this.watch.observe(c.el));

    this.sizer = new ResizeObserver(() => {
      this.layout();
      this.wake();
    });
    this.sizer.observe(this);

    this.onWake = () => this.wake();
    document.addEventListener('visibilitychange', this.onWake);
    this.motion.addEventListener('change', this.onWake);

    this.clock = 0;
    this.layout();
    this.wake();
  }

  layout() {
    if (!this.renderer) return;
    let W = 1;
    let H = 1;
    this.cards.forEach((c) => {
      const before = `${c.w}x${c.h}`;
      c.ready = c.resize(this.dpr);
      c.resized = before !== `${c.w}x${c.h}`;
      c.dirty = true;
      W = Math.max(W, c.w || 1);
      H = Math.max(H, c.h || 1);
    });
    this.renderer.setSize(W, H, false);
    /* resizing wipes a canvas, so repaint straight away to avoid a flash */
    this.cards.forEach((c) => {
      if (c.resized && c.painted) c.frame(this.renderer, this.motion.matches ? 0 : this.clock, 0.016);
    });
  }

  wake() {
    if (this.raf || !this.renderer) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame((now) => this.tick(now));
  }

  tick(now) {
    this.raf = 0;
    if (!this.renderer || document.hidden) return;
    const still = this.motion.matches;
    const active = this.cards.filter((c) => c.visible && c.ready && (!still || c.dirty));
    if (!active.length) return;
    const elapsed = Math.min(now - this.last, 100);
    this.last = now;
    this.clock += elapsed / 1000;
    /* draw only a few cards per frame (oldest first); fewer on slow devices */
    this.pace = lerp(this.pace || 16, elapsed || 16, 0.06);
    const budget = this.pace > 40 ? 1 : this.pace > 24 ? 2 : this.maxPerFrame;
    active
      .filter((c) => c.dirty || now - c.drawnAt >= 30)
      .sort((a, b) => a.drawnAt - b.drawnAt)
      .slice(0, still ? active.length : budget)
      .forEach((c) => {
        const dt = Math.min((now - c.drawnAt) / 1000, 0.1);
        c.drawnAt = now;
        c.dirty = false;
        c.frame(this.renderer, still ? 0 : this.clock, still ? 1 : dt);
      });
    this.raf = requestAnimationFrame((n) => this.tick(n));
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.watch?.disconnect();
    this.sizer?.disconnect();
    if (this.onWake) {
      document.removeEventListener('visibilitychange', this.onWake);
      this.motion?.removeEventListener('change', this.onWake);
    }
    this.cards?.forEach((c) => c.dispose());
    this.cards = [];
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.onLost);
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer = null;
    }
  }
}

if (!customElements.get('petovaa-collection-cards')) {
  customElements.define('petovaa-collection-cards', PetovaaCollectionCards);
}
