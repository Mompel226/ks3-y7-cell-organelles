/* ============================================================
   xgpcr.js — Explore: noradrenaline and its receptor (30 Nov 2026), the IB view's path for C2.1.9 and C2.1.10 (HL): the
   signal that the way out of the game's gland cell shows as lights. Daniel, 30 Nov 2026 (the places chat): "Yes, build
   it", to the plan gland-signal-plan.md (the notes folder): seven steps, the twin of the insulin path (xins.js), the two
   receptors of C2.1 drawn in the same way. Its words are in text.js ('x-gpcr').
   Every size is true (nm). As in the insulin path, the cytosol is above the membrane (+y) and the outside of the cell
   below it (-y); the picture names both sides at every step.
   Measured (tools/ib-gpcr.py, which says how each is read and fitted):
   - the receptor: the human beta-1 receptor not active (PDB 7BVQ; the drug in its binding site is left out) and open
     (7BU6, with noradrenaline; a nanobody held it open), cut into its helices, each moved from the first shape to the
     second as a rigid body. No entry holds it with noradrenaline alone: step 3's shape, three tenths of the way, is
     drawn between the two. Inside its see-through surface a rod stands on the middle line of each helix: seven through
     the membrane, and the short eighth along its inner surface;
   - noradrenaline in the binding site (7BU6), and its way in: the straight line with the most room;
   - the G protein: with GDP (6EG8), on the receptor (7JJO: the turkey's receptor, which has the open shape of 7BU6
     within 0.1 nm; its alpha part's helical part is not seen there and is drawn swung open), its alpha part with GTP
     (6R3Q); GDP and GTP in their place;
   - the enzyme: adenylyl cyclase 9 with the alpha part bound (6R3Q); ATP's place in its active site from 1CJK.
   Drawn, because no entry holds them: the way of each part from one measured place to the next; the G protein's two
   lipid tails and the pieces of chain that join them to it; the G protein beside the receptor before the signal (it
   stands as it stands on the receptor); the atoms' way from ATP to cAMP and pyrophosphate; the first picture (the nerve
   ending and the gland cell; the gap between them is drawn 100 nm wide: it differs from place to place).
   WHERE THINGS STAND, and why (the first science read of the frames, 30 Nov 2026). On the receptor the G protein's two
   lipid tails stand on one side of it (7JJO). So the G protein waits on THAT side (+x) and the enzyme lies on that side
   too: a lipid tail then moves only through lipid and never crosses the receptor's place. (Before, the G protein waited
   on the right while its tails stood at the left: they crossed the receptor as it came.) At the enzyme the alpha part's
   lipid tail stands in the membrane BESIDE the enzyme's membrane part, and its chain goes down to it clear of the enzyme
   (before: one straight rod, in front of the enzyme's stalk, which read as through it).
   A lipid tail is drawn in the lipids' own colour and only inside the bilayer; the chain above it is drawn as protein, in
   its protein's colour. The alpha part's first helix is seen only from amino acid 28 once it has left the other two
   parts (6R3Q), so its first piece (9 to 27) is let go there, and the chain is drawn from 28.
   The active part moves to the enzyme close to the membrane, its lipid tail in the membrane: whether it stays there in
   a cell is not settled (it has been seen to leave the membrane), so no line for the student says so.
   Both changes of shape are made plain: the part that moves is lit while it moves and stays a little lit, and a pale
   rod (the receptor's helices 5 and 6) or a pale shape (the G protein's helical part) stays where it was before.
   ============================================================ */
import * as THREE from '../vendor/three/build/three.module.min.js?v=0.185.1';
import { ballStick, gather, Reaction } from './mol.js?v=202612011753';
import { MOL } from './mol-data.js?v=202612011753';
import { loadProts, protein, protMat, surfacePoints } from './prot.js?v=202612011753';
import { bilayer, MEM } from './membrane.js?v=202612011753';
import { disposeGroup, glow, smooth } from './stage.js?v=202612011753';

const PROTS = ['b1ar', 'gs', 'ac9'];
export const prefetch = () => loadProts(PROTS);

const QI = new THREE.Quaternion();
const lerp = (a, b, t) => a + (b - a) * t;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* the colours: the receptor and the rods of its helices; the G protein's part that becomes active, and its other two;
   the enzyme; the game's own lights for noradrenaline and for cAMP (js/game/play.js); a lipid tail */
const COL = { rec: 0x5fa8ff, rod: 0x2c66c8, ga: 0x41d38c, gb: 0x9fb0c6, gg: 0xd9c9a8, enz: 0xff9d5c, nor: 0xff5a1a, camp: 0xff86dc, atp: 0xfff4d0, lipid: 0xffe9a8 };
/* where things stand (nm): the receptor's and the enzyme's middle lines (each protein's front at the cut face of the
   membrane, so that no lipid stands in front of it and none has to be left out beside it); how far along the membrane
   the G protein waits; the gap of the first picture and the nerve ending's radius */
const XR = -10, ZR = -1.6, XE = 11, ZE = -2.3, WAIT = 8.5, GAP = 100, RN = 500;
/* how many cAMP molecules the enzyme makes while step 6 plays, and how many stay in the picture */
const NC = 3, KEEP = 9;

