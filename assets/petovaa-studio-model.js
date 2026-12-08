/*
 * My Virtual Pet Studio — real 3D models (GLB) for the dog and cat.
 * Wraps a rigged model in the same interface as the code-built pets in
 * petovaa-studio-pet.js, so poses, accessories, clothing and product scenes
 * keep working. Bones are posed in the pet's own space (it faces +z).
 *
 * Models (CC BY 4.0, credited in the section):
 *   Dog: "Labrador Dog" by kenchoo, based on "Dog" by all of life.
 *   Cat: "Bicolor Cat" by kenchoo, based on "3d modelling my cat: Fripouille" by guillaume bolis.
 */

/* bone names are matched after removing punctuation, rig suffixes and numbers */
const RIGS = {
  dog: {
    height: 1.28,
    pelvis: 'back',
    spine: ['torso', 'torso2', 'torso3'],
    pivotBone: 'torso2',
    neck: ['neck1', 'neck2', 'neck3'],
    head: 'head',
    jaw: null,
    ears: [['ear1l', 'ear2l', 'ear3l', 'ear4l'], ['ear1r', 'ear2r', 'ear3r', 'ear4r']],
    tail: ['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6'],
    legs: {
      fl: { hip: 'frontupperlegl', knee: 'frontlowerlegl', foot: 'frontlowerlegl' },
      fr: { hip: 'frontupperlegr', knee: 'frontlowerlegr', foot: 'frontlowerlegr' },
      bl: { hip: 'backlegl', knee: 'backupperlegl', ankle: 'backlowerlegl', foot: 'backlowerlegl' },
      br: { hip: 'backlegr', knee: 'backupperlegr', ankle: 'backlowerlegr', foot: 'backlowerlegr' },
    },
    torsoBones: ['back', 'torso', 'torso2', 'torso3'],
    neckBones: ['neck1', 'neck2', 'neck3'],
    headBones: ['head', 'neck3001', 'neck3002'],
    eye: { z: 0.5, y: 0.72 },
    breed: { name: 'Labrador Retriever', fluff: 0, ear: 0.26, muzzle: 0.3, color: '#d7b27a' },
  },
  cat: {
    height: 0.9,
    pelvis: 'wolfroot',
    spine: ['wolfspine01', 'wolfspine02', 'wolfspine03', 'wolfspine04', 'wolfspinetop'],
    pivotBone: 'wolfspine02',
    neck: ['wolfneck01', 'wolfneck02'],
    head: 'wolfnecktop',
    jaw: null,
    ears: [],
    tail: ['wolftail0102', 'wolftail0103', 'wolftail0104', 'wolftail0105'],
    legs: {
      fl: { hip: 'wolflfrontleghip', knee: 'wolflfrontlegknee', ankle: 'wolflfrontlegankle', foot: 'wolflfrontlegankle' },
      fr: { hip: 'wolfrfrontleghip', knee: 'wolfrfrontlegknee', ankle: 'wolfrfrontlegankle', foot: 'wolfrfrontlegankle' },
      bl: { hip: 'wolflhindleghip', knee: 'wolflhindlegknee1', ankle: 'wolflhindlegknee2', foot: 'wolflhindlegknee2' },
      br: { hip: 'wolfrhindleghip', knee: 'wolfrhindlegknee1', ankle: 'wolfrhindlegknee2', foot: 'wolfrhindlegknee2' },
    },
    torsoBones: ['wolfroot', 'wolfspine01', 'wolfspine02', 'wolfspine03', 'wolfspine04', 'wolfspinetop'],
    neckBones: ['wolfneck01', 'wolfneck02'],
    headBones: ['wolfnecktop'],
    eye: { z: 0.62, y: 0.66 },
    /* this model ships with coarse skin weights (no spine weights), so they are rebuilt at load.
       Each chain lists bones in order with the thickness of the body around them (share of height). */
    reskin: [
      { bones: ['wolfroot', 'wolfspine01', 'wolfspine02', 'wolfspine03', 'wolfspine04', 'wolfspinetop'], radius: 0.36, next: ['wolfneck01'] },
      { bones: ['wolfneck01', 'wolfneck02'], radius: 0.24, next: ['wolfnecktop'] },
      { bones: ['wolfnecktop'], radius: 0.3, tip: 'nose' },
      { bones: ['wolftail0102', 'wolftail0103', 'wolftail0104', 'wolftail0105'], radius: 0.075, tip: 'tail' },
      ...['l', 'r'].flatMap((s) => [
        { bones: [`wolf${s}frontleghip`, `wolf${s}frontlegknee`, `wolf${s}frontlegankle`, `wolf${s}frontlegball`, `wolf${s}frontlegtoe`], radius: [0.13, 0.085, 0.08, 0.08, 0.08], tip: 'toe' },
        { bones: [`wolf${s}hindleghip`, `wolf${s}hindlegknee1`, `wolf${s}hindlegknee2`, `wolf${s}hindlegankle`, `wolf${s}hindlegball`, `wolf${s}hindlegtoe`], radius: [0.2, 0.12, 0.085, 0.08, 0.08, 0.08], tip: 'toe' },
      ]),
    ],
    breed: { name: 'Domestic Shorthair', fluff: 0, ear: 0.24, muzzle: 0.05, color: '#c97a3e' },
  },
};

