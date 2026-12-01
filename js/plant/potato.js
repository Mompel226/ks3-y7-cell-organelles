/* ============================================================
   potato.js — the plant-cell branch's second picture (11 Nov 2026): one storage cell of a potato (a tuber), cut open,
   with its starch grains (each a separate solid body; about a third of the cell here, see below); iodine solution turns the grains blue-black, as in the game's well B. Units: nanometres.
   Sizes: potato starch grains are oval and the largest of the common starches, up to about 110 µm long (Singh, Singh,
   Kaur, Sodhi & Gill 2003, Food Chemistry 81:219): here 14 to 60 µm. How much of a cell they fill: no measured figure was found; from a potato's starch (15 to
   20 % of its fresh mass) the grains are roughly a tenth to a fifth of a cell's volume, so the cell is no longer drawn
   packed full (the check of the shapes, 11 Nov 2026). The cell is drawn 170 µm across: no
   measured size of a potato storage cell was read, so no size of the cell is stated to pupils (the scale bar shows the
   picture's own scale). The nucleus is 6 µm, as in the leaf's cell. The colours of the iodine test are the game's own
   (js/game/main.js: orange-brown 0xc8701e, blue-black 0x1b1d3a).
   (30 Nov 2026) The step's own words are now on its picture. It opens far: the whole potato plant in a section of
   soil, with sugar on its way from the leaves to the potatoes (whole.js: this cell lies in the middle of one of them).
   A press, "Look inside a potato", takes the camera into that potato, to this cell, where the sugar arrives: molecules
   drawn 7000 times bigger than they are (the picture says so) come through the wall from the cells on one side, move
   between the grains and end at a grain. Each one's way is worked out once against the grains' own shapes: none passes
   through a grain and none leaves the cell (the check: `flowCheck`). A grain's growth is not drawn: it takes weeks, and
   a growth that could be seen in seconds would have to stop for no reason (the standard: "a model is true to its end").
   How sucrose passes from cell to cell in a tuber (through plasmodesmata: Viola et al. 2001, Plant Cell 13:385) is in
   no line of this step, so no pore is drawn or named: a molecule drawn 7000 times bigger is far wider than one.
   ============================================================ */
import * as THREE from '../vendor/three/build/three.module.min.js?v=0.185.1';
import { magicStandard, PAL } from '../world/magic.js?v=202612011753';
import { smooth, disposeGroup, halo } from '../ib/stage.js?v=202612011753';
import { makeWhole, CM } from './whole.js?v=202612011753';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const S = { cell: 170000, wall: 400, grainMin: 10000, grainMax: 60000, nucleus: 6000 };

export const SUGX = 7000;      /* a sucrose molecule (about 1 nm long) is drawn this many times bigger: its two rings are then seen (the leaf's films draw theirs 3000 times bigger; the picture says the number: text.js POTNOTE) */