export async function build(stage, { V, FAST: calm }) {
  const [B1, GS, AC] = await loadProts(PROTS);
  for (const P of [B1, GS, AC]) for (const k in P.mols) if (!MOL[k]) MOL[k] = P.mols[k];
  const g = new THREE.Group(); g.name = 'xgpcr';
  const BS = ballStick(940, 1040); g.add(BS.group);
  const RO = V(XR, 0, ZR), EO = V(XE, 0, ZE), A3 = a => V(a[0], a[1], a[2]), UPV = V(0, 1, 0);
  const sub = (P, pick, o) => protein({ key: P.key, name: P.name, parts: P.parts.filter(p => pick(p.grp)), sites: {} }, o);

  /* ================= the receptor: its helices, not active (7BVQ) → open (7BU6) ================= */
  /* (the two pieces that move most, the cytoplasmic halves of helices 5 and 6, have a material of their own, one step
     from the others' blue: they are lit while they move) */
  const MOVES = ['h5b', 'h6a'];
  const rec = sub(B1, () => true, { color: COL.rec, colors: { h5b: COL.rec - 1, h6a: COL.rec - 1 }, glass: true, opacity: 0.3 }); rec.position.copy(RO); g.add(rec);
  const RP = B1.parts.map((p, i) => ({ k: p.grp, m: rec.children[i], c: A3(p.c), cb: A3(p.cb), q: new THREE.Quaternion(...p.q), rod: p.rod }));
  const h6 = RP.find(P => P.k === 'h6a').m, litMat = h6.material; litMat.emissive.setHex(0xdff1ff);
  /* a rod on each helix's middle line, inside the surface (cut by the same window as the surface); a pale rod where
     each moving piece stood before */
  const rodMat = () => { const m = protMat(COL.rod, { hole: { value: rec.userData.hole }, emissive: 0.06 }); m.emissive.setHex(0xfff0b8); return m; };
  /* (where a moving piece stood before: the rod's outline in dashes, plainly not a thing itself: the second science read,
     30 Nov 2026: a pale solid rod looked like the lit rod beside it) */
  const ghostMat = new THREE.LineDashedMaterial({ color: 0xffffff, transparent: true, opacity: 0, dashSize: 0.16, gapSize: 0.12, depthTest: false });
  const ghosts = [], rods = [];
  for (const P of RP) {
    if (!P.rod) continue;
    const a = A3(P.rod[0]), b = A3(P.rod[1]), d = b.clone().sub(a), L = d.length(), geo = new THREE.CylinderGeometry(0.23, 0.23, L, 10);
    const place = (m, base) => { m.position.copy(a).addScaledVector(d, 0.5).add(base); m.quaternion.setFromUnitVectors(UPV, d.clone().multiplyScalar(1 / L)); return m; };
    const rod = place(new THREE.Mesh(geo, rodMat()), V()); P.m.add(rod);
    /* (its helix's number, 1 to 7, 8 for the short helix along the membrane; its end on the cytosol side, in its piece's frame) */
    rods.push({ m: rod.material, n: +P.k[1], move: MOVES.includes(P.k), part: P.m, top: a.y > b.y ? a : b });
    if (MOVES.includes(P.k)) { const gm = place(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.25, 0.25, L, 6, 1, true), 1), ghostMat), P.c); gm.computeLineDistances(); gm.renderOrder = 6; rec.add(gm); ghosts.push(gm); }
  }
  let openNow = -1;
  function placeReceptor(f) {
    if (f === openNow) return; openNow = f;
    for (const P of RP) { P.m.quaternion.slerpQuaternions(QI, P.q, f); P.m.position.lerpVectors(P.c, P.cb, f); P.m.updateMatrixWorld(); }
  }
  placeReceptor(0);
  let counting = 0;
  const tags = [1, 2, 3, 4, 5, 6, 7].map(n => { const el = document.createElement('div'); el.className = 'ibv__lab ibv__tag'; el.innerHTML = `<span>${n}</span><i></i>`; el.style.visibility = 'hidden'; stage.wrap.appendChild(el); return el; });
  const host = stage.wrap.closest('.ibv') || document, onFold = e => { if (e.target.matches && e.target.matches('.ibv__more')) counting = e.target.open && Math.abs(lastK.cam - 2) < 0.01 ? performance.now() : 0; };
  host.addEventListener('toggle', onFold, true);
  const SITE = RO.clone().add(A3(B1.sites.nor)), MOUTH = RO.clone().add(A3(B1.sites.mouth));

  /* ================= the enzyme (6R3Q): its catalytic part see-through, so that its active site is seen ================= */
  const isCat = k => k === 'c1' || k === 'c2';
  const enzS = sub(AC, k => !isCat(k), { color: COL.enz }), enzC = sub(AC, isCat, { color: COL.enz, glass: true, opacity: 0.36 });
  const place = (o, P, pick) => P.parts.filter(p => pick(p.grp)).forEach((p, i) => { o.children[i].position.copy(A3(p.c)); });
  place(enzS, AC, k => !isCat(k)); place(enzC, AC, isCat);
  [enzS, enzC].forEach(o => { o.position.copy(EO); g.add(o); });
  const ACT = EO.clone().add(A3(AC.sites.atp));

  /* ================= the plasma membrane ================= */
  /* a lipid is left out only where a protein IS (its own place in the membrane, column by column, and 0.3 nm round it):
     each protein's front stands at the membrane's cut face, so none is in front of one. (Before, 30 Nov 2026, the lipids
     in front of each protein were left out too, with room at both sides: the near rows ended in a step beside each
     protein, which read as two thicknesses, and dark gaps stood beside the enzyme.) */
  function inMembrane(objs, cell = 0.4, grow = 0.3) {
    const col = new Map(), v = V(), half = MEM.headY + MEM.headR;
    for (const o of objs) { o.updateWorldMatrix(true, true); o.traverse(m => { if (!m.isMesh) return; const pos = m.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k); m.localToWorld(v); if (Math.abs(v.y) > half) continue; const i = Math.round(v.x / cell), r = col.get(i); if (!r) col.set(i, [v.z, v.z]); else { if (v.z < r[0]) r[0] = v.z; if (v.z > r[1]) r[1] = v.z; } } }); }
    return (x, z, more = 0) => { const i0 = Math.round(x / cell), n = 1 + Math.ceil(more / cell); for (let d = -n; d <= n; d++) { const r = col.get(i0 + d); if (r && z > r[0] - grow - more && z < r[1] + grow + more) return true; } return false; };
  }
  const taken = inMembrane([rec, enzS]);
  const mem = bilayer({ x0: -38, x1: 38, depth: 9, block: (x, z) => taken(x, z) }); g.add(mem);
  const TOP = MEM.headY + MEM.headR;
  /* (behind the lipids, a sheet in the colour of the tails in shadow: with the longer lens the picture's lines of sight are
     nearly parallel, and where one passes between the tails of every row the dark ground showed as a black slit) */
  { const back = new THREE.Mesh(new THREE.PlaneGeometry(76, 2 * (TOP - 2 * MEM.headR) + 0.3), new THREE.MeshBasicMaterial({ color: 0x9a8263 })); back.position.set(0, 0, -9.25); mem.add(back); }

  /* ================= the G protein: with GDP (i), on the receptor (d), its alpha part with GTP (t), then on the enzyme ================= */
  const isA = k => k[0] === 'a';
  /* (of the alpha part: the first piece of its first helix, which is let go, and its helical part, which is lit while it
     swings, each have a material of their own) */
  const gsA = sub(GS, isA, { color: COL.ga, colors: { aN1: COL.ga - 1, aH: COL.ga - 2 }, glass: true, opacity: 0.4 }), gsB = sub(GS, k => !isA(k), { colors: { b: COL.gb, g: COL.gg } });
  g.add(gsA, gsB);
  const GP = {};
  GS.parts.forEach(p => { const o = isA(p.grp) ? gsA : gsB, i = GS.parts.filter(q => isA(q.grp) === isA(p.grp)).indexOf(p); const ps = {}; for (const k in p.poses) ps[k] = { p: A3(p.poses[k]), q: new THREE.Quaternion(...p.poses[k].slice(3)) }; GP[p.grp] = { m: o.children[i], ps }; });
  const n1Mat = GP.aN1.m.material, n1Op = n1Mat.opacity, ahMat = GP.aH.m.material; ahMat.emissive.setHex(0xeafff4);
  const ahGhost = new THREE.Mesh(GP.aH.m.geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0, depthWrite: false })); ahGhost.renderOrder = 6; g.add(ahGhost);
  /* the alpha part's whole body from the receptor (arrangement t) to the enzyme: one turn and one shift (ac9.js `body`).
     With GTP it first comes clear of the receptor and of the other two parts: up, and towards the viewer */
  const BQ = new THREE.Quaternion(...AC.body.q), BT = A3(AC.body.t), BC = A3(AC.body.c), OFF = V(0.7, 1.7, 1.5);
  const bodyFrom = RO.clone().add(BC).add(OFF), bodyTo = EO.clone().add(BC.clone().applyQuaternion(BQ)).add(BT);
  const tmpQ = new THREE.Quaternion();
  /* a way that wanders: nothing at both ends, a fixed pattern of turns between (the second science read: the G protein
     slid straight to the receptor and the active part went straight to the enzyme, as if aimed; in a cell each moves
     at random and they meet by chance) */
  const wob = (u, k) => Math.sin(Math.PI * u) * (Math.sin(10.7 * u + k) + 0.5 * Math.sin(19.5 * u + 2 * k));
  function placeG(K) {
    const wait = WAIT * (1 - smooth(0, 1, K.dock)), f = smooth(0, 1, K.fit), a = smooth(0, 1, K.act), go = smooth(0, 1, K.go);
    const wx = 1.0 * wob(K.dock, 0.7), wz = 0.9 * wob(K.dock, 2.1);
    /* the alpha part's body on its way: a turn about its own middle, its middle on a low arc that wanders */
    tmpQ.slerpQuaternions(QI, BQ, go); const mid = bodyFrom.clone().lerp(bodyTo, go); mid.y += 0.5 * Math.sin(Math.PI * go) + 0.45 * wob(K.go, 4.1); mid.x += 1.3 * wob(K.go, 1.3); mid.z += 0.9 * wob(K.go, 2.9);
    for (const k in GP) {
      const P = GP[k], m = P.m;
      if (isA(k)) {
        m.position.lerpVectors(P.ps.i.p, P.ps.d.p, f).lerp(P.ps.t.p, a); m.quaternion.slerpQuaternions(P.ps.i.q, P.ps.d.q, f).slerp(P.ps.t.q, a);
        if (go > 0) { m.position.sub(BC).applyQuaternion(tmpQ).add(mid); m.quaternion.premultiply(tmpQ); }
        else { m.position.add(RO).addScaledVector(OFF, smooth(0.45, 1, K.act)); m.position.x += wait + wx; m.position.z += wz; }
      } else {
        /* the other two parts: with the alpha part until it leaves; then a little way along the membrane and back from
           the viewer, out of the alpha part's way */
        m.position.lerpVectors(P.ps.i.p, P.ps.d.p, f).add(RO); m.quaternion.slerpQuaternions(P.ps.i.q, P.ps.d.q, f);
        m.position.x += wait + wx + 0.9 * a; m.position.z += wz - 2.6 * a;
      }
      m.updateMatrixWorld();
    }
    /* the first piece of the alpha part's first helix is let go as the alpha part leaves (not seen from there on) */
    const keep = 1 - smooth(0.15, 0.75, K.act); GP.aN1.m.visible = keep > 0.01; n1Mat.opacity = n1Op * keep;
    /* the helical part: lit while it swings open (fit) and while it closes on GTP (act); a pale shape stays where it was closed */
    const sw = Math.sin(Math.PI * smooth(0, 1, K.fit)) + Math.sin(Math.PI * smooth(0, 1, K.act));
    ahMat.emissiveIntensity = 0.16 + 0.7 * sw;
    const open = f * (1 - a); ahGhost.visible = open > 0.02; ahGhost.material.opacity = 0.16 * open;
    if (ahGhost.visible) { ahGhost.position.copy(GP.aH.ps.i.p).add(RO); ahGhost.position.x += wait + wx; ahGhost.position.z += wz; ahGhost.quaternion.copy(GP.aH.ps.i.q); }
  }
  /* a point that rides with a part: given where it stands (frame R) in one of the part's arrangements */
  const rider = (k, pose, at) => { const P = GP[k].ps[pose], L = at.clone().sub(P.p).applyQuaternion(P.q.clone().invert()), Q0 = P.q.clone().invert(); return { at: () => L.clone().applyQuaternion(GP[k].m.quaternion).add(GP[k].m.position), q: () => GP[k].m.quaternion.clone().multiply(Q0) }; };
  const gdpAt = rider('aR', 'i', A3(MOL.gdp_i.at)), gtpAt = rider('aR', 't', A3(MOL.gtp_t.at));

  /* ---- the two lipid tails that hold the G protein on the membrane's inner surface (drawn) ----
     Each is a tail in the lipids' own colour, inside the bilayer only, and a piece of chain, drawn as protein in its
     protein's colour, from the tail up to the protein: the alpha part's first amino acids (to 9; from 28 once the first
     piece of its helix is let go) and the gamma part's last four. A tail's place is always among lipids: never in a
     protein's place in the membrane, nor within 0.9 nm of one. At the enzyme the alpha part's tail stands beside the
     enzyme's membrane part, on the receptor's side, and the chain bows away from the enzyme. */
  const tip9 = rider('aN1', 'i', A3(GS.sites.aN_i)), tip28 = rider('aN', 'i', A3(GS.sites.aN28_i)), tipG = rider('g', 'i', A3(GS.sites.g_i));
  const tailMat = new THREE.MeshStandardMaterial({ color: COL.lipid, emissive: 0x8a6a14, emissiveIntensity: 0.55, roughness: 0.5, depthTest: false });
  const FOOT_E = V(XE + AC.box[0][0] - 1.6, 0, Math.min(-0.9, ZE + 1.2));     /* beside the enzyme's membrane part: 1.6 nm from its edge */
  const anchors = ['a', 'g'].map(k => {
    const c = k === 'a' ? COL.ga : COL.gg, chainMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.28, roughness: 0.5 });
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 1.6, 7), tailMat), chain = new THREE.Mesh(new THREE.BufferGeometry(), chainMat); tail.renderOrder = 5; g.add(tail, chain);
    return { k, tail, chain, key: '', foot: V(), from: V() };
  });
  function placeAnchors(K) {
    const go = smooth(0, 1, K.go), a = smooth(0.15, 0.75, K.act);
    for (const A of anchors) {
      const from = A.k === 'a' ? tip9.at().lerp(tip28.at(), a) : tipG.at(), foot = V(from.x, TOP - 0.65, Math.min(from.z, -0.9));
      if (A.k === 'a' && go > 0) foot.lerp(V(FOOT_E.x, foot.y, FOOT_E.z), smooth(0, 0.9, go));
      /* (a place among lipids: pushed along the membrane, away from a protein, until 0.9 nm clear of it) */
      for (let n = 0; n < 40 && taken(foot.x, foot.z, 0.9); n++) foot.x += (foot.x < (foot.x > 0 ? XE : XR) ? -0.25 : 0.25);
      A.tail.position.set(foot.x, foot.y - 0.8, foot.z); A.foot.copy(foot); A.from.copy(from);
      const key = [from.x, from.y, from.z, foot.x, foot.z].map(v => v.toFixed(2)).join(',');
      if (key === A.key) continue; A.key = key;
      /* the chain: from the protein down to the tail's top, with a bow that grows with its length (a loose chain, not a
         taut string), away from the enzyme and towards the viewer */
      const d = foot.clone().sub(from), L = d.length(), bow = Math.max(0, L - 1.2) * 0.22;
      const mid = from.clone().addScaledVector(d, 0.5).add(V(-bow, -0.3 * bow, 0.6 * bow)), low = V(foot.x, TOP + 0.15, foot.z).add(V(-0.25 * bow, 0, 0));
      A.chain.geometry.dispose(); A.chain.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, mid, low, foot]), 28, 0.1, 6, false);
    }
  }

  /* for tools/ib-check.mjs (its part `gpcr`): the picture set to the knobs K, then, for each lipid tail: its place in the
     membrane, how far that is from a protein's place in the membrane (nm, to 2), and how near its chain comes to a
     protein that it does not belong to (the receptor, the enzyme; nm). The first science read of the frames, 30 Nov
     2026: a tail went through the receptor's place as the G protein came, and a rod went down in front of the enzyme's
     stalk into its membrane part */
  function check(K) {
    placeReceptor(K.open); placeG(K); placeAnchors(K);
    const v = V(), cloud = os => { const pts = []; for (const o of os) o.traverse(m => { if (!m.isMesh) return; const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i += 2) pts.push(v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).clone()); }); return pts; };
    /* (the alpha part's chain: also clear of the other two parts; the gamma part's chain: of the alpha part) */
    const fixed = cloud([rec, enzS, enzC]), other = { a: cloud([gsB]), g: cloud([gsA]) };
    const tails = anchors.map(A => { const pts = fixed.concat(other[A.k]);
      let clear = 0; while (clear < 2 && !taken(A.foot.x, A.foot.z, clear + 0.05)) clear += 0.05;
      const line = new THREE.CatmullRomCurve3(A.chain.geometry.parameters.path.points).getPoints(40); let near = 9;
      for (const q of line) for (const w of pts) { const d = q.distanceTo(w); if (d < near) near = d; }
      return { k: A.k, x: +A.foot.x.toFixed(2), z: +A.foot.z.toFixed(2), clear: +clear.toFixed(2), near: +near.toFixed(2), long: +line.reduce((a, q, i) => a + (i ? q.distanceTo(line[i - 1]) : 0), 0).toFixed(2) };
    });
    /* (and where the two named parts of the G protein are on the screen: for the check of their names on a phone) */
    const at = k => stage.project(gW(k)).slice(0, 2).map(Math.round);
    return { tails, parts: { ga: at('aR'), gbg: at('b') } };
  }

  /* ================= the first picture: the nerve ending and the gland cell, cut across (flat shapes) ================= */
  const farG = new THREE.Group(); g.add(farG);
  const flat = (geo, c, o, x, y, z = ZR - 6) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, y, z); m.userData.o = o; farG.add(m); return m; };
  const NY = -(TOP + GAP + RN), VES = [[-760, 640], [330, 820], [1280, 560], [-1750, 900]];
  flat(new THREE.PlaneGeometry(9000, 4000), 0x14365a, 0.95, 0, 2000 + TOP, ZR - 8);                                   /* the gland cell's cytosol */
  VES.forEach(([x, y]) => { flat(new THREE.CircleGeometry(450, 72), 0x8b6fd6, 0.5, x, y, ZR - 7); });                  /* its vesicles of amylase (about 900 nm) */
  /* its plasma membrane, as a band in the bilayer's own colours (heads, tails, heads), so that the piece of membrane at
     true size stands in a band that looks like it, and no flat pink band shows round it (the science read) */
  const slab = new THREE.Group(); farG.add(slab);
  [[TOP - MEM.headR, 2 * MEM.headR, 0xff9ac8], [0, 2 * (TOP - 2 * MEM.headR), 0xe9c9a0], [-(TOP - MEM.headR), 2 * MEM.headR, 0xff9ac8]].forEach(([y, h, c]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, h), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })); m.position.set(0, y, ZR - 9.2); slab.add(m); });
  flat(new THREE.CircleGeometry(RN, 96), 0xd9b84a, 0.95, 0, NY, ZR - 7);                                                 /* the nerve ending */
  flat(new THREE.CircleGeometry(RN - 14, 96), 0x6e5a1c, 0.95, 0, NY, ZR - 6.5);
  { const ax = new THREE.Mesh(new THREE.PlaneGeometry(3000, 300), farG.children[farG.children.length - 2].material); ax.position.set(1380, NY - 520, ZR - 7.5); ax.rotation.z = -0.38; ax.userData.o = 0.95; farG.add(ax); }
  const R0 = rng(5);
  for (let i = 0; i < 26; i++) { const a = lerp(0.2, 2.94, R0()), r = RN - 50 - 150 * R0() * R0(); flat(new THREE.CircleGeometry(25, 20), 0xffe9a0, 0.95, r * Math.cos(a), NY + r * Math.sin(a), ZR - 6); }   /* its vesicles (about 50 nm) */
  /* noradrenaline in the gap, as the game's lights: each marks a molecule far too small to see at this size */
  const farLights = [...Array(22)].map(() => { const h = glow(46, COL.nor, 0.9); h.userData = { x: lerp(-260, 260, R0()), w: R0() * 6.28, v: 0.25 + 0.5 * R0(), u: R0() }; farG.add(h); return h; });

  /* ================= the small molecules ================= */
  const R = rng(11), NOR = [], spin = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28));
  const halo = c => { const h = glow(2.6, c, 0.55); g.add(h); return h; };
  for (let i = 0; i < 11; i++) {
    let p; do { p = V(lerp(-27, 27, R()), lerp(-12.5, -4.4, R()), ZR + lerp(-3.4, 1.6, R())); } while (Math.abs(p.x - XR) < 4.5 && p.y > -7.5 || Math.abs(p.x - XE) < 5 && p.y > -6);
    NOR.push({ p, a: R() * 6.28, b: R() * 6.28, c: 0.6 + 0.8 * R(), q0: spin(), ax: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), h: halo(COL.nor) });
  }
  NOR[0].p.set(XR - 4.2, -8.2, ZR + 0.6);
  const wander = (m, t) => V(m.p.x + 1.2 * Math.sin(t * 0.5 * m.c + m.a), m.p.y + 0.8 * Math.sin(t * 0.43 * m.c + m.b), m.p.z + 0.5 * Math.sin(t * 0.37 + m.a + m.b));
  const tumble = (m, t) => new THREE.Quaternion().setFromAxisAngle(m.ax, t * 0.5 * m.c).multiply(m.q0);
  const gdpH = halo(0xffe9a0), gtpH = halo(0xfff4d0), atpH = halo(COL.atp), ppiH = halo(0xffc070);
  /* ATP → cAMP + pyrophosphate in the active site: ATP where 1CJK's ATP-like molecule lies; every atom is followed. The
     oxygen on carbon 3 of the ribose joins the first phosphorus (a ring: cyclic AMP); the other two phosphate groups
     leave together, with the hydrogen of that oxygen */
  const atpPose = { p: ACT.clone(), q: new THREE.Quaternion() };
  const RX = new Reaction({ from: [{ key: 'atp_e', id: 'a', P: atpPose }], to: [{ key: 'camp', id: 'a' }, { key: 'ppi', id: 'pp' }],
    moves: ['PB', 'O1B', 'O2B', 'O3A', 'O3B', 'PG', 'O1G', 'O2G', 'O3G'].map(n => ['a:' + n, 'pp:' + n]).concat([['a:HR5', 'pp:HO1G']]) });
  const campPose = RX.placeOf('a');
  /* the way out of the active site (the roomiest line, measured: it points up into the cytosol; ATP comes in along it),
     and each cAMP molecule's own way through the cytosol from there: any way sideways, at random */
  const OUT = A3(AC.sites.out), EXIT = AC.sites.clear + 0.4, SIDE = V(1, 0, 0).addScaledVector(OUT, -OUT.x).normalize();
  const CAMP = [...Array(KEEP + NC + 3)].map(() => { const a = R() * 6.283; return { d: V(Math.cos(a), lerp(-0.12, 0.6, R()), 0.45 * Math.sin(a)).normalize(), w: R() * 6.28, ax: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), v: 0.7 + 0.6 * R() }; });
  const campH = [...Array(KEEP + 1)].map(() => halo(COL.camp));

  const knobs = { cam: 0, far: 1, bind: 0, open: 0, dock: 0, fit: 0, gdp: 0, gtp: 0, act: 0, go: 0, win: 0, make: 0 };
  let lastK = knobs, drawn = { atoms: [], bonds: [] }, t1 = null, campAt = [];
  function draw(K, t) {
    lastK = K;
    const far = smooth(0, 1, K.far), near = far < 0.985;
    farG.visible = far > 0.004; if (farG.visible) farG.children.forEach(m => { if (m.material && m.userData.o) m.material.opacity = m.userData.o * far; });
    /* (the band of the membrane: drawn thicker from far, so that it is seen; it stays until the piece of membrane at true
       size fills the picture from side to side) */
    slab.scale.y = lerp(1, 2.2, far); slab.children.forEach(m => { m.material.opacity = smooth(0, 0.14, K.far); });
    farLights.forEach(h => { const u = (h.userData.u + t * 0.05 * h.userData.v) % 1; h.position.set(h.userData.x + 30 * Math.sin(t * 0.7 + h.userData.w), lerp(-(TOP + GAP) + 8, -TOP - 14, u), ZR - 4); h.material.opacity = 0.9 * smooth(0.4, 0.85, K.far) * Math.sin(Math.PI * u); });
    [mem, rec, enzS, enzC, gsA, gsB, BS.group].forEach(o => { o.visible = near; }); anchors.forEach(A => { A.tail.visible = A.chain.visible = near; });
    placeReceptor(K.open); placeG(K); placeAnchors(K);
    /* the pieces of the receptor that move are lit while they move, and stay a little lit; a pale rod stays where each stood */
    const mv = Math.sin(Math.PI * Math.min(1, K.open / 0.3)) * (K.open < 0.3 ? 1 : 0) + Math.sin(Math.PI * smooth(0.3, 1, K.open)), moved = smooth(0, 0.3, K.open);
    litMat.emissiveIntensity = 0.1 + 0.75 * Math.max(0, mv) + 0.25 * moved;
    ghostMat.opacity = 0.9 * moved; ghosts.forEach(m => { m.visible = moved > 0.02; });
    /* the rods: the two that move are plainly lit (a warm white) while they move and after; and the seven helices are lit
       one after another, each with its number, while the step's "More detail" is open at step 2 (its line: "The receptor
       crosses the membrane seven times.") */
    if (counting && Math.abs(K.cam - 2) > 0.01) counting = 0;
    const cn = counting ? (calm ? 8 : Math.floor(((performance.now() - counting) / 800) % 9)) : -1;
    for (const r of rods) r.m.emissiveIntensity = 0.06 + (r.move ? 1.0 * Math.max(0, mv) + 0.55 * moved : 0) + (cn >= 0 && r.n <= 7 && (cn === r.n - 1 || cn > 6) ? (cn > 6 ? 0.45 : 1.1) : 0);
    const topOf = n => { const r = rods.find(x => x.n === n && x.move) || rods.find(x => x.n === n); return stage.project(r.part.localToWorld(r.top.clone())); };
    if (cn > 6 && stage.W >= 560) {
      /* all seven at once: on the screen their ends lie close together (numbers on the ends covered each other), so the
         numbers stand in a row above the receptor, in the order of the ends from left to right, each with a line down to
         its own helix. (A phone has no room for the row: there each number is seen alone, in its turn, on its helix) */
      const P = tags.map((el, i) => ({ el, q: topOf(i + 1) })).sort((a, b) => a.q[0] - b.q[0]);
      const mx = P.reduce((a, o) => a + o.q[0], 0) / 7, y0 = Math.min(...P.map(o => o.q[1])) - 52;
      P.forEach((o, i) => { const x = mx + (i - 3) * 30, dx = o.q[0] - x, dy = o.q[1] - (y0 + 22);
        o.el.style.visibility = 'visible'; o.el.style.transform = `translate(${Math.round(x - 11)}px,${Math.round(y0)}px)`;
        o.el.lastElementChild.style.cssText = `position:absolute;left:10px;top:22px;width:1.5px;height:${Math.max(0, Math.hypot(dx, dy) - 3).toFixed(1)}px;background:rgba(255,255,255,.85);box-shadow:none;transform-origin:50% 0;transform:rotate(${Math.atan2(-dx, dy).toFixed(3)}rad)`; });
    } else for (let n = 1; n <= 7; n++) { const el = tags[n - 1], show = cn === n - 1; el.style.visibility = show ? 'visible' : 'hidden';
      if (show) { const q = topOf(n); el.lastElementChild.style.cssText = 'display:none'; el.style.transform = `translate(${Math.round(q[0] - 8)}px,${Math.round(q[1] - 26)}px)`; } }
    /* a window into the receptor, at its binding site, from the moment noradrenaline enters it; and one into the enzyme's
       active site: what is bound inside is seen */
    rec.userData.hole.set(SITE.x + 0.1, SITE.y - 0.1, SITE.z + 1.3, 1.35 * smooth(0.5, 0.8, K.bind));
    enzC.userData.hole.set(ACT.x, ACT.y + 0.1, ACT.z + 0.2, 1.0 * smooth(0, 1, K.win)); enzC.userData.tube.set(ACT.x + 0.1, ACT.y + 0.15, ACT.z, 1.35 * smooth(0, 1, K.win));
    const insts = [];
    /* (where a whole molecule is only a few pixels across, as in a phone's wide pictures, its atoms are not drawn: its
       light shows where it is. An atom is 0.1 nm across; the insulin path's lesson: atoms smaller than a pixel cost a slow
       phone 10 ms a frame) */
    const fine = stage.pxPerNm() > 14;
    /* noradrenaline: at random outside the cell; one comes to the way in, then into the binding site, as it was measured */
    NOR.forEach((m, i) => {
      let p = wander(m, t), q = tumble(m, t), key = 'nor';
      if (i === 0) { const b = K.bind, u1 = smooth(0, 0.55, b), u2 = smooth(0.55, 1, b); p.lerp(MOUTH, u1).lerp(SITE, u2); q.slerp(QI, smooth(0.2, 0.9, b)); key = 'nor_r'; }
      if (fine || i === 0) insts.push({ key, id: 'n' + i, P: { p, q } });
      m.h.visible = near; m.h.position.copy(p); m.h.material.opacity = i === 0 ? 0.55 * (1 - 0.6 * smooth(0.6, 1, K.bind)) : 0.5;
    });
    /* GDP in the alpha part until the receptor opens it: it is seen to leave, all the way out of the picture, into the
       cytosol; then GTP comes in the same way, and stays */
    const gOut = smooth(0, 1, K.gdp), gIn = smooth(0, 1, K.gtp), way = V(-0.62, 0.62, 0.48).normalize();
    gdpH.visible = gtpH.visible = false;
    if (K.gdp < 1) { const p = gdpAt.at().addScaledVector(way, 11 * gOut); insts.push({ key: 'gdp_i', id: 'gdp', P: { p, q: gdpAt.q() }, s: 1 - smooth(0.9, 1, gOut) }); gdpH.visible = near && gOut > 0.02; gdpH.position.copy(p); gdpH.material.opacity = 0.6 * Math.min(1, 6 * gOut) * (1 - smooth(0.9, 1, gOut)); }
    if (gIn > 0) { const p = gtpAt.at().addScaledVector(V(-0.3, 0.85, 0.45).normalize(), 9 * (1 - gIn)); insts.push({ key: 'gtp_t', id: 'gtp', P: { p, q: gtpAt.q() }, s: smooth(0, 0.12, gIn) }); gtpH.visible = near && gIn < 0.98; gtpH.position.copy(p); gtpH.material.opacity = 0.6 * Math.sin(Math.PI * Math.min(1, gIn)); }
    const G_ = gather(insts), atoms = G_.atoms, bonds = G_.bonds;
    /* the enzyme at work: one ATP after another. u: how many have been made (a part of one: how far the next has come);
       while the step plays it follows the step, and at rest it goes on with the picture's own clock */
    if (K.make < 1) t1 = null; else if (t1 == null) t1 = t;
    const u = K.make * NC + (t1 == null ? 0 : (t - t1) * 0.2), j = Math.floor(u), fr = u - j;
    atpH.visible = ppiH.visible = false; campH.forEach(h => { h.visible = false; });
    if (K.make > 0) {
      /* the one in the active site: ATP comes (to 0.3), its atoms change places (0.36 to 0.66), then cAMP leaves by the
         way ATP came, and pyrophosphate after it, to one side and out of the picture: both are seen to go */
      const come = smooth(0, 0.3, fr), rx = smooth(0.36, 0.66, fr), go = smooth(0.7, 1, fr);
      const F = RX.at(rx), sh = OUT.clone().multiplyScalar(6.5 * (1 - come)).addScaledVector(SIDE, 2.2 * Math.sin(Math.PI * (1 - come)));
      const base = atoms.length, pShift = OUT.clone().multiplyScalar((EXIT + 2.5) * smooth(0.15, 1, go)).addScaledVector(SIDE, -5.5 * smooth(0.45, 1, go)), cShift = OUT.clone().multiplyScalar(EXIT * smooth(0, 0.75, go));
      F.atoms.forEach(a => { const pp = a.id === 'pp'; a.p.add(sh); if (go > 0) a.p.add(pp ? pShift : cShift); a.s = (a.s == null ? 1 : a.s) * smooth(0, 0.2, come) * (pp ? 1 - smooth(0.9, 1, go) : 1); atoms.push(a); });
      F.bonds.forEach(b => bonds.push({ a: b.a + base, b: b.b + base, o: b.o, s: b.s * smooth(0, 0.2, come) }));
      atpH.visible = near && come < 0.98 && come > 0.02; atpH.position.copy(ACT).add(sh); atpH.material.opacity = 0.5 * Math.sin(Math.PI * come);
      if (go > 0.05 && go < 0.97) { const c = V(); let n = 0; F.atoms.forEach(a => { if (a.id === 'pp') { c.add(a.p); n++; } }); if (n) { ppiH.visible = near; ppiH.position.copy(c.multiplyScalar(1 / n)); ppiH.material.opacity = 0.55 * (1 - smooth(0.85, 0.97, go)); } }
      /* the cAMP molecules already made: out of the window, then each its own way, at random; the oldest fade */
      const free = [];
      for (let i = Math.max(0, j - KEEP); i <= j; i++) {
        if (i === j) { if (go > 0) free.push({ i, p: campPose.p.clone().add(cShift), s: 1, own: true }); continue; }
        /* (age: how long since it left the window, counted in molecules made: its way goes on from where it left) */
        const C = CAMP[i % CAMP.length], age = u - i - 1, loose = smooth(0, 1, age);
        const p = campPose.p.clone().addScaledVector(OUT, EXIT + 0.15 * age).addScaledVector(C.d, 6 * C.v * Math.sqrt(age)).add(V(0.6 * loose * Math.sin(t * 0.6 + C.w), 0.5 * loose * Math.cos(t * 0.5 + C.w), 0));
        free.push({ i, p, s: 1 - smooth(KEEP - 2, KEEP - 1, age), q: new THREE.Quaternion().setFromAxisAngle(C.ax, 0.8 * age).multiply(campPose.q) });
      }
      const more = gather(fine ? free.filter(f => !f.own).map(f => ({ key: 'camp', id: 'c', P: { p: f.p, q: f.q }, s: f.s })) : []), b2 = atoms.length;
      more.atoms.forEach(a => atoms.push(a)); more.bonds.forEach(b => bonds.push({ a: b.a + b2, b: b.b + b2, o: b.o, s: b.s }));
      free.forEach((f, k) => { const h = campH[k % campH.length]; h.visible = near; h.position.copy(f.p); h.material.opacity = 0.5 * f.s; });
      campAt = free.filter(f => !f.own && f.s > 0.5).map(f => f.p);
    } else campAt = [];
    BS.draw(atoms, bonds, stage.cam.position.clone().sub(stage.view.at).normalize());
    drawn = { atoms, bonds };
  }

  /* ================= names ================= */
  const atomPts = re => () => drawn.atoms.filter(a => re.test(a.id) && a.el !== 'H' && (a.s == null || a.s > 0.5)).map(a => a.p.clone());
  const on = (obj, ...ts) => () => surfacePoints(obj, ts.map(f => f()));
  const partAt = (k, d) => () => GP[k].m.position.clone().add(d);
  const gW = k => GP[k].m.position;
  /* the names of the two sides stand at the picture's left edge (else at its right), clear of every protein: a place is
     offered only if the whole name, not only its point, is 0.8 nm or more from each protein (before, 30 Nov 2026, only
     the point was held clear, and "cytosol: inside the cell" lay over the G protein's other two parts) */
  const sidePts = (ys, chars, top) => { let last = null; return () => {
    if (lastK.far > 0.02) return [];
    const ppn = stage.pxPerNm(), W = stage.W, H = stage.H, w = (chars * (W < 560 ? 6.4 : 7.4) + 22) / ppn, c = stage.view.at, out = [], m = Math.min(0.8, 14 / ppn);
    const boxes = [[RO.x - 2.4, RO.x + 2, -3.4, 3.6], [XE + AC.box[0][0], XE + AC.box[1][0], -3.2, 2.6], [XE - 3.4, XE + 2.4, 2.6, 10.8]];
    for (const k of ['aN1', 'aR', 'aH', 'b', 'g']) { const q = gW(k), r = k === 'aN1' ? 2.2 : k === 'g' ? 1.6 : 2.5; boxes.push([q.x - r, q.x + r, q.y - r, q.y + r]); }
    /* (the places offered: the given heights, and one just inside the picture's own top or foot, for a near picture) */
    const edgeY = c.y + (top ? 1 : -1) * (H / 2 - (top ? 92 : 64)) / ppn, all = ys.concat(top ? (edgeY > 3.4 ? [edgeY] : []) : (edgeY < -3.6 ? [edgeY] : []));
    const offer = (y, edge, pad) => {
      /* (the point: where the name's line ends, at the name's right; the name itself lies to its left) */
      const x1 = edge < 0 ? c.x + (16 + 24 - W / 2) / ppn + w : c.x + (W / 2 - 30) / ppn, x0 = x1 - w - 24 / ppn;
      if (Math.abs(y - c.y) > (H / 2 - pad) / ppn) return;
      if (boxes.some(B => x0 < B[1] + m && x1 > B[0] - m && y - 0.5 * m / 0.8 < B[3] + m && y + 0.5 * m / 0.8 > B[2] - m)) return;
      out.push({ y, edge, p: V(x1, y, c.z) });
    };
    for (const y of all) for (const edge of [-1, 1]) offer(y, edge, 40);
    /* (a low picture, as a small phone's: the outside's name may stand in the right corner of the picture's foot, lower
       than at the left, where the scale bar stands) */
    if (!top) { const y = c.y - (H / 2 - 22) / ppn; if (y < -3.6) offer(y, 1, 20); }
    /* (the place it had comes first while it is still free: the name does not jump as the proteins move) */
    const keep = last && out.find(o => o.y === last.y && o.edge === last.edge); if (keep) { out.splice(out.indexOf(keep), 1); out.unshift(keep); }
    last = out[0] || last;
    return out.map(o => o.p); }; };
  const labels = {
    nerve: { html: 'nerve ending', side: 'l', pts: () => [V(-RN * 0.55, NY + RN * 0.45, ZR), V(-RN * 0.3, NY + RN * 0.7, ZR)] },
    gland: { html: 'gland cell', side: 'r', pts: () => [V(900, 150, ZR), V(820, 230, ZR)] },
    ves: { html: 'vesicles with amylase', side: 'l', pts: () => [V(VES[1][0] - 330, VES[1][1] - 300, ZR), V(VES[0][0] + 300, VES[0][1] - 330, ZR)] },
    gap: { html: 'synapse', side: 'r', pts: () => [V(300, -TOP - GAP / 2, ZR), V(240, -TOP - GAP / 2, ZR)] },
    nor: { html: 'noradrenaline', side: 'l', mid: 'n1', pts: () => NOR.slice(1, 7).map(m => m.h.position.clone()) },
    norB: { html: 'noradrenaline, bound', side: 'l', mid: 'n0', pts: atomPts(/^n0$/) },
    rec: { html: 'receptor for noradrenaline', side: 'l', pts: on(rec, () => RO.clone().add(V(-2.6, -0.2, 1.2)), () => RO.clone().add(V(-2.6, -1.6, 1.2)), () => RO.clone().add(V(2.4, -0.8, 1.2)), () => RO.clone().add(V(2.4, -2, 1.2))) },
    recN: null,       /* (the phone's short names stand in the list beside their long ones: a name is placed in the list's order) */
    recT: { html: 'receptor: its shape has changed', side: 'l', pts: on(rec, () => RO.clone().add(V(-2.6, -0.2, 1.2)), () => RO.clone().add(V(-2.6, -1.6, 1.2))) },
    site: { html: 'binding site', side: 'r', pts: () => [SITE.clone().add(V(0.4, 0.1, 0.3))] },
    /* (a phone: above the part, with its line, and more to the left of it: the G protein waits at the right) */
    cyt: { html: 'its part on the cytosol side', side: 'l', lean: -0.6, pts: on(h6, () => h6.getWorldPosition(V()).add(V(-1.4, 0.9, 0.8)), () => h6.getWorldPosition(V()).add(V(-1.4, 0.2, 0.8))), ptsOn: on(h6, () => h6.getWorldPosition(V()).add(V(-0.5, 2.4, 0.8))) },
    /* (a phone: the enzyme stands where this name would stand, so there the name stands above the G protein's top, with its line) */
    gp: { html: 'G protein', side: 'r', pts: on(gsB, partAt('b', V(3.4, 1.2, 0.2)), partAt('b', V(3.4, -0.2, 0.2))), ptsOn: on(gsB, partAt('b', V(-0.8, 4.2, 1)), partAt('b', V(0.4, 4.2, 1))) },
    gpB: { html: 'G protein, bound to the receptor', side: 'r', pts: on(gsB, partAt('b', V(3.4, 1.2, 0.2)), partAt('b', V(3.4, -0.2, 0.2))), ptsOn: on(gsB, partAt('b', V(-0.8, 4.2, 1)), partAt('b', V(0.4, 4.2, 1))) },
    /* (its name stands at the right of it, below the arrow of step 4; the last line length is a phone's, where the enzyme is near) */
    gbg: { html: 'the other two parts', side: 'r', gaps: [24, 52, 90, 10], lean: () => (lastK.go > 0.5 ? 0 : 1), pts: on(gsB, partAt('b', V(3.4, -0.6, 0.2)), partAt('b', V(3.4, 0.8, 0.2)), partAt('g', V(2, 2.2, 0.8)), partAt('b', V(-2.4, 1.8, 1.2)), partAt('b', V(-1.2, 3, 1.2))), ptsOn: on(gsB, partAt('b', V(0.2, 4.2, 1)), partAt('b', V(-0.8, 4.2, 1))) },
    /* (its higher points: beside the enzyme, the first one's level is the top of the other two parts, and a name there would lie on them) */
    ga: { html: 'the active part of the G protein', side: 'l', pts: on(gsA, partAt('aR', V(-2.2, 1.4, 1.4)), partAt('aH', V(-1.8, 0.6, 1.2)), partAt('aH', V(-1.6, 1.4, 1.2)), partAt('aR', V(-2, 2.6, 1.4)), partAt('aR', V(-2.2, -0.4, 1.4))) },
    gaN: null,
    tails: { html: 'lipid tails', side: 'r', lv: 'x', pts: () => anchors.map(A => A.tail.position.clone().add(V(0.15, -0.55, 0.2))).sort((p, q) => q.x - p.x) },
    gdp: { html: '<i>GDP</i>', side: 'l', lv: 'x', mid: 'gdp', pts: atomPts(/^gdp$/) },
    gtp: { html: '<i>GTP</i>', side: 'l', lv: 'x', mid: 'gtp', pts: atomPts(/^gtp$/) },
    enz: { html: 'enzyme', side: 'r', pts: on(enzC, () => EO.clone().add(V(2.4, 8.8, 1.4)), () => EO.clone().add(V(2.2, 7.2, 1.4))) },
    enzM: { html: 'enzyme', side: 'r', pts: on(enzS, () => EO.clone().add(V(3.6, 0.6, 1.6)), () => EO.clone().add(V(3.4, -1.2, 1.6))) },
    as: { html: 'active site of the enzyme', side: 'r', pts: () => [ACT.clone().add(V(0.6, -0.3, 0.8)), ACT.clone().add(V(0.8, 0.5, 0.8))] },
    asN: null,
    atp: { html: 'ATP', side: 'r', mid: 'a', pts: atomPts(/^a$/) },
    camp1: { html: 'cAMP', side: 'r', mid: 'a', pts: atomPts(/^a$/) },
    ppi: { html: '<i>pyrophosphate</i>: two phosphate groups', side: 'l', lv: 'x', mid: 'pp', pts: atomPts(/^pp$/) },
    /* (first a place where the membrane is bare: at the left of the receptor. Under the G protein's foot its line would end at the lipid tails) */
    mem: { html: 'plasma membrane', side: 'l', pts: () => [-14, -15.5, -22, -19, -16, -4.5, 19, 22, 2].map(x => V(x, MEM.headY + 0.3, -0.4)) },
    outside: { html: 'outside the cell', side: 'l', gaps: [24], always: true, pts: sidePts([-6, -7.6, -4.8, -9.4, -4], 16, false) },
    inside: { html: 'cytosol: inside the cell', side: 'l', gaps: [24], always: true, pts: sidePts([6.4, 8.2, 4.8, 10.4, 12.6, 4.2], 24, true) },
    /* (a phone's picture is 375 px across: the short name of the same side) */
    insideN: { html: 'cytosol', side: 'l', gaps: [24], always: true, pts: sidePts([6.4, 8.2, 4.8, 10.4, 12.6, 14.4, 4.2], 7, true) },
    /* (the last one: its molecule moves, and a name placed before the two sides' names took their places as it moved) */
    camp: { html: 'cAMP: the second messenger', side: 'l', mid: 'c', pts: () => campAt.map(p => p.clone()) }
  };
  /* a phone's picture is 375 px across: there a long name has no room beside its part and would stand on it. So the phone
     has the short form of three names (the step's own title and words say the rest) */
  const short = (k, html) => Object.assign({}, labels[k], { html });
  labels.recN = short('rec', 'receptor'); labels.asN = short('as', 'active site');
  /* (the active part's short name may also stand just above its part) */
  /* (a short line only: a long one, from the far left, ran along the top of the other two parts: the phone, step 7) */
  /* (a small phone has no room beside the two parts: there each name stands above its own part with its line, the active
     part's to the left of its line and the other two parts' to the right of theirs, so that neither lies over the other's part) */
  labels.gaN = Object.assign(short('ga', 'the active part'), { gaps: [10, 24], lean: () => (lastK.go > 0.5 ? 0 : -1), pts: on(gsA, partAt('aR', V(-2.2, 1.4, 1.4)), partAt('aH', V(-1.8, 0.6, 1.2)), partAt('aH', V(-1.6, 1.4, 1.2))), ptsOn: on(gsA, partAt('aH', V(0, 1.7, 1)), partAt('aH', V(1.4, 1.9, 1)), partAt('aR', V(0.4, 2.6, 1))) });
  /* (a name that finds no room beside its part stands above it with a short line down to it: stage.js `tick`) */
  for (const k in labels) labels[k].tick = true;
  /* no name stands on a protein's middle: the picture keeps each name clear of these places (a name's line may still
     end on the protein's edge) */
  function keepOut() {
    if (smooth(0, 1, lastK.far) > 0.5) return [];
    const out = [], box = (c, rx, ry) => { let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const q = stage.project(V(c.x + sx * rx, c.y + sy * ry, c.z)); if (!q[2]) return; l = Math.min(l, q[0]); r = Math.max(r, q[0]); t = Math.min(t, q[1]); b = Math.max(b, q[1]); } out.push({ l, r, t, b }); };
    box(RO.clone().add(V(-0.4, 2, 0)), 1.1, 1.2);                                   /* the receptor's part on the cytosol side */
    box(gW('aR'), 1.9, 1.8); box(gW('aH'), 1.2, 1.1); box(gW('b').add(V(0, 0.5, 0)), 1.9, 2.8);     /* (the other two parts: up to the top of the smallest one) */
    box(EO.clone().add(V(-0.6, 0, 0)), 2.3, 1.9); box(EO.clone().add(V(-0.2, 4.1, 0)), 1.2, 2.1); if (lastK.win < 0.5) box(EO.clone().add(V(-1.3, 7.8, 0)), 2.0, 1.6);   /* (the enzyme: in the membrane, its stalk, its top as far as its left lobe) */
    return out;
  }

  /* ================= the views and the steps (their words are in text.js) ================= */
  /* (`lens`: a longer lens for the nearer pictures, so that what stands a few nanometres nearer than the scale bar's depth
     is not seen larger than it is: stage.js) */
  const D = (x, y, z) => V(x, y, z).normalize(), UP = V(0, 1, 0), dir = D(0.1, 0.04, 1);
  /* (atN, distN: a phone's picture is low and has the hint along its top: each view from a little further, the proteins a
     little lower in it, so that the names of the two sides have room) */
  const views = [
    { at: V(120, NY * 0.5, ZR), dist: 2700, dir: D(0, 0, 1), up: UP },                                       /* 0 the nerve ending and the gland cell */
    { at: V(0.5, 0.5, ZR), atN: V(0.5, 2.5, ZR), dist: 64, distN: 70, lens: 2, dir, up: UP },                 /* 1 one small piece of the membrane */
    { at: V(XR + 6, 2.6, ZR), atN: V(XR + 6, 4.4, ZR), dist: 40, distN: 46, lens: 2.5, dir, up: UP },         /* 2 the receptor, and the G protein beside it */
    { at: V(XR - 0.2, -1.5, ZR), atN: V(XR - 0.2, 1.4, ZR), dist: 24, distN: 31, lens: 2.5, dir: D(0.1, 0.02, 1), up: UP },   /* 3 noradrenaline binds */
    { at: V(XR + 4.2, 3.4, ZR), atN: V(XR + 2.9, 8.1, ZR), dist: 40, distN: 41, lens: 2.5, dir, up: UP },     /* 4 the G protein comes to the receptor (a phone: near enough for a name at each side of the G protein, the right one between it and the enzyme; the proteins low in it, since on a small phone the names stand above them) */
    { at: V(0.5, 4.6, ZR), atN: V(0.5, 6.6, ZR), dist: 56, distN: 64, lens: 2, dir, up: UP },                 /* 5 the active part moves to the enzyme */
    { at: V(XE - 2.2, 4.4, ZE), atN: V(XE - 2.4, 6.6, ZE), dist: 36, distN: 43, lens: 2.5, dir: D(0.1, 0.03, 1), up: UP },   /* 6 the enzyme, from the outside of the cell to its top */
    { at: V(0.5, 2.6, ZR), atN: V(0.5, 4.8, ZR), dist: 66, distN: 76, lens: 2, dir, up: UP },                 /* 7 the whole path */
    { at: ACT.clone().add(V(0.1, 0.9, 0.4)), atN: ACT.clone().add(V(0.05, 0.7, 0.4)), dist: 9, distN: 5.6, lens: 3, dir: D(0.08, 0.02, 1), up: UP },   /* 8 the active site, close: the atoms change places (a phone: nearer still) */
    { at: V(XR - 0.5, 0.6, ZR), atN: V(XR - 0.5, 1.9, ZR), dist: 17, distN: 19, lens: 2.5, dir: D(0.1, 0.02, 1), up: UP },  /* 9 the receptor, near: its change of shape */
    /* (10: where step 3 rests. A laptop: view 9 itself. A phone: back about as far as view 3, where the names of the two
       sides have room; near, its picture holds the receptor and no more) */
    { at: V(XR - 0.5, 0.6, ZR), atN: V(XR - 1.0, 3.2, ZR), dist: 17, distN: 36, lens: 2.5, dir: D(0.1, 0.02, 1), up: UP }    /* (a little further than view 3, the membrane a little lower: the cytosol's name has a row of its own above the name of the receptor's part, and the outside's name stands above the scale bar) */
  ];
  const way = (...ps) => () => ps.map(p => (typeof p === 'function' ? p() : p).clone());
  const SIDES = { outside: 1, inside: 1 }, SIDESN = { outside: 1, insideN: 1 };
  const steps = [
    { phases: [{ to: { cam: 0, far: 1 }, ms: 400 }, { hold: 2800, labs: { nerve: 1, gland: 1, gap: 1, ves: 1 } }, { to: { cam: 1, far: 0 }, ms: 6000 }],
      labs: { nor: 1, rec: 1, mem: 2, ...SIDES }, labsN: { nor: 1, recN: 1, ...SIDESN },
      pic: 'Sizes are true, but not the lights: each light marks noradrenaline. Drawn: the width of the gap between the nerve ending and the cell.' },
    { phases: [{ to: { cam: 2 }, ms: 2400 }], labs: { rec: 1, gp: 1, tails: 1, mem: 2, ...SIDES }, labsN: { recN: 1, gp: 1, tails: 1, ...SIDESN },
      pic: 'Measured: the human receptor (a drug was in its binding site: not drawn) and the human G protein. Drawn: its lipid tails.' },
    { phases: [{ to: { cam: 3 }, ms: 2400 }, { to: { bind: 0.55 }, ms: 2600 }, { to: { bind: 1 }, ms: 2400 }, { hold: 1800, labs: { norB: 1, site: 1 } }, { to: { cam: 9 }, ms: 1800 }, { to: { open: 0.3 }, ms: 3800 }, { to: { cam: 10 }, ms: 1200 }],
      labs: { recT: 1, cyt: 1, norB: 1, ...SIDES }, labsN: { cyt: 1, norB: 1, ...SIDESN }, arrow: way(() => wander(NOR[0], 0), MOUTH, SITE),
      pic: 'Measured: noradrenaline in the binding site (human receptor). Drawn: this part-open shape. A window is cut into the receptor.' },
    { phases: [{ to: { cam: 4 }, ms: 2400 }, { to: { dock: 1 }, ms: 3800 }, { to: { open: 1, fit: 1 }, ms: 3800 }, { hold: 1800, labs: { gpB: 1, gdp: 1 }, labsN: { gp: 1, gdp: 1 } }, { to: { gdp: 1 }, ms: 3200, lin: ['gdp'] }, { to: { gtp: 1 }, ms: 3000 }, { hold: 1400, labs: { gtp: 1 } }, { to: { act: 1 }, ms: 3800 }],
      labs: { ga: 1, gbg: 1, recT: 2, ...SIDES }, labsN: { gaN: 1, gbg: 1, ...SIDESN }, arrow: way(RO.clone().add(V(WAIT - 1.3, 5.6, 0)), RO.clone().add(V(0.9, 5.6, 0))),
      pic: 'Measured: the open receptor (held open by a small antibody); a G protein on the turkey\'s receptor, with isoprenaline. Drawn: the part that swings open; the ways of GDP and GTP.' },
    /* (the receptor, with noradrenaline but without a G protein, is not held fully open: back to step 3's shape) */
    { phases: [{ to: { cam: 5 }, ms: 2600 }, { to: { go: 1, open: 0.3 }, ms: 5600 }], labs: { ga: 1, enz: 1, gbg: 1, rec: 2, ...SIDES }, labsN: { gaN: 1, enz: 1, gbg: 1, ...SIDESN },
      arrow: way(bodyFrom, bodyFrom.clone().lerp(bodyTo, 0.5).add(V(0, 0.5, 0)), bodyTo),
      pic: 'Measured: the cow\'s enzyme with the active part bound. In a cell, the active part may leave the membrane on its way.' },
    /* (the enzyme whole first, with both sides of the membrane; then close, for the atoms; then back, while it makes more) */
    { phases: [{ to: { cam: 6 }, ms: 2600 }, { hold: 1400, labs: { as: 1, enzM: 1, ...SIDES }, labsN: { asN: 1, ...SIDESN } }, { to: { cam: 8, win: 1 }, ms: 2800 }, { to: { make: 0.33 / NC }, ms: 2800, lin: ['make'] }, { hold: 1900, labs: { atp: 1 } },
        { to: { make: 0.68 / NC }, ms: 3800, lin: ['make'] }, { hold: 2100, labs: { camp1: 1, ppi: 1 } }, { to: { make: 0.84 / NC }, ms: 2600, lin: ['make'] }, { to: { cam: 6, make: 1 / NC }, ms: 2800, lin: ['make'] }, { to: { make: 1 }, ms: 9000, lin: ['make'] }],
      labs: { camp: 1, as: 1, ga: 2, enzM: 2, ...SIDES }, labsN: { camp: 1, asN: 1, ...SIDESN },
      pic: 'A window is cut into the enzyme. ATP\'s place: measured in one enzyme of this kind (parts of a dog\'s and a rat\'s), with an ATP-like molecule.' },
    { phases: [{ to: { cam: 7, win: 0, make: 2 }, ms: 4200, lin: ['make'] }], labs: { norB: 1, rec: 1, gbg: 1, ga: 1, enzM: 1, camp: 1, ...SIDES }, labsN: { recN: 1, gaN: 1, enzM: 1, camp: 1, ...SIDESN },
      board: '<b>The whole path</b><span>1 noradrenaline from outside the cell binds to the receptor</span><span>2 the receptor changes shape</span><span>3 the receptor activates the G protein</span><span>4 the G protein activates the enzyme</span><span>5 the enzyme makes cAMP from ATP</span><span class="b">6 cAMP carries the signal inside the cell</span>',
      pic: 'Sizes are true, times are not. Only the named molecules are drawn. Not shown: how the signal stops.' }
  ];
  /* no name stands on an atom of the pictures that show atoms large (the active site, close; the enzyme) */
  /* the names that stay on show while a step plays: the two sides of the membrane (view.js `standing`) */
  const standing = phone => (phone ? SIDESN : SIDES);
  const avoid = () => (lastK.cam > 7.5 || (lastK.cam > 5.5 && lastK.cam < 6.5)) ? drawn.atoms.filter(a => a.el !== 'H' && (a.s == null || a.s > 0.5)) : [];
  return { group: g, knobs, views, steps, labels, draw, avoid, keepOut, standing, check, turn: true, dispose() { BS.dispose(); disposeGroup(g); tags.forEach(el => el.remove()); host.removeEventListener('toggle', onFold, true); } };
}