/* hind-leg folding for resting poses: [thigh, knee, ankle] relative to the body */
const FOLD = {
  dog: { sit: [-0.7, 1.3, -0.9], lie: [-0.4, 1.0, -0.6] },
  /* this cat rig folds poorly, so it sits in a low crouch and lies down on its side */
  cat: { sit: [-0.6, 1.6, -1.0], lie: [-0.35, 0.5, -0.2], side: true },
};

const key = (name) => String(name).replace(/_\d+$/, '').replace(/SHJnt$/, '').replace(/[^a-z0-9]/gi, '').toLowerCase();

/* Load one GLB once; every pet made from it is a cheap skeleton clone. */
export async function loadPetModel(THREE, { GLTFLoader, MeshoptDecoder, SkeletonUtils, POSES, SIZES }, url, species) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  const textures = new Set();
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.userData.shared = true;
    for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (o.material[k]) textures.add(o.material[k]);
  });
  textures.forEach((t) => (t.userData.shared = true));
  if (RIGS[species].reskin) reskin(THREE, gltf.scene, RIGS[species].reskin);
  return { THREE, SkeletonUtils, POSES, SIZES, scene: gltf.scene, species, rig: RIGS[species], coatLum: averageCoatLum(gltf.scene) };
}

/*
 * Rebuild skin weights from the bone layout: every vertex follows the nearest
 * bones, measured relative to how thick the body is around each bone, and
 * blends smoothly between neighbours. Runs once per model on load.
 */
function reskin(THREE, scene, plan) {
  scene.updateMatrixWorld(true);
  const bones = {};
  scene.traverse((o) => o.isBone && (bones[key(o.name)] = o));
  const meshes = [];
  scene.traverse((o) => o.isSkinnedMesh && meshes.push(o));
  const pos = (k) => bones[k].getWorldPosition(new THREE.Vector3());
  const all = [];
  const p = new THREE.Vector3();
  meshes.forEach((m) => {
    const a = m.geometry.getAttribute('position');
    for (let i = 0; i < a.count; i++) all.push(m.localToWorld(m.getVertexPosition(i, p)).clone());
  });
  const box = all.reduce((b, v) => b.expandByPoint(v), new THREE.Box3());
  const H = box.max.y - box.min.y;
  const nose = all.reduce((b, v) => (v.z > b.z ? v : b));
  const tailTip = all.reduce((b, v) => (v.z < b.z ? v : b));

  /* segments: bone → next bone (or a tip), each with a thickness */
  const segs = [];
  plan.forEach((chain) => {
    chain.bones.forEach((k, i) => {
      if (!bones[k]) return;
      const a = pos(k);
      let b;
      if (i < chain.bones.length - 1) b = pos(chain.bones[i + 1]);
      else if (chain.next) b = pos(chain.next[0]);
      else if (chain.tip === 'nose') b = nose.clone();
      else if (chain.tip === 'tail') b = tailTip.clone();
      else b = a.clone().add(new THREE.Vector3(0, -0.01 * H, 0.04 * H));
      const r = (Array.isArray(chain.radius) ? chain.radius[i] : chain.radius) * H * 0.5;
      segs.push({ bone: bones[k], a, b, r });
    });
  });
  const closest = new THREE.Vector3();
  const line = new THREE.Line3();
  meshes.forEach((m) => {
    const index = new Map(m.skeleton.bones.map((b, i) => [b, i]));
    const a = m.geometry.getAttribute('position');
    const si = new Uint16Array(a.count * 4);
    const sw = new Float32Array(a.count * 4);
    for (let i = 0; i < a.count; i++) {
      m.localToWorld(m.getVertexPosition(i, p));
      const scored = segs
        .map((s) => {
          line.set(s.a, s.b);
          line.closestPointToPoint(p, true, closest);
          const d = closest.distanceTo(p) / s.r;
          return { s, w: 1 / (Math.pow(d, 6) + 1e-4) };
        })
        .sort((x, y) => y.w - x.w)
        .slice(0, 4);
      const total = scored.reduce((t, x) => t + x.w, 0);
      scored.forEach((x, k) => {
        si[i * 4 + k] = index.get(x.s.bone) ?? 0;
        sw[i * 4 + k] = x.w / total;
      });
    }
    m.geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    m.geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  });
}

