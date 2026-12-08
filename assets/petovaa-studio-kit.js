/*
 * My Virtual Pet Studio — shared 3D toolkit: painted textures, materials and
 * smooth "lofted" shapes used by the pet, the room and the products.
 */
export function createKit(THREE, colors = {}) {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));

  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return (a = 0, b = 1) => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
    };
  }
  const rnd = seeded(1234);

  const hexRgb = (hex) => {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const mix = (a, b, t) => {
    const x = hexRgb(a);
    const y = hexRgb(b);
    return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('');
  };
  const rgba = (hex, a) => `rgba(${hexRgb(hex).join(',')},${a})`;

  const navy = colors.primary || '#03265c';
  const orange = colors.secondary || '#fb7f20';
  const pal = {
    navy,
    orange,
    navyDeep: mix(navy, '#000000', 0.45),
    navySoft: mix(navy, '#4f86d9', 0.38),
    orangeDeep: mix(orange, '#7a2800', 0.35),
    apricot: mix(orange, '#ffffff', 0.35),
    peach: mix(orange, '#ffffff', 0.65),
    cream: '#fff4e6',
    sand: '#ecd2ad',
    wood: '#c08a55',
    gold: mix(orange, '#ffd84d', 0.6),
    sky: mix(navy, '#a9dcff', 0.78),
    leaf: '#4f8a5b',
    white: '#ffffff',
    ink: '#14121a',
    kibble: mix(orange, '#4a2008', 0.58),
  };

  /* ------------------------------------------------------------ painting */
  function canvas(w, h) {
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
    ctx.lineWidth = Math.max(wid / 4, 0.8);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-len / 2 + Math.abs(i) * 2, (i * wid) / 5);
      ctx.quadraticCurveTo(0, (i * wid) / 5 - wid * 0.35, len / 2 - Math.abs(i) * 3, (i * wid) / 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* strokes repeated across edges so textures tile */
  function strokes(ctx, size, count, make) {
    for (let i = 0; i < count; i++) {
      const s = make(i);
      const xs = [0, s.x < s.len ? size : null, s.x > size - s.len ? -size : null];
      const ys = [0, s.y < s.len ? size : null, s.y > size - s.len ? -size : null];
      for (const ox of xs) for (const oy of ys) if (ox !== null && oy !== null) brush(ctx, s.x + ox, s.y + oy, s.len, s.wid, s.ang, s.color, s.alpha);
    }
  }

  const glazes = {};
  function glaze(type) {
    if (glazes[type]) return glazes[type];
    const [c, ctx] = canvas(256, 256);
    const r = seeded(type === 'fur' ? 11 : 7);
    if (type === 'fur') {
      /* short hairs flowing in one direction, on white so colour stays true */
      ctx.fillStyle = '#f4f2ef';
      ctx.fillRect(0, 0, 256, 256);
      ctx.lineCap = 'round';
      for (let i = 0; i < 2600; i++) {
        const x = r(0, 256);
        const y = r(0, 256);
        const len = r(5, 15);
        const light = r() > 0.5;
        ctx.strokeStyle = light ? `rgba(255,255,255,${r(0.4, 0.9)})` : `rgba(70,50,40,${r(0.08, 0.24)})`;
        ctx.lineWidth = r(0.8, 1.8);
        for (const ox of [0, x > 240 ? -256 : x < 16 ? 256 : null]) {
          if (ox === null) continue;
          for (const oy of [0, y > 240 ? -256 : y < 16 ? 256 : null]) {
            if (oy === null) continue;
            ctx.beginPath();
            ctx.moveTo(x + ox, y + oy);
            ctx.quadraticCurveTo(x + ox + len * 0.5, y + oy + r(-2, 2), x + ox + len, y + oy + r(-3, 3));
            ctx.stroke();
          }
        }
      }
    } else {
      strokes(ctx, 256, 190, () => ({ x: r(0, 256), y: r(0, 256), len: r(18, 60), wid: r(6, 16), ang: r(-0.5, 0.5), color: r() > 0.5 ? '#fff2dc' : '#02102b', alpha: r(0.03, 0.085) }));
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.09)';
        ctx.fillRect(r(0, 255), r(0, 255), 1.5, 1.5);
      }
    }
    glazes[type] = c;
    return c;
  }

  function texture(c, repeat) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat !== false) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (Array.isArray(repeat)) t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
  }

  /* shared textures and materials survive product changes (see `dispose`) */
  const cache = new Map();
  const shared = (key, build) => {
    if (!cache.has(key)) {
      const v = build();
      v.userData.shared = true;
      cache.set(key, v);
    }
    return cache.get(key);
  };

  /* painted material in any colour; `pattern(ctx, w, h)` draws motifs on it */
  function mat(color, opts = {}) {
    const { pattern, key, repeat, ...rest } = opts;
    const build = () => {
      const [c, ctx] = canvas(256, 256);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(glaze('paint'), 0, 0);
      if (pattern) {
        pattern(ctx, 256, 256);
        ctx.globalAlpha = 0.5;
        ctx.drawImage(glaze('paint'), 0, 0);
      }
      return new THREE.MeshStandardMaterial({
        map: texture(c, repeat || true),
        roughness: 0.62,
        metalness: 0.02,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.05,
        ...rest,
      });
    };
    if (pattern && !key) return build();
    return shared(`m|${color}|${key || ''}|${repeat || ''}|${JSON.stringify(rest)}`, build);
  }

  const plain = (color, opts = {}) =>
    shared(`p|${color}|${JSON.stringify(opts)}`, () => new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.5, ...opts }));

  const furTexture = () => shared('fur', () => texture(glaze('fur'), [3, 2]));
  /* vertex colours carry the coat pattern, the texture carries the hairs */
  const furMat = () =>
    shared('furmat', () => new THREE.MeshPhysicalMaterial({ vertexColors: true, map: furTexture(), roughness: 0.88, sheen: 0.55, sheenRoughness: 0.65, sheenColor: new THREE.Color('#fff0dd') }));
  const furSolid = (color) =>
    shared(`fs|${color}`, () => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), map: furTexture(), roughness: 0.88, sheen: 0.5, sheenRoughness: 0.65, sheenColor: new THREE.Color('#fff0dd') }));

  /* ------------------------------------------------------------ shapes */
  function mesh(geo, material, parent, pos, scale, rot) {
    const m = new THREE.Mesh(geo, material);
    if (pos) m.position.set(...pos);
    if (scale !== undefined && scale !== null) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
    if (rot) m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }
  const group = (parent, pos) => {
    const g = new THREE.Group();
    if (pos) g.position.set(...pos);
    if (parent) parent.add(g);
    return g;
  };
  const sphere = (r, d = 24) => new THREE.SphereGeometry(r, d, Math.max(6, Math.round(d * 0.75)));
  const cyl = (rt, rb, h, s = 28, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
  const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 5, 14);
  const torus = (R, r, arc = TAU, seg = 48) => new THREE.TorusGeometry(R, r, 12, seg, arc);
  const cone = (r, h, s = 16) => new THREE.ConeGeometry(r, h, s);
  const lathe = (pts, s = 40) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), s);

  function extrude(shape, depth, bevel) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 });
    g.center();
    return g;
  }
  function box(w, h, d, r = 0.05) {
    const b = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
    const x = w / 2 - b;
    const y = h / 2 - b;
    const s = new THREE.Shape();
    s.moveTo(-x, -y);
    s.lineTo(x, -y);
    s.lineTo(x, y);
    s.lineTo(-x, y);
    s.closePath();
    return extrude(s, Math.max(d - b * 2, 0.001), b);
  }

  /*
   * A smooth organic tube through `points` with an elliptical cross-section
   * [rx, ry] at each point. Ends are rounded unless `caps` is false.
   * `color(u, theta, position)` paints vertices. theta = PI/2 is "up" on a
   * horizontal shape and "front" (+z) on a vertical one.
   */
  function loft(points, radii, opts = {}) {
    const { seg = 22, around = 22, caps = true, color, theta = [0, TAU], scale = 1 } = opts;
    const pts = points.map((p) => new THREE.Vector3(...p));
    const curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(pts[0], pts[1]);
    const radiusAt = (u) => {
      const f = u * (radii.length - 1);
      const i = Math.min(Math.floor(f), radii.length - 2);
      const t = f - i;
      const s = t * t * (3 - 2 * t);
      const blend = lerp(t, s, 0.5);
      return [lerp(radii[i][0], radii[i + 1][0], blend) * scale, lerp(radii[i][1], radii[i + 1][1], blend) * scale];
    };
    const rings = [];
    const capSteps = caps ? 6 : 0;
    const t0 = curve.getTangent(0);
    const t1 = curve.getTangent(1);
    for (let k = 0; k < capSteps; k++) {
      const a = (1 - k / capSteps) * (Math.PI / 2);
      const [rx, ry] = radiusAt(0);
      rings.push({ p: curve.getPoint(0).addScaledVector(t0, -Math.sin(a) * Math.min(rx, ry) * 0.85), t: t0, rx: rx * Math.max(Math.cos(a), 0.02), ry: ry * Math.max(Math.cos(a), 0.02), u: 0 });
    }
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      const [rx, ry] = radiusAt(u);
      rings.push({ p: curve.getPoint(u), t: curve.getTangent(u), rx, ry, u });
    }
    for (let k = 1; k <= capSteps; k++) {
      const a = (k / capSteps) * (Math.PI / 2);
      const [rx, ry] = radiusAt(1);
      rings.push({ p: curve.getPoint(1).addScaledVector(t1, Math.sin(a) * Math.min(rx, ry) * 0.85), t: t1, rx: rx * Math.max(Math.cos(a), 0.02), ry: ry * Math.max(Math.cos(a), 0.02), u: 1 });
    }

    const pos = [];
    const uv = [];
    const col = [];
    const idx = [];
    const ref = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const v = new THREE.Vector3();
    const c = new THREE.Color();
    const vertical = Math.abs(curve.getPoint(1).sub(curve.getPoint(0)).normalize().y) > 0.95;
    rings.forEach((ring, i) => {
      ref.set(0, vertical ? 0 : 1, vertical ? 1 : 0);
      right.crossVectors(ref, ring.t).normalize();
      up.crossVectors(ring.t, right).normalize();
      for (let j = 0; j <= around; j++) {
        const a = theta[0] + (j / around) * theta[1];
        v.copy(ring.p).addScaledVector(right, Math.cos(a) * ring.rx).addScaledVector(up, Math.sin(a) * ring.ry);
        pos.push(v.x, v.y, v.z);
        uv.push(i / (rings.length - 1), j / around);
        if (color) {
          c.set(color(ring.u, a, v));
          col.push(c.r, c.g, c.b);
        }
      }
    });
    const row = around + 1;
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < around; j++) {
        const a = i * row + j;
        const b = a + row;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setIndex(idx);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (color) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    /* weld the normals along the seam */
    if (Math.abs(theta[1] - TAU) < 0.001) {
      const n = g.getAttribute('normal');
      for (let i = 0; i < rings.length; i++) {
        const a = i * row;
        const b = a + around;
        v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
        n.setXYZ(a, v.x, v.y, v.z);
        n.setXYZ(b, v.x, v.y, v.z);
      }
    }
    return g;
  }

  /* sphere with painted vertex colours: color(direction) */
  function paintedSphere(rx, ry, rz, color, detail = 32) {
    const g = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.75));
    const p = g.getAttribute('position');
    const col = [];
    const v = new THREE.Vector3();
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(color(v));
      col.push(c.r, c.g, c.b);
      p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

  /* many copies of one shape in a single draw call */
  function scatter(parent, geo, material, items) {
    const inst = new THREE.InstancedMesh(geo, material, items.length);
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

  /* ------------------------------------------------------------ sprites */
  function glyph(name, draw) {
    return shared(`g|${name}`, () => {
      const [c, ctx] = canvas(128, 128);
      draw(ctx);
      return texture(c, false);
    });
  }
  const glow = () =>
    glyph('glow', (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    });
  const spark = () =>
    glyph('spark', (ctx) => {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(64, 4);
      ctx.quadraticCurveTo(70, 58, 124, 64);
      ctx.quadraticCurveTo(70, 70, 64, 124);
      ctx.quadraticCurveTo(58, 70, 4, 64);
      ctx.quadraticCurveTo(58, 58, 64, 4);
      ctx.fill();
    });
  const heart = () =>
    glyph('heart', (ctx) => {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(64, 108);
      ctx.bezierCurveTo(4, 66, 16, 18, 46, 22);
      ctx.bezierCurveTo(56, 24, 62, 32, 64, 40);
      ctx.bezierCurveTo(66, 32, 72, 24, 82, 22);
      ctx.bezierCurveTo(112, 18, 124, 66, 64, 108);
      ctx.fill();
    });
  const letter = (ch) =>
    glyph(`l${ch}`, (ctx) => {
      ctx.fillStyle = '#fff';
      ctx.font = '700 100px Poppins, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 64, 60);
    });

  function sprite(map, color, size, parent, pos, opacity = 1, additive = false) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, color: new THREE.Color(color), opacity, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })
    );
    s.scale.setScalar(size);
    if (pos) s.position.set(...pos);
    if (parent) parent.add(s);
    return s;
  }

  /* free everything under an object, keeping shared textures and materials */
  function dispose(root) {
    root.traverse((o) => {
      if (o.geometry && !o.isSprite && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.isSkinnedMesh) o.skeleton.dispose();
      const list = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      list.forEach((m) => {
        if (m.userData.shared) return;
        if (m.map && !m.map.userData.shared) m.map.dispose();
        m.dispose();
      });
    });
    root.parent?.remove(root);
  }

  function disposeShared() {
    cache.forEach((v) => {
      v.map?.dispose();
      v.dispose();
    });
    cache.clear();
  }

  return {
    THREE, TAU, clamp, lerp, damp, seeded, rnd, mix, rgba, pal,
    canvas, brush, strokes, glaze, texture, mat, plain, furMat, furSolid, shared,
    mesh, group, sphere, cyl, capsule, torus, cone, lathe, extrude, box, loft, paintedSphere, scatter,
    glow, spark, heart, letter, glyph, sprite, dispose, disposeShared,
  };
}
