/* ============================================================
   formscene.js — the picture of the film "A bilayer forms in water" (28 Nov 2026): the model of form.js drawn in 3D,
   with the membrane view's own phospholipid (scene.js lipidKit: the same head, the same two tails, the same sizes and
   colours) and its own water molecule (scene.js waterGeometry: about 0.3 nm across), every size true relative to the
   others. The block of water is a pale blue box: about 1 in 100 of its water molecules is drawn (text.js SIMPLE).
   Nothing is allocated while it runs: every molecule is an instance whose numbers are written in place.
   ============================================================ */
import * as THREE from '../vendor/three/build/three.module.min.js?v=0.185.1';
import { Y, COL, lipidKit, waterGeometry, haloTexture } from './scene.js?v=202612011753';

const BOB = 0.09, NECK = Y.head - Y.tailTop;      /* from the head's middle to where the tails begin */
const LIT_TAIL = 0xffd98f, LIT_HEAD = 0xff9fd2;      /* the followed phospholipid's own light: its tails' and its head's colour, lighter */
export const WATER_TINT = 0x58bdf0;

export function makeFormScene(F) {
  const N = F.N, NW = F.NW, group = new THREE.Group(); group.name = 'forming';
  const uT = { value: 0 }, { headMat, tailMat, headGeo, tailGeo } = lipidKit(uT, true), I4 = new THREE.Matrix4();
  /* the block is cut from more water: a molecule at a wall is cut by that wall (the renderer must allow it: localClippingEnabled) */
  const CUT = [[1, 0, 0, F.W / 2], [-1, 0, 0, F.W / 2], [0, 1, 0, F.H / 2], [0, -1, 0, F.H / 2], [0, 0, 1, F.D / 2], [0, 0, -1, F.D / 2]].map(c => new THREE.Plane(new THREE.Vector3(c[0], c[1], c[2]), c[3]));
  headMat.clippingPlanes = CUT; tailMat.clippingPlanes = CUT;
  /* where a wall cuts a head or a tail, the cut is filled (its inside is drawn in one flat colour: no hollow shell) */
  const fill = lipidKit(uT, true), flat = (m, c) => { m.side = THREE.BackSide; m.color.set(0x000000); m.emissive.set(c).multiplyScalar(0.62); m.emissiveIntensity = 1; m.transparent = false; m.clippingPlanes = CUT; };
  flat(fill.headMat, COL.head); flat(fill.tailMat, COL.tail);
  /* ---- the block of water: its far walls a pale blue, its near walls almost clear, its edges a thin line ---- */
  const box = new THREE.BoxGeometry(F.W, F.H, F.D);
  const far = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: WATER_TINT, transparent: true, opacity: 0.13, side: THREE.BackSide, depthWrite: false, fog: false }));
  const near = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: WATER_TINT, transparent: true, opacity: 0.045, side: THREE.FrontSide, depthWrite: false, fog: false }));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0x9bd8ff, transparent: true, opacity: 0.42, fog: false }));
  far.renderOrder = 0; near.renderOrder = 12; edges.renderOrder = 12; far.name = 'water-block';
  group.add(far, near, edges);
  /* ---- the phospholipids ---- */
  const heads = new THREE.InstancedMesh(headGeo, headMat, N), baseHead = new THREE.Color(COL.head), WHITE = new THREE.Color(1, 1, 1);
  const aTail = new Float32Array(N * 2 * 3);
  for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const o = (i * 2 + k) * 3; aTail[o] = F.phase[i] + k * 2.1; aTail[o + 1] = k === 1 && F.kink[i] ? 1 : 0; aTail[o + 2] = 1; }
  tailGeo.setAttribute('aTail', new THREE.InstancedBufferAttribute(aTail, 3));
  /* (how each tail is bent at this moment: scene.js lipidKit `aBow`. None is, but the tails round the join's space: see `bend`) */
  const bow = new Float32Array(N * 2 * 3); for (let k = 0; k < N * 2; k++) bow[k * 3 + 2] = 0.5;
  const bAttr = new THREE.InstancedBufferAttribute(bow, 3); bAttr.setUsage(THREE.DynamicDrawUsage); tailGeo.setAttribute('aBow', bAttr);
  const tails = new THREE.InstancedMesh(tailGeo, tailMat, N * 2);
  for (let i = 0; i < N; i++) { heads.setMatrixAt(i, I4); heads.setColorAt(i, baseHead); tails.setMatrixAt(i * 2, I4); tails.setMatrixAt(i * 2 + 1, I4); tails.setColorAt(i * 2, WHITE); tails.setColorAt(i * 2 + 1, WHITE); }
  heads.renderOrder = 3; tails.renderOrder = 1; heads.name = 'heads'; tails.name = 'tails';
  fill.tailGeo.setAttribute('aTail', tailGeo.getAttribute('aTail')); fill.tailGeo.setAttribute('aBow', bAttr);
  const headsIn = new THREE.InstancedMesh(headGeo, fill.headMat, N), tailsIn = new THREE.InstancedMesh(fill.tailGeo, fill.tailMat, N * 2);
  headsIn.instanceMatrix = heads.instanceMatrix; tailsIn.instanceMatrix = tails.instanceMatrix; headsIn.name = 'heads-cut'; tailsIn.name = 'tails-cut';
  [headsIn, tailsIn].forEach(m => { m.frustumCulled = false; m.renderOrder = 1; group.add(m); });
  /* ---- the water molecules that are drawn ---- */
  const waterMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, emissive: 0x0f4a5a, emissiveIntensity: 0.6, roughness: 0.35, transparent: true });
  const water = new THREE.InstancedMesh(waterGeometry(), waterMat, NW); water.name = 'water'; water.renderOrder = 2;
  for (let n = 0; n < NW; n++) water.setMatrixAt(n, I4);
  [heads, tails, water].forEach(m => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; group.add(m); });
  /* ---- WHERE THE TWO LARGER GROUPS JOIN: THE SPACE IS DRAWN AS TAILS (the fifth science read, 29 Nov 2026). The
     model's tails are stiff rods: as the two caps open, the four leaning end molecules of a row leave a space between
     them. It was filled with one flat shape from front to back of the block, first in the tails' colour (the third
     read), then in their shadow's (the fourth): each time a reader saw a window or a hole in the sheet ("flat,
     sharp-edged, and no rod crosses it"), and a later step teaches channels. Real tails bend and fill that space. So
     the tails of the molecules round it are DRAWN bent into it (`bend`; the model's numbers do not change: its
     molecules stay stiff rods for touching), and no shape is drawn in the space: only the tails' shadow behind them
     (the third strip below). text.js SIMPLE says so. ---- */
  /* ---- THE TAILS' SHADOW (the fourth read: a pocket in the water's colour among the tails). Where stiff rods stand
     apart, the water's colour showed through a piece of bilayer. So the walls of the block that are FAR from the camera
     carry a thin sheet in the shadow colour (read from a frame: darker than every rod) where the tails are: every
     tail lies over it, and a line of sight that passes between the tails ends on shadow, never on the water's colour.
     - At the wall opposite the camera (front or back: it changes sides when the student turns the picture past the
       side), three pieces: one behind each larger group, from its wall to 0.2 nm inside its shortest row, SHADE nm
       above and below its middle plane (under its heads), slanted as the group is; and one that joins the two from
       the moment the two caps touch (never before: water is between the two ends until then), as high at its middle
       as the join's space (to the under side of the two caps' touching heads). The camera looks a little down and
       sideways, so a line of sight reaches that wall lower and to one side: the three are moved by as much (`along`).
     - At the left and the right wall, where a group is cut (the sixth read, 29 Nov 2026: the finished sheet showed the
       water's colour at the left wall. Near a side wall a line of sight leaves the block through THAT wall, not
       through the far one): one piece on each, from front to back, shown while the camera sees that wall from inside
       the block. ---- */
  const shadeG = new THREE.Group(); shadeG.name = 'shadow'; group.add(shadeG);
  const SHADE = 1.3, EDGE = 0.04, DROP = 0.8, shadeMat = new THREE.MeshBasicMaterial({ color: 0x8f7a64, fog: false, side: THREE.DoubleSide, clippingPlanes: CUT });
  const cores = [0, 1, 2].map(g => { const m = new THREE.Mesh(g < 2 ? new THREE.PlaneGeometry(2, 2) : new THREE.BufferGeometry(), shadeMat); m.name = 'shadow-' + g; m.visible = false; m.matrixAutoUpdate = false; m.frustumCulled = false; shadeG.add(m); return m; });
  /* (the joining piece: left end, middle, right end; each above and below) */
  const midPos = new THREE.BufferAttribute(new Float32Array(18), 3); midPos.setUsage(THREE.DynamicDrawUsage);
  cores[2].geometry.setAttribute('position', midPos); cores[2].geometry.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
  /* (the two side walls' pieces: a group's middle plane is at height 0 at its wall; DROP nm more below it, for a line
     of sight that comes down from the front) */
  const sides = [0, 1].map(g => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shadeMat); m.name = 'shadow-wall-' + g; m.visible = false; m.matrixAutoUpdate = false; m.frustumCulled = false; group.add(m);
    const x = (g ? 1 : -1) * (F.W / 2 - EDGE); m.matrix.set(0, 0, 1, x, 0, SHADE + DROP / 2, 0, -DROP / 2, F.D / 2 - EDGE, 0, 0, 0, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; return m; });
  /* ---- the one that is followed: a soft light behind it (light, not size; its colours stay a phospholipid's) ---- */
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95, fog: false }));
  halo.renderOrder = 10; halo.scale.setScalar(2.5); halo.material.opacity = 0.3; group.add(halo);
  /* (the science read of the frames, 28 Nov 2026: the light hid the molecule's own tails.) The followed phospholipid is
     drawn once more IN FRONT of its light and of every other molecule (as the membrane draws a named tail again:
     scene.js setMark): its head and its two tails are always seen whole, in their own colours. */
  /* (the sixth read, 29 Nov 2026: "light between the front row's tails and a halo under the heads, not a lit molecule".
     The copy had the colours of every other molecule, so the only thing lit was the light behind it, which lay over
     its neighbours. Now the MOLECULE is what is lit: its own two colours, brighter (LIT_TAIL, LIT_HEAD are added as its
     own light), and the light behind it is smaller and fainter. It is cut by the block's side walls, top and bottom,
     as every molecule, but not by the front and back walls: a copy cut along its length showed as a hollow shell.) */
  const front = lipidKit(uT, true), onTop = m => { m.depthTest = false; m.depthWrite = false; m.transparent = true; m.clippingPlanes = CUT.slice(0, 4); };
  onTop(front.headMat); onTop(front.tailMat); front.headMat.color.set(COL.head);
  front.tailMat.emissive.set(LIT_TAIL); front.tailMat.emissiveIntensity = 0.5; front.headMat.emissive.set(LIT_HEAD); front.headMat.emissiveIntensity = 0.55;
  const fAttr = new THREE.InstancedBufferAttribute(new Float32Array(6), 3); front.tailGeo.setAttribute('aTail', fAttr);
  const fBow = new THREE.InstancedBufferAttribute(new Float32Array(6), 3); front.tailGeo.setAttribute('aBow', fBow);
  const litHead = new THREE.Mesh(headGeo, front.headMat), litTails = new THREE.InstancedMesh(front.tailGeo, front.tailMat, 2);
  litTails.setMatrixAt(0, I4); litTails.setMatrixAt(1, I4); litTails.setColorAt(0, WHITE); litTails.setColorAt(1, WHITE); litTails.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  [litHead, litTails].forEach(m => { m.frustumCulled = false; m.renderOrder = 11; m.name = 'followed'; group.add(m); });
  /* each lipid's own sideways direction (where its two tails stand beside each other): carried along as it turns */
  const sx = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const ux = F.ux[i], uy = F.uy[i], uz = F.uz[i]; let x = uy * 0 - uz * 1, y = uz * 0 - ux * 0, z = ux * 1 - uy * 0; if (x * x + y * y + z * z < 0.05) { x = 0; y = -uz; z = uy; } const l = Math.hypot(x, y, z); const a = F.roll[i], c = Math.cos(a), s = Math.sin(a), bx = uy * z - uz * y, by = uz * x - ux * z, bz = ux * y - uy * x; sx[i * 3] = (x * c + bx * s) / l; sx[i * 3 + 1] = (y * c + by * s) / l; sx[i * 3 + 2] = (z * c + bz * s) / l; }
  const wq = new THREE.Quaternion(), wr = new THREE.Quaternion(), wb = new THREE.Vector3(), wp = new THREE.Vector3(), ws = new THREE.Vector3(1, 1, 1), NONE = new THREE.Vector3(0, 0, 0), wm = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), toCam = new THREE.Vector3();
  /* THE TAILS AT THE END OF A GROUP, AND ROUND THE JOIN'S SPACE, ARE DRAWN BENT. In each row of the block the outermost
     molecule of each larger group, in each layer, has its two tails bent (the model's rods stay straight).
     - While a group is on its own, its two outermost molecules of a row (one of each layer) lie level, one above the
       other, and two stiff rods leave a slit between them from front to back of the cap: each tail is bent towards
       the middle between the two, by all the room from its own surface to that middle, so the slit is closed.
     - From the moment the two caps touch, the four molecules of a row stand round the join's space: each tail is bent
       towards the middle of the four (the middle of their tails' ends), up to about 0.6 nm when the caps are half
       open. Of a molecule's two tails, the one on the side of the space is bent by 95 % of its room, the other by
       25 %, so the two never cross.
     - Nothing in the finished sheet (the bend goes as the last eighth of the caps goes).
     The bend is greatest where the molecule's line passes nearest to that middle. */
  const at = new Int32Array(N), SITES = F.SITES, ROWS = F.Q.ROWS, LEN = F.Q.LEN, four = [0, 0, 0, 0], tips = new Float32Array(12);
  const ease = e => { e = Math.max(0, Math.min(1, e)); return e * e * (3 - 2 * e); }, TURN = Math.tan(80 * Math.PI / 180);
  let bent = 0, shade = 0;
  function bend(J, meet, tx) {
    if (!J.whole && !bent) return;
    for (let k = 0; k < N * 2; k++) { bow[k * 3] = bow[k * 3 + 1] = 0; } bent = 0;
    if (J.whole) {
      /* (join: 0 while each cap is on its own … 1 once the two caps have opened a little; open: 1 … 0 as the last eighth of the caps goes) */
      const join = meet ? ease((1 - J.cap) / 0.15) : 0, open = ease((J.cap - 0.02) / 0.1);
      for (let i = 0; i < N; i++) at[F.slot[i]] = i;
      for (let r = 0; r < ROWS; r++) {
        four[0] = at[F.endAt[0][r]]; four[1] = at[F.endAt[0][r] + SITES]; four[2] = at[F.endAt[1][r]]; four[3] = at[F.endAt[1][r] + SITES];
        for (let n = 0; n < 4; n++) { const i = four[n]; tips[n * 3] = F.px[i] + LEN * F.ux[i]; tips[n * 3 + 1] = F.py[i] + LEN * F.uy[i]; tips[n * 3 + 2] = F.pz[i] + LEN * F.uz[i]; }
        for (let n = 0; n < 4; n++) {
          const i = four[n], g = n >> 1;
          /* the middle it bends towards: of its own group's two, then (in the join) of all four */
          let cx = 0, cy = 0, cz = 0; for (let e = 0; e < 3; e++) { const own = (tips[g * 6 + e] + tips[g * 6 + 3 + e]) / 2, all = (tips[e] + tips[3 + e] + tips[6 + e] + tips[9 + e]) / 4, c = own + (all - own) * join; if (e === 0) cx = c; else if (e === 1) cy = c; else cz = c; }
          const ux = F.ux[i], uy = F.uy[i], uz = F.uz[i], wx = cx - F.px[i] - NECK * ux, wy = cy - F.py[i] - NECK * uy, wz = cz - F.pz[i] - NECK * uz, al = wx * ux + wy * uy + wz * uz;
          let qx = wx - al * ux, qy = wy - al * uy, qz = wz - al * uz; const far = Math.hypot(qx, qy, qz); if (far < 0.05) continue;
          qx /= far; qy /= far; qz /= far;
          /* (the sixth read: some tails turned back on themselves like a paper clip. A tail's line turns by the slope
             of its bend where it leaves the head plus the slope where it reaches its end: together at most TURN, well
             under a quarter turn. q: 1 / (top (1 - top)); k: the bend for each nm of length, times pi / 2) */
          const top = Math.max(0.3, Math.min(0.7, al / Y.tailL)), q = 1 / (top * (1 - top)), most = (Math.sqrt(q * q + 4 * TURN * TURN * q) - q) / (2 * TURN * q) * Y.tailL / 1.5708;
          for (let k = 0; k < 2; k++) {
            /* (side: how far this tail stands on the space's side of its molecule's line, -1 … 1; room: from this
               tail's own surface to that middle) */
            const o = (i * 2 + k) * 16, b = (i * 2 + k) * 3, sgn = k ? 1 : -1, side = sgn * (qx * tx[o] + qy * tx[o + 1] + qz * tx[o + 2]), room = open * (far - Y.tailR - 0.02 - Y.tailOff * side); if (room <= 0) continue;
            const B = Math.min(most, room * (1 + join * (0.35 * Math.max(-1, Math.min(1, 2.5 * side)) - 0.4)));
            bow[b] = B * (qx * tx[o] + qy * tx[o + 1] + qz * tx[o + 2]); bow[b + 1] = B * (qx * tx[o + 8] + qy * tx[o + 9] + qz * tx[o + 10]); bow[b + 2] = top; bent++;
          }
        }
      }
    }
    bAttr.needsUpdate = true;
  }
  let lastT = 0;
  function draw(t, camPos) {
    /* (the water's clock: it runs while a shot plays and while it waits, so the tails keep bending and each lipid keeps
       its small movement along its own length, as the membrane's lipids do: scene.js bobOf) */
    t = F.tw; uT.value = t;
    const hx = heads.instanceMatrix.array, tx = tails.instanceMatrix.array, dt = Math.max(0, Math.min(0.1, t - lastT)); lastT = t;
    for (let i = 0; i < N; i++) {
      const ux = F.ux[i], uy = F.uy[i], uz = F.uz[i], bob = BOB * Math.sin(t * 1.9 + F.phase[i]), px = F.px[i] - bob * ux, py = F.py[i] - bob * uy, pz = F.pz[i] - bob * uz;
      let o = i * 16; hx[o + 12] = px; hx[o + 13] = py; hx[o + 14] = pz;
      /* its sideways direction: kept at a right angle to its length, and turned slowly about it */
      let x = sx[i * 3], y = sx[i * 3 + 1], z = sx[i * 3 + 2];
      const d = x * ux + y * uy + z * uz; x -= d * ux; y -= d * uy; z -= d * uz;
      const a = F.spin[i] * dt, c = Math.cos(a), s = Math.sin(a), bx = uy * z - uz * y, by = uz * x - ux * z, bz = ux * y - uy * x;
      x = x * c + bx * s; y = y * c + by * s; z = z * c + bz * s;
      const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; sx[i * 3] = x; sx[i * 3 + 1] = y; sx[i * 3 + 2] = z;
      /* a tail hangs along its own -y: so its y axis is the way from the tails to the head, its z axis completes them */
      const yx = -ux, yy = -uy, yz = -uz, zx = y * yz - z * yy, zy = z * yx - x * yz, zz = x * yy - y * yx;
      const nx = px + NECK * ux, ny = py + NECK * uy, nz = pz + NECK * uz;
      for (let k = 0; k < 2; k++) {
        o = (i * 2 + k) * 16; const sgn = k ? 1 : -1;
        tx[o] = x; tx[o + 1] = y; tx[o + 2] = z; tx[o + 4] = yx; tx[o + 5] = yy; tx[o + 6] = yz; tx[o + 8] = zx; tx[o + 9] = zy; tx[o + 10] = zz;
        tx[o + 12] = nx + sgn * Y.tailOff * x; tx[o + 13] = ny + sgn * Y.tailOff * y; tx[o + 14] = nz + sgn * Y.tailOff * z;
      }
    }
    heads.instanceMatrix.needsUpdate = tails.instanceMatrix.needsUpdate = true;
    /* (the model is told where the camera stands: it keeps the water out of the line of sight to a group's tails, and
       says which water molecules are shown at this moment: form.js `hide`) */
    if (camPos) F.setEye(camPos.x, camPos.y, camPos.z);
    F.hide();
    for (let n = 0; n < NW; n++) {
      wb.set(F.wAx[n], F.wAy[n], F.wAz[n]).normalize(); wq.setFromUnitVectors(UP, wb); wr.setFromAxisAngle(wb, F.wRoll[n]); wq.premultiply(wr);
      wm.compose(wp.set(F.wX[n], F.wY[n], F.wZ[n]), wq, F.hid[n] ? NONE : ws); water.setMatrixAt(n, wm);
    }
    water.instanceMatrix.needsUpdate = true;
    const J = F.join(), meet = J.whole && J.gapOn > 0.98 && Math.abs(J.ya - J.yb) < 0.3;
    bend(J, meet, tx);
    /* (the shadow stands just inside the wall that is FAR from the camera: every row of tails lies over it. The camera
       looks a little down and sideways: a line of sight that passes between the tails at the front reaches the far
       wall lower and to one side, by `along` of where the camera stands; the shadow is moved by as much) */
    { const ends = [0, 0], high = [0, 0], zs = (camPos && camPos.z < 0 ? 1 : -1) * (F.D / 2 - EDGE);
      if (camPos) { const along = F.D / Math.max(6, Math.abs(camPos.z) - F.D / 2); shadeG.position.set(Math.max(-0.6, Math.min(0.6, -camPos.x * along)), Math.max(-0.9, Math.min(0.9, -camPos.y * along)), 0); }
      for (let g = 0; g < 2; g++) {
        const m = cores[g]; m.visible = J.whole;
        /* (a side wall's piece: while the camera stands on the inner side of that wall) */
        sides[g].visible = J.whole && (!camPos || (g ? camPos.x < F.W / 2 : camPos.x > -F.W / 2));
        if (!m.visible) continue;
        /* (from 1 nm beyond its wall, where it is cut, to its shortest row's end; y rises with the group's slant) */
        const dir = g ? -1 : 1, xw = dir * -F.W / 2, x0 = xw - dir, x1 = xw + dir * (J.inner[g] - 0.2), cx = (x0 + x1) / 2, hl = Math.abs(x1 - x0) / 2, k = J.slant[g] * dir;
        m.matrix.set(hl, 0, 0, cx, k * hl, SHADE, 0, k * (cx - xw), 0, 0, 1, zs, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true;
        ends[g] = x1; high[g] = k * (x1 - xw);
      }
      { const m = cores[2]; m.visible = meet && ends[1] > ends[0]; shade = 0;
        if (m.visible) { shade = Math.min(SHADE, Math.max(0.5, J.tipY(J.cap) - 0.45)); const xm = (J.xa + J.xb) / 2, ym = (J.ya + J.yb) / 2, p = midPos.array;
          p[0] = ends[0]; p[1] = high[0] + SHADE; p[3] = ends[0]; p[4] = high[0] - SHADE; p[6] = xm; p[7] = ym + shade; p[9] = xm; p[10] = ym - shade; p[12] = ends[1]; p[13] = high[1] + SHADE; p[15] = ends[1]; p[16] = high[1] - SHADE; for (let e = 2; e < 18; e += 3) p[e] = zs; midPos.needsUpdate = true; } } }
    const i = F.lit; halo.visible = lit && i >= 0; litHead.visible = litTails.visible = halo.visible;
    if (halo.visible) {
      litHead.position.set(hx[i * 16 + 12], hx[i * 16 + 13], hx[i * 16 + 14]);
      const la = litTails.instanceMatrix.array; for (let e = 0; e < 32; e++) la[e] = tx[i * 32 + e]; litTails.instanceMatrix.needsUpdate = true;
      for (let k = 0; k < 2; k++) { fAttr.setXYZ(k, aTail[(i * 2 + k) * 3], aTail[(i * 2 + k) * 3 + 1], aTail[(i * 2 + k) * 3 + 2]); fBow.setXYZ(k, bow[(i * 2 + k) * 3], bow[(i * 2 + k) * 3 + 1], bow[(i * 2 + k) * 3 + 2]); } fAttr.needsUpdate = fBow.needsUpdate = true; halo.position.set(F.px[i] + 0.8 * F.ux[i], F.py[i] + 0.8 * F.uy[i], F.pz[i] + 0.8 * F.uz[i]); if (camPos) halo.position.add(toCam.copy(camPos).sub(halo.position).normalize().multiplyScalar(0.9)); }
  }
  let lit = true;
  /* points that names end on: the lit phospholipid's head and the middle of its tails; a place in open water */
  /* (the third read: the two names' boxes stood on the molecule they name. The head's name ends on the top of the head,
     the tails' name on their under side: the boxes then stand above and below the molecule, clear of it) */
  const headPoint = out => out.set(F.px[F.lit], F.py[F.lit] + 0.42, F.pz[F.lit]);
  const tailPoint = out => { const i = F.lit, s = NECK + 0.55 * Y.tailL; return out.set(F.px[i] + s * F.ux[i], F.py[i] + s * F.uy[i] - 0.44, F.pz[i] + s * F.uz[i]); };
  /* a pressed name lights its part, as in the membrane (the others dim, none is hidden) */
  const DIM = 0.34, mats = { head: headMat, tail: tailMat, water: waterMat }, fk = {}, ft = {};
  for (const [g, m] of Object.entries(mats)) { fk[g] = ft[g] = 1; m.userData.c0 = m.color.clone(); m.userData.e0 = m.emissiveIntensity; }
  function setFocus(list, kind, now) { const all = !list || !list.length; for (const g of Object.keys(mats)) { ft[g] = all || list.includes(g) ? 1 : DIM; if (now) fk[g] = ft[g] + 1e-3; } }
  function easeFocus(dt) {
    const k = Math.min(1, dt * 7);
    for (const g of Object.keys(mats)) { if (fk[g] === ft[g]) continue; fk[g] += (ft[g] - fk[g]) * k; if (Math.abs(fk[g] - ft[g]) < 0.004) fk[g] = ft[g]; const m = mats[g]; m.color.copy(m.userData.c0).multiplyScalar(fk[g]); m.emissiveIntensity = m.userData.e0 * fk[g]; }
  }
  function dispose() { [heads, tails, tailsIn, water, far, near, edges, ...cores, ...sides].forEach(m => { m.geometry.dispose(); }); [shadeMat, headMat, tailMat, fill.headMat, fill.tailMat, front.headMat, front.tailMat, waterMat, far.material, near.material, edges.material, halo.material].forEach(m => m.dispose()); halo.material.map.dispose(); }
  return { group, draw, setFocus, easeFocus, focusOf: g => fk[g], dispose, headPoint, tailPoint, heads, tails, water, setLit: on => { lit = !!on; }, get lit() { return lit; },
    /* (the check: how many of each are drawn, and how large one water molecule and one phospholipid are) */
    counts: () => ({ heads: heads.count, tails: tails.count, water: water.count, cores: cores.filter(m => m.visible).length, walls: sides.filter(m => m.visible).length, shade, bent }),
    /* (the check) every tail at this moment: where it hangs (its matrix) and how it is bent */
    tailsNow: () => ({ tx: Array.from(tails.instanceMatrix.array), bow: Array.from(bow), tailL: Y.tailL, tailR: Y.tailR, headR: Y.headR }) };
}
