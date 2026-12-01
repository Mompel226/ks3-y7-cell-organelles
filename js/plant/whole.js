/* ============================================================
   whole.js — the potato step's far view (30 Nov 2026): the whole potato plant in a section of soil, at its true size,
   and the sugar's way from the leaves to the potatoes. The step's first sentence is "Sugar from the leaves moves
   through the plant to the potatoes, under the ground": until today its picture was one cell of a potato, with no
   plant, no leaf and nothing that moved (memory teach-on-the-picture; docs/PICTURE-STANDARD.md C: "Show the mechanism,
   not the label"). js/plant/potato.js builds this round its cell: the cell lies in the middle of one potato, so the
   camera can go from the plant into that potato, to that cell. Units: nanometres (CM = one centimetre).
   The plant (Solanum tuberosum), drawn from its botany and from no photograph:
   - several stems from one planted piece, about half a metre tall; leaves compound (a stalk with three pairs of
     leaflets and one at its end), set in a spiral up the stem;
   - under the ground the stem is pale; from it grow thin roots and a few thicker pale stems that run sideways
     (stolons). A potato is the swollen END of such a stem: a tuber, never a root (text.js FACT says so to the pupil),
     so every potato here hangs at the end of its own stolon and no potato is on a root;
   - the soil is cut just behind the plant, as a section, so that the parts under the ground are seen: every root,
     stolon and potato lies in front of the cut face (W.soilFace), none in the soil behind it.
   The sugar: dots that go from a leaflet down its leaf's stalk, down the stem and along a stolon into a potato. Each
   dot keeps to the middle of what carries it (the check measures that: `check`), and the stream never stops while the
   step waits (the standard: "a process that never stops never stands still"). The way is drawn as a pale strand
   inside the stem, between its middle and its skin (where a stem's phloem is): with a course on it is named the phloem. A dot is no molecule (a sucrose molecule is about a
   nanometre long): the picture says so (text.js POTNOTE). The speed is not the real one (phloem sap moves about a
   metre in an hour): no number is given to the pupil.
   What is drawn depends on the time alone, so a still (Reduce motion) is a time held.
   ============================================================ */
import * as THREE from '../vendor/three/build/three.module.min.js?v=0.185.1';
import { magicStandard } from '../world/magic.js?v=202612011753';
import { halo, smooth } from '../ib/stage.js?v=202612011753';

export const CM = 1e7;
/* sizes, in centimetres: a plant of about 50 cm; potatoes 3 to 7 cm long; the ground 10 cm above the middle of the
   potato that the camera enters */
export const W = { ground: 10, stemR: 0.6, stalkR: 0.26, stolonR: 0.36, rootR: 0.12, strandR: 0.11, dot: 0.34, speed: 9, soilFace: -3.4 };
export const TUBERS = [
  { c: [0, 0, 0], r: [3.6, 2.6, 2.5], hero: true },
  { c: [-31, -1.4, 0.6], r: [3.1, 2.3, 2.2] },
  { c: [-17.2, -10.6, 0.4], r: [2.4, 1.9, 1.8] },
  { c: [-24.4, -8.6, 0.2], r: [1.5, 1.2, 1.2] }
];

