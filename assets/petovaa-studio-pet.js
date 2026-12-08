/*
 * My Virtual Pet Studio — procedural, poseable dog and cat.
 * Built from smooth lofted shapes with painted coat patterns and fur tufts.
 * Faces +z. The root's origin is on the floor under the middle of the body.
 */
export const BREEDS = {
  dog: {
    /* `model` breeds use a real 3D model (see petovaa-studio-model.js); these numbers are only the fallback */
    labrador: { name: 'Labrador Retriever', model: 'dog', body: 1.02, chest: 0.37, hip: 0.34, leg: 0.66, legR: 0.1, neck: 0.38, head: 0.32, muzzle: 0.3, ears: 'floppy', ear: 0.3, tail: 'thin', fluff: 0.1, pattern: 'soft', color: '#d7b27a', eye: '#3a2214' },
    corgi: { name: 'Corgi', body: 1.0, chest: 0.37, hip: 0.37, leg: 0.34, legR: 0.1, neck: 0.3, head: 0.33, muzzle: 0.25, ears: 'pointed', ear: 0.36, tail: 'bob', fluff: 0.35, pattern: 'saddle', color: '#e29a4a', eye: '#3a2214' },
    golden: { name: 'Golden Retriever', body: 1.02, chest: 0.38, hip: 0.34, leg: 0.66, legR: 0.095, neck: 0.4, head: 0.32, muzzle: 0.3, ears: 'floppy', ear: 0.34, tail: 'feather', fluff: 0.6, pattern: 'soft', color: '#e3ac60', eye: '#3a2214' },
    husky: { name: 'Husky', body: 1.0, chest: 0.37, hip: 0.33, leg: 0.66, legR: 0.095, neck: 0.38, head: 0.32, muzzle: 0.29, ears: 'pointed', ear: 0.3, tail: 'curl', fluff: 0.65, pattern: 'mask', color: '#767d8a', eye: '#5aa9e6' },
    pug: { name: 'Pug', body: 0.7, chest: 0.37, hip: 0.32, leg: 0.4, legR: 0.1, neck: 0.22, head: 0.37, muzzle: 0.07, ears: 'folded', ear: 0.22, tail: 'curl', fluff: 0, pattern: 'pug', color: '#e2c08f', eye: '#241610' },
    poodle: { name: 'Poodle', body: 0.78, chest: 0.31, hip: 0.28, leg: 0.68, legR: 0.075, neck: 0.46, head: 0.28, muzzle: 0.29, ears: 'floppy', ear: 0.38, tail: 'pom', fluff: 1, curly: true, pattern: 'solid', color: '#f2e6d6', eye: '#2a1a12' },
    dachshund: { name: 'Dachshund', body: 1.22, chest: 0.29, hip: 0.27, leg: 0.28, legR: 0.08, neck: 0.32, head: 0.27, muzzle: 0.33, ears: 'floppy', ear: 0.34, tail: 'thin', fluff: 0, pattern: 'tan', color: '#7a4326', eye: '#241610' },
  },
  cat: {
    shorthair: { name: 'Domestic Shorthair', model: 'cat', body: 0.82, chest: 0.26, hip: 0.27, leg: 0.43, legR: 0.07, neck: 0.2, head: 0.31, muzzle: 0.07, ears: 'pointed', ear: 0.27, tail: 'long', fluff: 0.15, pattern: 'tabby', color: '#e8883a', eye: '#8fbf45' },
    persian: { name: 'Persian', body: 0.76, chest: 0.32, hip: 0.32, leg: 0.3, legR: 0.085, neck: 0.16, head: 0.34, muzzle: 0.02, ears: 'pointed', ear: 0.19, tail: 'bushy', fluff: 1, pattern: 'soft', color: '#efe6da', eye: '#e08a2e' },
    siamese: { name: 'Siamese', body: 0.84, chest: 0.22, hip: 0.23, leg: 0.52, legR: 0.058, neck: 0.26, head: 0.27, muzzle: 0.11, ears: 'pointed', ear: 0.33, tail: 'long', fluff: 0, pattern: 'points', color: '#ecdcc2', eye: '#4f9de0' },
    mainecoon: { name: 'Maine Coon', body: 0.96, chest: 0.31, hip: 0.31, leg: 0.46, legR: 0.082, neck: 0.22, head: 0.33, muzzle: 0.09, ears: 'tufted', ear: 0.32, tail: 'bushy', fluff: 0.85, pattern: 'tabby', color: '#8a6448', eye: '#c7a52c' },
    fold: { name: 'Scottish Fold', body: 0.76, chest: 0.29, hip: 0.29, leg: 0.34, legR: 0.078, neck: 0.17, head: 0.34, muzzle: 0.05, ears: 'folded', ear: 0.19, tail: 'long', fluff: 0.35, pattern: 'soft', color: '#9aa0aa', eye: '#d99a2b' },
    tuxedo: { name: 'Tuxedo', body: 0.82, chest: 0.26, hip: 0.27, leg: 0.45, legR: 0.07, neck: 0.2, head: 0.31, muzzle: 0.07, ears: 'pointed', ear: 0.27, tail: 'long', fluff: 0.2, pattern: 'tuxedo', color: '#2e2c34', eye: '#a8c83c' },
  },
};