/* average brightness of the coloured (non-white) fur, used to keep shading when recolouring */
function averageCoatLum(scene) {
  let image = null;
  scene.traverse((o) => {
    if (!image && o.isSkinnedMesh && o.material.map) image = o.material.map.image;
  });
  if (!image) return 0.55;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, 64, 64);
    const d = ctx.getImageData(0, 0, 64, 64).data;
    let sum = 0;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255;
      const g = d[i + 1] / 255;
      const b = d[i + 2] / 255;
      const mx = Math.max(r, g, b);
      const sat = mx > 0 ? (mx - Math.min(r, g, b)) / mx : 0;
      if (sat > 0.25 && mx > 0.2) {
        sum += r * 0.299 + g * 0.587 + b * 0.114;
        n++;
      }
    }
    return n ? sum / n : 0.55;
  } catch (e) {
    return 0.55;
  }
}

export function createModelPet(kit, config, asset) {
  /* pose table and sizes come from the studio's own copy of petovaa-studio-pet.js */
  const { THREE, POSES, SIZES } = asset;
  const { lerp, damp, clamp, mix, group } = kit;
  const rig = asset.rig;
  const species = asset.species;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const rnd = kit.seeded(42);

  /* ------------------------------------------------------------ build */
  const root = new THREE.Group();
  const holder = group(root);
  const model = asset.SkeletonUtils.clone(asset.scene);
  holder.add(model);

  const bones = {};
  const meshes = [];
  model.traverse((o) => {
    if (o.isBone) bones[key(o.name)] = o;
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      meshes.push(o);
    }
  });
  const bone = (k) => bones[k] || null;

  /* fit to a consistent size and stand on the floor */
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const fit = rig.height / (bounds.max.y - bounds.min.y);
  model.scale.setScalar(fit);
  model.position.set(-((bounds.min.x + bounds.max.x) / 2) * fit, -bounds.min.y * fit, 0);
  holder.updateMatrixWorld(true);

  /* recolourable fur: tint the saturated (coloured) fur, keep white patches, eyes and nose */
  const natural = config.color ? null : rig.breed.color;
  const tint = { value: new THREE.Color(config.color || rig.breed.color) };
  const amount = { value: config.color ? 1 : 0 };
  const baseLum = { value: asset.coatLum };
  meshes.forEach((m) => {
    const mat = m.material.clone();
    mat.roughness = Math.max(mat.roughness, 0.78);
    mat.metalness = Math.min(mat.metalness, 0.05);
    mat.side = THREE.FrontSide;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTint = tint;
      shader.uniforms.uTintAmount = amount;
      shader.uniforms.uBaseLum = baseLum;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uTint;\nuniform float uTintAmount;\nuniform float uBaseLum;')
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          {
            vec3 c = diffuseColor.rgb;
            float lum = dot(c, vec3(0.299, 0.587, 0.114));
            float hi = max(c.r, max(c.g, c.b));
            float sat = hi > 0.0 ? (hi - min(c.r, min(c.g, c.b))) / hi : 0.0;
            float mask = smoothstep(0.12, 0.32, sat) * smoothstep(0.05, 0.16, lum) * uTintAmount;
            vec3 dyed = clamp(uTint * (lum / max(uBaseLum, 0.05)), 0.0, 1.0);
            diffuseColor.rgb = mix(c, dyed, mask);
          }`
        );
    };
    mat.customProgramCacheKey = () => 'petovaa-fur-tint';
    m.material = mat;
  });

  /* ------------------------------------------------- measure the body */
  const skinned = meshes.filter((m) => m.isSkinnedMesh);
  const verts = [];
  const tmp = V();
  skinned.forEach((m) => {
    const pos = m.geometry.getAttribute('position');
    const si = m.geometry.getAttribute('skinIndex');
    const sw = m.geometry.getAttribute('skinWeight');
    for (let i = 0; i < pos.count; i++) {
      let best = 0;
      let bw = -1;
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(i, k);
        if (w > bw) {
          bw = w;
          best = si.getComponent(i, k);
        }
      }
      m.getVertexPosition(i, tmp);
      m.localToWorld(tmp);
      root.worldToLocal(tmp);
      verts.push({ p: tmp.clone(), b: key(m.skeleton.bones[best]?.name || '') });
    }
  });
  const isUnder = (k, ancestorKey) => {
    let b = bone(k);
    while (b) {
      if (key(b.name) === ancestorKey) return true;
      b = b.parent && b.parent.isBone ? b.parent : null;
    }
    return false;
  };
  const pick = (test) => verts.filter((v) => test(v.b)).map((v) => v.p);
  const boundsOf = (pts) => pts.reduce((b, p) => b.expandByPoint(p), new THREE.Box3());
  const at = (b) => b.getWorldPosition(V()).applyMatrix4(root.matrixWorld.clone().invert());

  /* torso cross sections → the same torsoPath / torsoRadii the clothing code uses */
  const torsoPts = pick((b) => rig.torsoBones.includes(b));
  const tb = boundsOf(torsoPts);
  const z0 = tb.min.z + (tb.max.z - tb.min.z) * 0.04;
  const z1 = tb.max.z - (tb.max.z - tb.min.z) * 0.04;
  const sections = [];
  for (let i = 0; i < 7; i++) {
    const zc = lerp(z0, z1, i / 6);
    const band = torsoPts.filter((p) => Math.abs(p.z - zc) < (z1 - z0) / 10);
    if (band.length < 6) continue;
    const ys = band.map((p) => p.y).sort((a, b) => a - b);
    const xs = band.map((p) => Math.abs(p.x)).sort((a, b) => a - b);
    const lo = ys[Math.floor(ys.length * 0.04)];
    const hi = ys[Math.floor(ys.length * 0.97)];
    sections.push({ z: zc, y: (lo + hi) / 2, ry: (hi - lo) / 2, rx: xs[Math.floor(xs.length * 0.95)] });
  }
  const center = V(0, sections.reduce((s, c) => s + c.y, 0) / sections.length, (z0 + z1) / 2);
  const L = z1 - z0;
  const torsoPath = sections.map((s) => [0, s.y - center.y, s.z - center.z]);
  const torsoRadii = sections.map((s) => [s.rx * 0.98, s.ry * 0.98]);
  const R = Math.max(...sections.slice(-3).map((s) => s.rx));
  const HR = Math.max(...sections.slice(0, 3).map((s) => s.rx));
  const bellyY = Math.min(...sections.map((s) => s.y - s.ry));

  /* head */
  const headPts = pick((b) => rig.headBones.includes(b));
  const hb = boundsOf(headPts);
  const HD = (hb.max.y - hb.min.y) / 2;
  const noseZ = hb.max.z;
  const nose = headPts.reduce((best, p) => (p.z > best.z ? p : best), headPts[0]);
  const headLen = hb.max.z - hb.min.z;
  const eye = V(0, lerp(hb.min.y, hb.max.y, rig.eye.y), lerp(hb.min.z, hb.max.z, rig.eye.z));

  /* neck */
  const neckBase = at(bone(rig.neck[0]));
  const neckTop = at(bone(rig.head));
  const neckDir = neckTop.clone().sub(neckBase).normalize();
  const neckMid = neckBase.clone().lerp(neckTop, 0.45);
  const neckPts = pick((b) => rig.neckBones.includes(b));
  const neckDist = neckPts.map((p) => tmp.copy(p).sub(neckMid).cross(neckDir).length()).sort((a, b) => a - b);
  const neckR = neckDist.length ? neckDist[Math.floor(neckDist.length * 0.6)] : R * 0.6;

  /* legs */
  const legPts = (leg) => pick((b) => isUnder(b, leg.foot) || b === leg.foot);
  const legs = [];
  let LR = 0;
  let LEG = 0;
  for (const [id, leg] of Object.entries(rig.legs)) {
    const front = id[0] === 'f';
    const hip = at(bone(leg.hip));
    const knee = at(bone(leg.knee));
    const footPts = legPts(leg);
    const minY = Math.min(...footPts.map((p) => p.y));
    const sole = footPts.filter((p) => p.y < minY + 0.02);
    const foot = sole.reduce((s, p) => s.add(p), V()).multiplyScalar(1 / sole.length);
    foot.y = minY;
    const upPts = pick((b) => b === leg.hip);
    const axis = knee.clone().sub(hip).normalize();
    const radii = upPts.map((p) => tmp.copy(p).sub(hip).cross(axis).length()).sort((a, b) => a - b);
    if (front && radii.length) LR = Math.max(LR, radii[Math.floor(radii.length * 0.5)]);
    LEG = Math.max(LEG, hip.y - foot.y);
    legs.push({ id, leg, front, hip, knee, foot, upLen: hip.distanceTo(knee), lowLen: knee.distanceTo(foot) });
  }
  LR = LR || HD * 0.25;

  /* -------------------------------------------- anchors on the bones */
  const anchor = (boneKey, pos, quat) => {
    const g = new THREE.Group();
    g.position.copy(pos);
    if (quat) g.quaternion.copy(quat);
    root.add(g);
    g.updateMatrixWorld(true);
    (bone(boneKey) || model).attach(g);
    return g;
  };
  const pivot = anchor(rig.pivotBone, center);
  const head = anchor(rig.head, V(0, (hb.min.y + hb.max.y) / 2, hb.min.z + headLen * 0.3));
  const face = anchor(rig.head, eye.clone().add(V(0, -HD * 0.07, -HD)));
  const headTop = anchor(rig.head, V(0, hb.max.y - HD * 0.12, lerp(hb.min.z, hb.max.z, 0.35)));
  const mouthPoint = anchor(rig.jaw || rig.head, V(0, nose.y - HD * 0.32, noseZ - headLen * 0.06));
  const neckRing = anchor(rig.neck[1] || rig.neck[0], neckMid, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), neckDir));
  const backPoint = anchor(rig.pivotBone, V(0, center.y + sections[Math.floor(sections.length / 2)].ry, center.z));
  const belly = anchor(rig.spine[rig.spine.length - 1], V(0, bellyY, center.z + L * 0.25));
  const rump = anchor(rig.pelvis, V(0, bellyY + (center.y - bellyY) * 0.15, z0 + L * 0.02));
  const chin = anchor(rig.head, V(0, hb.min.y, lerp(hb.min.z, hb.max.z, 0.7)));
  const mid = sections[Math.floor(sections.length / 2)];
  const sides = [-1, 1].flatMap((sx) => [anchor(rig.pivotBone, V(sx * mid.rx, mid.y, mid.z)), anchor(rig.pelvis, V(sx * HR, sections[0].y, sections[0].z))]);
  const parts = {
    torso: pivot,
    pivot,
    neck: neckRing,
    head,
    face,
    jaw: mouthPoint,
    mouthPoint,
    headTop,
    neckRing,
    backPoint,
    tailBase: bone(rig.tail[0]),
    tail: rig.tail.map(bone),
    legs: legs.map((l) => {
      const hipA = anchor(l.leg.hip, l.hip);
      const kneeA = anchor(l.leg.knee, l.knee);
      const paw = anchor(l.leg.foot, l.foot.clone().add(V(0, LR * 0.2, -LR * 0.4)));
      const sole = anchor(l.leg.foot, l.foot);
      return { id: l.id, x: l.id[1] === 'l' ? 1 : -1, front: l.front, hip: hipA, knee: kneeA, paw, sole, upLen: l.upLen, lowLen: l.lowLen, base: l.hip.clone() };
    }),
  };

  /* the pet's floor point sits under the middle of the body, like the code-built pets */
  holder.position.z = -center.z;
  const dims = {
    L,
    R,
    HR,
    LEG,
    LR,
    HD,
    ML: rig.breed.muzzle,
    neckR,
    noseZ: noseZ - center.z,
    eyeR: HD * (species === 'cat' ? 0.17 : 0.13),
    standY: center.y,
  };

  /* ------------------------------------------------------- posing */
  const controlled = [];
  const rest = new Map();
  const remember = (b) => {
    if (b && !rest.has(b)) {
      rest.set(b, b.quaternion.clone());
      controlled.push(b);
    }
  };
  [rig.pelvis, ...rig.spine, ...rig.neck, rig.head, rig.jaw, ...rig.tail, ...rig.ears.flat()].forEach((k) => remember(bone(k)));
  Object.values(rig.legs).forEach((l) => [l.hip, l.knee, l.ankle].forEach((k) => remember(bone(k))));

  const qRoot = new THREE.Quaternion();
  const qParent = new THREE.Quaternion();
  const qDelta = new THREE.Quaternion();
  const euler = new THREE.Euler();
  /* rotate a bone about the pet's own axes (x = nod, y = turn, z = tilt) */
  function turnBone(b, x, y = 0, z = 0) {
    if (!b || (!x && !y && !z)) return;
    b.parent.updateWorldMatrix(true, false);
    b.parent.getWorldQuaternion(qParent);
    qParent.premultiply(qRoot);
    euler.set(x, y, z, 'YXZ');
    qDelta.setFromEuler(euler);
    b.quaternion.premultiply(qParent.clone().invert().multiply(qDelta).multiply(qParent));
  }

  const state = { ...POSES.stand };
  let target = { ...POSES.stand };
  let poseName = 'stand';
  const motion = { walk: 0, phase: 0, speed: 0, chew: 0, pant: 0, shake: 0, pawWork: 0, headTrack: 0, trackTilt: 0, ear: 0, nextEar: 3, earT: 0 };

  /* how far back the body tips when sitting; calibrated below so rump and front paws both touch down */
  let sitPitch = -0.5;

  function resolve(name, extra) {
    const p = { ...POSES.stand, ...(POSES[name] || {}), ...extra };
    if (p.sit) {
      p.pitch = sitPitch;
      p.neck += -sitPitch * 0.5;
      p.head += -sitPitch * 0.35;
      p.fl += -sitPitch;
      p.fr += -sitPitch;
      const [thigh, knee, ankle] = FOLD[species].sit;
      p.bl = p.br = thigh - sitPitch;
      p.blk = p.brk = knee;
      p.bla = p.bra = ankle;
    } else if (name === 'lie' || name === 'sleep') {
      p.fl = -1.35;
      p.fr = -1.35;
      p.flk = 0.15;
      p.frk = 0.15;
      const [thigh, knee, ankle] = FOLD[species].lie;
      p.bl = p.br = thigh;
      p.blk = p.brk = knee;
      p.bla = p.bra = ankle;
      p.pitch = -0.04;
      if (FOLD[species].side) {
        /* rest on one side with relaxed legs and the head lifted a little */
        p.roll = 1.3 + (name === 'sleep' ? 0.1 : 0);
        p.hr = -p.roll * 1.9;
        p.fl = p.fr = -0.45;
        p.flk = p.frk = 0.35;
        p.neck = name === 'sleep' ? 0.35 : 0.05;
        p.yaw = 0.15;
      }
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
    for (const k of ['fla', 'fra', 'bla', 'bra', 'hr']) p[k] = p[k] || 0;
    return p;
  }

  const v = V();
  /* what touches the floor in each kind of pose */
  const soles = parts.legs.map((l) => l.sole);
  const frontSoles = parts.legs.filter((l) => l.front).map((l) => l.sole);
  const contacts = () => {
    if (poseName === 'lie' || poseName === 'sleep') return FOLD[species].side ? [...sides, belly, rump, chin] : [...frontSoles, belly, rump, chin];
    if (POSES[poseName]?.sit) return [...frontSoles, rump];
    return [...soles, belly, rump, chin];
  };
  function apply(s, t, still) {
    holder.position.y = 0;
    root.updateWorldMatrix(true, false);
    root.getWorldQuaternion(qRoot).invert();
    controlled.forEach((b) => b.quaternion.copy(rest.get(b)));

    const breath = still ? 0 : Math.sin(t * (poseName === 'sleep' ? 1.5 : 2.6));
    const shake = still ? 0 : Math.sin(t * 22) * 0.06 * motion.shake;
    turnBone(bone(rig.pelvis), s.pitch, 0, s.roll + shake);
    rig.spine.forEach((k, i) => turnBone(bone(k), (i === 1 ? breath * 0.012 : 0) - s.curl * 0.05, s.curl * 0.14, 0));

    const neckX = s.neck + (still ? 0 : Math.sin(t * 1.3) * 0.02);
    const yaw = s.yaw + motion.headTrack;
    rig.neck.forEach((k) => turnBone(bone(k), neckX / rig.neck.length, yaw / rig.neck.length, 0));
    turnBone(bone(rig.head), s.head - s.neck * 0.15 + motion.trackTilt, motion.headTrack * 0.3 + (still ? 0 : Math.sin(t * 19) * 0.2 * motion.shake), s.roll * 1.5 + s.hr);

    /* open mouth where the rig has a jaw; otherwise nod gently while eating */
    const open = s.mouth + motion.chew * Math.abs(Math.sin(t * 11)) * 0.4 + motion.pant * (0.18 + Math.abs(Math.sin(t * 7)) * 0.1);
    if (rig.jaw) turnBone(bone(rig.jaw), open * 0.45);
    else if (motion.chew > 0.05) turnBone(bone(rig.head), Math.abs(Math.sin(t * 9)) * 0.08 * motion.chew);

    rig.ears.forEach((chain, side) => {
      const flick = side === 0 ? motion.ear : 0;
      const sign = side === 0 ? 1 : -1;
      chain.forEach((k, i) => turnBone(bone(k), (still ? 0 : -motion.walk * Math.abs(Math.sin(motion.phase)) * 0.12) / chain.length, 0, (sign * flick * 0.3 + sign * motion.shake * Math.sin(t * 24) * 0.4) / chain.length * (i + 1) * 0.5));
    });

    const wagSpeed = species === 'dog' ? 9 : 2.2;
    rig.tail.forEach((k, i) => {
      const wag = still ? 0 : Math.sin(t * wagSpeed * (0.45 + s.wag * 0.55) - i * (species === 'cat' ? 0.55 : 0.28)) * s.wag * (species === 'dog' ? 0.2 : 0.14);
      turnBone(bone(k), i === 0 ? -s.tail * 0.5 : 0, wag + s.curl * (2.2 / rig.tail.length), 0);
    });

    parts.legs.forEach((leg) => {
      const r = rig.legs[leg.id];
      let hip = s[leg.id];
      let knee = s[`${leg.id}k`];
      if (motion.walk > 0.001 && !still) {
        const offset = leg.id === 'fl' || leg.id === 'br' ? 0 : Math.PI;
        const swing = Math.sin(motion.phase + offset);
        hip += swing * (0.36 + motion.speed * 0.1) * motion.walk;
        knee += Math.max(0, Math.cos(motion.phase + offset)) * 0.7 * motion.walk * (leg.front ? 1 : -0.8);
      }
      if (leg.id === 'fr' && motion.pawWork > 0.001 && !still) hip += Math.sin(t * 11) * 0.22 * motion.pawWork;
      turnBone(bone(r.hip), hip);
      turnBone(bone(r.knee), knee);
      /* hind paws stay flat when the leg folds */
      if (r.ankle) turnBone(bone(r.ankle), (leg.front ? -knee * 0.5 : -knee * 0.75) + s[`${leg.id}a`]);
    });

    /* stand whatever is lowest on the floor */
    root.updateMatrixWorld(true);
    let min = Infinity;
    contacts().forEach((c) => {
      c.getWorldPosition(v);
      root.worldToLocal(v);
      min = Math.min(min, v.y);
    });
    const bob = still ? 0 : Math.abs(Math.sin(motion.phase)) * 0.03 * motion.walk;
    holder.position.y = -min + bob;
    holder.updateMatrixWorld(true);
  }

  /* ------------------------------------------------------- the pet */
  const scale = SIZES[config.size] || 1;
  root.scale.setScalar(scale);
  const base = config.color || rig.breed.color;

  const pet = {
    root,
    rig: holder,
    species,
    breed: { ...rig.breed, model: true },
    dims,
    scale,
    colors: { base, light: mix(base, '#fffaf2', 0.6), dark: mix(base, '#17100e', 0.5) },
    config,
    parts,
    torsoPath,
    torsoRadii,
    isModel: true,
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
    moving(amount, speed, dt) {
      motion.walk = damp(motion.walk, amount, 9, dt);
      motion.speed = speed;
      motion.phase += dt * (5 + speed * 3.8) * (amount > 0.05 ? 1 : 0.3) * (0.62 / Math.sqrt(Math.max(LEG, 0.25)));
    },
    chew(x) {
      motion.chewT = x;
    },
    pant(x) {
      motion.pantT = x;
    },
    shake(x) {
      motion.shakeT = x;
    },
    work(x) {
      motion.pawT = x;
    },
    reset() {
      motion.chewT = motion.pantT = motion.shakeT = motion.pawT = 0;
      motion.lookAt = null;
    },
    look(point) {
      motion.lookAt = point ? (motion.lookAt || V()).copy(point) : null;
    },
    measure(name, extra) {
      const saved = { ...state };
      const keep = { walk: motion.walk, shake: motion.shake, track: motion.headTrack, tilt: motion.trackTilt, pos: root.position.clone(), rot: root.rotation.y };
      motion.walk = motion.shake = motion.headTrack = motion.trackTilt = 0;
      root.position.set(0, 0, 0);
      root.rotation.y = 0;
      apply(resolve(name, extra), 0, true);
      const mouth = mouthPoint.getWorldPosition(V());
      root.position.copy(keep.pos);
      root.rotation.y = keep.rot;
      Object.assign(motion, { walk: keep.walk, shake: keep.shake, headTrack: keep.track, trackTilt: keep.tilt });
      apply(saved, 0, true);
      return mouth;
    },
    update(dt, t) {
      const speed = ['sleep', 'sit', 'lie', 'content'].includes(poseName) ? 4 : 7.5;
      for (const k in target) if (typeof target[k] === 'number') state[k] = damp(state[k] ?? target[k], target[k], speed, dt);
      motion.nextEar -= dt;
      if (motion.nextEar < 0) {
        motion.earT = 0.35;
        motion.nextEar = rnd(2.5, 7);
      }
      motion.earT = Math.max(0, motion.earT - dt);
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
        track = clamp(Math.atan2(v.x, Math.max(v.z, 0.25)), -0.7, 0.7);
        tilt = clamp((dims.standY + 0.25 - v.y) * 0.12, -0.25, 0.3);
      }
      motion.headTrack = damp(motion.headTrack, track, 5, dt);
      motion.trackTilt = damp(motion.trackTilt, tilt, 5, dt);
      apply(state, t, false);
    },
  };
  /* find the sitting tilt that puts the rump level with the front paws */
  {
    const y = (o) => o.getWorldPosition(v).y;
    let lo = -1.2;
    let hi = 0;
    for (let i = 0; i < 14; i++) {
      sitPitch = (lo + hi) / 2;
      poseName = 'sit';
      apply(resolve('sit'), 0, true);
      const paws = (y(frontSoles[0]) + y(frontSoles[1])) / 2;
      if (y(rump) > paws) hi = sitPitch;
      else lo = sitPitch;
    }
    sitPitch = clamp((lo + hi) / 2, -1.0, -0.15);
  }
  pet.setPose('stand');
  pet.snap();
  apply(state, 0, true);
  /* natural coat: tint stays off until a colour is chosen */
  if (natural) amount.value = 0;
  return pet;
}