export function makeWhole({ rng, FAST = false, narrow = false, tab = false }) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (x, y, z) => V(x * CM, y * CM, z * CM);
  const R = rng(77), g = new THREE.Group(), body = new THREE.Group(); g.name = 'whole'; g.add(body);
  const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => C(p[0], p[1], p[2])), false, 'centripetal');
  const GY = W.ground * CM;
  /* green above the ground, pale under it (no light, no chlorophyll) */
  const GREEN = new THREE.Color(0x4f9a52), PALE = new THREE.Color(0xefe7cf), ROOT = new THREE.Color(0xb39a70);
  const tint = (geo, under, over) => { const P = geo.attributes.position, A = new Float32Array(P.count * 3), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { c.copy(under).lerp(over, smooth(GY - 0.6 * CM, GY + 0.9 * CM, P.getY(i))); A[3 * i] = c.r; A[3 * i + 1] = c.g; A[3 * i + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(A, 3)); return geo; };
  const bodyMat = magicStandard({ vertexColors: true, roughness: 0.62 }, { rim: 0xdff5c8, rimK: 0.35 });
  const tube = (cv, r, seg, under = PALE, over = GREEN) => { const m = new THREE.Mesh(tint(new THREE.TubeGeometry(cv, seg, r * CM, 8, false), under, over), bodyMat); body.add(m); return m; };

  /* ---- the stems: three, from one planted piece ---- */
  const BASE = [-15, 3.4, -1.2];
  const STEMS = [
    curve([BASE, [-15.5, 10, -1.2], [-15.9, 22, -1.0], [-14.6, 36, -0.8], [-13.4, 49, -0.6]]),
    curve([BASE, [-17.6, 10, -1.6], [-22.5, 21, -2.4], [-26.6, 32, -3.0], [-29.4, 42, -3.4]]),
    curve([BASE, [-13.2, 10, -1.9], [-8.8, 20, -3.2], [-5.2, 30, -4.2], [-2.8, 39, -4.8]])
  ];
  STEMS.forEach((cv, i) => tube(cv, W.stemR * (i ? 0.84 : 1), 48));

  /* ---- the leaves: compound, in a spiral up each stem ---- */
  /* one leaflet, from its base (0) to its tip (1) along x: egg-shaped, pointed, folded a little along its midrib */
  const leafGeo = (() => { const NU = 14, NV = 6, P = [], Cc = [], I = [], dark = new THREE.Color(0x2f7f3c), rib = new THREE.Color(0x86c46a), c = new THREE.Color();
    for (let i = 0; i <= NU; i++) { const u = i / NU, w = 0.31 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * (1 - 0.25 * u);
      for (let j = -NV; j <= NV; j++) { const v = j / NV; P.push(u, v * w, -0.2 * Math.abs(v) * w - 0.1 * u * u + 0.035 * Math.sin(u * 9) * Math.abs(v)); c.copy(rib).lerp(dark, Math.min(1, Math.abs(v) * 2.6 + 0.12)); Cc.push(c.r, c.g, c.b); } }
    const n = 2 * NV + 1; for (let i = 0; i < NU; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); G.setIndex(I); G.computeVertexNormals(); return G; })();
  const leafMat = magicStandard({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55 }, { rim: 0xe6ffc4, rimK: 0.3 });
  const leaflets = [], LEAVES = [];
  STEMS.forEach((st, si) => {
    const n = si ? 6 : 7;
    for (let k = 0; k < n; k++) {
      const u = 0.42 + k * (si ? 0.11 : 0.092), node = st.getPoint(u), up = st.getTangent(u).normalize();
      /* round the stem by the golden angle; a leaf of the front stem never points straight at the reader or away */
      let a = 0.9 + (k + si * 1.7) * 2.39996; const side = V(Math.cos(a), 0, Math.sin(a) * 0.62).normalize();
      const len = (21 - 8 * (k / (n - 1))) * (si ? 0.9 : 1) * CM;
      const out = side.clone().multiplyScalar(0.84).addScaledVector(up, 0.54).normalize();
      const p1 = node.clone().addScaledVector(out, len * 0.45), p2 = node.clone().addScaledVector(out, len * 0.8).add(V(0, -len * 0.05, 0)), p3 = node.clone().addScaledVector(out, len).add(V(0, -len * 0.16, 0));
      const cv = new THREE.CatmullRomCurve3([node, p1, p2, p3], false, 'centripetal'); tube(cv, W.stalkR, 16, GREEN, GREEN);
      const L = { si, u, node, cv, len, lets: [] }; LEAVES.push(L);
      /* three pairs of leaflets and one at the end, larger towards the end */
      [[1, 0, 0.36], [0.8, 1, 0.32], [0.8, -1, 0.32], [0.59, 1, 0.29], [0.59, -1, 0.29], [0.4, 1, 0.23], [0.4, -1, 0.23]].forEach(([f, sd, sz]) => {
        const at = cv.getPoint(f), T = cv.getTangent(f).normalize(), Up = V(0, 1, 0).addScaledVector(T, -T.y).normalize(), Sd = new THREE.Vector3().crossVectors(T, Up).normalize();
        const dir = sd ? T.clone().multiplyScalar(0.52).addScaledVector(Sd, sd * 0.85).add(V(0, -0.12, 0)).normalize() : T.clone().add(V(0, -0.1, 0)).normalize();
        /* (a blade is held up and turned a little to the reader: flat blades seen from the side would be lines) */
        const face = Up.clone().multiplyScalar(0.62).add(V(0, 0, 0.78)), nrm = face.addScaledVector(dir, -face.dot(dir)).normalize(), acr = new THREE.Vector3().crossVectors(nrm, dir).normalize(), l = sz * len * (0.92 + R() * 0.16);
        const M = new THREE.Matrix4().makeBasis(dir.clone().multiplyScalar(l), acr.multiplyScalar(l), nrm.clone().multiplyScalar(l)).setPosition(at);
        leaflets.push(M); L.lets.push({ at, mid: at.clone().addScaledVector(dir, l * 0.5).addScaledVector(nrm, l * 0.02), f });
      });
    }
  });
  const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, leaflets.length); leaflets.forEach((M, i) => leafMesh.setMatrixAt(i, M)); leafMesh.frustumCulled = false; body.add(leafMesh);

  /* ---- under the ground: the potatoes, each at the end of its own stolon; the roots ---- */
  const tuberMat = magicStandard({ color: 0xcfa96c, roughness: 0.78 }, { rim: 0xffe9c0, rimK: 0.45 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3c, roughness: 0.9 });
  const cutPlane = new THREE.Plane(V(0, 0, -1), 1e12);            /* the potato that is entered is cut from the front (see `cut`) */
  const heroMat = magicStandard({ color: 0xcfa96c, roughness: 0.78, clippingPlanes: [cutPlane] }, { rim: 0xffe9c0, rimK: 0.45 });
  const fleshMat = new THREE.MeshBasicMaterial({ color: 0xecdeae, side: THREE.BackSide, clippingPlanes: [cutPlane] });
  const tubers = TUBERS.map(t => {
    const geo = new THREE.SphereGeometry(1, 40, 28), P = geo.attributes.position, v = V();
    /* a potato is no smooth ball: a few shallow hollows and swells */
    const bumps = Array.from({ length: 7 }, () => ({ d: V(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize(), k: (R() - 0.45) * 0.09 }));
    for (let n = 0; n < P.count; n++) { v.fromBufferAttribute(P, n); let s = 1; bumps.forEach(b => { s += b.k * Math.pow(Math.max(0, v.dot(b.d)), 3); }); P.setXYZ(n, v.x * s * t.r[0] * CM, v.y * s * t.r[1] * CM, v.z * s * t.r[2] * CM); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, t.hero ? heroMat : tuberMat); m.position.set(t.c[0] * CM, t.c[1] * CM, t.c[2] * CM); m.rotation.z = t.hero ? 0 : (R() - 0.5) * 0.5; body.add(m);
    /* (the potato that is entered: cut, its inside is its flesh, one pale colour with no shade, so the cut reads as a flat face) */
    if (t.hero) { const inner = new THREE.Mesh(geo, fleshMat); inner.position.copy(m.position); body.add(inner); }
    /* its eyes (buds), on the side that is seen */
    if (!t.hero) for (let e = 0; e < 5; e++) { const d = V(R() * 1.6 - 0.8, R() * 1.4 - 0.7, 0.75 + R() * 0.25).normalize(), eye = new THREE.Mesh(new THREE.SphereGeometry(0.17 * CM, 10, 8), eyeMat); eye.position.set(d.x * t.r[0] * CM * 0.985, d.y * t.r[1] * CM * 0.985, d.z * t.r[2] * CM * 0.985); eye.scale.set(1.5, 0.8, 0.5); m.add(eye); }
    return { t, m, c: C(t.c[0], t.c[1], t.c[2]) };
  });
  /* each stem bears its own potatoes (the stems of one plant are joined only at the planted piece): a stolon leaves
     its OWN stem under the ground (f: how far up that stem's part under the ground) and ends on its potato (a: where
     on the potato's outline, in degrees). So the sugar of a leaf goes down its own stem and never up another */
  const UG = 0.25;      /* the share of a stem's curve that is under the ground: its second point is at the ground */
  const cm = p => [p.x / CM, p.y / CM, p.z / CM], onTuber = (t, a) => [t.c[0] + t.r[0] * 0.96 * Math.cos(a * Math.PI / 180), t.c[1] + t.r[1] * 0.96 * Math.sin(a * Math.PI / 180), t.c[2]];
  const SDEF = [{ si: 0, f: 0.62, a: 176, mid: [[-10.6, 6.0, -0.4], [-6.4, 2.6, 0.1]] }, { si: 1, f: 0.66, a: 8, mid: [[-21, 5.6, -0.6], [-25, 1.8, 0.3]] },
    { si: 2, f: 0.45, a: 58, mid: [[-12.6, 1.6, -0.9], [-13.2, -4.8, 0.0]] }, { si: 1, f: 0.3, a: 52, mid: [[-18.6, -0.2, -0.9], [-21.4, -4.6, -0.2]] }];
  const STOLONS = SDEF.map((d, i) => curve([cm(STEMS[d.si].getPoint(UG * d.f)), ...d.mid, onTuber(TUBERS[i], d.a)]));
  STOLONS.forEach(cv => tube(cv, W.stolonR, 28, PALE, PALE));
  const ROOTS = [];
  for (let i = 0; i < 19; i++) { const a = -2.9 + i * 0.148 + (R() - 0.5) * 0.08, l = 13 + R() * 10, s = [BASE[0] + (R() - 0.5), BASE[1] - 0.3 + R() * 1.4, BASE[2] - R() * 0.8], e = [s[0] + Math.cos(a) * l, Math.max(-13.5, s[1] + Math.sin(a) * l * 0.62 - 3.4), Math.max(-2.9, s[2] - 0.2 - R() * 1.6)];
    const mid = [(s[0] + e[0]) / 2 + (R() - 0.5) * 3, (s[1] + e[1]) / 2 + 1.2 + R() * 1.6, (s[2] + e[2]) / 2];
    /* (a root keeps clear of every potato: none may seem to carry one) */
    const cv = curve([s, mid, e]); if (cv.getPoints(30).some(q => TUBERS.some(t => Math.hypot((q.x / CM - t.c[0]) / (t.r[0] + 0.9), (q.y / CM - t.c[1]) / (t.r[1] + 0.9)) < 1))) continue;
    ROOTS.push(cv); tube(cv, W.rootR, 20, ROOT, ROOT); }
  /* (one root with a set course, where its name has room beside it: down to the left, between two potatoes and past them) */
  const NAMED = [curve([[BASE[0] - 0.4, BASE[1], BASE[2] - 0.3], [-22, -0.8, -0.8], [-29.4, -6.3, -0.9], [-36.5, -9.8, -1.0]])];
  NAMED.forEach(cv => { ROOTS.push(cv); tube(cv, W.rootR, 26, ROOT, ROOT); });
  /* (the root on the plant's right whose end is lowest: a tablet's name for the roots, clear of the button beside the potato) */
  const RIGHT = ROOTS.filter(cv => cv.getPoint(1).x > BASE[0] * CM).sort((a, b) => a.getPoint(1).y - b.getPoint(1).y)[0] || ROOTS[0];

  /* ---- the sky: day. The leaves make this sugar in the light, and the game's dark blue behind the plant read as night
     (the science read) ---- */
  { const geo = new THREE.PlaneGeometry(1200 * CM, 520 * CM, 1, 16), P = geo.attributes.position, A = new Float32Array(P.count * 3), lo = new THREE.Color(0xbfdcf2), hi = new THREE.Color(0x5f9fd8), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { c.copy(lo).lerp(hi, smooth(-0.42, 0.3, P.getY(i) / (520 * CM))); A[3 * i] = c.r; A[3 * i + 1] = c.g; A[3 * i + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(A, 3));
    const sky = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false, toneMapped: false })); sky.position.set(-15 * CM, 190 * CM, -120 * CM); sky.renderOrder = -5; body.add(sky); }
  /* ---- the soil: a section, cut just behind the plant ---- */
  { const x0 = -130, x1 = 100, y0 = -60, z0 = -70, z1 = W.soilFace, geo = new THREE.BoxGeometry((x1 - x0) * CM, (W.ground - y0) * CM, (z1 - z0) * CM, 90, 30, 1), P = geo.attributes.position, A = new Float32Array(P.count * 3), a = new THREE.Color(0x4b3325), b = new THREE.Color(0x6b4a33), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const k = 0.5 + 0.5 * Math.sin(P.getX(i) / CM * 1.7 + Math.sin(P.getY(i) / CM * 2.3) * 2) * Math.cos(P.getY(i) / CM * 1.3); c.copy(a).lerp(b, k * 0.55 + (P.getY(i) / CM > (W.ground - y0) / 2 - 1.2 ? 0.3 : 0)); A[3 * i] = c.r; A[3 * i + 1] = c.g; A[3 * i + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(A, 3));
    const soil = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false })); soil.position.set((x0 + x1) / 2 * CM, (W.ground + y0) / 2 * CM, (z0 + z1) / 2 * CM); body.add(soil); }

  /* ---- the cut face of the potato that is entered: its flesh, pale; near, the flesh is seen to be cells ---- */
  const capTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#f1e4b4'; x.fillRect(0, 0, 512, 512);
    /* cells as a net of many-sided rooms: points on a shaken grid, each drawn as a pale room with a darker wall (it tiles) */
    const N = 6, S = 512 / N, pt = (i, j) => { const q = rng(((i + N) % N) * 31 + ((j + N) % N) * 57 + 9); return [(i + 0.5 + (q() - 0.5) * 0.5) * S, (j + 0.5 + (q() - 0.5) * 0.5) * S]; };
    const img = x.getImageData(0, 0, 512, 512), D = img.data;
    for (let py = 0; py < 512; py++) for (let px = 0; px < 512; px++) { const gi = Math.floor(px / S), gj = Math.floor(py / S); let d1 = 1e9, d2 = 1e9;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const p = pt(gi + a, gj + b), d = Math.hypot(px - p[0], py - p[1]); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      const wall = 1 - smooth(1.5, 5.5, d2 - d1), o = (py * 512 + px) * 4; D[o] = 241 - 46 * wall; D[o + 1] = 228 - 50 * wall; D[o + 2] = 180 - 52 * wall; D[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const H = TUBERS[0], capMat = new THREE.MeshBasicMaterial({ map: capTex, transparent: true, opacity: 1, depthWrite: false });
  /* (six cells across one tile: a tile is 6 × 170 µm, the size of the cell that potato.js draws) */
  const TILE = 6 * 170000;
  const capGeo = new THREE.CircleGeometry(1, 64); { const uv = capGeo.attributes.uv, P = capGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, P.getX(i) * H.r[0] * CM / TILE + 0.5, P.getY(i) * H.r[1] * CM / TILE + 0.5); }
  const cap = new THREE.Mesh(capGeo, capMat); cap.renderOrder = 7; cap.visible = false; g.add(cap);

  /* ---- the sugar's ways: a leaflet, its leaf's stalk, the stem, a stolon, a potato ---- */
  const poly = (cv, a, b, n) => Array.from({ length: n + 1 }, (_, i) => cv.getPoint(Math.max(0, Math.min(1, a + (b - a) * i / n))));
  const ROUTES = [];
  /* the way lies between the middle of a stem and its skin, never along its middle line: the phloem of a stem is in
     its vascular bundles, round the pith (0610 8.1.2: pupils must know where the phloem is in a stem's section). So
     each piece of a way is set half a radius to one side of its part's middle line, as the picture is seen */
  const side = (P, r) => P.map((p, i) => { const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]), s = new THREE.Vector3().crossVectors(t, V(0, 0, 1)); return s.lengthSq() < 1e-9 ? p : p.clone().addScaledVector(s.normalize(), r * CM * 0.5); });
  /* which leaves feed which potato: [leaf, leaflet, potato]; a potato's leaves are on the stem that bears it (the
     largest potato has the most: it is the largest store) */
  /* (the first is the one that is followed: a leaf high on the front stem, whose stalk crosses no other stem: an arrow
     that began where a stalk crossed another stem read as sugar passing from stem to stem: the science read) */
  const feed = [[5, 0, 0], [1, 3, 0], [2, 4, 0], [3, 2, 0], [8, 5, 1], [9, 3, 1], [10, 2, 1], [11, 0, 3], [14, 1, 2], [15, 4, 2], [16, 5, 2]];
  feed.forEach(([li, lf, ti]) => {
    const L = LEAVES[li], let0 = L.lets[lf % L.lets.length], d = SDEF[ti], pts = [];
    if (L.si !== d.si) throw new Error('whole.js: a leaf feeds a potato of another stem');
    pts.push(let0.mid.clone(), let0.at.clone());
    side(poly(L.cv, let0.f, 0, 10), W.stalkR).slice(1).forEach(p => pts.push(p));
    side(poly(STEMS[d.si], L.u, UG * d.f, 30), W.stemR * (d.si ? 0.84 : 1)).forEach(p => pts.push(p));
    side(poly(STOLONS[ti], 0, 1, 22), W.stolonR).slice(1).forEach(p => pts.push(p));
    pts.push(tubers[ti].c.clone());
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
    ROUTES.push({ pts, len, L: len[len.length - 1], ti, li });
  });
  const along = (Rt, s, out = V()) => { s = Math.max(0, Math.min(Rt.L, s)); let i = 1; while (i < Rt.len.length - 1 && Rt.len[i] < s) i++; const a = Rt.len[i - 1], b = Rt.len[i]; return out.copy(Rt.pts[i - 1]).lerp(Rt.pts[i], b > a ? (s - a) / (b - a) : 0); };
  /* the strand inside: pale, seen through the stem (with a course on: the phloem) */
  /* (amber: it must show on the pale stems under the ground too, all the way to the potato: the science read) */
  const strandMat = new THREE.MeshBasicMaterial({ color: 0xf0a63c, transparent: true, opacity: 0.6, depthTest: false, depthWrite: false });
  ROUTES.forEach(Rt => { const cv = new THREE.CatmullRomCurve3(Rt.pts.slice(1, -1), false, 'centripetal'), m = new THREE.Mesh(new THREE.TubeGeometry(cv, 150, W.strandR * CM, 5, false), strandMat); m.renderOrder = 10; body.add(m); });
  /* the dots: small balls with a dark edge, seen through the stem that carries them (on a pale stolon as on a green
     stem), each with a soft light (light, not size, helps the eye find it) */
  const PER = 5, DOTS = []; ROUTES.forEach((Rt, ri) => { for (let k = 0; k < PER; k++) DOTS.push({ Rt, ri, ph: (k + (ri * 0.37) % 1) / PER }); });
  const ballGeo = new THREE.SphereGeometry(1, 14, 10), mkBalls = (color, order) => { const m = new THREE.InstancedMesh(ballGeo, new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true }), DOTS.length); m.frustumCulled = false; m.renderOrder = order; body.add(m); return m; };
  const edgeBalls = mkBalls(0x241a3a, 12), coreBalls = mkBalls(0xffd56a, 13), o3 = new THREE.Object3D();
  const dPos = new Float32Array(DOTS.length * 3), dCol = new Float32Array(DOTS.length * 3), dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  const glowPts = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: halo(), size: 7.5 * CM, sizeAttenuation: true, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); glowPts.frustumCulled = false; glowPts.renderOrder = 11; body.add(glowPts);
  const SUGAR = new THREE.Color(0xffd56a), tmp = V();
  /* a dot's place at a time: it leaves its leaflet, goes the whole way at one speed and is gone inside its potato; then
     the next one leaves (the stream never stops) */
  const GAP = 6 * CM, sOf = (d, t) => ((t * W.speed * CM / (d.Rt.L + GAP) + d.ph) % 1) * (d.Rt.L + GAP);
  const HERO = DOTS[0], STILL_T = (() => { for (let t = 0; t < 40; t += 0.05) { const s = sOf(HERO, t); if (s > HERO.Rt.L * 0.5 && s < HERO.Rt.L * 0.56) return t; } return 3; })();
  const now = { t: 0, hero: V(), heroOn: false };
  function frame(t, show, zoom) {
    g.visible = show > 0.001; if (!g.visible) return;
    /* (once the cut face fills the picture, nothing else of the plant is drawn: the cell lies behind that face) */
    body.visible = zoom < 0.62;
    const tt = FAST ? STILL_T : t, near = smooth(0.74, 0.96, show); now.t = tt;
    DOTS.forEach((d, i) => { const s = sOf(d, tt), on = s <= d.Rt.L, a = on ? smooth(0, 1.6 * CM, s) * (1 - smooth(d.Rt.L - 2.2 * CM, d.Rt.L - 0.3 * CM, s)) * near : 0;
      along(d.Rt, s, tmp); dPos[3 * i] = tmp.x; dPos[3 * i + 1] = tmp.y; dPos[3 * i + 2] = tmp.z; dCol[3 * i] = SUGAR.r * a; dCol[3 * i + 1] = SUGAR.g * a; dCol[3 * i + 2] = SUGAR.b * a;
      o3.position.copy(tmp); o3.scale.setScalar(Math.max(1e-6, a) * W.dot * CM * 1.34); o3.updateMatrix(); edgeBalls.setMatrixAt(i, o3.matrix); o3.scale.setScalar(Math.max(1e-6, a) * W.dot * CM); o3.updateMatrix(); coreBalls.setMatrixAt(i, o3.matrix);
      if (d === HERO) { now.hero.copy(tmp); now.heroOn = a > 0.6; } });
    dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true; edgeBalls.instanceMatrix.needsUpdate = true; coreBalls.instanceMatrix.needsUpdate = true;
    strandMat.opacity = 0.6 * near;
  }
  /* the potato that is entered, cut from the front: k from 0 (whole) to 1 (cut through its middle, where its cell is);
     flesh: how much of the cut face still hides the cell behind it */
  function cut(k, flesh) {
    const z = (1 - k) * H.r[2] * CM * 1.08;
    cutPlane.constant = k <= 0 ? 1e12 : z;
    const on = k > 0.001 && flesh > 0.001 && z < H.r[2] * CM; cap.visible = on; if (!on) return;
    const f = Math.sqrt(Math.max(0, 1 - Math.pow(z / (H.r[2] * CM), 2)));
    cap.position.set(0, 0, z + 60); cap.scale.set(H.r[0] * CM * f, H.r[1] * CM * f, 1); capMat.opacity = flesh;
  }
  /* is every dot inside what carries it? the furthest that any dot is, at any moment of a whole turn, from the middle
     line of a stem, a stalk or a stolon, against that part's own radius (tools/plant-check.mjs) */
  function check() {
    const axes = STEMS.map((cv, i) => ({ P: poly(cv, 0, 1, 160), r: W.stemR * (i ? 0.84 : 1) })).concat(LEAVES.map(L => ({ P: poly(L.cv, 0, 1, 40), r: W.stalkR })), STOLONS.map(cv => ({ P: poly(cv, 0, 1, 80), r: W.stolonR })));
    const seg = (p, a, b) => { const ab = b.clone().sub(a), k = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, k)); };
    let worst = 0, n = 0, inLeaf = 0, inTuber = 0, stemSum = 0, stemN = 0; const p = V();
    ROUTES.forEach(Rt => { for (let s = 0; s <= Rt.L; s += 0.25 * CM) { along(Rt, s, p); n++;
      /* (its first centimetres are in the leaflet's blade, its last in the potato: both are parts that it belongs in) */
      if (s < Rt.len[1]) { inLeaf++; continue; }
      const T = tubers[Rt.ti]; if (Math.hypot((p.x - T.c.x) / (T.t.r[0] * CM), (p.y - T.c.y) / (T.t.r[1] * CM), (p.z - T.c.z) / (T.t.r[2] * CM)) < 1.02) { inTuber++; continue; }
      let best = 1e30, stem = false; axes.forEach((A, ai) => { for (let i = 1; i < A.P.length; i++) { const d = seg(p, A.P[i - 1], A.P[i]) / (A.r * CM); if (d < best) { best = d; stem = ai < STEMS.length; } } }); if (best > worst) worst = best; if (stem) { stemSum += best; stemN++; } } });
    /* (stemOff: in a stem, how far the way is from the middle line on average, as a share of the stem's radius) */
    return { routes: ROUTES.length, dots: DOTS.length, samples: n, inLeaf, inTuber, worst: +worst.toFixed(3), stemOff: +(stemSum / Math.max(1, stemN)).toFixed(3), stolonsEndOnTubers: STOLONS.every((cv, i) => { const e = cv.getPoint(1), T = tubers[i]; return Math.abs(Math.hypot((e.x - T.c.x) / (T.t.r[0] * CM), (e.y - T.c.y) / (T.t.r[1] * CM), (e.z - T.c.z) / (T.t.r[2] * CM)) - 1) < 0.12; }),
      rootsClear: ROOTS.every(cv => poly(cv, 0, 1, 30).every(q => tubers.every(T => Math.hypot((q.x - T.c.x) / (T.t.r[0] * CM), (q.y - T.c.y) / (T.t.r[1] * CM)) > 1.05))) };
  }
  /* the plant small, as a drawing of its own parts seen from the front: the map of where the cell is (view.js) */
  function mini(h = 96) {
    const x0 = -44, x1 = 12, y0 = -12, y1 = 58, k = h / (y1 - y0), X = x => ((x / CM - x0) * k).toFixed(1), Y = y => ((y1 - y / CM) * k).toFixed(1), w = ((x1 - x0) * k).toFixed(0);
    const line = (cv, n, cls, sw) => `<polyline class="${cls}" fill="none" stroke-width="${sw}" points="${poly(cv, 0, 1, n).map(p => X(p.x) + ',' + Y(p.y)).join(' ')}"/>`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect class="plv__mn-soil" x="0" y="${Y(GY)}" width="${w}" height="${(h - +Y(GY)).toFixed(1)}"/>`
      + STEMS.map(cv => line(cv, 14, 'plv__mn-stem', 1.6)).join('') + LEAVES.map(L => line(L.cv, 5, 'plv__mn-stem', 1) + L.lets.map(l => `<circle class="plv__mn-leaf" cx="${X(l.mid.x)}" cy="${Y(l.mid.y)}" r="${(0.11 * L.len / CM * k).toFixed(1)}"/>`).join('')).join('')
      + STOLONS.map(cv => line(cv, 8, 'plv__mn-pale', 1.2)).join('') + tubers.map(T => `<ellipse class="plv__mn-tuber" cx="${X(T.c.x)}" cy="${Y(T.c.y)}" rx="${(T.t.r[0] * k).toFixed(1)}" ry="${(T.t.r[1] * k).toFixed(1)}"/>`).join('')
      + `<circle class="plv__mn-here" cx="${X(0)}" cy="${Y(0)}" r="${(H.r[0] * k + 3).toFixed(1)}"/></svg>`;
  }
  /* where names may point (each a list: the stage picks one that is in view and has room) */
  const at = {
    /* (a name stands outside the plant: a leaf's on the leaflets furthest to the left, the stem's at the left stem's bare foot) */
    /* (a tablet: the plant stands a little to the left, as on a phone, but the names are the long ones ("a leaf: a
       source"): beside the leaflets furthest to the left the name had no room and stood on the leaves. So it is the
       highest leaflets that have no leaflet on their left at their own height: the name stands in the sky) */
    leaf: () => { const P = LEAVES.flatMap(L => L.lets.map(l => l.mid)); return tab ? P.filter(p => !P.some(q => q !== p && q.x < p.x - 0.5 * CM && Math.abs(q.y - p.y) < 4 * CM)).sort((a, b) => b.y - a.y).slice(0, 3) : P.sort((a, b) => a.x - b.x).slice(0, 3); },
    /* (a phone: the left side holds the leaf's, the stolon's and the potato's names, so the stem's stands on the right, at the right stem) */
    stem: () => narrow ? [0.62, 0.7, 0.54].map(u => STEMS[2].getPoint(u).add(V(W.stemR * CM * 0.7, 0, 0))) : [0.34, 0.3, 0.38].map(u => STEMS[1].getPoint(u).add(V(-W.stemR * CM * 0.8, 0, 0))),
    /* (a phone: the potato's name on the lowest potato on the left and the stolon's high on the left stolon, so that the two stand one above the other with room between, and neither on a part) */
    tuber: () => narrow ? [[-0.9, 0], [-0.7, -0.5]].map(([x, y]) => tubers[3].c.clone().add(V(x * tubers[3].t.r[0] * CM, y * tubers[3].t.r[1] * CM, tubers[3].t.r[2] * CM * 0.3))) : [tubers[1], tubers[2]].map(T => T.c.clone().add(V(0, 0, T.t.r[2] * CM))),
    /* (a tablet: the left side holds three names, so the roots' name stands on the right, at the end of the lowest root on that side) */
    root: () => tab ? [0.92, 0.98, 0.84].map(u => RIGHT.getPoint(u)) : [NAMED[0].getPoint(0.86), NAMED[0].getPoint(0.94), NAMED[0].getPoint(0.76)],
    stolon: () => narrow ? [STOLONS[1].getPoint(0.03), STOLONS[1].getPoint(0.08)] : [STOLONS[1].getPoint(0.55), STOLONS[0].getPoint(0.5)],
    hot: () => narrow ? C(H.r[0] * 0.97, 0, H.r[2] * 0.2) : C(0.4, -H.r[1] * 0.96, H.r[2] * 0.3)
  };
  /* what the far view must hold: the whole plant and the potatoes */
  /* (a phone: the plant a little to the left, so that the button has room on the right of its potato) */
  const view = { at: C(narrow ? -9.5 : -15, 20, 0), dist: 130 * CM, dir: V(0.1, 0.13, 1).normalize(), up: V(0, 1, 0), fit: { pts: [[34 * CM, 33.5 * CM, 4 * CM]], min: 80 * CM } };
  return { group: g, frame, cut, check, mini, at, view, now, way: () => { const Rt = HERO.Rt, out = []; for (let i = 0; i <= 26; i++) out.push(along(Rt, Rt.L * (0.02 + 0.96 * i / 26)).clone()); return out; }, tubers, heroTuber: H };
}