export const FUR_COLORS = [
  ['Breed natural', null],
  ['Cream', '#efdfc2'],
  ['Golden', '#e0a24f'],
  ['Ginger', '#e77a2c'],
  ['Brown', '#8c5b38'],
  ['Chocolate', '#573626'],
  ['Black', '#2b2a31'],
  ['Silver', '#a4a9b2'],
  ['Slate', '#687286'],
  ['White', '#f6f2ec'],
];

export const SIZES = { S: 0.8, M: 0.94, L: 1.1 };

/* joint angles for each pose; unspecified values come from `stand` */
export const POSES = {
  stand: { pitch: 0, neck: 0, head: 0, yaw: 0, roll: 0, fl: 0, flk: 0, fr: 0, frk: 0, bl: 0, blk: 0, br: 0, brk: 0, tail: 0, wag: 0.25, eyes: 0, mouth: 0, tongue: 0, drop: 0, spread: 0, curl: 0 },
  sit: { head: 0.22, neck: -0.05, sit: true, bl: -1.45, br: -1.45, blk: 0, brk: 0, drop: 0.55, spread: 0.35, tail: -1.2, wag: 0.2 },
  lie: { neck: 0.1, head: 0.05, fl: -1.5, fr: -1.5, bl: -1.45, br: -1.45, drop: 1, spread: 0.45, tail: -0.9, wag: 0.1, curl: 0.5 },
  sleep: { neck: 0.95, head: -0.25, roll: 0.07, yaw: 0.25, fl: -1.5, fr: -1.5, bl: -1.45, br: -1.45, drop: 1, spread: 0.5, tail: -1, wag: 0, eyes: 1, curl: 1.15 },
  eat: { pitch: 0.2, neck: 1.0, head: 0.45, fl: -0.55, fr: -0.55, flk: 0.1, frk: 0.1, tail: 0.1, wag: 0.5 },
  playbow: { pitch: 0.36, neck: -0.5, head: -0.15, fl: -1.5, fr: -1.5, tail: 0.45, wag: 1, mouth: 0.45, tongue: 1 },
  happy: { neck: -0.18, head: -0.1, wag: 1, mouth: 0.4, tongue: 1, tail: 0.3 },
  content: { sit: true, head: 0.05, neck: 0.05, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35, tail: -1.1, wag: 0.3, eyes: 0.85 },
  paw: { sit: true, head: 0.3, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35, fr: -1.15, frk: -0.45, tail: -1.1, wag: 0.3 },
  chin: { sit: true, neck: -0.3, head: -0.2, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35, tail: -1.1, mouth: 0.55, tongue: 0.4, wag: 0.2 },
  watch: { sit: true, neck: -0.3, head: -0.25, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35, tail: -1, wag: 0.45 },
  swipe: { sit: true, neck: -0.35, head: -0.3, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35, fr: -2.1, frk: -0.2, tail: -0.8, wag: 0.8 },
  pounce: { pitch: 0.25, neck: 0.35, head: 0.1, fl: -1.2, fr: -1.2, tail: 0.5, wag: 0.9 },
};

