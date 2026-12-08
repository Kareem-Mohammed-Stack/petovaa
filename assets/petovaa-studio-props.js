/*
 * My Virtual Pet Studio — 3D representations of products, wearables fitted to
 * the pet, and the free accessories from the customiser. All procedural.
 */
export function createProps(kit) {
  const { THREE, TAU, pal, mix, mat, plain, furMat, furSolid, mesh, group, sphere, cyl, capsule, torus, cone, lathe, extrude, box, loft, scatter, canvas, texture, glow, spark, sprite, lerp, clamp } = kit;
  const rnd = kit.seeded(99);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const metal = () => plain('#c9ced6', { metalness: 0.75, roughness: 0.28 });
  const glass = (color = '#eaf6ff', opacity = 0.26) => plain(color, { transparent: true, opacity, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const lamp = (color, intensity = 0.9) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color), emissive: new THREE.Color(color), emissiveIntensity: intensity });
  const noShadow = (m) => ((m.castShadow = false), m);
  const light = (c, t = 0.35) => mix(c, '#ffffff', t);
  const deep = (c, t = 0.35) => mix(c, '#000000', t);

  /* ------------------------------------------------------ painted motifs */
  const motif = {
    strawberry: (ctx, w, h) => {
      for (let y = 24; y < h; y += 56) {
        for (let x = (y % 112 ? 52 : 24); x < w; x += 56) {
          ctx.fillStyle = '#d93a42';
          ctx.beginPath();
          ctx.moveTo(x, y + 14);
          ctx.bezierCurveTo(x - 18, y, x - 11, y - 13, x, y - 7);
          ctx.bezierCurveTo(x + 11, y - 13, x + 18, y, x, y + 14);
          ctx.fill();
          ctx.fillStyle = '#4f8a43';
          ctx.fillRect(x - 6, y - 11, 12, 4);
          ctx.fillStyle = '#ffe9a8';
          for (const [a, b] of [[-5, -1], [5, 0], [0, 6]]) ctx.fillRect(x + a, y + b, 2, 3);
        }
      }
    },
    stripes: (colors) => (ctx, w, h) => {
      colors.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(w * (0.22 + i * 0.22), 0, w * 0.1, h);
      });
    },
    speckle: (color) => (ctx, w, h) => {
      ctx.fillStyle = color;
      for (let i = 0; i < 1400; i++) {
        ctx.beginPath();
        ctx.arc(rnd(0, w), rnd(0, h), rnd(0.8, 2.4), 0, TAU);
        ctx.fill();
      }
    },
    dots: (color) => (ctx, w, h) => {
      ctx.fillStyle = color;
      for (let i = 0; i < 90; i++) {
        ctx.beginPath();
        ctx.ellipse(rnd(0, w), rnd(0, h), rnd(3, 7), rnd(3, 6), rnd(0, 3), 0, TAU);
        ctx.fill();
      }
    },
    grid: (color, step = 32) => (ctx, w, h) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      for (let i = 0; i <= w; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
    },
  };

  /* ------------------------------------------------------- small pieces */
  function paw(material, size, parent, pos) {
    const g = group(parent, pos);
    mesh(sphere(0.2, 16), material, g, [0, -0.06, 0], [1.15, 0.95, 0.35]);
    [[-0.25, 0.14], [-0.095, 0.27], [0.095, 0.27], [0.25, 0.14]].forEach(([x, y]) => mesh(sphere(0.085, 12), material, g, [x, y, 0], [1, 1.2, 0.45]));
    g.scale.setScalar(size);
    return g;
  }
  function seamBall(base, seam, r) {
    return new THREE.Mesh(
      sphere(r, 40),
      mat(base, {
        pattern: (ctx, w, h) => {
          ctx.strokeStyle = seam;
          ctx.lineWidth = 9;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const y = h / 2 + Math.sin((x / w) * TAU * 2) * h * 0.24;
            x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke();
        },
      })
    );
  }
  function kibblePile(parent, radius, y, count = 70, height = 0.1) {
    const g = group(parent, [0, y, 0]);
    const geo = new THREE.IcosahedronGeometry(0.036, 1);
    [pal.kibble, mix(pal.kibble, pal.gold, 0.35), deep(pal.kibble, 0.2)].forEach((c) => {
      const items = Array.from({ length: Math.round(count / 3) }, () => {
        const a = rnd(0, TAU);
        const d = Math.sqrt(rnd()) * radius;
        return { pos: [Math.cos(a) * d, (1 - d / radius) * height * rnd(0.4, 1), Math.sin(a) * d], scale: [rnd(0.8, 1.25), rnd(0.55, 0.85), rnd(0.8, 1.25)], rot: [rnd(0, 3), rnd(0, 3), rnd(0, 3)] };
      });
      scatter(g, geo, mat(c, { roughness: 0.8 }), items);
    });
    return g;
  }
  function bowl(parent, pos, color, r = 0.34, contents = 'food') {
    const g = group(parent, pos);
    mesh(lathe([[0, 0.012], [r * 1.05, 0.012], [r * 1.1, 0.05], [r * 0.94, r * 0.55], [r * 0.82, r * 0.56], [r * 0.7, r * 0.22], [0, r * 0.2]]), mat(color, { side: THREE.DoubleSide, roughness: 0.35 }), g);
    mesh(torus(r * 0.99, r * 0.045), mat(pal.cream), g, [0, r * 0.34, 0], null, [Math.PI / 2, 0, 0]);
    let fill = null;
    if (contents === 'food') fill = kibblePile(g, r * 0.66, r * 0.27, Math.round(r * 190), r * 0.3);
    if (contents === 'water') fill = mesh(cyl(r * 0.8, r * 0.74, 0.03), plain(pal.sky, { roughness: 0.06, metalness: 0.15 }), g, [0, r * 0.45, 0]);
    return { g, fill, top: r * (contents === 'water' ? 0.48 : 0.45) };
  }
  function tufts(parent, count, ringR, tubeR, y, color) {
    const geo = cone(0.014, 0.075, 5);
    const up = V(0, 1, 0);
    const n = V(0, 0, 0);
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const items = Array.from({ length: count }, () => {
      const a = rnd(0, TAU);
      const b = rnd(-0.4, Math.PI + 0.4);
      n.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).normalize();
      const pos = [Math.cos(a) * ringR + n.x * tubeR, y + n.y * tubeR, Math.sin(a) * ringR + n.z * tubeR];
      n.x += rnd(-0.4, 0.4);
      n.z += rnd(-0.4, 0.4);
      e.setFromQuaternion(q.setFromUnitVectors(up, n.normalize()));
      return { pos, rot: [e.x, e.y, e.z] };
    });
    scatter(parent, geo, mat(color, { roughness: 0.95 }), items);
  }
  /* a flexible hose or strap whose end points move every frame */
  function rope(parent, radius, material, count = 18) {
    const parts = Array.from({ length: count }, () => mesh(cyl(radius, radius, 1, 8), material, parent));
    const a = V(0, 0, 0);
    const b = V(0, 0, 0);
    const dir = V(0, 0, 0);
    const up = V(0, 1, 0);
    return (from, to, sag) => {
      const at = (t, out) => {
        out.lerpVectors(from, to, t);
        out.y = Math.max(0.02, out.y - Math.sin(t * Math.PI) * sag);
        return out;
      };
      parts.forEach((p, i) => {
        at(i / count, a);
        at((i + 1) / count, b);
        dir.subVectors(b, a);
        const len = dir.length();
        p.position.addVectors(a, b).multiplyScalar(0.5);
        p.scale.set(1, len * 1.08, 1);
        p.quaternion.setFromUnitVectors(up, dir.normalize());
      });
    };
  }

  /* ============================================================ WEARABLES */
  /* radius and centre height of the pet's torso at a given z */
  function torsoAt(pet, z) {
    const path = pet.torsoPath;
    const radii = pet.torsoRadii;
    let i = 0;
    while (i < path.length - 2 && z > path[i + 1][2]) i++;
    const t = clamp((z - path[i][2]) / (path[i + 1][2] - path[i][2]), 0, 1);
    return { y: lerp(path[i][1], path[i + 1][1], t), rx: lerp(radii[i][0], radii[i + 1][0], t), ry: lerp(radii[i][1], radii[i + 1][1], t) };
  }
  /* a garment shell wrapped around the torso between two z positions */
  function shell(pet, from, to, material, parent, inflate = 1.1, theta) {
    const steps = 7;
    const pts = [];
    const radii = [];
    const grow = inflate + pet.breed.fluff * 0.07;
    for (let i = 0; i <= steps; i++) {
      const z = lerp(from, to, i / steps);
      const s = torsoAt(pet, z);
      pts.push([0, s.y, z]);
      radii.push([s.rx * grow, s.ry * grow]);
    }
    const m = material.clone();
    m.side = THREE.DoubleSide;
    m.userData = {};
    return mesh(loft(pts, radii, { seg: 24, around: 36, caps: false, theta }), m, parent);
  }
  function hem(pet, z, color, parent, inflate = 1.11, thick = 0.022) {
    const s = torsoAt(pet, z);
    const g = inflate + pet.breed.fluff * 0.07;
    return mesh(torus(1, thick / s.rx, TAU, 56), mat(color), parent, [0, s.y, z], [s.rx * g, s.ry * g, s.rx * g]);
  }

  function wear(pet, kind, color, variant) {
    const { L, R, HR, LR, HD, neckR } = pet.dims;
    const { pivot, neckRing, head, face, legs } = pet.parts;
    const added = [];
    const attach = (parent, pos) => {
      const g = group(parent, pos);
      added.push(g);
      return g;
    };
    const ticks = [];
    const body = () => attach(pivot);
    const collarR = neckR * (1.08 + pet.breed.fluff * 0.14);
    const collar = (c, thick = 0.03) => {
      const g = attach(neckRing);
      mesh(torus(collarR, thick), mat(c), g, null, null, [Math.PI / 2, 0, 0]);
      return g;
    };
    const sleeves = (material, length = 0.62) => {
      legs.filter((l) => l.front).forEach((leg) => {
        const g = attach(leg.hip);
        const m = material.clone();
        m.side = THREE.DoubleSide;
        m.userData = {};
        mesh(loft([[0, R * 0.12, 0], [0, -leg.upLen * length, 0]], [[LR * 1.75, LR * 1.95], [LR * 1.34, LR * 1.48]], { seg: 6, around: 20, caps: false }), m, g);
      });
    };

    if (kind === 'tee' || kind === 'fleece') {
      const base = color || (kind === 'tee' ? '#fbe9ec' : '#6f9a52');
      const sweater = /vest|prevent cold|sweater|warm/.test(variant.title || '') && !/avocado|grape|watermelon/i.test(variant.name || '');
      const pattern = kind === 'tee' ? motif.strawberry : sweater ? motif.stripes([pal.cream, deep(base, 0.3)]) : motif.speckle(light(base, 0.32));
      const cloth = mat(base, { pattern, key: `${kind}${sweater}`, repeat: kind === 'tee' ? [3, 3] : [2, 2], roughness: kind === 'tee' ? 0.7 : 0.95 });
      const g = body();
      const front = L / 2 - R * 0.28;
      const back = -L * (kind === 'tee' ? 0.16 : 0.24);
      shell(pet, back, front, cloth, g, 1.12);
      hem(pet, back, kind === 'tee' ? '#d93a42' : light(base), g, 1.13);
      hem(pet, front, kind === 'tee' ? '#d93a42' : light(base), g, 1.13);
      sleeves(cloth);
      const ring = collar(kind === 'tee' ? '#ffffff' : light(base), 0.045);
      if (kind === 'tee') {
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU;
          mesh(sphere(0.05, 10), mat('#ffffff'), ring, [Math.cos(a) * collarR * 1.1, -0.025, Math.sin(a) * collarR * 1.1], [1, 0.4, 1]);
        }
      } else {
        const top = torsoAt(pet, 0);
        mesh(sphere(0.085, 16), mat(pal.gold), g, [top.rx * 1.17, top.y + top.ry * 0.35, 0], [0.3, 1, 0.9]);
        mesh(sphere(0.035, 10), mat(deep(pal.orange, 0.4)), g, [top.rx * 1.2, top.y + top.ry * 0.35, 0]);
      }
    } else if (kind === 'cloak') {
      const fur = mat('#a8774d', { pattern: motif.dots('#f3e2c8'), key: 'elk', repeat: [3, 2], roughness: 0.95 });
      const g = body();
      shell(pet, -L * 0.44, L / 2 - R * 0.3, fur, g, 1.17, [-0.3, Math.PI + 0.6]);
      const trim = attach(neckRing);
      mesh(torus(collarR * 1.08, 0.065), mat(pal.cream, { roughness: 1 }), trim, null, null, [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) {
        mesh(cone(0.075, 0.18, 12), mat('#7a4a2c'), trim, [s * 0.09, -0.07, collarR * 1.15], [1, 1, 0.5], [0, 0, s * 1.75]);
        mesh(capsule(0.018, 0.2), mat('#7a4a2c'), trim, [s * 0.05, -0.2, collarR * 1.12], null, [0, 0, s * 0.35]);
      }
      mesh(sphere(0.045, 12), mat(pal.gold), trim, [0, -0.08, collarR * 1.2]);
      const hood = attach(face);
      const m = fur.clone();
      m.side = THREE.DoubleSide;
      m.userData = {};
      mesh(new THREE.SphereGeometry(HD * 1.14, 28, 18, 0, TAU, 0, Math.PI * 0.43), m, hood, [0, 0, -HD * 0.08], null, [-0.62, 0, 0]);
      mesh(torus(HD * 1.12, 0.04), mat(pal.cream, { roughness: 1 }), hood, [0, HD * 0.3, HD * 0.03], [1, 1, 0.9], [Math.PI / 2 - 0.62, 0, 0]);
      for (const s of [-1, 1]) {
        const antler = group(hood, [s * HD * 0.34, HD * 1.02, -HD * 0.2]);
        antler.rotation.z = -s * 0.4;
        const wood = mat('#6b3f22');
        mesh(capsule(0.03, HD * 0.7), wood, antler, [0, HD * 0.35, 0]);
        mesh(capsule(0.022, HD * 0.28), wood, antler, [s * HD * 0.14, HD * 0.45, 0], null, [0, 0, -s * 0.9]);
        mesh(capsule(0.02, HD * 0.2), wood, antler, [-s * HD * 0.1, HD * 0.62, 0], null, [0, 0, s * 0.8]);
      }
    } else if (kind === 'glowVest') {
      const base = color || '#8fe03a';
      const g = body();
      const front = L / 2 - R * 0.3;
      const back = L * 0.02;
      shell(pet, back, front, mat(base, { pattern: motif.grid(deep(base, 0.25), 20), key: 'mesh', repeat: [3, 3] }), g, 1.1);
      const glowing = lamp(light(base, 0.35), 1);
      [back, front].forEach((z) => {
        const s = torsoAt(pet, z);
        const grow = 1.13 + pet.breed.fluff * 0.07;
        noShadow(mesh(torus(1, 0.02 / s.rx, TAU, 56), glowing, g, [0, s.y, z], [s.rx * grow, s.ry * grow, s.rx * grow]));
      });
      const top = torsoAt(pet, (back + front) / 2);
      mesh(torus(0.05, 0.012), metal(), g, [0, top.y + top.ry * 1.18, (back + front) / 2], null, [0, Math.PI / 2, 0]);
      const halo = sprite(glow(), base, R * 4, g, [0, 0, (back + front) / 2], 0.25, true);
      ticks.push((dt, t) => {
        const on = 0.5 + 0.5 * Math.sin(t * 5);
        glowing.emissiveIntensity = 0.25 + on * 1.3;
        halo.material.opacity = 0.08 + on * 0.25;
        });
    } else if (kind === 'socks') {
      const base = color || '#2d2c33';
      const cloth = mat(base, { pattern: motif.stripes([light(base, 0.35), light(base, 0.2)]), key: 'sock' });
      legs.forEach((leg) => {
        const g = attach(leg.knee);
        mesh(loft([[0, -leg.lowLen * 0.32, 0.004], [0, -leg.lowLen + LR * 0.35, 0.008]], [[LR * 1.12, LR * 1.14], [LR * 1.14, LR * 1.18]], { seg: 6, around: 18, caps: false }), cloth, g);
        mesh(torus(LR * 1.14, LR * 0.16), mat(pal.orange), g, [0, -leg.lowLen * 0.34, 0.004], null, [Math.PI / 2, 0, 0]);
        const foot = attach(leg.paw);
        mesh(sphere(1, 20), cloth, foot, [0, LR * 0.22, LR * 0.5], [LR * 1.42, LR * 0.82, LR * 1.85]);
      });
    } else if (kind === 'diaper') {
      const g = body();
      const front = -L * 0.16;
      const back = -L / 2 + HR * 0.12;
      shell(pet, back, front, mat('#f6f4ef', { pattern: motif.dots('#bfe0f2'), key: 'diaper' }), g, 1.14);
      hem(pet, front, '#8cc7e8', g, 1.15, 0.03);
      hem(pet, back, '#ffffff', g, 1.15, 0.035);
      const s = torsoAt(pet, front - 0.06);
      for (const side of [-1, 1]) mesh(box(0.025, 0.09, 0.13, 0.01), mat(pal.orange), g, [side * s.rx * 1.2, s.y + s.ry * 0.5, front - 0.07], null, [0, 0, side * 0.5]);
    } else if (kind === 'cone') {
      const g = attach(head, [0, HD * 0.12, HD * 0.18]);
      const depth = HD * 1.05;
      noShadow(mesh(cyl(HD * 1.75, collarR * 1.02, depth, 40, true), glass('#eef6ff', 0.56), g, [0, 0, 0], null, [Math.PI / 2, 0, 0]));
      mesh(torus(HD * 1.75, 0.025), mat('#232329'), g, [0, 0, depth / 2]);
      mesh(torus(collarR * 1.05, 0.035), mat('#232329'), g, [0, 0, -depth / 2]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        const mid = (HD * 1.75 + collarR) / 2;
        const strip = group(g);
        strip.rotation.z = a;
        mesh(box(0.045, 0.012, Math.hypot(depth, HD * 1.75 - collarR), 0.004), mat('#f1eee8'), strip, [0, mid, 0], null, [-Math.atan2(HD * 1.75 - collarR, depth), 0, 0]);
      }
    } else if (kind === 'tracker') {
      const ring = collar(color || '#232329', 0.028);
      const tag = group(ring, [0, -0.09, collarR + 0.035]);
      mesh(cyl(0.085, 0.085, 0.035), metal(), tag, null, null, [Math.PI / 2, 0, 0]);
      paw(mat(pal.orange), 0.14, tag, [0, 0, 0.03]);
      const led = lamp('#35d6ff', 1);
      noShadow(mesh(sphere(0.016, 10), led, tag, [0.045, 0.045, 0.03]));
      const waves = [0, 1, 2].map(() => noShadow(mesh(torus(0.12, 0.006), new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true }), tag, [0, 0, 0.04])));
      ticks.push((dt, t) => {
        led.emissiveIntensity = Math.sin(t * 6) > 0 ? 1.6 : 0.1;
        waves.forEach((w, i) => {
          const k = (t * 0.6 + i / 3) % 1;
          w.scale.setScalar(0.6 + k * 2.6);
          w.material.opacity = (1 - k) * 0.7;
        });
      });
    } else if (kind === 'supportHarness') {
      const denim = mat('#34415c', { pattern: motif.grid('rgba(255,255,255,.14)', 12), key: 'denim', repeat: [3, 2] });
      const g = body();
      const front = -L * 0.08;
      const back = -L * 0.38;
      shell(pet, back, front, denim, g, 1.13);
      hem(pet, front, '#1d2333', g, 1.15, 0.03);
      hem(pet, back, '#1d2333', g, 1.15, 0.03);
      const s = torsoAt(pet, (front + back) / 2);
      const top = s.y + s.ry * 1.15;
      for (const z of [front - 0.03, back + 0.03]) mesh(capsule(0.016, 0.48), mat('#1d2333'), g, [0, top + 0.24, lerp(z, (front + back) / 2, 0.5)], null, [(z > (front + back) / 2 ? -1 : 1) * 0.2, 0, 0]);
      mesh(torus(0.13, 0.028), mat(pal.orange), g, [0, top + 0.58, (front + back) / 2], [1, 0.75, 1], [0, Math.PI / 2, 0]);
    } else if (kind === 'towel') {
      const base = color || '#5fb7d4';
      const cloth = mat(base, { pattern: motif.speckle(light(base, 0.4)), key: 'towel', repeat: [2, 2], roughness: 1 });
      const g = body();
      shell(pet, -L * 0.33, L * 0.22, cloth, g, 1.2, [-0.4, Math.PI + 0.8]);
      const s = torsoAt(pet, -L * 0.05);
      paw(mat(pal.cream), 0.3, g, [0, s.y + s.ry * 1.34, -L * 0.05]).rotation.x = -Math.PI / 2;
      ticks.push((dt, t) => {
        g.position.y = Math.sin(t * 7) * 0.012;
        g.rotation.z = Math.sin(t * 7) * 0.045;
      });
    }

    return {
      update: (dt, t) => ticks.forEach((f) => f(dt, t)),
      remove: () => added.forEach((a) => kit.dispose(a)),
    };
  }

  /* ========================================================= ACCESSORIES */
  function accessory(pet, name, color) {
    const { HD, neckR, eyeR } = pet.dims;
    const { neckRing, face, headTop } = pet.parts;
    const collarR = neckR * (1.07 + pet.breed.fluff * 0.14);
    let g;
    if (name === 'collar') {
      g = group(neckRing);
      mesh(torus(collarR, 0.028), mat(color), g, null, null, [Math.PI / 2, 0, 0]);
      mesh(cyl(0.05, 0.05, 0.02), plain('#f3c04c', { metalness: 0.65, roughness: 0.25 }), g, [0, -0.07, collarR + 0.025], null, [Math.PI / 2, 0, 0]);
    } else if (name === 'bandana') {
      g = group(neckRing);
      mesh(torus(collarR, 0.03), mat(color), g, null, null, [Math.PI / 2, 0, 0]);
      const s = new THREE.Shape();
      s.moveTo(-collarR * 0.95, 0);
      s.quadraticCurveTo(0, -0.04, collarR * 0.95, 0);
      s.quadraticCurveTo(collarR * 0.35, -collarR * 0.7, 0, -collarR * 1.35);
      s.quadraticCurveTo(-collarR * 0.35, -collarR * 0.7, -collarR * 0.95, 0);
      mesh(extrude(s, 0.012, 0.008), mat(color, { pattern: motif.dots('#ffffff'), key: 'bandana' }), g, [0, -collarR * 0.6, collarR * 1.08], null, [-0.35, 0, 0]);
    } else if (name === 'bowtie') {
      g = group(neckRing, [0, -0.02, collarR + 0.04]);
      for (const s of [-1, 1]) mesh(cone(0.08, 0.16, 4), mat(color), g, [s * 0.085, 0, 0], [1, 1, 0.45], [0, 0, s * (Math.PI / 2)]);
      mesh(sphere(0.042, 12), mat(deep(color, 0.2)), g, [0, 0, 0.012]);
    } else if (name === 'hat') {
      g = group(headTop, [HD * 0.08, HD * 0.2, -HD * 0.08]);
      g.rotation.z = -0.18;
      mesh(cone(HD * 0.34, HD * 0.8, 28), mat(color, { pattern: motif.stripes([pal.cream, pal.gold, pal.cream]), key: 'hat', repeat: [3, 1] }), g, [0, HD * 0.3, 0]);
      mesh(torus(HD * 0.34, 0.022), mat(pal.cream), g, [0, -HD * 0.09, 0], null, [Math.PI / 2, 0, 0]);
      mesh(sphere(HD * 0.12, 14), mat(pal.cream, { roughness: 1 }), g, [0, HD * 0.74, 0]);
    } else if (name === 'flowers') {
      g = group(headTop, [0, -HD * 0.08, 0]);
      mesh(torus(HD * 0.55, 0.018), mat(pal.leaf), g, null, null, [Math.PI / 2, 0, 0]);
      const petals = [color, pal.cream, pal.gold];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        const f = group(g, [Math.cos(a) * HD * 0.55, 0.02, Math.sin(a) * HD * 0.55]);
        for (let p = 0; p < 5; p++) mesh(sphere(0.034, 8), mat(petals[i % 3]), f, [Math.cos((p / 5) * TAU) * 0.038, 0, Math.sin((p / 5) * TAU) * 0.038], [1, 0.55, 1]);
        mesh(sphere(0.024, 8), mat(pal.orange), f, [0, 0.016, 0]);
      }
    } else if (name === 'glasses') {
      g = group(face, [0, HD * (pet.breed.muzzle < 0.1 || pet.species === 'cat' ? 0.02 : 0.07), HD * 1.0]);
      const frame = plain(color, { roughness: 0.25, metalness: 0.2 });
      for (const s of [-1, 1]) {
        mesh(torus(eyeR * 1.35, 0.014), frame, g, [s * HD * 0.4, 0, 0], null, [0, s * 0.22, 0]);
        noShadow(mesh(new THREE.CircleGeometry(eyeR * 1.35, 24), glass('#bfe6ff', 0.14), g, [s * HD * 0.4, 0, 0], null, [0, s * 0.22, 0]));
        mesh(capsule(0.009, HD * 0.62), frame, g, [s * (HD * 0.4 + eyeR * 1.5), 0, -HD * 0.34], null, [Math.PI / 2, 0, -s * 0.2]);
      }
      mesh(torus(HD * 0.4 - eyeR * 1.3, 0.011, Math.PI), frame, g, [0, 0.005, 0.015]);
    }
    return { remove: () => g && kit.dispose(g) };
  }

  /* ======================================================= PRODUCT PROPS */
  const BUILD = {
    ball(g, c) {
      const toy = group(g, [0, 0.27, 0]);
      const m = seamBall(c || '#cfe04a', '#fdfdf5', 0.27);
      m.castShadow = true;
      toy.add(m);
      return { toy, radius: 0.27 };
    },
    jingleBall(g, c) {
      const toy = group(g, [0, 0.24, 0]);
      mesh(sphere(0.22, 32), mat(c || '#c93d3a', { pattern: motif.stripes(['#2f7d4f', '#fff4e6', '#2f7d4f']), key: 'xmas', repeat: [3, 1], roughness: 0.95 }), toy);
      for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) mesh(torus(0.07, 0.022, Math.PI * 1.4), mat('#2f7d4f'), toy, [x * 0.23, y * 0.24, z * 0.23], null, [z ? 0 : y ? 0 : Math.PI / 2, x ? 0 : 0, 0]);
      mesh(sphere(0.04, 12), plain('#f3c04c', { metalness: 0.7, roughness: 0.2 }), toy, [0, 0.3, 0]);
      return { toy, radius: 0.24 };
    },
    rollingBall(g, c) {
      const base = c || '#d5453f';
      const toy = group(g, [0, 0.18, 0]);
      const spin = group(toy);
      mesh(sphere(0.18, 32), mat(base, { pattern: motif.grid(deep(base, 0.2), 26), key: 'ridge', repeat: [3, 2] }), spin);
      const band = lamp('#8fefff', 0.8);
      noShadow(mesh(torus(0.182, 0.014), band, spin, null, null, [0, Math.PI / 2, 0]));
      const tailEnd = V(0, 0, 0);
      const knot = mesh(sphere(0.05, 12), mat(pal.cream), g);
      const draw = rope(g, 0.016, mat(base), 12);
      const from = V(0, 0, 0);
      tailEnd.set(-0.45, 0.04, 0);
      return {
        toy,
        spin,
        radius: 0.18,
        self: 1.05,
        tick: (dt, t) => {
          from.copy(toy.position);
          tailEnd.lerp(V(from.x - Math.cos(t * 2) * 0.4, 0.04, from.z - Math.sin(t * 2.7) * 0.4), 1 - Math.exp(-3 * dt));
          draw(from, tailEnd, 0.12);
          knot.position.copy(tailEnd);
          band.emissiveIntensity = 0.4 + Math.abs(Math.sin(t * 4));
        },
      };
    },
    treatBall(g, c) {
      const base = c || '#d5453f';
      const toy = group(g, [0, 0.23, 0]);
      mesh(sphere(0.22, 32), mat(base, { roughness: 0.4 }), toy);
      for (const a of [-0.55, 0, 0.55]) mesh(torus(Math.cos(a) * 0.222, 0.016), mat(light(base, 0.25)), toy, [0, Math.sin(a) * 0.222, 0], null, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        mesh(sphere(0.045, 12), mat(deep(base, 0.6)), toy, [Math.cos(a) * 0.2, 0.065, Math.sin(a) * 0.2], [1, 1, 1]);
      }
      return { toy, radius: 0.22, crumbs: true };
    },
    rcCar(g, c) {
      const base = c || '#ec8fa9';
      const toy = group(g, [0, 0, 0]);
      mesh(capsule(0.15, 0.2), mat(base, { roughness: 0.3 }), toy, [0, 0.19, 0], [1.05, 1, 0.85], [Math.PI / 2, 0, 0]);
      mesh(sphere(0.12, 24), mat(pal.cream, { roughness: 0.25 }), toy, [0, 0.29, 0.03], [1, 0.75, 1.15]);
      for (const x of [-0.055, 0.055]) {
        mesh(sphere(0.03, 12), mat('#1c1a22'), toy, [x, 0.2, 0.245]);
        noShadow(mesh(sphere(0.008, 8), lamp('#ffffff'), toy, [x - 0.008, 0.212, 0.272]));
      }
      const wheels = [];
      for (const x of [-0.17, 0.17]) for (const z of [-0.14, 0.14]) {
        const w = group(toy, [x, 0.085, z]);
        mesh(cyl(0.085, 0.085, 0.06), mat('#4cc0c9'), w, null, null, [0, 0, Math.PI / 2]);
        mesh(box(0.064, 0.11, 0.025, 0.008), mat(pal.cream), w);
        wheels.push(w);
      }
      const wand = group(toy, [0, 0.35, -0.1]);
      mesh(capsule(0.008, 0.34), metal(), wand, [0, 0.17, -0.06], null, [-0.35, 0, 0]);
      const feather = mesh(sphere(0.07, 12), mat('#c8e04a'), wand, [0, 0.38, -0.14], [0.35, 1.4, 0.5]);
      return {
        toy,
        radius: 0.24,
        self: 1.35,
        steer: true,
        tick: (dt, t, speed) => {
          wheels.forEach((w) => (w.rotation.x += dt * (speed || 0) * 9));
          feather.rotation.z = Math.sin(t * 9) * 0.5;
          wand.rotation.z = Math.sin(t * 5) * 0.2;
        },
      };
    },
    plush(g, c, v) {
      const name = (v.name || '').toLowerCase();
      const animal = /donkey|goat|elephant|giraffe|deer|monkey/.exec(name);
      const base = c || (animal ? '#5fb7d4' : '#f6c445');
      const cloth = mat(base, { pattern: motif.grid(deep(base, 0.14), 22), key: 'cord', repeat: [3, 3], roughness: 0.95 });
      const toy = group(g, [0, 0, 0]);
      mesh(sphere(0.22, 28), cloth, toy, [0, 0.18, 0], [1, 0.8, 1.3]);
      const head = group(toy, [0, 0.36, 0.2]);
      mesh(sphere(0.14, 24), cloth, head);
      for (const x of [-0.06, 0.06]) mesh(sphere(0.022, 10), mat('#17141a', { roughness: 0.2 }), head, [x, 0.035, 0.125]);
      if (animal) {
        mesh(sphere(0.075, 16), mat(light(base, 0.45)), head, [0, -0.045, 0.12], [1.2, 0.8, 0.9]);
        for (const s of [-1, 1]) {
          mesh(capsule(0.035, 0.12), cloth, head, [s * 0.1, 0.15, -0.02], null, [0, 0, -s * 0.55]);
          for (const z of [-0.18, 0.18]) mesh(capsule(0.05, 0.12), cloth, toy, [s * 0.17, 0.08, z], null, [0, 0, s * 1.1]);
        }
      } else {
        mesh(sphere(0.08, 16), mat(pal.orange), head, [0, -0.035, 0.14], [1.1, 0.42, 1.25]);
        for (const s of [-1, 1]) {
          mesh(sphere(0.12, 16), cloth, toy, [s * 0.2, 0.2, -0.02], [0.35, 0.6, 1]);
          mesh(sphere(0.07, 12), mat(pal.orange), toy, [s * 0.11, 0.03, 0.24], [1, 0.35, 1.4]);
        }
        mesh(cone(0.09, 0.18, 14), cloth, toy, [0, 0.22, -0.32], [1, 1, 0.6], [-1.2, 0, 0]);
      }
      return { toy, radius: 0.28, carry: true };
    },
    bird(g, c) {
      const base = c || '#9a6a47';
      const toy = group(g, [0, 0.2, 0]);
      mesh(sphere(0.16, 28), mat(base, { roughness: 0.95 }), toy, null, [1, 0.95, 1.2]);
      mesh(sphere(0.13, 20), mat('#efe3cd', { roughness: 0.95 }), toy, [0, -0.04, 0.07], [0.95, 0.85, 1.05]);
      const head = group(toy, [0, 0.12, 0.13]);
      mesh(sphere(0.1, 20), mat(base), head);
      mesh(cone(0.035, 0.09, 10), mat(pal.orange), head, [0, -0.005, 0.12], null, [Math.PI / 2, 0, 0]);
      for (const x of [-0.055, 0.055]) mesh(sphere(0.018, 10), mat('#141117'), head, [x, 0.025, 0.08]);
      const wings = [-1, 1].map((s) => {
        const w = group(toy, [s * 0.13, 0.03, -0.01]);
        mesh(sphere(0.14, 18), mat(deep(base, 0.25)), w, [s * 0.1, 0, 0], [1.15, 0.2, 0.75]);
        return { w, s };
      });
      mesh(cone(0.07, 0.24, 10), mat(deep(base, 0.3)), toy, [0, 0.01, -0.26], [1, 1, 0.3], [-Math.PI / 2 - 0.15, 0, 0]);
      return {
        toy,
        radius: 0.24,
        carry: true,
        flap: true,
        tick: (dt, t) => wings.forEach(({ w, s }) => (w.rotation.z = s * Math.sin(t * 16) * (Math.sin(t * 1.4) > 0 ? 0.85 : 0.12))),
      };
    },
    teaser(g, c) {
      const base = c || '#ec8fa9';
      const pivot = group(g, [0, 2.15, 0]);
      mesh(capsule(0.012, 0.9), metal(), pivot, [0.45, 0.08, 0], null, [0, 0, Math.PI / 2 - 0.18]);
      const swing = group(pivot);
      mesh(cyl(0.004, 0.004, 0.85, 6), mat(pal.cream), swing, [0, -0.42, 0]);
      const lure = group(swing, [0, -0.9, 0]);
      mesh(sphere(0.048, 14), plain('#f3c04c', { metalness: 0.7, roughness: 0.22 }), lure);
      [base, pal.orange, '#7a4a2c', light(base)].forEach((col, i) => mesh(sphere(0.09, 14), mat(col), lure, [Math.sin(i * 1.6) * 0.045, -0.12, Math.cos(i * 1.6) * 0.045], [0.28, 1.35, 0.5], [Math.cos(i * 1.6) * 0.45, 0, Math.sin(i * 1.6) * 0.45]));
      /* the matching collar lies beside the stand */
      mesh(torus(0.16, 0.025), mat(base), g, [0.75, 0.03, 0.2], null, [Math.PI / 2, 0, 0]);
      let kick = 0;
      return {
        lure,
        hit: () => (kick = 1),
        tick: (dt, t) => {
          kick *= Math.exp(-1.2 * dt);
          swing.rotation.z = Math.sin(t * 2.3) * (0.26 + kick * 0.6);
          swing.rotation.x = Math.cos(t * 1.7) * (0.14 + kick * 0.3);
          lure.rotation.y = t * 2;
        },
      };
    },
    whack(g, c) {
      const base = c || pal.orange;
      mesh(lathe([[0, 0], [0.55, 0], [0.62, 0.07], [0.56, 0.2], [0.36, 0.27], [0, 0.28]]), mat(base, { roughness: 0.3 }), g);
      mesh(cyl(0.2, 0.22, 0.05), mat(pal.cream, { roughness: 0.3 }), g, [0, 0.29, 0]);
      const pops = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * TAU;
        mesh(cyl(0.06, 0.06, 0.02), mat('#33262a'), g, [Math.cos(a) * 0.4, 0.246, Math.sin(a) * 0.4], null, [Math.sin(a) * -0.4, 0, Math.cos(a) * 0.4]);
        const p = group(g, [Math.cos(a) * 0.4, 0.25, Math.sin(a) * 0.4]);
        mesh(capsule(0.008, 0.18), metal(), p, [0, 0.09, 0]);
        mesh(sphere(0.07, 12), mat(['#c8e04a', '#5fb7d4', '#ec8fa9'][i % 3]), p, [0, 0.22, 0], [0.4, 1.2, 0.4]);
        p.scale.setScalar(0.01);
        return p;
      });
      return {
        radius: 0.6,
        mouth: V(0.3, 0.36, 0),
        tick: (dt, t) => {
          const active = Math.floor(t * 0.9) % 6;
          pops.forEach((p, i) => {
            const goal = i === active || i === (active + 3) % 6 ? 1 : 0.01;
            p.scale.setScalar(lerp(p.scale.x, goal, 1 - Math.exp(-9 * dt)));
            p.rotation.z = Math.sin(t * 7 + i) * 0.35;
          });
        },
      };
    },
    snuffle(g, c) {
      const base = c || '#4a7fd0';
      mesh(box(0.82, 0.24, 0.55, 0.09), mat(base, { roughness: 0.95 }), g, [0, 0.13, 0]);
      mesh(box(0.84, 0.08, 0.57, 0.035), mat('#f2bb3a', { roughness: 0.95 }), g, [0, 0.1, 0]);
      mesh(sphere(0.14, 20), mat('#17325e'), g, [0, 0.25, 0], [1.6, 0.14, 0.8]);
      const tissue = group(g, [0, 0.26, 0]);
      mesh(cone(0.15, 0.28, 5), mat('#ffffff', { pattern: motif.dots('#ec8fa9'), key: 'tissue', roughness: 1 }), tissue, [0, 0.12, 0], [1.3, 1, 0.35]);
      paw(mat(pal.cream), 0.3, g, [0, 0.13, 0.29]);
      return {
        radius: 0.45,
        mouth: V(0, 0.36, 0.02),
        crumbs: true,
        tick: (dt, t) => {
          tissue.rotation.z = Math.sin(t * 6) * 0.12;
          tissue.scale.y = 1 + Math.max(0, Math.sin(t * 1.7)) * 0.3;
        },
      };
    },
    projector(g) {
      const stand = group(g, [0, 0, -0.1]);
      mesh(lathe([[0, 0], [0.24, 0], [0.22, 0.06], [0.1, 0.12], [0.09, 0.2], [0, 0.2]]), mat('#e9e7e2', { roughness: 0.3 }), stand);
      mesh(sphere(0.2, 32), mat('#f5f3ee', { roughness: 0.25 }), stand, [0, 0.36, 0]);
      const lens = lamp('#ffc86b', 1.2);
      noShadow(mesh(sphere(0.1, 20), lens, stand, [0, 0.52, 0], [1, 0.4, 1]));
      noShadow(mesh(cyl(0.7, 0.1, 1.3, 32, true), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), stand, [0, 1.17, 0]));
      const [mc, ctx] = canvas(128, 128);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(64, 66, 22, 34, 0, 0, TAU);
      ctx.fill();
      for (const x of [46, 82]) {
        ctx.beginPath();
        ctx.arc(x, 40, 12, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(64, 98);
      ctx.bezierCurveTo(92, 108, 40, 118, 66, 127);
      ctx.stroke();
      const shape = texture(mc, false);
      const mice = [0, 1, 2].map((i) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshBasicMaterial({ map: i ? shape : shape.clone(), color: 0xffc04a, transparent: true, depthWrite: false, opacity: 0.95 }));
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.014 + i * 0.001;
        g.add(m);
        return m;
      });
      return {
        radius: 0.3,
        mice,
        tick: (dt, t) => {
          lens.emissiveIntensity = 1 + Math.sin(t * 8) * 0.3;
          mice.forEach((m, i) => {
            const a = t * (0.55 + i * 0.17) + (i * TAU) / 3;
            const r = 0.95 + Math.sin(t * 1.3 + i * 2) * 0.35;
            const x = Math.cos(a) * r - 0.35;
            const z = Math.sin(a * 1.3) * r * 0.55 + 0.4;
            m.rotation.z = Math.atan2(-(x - m.position.x), -(z - m.position.z));
            m.position.x = x;
            m.position.z = z;
          });
        },
      };
    },
    splashMat(g, c) {
      const base = c || '#4a9fd8';
      mesh(cyl(1.15, 1.17, 0.05, 56), mat(base, { pattern: motif.dots('#d9f4ff'), key: 'splash', roughness: 0.25 }), g, [0, 0.028, 0]);
      mesh(torus(1.15, 0.065, TAU, 72), mat('#7cc9ee', { roughness: 0.25 }), g, [0, 0.065, 0], null, [Math.PI / 2, 0, 0]);
      const water = new THREE.MeshStandardMaterial({ color: 0xcfefff, emissive: 0x4a9fd8, emissiveIntensity: 0.35, transparent: true, opacity: 0.8, roughness: 0.1 });
      const drops = new THREE.InstancedMesh(sphere(0.022, 8), water, 160);
      g.add(drops);
      const o = new THREE.Object3D();
      return {
        radius: 1.15,
        surface: 0.06,
        tick: (dt, t) => {
          for (let i = 0; i < 160; i++) {
            const jet = (i % 20) / 20;
            const k = (t * 0.85 + Math.floor(i / 20) / 8 + jet * 0.37) % 1;
            const a = jet * TAU;
            const r = 1.12 - k * 0.62;
            o.position.set(Math.cos(a) * r, 0.1 + Math.sin(k * Math.PI) * (0.55 + 0.12 * Math.sin(t * 2 + i)), Math.sin(a) * r);
            o.scale.set(1, 1.5, 1).multiplyScalar(1.1 - k * 0.5);
            o.updateMatrix();
            drops.setMatrixAt(i, o.matrix);
          }
          drops.instanceMatrix.needsUpdate = true;
        },
      };
    },
    blindBox(g) {
      const crate = group(g, [0.75, 0, -0.55]);
      mesh(box(0.85, 0.34, 0.6, 0.04), mat('#c93d3a', { pattern: motif.dots('#fff4e6'), key: 'advent' }), crate, [0, 0.18, 0]);
      mesh(box(0.85, 0.6, 0.06, 0.02), mat('#c93d3a', { pattern: motif.grid('#fff4e6', 64), key: 'doors' }), crate, [0, 0.62, -0.31], null, [-0.22, 0, 0]);
      const colors = ['#2f7d4f', '#f2bb3a', '#5fb7d4', '#ec8fa9', pal.orange];
      colors.forEach((col, i) => mesh(i % 2 ? torus(0.09, 0.028) : sphere(0.09, 18), mat(col), crate, [-0.3 + i * 0.15, 0.4, (i % 3) * 0.1 - 0.1]));
      for (let i = 0; i < 4; i++) mesh(capsule(0.022, 0.28), mat(colors[i], { pattern: motif.stripes(['#ffffff']), key: `candy${i}` }), g, [0.2 + i * 0.28, 0.03, 0.45 - (i % 2) * 0.2], null, [Math.PI / 2, 0, i]);
      const toy = group(g, [0, 0.14, 0.3]);
      const b = seamBall('#2f7d4f', '#fff4e6', 0.14);
      b.castShadow = true;
      toy.add(b);
      return { toy, radius: 0.14 };
    },
    collectible(g, c, v) {
      const husky = /husky/i.test(v.title || '');
      const coat = husky ? '#7a8290' : '#d99a4e';
      const box2 = group(g, [0, 0, -0.35]);
      mesh(box(0.95, 0.85, 0.14, 0.03), mat(husky ? '#1f3d6e' : '#a8322f', { pattern: motif.dots('#ffe9b0'), key: `cal${husky}` }), box2, [0, 0.45, 0]);
      mesh(box(0.7, 0.18, 0.02, 0.008), mat(pal.cream), box2, [0, 0.72, 0.085]);
      const figures = Array.from({ length: 7 }, (_, i) => {
        const f = group(g, [-0.6 + i * 0.2, 0, 0.08 + Math.sin(i * 2.2) * 0.16]);
        const hat = ['#c93d3a', '#2f7d4f', '#4a7fd0'][i % 3];
        mesh(sphere(0.07, 16), mat(coat), f, [0, 0.075, 0], [1, 1.15, 0.9]);
        mesh(sphere(0.055, 16), mat(coat), f, [0, 0.18, 0.012]);
        mesh(sphere(0.028, 10), mat(pal.cream), f, [0, 0.165, 0.058]);
        for (const s of [-1, 1]) {
          mesh(cone(0.022, 0.045, 8), mat(deep(coat, 0.2)), f, [s * 0.042, 0.228, 0]);
          mesh(sphere(0.008, 6), mat('#141117'), f, [s * 0.022, 0.19, 0.063]);
        }
        mesh(cone(0.035, 0.075, 12), mat(hat), f, [0.008, 0.255, 0], null, [0, 0, -0.25]);
        mesh(torus(0.047, 0.012), mat(hat), f, [0, 0.13, 0.01], null, [Math.PI / 2, 0, 0]);
        mesh(torus(0.018, 0.004), plain('#f3c04c', { metalness: 0.7 }), f, [0.02, 0.29, 0]);
        return f;
      });
      return { radius: 0.75, tick: (dt, t) => figures.forEach((f, i) => (f.rotation.y = Math.sin(t * 0.8 + i) * 0.35)) };
    },
    feeder(g, c) {
      const base = c || '#e9e4da';
      mesh(box(1.05, 0.14, 0.55, 0.06), mat(base, { roughness: 0.35 }), g, [0, 0.075, -0.05]);
      const food = bowl(g, [0.27, 0.13, 0.05], light(base, 0.1), 0.23, 'food');
      bowl(g, [-0.27, 0.13, 0.05], light(base, 0.1), 0.23, 'water');
      for (const [x, fill] of [[0.27, 'food'], [-0.27, 'water']]) {
        mesh(box(0.38, 0.28, 0.24, 0.07), mat(base, { roughness: 0.35 }), g, [x, 0.34, -0.28]);
        noShadow(mesh(cyl(0.17, 0.15, 0.5, 28, true), glass(), g, [x, 0.72, -0.28]));
        if (fill === 'water') noShadow(mesh(cyl(0.14, 0.12, 0.34), glass(pal.sky, 0.55), g, [x, 0.65, -0.28]));
        else kibblePile(g, 0.13, 0.5, 120, 0.3).position.set(x, 0.5, -0.28);
        mesh(cyl(0.18, 0.19, 0.07), mat(deep(base, 0.18)), g, [x, 1.0, -0.28]);
      }
      return { radius: 0.6, fill: food.fill, mouth: V(0.27, 0.13 + food.top, 0.08) };
    },
    bowlStand(g, c, v) {
      const wood = c && !/wood/i.test(v.name || '') ? c : '#c99a62';
      const h = 0.34;
      mesh(box(1.1, 0.075, 0.5, 0.025), mat(wood, { pattern: motif.stripes(['rgba(110,60,20,.25)', 'rgba(110,60,20,.14)']), key: 'plank' }), g, [0, h, 0]);
      for (const x of [-0.47, 0.47]) {
        mesh(box(0.09, h + 0.04, 0.42, 0.025), mat(wood), g, [x, h / 2, 0]);
        for (const y of [0.12, 0.2, 0.28]) mesh(sphere(0.018, 8), metal(), g, [x + Math.sign(x) * 0.05, y, 0]);
      }
      const food = bowl(g, [0.25, h - 0.01, 0], '#c9ced6', 0.2, 'food');
      bowl(g, [-0.25, h - 0.01, 0], '#c9ced6', 0.2, 'water');
      return { radius: 0.62, fill: food.fill, mouth: V(0.25, h + food.top, 0) };
    },
    bowl(g, c) {
      const food = bowl(g, [0, 0, 0], c || pal.orange, 0.36, 'food');
      return { radius: 0.4, fill: food.fill, mouth: V(0, food.top, 0) };
    },
    waterBowl(g, c) {
      const water = bowl(g, [0, 0, 0], c || pal.navy, 0.36, 'water');
      return { radius: 0.4, mouth: V(0, water.top, 0) };
    },
    slowBowl(g, c) {
      mesh(lathe([[0, 0], [0.52, 0], [0.56, 0.05], [0.52, 0.2], [0.47, 0.2], [0.45, 0.08], [0, 0.08]]), mat(c || '#4a7fd0', { side: THREE.DoubleSide, roughness: 0.3 }), g);
      const rings = [['#8fd03a', 0.4], ['#8e6ac0', 0.27], [pal.orange, 0.14]];
      rings.forEach(([col, r], k) => {
        mesh(torus(r, 0.028), mat(col, { roughness: 0.3 }), g, [0, 0.13 + k * 0.018, 0], null, [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + k * 0.5;
          mesh(box(0.1, 0.07, 0.028, 0.01), mat(col), g, [Math.cos(a) * (r - 0.065), 0.12 + k * 0.016, Math.sin(a) * (r - 0.065)], null, [0, -a, 0]);
        }
      });
      const fill = kibblePile(g, 0.4, 0.095, 90, 0.04);
      return { radius: 0.56, fill, mouth: V(0, 0.18, 0.12) };
    },
    lickPad(g, c) {
      const base = c || '#5fb7d4';
      mesh(box(0.85, 0.05, 0.85, 0.022), mat(base, { roughness: 0.35 }), g, [0, 0.03, 0]);
      const items = [];
      for (let x = -0.34; x <= 0.35; x += 0.085) for (let z = -0.34; z <= 0.35; z += 0.085) items.push({ pos: [x, 0.062, z], scale: [1, Math.abs(x) < 0.05 || Math.abs(z) < 0.05 ? 0.3 : 1, 1] });
      scatter(g, sphere(0.026, 8), mat(light(base, 0.18)), items);
      const fill = group(g, [0, 0.07, 0.12]);
      for (let i = 0; i < 8; i++) mesh(sphere(rnd(0.05, 0.1), 14), mat(i % 2 ? '#f3d9a4' : pal.apricot, { roughness: 0.4 }), fill, [rnd(-0.22, 0.22), 0, rnd(-0.18, 0.18)], [1.2, 0.28, 1]);
      return { radius: 0.48, fill, mouth: V(0, 0.11, 0.12), lick: true };
    },
    grass(g, c) {
      mesh(lathe([[0, 0], [0.3, 0], [0.37, 0.05], [0.39, 0.2], [0.34, 0.22], [0.32, 0.17], [0, 0.17]]), mat(c || '#efe3cd', { roughness: 0.35 }), g);
      mesh(cyl(0.32, 0.32, 0.04), mat('#5b3b26', { roughness: 1 }), g, [0, 0.19, 0]);
      const blade = cone(0.011, 0.34, 4);
      blade.translate(0, 0.17, 0);
      const tuft = group(g, [0, 0.19, 0]);
      ['#4f9a45', '#6fbb52', '#3f8038'].forEach((col) => {
        scatter(tuft, blade, mat(col), Array.from({ length: 70 }, () => {
          const a = rnd(0, TAU);
          const d = Math.sqrt(rnd()) * 0.28;
          return { pos: [Math.cos(a) * d, 0, Math.sin(a) * d], scale: [1, rnd(0.6, 1.15), 1], rot: [Math.sin(a) * d * 0.9, 0, -Math.cos(a) * d * 0.9] };
        }));
      });
      return { radius: 0.4, mouth: V(0, 0.46, 0.2), lick: false, tick: (dt, t) => (tuft.rotation.z = Math.sin(t * 2.2) * 0.04) };
    },

    roundBed(g, c, v, pet) {
      const base = c || '#c9b49a';
      const fit = pet.reach * 1.05;
      const bed = group(g);
      bed.scale.setScalar(fit);
      mesh(torus(0.82, 0.24), mat(base, { roughness: 1 }), bed, [0, 0.24, 0], null, [Math.PI / 2, 0, 0]);
      mesh(cyl(0.88, 0.93, 0.14, 48), mat(deep(base, 0.15), { roughness: 1 }), bed, [0, 0.08, 0]);
      mesh(sphere(0.68, 36), mat(light(base, 0.28), { roughness: 1 }), bed, [0, 0.13, 0], [1, 0.14, 1]);
      tufts(bed, pet.lite ? 600 : 1300, 0.82, 0.24, 0.24, light(base, 0.1));
      return { radius: 1.1 * fit, surface: 0.215 * fit };
    },
    matBed(g, c, v, pet) {
      const base = c || (/green/i.test(v.name || '') ? '#6f9a52' : '#b58a62');
      const bed = group(g);
      bed.scale.setScalar(pet.reach * 1.1);
      mesh(box(1.85, 0.1, 1.3, 0.05), mat(deep(base, 0.1), { roughness: 1 }), bed, [0, 0.06, 0]);
      for (let x = -0.75; x <= 0.76; x += 0.25) mesh(capsule(0.095, 0.98), mat(light(base, 0.22), { roughness: 1 }), bed, [x, 0.095, 0], [1.15, 1, 0.55], [Math.PI / 2, 0, 0]);
      return { radius: 1.05 * pet.reach, surface: 0.14 * pet.reach * 1.1 };
    },
    caveBed(g, c, v, pet) {
      const base = mix(c || '#6f9a52', '#8a7058', 0.22);
      const bed = group(g);
      const fit = pet.reach * 1.12;
      bed.scale.setScalar(fit);
      const cloth = mat(base, { pattern: motif.stripes([deep(base, 0.2), deep(base, 0.2), deep(base, 0.2)]), key: 'rib', repeat: [4, 1], side: THREE.DoubleSide, roughness: 1 });
      /* dome open towards the front so the pet stays visible */
      const gap = 1.9;
      mesh(new THREE.SphereGeometry(1, 48, 22, Math.PI / 2 + gap / 2, TAU - gap, 0, Math.PI / 2), cloth, bed, [0, 0.05, -0.12], [1.05, 1.18, 0.98]);
      mesh(new THREE.SphereGeometry(1, 28, 14, Math.PI / 2 - gap / 2, gap, 0, Math.PI * 0.17), cloth, bed, [0, 0.05, -0.12], [1.05, 1.18, 0.98]);
      mesh(cyl(1.04, 1.06, 0.1, 44), mat(deep(base, 0.2), { roughness: 1 }), bed, [0, 0.05, -0.08]);
      mesh(sphere(0.86, 32), mat(pal.cream, { roughness: 1 }), bed, [0, 0.1, 0.04], [1, 0.1, 1]);
      return { radius: 1.1 * fit, surface: 0.17 * fit, faceFront: true };
    },
    hammock(g, c, v, pet) {
      const wood = mat('#d2a66f', { pattern: motif.stripes(['rgba(110,60,20,.22)']), key: 'perchwood' });
      const fit = Math.max(1, pet.reach);
      const h = 0.95;
      const w = 1.75 * fit;
      for (const x of [-w / 2, w / 2]) {
        mesh(box(0.1, h + 0.55, 0.1, 0.025), wood, g, [x, (h + 0.55) / 2, -0.5]);
        mesh(box(0.09, 0.09, 0.95, 0.025), wood, g, [x, h - 0.06, -0.05]);
        mesh(box(0.09, 0.09, 0.8, 0.025), wood, g, [x, h * 0.42, -0.12]);
      }
      mesh(box(w, 0.09, 0.9, 0.025), wood, g, [0, h - 0.03, -0.05]);
      mesh(box(w - 0.12, 0.13, 0.82, 0.06), mat(c || pal.cream, { roughness: 1 }), g, [0, h + 0.05, -0.04]);
      mesh(box(w - 0.1, 0.04, 0.65, 0.018), mat('#f4efe6', { roughness: 1 }), g, [0, h * 0.42 + 0.02, -0.1]);
      return { radius: w / 2, surface: h + 0.11, perch: true };
    },

    /* ------------------------------------------------------ care tools */
    brush(g, c) {
      const t = group(g);
      mesh(capsule(0.12, 0.22), mat(c || pal.cream, { roughness: 0.3 }), t, [0, 0.12, 0], [1, 1, 0.55], [0, 0, Math.PI / 2]);
      mesh(capsule(0.05, 0.24), mat(pal.orange), t, [-0.37, 0.13, 0], null, [0, 0, Math.PI / 2]);
      const pins = [];
      for (let i = 0; i < 7; i++) for (let j = -1; j <= 1; j++) pins.push({ pos: [-0.17 + i * 0.057, 0.025, j * 0.037] });
      scatter(t, capsule(0.01, 0.07), mat(pal.apricot), pins);
      return { tool: t, emit: 'steam' };
    },
    gloves(g, c) {
      const base = c || '#4a7fd0';
      const t = group(g);
      const hand = mat(base, { roughness: 0.55 });
      mesh(sphere(0.16, 24), hand, t, [0, 0.1, 0], [1, 0.45, 1.15]);
      [-0.105, -0.036, 0.036, 0.105].forEach((x, i) => mesh(capsule(0.032, i === 1 || i === 2 ? 0.17 : 0.13), hand, t, [x, 0.1, 0.22], null, [Math.PI / 2, 0, 0]));
      mesh(capsule(0.036, 0.1), hand, t, [-0.17, 0.1, 0.04], null, [Math.PI / 2, 0, -0.9]);
      mesh(torus(0.1, 0.035), mat('#1d1d26'), t, [0, 0.1, -0.17], [1.2, 0.6, 1]);
      const pins = [];
      for (let i = 0; i < 44; i++) pins.push({ pos: [rnd(-0.12, 0.12), 0.02, rnd(-0.13, 0.17)] });
      scatter(t, sphere(0.016, 6), mat(light(base, 0.3)), pins);
      return { tool: t, emit: 'fur' };
    },
    vacuum(g) {
      const unit = group(g, [1.4, 0, -0.55]);
      mesh(box(0.62, 0.4, 0.45, 0.17), mat('#eeece8', { roughness: 0.22 }), unit, [0, 0.24, 0]);
      noShadow(mesh(cyl(0.17, 0.17, 0.34, 28, true), glass('#ffb066', 0.4), unit, [-0.22, 0.36, 0], null, [0, 0, Math.PI / 2]));
      mesh(torus(0.15, 0.028, Math.PI), mat('#b9bec7'), unit, [0.08, 0.45, 0]);
      for (let i = 0; i < 3; i++) mesh(capsule(0.025, 0.12), mat(i ? '#c9ced6' : pal.orange), unit, [-0.1 + i * 0.16, 0.06, 0.34], null, [0, 0, Math.PI / 2]);
      const t = group(g);
      mesh(capsule(0.065, 0.28), mat('#f4f2ee', { roughness: 0.2 }), t, [0.12, 0.13, 0], null, [0, 0, Math.PI / 2 - 0.35]);
      mesh(box(0.15, 0.09, 0.2, 0.035), mat('#d7dade'), t, [-0.07, 0.06, 0]);
      mesh(torus(0.072, 0.012), mat('#2e8f86'), t, [0.19, 0.155, 0], null, [0, Math.PI / 2, 0]);
      const hose = rope(g, 0.038, mat('#9aa1ab', { pattern: motif.grid('rgba(0,0,0,.2)', 18), key: 'hose', metalness: 0.4 }), 20);
      const a = V(0, 0, 0);
      const b = V(0, 0, 0);
      return {
        tool: t,
        emit: 'fur',
        buzz: true,
        tick: () => {
          a.set(1.4, 0.35, -0.55);
          t.updateMatrix();
          b.set(0.3, 0.2, 0).applyMatrix4(t.matrix);
          hose(a, b, 0.4);
        },
      };
    },
    trimmer(g, c) {
      const t = group(g);
      mesh(capsule(0.075, 0.26), mat(c || '#d9bd84', { metalness: 0.4, roughness: 0.28 }), t, [0.1, 0.1, 0], [1, 1, 0.75], [0, 0, Math.PI / 2 - 0.12]);
      mesh(box(0.1, 0.07, 0.16, 0.015), mat('#202026'), t, [-0.12, 0.07, 0]);
      scatter(t, box(0.01, 0.05, 0.012, 0.003), metal(), Array.from({ length: 11 }, (_, i) => ({ pos: [-0.16, 0.03, -0.065 + i * 0.013] })));
      paw(mat('#2b2a31'), 0.12, t, [0.12, 0.19, 0]).rotation.x = -Math.PI / 2;
      return { tool: t, emit: 'fur', buzz: true };
    },
    nailClipper(g, c) {
      const base = c || '#4a7fd0';
      const t = group(g);
      const jaws = [-1, 1].map((s) => {
        const j = group(t);
        mesh(torus(0.065, 0.014, Math.PI * 1.1), metal(), j, [0, s * 0.035, 0], [1, 0.8, 1], [0, 0, s > 0 ? Math.PI * 0.45 : Math.PI * 1.45]);
        mesh(capsule(0.032, 0.22), mat(base), j, [0.2, s * 0.055, 0], null, [0, 0, Math.PI / 2 + s * 0.14]);
        return { j, s };
      });
      mesh(sphere(0.025, 10), metal(), t, [0.05, 0, 0]);
      return { tool: t, emit: 'sparkle', tick: (dt, time) => jaws.forEach(({ j, s }) => (j.rotation.z = s * Math.max(0, Math.sin(time * 3)) * 0.12)) };
    },
    nailGrinder(g, c) {
      const t = group(g);
      mesh(capsule(0.065, 0.32), mat(c || '#f4f2ee', { roughness: 0.2 }), t, [0.28, 0, 0], null, [0, 0, Math.PI / 2]);
      const head = group(t, [0.03, 0, 0]);
      mesh(cyl(0.045, 0.045, 0.07), mat('#8b8f98', { roughness: 0.9 }), head, null, null, [0, 0, Math.PI / 2]);
      mesh(box(0.072, 0.095, 0.014, 0.004), mat('#5d616b'), head);
      mesh(torus(0.068, 0.01), metal(), t, [0.12, 0, 0], null, [0, Math.PI / 2, 0]);
      paw(mat(pal.orange), 0.1, t, [0.28, 0, 0.07]);
      return { tool: t, emit: 'sparkle', buzz: true, tick: (dt) => (head.rotation.x += dt * 28) };
    },
    balm(g) {
      const tin = group(g, [0.5, 0, 0.3]);
      mesh(cyl(0.2, 0.2, 0.11), mat('#7fcabf', { roughness: 0.3, metalness: 0.2 }), tin, [0, 0.06, 0]);
      mesh(cyl(0.175, 0.175, 0.02), mat('#fbf6e8', { roughness: 0.3 }), tin, [0, 0.12, 0]);
      mesh(cyl(0.205, 0.205, 0.035), metal(), tin, [0.34, 0.12, -0.12], null, [0.9, 0, -0.35]);
      paw(mat(pal.cream), 0.2, tin, [0, 0.06, 0.205]);
      const t = group(g);
      mesh(sphere(0.055, 16), mat('#fbf6e8', { roughness: 0.2 }), t, null, [1.2, 0.7, 1]);
      return { tool: t, emit: 'sparkle' };
    },
    toothbrush(g, c) {
      const base = c || '#b79ae0';
      const t = group(g);
      mesh(capsule(0.05, 0.18), mat(base, { roughness: 0.3 }), t, [0.14, 0, 0], null, [0, 0, Math.PI / 2]);
      mesh(sphere(0.058, 16), mat(light(base, 0.25)), t, [0, 0, 0], [1.35, 0.85, 1]);
      scatter(t, capsule(0.007, 0.025), mat(light(base, 0.45)), Array.from({ length: 22 }, () => ({ pos: [rnd(-0.07, 0.02), -0.058, rnd(-0.04, 0.04)] })));
      return { tool: t, emit: 'bubble' };
    },
    dropper(g) {
      const bottle = group(g, [0.75, 0, 0.1]);
      mesh(lathe([[0, 0], [0.15, 0], [0.17, 0.03], [0.17, 0.34], [0.12, 0.42], [0.07, 0.44], [0.07, 0.49], [0, 0.49]]), mat('#8a4a1e', { roughness: 0.12, metalness: 0.15 }), bottle);
      mesh(cyl(0.176, 0.176, 0.2, 32, true), mat('#3f6f55'), bottle, [0, 0.19, 0]);
      paw(mat(pal.cream), 0.2, bottle, [0, 0.2, 0.18]);
      mesh(cyl(0.085, 0.085, 0.08), mat('#17171c'), bottle, [0, 0.52, 0]);
      const t = group(g);
      noShadow(mesh(capsule(0.022, 0.22), glass('#ffd9a0', 0.55), t, [0, 0.17, 0]));
      mesh(sphere(0.05, 14), mat('#17171c'), t, [0, 0.35, 0], [1, 1.2, 1]);
      mesh(cone(0.02, 0.07, 10), glass('#ffd9a0', 0.6), t, [0, 0.0, 0], null, [Math.PI, 0, 0]);
      return { tool: t, emit: 'drop' };
    },
    towel(g, c) {
      const base = c || '#5fb7d4';
      const stack = group(g, [0.95, 0, -0.2]);
      [base, light(base, 0.45), pal.orange].forEach((col, i) => mesh(box(0.55, 0.11, 0.4, 0.05), mat(col, { roughness: 1 }), stack, [0, 0.065 + i * 0.12, 0], null, [0, i * 0.12, 0]));
      return { wear: 'towel' };
    },
    bathStation(g, c) {
      const base = c || '#5fb7d4';
      const h = 0.34;
      mesh(box(1.7, 0.07, 1.05, 0.03), mat(base, { pattern: motif.grid(deep(base, 0.3), 32), key: 'sling', repeat: [3, 2] }), g, [0, h, 0]);
      for (const z of [-0.54, 0.54]) {
        mesh(capsule(0.035, 1.68), metal(), g, [0, h, z], null, [0, 0, Math.PI / 2]);
        for (const x of [-0.65, 0.65]) mesh(capsule(0.028, h * 1.15), metal(), g, [x, h / 2, z], null, [0, 0, (x > 0 ? 1 : -1) * 0.35]);
      }
      const tub = group(g, [1.25, 0, 0.1]);
      mesh(lathe([[0, 0], [0.16, 0], [0.18, 0.05], [0.17, 0.36], [0.07, 0.42], [0.07, 0.5], [0, 0.5]]), mat(pal.orange, { roughness: 0.3 }), tub);
      return { surface: h + 0.035, radius: 0.9, emit: 'bubble' };
    },
    spray(g) {
      const t = group(g);
      mesh(lathe([[0, 0], [0.12, 0], [0.14, 0.03], [0.14, 0.3], [0.06, 0.38], [0.055, 0.44], [0, 0.44]]), mat('#eef6fb', { roughness: 0.2 }), t, [0, -0.25, 0]);
      mesh(cyl(0.144, 0.144, 0.17, 32, true), mat('#4a9fd8'), t, [0, -0.1, 0]);
      mesh(box(0.2, 0.09, 0.08, 0.03), mat('#ffffff'), t, [-0.04, 0.23, 0]);
      mesh(box(0.035, 0.13, 0.05, 0.015), mat(pal.orange), t, [-0.07, 0.15, 0]);
      return { tool: t, emit: 'mist' };
    },
    diffuser(g) {
      const unit = group(g, [0.9, 0, -0.1]);
      mesh(box(0.55, 0.45, 0.4, 0.06), mat('#c99a62'), unit, [0, 0.23, 0]);
      mesh(sphere(0.18, 28), mat('#f6f4ef', { roughness: 0.25 }), unit, [0, 0.66, 0], [1, 1.1, 0.9]);
      mesh(cyl(0.12, 0.13, 0.2), mat('#5a4a9a', { roughness: 0.2 }), unit, [0, 0.52, 0.02]);
      const led = lamp('#ffd27a', 1);
      noShadow(mesh(sphere(0.035, 12), led, unit, [0, 0.69, 0.17]));
      const halo = sprite(glow(), '#cdb9ff', 1.1, unit, [0, 0.82, 0.1], 0.35, true);
      return {
        radius: 0.35,
        mist: V(0.9, 0.87, -0.1),
        tick: (dt, t) => {
          led.emissiveIntensity = 0.8 + Math.sin(t * 2) * 0.4;
          halo.scale.setScalar(1 + Math.sin(t * 1.4) * 0.2);
        },
      };
    },

    /* ----------------------------------------------- walking and carrying */
    leash(g, c) {
      const base = c || '#2d2c33';
      const handle = group(g);
      mesh(torus(0.11, 0.032), mat(base, { roughness: 0.9 }), handle);
      mesh(torus(0.045, 0.014), metal(), handle, [0, -0.14, 0]);
      const line = rope(g, 0.017, mat(base, { pattern: motif.dots('#e9e9f0'), key: 'reflect', repeat: [1, 4] }), 20);
      return { handle, line };
    },
    umbrellaLeash(g) {
      const handle = group(g);
      mesh(torus(0.07, 0.024, Math.PI * 1.3), mat(pal.orange), handle);
      const line = rope(g, 0.012, metal(), 16);
      const brolly = group(g);
      brolly.scale.setScalar(0.76);
      noShadow(mesh(new THREE.SphereGeometry(0.95, 32, 14, 0, TAU, 0, Math.PI * 0.36), glass('#dff3ff', 0.22), brolly, [0, -0.78, 0]));
      for (let i = 0; i < 8; i++) {
        const rib = group(brolly, [0, -0.78, 0]);
        rib.rotation.y = (i / 8) * TAU;
        mesh(torus(0.95, 0.007, Math.PI * 0.36, 24), metal(), rib, null, null, [0, 0, Math.PI / 2 - Math.PI * 0.36]).rotation.set(0, 0, Math.PI / 2 - Math.PI * 0.36);
      }
      mesh(torus(0.95 * Math.sin(Math.PI * 0.36), 0.012), mat(pal.orange), brolly, [0, -0.78 + 0.95 * Math.cos(Math.PI * 0.36), 0], null, [Math.PI / 2, 0, 0]);
      mesh(sphere(0.035, 10), mat(pal.orange), brolly, [0, 0.19, 0]);
      mesh(cyl(0.012, 0.012, 0.72, 8), metal(), brolly, [0, -0.18, 0]);
      return { handle, line, brolly };
    },
    carrier(g, c, v, pet) {
      const base = c || '#b5773f';
      const R = pet.reach * 0.74;
      const h = pet.height * 0.46;
      const canvasMat = mat(base, { pattern: motif.grid('rgba(0,0,0,.12)', 18), key: 'canvas', repeat: [4, 2], side: THREE.DoubleSide, roughness: 0.95 });
      mesh(lathe([[0, 0.03], [R * 0.86, 0.03], [R, 0.12], [R * 1.04, h * 0.65], [R * 0.9, h]]), canvasMat, g);
      mesh(torus(R * 0.9, 0.042), mat(pal.cream), g, [0, h, 0], null, [Math.PI / 2, 0, 0]);
      mesh(box(R * 0.95, h * 0.55, 0.06, 0.025), mat(pal.cream, { roughness: 0.95 }), g, [0, h * 0.4, R * 1.01]);
      const bear = group(g, [0, h * 0.42, R * 1.07]);
      mesh(sphere(0.12, 20), mat('#a96a36'), bear, null, [1, 0.9, 0.35]);
      for (const s of [-1, 1]) {
        mesh(sphere(0.045, 12), mat('#a96a36'), bear, [s * 0.09, 0.09, 0], [1, 1, 0.4]);
        mesh(sphere(0.013, 8), mat('#17141a'), bear, [s * 0.04, 0.015, 0.045]);
        const strap = mesh(torus(R * 0.62, 0.032, Math.PI, 32), mat(deep(base, 0.2)), g, [s * R * 0.55, h, -R * 0.35], [1, 0.9, 1], [0, Math.PI / 2, 0]);
        strap.castShadow = true;
      }
      mesh(sphere(0.045, 12), mat(pal.cream), bear, [0, -0.025, 0.035], [1.2, 0.85, 0.5]);
      return { radius: R * 1.1, surface: 0.07 };
    },
    display(g) {
      mesh(box(0.55, 0.45, 0.45, 0.04), mat(pal.navy), g, [0, 0.24, 0]);
      mesh(box(0.57, 0.47, 0.1, 0.02), mat(pal.orange), g, [0, 0.24, 0]);
      for (const s of [-1, 1]) mesh(torus(0.11, 0.03), mat(pal.orange), g, [s * 0.11, 0.52, 0], [1.2, 0.7, 1], [0, 0, s * 0.45]);
      return { radius: 0.4 };
    },
  };

  /* stand-alone versions of wearables, used on the display stand */
  const FOLDED = {
    tee(g, c, v) { garment(g, c || '#fbe9ec', motif.strawberry, 'tee'); },
    fleece(g, c) { garment(g, c || '#6f9a52', motif.speckle(light(c || '#6f9a52', 0.3)), 'fleece'); },
    cloak(g) {
      const fur = mat('#a8774d', { pattern: motif.dots('#f3e2c8'), key: 'elk', repeat: [3, 2], side: THREE.DoubleSide });
      mesh(cyl(0.14, 0.45, 0.55, 32, true), fur, g, [0, 0.3, 0]);
      mesh(torus(0.15, 0.05), mat(pal.cream), g, [0, 0.58, 0], null, [Math.PI / 2, 0, 0]);
      mesh(new THREE.SphereGeometry(0.2, 24, 14, 0, TAU, 0, Math.PI / 2), fur, g, [0, 0.62, 0]);
      for (const s of [-1, 1]) {
        mesh(capsule(0.025, 0.24), mat('#6b3f22'), g, [s * 0.14, 0.9, 0], null, [0, 0, -s * 0.5]);
        mesh(capsule(0.018, 0.1), mat('#6b3f22'), g, [s * 0.24, 0.92, 0], null, [0, 0, -s * 1.3]);
      }
    },
    glowVest(g, c) {
      const base = c || '#8fe03a';
      mesh(cyl(0.34, 0.34, 0.34, 36, true), mat(base, { side: THREE.DoubleSide }), g, [0, 0.35, 0]);
      for (const y of [0.19, 0.51]) noShadow(mesh(torus(0.345, 0.02), lamp(light(base, 0.3), 0.9), g, [0, y, 0], null, [Math.PI / 2, 0, 0]));
      mesh(torus(0.05, 0.012), metal(), g, [0, 0.4, 0.36]);
    },
    socks(g, c) {
      const base = c || '#2d2c33';
      for (let i = 0; i < 4; i++) {
        const x = -0.36 + i * 0.24;
        mesh(capsule(0.07, 0.24), mat(base), g, [x, 0.29, 0]);
        mesh(capsule(0.072, 0.1), mat(base), g, [x, 0.12, 0.06], null, [Math.PI / 2, 0, 0]);
        mesh(torus(0.072, 0.016), mat(pal.orange), g, [x, 0.45, 0], null, [Math.PI / 2, 0, 0]);
      }
    },
    diaper(g) {
      for (let i = 0; i < 4; i++) mesh(box(0.55, 0.1, 0.38, 0.05), mat('#f6f4ef', { pattern: motif.dots('#bfe0f2'), key: 'diaper' }), g, [0, 0.06 + i * 0.11, 0], null, [0, i * 0.1, 0]);
    },
    cone(g) {
      noShadow(mesh(cyl(0.45, 0.2, 0.42, 40, true), glass('#ffffff', 0.4), g, [0, 0.24, 0]));
      mesh(torus(0.45, 0.025), mat('#232329'), g, [0, 0.45, 0], null, [Math.PI / 2, 0, 0]);
      mesh(torus(0.2, 0.03), mat('#232329'), g, [0, 0.04, 0], null, [Math.PI / 2, 0, 0]);
    },
    tracker(g) {
      mesh(torus(0.28, 0.035), mat('#232329'), g, [0, 0.34, 0]);
      mesh(cyl(0.14, 0.14, 0.06), metal(), g, [0, 0.1, 0.04], null, [Math.PI / 2, 0, 0]);
      paw(mat(pal.orange), 0.22, g, [0, 0.1, 0.09]);
    },
    supportHarness(g) {
      mesh(cyl(0.34, 0.34, 0.38, 36, true), mat('#34415c', { side: THREE.DoubleSide }), g, [0, 0.22, 0]);
      for (const s of [-1, 1]) mesh(capsule(0.018, 0.52), mat('#1d2333'), g, [s * 0.18, 0.62, 0], null, [0, 0, s * 0.4]);
      mesh(torus(0.11, 0.028), mat(pal.orange), g, [0, 0.9, 0]);
    },
    leash(g, c) {
      for (let i = 0; i < 4; i++) mesh(torus(0.34 - i * 0.018, 0.022), mat(c || '#2d2c33', { pattern: motif.dots('#e9e9f0'), key: 'reflect', repeat: [1, 4] }), g, [0, 0.03 + i * 0.035, 0], null, [Math.PI / 2, 0, 0]);
      mesh(torus(0.07, 0.02), metal(), g, [0.38, 0.06, 0.1]);
    },
    umbrellaLeash(g) {
      const p = BUILD.umbrellaLeash(g);
      p.brolly.position.set(0, 0.95, 0);
      p.handle.position.set(0, 0.2, 0);
    },
    carrier(g, c, v) {
      const inner = group(g);
      BUILD.carrier(inner, c, v, { reach: 0.7, height: 1.1 });
    },
  };
  function garment(g, color, pattern, key) {
    const s = new THREE.Shape();
    [[-0.22, 0.42], [-0.08, 0.36], [0.08, 0.36], [0.22, 0.42], [0.5, 0.24], [0.38, 0.06], [0.26, 0.14], [0.28, -0.36], [-0.28, -0.36], [-0.26, 0.14], [-0.38, 0.06], [-0.5, 0.24]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const m = mat(color, { pattern, key: `${key}flat`, repeat: [2, 2] });
    mesh(extrude(s, 0.07, 0.025), m, g, [0, 0.46, 0]);
  }

  function product(kind, color, variant, petInfo) {
    const g = new THREE.Group();
    const api = (BUILD[kind] || BUILD.display)(g, color, variant, petInfo) || {};
    return { ...api, group: g, kind };
  }

  /* the product on a plinth, for items this pet cannot use */
  function showcase(kind, color, variant, petInfo) {
    const g = new THREE.Group();
    mesh(lathe([[0, 0], [0.74, 0], [0.76, 0.04], [0.7, 0.1], [0.62, 0.12], [0.62, 0.32], [0.68, 0.34], [0.68, 0.39], [0, 0.4]], 56), mat(pal.cream), g);
    mesh(torus(0.64, 0.02), mat(pal.orange), g, [0, 0.22, 0], null, [Math.PI / 2, 0, 0]);
    const turn = group(g, [0, 0.4, 0]);
    const inner = group(turn);
    let tick = null;
    if (FOLDED[kind]) FOLDED[kind](inner, color, variant);
    else {
      const p = product(kind, color, variant, petInfo);
      inner.add(p.group);
      if (p.tool) p.tool.position.set(0, 0.3, 0);
      tick = p.tick;
    }
    /* fit whatever was built onto the plinth */
    const bounds = new THREE.Box3().setFromObject(inner);
    const size = bounds.getSize(new THREE.Vector3());
    const fit = Math.min(1, 1.15 / Math.max(size.x, size.z, 0.01), 1.1 / Math.max(size.y, 0.01));
    inner.scale.setScalar(fit);
    inner.position.set((-(bounds.min.x + bounds.max.x) / 2) * fit, -bounds.min.y * fit, (-(bounds.min.z + bounds.max.z) / 2) * fit);
    sprite(glow(), pal.gold, 2.4, g, [0, 0.9, -0.6], 0.3, true);
    const glints = [[-0.6, 1.2], [0.65, 0.85], [0.35, 1.5]].map(([x, y]) => sprite(spark(), '#ffffff', 0.2, g, [x, y, 0.2], 0.9, true));
    return {
      group: g,
      kind: 'showcase',
      radius: 0.8,
      tick: (dt, t) => {
        turn.rotation.y = Math.sin(t * 0.5) * 0.7;
        glints.forEach((s, i) => s.scale.setScalar(0.22 * Math.max(0, Math.sin(t * 1.8 + i * 2))));
        tick?.(dt, t, 0);
      },
    };
  }

  return { product, showcase, wear, accessory, bowl };
}
