/*
 * My Virtual Pet Studio — the painted room, camera, effects and the "director"
 * that makes the pet act out each product.
 */
export function createStudio({ THREE, kit, createPet, props, canvas, lite = false, calm = false, onPetTap }) {
  const { TAU, pal, mix, mat, plain, mesh, group, sphere, cyl, capsule, torus, cone, lathe, box, scatter, brush, texture, glow, spark, heart, letter, sprite, clamp, lerp } = kit;
  const rnd = kit.seeded(2024);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(pal.navy);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  /* =============================================================== ROOM */
  function painted(w, h, draw, repeat = false) {
    const [c, ctx] = kit.canvas(w, h);
    draw(ctx, w, h);
    return texture(c, repeat);
  }

  function buildRoom() {
    const room = group(scene);
    scene.add(new THREE.HemisphereLight(0xfff3e0, new THREE.Color(pal.navy), 1.35));
    const key = new THREE.DirectionalLight(0xffedd6, 2.1);
    key.position.set(-3.2, 5.6, 3.4);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(lite ? 768 : 1536);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 4;
    scene.add(key);
    const rim = new THREE.DirectionalLight(new THREE.Color(pal.apricot), 1.25);
    rim.position.set(3.6, 2.6, -2.2);
    scene.add(rim);
    const lampLight = new THREE.PointLight(0xffc27a, 7, 6, 1.7);
    lampLight.position.set(2.25, 2.35, -2.4);
    scene.add(lampLight);

    /* wooden floor */
    const floorTex = painted(
      1024,
      1024,
      (ctx, w, h) => {
        const plank = 96;
        for (let x = 0; x < w; x += plank) {
          const tone = mix('#c4905a', '#e0b37c', rnd());
          ctx.fillStyle = tone;
          ctx.fillRect(x, 0, plank, h);
          for (let i = 0; i < 90; i++) brush(ctx, x + rnd(8, plank - 8), rnd(0, h), rnd(30, 150), rnd(3, 10), Math.PI / 2 + rnd(-0.03, 0.03), rnd() > 0.5 ? '#f6d3a0' : '#7a4a24', rnd(0.08, 0.24));
          ctx.fillStyle = 'rgba(80,45,20,.45)';
          ctx.fillRect(x, 0, 3, h);
          ctx.fillRect(x, rnd(0, h), plank, 3);
        }
      },
      true
    );
    floorTex.repeat.set(2, 2);
    const floor = mesh(new THREE.CircleGeometry(9, 72), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 }), room, [0, 0, 0], null, [-Math.PI / 2, 0, 0]);
    floor.castShadow = false;

    /* rug */
    const rugTex = painted(768, 768, (ctx, w) => {
      const c = w / 2;
      const ring = (r, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(c, c, r, 0, TAU);
        ctx.fill();
      };
      ring(c, pal.orange);
      ring(c * 0.94, pal.cream);
      ring(c * 0.9, pal.navy);
      ring(c * 0.52, mix(pal.navy, '#4f86d9', 0.22));
      for (let i = 0; i < 1500; i++) {
        const a = rnd(0, TAU);
        const r = rnd(0, c * 0.97);
        brush(ctx, c + Math.cos(a) * r, c + Math.sin(a) * r, rnd(14, 40), rnd(4, 9), a + Math.PI / 2, rnd() > 0.5 ? '#ffffff' : '#01102a', rnd(0.04, 0.13));
      }
      ctx.fillStyle = 'rgba(255,244,230,.6)';
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        const x = c + Math.cos(a) * c * 0.71;
        const y = c + Math.sin(a) * c * 0.71;
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, TAU);
        ctx.fill();
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.arc(x + Math.cos(a + k * 0.55) * 21, y + Math.sin(a + k * 0.55) * 21, 6, 0, TAU);
          ctx.fill();
        }
      }
    });
    const rug = mesh(new THREE.CircleGeometry(2.05, 72), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96 }), room, [0, 0.006, 0.15], null, [-Math.PI / 2, 0, 0]);
    rug.castShadow = false;

    /* curved painted wall */
    const wallTex = painted(2048, 768, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, pal.navyDeep);
      g.addColorStop(0.42, pal.navy);
      g.addColorStop(0.72, mix(pal.navy, '#6f9be0', 0.38));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const halo = ctx.createRadialGradient(w * 0.5, h * 0.66, 10, w * 0.5, h * 0.66, w * 0.34);
      halo.addColorStop(0, kit.rgba(pal.orange, 0.78));
      halo.addColorStop(0.5, kit.rgba(pal.orange, 0.2));
      halo.addColorStop(1, kit.rgba(pal.orange, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) {
        const x = rnd(0, w);
        const y = rnd(0, h);
        const a = Math.atan2(y - h * 0.66, x - w * 0.5) + Math.PI / 2;
        brush(ctx, x, y, rnd(30, 120), rnd(8, 26), a + rnd(-0.3, 0.3), rnd() > 0.55 ? (rnd() > 0.5 ? pal.apricot : '#79a6ea') : '#00081c', rnd(0.05, 0.14));
      }
      /* wainscot */
      const top = h * 0.74;
      ctx.fillStyle = pal.sand;
      ctx.fillRect(0, top, w, h - top);
      for (let x = 20; x < w; x += 128) {
        ctx.strokeStyle = 'rgba(255,255,255,.65)';
        ctx.lineWidth = 5;
        ctx.strokeRect(x, top + 36, 92, h - top - 62);
        ctx.strokeStyle = 'rgba(130,90,50,.28)';
        ctx.strokeRect(x + 5, top + 41, 92, h - top - 62);
      }
      for (let i = 0; i < 500; i++) brush(ctx, rnd(0, w), rnd(top, h), rnd(20, 80), rnd(5, 14), rnd(-0.1, 0.1), rnd() > 0.5 ? '#ffffff' : '#a8764a', rnd(0.08, 0.2));
      ctx.fillStyle = pal.cream;
      ctx.fillRect(0, top - 6, w, 20);
      ctx.fillStyle = pal.orange;
      ctx.fillRect(0, top - 14, w, 8);
    });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 5.2, 72, 1, true, Math.PI * 0.35, Math.PI * 1.3), new THREE.MeshStandardMaterial({ map: wallTex, side: THREE.BackSide, roughness: 0.95, emissive: 0xffffff, emissiveMap: wallTex, emissiveIntensity: 0.18 }));
    wall.position.y = 2.55;
    wall.receiveShadow = true;
    room.add(wall);

    const onWall = (angle, y, radius = 5.42) => {
      const g = group(room, [Math.sin(angle) * radius, y, Math.cos(angle) * radius]);
      g.rotation.y = angle + Math.PI;
      return g;
    };

    /* window with a painted sky */
    const windowG = onWall(Math.PI + 0.36, 2.15, 5.3);
    const skyTex = painted(256, 320, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7fc1f2');
      g.addColorStop(0.7, '#ffe0bd');
      g.addColorStop(1, '#ffb877');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 130; i++) brush(ctx, rnd(0, w), rnd(0, h * 0.75), rnd(20, 60), rnd(6, 16), rnd(-0.2, 0.2), '#ffffff', rnd(0.08, 0.28));
      ctx.fillStyle = '#fff2c4';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.28, 26, 0, TAU);
      ctx.fill();
      for (const [col, y] of [['#7fa86a', 0.82], ['#587f55', 0.9]]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 32) ctx.lineTo(x, h * y + Math.sin(x / 40 + y * 9) * 14);
        ctx.lineTo(w, h);
        ctx.fill();
      }
    });
    mesh(new THREE.PlaneGeometry(1.25, 1.55), new THREE.MeshBasicMaterial({ map: skyTex }), windowG).castShadow = false;
    const frame = mat(pal.cream);
    for (const [w, h, x, y] of [[1.45, 0.11, 0, 0.82], [1.45, 0.11, 0, -0.82], [0.11, 1.74, -0.67, 0], [0.11, 1.74, 0.67, 0], [0.05, 1.55, 0, 0], [1.25, 0.05, 0, 0.05]]) mesh(box(w, h, 0.09, 0.025), frame, windowG, [x, y, 0.04]);
    mesh(box(1.65, 0.1, 0.28, 0.03), frame, windowG, [0, -0.9, 0.12]);
    for (const s of [-1, 1]) mesh(capsule(0.16, 1.5), mat(pal.orange, { roughness: 1 }), windowG, [s * 0.88, -0.04, 0.12], [1, 1, 0.45], [0, 0, s * 0.045]);
    const cloud = sprite(glow(), '#ffffff', 0.5, windowG, [-0.3, 0.35, 0.03], 0.75);
    cloud.scale.set(0.62, 0.24, 1);

    /* shelf with little treasures */
    const shelf = onWall(Math.PI - 0.43, 2.15, 5.28);
    mesh(box(1.5, 0.09, 0.34, 0.03), mat('#a8713f'), shelf, [0, 0, 0.1]);
    mesh(box(0.28, 0.4, 0.2, 0.05), mat(pal.orange), shelf, [-0.48, 0.25, 0.1]);
    mesh(box(0.2, 0.3, 0.18, 0.04), mat(pal.cream), shelf, [-0.18, 0.2, 0.1]);
    mesh(lathe([[0, 0], [0.13, 0], [0.17, 0.2], [0.1, 0.25], [0, 0.25]]), mat('#5fb7d4'), shelf, [0.15, 0.05, 0.1]);
    mesh(sphere(0.12, 18), mat('#cfe04a'), shelf, [0.5, 0.17, 0.12]);

    /* framed paw print */
    const art = onWall(Math.PI - 0.12, 2.95, 5.38);
    mesh(box(0.9, 0.68, 0.06, 0.025), mat('#a8713f'), art);
    mesh(box(0.74, 0.52, 0.03, 0.01), mat(pal.cream), art, [0, 0, 0.035]);
    mesh(sphere(0.12, 16), mat(pal.orange), art, [0, -0.06, 0.07], [1.15, 0.95, 0.2]);
    [[-0.17, 0.07], [-0.065, 0.16], [0.065, 0.16], [0.17, 0.07]].forEach(([x, y]) => mesh(sphere(0.05, 12), mat(pal.orange), art, [x, y, 0.07], [1, 1.2, 0.25]));

    /* pendant lamp */
    const pendant = group(room, [2.25, 3.55, -2.7]);
    mesh(cyl(0.008, 0.008, 1.6, 6), plain('#23232b'), pendant, [0, 0.2, 0]).castShadow = false;
    mesh(lathe([[0.06, 0], [0.16, -0.06], [0.42, -0.34], [0.44, -0.37]]), mat(pal.orange, { side: THREE.DoubleSide, roughness: 0.35 }), pendant, [0, -0.55, 0]).castShadow = false;
    mesh(sphere(0.13, 18), new THREE.MeshBasicMaterial({ color: 0xfff0cc }), pendant, [0, -0.88, 0]).castShadow = false;
    sprite(glow(), '#ffc27a', 1.5, pendant, [0, -0.9, 0.05], 0.55, true);

    /* plants */
    const leaves = [];
    const plant = (x, z, s) => {
      const p = group(room, [x, 0, z]);
      p.scale.setScalar(s);
      mesh(lathe([[0, 0], [0.26, 0], [0.36, 0.46], [0.39, 0.5], [0.31, 0.52], [0, 0.47]]), mat(pal.cream), p);
      mesh(torus(0.335, 0.022), mat(pal.orange), p, [0, 0.38, 0], null, [Math.PI / 2, 0, 0]);
      const crown = group(p, [0, 0.5, 0]);
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4;
        const lean = 0.25 + (i / 17) * 0.75;
        const stem = group(crown);
        stem.rotation.set(Math.cos(a) * lean, 0, Math.sin(a) * lean);
        const h = 0.95 - lean * 0.4;
        mesh(sphere(0.2, 14), mat(i % 2 ? pal.leaf : mix(pal.leaf, '#9bd07a', 0.35)), stem, [0, h, 0], [0.55, 1.55, 0.14], [0, a, 0]);
        mesh(cyl(0.012, 0.016, h, 6), mat('#3f6b43'), stem, [0, h / 2, 0]);
      }
      leaves.push(crown);
    };
    plant(-3.15, -1.75, 1.15);
    plant(3.45, -1.3, 0.85);

    /* toy basket */
    const basket = group(room, [-2.75, 0, 0.1]);
    mesh(lathe([[0, 0.02], [0.34, 0.02], [0.43, 0.36], [0.4, 0.38], [0.32, 0.1], [0, 0.08]]), mat('#b98650', { pattern: (ctx, w, h) => { ctx.strokeStyle = 'rgba(90,50,20,.45)'; ctx.lineWidth = 7; for (let y = 8; y < h; y += 26) { ctx.beginPath(); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y + ((x / 16) % 2) * 9); ctx.stroke(); } }, key: 'wicker', repeat: [3, 1], side: THREE.DoubleSide }), basket);
    mesh(sphere(0.17, 20), mat(pal.orange), basket, [-0.1, 0.34, 0]);
    mesh(sphere(0.13, 20), mat('#5fb7d4'), basket, [0.17, 0.33, 0.06]);
    mesh(torus(0.13, 0.04), mat('#ec8fa9'), basket, [0.02, 0.44, -0.08], null, [1.2, 0.4, 0]);

    const motes = Array.from({ length: lite ? 12 : 24 }, (_, i) => {
      const s = sprite(glow(), i % 2 ? '#fff4e0' : pal.apricot, rnd(0.035, 0.11), room, [rnd(-3, 3), rnd(0.4, 3.2), rnd(-3, 0.8)], rnd(0.25, 0.65), true);
      return { s, x: s.position.x, y: s.position.y, p: rnd(0, TAU), v: rnd(0.15, 0.45) };
    });

    return (t) => {
      motes.forEach((m) => m.s.position.set(m.x + Math.cos(t * m.v + m.p) * 0.2, m.y + Math.sin(t * m.v * 1.3 + m.p) * 0.2, m.s.position.z));
      cloud.position.x = ((t * 0.035) % 1) * 0.72 - 0.36;
      leaves.forEach((l, i) => (l.rotation.z = Math.sin(t * 0.8 + i * 2) * 0.025));
    };
  }
  const roomTick = buildRoom();

  /* ============================================================ EFFECTS */
  const live = [];
  const TEX = { heart: heart(), spark: spark(), glow: glow(), z: letter('z') };
  function emit(type, pos, opts = {}) {
    if (live.length > 140) return;
    const kinds = {
      heart: { map: 'heart', color: '#ff6b7f', size: 0.17, life: 1.5, vy: 0.55, spread: 0.25 },
      z: { map: 'z', color: '#fff4e6', size: 0.14, life: 2.4, vy: 0.32, vx: 0.14, grow: 1.4, spread: 0.02 },
      sparkle: { map: 'spark', color: '#fff6c8', size: 0.17, life: 0.7, vy: 0.2, spread: 0.45, additive: true },
      fur: { map: 'glow', color: opts.color || '#ffffff', size: 0.085, life: 1.2, vy: 0.35, spread: 0.55, gravity: -0.6 },
      bubble: { map: 'glow', color: '#e6f7ff', size: 0.12, life: 1.7, vy: 0.4, spread: 0.3, grow: 0.5 },
      steam: { map: 'glow', color: '#ffffff', size: 0.11, life: 0.9, vy: 0.45, spread: 0.18, grow: 1.6, opacity: 0.5 },
      mist: { map: 'glow', color: '#dff3ff', size: 0.1, life: 1.1, vy: 0, spread: 0.22, grow: 2.6, opacity: 0.55 },
      calm: { map: 'glow', color: '#d9c8ff', size: 0.16, life: 2.8, vy: 0.18, spread: 0.12, grow: 2.4, opacity: 0.45 },
      drop: { map: 'glow', color: '#9fdcff', size: 0.065, life: 0.8, vy: 0.7, spread: 0.9, gravity: -3.4 },
      crumb: { map: 'glow', color: pal.kibble, size: 0.06, life: 0.7, vy: 0.55, spread: 0.5, gravity: -3.2 },
    };
    const k = { opacity: 0.95, grow: 0, gravity: 0, vx: 0, ...kinds[type] };
    const s = sprite(TEX[k.map], k.color, k.size, scene, [pos.x, pos.y, pos.z], k.opacity, k.additive);
    const v = opts.vel ? opts.vel.clone() : V(k.vx + rnd(-k.spread, k.spread), k.vy * rnd(0.6, 1.4), rnd(-k.spread, k.spread));
    if (opts.vel) v.add(V(rnd(-k.spread, k.spread), rnd(-k.spread, k.spread), rnd(-k.spread, k.spread)));
    live.push({ s, v, k, age: 0 });
  }
  const burst = (type, pos, n, opts) => {
    for (let i = 0; i < n; i++) emit(type, pos, opts);
  };
  function effects(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const p = live[i];
      p.age += dt;
      const f = p.age / p.k.life;
      if (f >= 1) {
        scene.remove(p.s);
        p.s.material.dispose();
        live.splice(i, 1);
        continue;
      }
      p.v.y += p.k.gravity * dt;
      p.s.position.addScaledVector(p.v, dt);
      if (p.s.position.y < 0.02) p.s.position.y = 0.02;
      p.s.scale.setScalar(p.k.size * (1 + p.k.grow * f) * Math.min(1, f * 7));
      p.s.material.opacity = p.k.opacity * (1 - f * f);
    }
  }

  /* ================================================================ PET */
  let pet = null;
  let petConfig = null;
  let heading = 0.45;
  let accessories = [];
  let accessoryItems = [];
  const move = { amount: 0, speed: 1 };

  const petInfo = () => ({
    lite,
    reach: clamp(((pet.dims.L + pet.dims.HD * 1.5) * pet.scale) / 1.4, 0.62, 1.3),
    height: (pet.dims.standY + pet.dims.HD * 1.5) * pet.scale,
  });
  const forward = (a = heading) => V(Math.sin(a), 0, Math.cos(a));
  const world = (obj, offset) => {
    pet.root.updateWorldMatrix(true, true);
    return offset ? obj.localToWorld(offset.clone()) : obj.getWorldPosition(V());
  };
  const headPos = () => world(pet.parts.headTop);
  const mouthPos = () => world(pet.parts.mouthPoint);
  const backPos = () => world(pet.parts.backPoint);

  function dress() {
    accessoryItems.forEach((a) => a.remove());
    const kind = current?.spec.incompatible ? null : current?.spec.kind;
    const covered = {
      cloak: ['hat', 'flowers', 'bandana', 'bowtie', 'collar'],
      cone: ['bandana', 'bowtie'],
      tee: ['bandana', 'collar'],
      fleece: ['bandana', 'collar'],
      tracker: ['collar', 'bandana'],
    }[kind] || [];
    accessoryItems = accessories.filter((a) => !covered.includes(a.name)).map((a) => props.accessory(pet, a.name, a.color));
  }

  function setPet(config) {
    const old = pet;
    const keep = current?.spec;
    clearProduct();
    accessoryItems.forEach((a) => a.remove());
    accessoryItems = [];
    petConfig = config;
    pet = createPet(kit, { ...config, lite });
    if (old) {
      pet.root.position.set(old.root.position.x, 0, old.root.position.z);
      kit.dispose(old.root);
    } else pet.root.position.set(-0.15, 0, 0.45);
    pet.root.rotation.y = heading;
    scene.add(pet.root);
    if (keep) showProduct(keep);
    else {
      dress();
      run(idle());
    }
    burst('sparkle', V(pet.root.position.x, 0.8, pet.root.position.z + 0.4), 10);
  }

  function setAccessories(list) {
    accessories = list;
    if (pet) dress();
  }

  /* =========================================================== DIRECTOR */
  let routine = null;
  let current = null; /* product on stage */
  let resume = null;

  function run(gen) {
    routine = (function* () {
      yield;
      pet.reset();
      if (pet.root.position.y > 0.02) {
        const down = pet.root.position.clone().addScaledVector(forward(), 0.5);
        down.y = 0;
        down.z = clamp(down.z + 0.45, -0.4, 1.25);
        yield* hop(down, 0.35, 0.5);
      }
      yield* gen;
    })();
    routine.next(0);
  }

  function* wait(seconds, each) {
    let t = 0;
    while (t < seconds) {
      const dt = yield;
      t += dt;
      each?.(dt, t);
    }
  }
  const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  function turn(goal, dt, rate = 7) {
    heading += angleDelta(heading, goal) * Math.min(1, dt * rate);
    pet.root.rotation.y = heading;
  }
  function* face(angle) {
    for (let t = 0; t < 1.4 && Math.abs(angleDelta(heading, angle)) > 0.06; ) {
      const dt = yield;
      t += dt;
      turn(angle, dt);
      move.amount = 0.45;
      move.speed = 0.5;
    }
  }
  /* one frame of walking towards a point; returns the remaining distance */
  function stride(target, speed, dt) {
    const dx = target.x - pet.root.position.x;
    const dz = target.z - pet.root.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.02) return dist;
    const goal = Math.atan2(dx, dz);
    turn(goal, dt, 6 + speed);
    const aligned = Math.max(0, Math.cos(angleDelta(heading, goal)));
    const step = Math.min(dist, speed * dt * aligned * aligned);
    pet.root.position.x += Math.sin(goal) * step;
    pet.root.position.z += Math.cos(goal) * step;
    move.amount = 1;
    move.speed = speed;
    return dist - step;
  }
  function* walkTo(target, speed = 0.95, finalAngle) {
    pet.setPose('stand', { wag: 0.55 });
    for (let t = 0; t < 7; ) {
      const dt = yield;
      t += dt;
      if (stride(target, speed, dt) < 0.07) break;
    }
    if (finalAngle !== undefined) yield* face(finalAngle);
  }
  function* hop(target, height = 0.4, duration = 0.55, pose = 'pounce') {
    const from = pet.root.position.clone();
    pet.setPose(pose);
    for (let t = 0; t < duration; ) {
      const dt = yield;
      t = Math.min(duration, t + dt);
      const k = t / duration;
      pet.root.position.lerpVectors(from, target, k);
      pet.root.position.y = lerp(from.y, target.y, k) + Math.sin(k * Math.PI) * height;
    }
    pet.root.position.copy(target);
    pet.setPose('stand');
  }

  function* idle() {
    for (;;) {
      const pick = calm ? rnd(0, 0.55) : rnd();
      pet.look(null);
      if (pick < 0.28) {
        pet.setPose('stand', { wag: 0.4 });
        pet.pant(pet.species === 'dog' ? 0.7 : 0);
        yield* wait(rnd(2, 4));
      } else if (pick < 0.55) {
        pet.pant(0);
        pet.setPose('sit');
        const look = V(rnd(-2, 2), rnd(0.4, 1.6), 3);
        pet.look(look);
        yield* wait(rnd(3, 5), (dt, t) => {
          if (t > 2) pet.look(look.set(Math.sin(t * 0.8) * 2, 1, 3));
        });
      } else if (pick < 0.85) {
        pet.pant(0);
        yield* walkTo(V(rnd(-1.15, 0.8), 0, rnd(-0.35, 0.95)), rnd(0.6, 0.95), rnd(-0.7, 0.9));
      } else if (pick < 0.93) {
        pet.setPose('playbow');
        yield* wait(1.4);
      } else {
        pet.pant(0);
        pet.setPose('lie');
        yield* wait(rnd(3, 5.5));
      }
    }
  }

  /* find the head angle that puts the mouth at the height of the food */
  function reach(target, angle) {
    let best = null;
    for (const pitch of [0.16, 0.3, 0.44, 0.56]) {
      let lo = -0.5;
      let hi = 1.75;
      for (let i = 0; i < 13; i++) {
        const neck = (lo + hi) / 2;
        if (pet.measure('eat', { pitch, neck }).y > target.y + 0.045) lo = neck;
        else hi = neck;
      }
      const neck = (lo + hi) / 2;
      const m = pet.measure('eat', { pitch, neck });
      const miss = Math.abs(m.y - target.y - 0.045);
      if (!best || miss < best.miss) best = { pitch, neck, m, miss };
      if (miss < 0.06) break;
    }
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const stand = V(target.x - (best.m.x * c + best.m.z * s), 0, target.z - (-best.m.x * s + best.m.z * c));
    return { stand, pose: { pitch: best.pitch, neck: best.neck } };
  }

  /* what the pet does for each kind of product */
  const ACTS = {
    *wear({ spec }) {
      yield* walkTo(V(-0.1, 0, 0.5), 1, 0.35);
      burst('sparkle', backPos(), 16);
      pet.setPose('happy');
      yield* hop(pet.root.position.clone(), 0.28, 0.45, 'happy');
      for (;;) {
        pet.setPose('stand', { wag: 0.7 });
        yield* face(spec.kind === 'diaper' || spec.kind === 'supportHarness' ? 2.0 : 1.15);
        yield* wait(3.4);
        yield* face(0.3);
        pet.setPose('happy');
        pet.pant(pet.species === 'dog' ? 1 : 0);
        yield* wait(1.6);
        pet.pant(0);
        if (!calm) {
          const start = heading;
          yield* wait(1.5, (dt, t) => {
            heading = start + (Math.min(t / 1.5, 1) * TAU);
            pet.root.rotation.y = heading;
            move.amount = 0.8;
            move.speed = 1.2;
          });
        }
        pet.setPose(spec.kind === 'supportHarness' || spec.kind === 'diaper' ? 'stand' : 'sit');
        yield* wait(3.2);
        yield* walkTo(V(rnd(-0.8, 0.6), 0, rnd(0.1, 0.8)), 0.7, rnd(0.4, 1.2));
      }
    },

    *walkies() {
      const path = [V(-1.25, 0, 0.5), V(-0.2, 0, 1.05), V(0.9, 0, 0.45), V(0.15, 0, -0.35)];
      for (let i = 0; ; i = (i + 1) % path.length) {
        yield* walkTo(path[i], 0.72);
        if (i === 2) {
          yield* face(0.3);
          pet.setPose('sit');
          pet.pant(pet.species === 'dog' ? 1 : 0);
          yield* wait(2.6);
          pet.pant(0);
        }
      }
    },

    *carrier({ item }) {
      const spot = item.group.position;
      yield* walkTo(V(spot.x - 1.2, 0, spot.z + 0.45), 1, 1.3);
      yield* hop(V(spot.x, item.surface, spot.z), item.group.userData.height * 0.8, 0.75);
      yield* face(0.15);
      for (;;) {
        pet.setPose('sit');
        pet.pant(0);
        yield* wait(3, (dt, t) => pet.look(V(Math.sin(t * 1.4) * 2, 1.2, 3)));
        pet.pant(pet.species === 'dog' ? 0.8 : 0);
        emit('heart', headPos());
        yield* wait(2.4);
      }
    },

    *chase({ item }) {
      const toy = item.toy;
      let catches = 0;
      for (;;) {
        pet.setPose('stand', { wag: 1, neck: 0.15 });
        const reachDist = (pet.dims.L * 0.5 + pet.dims.HD * 1.15) * pet.scale + item.radius * 0.8;
        for (let t = 0; t < 6; ) {
          const dt = yield;
          t += dt;
          pet.look(toy.position);
          const flat = V(toy.position.x, 0, toy.position.z);
          const dist = Math.hypot(flat.x - pet.root.position.x, flat.z - pet.root.position.z);
          if (dist < reachDist && toy.position.y < item.radius + 0.3) break;
          stride(flat, 1.25, dt);
        }
        pet.setPose('pounce');
        yield* wait(0.28);
        const away = forward(heading + rnd(-0.9, 0.9));
        item.kick(away);
        if (++catches % 3 === 0) emit('heart', headPos());
        burst(item.crumbs ? 'crumb' : 'sparkle', toy.position, item.crumbs ? 8 : 4);
        pet.setPose('playbow');
        pet.pant(pet.species === 'dog' ? 0.6 : 0);
        yield* wait(rnd(0.6, 1.3), () => pet.look(toy.position));
        pet.pant(0);
        if (rnd() > 0.7) {
          pet.setPose('watch');
          yield* wait(1.2, () => pet.look(toy.position));
        }
      }
    },

    *pounce({ item }) {
      const toy = item.toy;
      for (;;) {
        const near = V(toy.position.x - (pet.dims.L * 0.5 + pet.dims.HD) * pet.scale - 0.2, 0, toy.position.z);
        yield* walkTo(near, 0.95, Math.PI / 2);
        pet.look(toy.position);
        pet.setPose('playbow');
        yield* wait(1.4);
        pet.look(null);
        yield* hop(V(near.x + 0.18, 0, near.z), 0.3, 0.45);
        pet.setPose('happy');
        pet.parts.mouthPoint.updateWorldMatrix(true, false);
        pet.parts.mouthPoint.attach(toy);
        toy.position.set(0, -0.12, 0.12);
        toy.rotation.set(0, Math.PI / 2, 0.15);
        item.held = true;
        pet.shake(1);
        yield* wait(1.4);
        pet.shake(0);
        yield* walkTo(V(rnd(-0.6, 0.3), 0, rnd(0.3, 0.8)), 0.75, rnd(0.5, 1.1));
        pet.setPose('lie', { neck: 0.35 });
        yield* wait(0.5);
        item.group.attach(toy);
        item.held = false;
        const from = toy.position.clone();
        const rot = toy.rotation.y;
        const to = world(pet.root, V(0.05, 0, pet.dims.L * 0.5 + pet.dims.HD * 1.7));
        to.x = clamp(to.x, -1.5, 1.6);
        to.z = clamp(to.z, -0.4, 1.35);
        to.y = item.flap ? 0.2 : 0;
        yield* wait(0.45, (dt, t) => {
          toy.position.lerpVectors(from, to, Math.min(t / 0.45, 1));
          toy.rotation.set(0, lerp(rot, -0.4, t / 0.45), 0);
        });
        emit('heart', headPos());
        pet.look(toy.position);
        yield* wait(3);
        pet.setPose('stand');
      }
    },

    *swat({ item }) {
      const base = item.group.position;
      const spot = V(base.x - pet.dims.L * pet.scale * 0.5 - 0.55, 0, base.z);
      yield* walkTo(spot, 1, Math.PI / 2 - 0.25);
      const lure = V();
      const watch = () => pet.look(item.lure.getWorldPosition(lure));
      for (;;) {
        pet.setPose('watch');
        yield* wait(rnd(1, 2), watch);
        for (let i = 0; i < 3; i++) {
          pet.setPose('swipe');
          yield* wait(0.28, watch);
          item.hit();
          burst('sparkle', item.lure.getWorldPosition(lure), 3);
          pet.setPose('watch');
          yield* wait(0.32, watch);
        }
        if (rnd() > 0.45) {
          yield* hop(pet.root.position.clone(), 0.55, 0.65, 'swipe');
          item.hit();
          emit('heart', headPos());
        }
      }
    },

    *nose({ item }) {
      const target = item.group.position.clone().add(item.mouth);
      const angle = 1.25;
      const { stand, pose } = reach(target, angle);
      yield* walkTo(stand.clone().addScaledVector(forward(angle), -0.35), 1);
      yield* walkTo(stand, 0.6, angle);
      for (;;) {
        pet.setPose('eat', pose);
        pet.chew(0.5);
        yield* wait(2.8, (dt, t) => {
          if (item.crumbs && Math.sin(t * 9) > 0.93) emit('crumb', target);
        });
        pet.chew(0);
        pet.setPose('watch');
        pet.look(target);
        yield* wait(1.8);
        pet.setPose('playbow');
        burst('sparkle', target, 6);
        yield* wait(1);
        pet.look(null);
      }
    },

    *hunt({ item }) {
      const p = V();
      for (let n = 0; ; n++) {
        const mouse = item.mice[n % item.mice.length];
        pet.setPose('stand', { wag: 0.9, neck: 0.3 });
        for (let t = 0; t < 3.4; ) {
          const dt = yield;
          t += dt;
          mouse.getWorldPosition(p);
          pet.look(p);
          if (Math.hypot(p.x - pet.root.position.x, p.z - pet.root.position.z) < (pet.dims.L * 0.5 + pet.dims.HD) * pet.scale) break;
          stride(V(p.x, 0, clamp(p.z, -0.35, 1.3)), 0.9, dt);
        }
        pet.setPose('playbow');
        yield* wait(0.7, () => pet.look(mouse.getWorldPosition(p)));
        mouse.getWorldPosition(p);
        const land = pet.root.position.clone().addScaledVector(forward(), 0.35);
        land.x = clamp(land.x, -1.5, 1.5);
        land.z = clamp(land.z, -0.4, 1.3);
        yield* hop(land, 0.32, 0.45);
        burst('sparkle', p, 7);
        pet.setPose('watch');
        yield* wait(1.1, () => pet.look(mouse.getWorldPosition(p)));
      }
    },

    *splash({ item }) {
      const c = item.group.position;
      yield* walkTo(V(c.x - item.radius - 0.35, 0, c.z + 0.2), 1, Math.PI / 2);
      yield* hop(V(c.x - 0.1, item.surface, c.z), 0.45, 0.65);
      for (;;) {
        pet.setPose('playbow');
        pet.pant(pet.species === 'dog' ? 1 : 0);
        burst('drop', mouthPos(), 8);
        yield* wait(1.2);
        for (let i = 0; i < 2; i++) {
          const spot = V(c.x + rnd(-0.45, 0.45), item.surface, c.z + rnd(-0.3, 0.3));
          yield* face(Math.atan2(spot.x - pet.root.position.x, spot.z - pet.root.position.z));
          yield* hop(spot, 0.4, 0.5, 'happy');
          burst('drop', V(spot.x, 0.15, spot.z), 18);
        }
        yield* face(0.4);
        pet.setPose('stand');
        pet.shake(1);
        yield* wait(1.1, () => emit('drop', backPos()));
        pet.shake(0);
        pet.setPose('happy');
        yield* wait(1.4);
      }
    },

    *eat({ item, spec }) {
      const target = item.group.position.clone().add(item.mouth);
      /* approach from the side that keeps the body clear of the product */
      const angle = spec.kind === 'feeder' || spec.kind === 'bowlStand' ? -1.25 : 1.2;
      const { stand, pose } = reach(target, angle);
      yield* walkTo(stand.clone().addScaledVector(forward(angle), -0.4), 1);
      yield* walkTo(stand, 0.55, angle);
      for (;;) {
        if (item.fill) item.fill.scale.setScalar(1);
        pet.setPose('eat', pose);
        yield* wait(0.5);
        pet.chew(spec.drink || item.lick ? 0.75 : 1);
        yield* wait(6, (dt, t) => {
          if (spec.drink) {
            if (Math.sin(t * 11) > 0.9) emit('drop', target, { vel: V(0, 0.25, 0) });
            return;
          }
          if (!item.lick && item.fill && Math.sin(t * 8) > 0.94) emit('crumb', target);
          if (item.fill) item.fill.scale.setScalar(1 - Math.min(t / 6, 1) * 0.45);
        });
        pet.chew(0);
        pet.setPose('happy', { fl: 0, fr: 0, tongue: 1, mouth: 0.35 });
        emit('heart', headPos());
        yield* wait(1.8);
        pet.setPose('stand');
        yield* wait(1.2);
      }
    },

    *rest({ item, spec }) {
      const c = item.group.position;
      const angle = item.faceFront ? 0.12 : spec.kind === 'hammock' ? 1.3 : 0.75;
      const spot = V(c.x, item.surface, c.z).addScaledVector(forward(angle), -pet.dims.HD * pet.scale * 0.35);
      if (item.faceFront) spot.z = c.z - 0.02;
      yield* walkTo(V(c.x - (item.perch ? 0.4 : item.radius * 0.6), 0, c.z + (item.perch ? 1.15 : item.radius + 0.35)), 0.9);
      yield* face(Math.atan2(spot.x - pet.root.position.x, spot.z - pet.root.position.z));
      yield* hop(spot, item.perch ? 0.55 : 0.4, 0.7);
      yield* face(angle);
      pet.setPose('lie');
      yield* wait(2.6, (dt, t) => pet.look(V(Math.sin(t * 2) * 1.5, 1, 3)));
      pet.look(null);
      pet.setPose('sleep');
      yield* wait(1.6);
      for (;;) {
        emit('z', headPos().add(V(0.12, 0.05, 0.1)));
        yield* wait(1.05);
      }
    },

    *groom({ item, spec }) {
      yield* walkTo(V(-0.2, 0, 0.45), 1, 1.2);
      const furColor = pet.colors.light;
      let next = 0;
      for (;;) {
        pet.setPose('stand', { eyes: 0.75, wag: 0.3, neck: -0.12, head: -0.12 });
        yield* wait(6.5, (dt, t) => {
          const k = (Math.sin(t * 1.9) + 1) / 2;
          const at = world(pet.parts.pivot, V(0.07, pet.dims.R * 1.06 + 0.08 + pet.breed.fluff * 0.05, lerp(-pet.dims.L * 0.42, pet.dims.L * 0.34, k)));
          const jitter = item.buzz ? Math.sin(t * 70) * 0.006 : 0;
          item.tool.position.set(at.x + jitter, at.y + (spec.kind === 'gloves' ? -0.07 : 0), at.z + 0.03);
          item.tool.rotation.set(0.22, heading + Math.PI / 2 + (spec.kind === 'gloves' ? Math.PI : 0), Math.cos(t * 1.9) * 0.18);
          next -= dt;
          if (next < 0) {
            next = item.emit === 'steam' ? 0.09 : 0.16;
            emit(item.emit, at, { color: item.emit === 'fur' ? furColor : undefined });
          }
        });
        pet.setPose('happy', { eyes: 0.3 });
        emit('heart', headPos());
        yield* wait(1.4, (dt) => item.tool.position.lerp(V(0.9, 1.15, 0.45), Math.min(1, dt * 5)));
      }
    },

    *paw({ item, spec }) {
      yield* walkTo(V(-0.05, 0, 0.35), 1, 0.5);
      const fr = pet.parts.legs.find((l) => l.id === 'fr');
      let next = 0;
      for (;;) {
        pet.setPose('paw');
        yield* wait(0.8, () => {
          const at = world(fr.sole);
          item.tool.position.set(at.x - 0.35, at.y + 0.2, at.z + 0.25);
        });
        yield* wait(6, (dt, t) => {
          const at = world(fr.sole);
          const wiggle = spec.kind === 'balm' ? V(Math.cos(t * 4) * 0.05, 0.015, Math.sin(t * 4) * 0.05) : V(Math.sin(t * 2.4) * 0.025, 0, 0);
          item.tool.position.copy(at).add(wiggle).add(V(-0.06, 0.03, 0.09));
          item.tool.rotation.set(0, Math.PI + 0.5, spec.kind === 'balm' ? 0 : -0.18);
          pet.look(at);
          next -= dt;
          if (next < 0) {
            next = 0.55;
            emit(item.emit, at);
          }
        });
        pet.look(null);
        pet.setPose('happy', { sit: true, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35 });
        emit('heart', headPos());
        yield* wait(1.5);
      }
    },

    *mouth({ item, spec }) {
      yield* walkTo(V(-0.1, 0, 0.4), 1, 0.8);
      let next = 0;
      for (;;) {
        pet.setPose('chin');
        yield* wait(0.7);
        yield* wait(5.5, (dt, t) => {
          const at = mouthPos();
          const out = forward();
          if (spec.kind === 'dropper') {
            item.tool.position.copy(at).addScaledVector(out, 0.07).add(V(0, 0.13 + Math.sin(t * 1.5) * 0.02, 0));
            item.tool.rotation.set(0, heading, 0);
          } else {
            const side = V(out.z, 0, -out.x);
            item.tool.position.copy(at).addScaledVector(out, 0.05).addScaledVector(side, Math.sin(t * 8) * 0.07);
            item.tool.rotation.set(0, heading - Math.PI / 2, 0.1);
          }
          next -= dt;
          if (next < 0) {
            next = spec.kind === 'dropper' ? 0.8 : 0.3;
            emit(item.emit, spec.kind === 'dropper' ? item.tool.position : at, spec.kind === 'dropper' ? { vel: V(0, -0.2, 0) } : {});
          }
        });
        pet.setPose('happy', { sit: true, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35, tongue: 1 });
        burst('sparkle', mouthPos(), 5);
        yield* wait(1.6, (dt) => item.tool.position.lerp(V(0.85, 1.1, 0.4), Math.min(1, dt * 5)));
      }
    },

    *dry() {
      yield* walkTo(V(-0.2, 0, 0.45), 1, 0.9);
      for (;;) {
        pet.setPose('content');
        yield* wait(4.5);
        pet.setPose('stand');
        pet.shake(0.8);
        yield* wait(1.2, () => emit('drop', backPos()));
        pet.shake(0);
        pet.setPose('happy');
        emit('heart', headPos());
        yield* wait(2);
      }
    },

    *bath({ item, foam }) {
      const c = item.group.position;
      yield* walkTo(V(c.x - 1.45, 0, c.z + 0.2), 1, Math.PI / 2);
      yield* hop(V(c.x - 0.05, item.surface, c.z), 0.5, 0.7);
      yield* face(1.25);
      const suds = foam();
      let next = 0;
      for (;;) {
        suds.visible = true;
        pet.setPose('stand', { eyes: 0.6, wag: 0.2 });
        yield* wait(5.5, (dt, t) => {
          suds.children.forEach((s, i) => s.scale.setScalar(s.userData.r * Math.min(1, t / 2) * (1 + Math.sin(t * 5 + i) * 0.08)));
          next -= dt;
          if (next < 0) {
            next = 0.14;
            emit('bubble', backPos().add(V(rnd(-0.3, 0.3), 0, rnd(-0.2, 0.2))));
          }
        });
        pet.shake(1);
        suds.visible = false;
        yield* wait(1.3, () => {
          emit('drop', backPos());
          emit('drop', headPos());
        });
        pet.shake(0);
        pet.setPose('happy');
        emit('heart', headPos());
        yield* wait(2);
      }
    },

    *mist({ item }) {
      yield* walkTo(V(-0.35, 0, 0.4), 1, 0.95);
      const bottle = item.tool;
      for (;;) {
        pet.setPose('stand', { wag: 0.35 });
        for (let i = 0; i < 5; i++) {
          const goal = V(pet.root.position.x + 1.25, pet.dims.standY * pet.scale + 0.5, pet.root.position.z + 0.15 - i * 0.08);
          yield* wait(0.5, (dt) => {
            bottle.position.lerp(goal, Math.min(1, dt * 7));
            pet.look(bottle.position);
          });
          const nozzle = bottle.position.clone().add(V(-0.17, 0.23, 0));
          const aim = backPos().sub(nozzle).normalize().multiplyScalar(1.25);
          burst('mist', nozzle, 14, { vel: aim });
          yield* wait(0.3);
        }
        pet.look(null);
        pet.setPose('happy');
        burst('sparkle', backPos(), 10);
        yield* wait(2.2);
      }
    },

    *calm({ item }) {
      yield* walkTo(V(-0.4, 0, 0.45), 0.8, 1.15);
      pet.setPose('lie');
      let next = 0;
      for (let t = 0; ; ) {
        const dt = yield;
        t += dt;
        if (t > 3.5) pet.setPose('sleep', { yaw: 0.1 });
        next -= dt;
        if (next < 0) {
          next = 0.22;
          emit('calm', item.mist, { vel: V(-0.28, 0.06, 0.08) });
        }
      }
    },

    *admire({ item }) {
      const c = item.group.position;
      const spot = V(c.x - 1.35, 0, c.z + 0.55);
      yield* walkTo(spot, 0.9, Math.atan2(c.x - spot.x, c.z - spot.z) - 0.2);
      const look = V(c.x, 0.7, c.z);
      for (;;) {
        pet.setPose('watch');
        pet.look(look);
        yield* wait(3.5);
        pet.setPose('watch', { roll: 0.22 });
        yield* wait(1.6);
        pet.look(null);
        pet.setPose('happy', { sit: true, bl: -1.45, br: -1.45, drop: 0.55, spread: 0.35 });
        pet.pant(pet.species === 'dog' ? 0.8 : 0);
        yield* wait(1.8);
        pet.pant(0);
      }
    },
  };

  /* where each activity places the product on the floor */
  const SPOTS = { eat: [0.75, 0.3], rest: [0.55, 0.05], nose: [0.75, 0.35], swat: [0.55, 0.35], pounce: [0.75, 0.35], hunt: [1.05, -0.45], splash: [0.05, 0.25], bath: [0, 0.1], admire: [1.2, 0.05], carrier: [0.4, 0.35] };

  function clearProduct() {
    if (!current) return;
    const { item, worn, extras, collar } = current;
    routine = null;
    current = null;
    pet?.reset();
    if (item?.toy && item.toy.parent && item.toy.parent !== item.group) kit.dispose(item.toy);
    if (item) kit.dispose(item.group);
    worn?.remove();
    collar?.remove();
    extras.forEach((e) => kit.dispose(e));
  }

  /*
   * spec: { kind, mode, color, drink, incompatible, variant: {name, title} }
   */
  function showProduct(spec) {
    clearProduct();
    if (!pet) return;
    const info = petInfo();
    const mode = spec.incompatible ? 'admire' : spec.mode;
    current = { spec, item: null, worn: null, collar: null, extras: [] };
    const color = spec.color || undefined;
    const variant = spec.variant || {};

    if (spec.incompatible) {
      current.item = props.showcase(spec.kind, color, variant, info);
    } else if (mode === 'wear') {
      current.worn = props.wear(pet, spec.kind, color, variant);
    } else {
      current.item = props.product(spec.kind, color, variant, info);
    }
    const item = current.item;
    if (item) {
      const [x, z] = spec.kind === 'hammock' && !spec.incompatible ? [0.45, -1.15] : SPOTS[mode] || [0, 0];
      item.group.position.set(x, 0, z);
      item.group.userData.height = info.height;
      scene.add(item.group);
    }
    if (item?.wear) current.worn = props.wear(pet, item.wear, color, variant);

    if (mode === 'chase') setupToy(item);
    if (mode === 'pounce') item.toy.position.set(0, item.flap ? 0.2 : 0, 0);
    if (item?.tool) item.tool.position.set(0.95, 1.2, 0.4);
    if (mode === 'walkies') {
      if (!accessories.some((a) => a.name === 'collar')) current.collar = props.accessory(pet, 'collar', pal.orange);
    }
    dress();
    burst('sparkle', V(item ? item.group.position.x : pet.root.position.x, 0.7, 0.5), 8);

    const foam = () => {
      const g = group(pet.parts.pivot);
      current.extras.push(g);
      const white = mat('#ffffff', { roughness: 0.9, emissiveIntensity: 0.2 });
      for (let i = 0; i < 26; i++) {
        const m = mesh(sphere(1, 10), white, g, [rnd(-0.6, 0.6) * pet.dims.R, pet.dims.R * (0.95 + rnd(-0.12, 0.18)), rnd(-0.4, 0.35) * pet.dims.L], 0.001);
        m.userData.r = rnd(0.05, 0.11);
      }
      return g;
    };
    run(ACTS[mode]({ item, spec, foam }));
  }

  /* simple physics for toys the pet chases */
  function setupToy(item) {
    const toy = item.toy;
    const r = item.radius;
    const rest = toy.position.y;
    toy.position.set(0.95, rest, 0.4);
    const vel = V();
    let dir = rnd(0, TAU);
    item.kick = (away) => {
      if (item.self) {
        dir = Math.atan2(away.x, away.z);
        item.boost = 1.2;
      } else vel.set(away.x * 1.9, 1.9, away.z * 1.9);
    };
    item.physics = (dt, t) => {
      let speed = 0;
      if (item.self) {
        item.boost = Math.max(0, (item.boost || 0) - dt);
        speed = (Math.sin(t * 0.9) > -0.45 ? item.self * 0.6 : 0.05) + item.boost * 1.3;
        dir += Math.sin(t * 1.7) * dt * 1.6;
        vel.set(Math.sin(dir) * speed, 0, Math.cos(dir) * speed);
      } else {
        vel.y -= 7.5 * dt;
        const drag = Math.exp(-(toy.position.y <= rest + 0.01 ? 1.4 : 0.15) * dt);
        vel.x *= drag;
        vel.z *= drag;
      }
      toy.position.addScaledVector(vel, dt);
      if (toy.position.y < rest) {
        toy.position.y = rest;
        vel.y = Math.abs(vel.y) > 0.6 ? -vel.y * 0.55 : 0;
      }
      for (const [axis, lo, hi] of [['x', -1.75, 1.75], ['z', -0.55, 1.35]]) {
        if (toy.position[axis] < lo || toy.position[axis] > hi) {
          toy.position[axis] = clamp(toy.position[axis], lo, hi);
          vel[axis] *= -0.8;
          dir = axis === 'x' ? -dir : Math.PI - dir;
        }
      }
      speed = Math.hypot(vel.x, vel.z);
      if (item.steer) toy.rotation.y = Math.atan2(vel.x, vel.z);
      else if (item.spin) item.spin.rotation.x += (speed / r) * dt;
      else if (speed > 0.02) toy.rotateOnWorldAxis(V(vel.z, 0, -vel.x).normalize(), (speed / r) * dt);
      item.speed = speed;
    };
  }

  /* leashes follow the pet every frame */
  function followLeash(dt) {
    const { item } = current;
    const neck = world(pet.parts.neckRing);
    if (item.brolly) {
      const ears = pet.breed.ear * pet.scale;
      const top = V(pet.root.position.x, pet.root.position.y + petInfo().height + ears + 0.55, pet.root.position.z).addScaledVector(forward(), 0.1);
      item.brolly.position.lerp(top, Math.min(1, dt * 6));
      item.handle.position.copy(item.brolly.position).add(V(0, -0.42, 0));
      item.line(neck, item.handle.position, 0.04);
    } else {
      const goal = pet.root.position.clone().addScaledVector(forward(), 1.2);
      goal.y = 1.55;
      goal.x += 0.1;
      item.handle.position.lerp(goal, Math.min(1, dt * 3.2));
      item.line(neck, item.handle.position, 0.28);
    }
  }

  /* ============================================================ ACTIONS */
  function react() {
    const keep = current;
    burst('heart', headPos(), 7);
    const back = routine;
    if (resume) return;
    if (pet.pose === 'sleep') {
      pet.setPose('lie', { wag: 0.8 });
      resume = { at: 2.2, run: () => pet.setPose('sleep') };
      return;
    }
    resume = { at: 1.9, back, keep };
    pet.pant(pet.species === 'dog' ? 1 : 0);
    routine = (function* () {
      const lying = pet.root.position.y > 0.02;
      pet.setPose(lying ? 'lie' : 'happy', lying ? { wag: 1 } : undefined);
      yield* wait(0.2);
      if (!lying && !calm) yield* hop(pet.root.position.clone(), 0.3, 0.45, 'happy');
      pet.setPose(lying ? 'lie' : 'happy');
      for (;;) yield;
    })();
    routine.next(0);
  }

  function trick() {
    clearProduct();
    dress();
    run(
      (function* () {
        yield* face(0.3);
        for (let i = 0; i < 2; i++) {
          yield* hop(pet.root.position.clone(), 0.65, 0.65, 'playbow');
          burst('sparkle', headPos(), 6);
          yield* wait(0.25);
        }
        const start = heading;
        yield* wait(1.2, (dt, t) => {
          heading = start + Math.min(t / 1.2, 1) * TAU;
          pet.root.rotation.y = heading;
          move.amount = 1;
          move.speed = 1.5;
        });
        pet.setPose('happy');
        burst('heart', headPos(), 5);
        yield* wait(1.5);
        yield* idle();
      })()
    );
  }

  function walkAround(point) {
    clearProduct();
    dress();
    run(
      (function* () {
        const points = point ? [point] : [V(-1.35, 0, 0.7), V(0.1, 0, -0.35), V(1.35, 0, 0.55), V(-0.1, 0, 0.8)];
        for (const p of points) yield* walkTo(p, point ? 1.05 : 0.9);
        yield* face(0.35);
        pet.setPose('happy');
        yield* wait(1.4);
        yield* idle();
      })()
    );
  }

  /* ===================================================== CAMERA & INPUT */
  const view = { yaw: 0, pitch: 0.24, zoom: 1, goalYaw: 0, goalPitch: 0.24, goalZoom: 1, focus: V(0, 0.78, 0), dist: 8 };
  function frameCamera(dt) {
    const k = 1 - Math.exp(-5 * dt);
    view.yaw = lerp(view.yaw, view.goalYaw, k);
    view.pitch = lerp(view.pitch, view.goalPitch, k);
    view.zoom = lerp(view.zoom, view.goalZoom, k);
    const goal = V(0, 0.82, 0.1);
    if (pet) {
      const other = current?.item && !current.item.toy && !current.item.tool ? current.item.group.position.x : pet.root.position.x;
      goal.x = clamp((pet.root.position.x + other) * 0.28, -0.55, 0.55);
      goal.y = 0.8 + Math.max(0, pet.root.position.y) * 0.3;
    }
    view.focus.lerp(goal, 1 - Math.exp(-2 * dt));
    const d = view.dist * view.zoom;
    camera.position.set(view.focus.x + Math.sin(view.yaw) * Math.cos(view.pitch) * d, view.focus.y + Math.sin(view.pitch) * d, view.focus.z + Math.cos(view.yaw) * Math.cos(view.pitch) * d);
    camera.lookAt(view.focus);
  }

  const ray = new THREE.Raycaster();
  let drag = null;
  const onDown = (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw: view.goalYaw, pitch: view.goalPitch, moved: false, id: e.pointerId };
  };
  const onMove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 7) return;
    if (!drag.moved) canvas.setPointerCapture?.(e.pointerId);
    drag.moved = true;
    view.goalYaw = clamp(drag.yaw - dx * 0.006, -0.75, 0.75);
    if (e.pointerType !== 'touch') view.goalPitch = clamp(drag.pitch + dy * 0.004, 0.08, 0.6);
  };
  const onUp = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = !drag.moved;
    drag = null;
    if (!tap || !pet || e.type === 'pointercancel') return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    if (ray.intersectObject(pet.root, true).length) {
      react();
      onPetTap?.();
      return;
    }
    const p = V();
    if (ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), p) && Math.abs(p.x) < 2.1 && p.z > -0.7 && p.z < 1.6) {
      burst('sparkle', V(p.x, 0.1, p.z), 5);
      walkAround(p);
    }
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  /* =============================================================== LOOP */
  let raf = 0;
  let last = 0;
  let time = 0;
  let running = false;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = camera.aspect < 1 ? 1.55 : 1.5;
    const halfW = camera.aspect < 1 ? 1.75 : 2.3;
    view.dist = Math.max(halfH, halfW / camera.aspect) / Math.tan((camera.fov * Math.PI) / 360);
    if (!running) draw(0.016);
  }

  function draw(dt) {
    time += dt;
    move.amount = 0;
    if (pet) {
      if (resume) {
        resume.at -= dt;
        if (resume.at <= 0) {
          const r = resume;
          resume = null;
          pet.pant(0);
          if (r.run) r.run();
          else if (r.keep === current) {
            if (current) showProduct(current.spec);
            else run(idle());
          }
        }
      }
      if (routine) {
        const step = routine.next(dt);
        if (step.done) run(idle());
      }
      const item = current?.item;
      item?.physics?.(dt, time);
      item?.tick?.(dt, time, item.speed);
      current?.worn?.update(dt, time);
      pet.moving(move.amount, move.speed, dt);
      pet.update(dt, time);
      if (item?.line) followLeash(dt);
    }
    roomTick(time);
    effects(dt);
    frameCamera(dt);
    renderer.render(scene, camera);
  }

  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const elapsed = now - last;
    if (lite && elapsed < 30) return;
    last = now;
    draw(Math.min(elapsed / 1000, 0.05) || 0.016);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  return {
    setPet(config) {
      resume = null;
      setPet(config);
    },
    setAccessories,
    showProduct(spec) {
      resume = null;
      showProduct(spec);
    },
    clearProduct() {
      resume = null;
      clearProduct();
      if (pet) {
        dress();
        run(idle());
      }
    },
    action(name) {
      if (!pet) return;
      if (name === 'love') return react();
      resume = null;
      if (name === 'walk') walkAround();
      if (name === 'trick') trick();
    },
    zoom(step) {
      view.goalZoom = clamp(view.goalZoom + step, 0.68, 1.3);
    },
    rotate(step) {
      view.goalYaw = clamp(view.goalYaw + step, -0.75, 0.75);
    },
    resetView() {
      view.goalYaw = 0;
      view.goalPitch = 0.24;
      view.goalZoom = 1;
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    render: resize,
    dispose() {
      this.stop();
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      clearProduct();
      kit.dispose(scene);
      kit.disposeShared();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