export function createPet(kit, config) {
  const { THREE, mix, mesh, group, sphere, cyl, cone, torus, loft, paintedSphere, furMat, furSolid, plain, lerp, damp, clamp, TAU } = kit;
  const species = config.species === 'cat' ? 'cat' : 'dog';
  const list = BREEDS[species];
  const breed = list[config.breed] || Object.values(list)[0];
  const rnd = kit.seeded(42);
  const base = config.color || breed.color;
  const isDarkBase = ['#2b2a31', '#573626', '#2e2c34'].includes(base);
  const light = mix(base, '#fffaf2', isDarkBase ? 0.55 : 0.78);
  const dark = mix(base, '#17100e', 0.5);
  const white = '#f8f3ea';

  /* ------------------------------------------------------ coat painting */
  const stripe = (v) => Math.sin(v) > 0.55;
  const coat = {
    torso(u, a) {
      const up = Math.sin(a);
      switch (breed.pattern) {
        case 'saddle': return up < -0.05 || (u > 0.78 && up < 0.5) ? white : base;
        case 'mask': return up < -0.15 ? white : up > 0.65 ? mix(base, '#20242c', 0.35) : base;
        case 'tan': return up < -0.5 || (u > 0.85 && up < 0.1) ? mix('#d99a55', base, 0.25) : base;
        case 'tuxedo': return up < -0.45 || (u > 0.74 && up < 0.35) ? white : base;
        case 'tabby': return up < -0.55 ? light : stripe(u * 34 + Math.cos(a) * 2.4) && up > -0.2 ? dark : base;
        case 'points': return up < -0.3 ? mix(base, white, 0.6) : base;
        case 'soft': return up < -0.35 ? light : base;
        case 'pug': return up < -0.5 ? light : base;
        default: return base;
      }
    },
    neck(u, a) {
      const front = Math.sin(a) < -0.05;
      if (['saddle', 'mask', 'tuxedo'].includes(breed.pattern)) return front ? white : base;
      if (breed.pattern === 'tabby') return front ? light : stripe(u * 11) ? dark : base;
      if (breed.pattern === 'soft' || breed.pattern === 'tan') return front ? light : base;
      return base;
    },
    leg(u, lower) {
      const v = lower ? 0.5 + u * 0.5 : u * 0.5;
      if (breed.pattern === 'saddle' || breed.pattern === 'mask') return v > 0.35 ? white : base;
      if (breed.pattern === 'tuxedo') return v > 0.72 ? white : base;
      if (breed.pattern === 'tan') return v > 0.7 ? '#cf9152' : base;
      if (breed.pattern === 'points') return v > 0.35 ? dark : mix(base, dark, v * 1.5);
      if (breed.pattern === 'tabby') return stripe(v * 26) ? dark : base;
      if (breed.pattern === 'soft') return v > 0.75 ? light : base;
      return base;
    },
    head(d) {
      const { x, y, z } = d;
      const ax = Math.abs(x);
      switch (breed.pattern) {
        case 'saddle': return (ax < 0.13 + Math.max(0, -y) * 0.5 && z > 0.45) || (y < -0.3 && z > 0) ? white : base;
        case 'mask': {
          const face = z > 0.35 && (y < 0.05 + (ax > 0.18 && ax < 0.45 ? 0.22 : 0) || (ax < 0.08 && y < 0.6));
          return face ? white : y > 0.5 ? mix(base, '#20242c', 0.3) : base;
        }
        case 'tuxedo': return z > 0.4 && y < -0.05 + Math.max(0, 0.45 - ax * 3) ? white : base;
        case 'points': return z > 0.45 && Math.hypot(x, y + 0.05) < 0.62 ? mix(dark, base, clamp(Math.hypot(x, y + 0.05) * 1.7 - 0.45, 0, 1)) : base;
        case 'pug': return z > 0.55 && y < 0.15 ? mix('#2a1e18', base, clamp((y + 0.15) * 1.2, 0, 0.6)) : y > 0.4 && ax < 0.3 && Math.sin(x * 40) > 0.6 ? mix(base, dark, 0.45) : base;
        case 'tan': return (y < -0.25 && z > 0.2) || (y > 0.28 && y < 0.5 && ax > 0.18 && ax < 0.42 && z > 0.6) ? '#cf9152' : base;
        case 'tabby': {
          if (y < -0.35 && z > 0.2) return light;
          const m = z > 0.4 && y > 0.3 && stripe(x * 24);
          const side = ax > 0.55 && stripe(y * 22);
          return m || side || (y > 0.6 && stripe(x * 20)) ? dark : base;
        }
        case 'soft': return y < -0.3 && z > 0.2 ? light : base;
        default: return base;
      }
    },
  };
  const earColor = ['points', 'pug', 'mask'].includes(breed.pattern) ? dark : base;
  const tailColor = (u) => {
    if (breed.pattern === 'points') return dark;
    if (breed.pattern === 'tabby') return stripe(u * 22) || u > 0.86 ? dark : base;
    if (breed.pattern === 'tuxedo' || breed.pattern === 'saddle' || breed.pattern === 'mask') return u > 0.76 ? white : base;
    return u > 0.8 && breed.pattern === 'soft' ? light : base;
  };

  const FUR = furMat();
  const fluffy = [];
  const furry = (geo, parent, pos, scale, rot, tuftWeight = 0) => {
    const m = mesh(geo, FUR, parent, pos, scale, rot);
    if (tuftWeight) fluffy.push({ m, w: tuftWeight });
    return m;
  };

  /* ------------------------------------------------------------ skeleton */
  const { body: L, chest: R, hip: HR, leg: LEG, legR: LR, head: HD } = breed;
  const root = new THREE.Group();
  const rig = group(root);
  const torso = group(rig);
  const pivot = group(torso);

  const torsoPath = [[0, 0.015, -L / 2 + HR * 0.35], [0, -0.012, -L * 0.14], [0, -0.025, L * 0.17], [0, 0.03, L / 2 - R * 0.35]];
  const torsoRadii = [[HR * 0.92, HR * 0.94], [R * 0.84, R * 0.82], [R * 0.98, R * 1.03], [R * 0.83, R * 0.9]];
  furry(loft(torsoPath, torsoRadii, { seg: 34, around: 32, color: coat.torso }), pivot, null, null, null, 1);

  /* neck and head */
  const neck = group(pivot, [0, R * 0.36, L / 2 - R * 0.5]);
  const neckEnd = [0, breed.neck * 0.78, breed.neck * 0.55];
  furry(loft([[0, -R * 0.15, -R * 0.12], [0, neckEnd[1] * 0.5, neckEnd[2] * 0.52], neckEnd], [[R * 0.7, R * 0.72], [R * 0.53, R * 0.55], [HD * 0.58, HD * 0.58]], { seg: 14, around: 24, color: coat.neck, caps: false }), neck, null, null, null, 0.7);
  const head = group(neck, neckEnd);
  const face = group(head, [0, HD * 0.22, HD * 0.2]);

  const flat = species === 'cat' || breed.muzzle < 0.1;
  furry(paintedSphere(HD, HD * 0.92, HD * 0.9, coat.head, 44), face, null, null, null, breed.fluff > 0.5 ? 0.18 : 0);
  /* cheeks give the face its soft, rounded shape */
  for (const s of [-1, 1]) {
    const cheek = paintedSphere(HD * 0.42, HD * 0.34, HD * 0.36, (d) => coat.head({ x: s * 0.4 + d.x * 0.3, y: -0.38 + d.y * 0.25, z: 0.55 + d.z * 0.2 }), 20);
    furry(cheek, face, [s * HD * 0.42, -HD * 0.3, HD * 0.45]);
  }

  /* muzzle, nose, mouth */
  const ML = breed.muzzle;
  const muzzleBase = [0, -HD * 0.24, HD * 0.62];
  const tip = [0, -HD * 0.28, HD * 0.8 + ML];
  const muzzleColor = (x, y) => {
    if (breed.pattern === 'pug') return '#2e211b';
    if (breed.pattern === 'saddle' || breed.pattern === 'mask' || breed.pattern === 'tuxedo') return white;
    if (breed.pattern === 'points') return dark;
    if (breed.pattern === 'tan') return '#cf9152';
    return y < 0.2 ? light : base;
  };
  if (!flat) {
    furry(loft([muzzleBase, [0, -HD * 0.25, HD * 0.72 + ML * 0.55], tip], [[HD * 0.5, HD * 0.4], [HD * 0.37, HD * 0.3], [HD * 0.27, HD * 0.23]], { seg: 14, around: 24, color: (u, a) => (Math.sin(a) > 0.55 && breed.pattern !== 'pug' && u < 0.75 ? coat.head({ x: 0, y: 0.1, z: 0.9 }) : muzzleColor(0, Math.sin(a))) }), face);
  } else {
    for (const s of [-1, 1]) {
      furry(paintedSphere(HD * 0.24, HD * 0.2, HD * 0.2, () => muzzleColor(0, 0), 20), face, [s * HD * 0.17, -HD * 0.34, HD * 0.78 + ML]);
    }
  }
  const noseZ = flat ? HD * 0.97 + ML : tip[2] + HD * 0.2;
  const noseColor = species === 'cat' ? (breed.pattern === 'points' || isDarkBase ? '#3a2a2c' : '#e58a86') : '#1c1718';
  const noseSize = species === 'cat' ? HD * 0.085 : HD * 0.15;
  mesh(sphere(noseSize, 20), plain(noseColor, { roughness: 0.28 }), face, [0, flat ? -HD * 0.24 : -HD * 0.19, noseZ], [1.25, 0.82, 0.85]);

  const jaw = group(face, [0, -HD * 0.42, HD * 0.55]);
  const jawLen = flat ? HD * 0.25 : ML * 0.75 + HD * 0.18;
  furry(loft([[0, -HD * 0.02, 0], [0, -HD * 0.04, jawLen]], [[HD * 0.28, HD * 0.12], [HD * 0.17, HD * 0.085]], { seg: 6, around: 16, color: () => muzzleColor(0, -1) }), jaw);
  const mouthIn = mesh(sphere(HD * 0.15, 14), plain('#5a2028'), jaw, [0, HD * 0.04, jawLen * 0.7], [1.1, 0.35, 1.2]);
  const tongue = mesh(sphere(HD * 0.13, 16), plain('#ef7d88', { roughness: 0.35 }), jaw, [0, HD * 0.05, jawLen * 0.85], [0.9, 0.25, 1.45]);

  /* eyes with blinking lids */
  const eyes = [];
  const eyeR = HD * (species === 'cat' ? 0.19 : 0.145);
  for (const s of [-1, 1]) {
    const x = s * HD * 0.4;
    const y = HD * (flat ? 0.02 : 0.07);
    const z = Math.sqrt(Math.max(0, 1 - (x / HD) ** 2 - (y / (HD * 0.92)) ** 2)) * HD * 0.9 - eyeR * 0.45;
    const eye = group(face, [x, y, z]);
    eye.rotation.y = s * 0.26;
    mesh(sphere(eyeR, 24), plain(species === 'cat' ? breed.eye : mix(breed.eye, '#000000', 0.15), { roughness: 0.12, metalness: 0.1 }), eye).castShadow = false;
    const pupil = mesh(sphere(eyeR * (species === 'cat' ? 0.62 : 0.66), 18), plain('#0d0a0c', { roughness: 0.1 }), eye, [0, 0, eyeR * 0.55], species === 'cat' ? [0.55, 1.15, 0.8] : [1, 1, 0.8]);
    pupil.castShadow = false;
    const shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
    mesh(sphere(eyeR * 0.2, 10), shine, eye, [-eyeR * 0.28, eyeR * 0.36, eyeR * 1.02]).castShadow = false;
    mesh(sphere(eyeR * 0.09, 8), shine, eye, [eyeR * 0.3, -eyeR * 0.26, eyeR * 1.04]).castShadow = false;
    const lidColor = coat.head({ x: x / HD, y: 0.2, z: 0.85 });
    const lid = mesh(new THREE.SphereGeometry(eyeR * 1.13, 20, 12, 0, TAU, 0, Math.PI / 2), furSolid(lidColor), eye);
    lid.castShadow = false;
    const closed = mesh(torus(eyeR * 0.72, eyeR * 0.09, Math.PI, 20), plain('#1d1416'), eye, [0, eyeR * 0.08, eyeR * 1.14], null, [0, 0, Math.PI]);
    closed.visible = false;
    eyes.push({ eye, lid, closed });
  }
  if (species === 'dog') {
    for (const s of [-1, 1]) furry(paintedSphere(HD * 0.15, HD * 0.045, HD * 0.08, () => mix(coat.head({ x: s * 0.35, y: 0.38, z: 0.8 }), '#fff4e0', 0.18), 14), face, [s * HD * 0.38, HD * 0.34, HD * 0.72], null, [0.2, s * 0.3, s * 0.12]);
  } else {
    const whisker = new THREE.MeshBasicMaterial({ color: isDarkBase ? 0xdddddd : 0xfffdf8, transparent: true, opacity: 0.75 });
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const w = mesh(cyl(0.0022, 0.0006, HD * 1.05, 5), whisker, face, [s * HD * 0.68, -HD * 0.33 + i * HD * 0.07, HD * 0.78], null, [0, -s * 0.25, s * (Math.PI / 2 + i * 0.17)]);
        w.castShadow = false;
      }
    }
  }

  /* ears */
  const ears = [];
  const EL = breed.ear;
  for (const s of [-1, 1]) {
    let ear;
    if (breed.ears === 'floppy') {
      ear = group(face, [s * HD * 0.76, HD * 0.42, -HD * 0.05]);
      furry(loft([[0, 0, 0], [s * EL * 0.3, -EL * 0.42, EL * 0.05], [s * EL * 0.22, -EL * 1.12, EL * 0.16]], [[HD * 0.11, HD * 0.24], [HD * 0.1, HD * 0.34], [HD * 0.07, HD * 0.2]], { seg: 14, around: 18, color: () => (breed.pattern === 'soft' ? mix(base, dark, 0.22) : earColor) }), ear, null, null, null, breed.curly ? 0.5 : 0);
    } else {
      const folded = breed.ears === 'folded';
      ear = group(face, [s * HD * 0.55, HD * 0.66, -HD * 0.04]);
      ear.rotation.z = -s * (folded ? 0.55 : 0.34);
      const h = folded ? EL * 0.75 : EL;
      const path = folded ? [[0, -0.02, 0], [0, h * 0.55, 0], [0, h * 0.58, EL * 0.62]] : [[0, -0.04, 0], [0, h * 0.5, -0.005], [0, h, 0]];
      furry(loft(path, [[HD * 0.3, HD * 0.13], [HD * 0.2, HD * 0.08], [0.012, 0.01]], { seg: 12, around: 18, color: () => earColor }), ear);
      if (!folded) mesh(loft([[0, h * 0.06, HD * 0.085], [0, h * 0.4, HD * 0.062], [0, h * 0.74, HD * 0.024]], [[HD * 0.18, HD * 0.035], [HD * 0.11, HD * 0.025], [0.006, 0.004]], { seg: 8, around: 12 }), furSolid(mix('#f0a09a', base, 0.25)), ear).castShadow = false;
      if (breed.ears === 'tufted') mesh(cone(HD * 0.045, EL * 0.34, 7), furSolid(dark), ear, [0, h * 1.13, 0]);
    }
    ears.push({ g: ear, s, rz: ear.rotation.z, rx: ear.rotation.x });
  }

  /* legs */
  const legs = [];
  const legTop = -R * 0.3;
  [
    { id: 'fl', x: 1, z: 1 },
    { id: 'fr', x: -1, z: 1 },
    { id: 'bl', x: 1, z: -1 },
    { id: 'br', x: -1, z: -1 },
  ].forEach(({ id, x, z }) => {
    const front = z > 0;
    const hipX = x * (front ? R : HR) * 0.56;
    const hipZ = front ? L / 2 - R * 0.55 : -L / 2 + HR * 0.55;
    const hip = group(pivot, [hipX, legTop, hipZ]);
    const total = LEG + R * 0.38;
    const up = total * 0.5;
    const low = total * 0.5;
    const thigh = front ? 1.45 : 1.85;
    furry(loft([[0, R * 0.22, 0], [0, -up * 0.45, front ? 0.005 : -0.012], [0, -up, 0]], [[LR * thigh, LR * thigh * 1.15], [LR * 1.18, LR * 1.3], [LR, LR * 1.02]], { seg: 12, around: 18, color: (u) => coat.leg(u, false) }), hip, null, null, null, 0.18);
    const knee = group(hip, [0, -up, 0]);
    furry(loft([[0, 0.02, 0], [0, -low * 0.5, front ? 0 : 0.006], [0, -low + LR * 0.35, 0.008]], [[LR * 1.02, LR * 1.04], [LR * 0.84, LR * 0.86], [LR * 0.9, LR * 0.92]], { seg: 10, around: 16, color: (u) => coat.leg(u, true) }), knee);
    const paw = group(knee, [0, -low, 0]);
    const pawColor = coat.leg(1, true);
    furry(paintedSphere(LR * 1.22, LR * 0.72, LR * 1.45, () => pawColor, 20), paw, [0, LR * 0.2, LR * 0.38]);
    for (const t of [-0.55, 0, 0.55]) furry(paintedSphere(LR * 0.4, LR * 0.4, LR * 0.5, () => pawColor, 10), paw, [t * LR, LR * 0.05, LR * 1.45]);
    const sole = group(paw, [0, -LR * 0.52, LR * 0.45]);
    legs.push({ id, x, front, hip, knee, paw, sole, upLen: up, lowLen: low, base: hip.position.clone() });
  });

  /* tail */
  const tail = [];
  const TAILS = {
    bob: { n: 3, len: 0.24, r: [0.11, 0.07], lift: -0.55, curl: 0.16 },
    feather: { n: 6, len: 0.72, r: [0.095, 0.045], lift: -0.5, curl: 0.11 },
    curl: { n: 7, len: species === 'dog' ? 0.66 : 0.6, r: [0.1, 0.065], lift: 0.12, curl: breed.pattern === 'pug' ? 0.78 : 0.46 },
    pom: { n: 4, len: 0.38, r: [0.045, 0.036], lift: 0.1, curl: 0.04 },
    thin: { n: 6, len: 0.6, r: [0.065, 0.018], lift: -0.7, curl: 0.12 },
    long: { n: 9, len: 0.84, r: [0.062, 0.042], lift: -0.62, curl: 0.19 },
    bushy: { n: 8, len: 0.78, r: [0.125, 0.1], lift: -0.52, curl: 0.18 },
  };
  const T = TAILS[breed.tail];
  const segLen = T.len / T.n;
  let parent = group(pivot, [0, HR * 0.42, -L / 2 + HR * 0.02]);
  const tailBase = parent;
  for (let i = 0; i < T.n; i++) {
    const joint = group(parent, i ? [0, 0, -segLen] : null);
    const r0 = lerp(T.r[0], T.r[1], i / T.n);
    const r1 = lerp(T.r[0], T.r[1], (i + 1) / T.n);
    furry(loft([[0, 0, 0], [0, 0, -segLen]], [[r0, r0], [r1, r1]], { seg: 3, around: 14, color: (u) => tailColor((i + u) / T.n) }), joint, null, null, null, 0.1);
    tail.push(joint);
    parent = joint;
  }
  if (breed.tail === 'pom') {
    const c = tailColor(1);
    furry(paintedSphere(0.12, 0.12, 0.12, () => c, 18), parent, [0, 0, -segLen], null, null, 0.25);
  }

  /* ------------------------------------------------------------ fluff */
  if (breed.fluff > 0.05) {
    const budget = Math.round((config.lite ? 1300 : 2800) * breed.fluff);
    const totalW = fluffy.reduce((s, f) => s + f.w, 0);
    const geo = breed.curly ? new THREE.IcosahedronGeometry(0.027, 0) : cone(0.017, species === 'cat' ? 0.07 : 0.055, 5);
    if (!breed.curly) geo.translate(0, 0.018, 0);
    const tuftMat = new THREE.MeshStandardMaterial({ roughness: 0.95, color: 0xffffff });
    const o = new THREE.Object3D();
    const n = new THREE.Vector3();
    const c = new THREE.Color();
    const yUp = new THREE.Vector3(0, 1, 0);
    fluffy.forEach(({ m, w }) => {
      const count = Math.max(24, Math.round((budget * w) / totalW));
      const inst = new THREE.InstancedMesh(geo, tuftMat, count);
      const p = m.geometry.getAttribute('position');
      const nn = m.geometry.getAttribute('normal');
      const col = m.geometry.getAttribute('color');
      for (let i = 0; i < count; i++) {
        const k = Math.floor(rnd(0, p.count - 0.001));
        o.position.fromBufferAttribute(p, k);
        n.fromBufferAttribute(nn, k);
        if (breed.curly) {
          o.position.addScaledVector(n, 0.008);
          o.rotation.set(rnd(0, 3), rnd(0, 3), 0);
          o.scale.setScalar(rnd(0.7, 1.15));
        } else {
          o.position.addScaledVector(n, -0.008);
          /* hair lies along the body, flowing towards the tail */
          n.multiplyScalar(0.32).add(new THREE.Vector3(rnd(-0.2, 0.2), -0.3 + rnd(-0.2, 0.2), -0.95)).normalize();
          o.quaternion.setFromUnitVectors(yUp, n);
          o.scale.setScalar(rnd(0.6, 1.1) * (0.55 + breed.fluff * 0.55));
        }
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
        if (col) c.setRGB(col.getX(k), col.getY(k), col.getZ(k));
        else c.set(base);
        /* slight variation, matched to the brightness of the coat underneath */
        c.multiplyScalar(rnd(0.72, 0.88));
        inst.setColorAt(i, c);
      }
      inst.receiveShadow = true;
      m.add(inst);
    });
  }

  /* ------------------------------------------------------------ anchors */
  const mouthPoint = group(face, [0, -HD * 0.45, noseZ + HD * 0.02]);
  const headTop = group(face, [0, HD * 0.9, 0]);
  const neckRing = group(neck, [0, neckEnd[1] * 0.45, neckEnd[2] * 0.45]);
  neckRing.rotation.x = Math.atan2(neckEnd[2], neckEnd[1]);
  const neckR = lerp(R * 0.56, HD * 0.62, 0.35);
  const backPoint = group(pivot, [0, R * 1.02, 0]);

  const dims = { L, R, HR, LEG, LR, HD, ML, neckR, noseZ, eyeR, standY: LEG + R * 0.68 + LR * 0.4 };

  /* ------------------------------------------------------------ posing */
  const scale = SIZES[config.size] * (species === 'cat' ? 0.86 : 1) || 1;
  root.scale.setScalar(scale);
  const state = { ...POSES.stand };
  let target = { ...POSES.stand };
  let poseName = 'stand';

  /* angle at which a sitting pet's front paws and rump both reach the floor */
  const sitPitch = (() => {
    let lo = -1.25;
    let hi = 0;
    for (let i = 0; i < 24; i++) {
      const p = (lo + hi) / 2;
      const hipZ = L / 2 - R * 0.55;
      const frontPaw = legTop * Math.cos(p) - hipZ * Math.sin(p) - (LEG + R * 0.38) - LR * 0.52;
      const rz = -L / 2 + HR * 0.5;
      const rump = -HR * 0.95 * Math.cos(p) - rz * Math.sin(p);
      if (frontPaw > rump) lo = p;
      else hi = p;
    }
    return clamp((lo + hi) / 2, -0.95, -0.1);
  })();

  function resolve(name, extra) {
    const p = { ...POSES.stand, ...(POSES[name] || {}), ...extra };
    if (p.sit) {
      p.pitch = sitPitch;
      p.neck += -sitPitch * 0.55;
      p.head += -sitPitch * 0.4;
      /* legs hang off a tilted body: counter-rotate so they stay planted */
      p.fl += -sitPitch;
      p.fr += -sitPitch;
      p.bl += -sitPitch;
      p.br += -sitPitch;
    } else if (p.pitch) {
      if (name === 'eat') {
        p.bl -= p.pitch;
        p.br -= p.pitch;
        p.fl -= p.pitch * 0.4;
        p.fr -= p.pitch * 0.4;
      } else {
        for (const k of ['fl', 'fr', 'bl', 'br']) p[k] -= p.pitch;
      }
    }
    return p;
  }

  const motion = { walk: 0, phase: 0, speed: 0, time: 0, blink: 0, nextBlink: 2, ear: 0, nextEar: 3, headTrack: 0, trackTilt: 0, chew: 0, pant: 0, shake: 0, pawWork: 0 };
  const v = new THREE.Vector3();
  const lowest = () => {
    let min = Infinity;
    legs.forEach((leg) => {
      leg.sole.getWorldPosition(v);
      min = Math.min(min, v.y);
    });
    for (const [x, y, z] of [[0, -HR * 0.95, -L / 2 + HR * 0.5], [0, -R * 1.02, L * 0.17]]) {
      v.set(x, y, z);
      pivot.localToWorld(v);
      min = Math.min(min, v.y);
    }
    return min;
  };

  function apply(s, t, still) {
    const breath = still ? 0 : Math.sin(t * (poseName === 'sleep' ? 1.5 : 2.6));
    pivot.scale.set(1 + breath * 0.012, 1 + breath * 0.018, 1);
    pivot.rotation.set(s.pitch, 0, s.roll + (still ? 0 : Math.sin(t * 22) * 0.05 * motion.shake));
    neck.rotation.set(s.neck + (still ? 0 : Math.sin(t * 1.3) * 0.02), s.yaw + motion.headTrack, 0);
    head.rotation.set(s.head - s.neck * 0.15 + motion.trackTilt, motion.headTrack * 0.3 + Math.sin(t * 19) * 0.22 * motion.shake, s.roll * 1.5);

    legs.forEach((leg) => {
      let hip = s[leg.id];
      let knee = s[`${leg.id}k`];
      if (motion.walk > 0.001 && !still) {
        const offset = leg.id === 'fl' || leg.id === 'br' ? 0 : Math.PI;
        const swing = Math.sin(motion.phase + offset);
        hip += swing * (0.42 + motion.speed * 0.12) * motion.walk;
        knee += Math.max(0, Math.cos(motion.phase + offset)) * -0.85 * motion.walk * (leg.front ? -1 : -0.7);
      }
      if (leg.id === 'fr' && motion.pawWork > 0.001 && !still) hip += Math.sin(t * 11) * 0.22 * motion.pawWork;
      leg.hip.rotation.x = hip;
      leg.knee.rotation.x = knee;
      leg.hip.position.set(leg.base.x * (1 + s.spread * 0.55), leg.base.y - s.drop * R * 0.5, leg.base.z);
    });

    tailBase.rotation.set(-T.lift + s.tail * 0.55, 0, 0);
    const wagSpeed = species === 'dog' ? 9 : 2.2;
    tail.forEach((j, i) => {
      const wag = still ? 0 : Math.sin(t * wagSpeed * (0.45 + s.wag * 0.55) - i * (species === 'cat' ? 0.55 : 0.28)) * s.wag * (species === 'dog' ? 0.17 : 0.13);
      j.rotation.set(T.curl * (1 - s.curl * 0.7), wag + s.curl * (2.5 / T.n), 0);
    });

    const shut = Math.max(s.eyes, motion.blink);
    eyes.forEach(({ lid, closed }) => {
      lid.rotation.x = lerp(-1.12, 1.57, clamp(shut, 0, 1));
      closed.visible = shut > 0.9;
    });
    const open = s.mouth + motion.chew * Math.abs(Math.sin(t * 11)) * 0.4 + motion.pant * (0.18 + Math.abs(Math.sin(t * 7)) * 0.1);
    jaw.rotation.x = open * 0.55;
    mouthIn.visible = open > 0.08;
    tongue.visible = open > 0.08;
    tongue.scale.z = 1.45 * (0.55 + Math.max(s.tongue, motion.pant) * 0.55);
    tongue.rotation.x = motion.chew > 0.1 ? Math.sin(t * 13) * 0.25 : 0;
    ears.forEach(({ g, s: side, rz, rx }, i) => {
      const flick = i === 0 ? motion.ear : 0;
      g.rotation.set(rx - motion.walk * Math.abs(Math.sin(motion.phase)) * 0.08, 0, rz + side * flick * 0.22 + (breed.ears === 'floppy' ? side * motion.shake * Math.sin(t * 24) * 0.5 : 0));
    });

    /* keep whichever part is lowest standing on the surface */
    rig.position.y = 0;
    torso.position.y = dims.standY;
    root.updateWorldMatrix(true, true);
    const min = lowest();
    const floor = root.getWorldPosition(v).y;
    const bob = still ? 0 : Math.abs(Math.sin(motion.phase)) * 0.035 * motion.walk;
    torso.position.y -= (min - floor) / root.scale.y - bob;
    root.updateWorldMatrix(false, true);
  }

  const pet = {
    root,
    rig,
    species,
    breed,
    dims,
    scale,
    colors: { base, light, dark },
    config,
    parts: { torso, pivot, neck, head, face, jaw, legs, tailBase, tail, mouthPoint, headTop, neckRing, backPoint },
    torsoPath,
    torsoRadii,
    coat,
    get pose() {
      return poseName;
    },
    setPose(name, extra) {
      poseName = name;
      target = resolve(name, extra);
    },
    snap() {
      Object.assign(state, target);
    },
    /* 0..1 walking blend, set by whoever moves the pet */
    moving(amount, speed, dt) {
      motion.walk = damp(motion.walk, amount, 9, dt);
      motion.speed = speed;
      motion.phase += dt * (5.5 + speed * 4.2) * (amount > 0.05 ? 1 : 0.3) * (0.62 / Math.sqrt(Math.max(LEG, 0.25)));
    },
    chew(v2) {
      motion.chewT = v2;
    },
    pant(v2) {
      motion.pantT = v2;
    },
    shake(v2) {
      motion.shakeT = v2;
    },
    work(v2) {
      motion.pawT = v2;
    },
    reset() {
      motion.chewT = motion.pantT = motion.shakeT = motion.pawT = 0;
      motion.lookAt = null;
    },
    look(point) {
      motion.lookAt = point ? (motion.lookAt || new THREE.Vector3()).copy(point) : null;
    },
    /* where the mouth ends up (relative to the pet, unrotated) in a pose */
    measure(name, extra) {
      const saved = { ...state };
      const keep = { walk: motion.walk, shake: motion.shake, track: motion.headTrack, tilt: motion.trackTilt, pos: root.position.clone(), rot: root.rotation.y };
      motion.walk = motion.shake = motion.headTrack = motion.trackTilt = 0;
      root.position.set(0, 0, 0);
      root.rotation.y = 0;
      apply(resolve(name, extra), 0, true);
      const mouth = mouthPoint.getWorldPosition(new THREE.Vector3());
      root.position.copy(keep.pos);
      root.rotation.y = keep.rot;
      motion.walk = keep.walk;
      motion.shake = keep.shake;
      motion.headTrack = keep.track;
      motion.trackTilt = keep.tilt;
      apply(saved, 0, true);
      return mouth;
    },
    update(dt, t) {
      const speed = ['sleep', 'sit', 'lie', 'content'].includes(poseName) ? 4 : 7.5;
      for (const k in state) if (typeof state[k] === 'number') state[k] = damp(state[k], target[k], speed, dt);
      motion.time = t;
      motion.nextBlink -= dt;
      if (motion.nextBlink < 0) {
        motion.blinkT = 0.16;
        motion.nextBlink = rnd(1.8, 5);
      }
      motion.blinkT = Math.max(0, (motion.blinkT || 0) - dt);
      motion.blink = motion.blinkT > 0 ? Math.sin((1 - motion.blinkT / 0.16) * Math.PI) : 0;
      motion.nextEar -= dt;
      if (motion.nextEar < 0) {
        motion.earT = 0.35;
        motion.nextEar = rnd(2.5, 7);
      }
      motion.earT = Math.max(0, (motion.earT || 0) - dt);
      motion.ear = motion.earT > 0 ? Math.sin((motion.earT / 0.35) * Math.PI) : 0;
      motion.chew = damp(motion.chew, motion.chewT || 0, 8, dt);
      motion.pant = damp(motion.pant, motion.pantT || 0, 6, dt);
      motion.shake = damp(motion.shake, motion.shakeT || 0, 8, dt);
      motion.pawWork = damp(motion.pawWork, motion.pawT || 0, 8, dt);

      let track = 0;
      let tilt = 0;
      if (motion.lookAt && poseName !== 'sleep') {
        v.copy(motion.lookAt);
        root.worldToLocal(v);
        track = clamp(Math.atan2(v.x, Math.max(v.z, 0.25)), -0.75, 0.75);
        tilt = clamp((dims.standY + 0.25 - v.y) * 0.12, -0.25, 0.3);
      }
      motion.headTrack = damp(motion.headTrack, track, 5, dt);
      motion.trackTilt = damp(motion.trackTilt, tilt, 5, dt);
      apply(state, t, false);
    },
  };
  pet.setPose('stand');
  pet.snap();
  apply(state, 0, true);
  return pet;
}