export async function build(stage, kit = {}) {
  const R = rng(21), g = new THREE.Group(); g.name = 'potato';
  const cut = new THREE.Plane(V(0, 0, -1), 0);          /* the front half of the cell is away: z ≤ 0 is kept */
  /* a storage cell: a many-sided ball, its sides pressed flat by the cells round it */
  const body = new THREE.IcosahedronGeometry(1, 5);
  const faces = Array.from({ length: 14 }, () => { const u = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - u * u); return V(s * Math.cos(a), u, s * Math.sin(a)); });
  const shape = v => { let k = 1; faces.forEach(f => { const d = v.dot(f); if (d > 0.8) k = Math.min(k, 0.8 / d + 0.03 * (1 - 0.8 / d) * 6); }); return k; };
  { const P = body.attributes.position, v = V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const k = shape(v) * S.cell / 2; P.setXYZ(i, v.x * k, v.y * k * 0.94, v.z * k); } body.computeVertexNormals(); }
  const wallMat = magicStandard({ color: 0xe8dca8, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, roughness: 0.6, clippingPlanes: [cut] }, { rim: 0xfff6d0, rimK: 1.1 });
  const wall = new THREE.Mesh(body, wallMat); wall.renderOrder = 3; g.add(wall);
  /* its cut edge, a pale line; and the liquid of the cell where it is cut (it takes the colour of the iodine solution) */
  const edgePts = []; for (let i = 0; i < 180; i++) { const a = i / 180 * 6.2832, v = V(Math.cos(a), Math.sin(a), 0), k = shape(v) * S.cell / 2; edgePts.push(V(v.x * k, v.y * k * 0.94, 0)); }
  const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(edgePts), new THREE.LineBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0.95 })); edge.renderOrder = 6; g.add(edge);
  const liquidMat = new THREE.MeshBasicMaterial({ color: 0x5a6fae, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  const liquid = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(edgePts.map(p => new THREE.Vector2(p.x, p.y))), 1), liquidMat); liquid.renderOrder = 1; liquid.position.z = -62000; liquid.scale.set(0.76, 0.76, 1); g.add(liquid);
  /* the cells round it, pale: a potato is made of many such cells */
  const nbMat = magicStandard({ color: 0xd9cc98, transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.7 }, { rim: 0xfff6d0, rimK: 0.7 });
  const NBP = [[-1.02, 0.1, -0.2], [1.0, -0.12, -0.25], [0.1, 1.0, -0.3], [-0.15, -0.99, -0.3], [-0.7, 0.72, -0.9], [0.72, 0.7, -0.9], [0, 0, -1.2]];
  NBP.forEach((p, i) => {
    const m = new THREE.Mesh(body, nbMat); m.position.set(p[0] * S.cell * 0.97, p[1] * S.cell * 0.92, p[2] * S.cell * 0.8); m.rotation.set(i * 1.3, i * 2.1, i * 0.7); m.renderOrder = 0; g.add(m); });
  /* starch grains: ovals, 14 to 66 µm long, each whole, behind the cut */
  const grains = [];
  const inside = (p, r) => { const v = p.clone(); v.y /= 0.94; const L = v.length(); if (L < 1) return true; return L + r * 1.02 < shape(v.clone().normalize()) * S.cell / 2 - S.wall - 800; };
  /* an egg-shaped grain as three balls that cover it, so that two grains can lie side by side and never one in another */
  const balls = G => [[-0.5, 0.6], [0.05, 0.82], [0.55, 0.62]].map(([x, k]) => ({ c: V(x * G.r, 0, 0).applyQuaternion(G.q).add(G.p), r: k * G.r * 0.99 }));
  const apart = (A, B) => Math.min(...balls(A).flatMap(a => balls(B).map(b => a.c.distanceTo(b.c) / (a.r + b.r))));
  for (let i = 0; i < 90000 && grains.length < 64; i++) {
    /* a few large grains, more of middle size, many small ones (Singh et al. 2003: 5 to 100 µm, most of them small) */
    const big = i < 3000 && grains.length < 6, mid = !big && i < 20000 && grains.length < 24, r = (big ? 19000 + R() * 11000 : mid ? 11000 + R() * 6500 : 5200 + R() * 4500), p = V((R() * 2 - 1) * 80000, (R() * 2 - 1) * 78000, -r * 0.72 - 900 - R() * R() * 70000);
    if (!inside(p, r)) continue;
    const G = { p, r, s: V(r, r * (0.72 + R() * 0.08), r * (0.66 + R() * 0.1)), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 0.5, R() * 0.5, R() * 3.1)) };
    if (grains.some(o => o.p.distanceTo(p) < (r + o.r) * 1.25 && apart(G, o) < 1.03)) continue;      /* each grain is a separate solid body: none touches into another */
    grains.push(G);
  }
  const grainMat = magicStandard({ color: 0xe9e3cf, vertexColors: true, roughness: 0.5, emissive: 0x4a4636, emissiveIntensity: 0.22 }, { rim: 0xffffff, rimK: 0.35 });
  /* a potato's starch grains are egg-shaped: one end broader (Singh et al. 2003: oval and irregular) */
  const egg = new THREE.SphereGeometry(1, 72, 44); { const P = egg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), k = 1 + 0.2 * x; P.setXYZ(i, x, P.getY(i) * k, P.getZ(i) * k); } egg.computeVertexNormals();
    /* a potato's grain grows in layers round a point near its narrow end (the hilum): faint rings (Evert, Esau's Plant
       Anatomy, 3rd ed.; the second check of the shapes, 11 Nov 2026) */
    const C = new Float32Array(P.count * 3), h = V(-0.72, 0.12, 0.3), v = V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const c = 0.93 + 0.07 * Math.cos(v.distanceTo(h) * 6.2832 / 0.2); C[3 * i] = C[3 * i + 1] = C[3 * i + 2] = c; }
    egg.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
  const gm = new THREE.InstancedMesh(egg, grainMat, grains.length), o = new THREE.Object3D();
  grains.forEach((G, i) => { o.position.copy(G.p); o.quaternion.copy(G.q); o.scale.copy(G.s); o.updateMatrix(); gm.setMatrixAt(i, o.matrix); }); gm.frustumCulled = false; g.add(gm);
  /* the cells round it hold starch grains too: faint, as those cells are */
  { const fm = magicStandard({ color: 0xe9e3cf, transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.6 }, { rim: 0xffffff, rimK: 0.3 }), far = [];
    NBP.forEach(q => { const c = V(q[0] * S.cell * 0.97, q[1] * S.cell * 0.92, q[2] * S.cell * 0.8); for (let i = 0; i < 300 && far.filter(f => f.c === q).length < 9; i++) { const r = 9000 + R() * 15000, pp = c.clone().add(V((R() * 2 - 1), (R() * 2 - 1), (R() * 2 - 1)).multiplyScalar(S.cell * 0.3)); if (far.some(f => f.p.distanceTo(pp) < f.r + r)) continue; far.push({ c: q, p: pp, r, e: new THREE.Euler(R() * 3, R() * 3, R() * 3) }); } });
    const fmesh = new THREE.InstancedMesh(egg, fm, far.length); far.forEach((f, i) => { o.position.copy(f.p); o.rotation.copy(f.e); o.scale.set(f.r, f.r * 0.76, f.r * 0.7); o.updateMatrix(); fmesh.setMatrixAt(i, o.matrix); }); fmesh.frustumCulled = false; fmesh.renderOrder = 0; g.add(fmesh); }
  /* its nucleus, between the grains (6 µm: small beside them) */
  const NP = (() => { for (let i = 0; i < 4000; i++) { const p = V((R() * 2 - 1) * 60000, (R() * 2 - 1) * 60000, -3200 - R() * 2500); if (inside(p, 4000) && !grains.some(G => G.p.distanceTo(p) < G.r + 4200)) return p; } return V(0, 0, -3200); })();
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(S.nucleus / 2, 28, 20), magicStandard({ color: PAL.nucleus, roughness: 0.4, emissive: 0x1a1250, emissiveIntensity: 0.6 }, { rim: PAL.envelope, rimK: 1 })); nucleus.position.copy(NP); g.add(nucleus);

  /* ---- the whole plant round this cell (whole.js) ---- */
  /* (tight: a picture about as high as it is wide, a phone's or a tablet's (an iPad on its side: 635 to 770 px wide). The
     far view then has the phone's arrangement: the plant a little to the left, the button on the right of its potato,
     the stem's name on the right stem, the potato's name on the lowest potato. 30 Nov 2026: at 1024 x 700 the laptop's
     arrangement put the potato's name and the button on the potatoes) */
  const FAST = !!kit.FAST, narrow = stage.W < 560, tab = !!kit.tab /* (a tablet's picture: view.js tabPic) */, tight = narrow || tab, whole = makeWhole({ rng, FAST, narrow: tight, tab }); g.add(whole.group);

  /* ---- sugar arrives in the cell ---- */
  const RS = rng(4321), allBalls = grains.map(balls);
  const free = (p, m) => p.z < -1400 && inside(p, m) && !allBalls.some(Bs => Bs.some(b => b.c.distanceToSquared(p) < (b.r + m) * (b.r + m)));
  const toGrain = (p, gi) => { let best = null, d = 1e30; allBalls[gi].forEach(b => { const k = b.c.distanceTo(p) - b.r; if (k < d) { d = k; best = b; } }); return { d, b: best }; };
  const unit = () => { for (;;) { const v = V(RS() * 2 - 1, RS() * 2 - 1, RS() * 2 - 1), l = v.length(); if (l > 0.05 && l < 1) return v.multiplyScalar(1 / l); } };
  const STEP = 2300, ROOM = 2700, SUGN = 12, ways = [];
  for (let tries = 0; tries < 6000 && ways.length < SUGN; tries++) {
    /* it comes from the cells on the left (one side: where the potato's own phloem is nearest) */
    const u = V(-0.5 - RS() * 0.5, (RS() * 2 - 1) * 0.8, -0.06 - RS() * 0.42).normalize(), k = shape(u) * S.cell / 2, wallP = V(u.x * k, u.y * k * 0.94, u.z * k);
    const out = wallP.clone().multiplyScalar(1.1), inP = wallP.clone().multiplyScalar(1 - (S.wall + 4400) / k); if (!free(inP, ROOM)) continue;
    /* its grain: one that is near the front, where it is seen, and not far from where it came in */
    const near = grains.map((G, n) => ({ n, d: G.p.distanceTo(inP) })).filter(o => grains[o.n].p.z > -52000 && o.d < 95000 && ways.filter(w => w.gi === o.n).length < 2).sort((a, b) => a.d - b.d).slice(0, 7); if (!near.length) continue;
    const gi = near[Math.floor(RS() * near.length)].n, pts = [out, wallP, inP]; let p = inP.clone(), dir = u.clone().multiplyScalar(-1), ok = false;
    for (let n = 0; n < 420; n++) {
      const tg = toGrain(p, gi); if (tg.d < STEP * 1.25) { pts.push(p.clone().add(tg.b.c.clone().sub(p).normalize().multiplyScalar(Math.max(0, tg.d - 250)))); ok = true; break; }
      const want = tg.b.c.clone().sub(p).normalize(); let q = null;
      for (let a = 0; a < 16 && !q; a++) { const c = dir.clone().multiplyScalar(0.5).addScaledVector(want, a < 12 ? 0.42 : 0.1).addScaledVector(unit(), a < 6 ? 0.62 : 1.1).normalize(), z = p.clone().addScaledVector(c, STEP); if (free(z, ROOM)) { q = z; dir = c; } }
      if (!q) break; p = q; pts.push(p.clone());
    }
    if (!ok || pts.length < 9) continue;
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = cv.getSpacedPoints(Math.max(24, Math.round(cv.getLength() / 900))), len = [0];
    for (let n = 1; n < P.length; n++) len.push(len[n - 1] + P[n].distanceTo(P[n - 1]));
    ways.push({ gi, raw: pts, P, len, L: len[len.length - 1], end: P[P.length - 1], ph: 0 });
  }
  /* (the one that is followed: a way that is easy to see, in front and of middle length) */
  /* (a phone: one that is low in the cell, where its name has room under it: higher up, the small map and the cell's
     own names leave none, and the name stood far below with a line across another name's line) */
  const lowOf = w => w.P.reduce((a, p) => a + p.y, 0) / w.P.length, /* (and one whose way is seen from the side, not end on: a still's arrow along a way that came towards the reader was a stub) */
    flat = w => Math.hypot(w.end.x - w.raw[0].x, w.end.y - w.raw[0].y), score = w => Math.abs(w.L - 60000) + Math.abs(w.end.z + 9000) * 2 - flat(w) * 1.5 + (narrow ? (lowOf(w) + 70000) * 2 : 0);
  ways.sort((a, b) => score(a) - score(b));
  const SPEED = 8200, PAUSE = 2.6; ways.forEach((w, n) => { w.T = w.L / SPEED; w.per = w.T + (n ? PAUSE + RS() * 3 : 1.3);      /* (the followed one sets off again soon: its name is then on show most of the time) */ w.ph = n ? RS() * w.per : 0; });
  const sugarMat = new THREE.MeshBasicMaterial({ color: 0xffd56a }), edgeMat = new THREE.MeshBasicMaterial({ color: 0x241a3a }), tokens = new THREE.Group(); g.add(tokens);
  /* a sucrose molecule in outline, as the game draws glucose (a ring of six): a ring of six joined to a ring of five.
     Each ring has a dark edge behind it, so that it is seen on a pale grain as on the dark liquid */
  const TR = 0.085, tokGeo = [new THREE.TorusGeometry(0.25 * SUGX, TR * SUGX, 6, 6), new THREE.TorusGeometry(0.2 * SUGX, TR * SUGX, 6, 5), new THREE.SphereGeometry(0.09 * SUGX, 8, 6)];
  const edgeGeo = [new THREE.TorusGeometry(0.25 * SUGX, TR * 1.7 * SUGX, 6, 6), new THREE.TorusGeometry(0.2 * SUGX, TR * 1.7 * SUGX, 6, 5), new THREE.SphereGeometry(0.14 * SUGX, 8, 6)];
  const glowOf = (size, op) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: 0xffd56a, transparent: true, depthWrite: false, opacity: op, blending: THREE.AdditiveBlending })); sp.scale.setScalar(size); sp.renderOrder = 9; return sp; };
  ways.forEach(w => {
    const t = new THREE.Group(), X = [-0.28 * SUGX, 0.33 * SUGX, 0.045 * SUGX];
    edgeGeo.forEach((G, n) => { const m = new THREE.Mesh(G, edgeMat); m.position.set(X[n], 0, -0.05 * SUGX); t.add(m); });
    tokGeo.forEach((G, n) => { const m = new THREE.Mesh(G, sugarMat); m.position.x = X[n]; t.add(m); });
    w.glow = glowOf(1.9 * SUGX, 0.5); t.add(w.glow); tokens.add(t); w.tok = t;
    /* where it joins its grain: a light on the grain's surface, for a moment */
    w.join = glowOf(2.2 * SUGX, 0); w.join.position.copy(w.end); tokens.add(w.join);
  });
  const alongW = (w, s, out) => { s = Math.max(0, Math.min(w.L, s)); let i = 1; while (i < w.len.length - 1 && w.len[i] < s) i++; const a = w.len[i - 1], b = w.len[i]; return out.copy(w.P[i - 1]).lerp(w.P[i], b > a ? (s - a) / (b - a) : 0); };
  const flow = { t: 0, on: 0, hero: V(), heroOn: false }, tv = V();
  /* a still holds the moment at which the followed molecule has just come through the wall: its arrow then runs from
     the molecule, at the wall, to its grain (with the molecule in the middle of its way, the arrow's head lay on it
     and the arrow began inside the cell: the science read) */
  const STILL_T = ways.length ? Math.min(ways[0].T * 0.3, (ways[0].raw[0].distanceTo(ways[0].raw[2]) + 1500) / SPEED) : 0;
  function flowFrame(t, on) {
    tokens.visible = on > 0.01; flow.on = on; flow.heroOn = false; if (!tokens.visible) return; flow.t = t;
    ways.forEach((w, n) => {
      const c = ((t + w.ph) % w.per + w.per) % w.per, going = c < w.T, s = going ? c * SPEED : w.L, after = c - w.T;
      alongW(w, s, tv); w.tok.position.copy(tv); w.tok.rotation.z = 0.4 + n * 1.7 + t * (0.5 + (n % 3) * 0.2);
      /* it comes into view outside the wall, and is gone into its grain at the end */
      const a = going ? smooth(0, 4200, s) * (1 - smooth(w.L - 3200, w.L - 300, s)) : 0;
      w.tok.visible = a > 0.02; w.tok.scale.setScalar(Math.max(0.001, a)); w.glow.material.opacity = 0.5 * a * on;
      w.join.material.opacity = going ? 0.95 * smooth(w.L - 3200, w.L, s) * on : 0.95 * (1 - smooth(0, 1.5, after)) * on; w.join.scale.setScalar((2.2 + (going ? 0 : 2 * smooth(0, 1.5, after))) * SUGX);
      if (n === 0) { flow.hero.copy(tv); flow.heroOn = a > 0.85 && on > 0.9; }
    });
    sugarMat.opacity = edgeMat.opacity = on; sugarMat.transparent = edgeMat.transparent = on < 1;
  }
  /* is every molecule where it may be? each way, point by point: inside the cell (after the wall), in no grain, and
     ending on its own grain's surface (tools/plant-check.mjs) */
  const flowCheck = () => ({ ways: ways.length, inGrain: ways.reduce((a, w) => a + w.P.slice(0, -2).filter(p => allBalls.some(Bs => Bs.some(b => b.c.distanceTo(p) < b.r - 150))).length, 0),
    outside: ways.reduce((a, w) => a + w.P.filter((p, n) => w.len[n] > w.raw[0].distanceTo(w.raw[2]) + 2500 && !inside(p, 0)).length, 0),
    endGap: Math.max(...ways.map(w => Math.abs(toGrain(w.end, w.gi).d))), fromLeft: ways.every(w => w.raw[0].x < 0), grains: new Set(ways.map(w => w.gi)).size, heroLen: ways.length ? Math.round(ways[0].L) : 0 });

  const knobs = { cam: 1, far: 1, sug: 1, iod: 0 };
  const WHITE = new THREE.Color(0xe9e3cf), BLUE = new THREE.Color(0x1b1d3a), E0 = new THREE.Color(0x4a4636), E1 = new THREE.Color(0x0a0c22), L0 = new THREE.Color(0x5a6fae), L1 = new THREE.Color(0xc8701e);
  let tZero = null; const state = { far: 1, sug: 1 };
  function draw(K, t) {
    /* the iodine solution spreads through the liquid first (orange-brown); then the grains turn blue-black */
    const a = smooth(0, 0.45, K.iod), b = smooth(0.3, 1, K.iod);
    liquidMat.color.copy(L0).lerp(L1, a); liquidMat.opacity = 0.16 + 0.2 * a;
    grainMat.color.copy(WHITE).lerp(BLUE, b); grainMat.emissive.copy(E0).lerp(E1, b);
    grainMat.userData.u.uRim.value.set(0xffffff).lerp(new THREE.Color(0x6a70c8), b);
    /* from the plant into one potato: its front is cut away as the camera comes near, then its flesh is seen to be
       cells, and the flesh in front of this cell goes */
    const far = K.far == null ? 0 : K.far, zoom = 1 - far; state.far = far; state.sug = K.sug || 0;
    whole.frame(t, far, zoom); whole.cut(smooth(0.06, 0.24, zoom), far > 0 ? 1 - smooth(0.88, 0.985, zoom) : 0);
    /* the sugar in the cell: from the moment the cell is in view (the followed molecule starts at the wall then) */
    const on = (K.sug || 0) * (1 - smooth(0.005, 0.06, far));
    if (on > 0.01) { if (tZero == null) tZero = t; } else tZero = null;
    flowFrame(FAST ? STILL_T : t - (tZero || t), on);
  }
  const D = (x, y, z) => V(x, y, z).normalize();
  const views = [{ at: V(0, 0, -20000), dist: 420000, dir: D(0.12, 0.08, 1), up: V(0, 1, 0), fit: { pts: [[S.cell * 0.55, S.cell * 0.52, 5000]], min: 300000 } }, whole.view];
  const front = grains.slice().sort((a, b) => b.p.z - a.p.z);
  /* a grain's name stands outside the cell, its line ending on a grain near the cell's right edge (no name on the grains) */
  const edgeGrains = grains.filter(G => G.p.z > -40000).sort((a, b) => (b.p.x + b.s.x) - (a.p.x + a.s.x)).slice(0, 4), edgePt = G => G.p.clone().add(V(G.s.x * 0.86, 0, G.s.z * 0.5));
  const labels = {
    cell: { html: 'one cell of a potato', htmlT: 'one cell<br>of a potato' /* (a tablet's picture: on one line it had no room on the cell's left and lay on the cell, over its grains) */, side: 'l', pts: () => [edgePts[86], edgePts[96], edgePts[78]] },
    wall: { html: 'cell wall', side: 'r', pts: () => [edgePts[8], edgePts[170], edgePts[18]] },
    grain: { html: 'a starch grain', nm: 'potgrain', side: 'r', pts: () => edgeGrains.map(edgePt) },
    grain2: { html: 'starch: blue-black with iodine solution', htmlN: 'starch: blue-black', side: 'r', pts: () => edgeGrains.map(edgePt) },
    nucleus: { html: 'nucleus', side: 'l', pts: () => [NP.clone().add(V(-S.nucleus / 2 + 300, 0, 0))] },
    /* the far view: the plant's parts (a name with a course's word: text.js NAMES) */
    leafF: { html: 'a leaf', nm: 'potleaf', side: 'l', through: true, pts: () => whole.at.leaf() },
    /* (the stolon's name before the stem's: where there is room for one of them only, a phone, it is the stolon's) */
    stolonF: { html: 'a stem under the ground', htmlN: 'a stem under<br>the ground', htmlM: 'a stem under<br>the ground', side: 'l', through: true, pts: () => whole.at.stolon() },
    stemF: { html: 'stem', nm: 'potstem', side: tight ? 'r' : 'l', through: true, pts: () => whole.at.stem() },
    tuberF: { html: 'a potato', nm: 'potsink', side: 'l', through: true, pts: () => whole.at.tuber() },
    rootF: { html: 'roots', side: tab ? 'r' : 'l', through: true, pts: () => whole.at.root() }
  };
  const hots = { drop: () => V(0, S.cell * 0.36, 0), tuber: () => whole.at.hot() };
  const CELLN = { cell: 1, grain: 1, wall: 1, nucleus: 2 };
  const steps = [
    /* (the stolon's name is a main name, on a phone too: without it the potatoes hung on unnamed pale strands beside the roots: the science read) */
    { id: 'potato', phases: [], labs: { leafF: 1, stolonF: 1, tuberF: 1, stemF: 1, rootF: 2 },
      /* (a phone: the same words on two lines, on the right of the potato: under it the button covered the other potatoes) */
      press: { all: [{ id: 'inside', label: 'Look inside a potato', labelN: 'Look inside <br>a potato', at: 'tuber', side: tight ? 'r' : 'b', to: { cam: 0, far: 0 }, ms: 5600, labs: CELLN }] }, end: { cam: 0, far: 0, sug: 1 }, endLabs: CELLN },
    { id: 'iodine', phases: [{ to: { sug: 0 }, ms: 500 }], labs: { grain: 1 }, press: { all: [{ id: 'iodine', label: 'Add iodine solution', at: 'drop', side: 'c', to: { iod: 1 }, ms: 3200, labs: { grain2: 1 } }] }, end: { iod: 1, sug: 0 }, endLabs: { grain2: 1 } }
  ];
  /* the molecule that is followed, for its name (view.js: the name rides on it; a still has an arrow along its way).
     word: which name (text.js NAMES); far: the dot on its way down the plant; near: the molecule in the cell */
  const rider = () => state.far > 0.97 ? (FAST || whole.now.heroOn ? { hero: whole.now.hero, word: 'potsugar', way: whole.way(), pref: 'r' } : null)
    : state.far < 0.01 && state.sug > 0.97 && ways.length && (FAST || flow.heroOn) ? { hero: flow.hero, word: 'potsugar', way: ways[0].P.filter((_, n) => ways[0].len[n] >= STILL_T * SPEED && n % 2 === 0).concat([ways[0].end]), pref: narrow ? 'd' : 'u' } : null;
  /* what the picture's dots are, said on the picture (text.js POTNOTE): far, near, or nothing (the iodine step) */
  const note = () => state.far > 0.97 ? 'far' : state.far < 0.01 && state.sug > 0.97 ? 'near' : '';
  /* near: a small map of the plant, with a ring round the potato that this cell is in */
  const inset = () => state.far < 0.01 ? { svg: whole.mini(stage.W < 560 ? 62 : 96), name: 'inside this potato' } : null;
  /* nothing may cover the followed molecule's way: the names keep off the sugar */
  const measure = () => ({ cell: 2 * Math.max(...edgePts.map(p => Math.abs(p.x))), grainMin: Math.min(...grains.map(G => 2 * G.s.x)), grainMax: Math.max(...grains.map(G => 2 * G.s.x)), grains: grains.length, grainShare: grains.reduce((a, G) => a + 4 / 3 * Math.PI * G.s.x * G.s.y * G.s.z, 0) / (0.5 * 4 / 3 * Math.PI * Math.pow(S.cell / 2 * 0.9, 3)), grainApart: Math.min(...grains.flatMap((A, i) => grains.slice(i + 1).map(B => apart(A, B)))), nucleus: 2 * nucleus.geometry.parameters.radius });
  return { group: g, knobs, views, steps, labels, hots, draw, measure, rider, note, inset, turn: true, sizes: { grains: grains.map(G => Math.round(G.s.x * 2)), nucleus: S.nucleus },
    /* (the checks: where the dots of the far view and the molecules of the cell are; tools/plant-check.mjs) */
    whole: { check: () => whole.check(), now: () => ({ far: state.far, heroOn: whole.now.heroOn, t: whole.now.t }), cm: CM }, flow: { check: flowCheck, now: () => ({ on: flow.on, heroOn: flow.heroOn, t: flow.t, shown: ways.filter(w => w.tok.visible).length }) },
    dispose() { disposeGroup(g); } };
}
