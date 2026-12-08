/*
 * Petovaa — interactive 3D pet hero
 * A painted studio stage with a procedurally built corgi pup that chases
 * the visitor's cursor, which becomes a squeaky toy ball inside the scene.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/* ---------------------------------------------------------------- helpers */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
const rand = (a, b) => a + Math.random() * (b - a);
const angleDiff = (a, b) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};

function canvasTexture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  paint(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function grain(ctx, w, h, amount) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

function roundedCylinder(radius, height, bevel, segments = 64) {
  const pts = [];
  pts.push(new THREE.Vector2(0, 0));
  pts.push(new THREE.Vector2(radius - bevel, 0));
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, bevel + Math.sin(a) * bevel));
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, height - bevel + Math.sin(a) * bevel));
  }
  pts.push(new THREE.Vector2(0, height));
  return new THREE.LatheGeometry(pts, segments);
}

/* ------------------------------------------------------- painted textures */
function paintWall(colors) {
  return canvasTexture(2048, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#011536');
    g.addColorStop(0.45, colors.navy);
    g.addColorStop(0.86, colors.horizon);
    g.addColorStop(1, colors.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Large sweeping arcs, echoing the brand banner's layered curves
    const arcs = [
      [0.18, -0.15, 0.62, 'rgba(18,58,130,0.55)'],
      [0.05, 0.1, 0.42, 'rgba(10,44,104,0.6)'],
      [0.86, -0.25, 0.7, 'rgba(16,52,120,0.5)'],
      [1.02, 0.25, 0.4, 'rgba(8,38,92,0.55)'],
      [0.5, 1.25, 0.75, 'rgba(14,50,112,0.35)'],
    ];
    for (const [x, y, r, c] of arcs) {
      const rg = ctx.createRadialGradient(x * w, y * h, r * h * 0.2, x * w, y * h, r * h * 1.6);
      rg.addColorStop(0, c);
      rg.addColorStop(0.75, c);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x * w, y * h, r * h * 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,160,230,0.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x * w, y * h, r * h * 1.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Faint starry speckle
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h * 0.7;
      const r = Math.random() * 1.6 + 0.3;
      ctx.fillStyle = `rgba(255,${200 + Math.random() * 55},${170 + Math.random() * 80},${Math.random() * 0.5 + 0.1})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Horizon haze
    const hz = ctx.createLinearGradient(0, h * 0.7, 0, h);
    hz.addColorStop(0, 'rgba(255,150,80,0)');
    hz.addColorStop(0.85, 'rgba(255,150,80,0.10)');
    hz.addColorStop(1, 'rgba(13,51,115,1)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    grain(ctx, w, h, 10);
  });
}

function paintSun(accent) {
  return canvasTexture(1024, 1024, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const glow = ctx.createRadialGradient(cx, cy, w * 0.2, cx, cy, w * 0.5);
    glow.addColorStop(0, 'rgba(255,140,60,0.55)');
    glow.addColorStop(0.5, 'rgba(255,120,40,0.16)');
    glow.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const disc = ctx.createRadialGradient(cx - w * 0.1, cy - h * 0.12, w * 0.02, cx, cy, w * 0.3);
    disc.addColorStop(0, '#ffc07a');
    disc.addColorStop(0.45, '#ff9a42');
    disc.addColorStop(1, accent);
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Subtle painted bands across the disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.3, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(214,84,18,${0.06 + i * 0.025})`;
      ctx.fillRect(0, cy + h * (0.06 + i * 0.05), w, h * (0.012 + i * 0.004));
    }
    ctx.restore();
    grain(ctx, w, h, 8);
  });
}

function paintFloor(colors) {
  return canvasTexture(2048, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#0a2a63';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1.55, 1);
    const R = w * 0.115;
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    pool.addColorStop(0, '#f7e6d0');
    pool.addColorStop(0.3, '#eccfae');
    pool.addColorStop(0.52, '#c98d64');
    pool.addColorStop(0.72, '#5a5279');
    pool.addColorStop(0.88, '#183a78');
    pool.addColorStop(1, colors.horizon);
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    // Stage rings
    for (let i = 1; i <= 4; i++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.11 - i * 0.02})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.024 * i, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    grain(ctx, w, h, 9);
  });
}

function paintSoftDot() {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function paintShadowBlob() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(3,12,30,0.9)');
    g.addColorStop(0.5, 'rgba(3,12,30,0.35)');
    g.addColorStop(1, 'rgba(3,12,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function paintHeart() {
  return canvasTexture(128, 128, (ctx, w) => {
    ctx.translate(w / 2, w / 2 + 6);
    ctx.scale(w / 128, w / 128);
    const path = new Path2D();
    path.moveTo(0, 34);
    path.bezierCurveTo(-60, -4, -42, -58, 0, -26);
    path.bezierCurveTo(42, -58, 60, -4, 0, 34);
    ctx.fillStyle = '#ffffff';
    ctx.fill(path);
    ctx.fillStyle = 'rgba(255,255,255,0.0)';
    const hl = ctx.createRadialGradient(-18, -22, 0, -18, -22, 18);
    hl.addColorStop(0, 'rgba(255,255,255,0.9)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl;
    ctx.fill(path);
  });
}

function paintPaw() {
  return canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(64, 80, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    const toes = [
      [34, 46, 10, 13, -0.3],
      [54, 34, 10, 13, -0.1],
      [74, 34, 10, 13, 0.1],
      [94, 46, 10, 13, 0.3],
    ];
    for (const [x, y, rx, ry, r] of toes) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function paintSparkle() {
  return canvasTexture(128, 128, (ctx, w) => {
    const c = w / 2;
    const g = ctx.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.15, 'rgba(255,240,210,0.8)');
    g.addColorStop(1, 'rgba(255,200,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(c, 0);
    ctx.quadraticCurveTo(c, c, w, c);
    ctx.quadraticCurveTo(c, c, c, w);
    ctx.quadraticCurveTo(c, c, 0, c);
    ctx.quadraticCurveTo(c, c, c, 0);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------- pet */
class Pup {
  constructor(colors) {
    const physical = (color, extra = {}) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.72, envMapIntensity: 0.5, ...extra });
    const fur = physical(colors.fur, { sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ffd2a6') });
    const cream = physical('#fff3e2', { sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') });
    const dark = physical('#17141d', { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
    const pink = physical('#ff8fa0', { roughness: 0.4 });
    const inner = physical('#ffb3a7', { roughness: 0.6 });
    const blush = new THREE.MeshBasicMaterial({ color: '#ff7f8f', transparent: true, opacity: 0.45, depthWrite: false });
    const collar = physical(colors.navy, { roughness: 0.4, clearcoat: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: '#ffc86b', metalness: 1, roughness: 0.22, envMapIntensity: 1.2 });
    const white = new THREE.MeshBasicMaterial({ color: '#ffffff' });

    const sphere = new THREE.SphereGeometry(1, 40, 28);
    const ball = (mat, r, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(sphere, mat);
      m.scale.set(r * sx, r * sy, r * sz);
      m.castShadow = true;
      return m;
    };

    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.body.position.y = 0.55;
    this.root.add(this.body);

    // Torso
    this.torso = ball(fur, 0.42, 0.95, 0.84, 1.36);
    this.body.add(this.torso);
    const belly = ball(cream, 0.36, 0.82, 0.74, 1.12);
    belly.position.set(0, -0.09, 0.14);
    this.body.add(belly);
    const chest = ball(cream, 0.3, 1, 1, 0.9);
    chest.position.set(0, 0.02, 0.4);
    this.body.add(chest);
    const rump = ball(fur, 0.34, 1, 0.95, 0.9);
    rump.position.set(0, 0.04, -0.4);
    this.body.add(rump);

    // Legs
    this.legs = [];
    const legGeo = new THREE.CapsuleGeometry(0.1, 0.18, 6, 16);
    const legDefs = [
      [-0.21, 0.36, true],
      [0.21, 0.36, true],
      [-0.21, -0.38, false],
      [0.21, -0.38, false],
    ];
    for (const [x, z, front] of legDefs) {
      const hip = new THREE.Group();
      hip.position.set(x, -0.12, z);
      const leg = new THREE.Mesh(legGeo, fur);
      leg.position.y = -0.17;
      leg.castShadow = true;
      hip.add(leg);
      const sock = ball(cream, 0.105, 1, 0.9, 1);
      sock.position.y = -0.27;
      hip.add(sock);
      const paw = ball(cream, 0.12, 1, 0.68, 1.22);
      paw.position.set(0, -0.36, 0.03);
      hip.add(paw);
      if (!front) {
        const thigh = ball(fur, 0.17, 0.75, 1, 1);
        thigh.position.set(x > 0 ? 0.03 : -0.03, -0.02, 0);
        hip.add(thigh);
      }
      this.body.add(hip);
      this.legs.push({ hip, paw, front, prev: 0 });
    }

    // Tail
    this.tail = new THREE.Group();
    this.tail.position.set(0, 0.14, -0.62);
    const tailA = ball(fur, 0.15, 0.85, 0.85, 1.5);
    tailA.position.z = -0.16;
    const tailTip = ball(cream, 0.1, 1, 1, 1.2);
    tailTip.position.z = -0.34;
    this.tail.add(tailA, tailTip);
    this.body.add(this.tail);

    // Head
    this.neck = new THREE.Group();
    this.neck.rotation.order = 'YXZ';
    this.neck.position.set(0, 0.28, 0.48);
    this.body.add(this.neck);
    this.head = new THREE.Group();
    this.head.position.set(0, 0.2, 0.12);
    this.neck.add(this.head);

    this.head.add(ball(fur, 0.38, 1.04, 0.92, 0.95));
    const mask = ball(cream, 0.3, 1.05, 0.8, 0.85);
    mask.position.set(0, -0.1, 0.17);
    this.head.add(mask);
    const blaze = ball(cream, 0.12, 0.62, 1.5, 0.6);
    blaze.position.set(0, 0.13, 0.27);
    this.head.add(blaze);
    const muzzle = ball(cream, 0.19, 1.15, 0.8, 0.95);
    muzzle.position.set(0, -0.12, 0.31);
    this.head.add(muzzle);
    const nose = ball(dark, 0.062, 1.35, 0.92, 1);
    nose.position.set(0, -0.06, 0.49);
    this.head.add(nose);

    this.tongue = ball(pink, 0.075, 1, 0.38, 1.3);
    this.tongue.position.set(0, -0.22, 0.4);
    this.tongue.rotation.x = 0.4;
    this.head.add(this.tongue);

    this.eyes = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(s * 0.15, 0.04, 0.31);
      const iris = ball(dark, 0.074, 1, 1.08, 0.75);
      const glint = new THREE.Mesh(sphere, white);
      glint.scale.setScalar(0.022);
      glint.position.set(s * -0.022 + 0.012, 0.032, 0.05);
      const glint2 = new THREE.Mesh(sphere, white);
      glint2.scale.setScalar(0.011);
      glint2.position.set(-0.02 * s, -0.022, 0.052);
      eye.add(iris, glint, glint2);
      this.head.add(eye);
      this.eyes.push(eye);

      const cheek = new THREE.Mesh(sphere, blush);
      cheek.scale.set(0.075, 0.045, 0.03);
      cheek.position.set(s * 0.24, -0.1, 0.28);
      cheek.rotation.y = s * 0.6;
      this.head.add(cheek);

      const brow = ball(cream, 0.035, 1.4, 0.7, 0.6);
      brow.position.set(s * 0.12, 0.15, 0.31);
      this.head.add(brow);
    }

    this.ears = [];
    const earGeo = new THREE.ConeGeometry(0.16, 0.44, 24, 1);
    earGeo.translate(0, 0.22, 0);
    const innerGeo = new THREE.ConeGeometry(0.1, 0.3, 20, 1);
    innerGeo.translate(0, 0.17, 0);
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.2, 0.25, -0.04);
      pivot.rotation.z = -s * 0.38;
      const ear = new THREE.Mesh(earGeo, fur);
      ear.scale.z = 0.48;
      ear.castShadow = true;
      const inn = new THREE.Mesh(innerGeo, inner);
      inn.scale.z = 0.32;
      inn.position.set(0, 0.02, 0.035);
      pivot.add(ear, inn);
      this.head.add(pivot);
      this.ears.push({ pivot, side: s, ang: 0, vel: 0 });
    }

    // Collar + tag
    const collarMesh = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.045, 14, 48), collar);
    collarMesh.rotation.x = Math.PI / 2 + 0.55;
    collarMesh.position.set(0, -0.02, -0.02);
    collarMesh.castShadow = true;
    this.neck.add(collarMesh);
    this.tag = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 32), gold);
    this.tag.rotation.x = Math.PI / 2;
    this.tag.position.set(0, -0.17, 0.2);
    this.neck.add(this.tag);

    // State
    this.pos = new THREE.Vector3();
    this.yaw = 0;
    this.speed = 0;
    this.phase = 0;
    this.bank = 0;
    this.jumpY = 0;
    this.jumpV = 0;
    this.land = 0;
    this.sit = 1;
    this.bow = 0;
    this.excite = 0.4;
    this.perk = 0;
    this.tailPhase = 0;
    this.blinkT = 2;
    this.blink = 0;
    this.lookYaw = 0;
    this.lookPitch = 0;
    this.tilt = 0;
    this.tiltT = 0;
    this.playT = 2;
    this.bowT = 0;
    this.hopT = 0;
    this.idleT = 0;
    this.boost = 0;
    this.pant = 0;
    this.restLook = 0;
  }

  jump(v) {
    if (this.jumpY > 0.001 || this.jumpV > 0) return;
    this.jumpV = v;
  }

  mouthWorld(out) {
    return out.set(this.pos.x + Math.sin(this.yaw) * 0.82, this.jumpY + 0.82, this.pos.z + Math.cos(this.yaw) * 0.82);
  }

  update(dt, t, w) {
    const toy = w.toy;
    const dx = toy.x - this.pos.x;
    const dz = toy.z - this.pos.z;
    const d = Math.hypot(dx, dz);
    const held = w.held;
    const stop = held ? 0.92 : 1.0;
    const toyHigh = toy.y > 1.2;

    // ---------- locomotion
    let wantSpeed = 0;
    let wantYaw = this.yaw;
    if (d > 0.35) wantYaw = Math.atan2(dx, dz);
    if (d > stop) wantSpeed = Math.min(held ? 4.6 + this.boost * 2 : 2.4, (d - stop) * 2.8 + 0.5);
    if (this.sit > 0.5 && wantSpeed > 0 && d < stop + 0.5) wantSpeed = 0; // lazy when sitting & close

    const dy = angleDiff(this.yaw, wantYaw);
    const turnRate = 6.5 + this.speed * 0.6;
    const turn = clamp(dy, -turnRate * dt, turnRate * dt);
    this.yaw += turn;
    wantSpeed *= clamp(1 - Math.abs(dy) / 1.7, 0.12, 1);
    this.speed = damp(this.speed, wantSpeed, wantSpeed > this.speed ? 4.2 : 6.5, dt);
    this.pos.x += Math.sin(this.yaw) * this.speed * dt;
    this.pos.z += Math.cos(this.yaw) * this.speed * dt;
    const lim = w.bounds(this.pos.z);
    this.pos.x = clamp(this.pos.x, -lim, lim);
    this.pos.z = clamp(this.pos.z, w.zMin + 0.2, w.zMax - 0.4);
    this.bank = damp(this.bank, clamp((-turn / Math.max(dt, 1e-4)) * this.speed * 0.025, -0.28, 0.28), 8, dt);
    this.boost = Math.max(0, this.boost - dt);

    // ---------- behaviour
    const near = d < stop + 0.35;
    const still = this.speed < 0.35;
    this.idleT = !held && still && near ? this.idleT + dt : 0;
    let sitT = this.idleT > 0.6 ? 1 : 0;
    if (w.intro) sitT = 1;
    let bowT = 0;

    if (held && near && still) {
      this.playT -= dt;
      if (toyHigh) {
        this.hopT -= dt;
        if (this.hopT <= 0) {
          this.jump(rand(4.6, 6.2));
          this.hopT = rand(0.7, 1.2);
          this.excite = 1;
        }
      } else if (this.playT <= 0) {
        if (Math.random() < 0.55) this.bowT = 1.3;
        else this.jump(rand(3.2, 4.2));
        this.playT = rand(2.2, 4.2);
      }
    }
    if (this.bowT > 0) {
      this.bowT -= dt;
      bowT = 1;
    }
    if (!still) this.bowT = 0;
    this.sit = damp(this.sit, sitT, 5, dt);
    this.bow = damp(this.bow, bowT, 7, dt);

    const exciteBase = held ? 0.55 : 0.25;
    this.excite = damp(this.excite, Math.max(exciteBase, this.speed / 5), 1.2, dt);
    this.perk = damp(this.perk, 0, 2.5, dt);
    this.pant = damp(this.pant, this.excite > 0.5 || this.speed > 2 ? 1 : 0, 2, dt);

    // ---------- jump physics
    if (this.jumpY > 0 || this.jumpV > 0) {
      this.jumpV -= 21 * dt;
      this.jumpY += this.jumpV * dt;
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpV = 0;
        this.land = 1;
        w.onLand && w.onLand();
      }
    }
    this.land = damp(this.land, 0, 9, dt);
    const air = this.jumpY > 0.02 ? 1 : 0;

    // ---------- gait
    const amp = clamp(this.speed / 2.2, 0, 1);
    const gallop = clamp((this.speed - 2.8) / 1.4, 0, 1);
    this.phase += dt * (4 + this.speed * 3.3);
    const trotOff = [0, Math.PI, Math.PI, 0];
    const gallopOff = [0, 0.5, Math.PI, Math.PI + 0.5];

    const bodyPitch =
      this.bow * 0.34 - this.sit * 0.55 + Math.sin(this.phase) * 0.13 * gallop * amp - air * 0.15 * Math.sign(this.jumpV);
    this.body.position.y =
      0.55 +
      Math.abs(Math.sin(this.phase)) * 0.06 * amp * (1 - gallop) +
      (Math.sin(this.phase + 1.2) * 0.5 + 0.5) * 0.08 * gallop * amp -
      this.bow * 0.14 -
      this.sit * 0.1 +
      Math.sin(t * 2.2) * 0.008;
    this.body.rotation.x = bodyPitch;
    this.body.rotation.z = this.bank;
    const sq = this.land * 0.14;
    this.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
    this.torso.scale.y = 0.42 * 0.84 * (1 + Math.sin(t * 2.2) * 0.02 * (1 - amp));

    this.legs.forEach((L, i) => {
      const off = lerp(trotOff[i], gallopOff[i], gallop);
      const s = Math.sin(this.phase + off);
      let a = s * 0.85 * amp;
      if (L.front) a += -this.bow * 1.05 + this.sit * 0.55 - air * 0.7;
      else a += -this.bow * 0.3 - this.sit * 1.35 + air * 0.65;
      L.hip.rotation.x = a;
      L.hip.scale.y = L.front ? 1 + this.sit * 0.28 : 1;
      if (L.prev < 0 && s >= 0 && amp > 0.35 && !air) w.onStep && w.onStep(L.paw, this.speed);
      L.prev = s;
    });

    // ---------- head look
    const hx = toy.x - this.pos.x;
    const hz = toy.z - this.pos.z;
    const hy = toy.y - (this.jumpY + 1.05);
    const cy = Math.cos(-this.yaw);
    const sy = Math.sin(-this.yaw);
    let lx = hx * cy + hz * sy;
    let lz = -hx * sy + hz * cy;
    let ly = hy;
    let tiltTarget = 0;
    if (!held && this.sit > 0.5) {
      // Resting: look at the camera, occasionally glance at the toy
      this.restLook -= dt;
      if (this.restLook < -2.5) this.restLook = rand(1.2, 3.5);
      if (this.restLook < 0) {
        const cx = w.cam.x - this.pos.x;
        const cz = w.cam.z - this.pos.z;
        lx = cx * cy + cz * sy;
        lz = -cx * sy + cz * cy;
        ly = w.cam.y - 1.1;
        tiltTarget = Math.sin(t * 0.7) > 0.6 ? 0.32 : 0;
      }
    }
    if (this.tiltT > 0) {
      this.tiltT -= dt;
      tiltTarget = 0.35;
    }
    const yawT = clamp(Math.atan2(lx, Math.max(lz, 0.05)), -1.05, 1.05);
    const pitchT = clamp(Math.atan2(ly, Math.hypot(lx, lz)), -0.55, 0.85);
    this.lookYaw = damp(this.lookYaw, yawT, 7, dt);
    this.lookPitch = damp(this.lookPitch, pitchT, 7, dt);
    this.tilt = damp(this.tilt, tiltTarget, 4, dt);
    this.neck.rotation.set(-this.lookPitch * 0.85 - bodyPitch * 0.8 + Math.sin(this.phase * 2) * 0.04 * amp, this.lookYaw, this.tilt);

    // ---------- ears (springy)
    const earTarget = -this.speed * 0.16 - this.jumpV * 0.05 + this.perk * 0.35 + Math.sin(this.phase * 2) * 0.12 * amp;
    for (const e of this.ears) {
      e.vel += (earTarget - e.ang) * 140 * dt - e.vel * 9 * dt;
      e.ang += e.vel * dt;
      e.pivot.rotation.x = clamp(e.ang, -0.9, 0.5);
      e.pivot.rotation.z = -e.side * (0.38 - this.perk * 0.14 + Math.sin(t * 1.3 + e.side) * 0.02);
    }

    // ---------- tail, face
    this.tailPhase += dt * (7 + this.excite * 17);
    this.tail.rotation.y = Math.sin(this.tailPhase) * (0.3 + this.excite * 0.55) * (1 - this.sit * 0.4);
    this.tail.rotation.x = 0.75 + this.excite * 0.3 - this.speed * 0.07 + this.bow * 0.4 - this.sit * 0.6;

    this.blinkT -= dt;
    if (this.blinkT < 0) {
      this.blink = 0.13;
      this.blinkT = rand(1.8, 4.8);
    }
    this.blink -= dt;
    const lid = this.blink > 0 ? 0.12 : 1;
    for (const e of this.eyes) e.scale.y = damp(e.scale.y, lid, 40, dt);

    const tg = Math.max(0.001, this.pant);
    this.tongue.scale.set(0.075 * tg, 0.028 * tg, (0.1 + Math.sin(t * 15) * 0.012) * tg);
    this.tag.rotation.z = Math.sin(t * 6 + this.phase) * 0.3 * (0.3 + amp);

    this.root.position.set(this.pos.x, this.jumpY, this.pos.z);
    this.root.rotation.y = this.yaw;
  }
}

/* ------------------------------------------------------------------- toy */
class Toy {
  constructor(colors) {
    this.r = 0.2;
    this.group = new THREE.Group();
    this.spin = new THREE.Group();
    this.group.add(this.spin);
    const ballMat = new THREE.MeshPhysicalMaterial({
      color: colors.accent,
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.9,
      emissive: new THREE.Color(colors.accent),
      emissiveIntensity: 0.12,
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(this.r, 48, 32), ballMat);
    ball.castShadow = true;
    this.spin.add(ball);
    const bandMat = new THREE.MeshPhysicalMaterial({ color: '#fff3e2', roughness: 0.4, clearcoat: 1, envMapIntensity: 0.7 });
    const band = new THREE.TorusGeometry(this.r * 1.003, 0.022, 12, 64);
    const b1 = new THREE.Mesh(band, bandMat);
    const b2 = new THREE.Mesh(band, bandMat);
    b2.rotation.y = Math.PI / 2;
    b2.rotation.x = 0.5;
    this.spin.add(b1, b2);
    const dotMat = new THREE.MeshPhysicalMaterial({ color: colors.navy, roughness: 0.3, clearcoat: 1 });
    const dotGeo = new THREE.SphereGeometry(0.035, 16, 12);
    for (const v of [
      [1, 0.4, 0.5],
      [-1, 0.4, -0.5],
      [0.3, -1, 0.6],
      [-0.4, 0.6, 1],
      [0.2, 0.5, -1],
      [-0.6, -0.8, -0.4],
    ]) {
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(...v).normalize().multiplyScalar(this.r * 0.98);
      dot.scale.set(1, 1, 0.5);
      dot.lookAt(0, 0, 0);
      this.spin.add(dot);
    }

    this.light = new THREE.PointLight(colors.accent, 2.2, 2.6, 2);
    this.light.position.y = 0.1;
    this.group.add(this.light);

    this.pos = new THREE.Vector3(1, this.r, 1.2);
    this.vel = new THREE.Vector3();
    this.squash = 0;
    this.squashV = 0;
    this.prev = this.pos.clone();
  }

  squeak(power = 1) {
    this.squashV -= 14 * power;
  }

  update(dt, t, held, target, bounds) {
    this.prev.copy(this.pos);
    if (held) {
      const k = 230;
      const c = 2 * Math.sqrt(k) * 0.82;
      const tx = target.x;
      const ty = target.y + Math.sin(t * 3.2) * 0.045;
      const tz = target.z;
      this.vel.x += ((tx - this.pos.x) * k - this.vel.x * c) * dt;
      this.vel.y += ((ty - this.pos.y) * k - this.vel.y * c) * dt;
      this.vel.z += ((tz - this.pos.z) * k - this.vel.z * c) * dt;
      this.pos.addScaledVector(this.vel, dt);
    } else {
      this.vel.y -= 18 * dt;
      this.pos.addScaledVector(this.vel, dt);
      if (this.pos.y < this.r) {
        this.pos.y = this.r;
        if (this.vel.y < -1.2) this.squashV -= Math.min(10, -this.vel.y * 1.6);
        this.vel.y = Math.abs(this.vel.y) > 1 ? -this.vel.y * 0.5 : 0;
      }
      const f = Math.exp(-(this.pos.y <= this.r + 0.001 ? 1.6 : 0.2) * dt);
      this.vel.x *= f;
      this.vel.z *= f;
      const lim = bounds.x(this.pos.z) - 0.3;
      if (Math.abs(this.pos.x) > lim) {
        this.pos.x = Math.sign(this.pos.x) * lim;
        this.vel.x *= -0.6;
      }
      if (this.pos.z < bounds.zMin || this.pos.z > bounds.zMax) {
        this.pos.z = clamp(this.pos.z, bounds.zMin, bounds.zMax);
        this.vel.z *= -0.6;
      }
    }

    // Rolling
    const mx = this.pos.x - this.prev.x;
    const mz = this.pos.z - this.prev.z;
    const dist = Math.hypot(mx, mz);
    if (dist > 1e-5) {
      const axis = new THREE.Vector3(mz, 0, -mx).normalize();
      const q = new THREE.Quaternion().setFromAxisAngle(axis, dist / this.r);
      this.spin.quaternion.premultiply(q);
    }

    // Squash spring
    this.squashV += (-this.squash * 260 - this.squashV * 11) * dt;
    this.squash += this.squashV * dt;
    const s = clamp(this.squash, -0.45, 0.45);
    this.group.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5);
    this.group.position.copy(this.pos);
    this.light.intensity = 2.2 + Math.sin(t * 4) * 0.3;
    return dist / Math.max(dt, 1e-4);
  }
}

/* ------------------------------------------------------------ fx (sprites) */
class Fx {
  constructor(scene, textures) {
    this.items = [];
    this.scene = scene;
    this.tex = textures;
    this.pool = [];
  }
  spawn(kind, pos, opts = {}) {
    let s = this.pool.pop();
    if (!s) {
      s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
      this.scene.add(s);
    }
    s.visible = true;
    s.material.map = this.tex[kind];
    s.material.blending = kind === 'spark' ? THREE.AdditiveBlending : THREE.NormalBlending;
    s.material.color.set(opts.color || '#ffffff');
    s.material.rotation = opts.rot || 0;
    s.material.needsUpdate = true;
    s.position.copy(pos);
    this.items.push({
      s,
      vel: opts.vel || new THREE.Vector3(),
      life: opts.life || 1,
      age: 0,
      size: opts.size || 0.3,
      grow: opts.grow ?? 0.4,
      grav: opts.grav ?? 0,
      opacity: opts.opacity ?? 1,
      spin: opts.spin || 0,
    });
  }
  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.age += dt;
      const k = p.age / p.life;
      if (k >= 1) {
        p.s.visible = false;
        this.pool.push(p.s);
        this.items.splice(i, 1);
        continue;
      }
      p.vel.y -= p.grav * dt;
      p.s.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(Math.exp(-1.4 * dt));
      const pop = Math.min(1, k * 6);
      const sc = p.size * (0.4 + 0.6 * pop) * (1 + p.grow * k);
      p.s.scale.set(sc, sc, sc);
      p.s.material.opacity = p.opacity * (1 - k * k);
      p.s.material.rotation += p.spin * dt;
    }
  }
}

/* ----------------------------------------------------------------- scene */
class PetHero {
  constructor(root) {
    this.root = root;
    this.canvas = root.querySelector('[data-pet-canvas]');
    this.hint = root.querySelector('[data-pet-hint]');
    this.colors = {
      fur: root.dataset.fur || '#f2873a',
      accent: root.dataset.accent || '#fb7f20',
      navy: root.dataset.navy || '#03265c',
      horizon: '#0d3373',
    };
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.coarse = window.matchMedia('(hover: none)').matches;

    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      root.classList.add('is-fallback');
      return;
    }
    const r = this.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.08;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.colors.horizon);
    this.scene.fog = new THREE.Fog(this.colors.horizon, 9, 21);
    this.camera = new THREE.PerspectiveCamera(32, 2, 0.1, 80);
    this.look = new THREE.Vector3();
    this.home = new THREE.Vector3();
    this.camBase = new THREE.Vector3();
    this.zMin = -3.2;
    this.zMax = 3;

    this.buildEnvironment();
    this.buildLights();
    this.buildWorld();

    this.pup = new Pup(this.colors);
    this.scene.add(this.pup.root);
    this.toy = new Toy(this.colors);
    this.scene.add(this.toy.group);
    this.fx = new Fx(this.scene, {
      heart: paintHeart(),
      puff: paintSoftDot(),
      spark: paintSparkle(),
    });
    this.buildPawPrints();
    this.buildRings();

    this.held = false;
    this.ndc = new THREE.Vector2();
    this.target = new THREE.Vector3();
    this.raycaster = new THREE.Raycaster();
    this.parallax = new THREE.Vector2();
    this.celebrateCd = 0;
    this.nudgeT = 4;
    this.intro = true;
    this.lastMove = 0;
    this.tmp = new THREE.Vector3();
    this.time = 0;

    this.layout();
    this.pup.pos.set(this.home.x, 0, this.home.z);
    this.pup.yaw = -0.35 * Math.sign(this.home.x || 1);
    this.toy.pos.set(this.home.x - 1.1 * Math.sign(this.home.x || 1), this.toy.r, this.home.z + 0.9);

    this.bind();
    this.clock = new THREE.Clock();
    this.running = true;
    this.visible = true;
    this.loop = this.loop.bind(this);
    r.setAnimationLoop(this.loop);
    requestAnimationFrame(() => root.classList.add('is-ready'));
  }

  /* --- image-based lighting from a tiny procedural studio */
  buildEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = new THREE.Scene();
    const sky = canvasTexture(64, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#fff3e4');
      g.addColorStop(0.45, '#9db7ef');
      g.addColorStop(0.55, '#3a5aa0');
      g.addColorStop(1, '#0b2350');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })));
    const box = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.6, 3.2) }));
    box.position.set(3, 6, 5);
    box.lookAt(0, 0, 0);
    env.add(box);
    const warm = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.2, 0.35) }));
    warm.position.set(-2, 1, -8);
    warm.lookAt(0, 0, 0);
    env.add(warm);
    this.scene.environment = pmrem.fromScene(env, 0.035).texture;
    pmrem.dispose();
  }

  buildLights() {
    const hemi = new THREE.HemisphereLight('#c3d4ff', '#2a2440', 1.1);
    this.scene.add(hemi);

    this.key = new THREE.DirectionalLight('#fff0dc', 3.1);
    this.key.position.set(4, 9, 6);
    this.key.castShadow = true;
    const sc = this.key.shadow.camera;
    sc.left = -9;
    sc.right = 9;
    sc.top = 7;
    sc.bottom = -7;
    sc.near = 1;
    sc.far = 30;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.025;
    this.scene.add(this.key, this.key.target);

    const rim = new THREE.DirectionalLight('#ff8a3d', 2.6);
    rim.position.set(-3, 3.5, -7);
    this.scene.add(rim);
    const fill = new THREE.DirectionalLight('#7c9bff', 0.7);
    fill.position.set(-7, 2.5, 4);
    this.scene.add(fill);
  }

  buildWorld() {
    // Painted cyclorama wall
    this.wall = new THREE.Mesh(
      new THREE.PlaneGeometry(64, 20),
      new THREE.MeshBasicMaterial({ map: paintWall(this.colors), fog: false })
    );
    this.wall.position.set(0, 8, -12.5);
    this.scene.add(this.wall);

    // Orange sun disc + glow
    this.sun = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 11),
      new THREE.MeshBasicMaterial({ map: paintSun(this.colors.accent), transparent: true, fog: false, depthWrite: false })
    );
    this.scene.add(this.sun);

    // Painted floor with a warm spotlight pool
    const floorTex = paintFloor(this.colors);
    floorTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.86, metalness: 0, envMapIntensity: 0.35 })
    );
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    // Volumetric spotlight beam
    this.beam = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 10, 64, 1, true),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#ffd9ad') } },
        vertexShader: `
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position,1.0);
            vN = normalize(normalMatrix * normal);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uColor;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){
            float f = pow(abs(dot(vN, vV)), 2.2);
            float h = smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - vUv.y, 1.3);
            float flick = 0.92 + 0.08 * sin(uTime * 1.7 + vUv.x * 12.0);
            float a = f * h * 0.11 * flick;
            gl_FragColor = vec4(uColor * a, a);
          }`,
      })
    );
    this.scene.add(this.beam);

    // Podiums & props
    this.props = new THREE.Group();
    const mk = (color, rough = 0.5) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.6 });
    const podiumDefs = [
      { r: 1.2, h: 0.85, color: '#f6ede0', off: [2.8, -5.2] },
      { r: 0.95, h: 1.6, color: '#0a3172', off: [4.9, -7.2] },
      { r: 1.5, h: 0.4, color: this.colors.accent, off: [7.4, -4.2] },
    ];
    this.podiums = [];
    for (const p of podiumDefs) {
      const m = new THREE.Mesh(roundedCylinder(p.r, p.h, 0.1), mk(p.color));
      m.castShadow = true;
      m.receiveShadow = true;
      this.props.add(m);
      this.podiums.push({ mesh: m, def: p });
    }
    // Food bowl on first podium
    const bowlPts = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 0.5;
      bowlPts.push(new THREE.Vector2(0.32 + Math.sin(a) * 0.2, Math.cos(a) * -0.22 + 0.22));
    }
    bowlPts.reverse();
    bowlPts.unshift(new THREE.Vector2(0, 0));
    bowlPts.push(new THREE.Vector2(0.5, 0.24), new THREE.Vector2(0.44, 0.24), new THREE.Vector2(0.38, 0.06), new THREE.Vector2(0, 0.06));
    this.bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 48), mk(this.colors.accent, 0.3));
    this.bowl.castShadow = true;
    const kibbleMat = mk('#8a4a22', 0.7);
    const kGeo = new THREE.SphereGeometry(0.06, 10, 8);
    for (let i = 0; i < 16; i++) {
      const k = new THREE.Mesh(kGeo, kibbleMat);
      const a = rand(0, Math.PI * 2);
      const rr = Math.sqrt(Math.random()) * 0.32;
      k.position.set(Math.cos(a) * rr, 0.2 + Math.random() * 0.06, Math.sin(a) * rr);
      this.bowl.add(k);
    }
    this.props.add(this.bowl);
    // Bone on second podium
    const boneMat = mk('#fff1de', 0.45);
    this.bone = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.55, 6, 16), boneMat);
    shaft.rotation.z = Math.PI / 2;
    this.bone.add(shaft);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), boneMat);
        knob.position.set(sx * 0.4, 0, sz * 0.1);
        this.bone.add(knob);
      }
    this.bone.traverse((o) => (o.castShadow = true));
    this.props.add(this.bone);
    this.scene.add(this.props);

    // Floating bokeh dust
    const N = this.reduced ? 70 : 170;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const phase = new Float32Array(N);
    const palette = [new THREE.Color('#ffb36b'), new THREE.Color('#fff1dc'), new THREE.Color('#8fb4ff'), new THREE.Color('#fb7f20')];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = rand(-14, 14);
      pos[i * 3 + 1] = rand(0.2, 7);
      pos[i * 3 + 2] = rand(-11, 3);
      const c = palette[(Math.random() * palette.length) | 0];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      size[i] = rand(1.5, 7);
      phase[i] = rand(0, 100);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    this.dust = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        uniforms: { uTime: { value: 0 }, uPR: { value: 1 }, uMotion: { value: this.reduced ? 0.2 : 1 } },
        vertexShader: `
          attribute float aSize; attribute float aPhase;
          uniform float uTime; uniform float uPR; uniform float uMotion;
          varying vec3 vColor; varying float vA;
          void main(){
            vec3 p = position;
            float t = uTime * uMotion;
            p.x += sin(t * 0.18 + aPhase) * 0.6;
            p.y += sin(t * 0.27 + aPhase * 1.7) * 0.4;
            p.z += cos(t * 0.15 + aPhase) * 0.3;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = aSize * uPR * (9.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
            vColor = color;
            vA = 0.35 + 0.3 * sin(uTime * 1.3 + aPhase * 3.0);
          }`,
        fragmentShader: `
          varying vec3 vColor; varying float vA;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            float a = pow(smoothstep(0.5, 0.0, d), 1.6) * vA;
            gl_FragColor = vec4(vColor * a, a);
          }`,
      })
    );
    this.scene.add(this.dust);

    // Toy contact shadow
    this.toyShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({ map: paintShadowBlob(), transparent: true, depthWrite: false })
    );
    this.toyShadow.rotation.x = -Math.PI / 2;
    this.toyShadow.renderOrder = 1;
    this.scene.add(this.toyShadow);

    // Pup contact shadow (soft ambient occlusion under the body)
    this.pupShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 2),
      new THREE.MeshBasicMaterial({ map: paintShadowBlob(), transparent: true, depthWrite: false, opacity: 0.7 })
    );
    this.pupShadow.rotation.x = -Math.PI / 2;
    this.pupShadow.renderOrder = 1;
    this.scene.add(this.pupShadow);
  }

  buildPawPrints() {
    const tex = paintPaw();
    const geo = new THREE.PlaneGeometry(0.2, 0.2);
    geo.rotateX(-Math.PI / 2);
    this.prints = [];
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ map: tex, color: '#3a2a35', transparent: true, opacity: 0, depthWrite: false })
      );
      m.visible = false;
      m.renderOrder = 1;
      this.scene.add(m);
      this.prints.push({ m, age: 99 });
    }
    this.printIdx = 0;
  }

  buildRings() {
    this.rings = [];
    const geo = new THREE.RingGeometry(0.85, 1, 64);
    geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: this.colors.accent, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      m.visible = false;
      m.renderOrder = 2;
      this.scene.add(m);
      this.rings.push({ m, age: 99 });
    }
    this.ringIdx = 0;
  }

  /* --- layout / responsiveness */
  layout() {
    const w = this.root.clientWidth || 1;
    const h = this.root.clientHeight || 1;
    const aspect = w / h;
    const pr = Math.min(window.devicePixelRatio || 1, w < 750 ? 1.6 : 2);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.dust.material.uniforms.uPR.value = pr;
    this.camera.aspect = aspect;
    this.wide = aspect > 1.15 && w >= 750;

    if (this.wide) {
      this.camera.fov = 32;
      this.camBase.set(0, 2.25, 8.6);
      this.look.set(0, 0.95, 0);
      this.home.set(clamp(aspect * 1.2, 1.8, 3.6), 0, 0.3);
    } else {
      this.camera.fov = 44;
      this.camBase.set(0, 3.3, 9.4);
      this.look.set(0, 2.05, 0);
      this.home.set(0, 0, 1.9);
    }
    this.camera.position.copy(this.camBase);
    this.camera.lookAt(this.look);
    this.camera.updateProjectionMatrix();
    this.zMax = this.wide ? 3 : 3.6;

    // Place painted sun behind the pup's home spot
    const wallZ = this.wall.position.z + 0.2;
    const k = (this.camBase.z - wallZ) / (this.camBase.z - this.home.z);
    this.sun.position.set(this.home.x * k, this.wide ? 2.4 : 3.1, wallZ);
    this.floor.position.set(this.home.x * 0.85, 0, this.home.z - 0.6);
    this.beam.position.set(this.home.x * 0.85, 5, this.home.z - 0.4);
    this.key.target.position.set(this.home.x * 0.5, 0, 0);
    this.key.position.set(this.home.x * 0.5 + 4, 9, 6);

    const side = this.wide ? 1 : 0.8;
    for (const { mesh, def } of this.podiums) {
      mesh.position.set(this.home.x + def.off[0] * side, 0, def.off[1]);
    }
    const p0 = this.podiums[0];
    this.bowl.position.set(p0.mesh.position.x, p0.def.h, p0.mesh.position.z);
    const p1 = this.podiums[1];
    this.bone.position.set(p1.mesh.position.x, p1.def.h + 0.13, p1.mesh.position.z);
    this.bone.rotation.y = 0.5;
  }

  halfWidthAt(z) {
    const dist = this.camBase.z - z;
    return dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect * 0.9;
  }

  /* --- input */
  bind() {
    this.onMove = (e) => {
      const rect = this.root.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      this.ndc.set(x * 2 - 1, -(y * 2 - 1));
      this.parallax.set(x - 0.5, y - 0.5);
      if (!this.held) {
        this.held = true;
        this.toy.vel.multiplyScalar(0.2);
      }
      this.lastMove = this.time;
      this.engage();
    };
    this.onLeave = (e) => {
      if (e.pointerType === 'touch') return;
      this.drop();
    };
    this.onDown = (e) => {
      this.onMove(e);
      this.squeak();
    };
    this.onTouchEnd = () => {
      this.touchRelease = this.time + 1.6;
    };
    this.root.addEventListener('pointermove', this.onMove, { passive: true });
    this.root.addEventListener('pointerdown', this.onDown, { passive: true });
    this.root.addEventListener('pointerleave', this.onLeave);
    this.root.addEventListener('pointerup', (e) => e.pointerType === 'touch' && this.onTouchEnd());
    this.root.addEventListener('pointercancel', (e) => e.pointerType === 'touch' && this.onTouchEnd());

    this.ro = new ResizeObserver(() => this.layout());
    this.ro.observe(this.root);
    this.io = new IntersectionObserver(([en]) => {
      this.visible = en.isIntersecting;
      this.updateRunning();
    });
    this.io.observe(this.root);
    this.onVis = () => this.updateRunning();
    document.addEventListener('visibilitychange', this.onVis);
  }

  updateRunning() {
    const should = this.visible && !document.hidden;
    if (should === this.running) return;
    this.running = should;
    if (should) {
      this.clock.getDelta();
      this.renderer.setAnimationLoop(this.loop);
    } else {
      this.renderer.setAnimationLoop(null);
    }
  }

  engage() {
    if (!this.intro) return;
    this.intro = false;
    this.root.classList.add('is-engaged');
    this.pup.perk = 1;
    this.pup.excite = 1;
    this.pup.boost = 1;
  }

  drop() {
    if (!this.held) return;
    this.held = false;
    this.toy.vel.y = Math.min(this.toy.vel.y, 0.5);
  }

  squeak() {
    this.toy.squeak(1);
    this.spawnRing(this.toy.pos);
    for (let i = 0; i < 6; i++) {
      this.fx.spawn('spark', this.toy.pos, {
        vel: new THREE.Vector3(rand(-1.5, 1.5), rand(0.5, 2.2), rand(-1.5, 1.5)),
        size: rand(0.12, 0.22),
        life: rand(0.5, 0.8),
        color: i % 2 ? '#ffd29a' : '#ffffff',
        spin: rand(-4, 4),
      });
    }
    const pup = this.pup;
    pup.perk = 1;
    pup.excite = 1;
    pup.boost = 1.2;
    pup.tiltT = 0.5;
    const mouth = pup.mouthWorld(this.tmp);
    if (mouth.distanceTo(this.toy.pos) < 1.1) this.celebrate(true);
  }

  celebrate(force) {
    if (this.celebrateCd > 0 && !force) return;
    this.celebrateCd = 2.4;
    this.pup.jump(rand(4.8, 5.8));
    this.pup.excite = 1;
    this.toy.squeak(0.7);
    const n = this.reduced ? 3 : 6;
    for (let i = 0; i < n; i++) {
      this.fx.spawn('heart', this.toy.pos.clone().add(new THREE.Vector3(0, 0.25, 0)), {
        vel: new THREE.Vector3(rand(-1.1, 1.1), rand(1.6, 2.8), rand(-0.6, 0.6)),
        size: rand(0.2, 0.34),
        life: rand(1.1, 1.6),
        grow: 0.2,
        color: ['#ff6b7f', '#fb7f20', '#ff9bb0', '#ffc26b'][i % 4],
        rot: rand(-0.4, 0.4),
      });
    }
  }

  spawnRing(p) {
    const r = this.rings[this.ringIdx++ % this.rings.length];
    r.m.position.set(p.x, 0.02, p.z);
    r.m.visible = true;
    r.age = 0;
  }

  onStep(paw, speed) {
    paw.getWorldPosition(this.tmp);
    const pr = this.prints[this.printIdx++ % this.prints.length];
    pr.m.position.set(this.tmp.x, 0.012, this.tmp.z);
    pr.m.rotation.y = this.pup.yaw;
    pr.m.visible = true;
    pr.age = 0;
    if (speed > 3 && Math.random() < 0.7) {
      this.fx.spawn('puff', this.tmp.clone().setY(0.08), {
        vel: new THREE.Vector3(rand(-0.4, 0.4), rand(0.3, 0.7), rand(-0.4, 0.4)).addScaledVector(
          new THREE.Vector3(Math.sin(this.pup.yaw), 0, Math.cos(this.pup.yaw)),
          -0.8
        ),
        size: rand(0.25, 0.4),
        life: 0.7,
        grow: 1.4,
        opacity: 0.55,
        color: '#ffe9d2',
      });
    }
  }

  /* --- per-frame */
  pointerTarget() {
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const ray = this.raycaster.ray;
    const hover = 0.48;
    let p = null;
    if (ray.direction.y < -1e-3) {
      const t = (hover - ray.origin.y) / ray.direction.y;
      p = ray.origin.clone().addScaledVector(ray.direction, t);
    }
    if (!p || p.z < this.zMin) {
      // Above the horizon: the toy floats up along the back of the stage
      const t = (this.zMin - ray.origin.z) / ray.direction.z;
      p = ray.origin.clone().addScaledVector(ray.direction, t);
      p.y = clamp(p.y, hover, 4.2);
    }
    p.z = clamp(p.z, this.zMin, this.zMax);
    const lim = this.halfWidthAt(p.z) - 0.25;
    p.x = clamp(p.x, -lim, lim);
    return this.target.copy(p);
  }

  loop() {
    const dt = Math.min(this.clock.getDelta(), 1 / 30);
    this.time += dt;
    const t = this.time;

    if (this.touchRelease && t > this.touchRelease) {
      this.touchRelease = 0;
      this.drop();
    }

    // Toy
    if (this.held) this.pointerTarget();
    const bounds = { x: (z) => this.halfWidthAt(z), zMin: this.zMin, zMax: this.zMax };
    const toySpeed = this.toy.update(dt, t, this.held, this.target, bounds);
    if (this.held && toySpeed > 5 && Math.random() < 0.5) {
      this.fx.spawn('spark', this.toy.pos, {
        vel: new THREE.Vector3(rand(-0.3, 0.3), rand(0.1, 0.5), rand(-0.3, 0.3)),
        size: rand(0.08, 0.16),
        life: rand(0.35, 0.6),
        color: Math.random() < 0.5 ? '#ffc58a' : '#ffffff',
        spin: rand(-3, 3),
      });
    }
    const ty = this.toy.pos.y;
    this.toyShadow.position.set(this.toy.pos.x, 0.015, this.toy.pos.z);
    const ss = 0.6 + ty * 0.45;
    this.toyShadow.scale.set(ss, ss, ss);
    this.toyShadow.material.opacity = clamp(0.85 / (1 + ty * 1.6), 0.08, 0.8);

    // Idle play: the pup nudges a resting toy around on its own
    if (!this.held && !this.intro) {
      this.nudgeT -= dt;
      const mouth = this.pup.mouthWorld(this.tmp);
      if (this.nudgeT < 0 && mouth.distanceTo(this.toy.pos) < 0.75 && this.toy.vel.lengthSq() < 0.05) {
        const a = this.pup.yaw + rand(-0.9, 0.9);
        const sp = rand(1.6, 2.6);
        this.toy.vel.set(Math.sin(a) * sp, rand(2, 3.5), Math.cos(a) * sp);
        this.toy.squeak(0.6);
        this.pup.excite = 0.9;
        this.nudgeT = rand(4, 8);
      }
    }

    // Pup
    this.pup.update(dt, t, {
      toy: this.toy.pos,
      held: this.held,
      intro: this.intro,
      cam: this.camera.position,
      zMin: this.zMin,
      zMax: this.zMax,
      bounds: (z) => this.halfWidthAt(z) - 0.6,
      onStep: (paw, sp) => this.onStep(paw, sp),
      onLand: () => {
        if (this.pup.speed < 1)
          this.fx.spawn('puff', new THREE.Vector3(this.pup.pos.x, 0.06, this.pup.pos.z), {
            size: 0.9,
            life: 0.6,
            grow: 1.2,
            opacity: 0.3,
            color: '#ffe9d2',
          });
      },
    });
    this.pupShadow.position.set(this.pup.pos.x, 0.013, this.pup.pos.z);
    this.pupShadow.rotation.z = this.pup.yaw;
    const ps = 1 / (1 + this.pup.jumpY * 1.2);
    this.pupShadow.scale.set(ps, ps, ps);
    this.pupShadow.material.opacity = 0.65 * ps;

    // Catch!
    this.celebrateCd -= dt;
    if (this.held) {
      const mouth = this.pup.mouthWorld(this.tmp);
      if (mouth.distanceTo(this.toy.pos) < 0.5 && toySpeed < 2.5) {
        if (this.celebrateCd <= 0) this.celebrate();
      }
    }

    // Paw prints & rings
    for (const p of this.prints) {
      if (!p.m.visible) continue;
      p.age += dt;
      const k = p.age / 3.2;
      p.m.material.opacity = 0.32 * (1 - k);
      if (k >= 1) p.m.visible = false;
    }
    for (const r of this.rings) {
      if (!r.m.visible) continue;
      r.age += dt;
      const k = r.age / 0.75;
      const s = 0.2 + k * 1.3;
      r.m.scale.set(s, s, s);
      r.m.material.opacity = 0.9 * (1 - k) * (1 - k);
      if (k >= 1) r.m.visible = false;
    }
    this.fx.update(dt);

    // Ambient motion
    this.dust.material.uniforms.uTime.value = t;
    this.beam.material.uniforms.uTime.value = t;
    this.bowl.rotation.y = Math.sin(t * 0.4) * 0.1;
    this.bone.position.y = this.podiums[1].def.h + 0.2 + Math.sin(t * 1.4) * 0.06;
    this.bone.rotation.y = t * 0.6;
    this.sun.material.opacity = 0.94 + Math.sin(t * 0.6) * 0.06;

    // Gentle camera parallax that follows the action a touch
    const m = this.reduced ? 0 : 1;
    const follow = clamp((this.pup.pos.x - this.home.x) * 0.06, -0.35, 0.35);
    this.camera.position.x = damp(this.camera.position.x, this.camBase.x + (this.parallax.x * 0.5 + follow) * m, 2.5, dt);
    this.camera.position.y = damp(this.camera.position.y, this.camBase.y - this.parallax.y * 0.25 * m, 2.5, dt);
    this.camera.lookAt(this.look.x + follow * 0.6 * m, this.look.y, this.look.z);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer?.setAnimationLoop(null);
    this.ro?.disconnect();
    this.io?.disconnect();
    document.removeEventListener('visibilitychange', this.onVis);
    this.scene?.traverse((o) => {
      o.geometry?.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((mm) => {
        mm.map?.dispose();
        mm.dispose();
      });
    });
    this.renderer?.dispose();
  }
}

/* ------------------------------------------------------------------ boot */
const instances = new WeakMap();
function init(scope = document) {
  scope.querySelectorAll('[data-pet-hero]').forEach((el) => {
    if (instances.has(el)) return;
    instances.set(el, new PetHero(el));
  });
}
init();
document.addEventListener('shopify:section:load', (e) => init(e.target));
document.addEventListener('shopify:section:unload', (e) => {
  e.target.querySelectorAll('[data-pet-hero]').forEach((el) => {
    instances.get(el)?.dispose();
    instances.delete(el);
  });
});
