/* ============================================================
   form.js — the model behind the film "A bilayer forms in water" (the membrane view's step 1; 28 Nov 2026), as numbers
   only (no drawing here, so node and the check tool can run it; scene.js makeFormScene draws it).
   The plan Daniel said yes to (28 Nov 2026, in the places chat: "Yes, build it"): phospholipids mixed through water,
   each pointing in its own direction; they move at random; small uneven groups form, change and join; at the end ONE
   sheet, two molecules thick, from wall to wall of the block (SL B1.1.12, B2.1.1).

   WHAT IT IS, AND WHAT IT IS NOT. A drawn path, not a calculation of every atom (text.js SIMPLE says so): each
   phospholipid has a place in the finished sheet, and on the way a place in a small group and then in a larger one.
   It moves at random (a random velocity that changes smoothly, as in sim.js) and is drawn towards its place by a pull
   that starts at nothing; molecules that touch push each other apart, so none passes through another. A group is a
   small uneven piece of two layers whose edge molecules lean outwards; it turns and drifts as one body, then joins its
   neighbours.
   THE PICTURE'S RULE IS WATER'S (the science read of the plan: tails do not attract each other more than water does,
   and water does not push them). The drawn water molecules move all the time. One that meets a head stays at it for a
   time; one that meets another water molecule stays with it for a time; none is ever at a tail: a water molecule
   keeps WATER_GAP nm clear of every tail, so none is between tails or inside a group at any moment.

   NUMBERS (nm; seconds of the picture):
   - 0.6 nm² for each phospholipid in a layer (sim.js: "phospholipids about 0.8 nm apart, 0.6 nm² each"), so a sheet of
     COLS × ROWS places in each layer is W × D nm and holds 2 × COLS × ROWS phospholipids: the number fits the sheet;
   - a phospholipid as scene.js draws it: its head's middle 2.0 nm from the middle of the bilayer, its tails ending
     1.94 nm from the head's middle; five beads along it for touching (head 0.40 nm, tails about 0.37 nm in radius),
     each overlapping the next, so that no other molecule passes between two of them;
   - a water molecule about 0.3 nm across (scene.js waterGeometry). About 1 in 100 is drawn (text.js SIMPLE).
   ============================================================ */
export const FORM = {
  A: 0.6, COLS: 18, ROWS: 7, H: 18,
  DT: 1 / 60,
  HEAD_Y: 2.0, LEN: 1.94,               /* scene.js Y.head; the tails' ends from the head's middle (0.34 + 1.6) */
  BEAD_S: [0, 0.45, 0.85, 1.25, 1.6], BEAD_R: [0.40, 0.36, 0.37, 0.37, 0.36],      /* (near enough to each other that no other molecule passes between two beads) */
  TAIL0: 0.45,                          /* where the tails begin, from the head's middle (for the water's rule) */
  WATER_GAP: 0.58, WATER_KEEP: 0.66,   /* (the model keeps it WATER_KEEP away while it can: room for a tail that comes towards it) */
  WATER_SOFT: 1.05,
  SIGHT: 0.7, SIGHT0: 0.6, SHOW_GAP: 0.5, SHOW_SIGHT: 0.6,   /* (a water molecule nearer than SHOW_GAP to a tail, or seen within SHOW_SIGHT of a gathered tail, is not shown at that moment) */              /* a drawn water molecule is never seen within SIGHT nm of the middle line of a gathered tail (from SIGHT0 nm below the head's middle: over a head it may be seen) */                      /* a water molecule's middle is never nearer than this to the middle line of a phospholipid's tails */
  HEAD_GAP: 0.55,                       /* a water molecule at a head: its middle this far from the head's middle (they touch) */
  NW: 340,
  T2: 18, T3: 16, SETTLE: 200,                       /* how long the groups take to form and join (shot 2), and the sheet to form (shot 3) */
  D_LIPID: 0.22, TAU: 0.5, PULL: 3.2, D_ROT: 0.5,
  D_WATER: 2.4, TAU_W: 0.22,
  STAY_HEAD: 3.2, STAY_WATER: 1.3, FREE_MIN: 0.9,   /* mean time a water molecule stays at a head, with another water molecule; then free at least this long */
  SEED: 102,
  /* THE PHOSPHOLIPID THAT THE FILM FOLLOWS, chosen with the seed (the fourth science read, 29 Nov 2026: "only pieces of
     it show"). At the start it lies across the picture near the front, with 1 nm of room round it among the molecules
     in front of it; while shot 2 waits it stands upright in the front row of a group, away from the walls and from the
     cap; in the sheet it is in the front row. tools/form-check.mjs measures all of that, and names the molecules that
     would do if the seed is changed. */
  LIT: 118
};
const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* sums, products and square roots only: these give the same number on every computer, to the last bit, and so the
   phospholipids take the same paths everywhere (the check tool proves the paths of this one film). Math.sin, Math.exp,
   Math.hypot and x ** 2 are not used: a browser may round them in its own way. */
const sq = x => x * x, hyp2 = (x, y) => Math.sqrt(x * x + y * y), hyp3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z), hyp4 = (x, y, z, w) => Math.sqrt(x * x + y * y + z * z + w * w);
const PI = 3.141592653589793, TWO_PI = 6.283185307179586;
function sin(x) {
  x -= TWO_PI * Math.round(x / TWO_PI); if (x > PI / 2) x = PI - x; else if (x < -PI / 2) x = -PI - x;
  const x2 = x * x;
  return x * (1 + x2 * (-1 / 6 + x2 * (1 / 120 + x2 * (-1 / 5040 + x2 * (1 / 362880 + x2 * (-1 / 39916800 + x2 / 6227020800))))));
}
const cos = x => sin(x + PI / 2);
/* the angle whose sine is x (0 … 1), by sums, products and one square root */
const atS = x => { const x2 = x * x; return x * (1 + x2 * (-1 / 3 + x2 * (1 / 5 + x2 * (-1 / 7 + x2 * (1 / 9 + x2 * (-1 / 11 + x2 / 13)))))); };
const at1 = t => t > 1 ? PI / 2 - at1(1 / t) : t > 0.41421356 ? PI / 4 + atS((t - 1) / (t + 1)) : atS(t);
const asinD = x => x >= 0.9999999 ? PI / 2 : x <= 0 ? 0 : at1(x / Math.sqrt(1 - x * x));
/* a curve that falls from 1 towards 0 as x grows (close to e to the power -x) */
const fall = x => 1 / (1 + x * (1 + x * (0.5 + x * (1 / 6 + x / 24))));
const smooth = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export function makeForm(seed = FORM.SEED, o = null) {
  const Q = o ? Object.assign({}, FORM, o) : FORM;
  /* two streams of random numbers: the phospholipids' own (so their paths are the same whatever the water does, and
     however long a shot waits), and the water's */
  const rs = new Int32Array([seed | 0]);      /* (the place in the phospholipids' stream: kept and brought back with a moment of the film) */
  const R = () => { let a2 = rs[0] = rs[0] + 0x6D2B79F5 | 0, t = Math.imul(a2 ^ a2 >>> 15, 1 | a2); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, RW = mulberry(seed * 7919 + 13);
  /* a bell-shaped random number, by sums only: four even ones added (mean 0, variance 1) */
  const gauss = () => (R() + R() + R() + R() - 2) * 1.7320508075688772, gaussW = () => (RW() + RW() + RW() + RW() - 2) * 1.7320508075688772;
  /* a direction with every way equally likely: a point of a cube that falls inside the ball, set to length 1 */
  const anyWay = (rnd, out) => { for (;;) { const x = rnd() * 2 - 1, y = rnd() * 2 - 1, z = rnd() * 2 - 1, l2 = x * x + y * y + z * z; if (l2 > 1 || l2 < 0.01) continue; const l = Math.sqrt(l2); out[0] = x / l; out[1] = y / l; out[2] = z / l; return out; } };
  const way = [0, 0, 0];
  const a = Math.sqrt(Q.A / 0.8660254), rowStep = a * 0.8660254, W = Q.COLS * a, D = Q.ROWS * rowStep, H = Q.H;
  const HW = W / 2, HD = D / 2, HH = H / 2, SITES = Q.COLS * Q.ROWS, N = SITES * 2, LEN = Q.LEN;

  /* ---- the finished sheet: a place for each phospholipid ---- */
  const sx = new Float32Array(SITES), sz = new Float32Array(SITES);
  for (let r = 0; r < Q.ROWS; r++) for (let c = 0; c < Q.COLS; c++) { const s = r * Q.COLS + c; sx[s] = -HW + (c + 0.25 + 0.5 * (r % 2)) * a; sz[s] = -HD + (r + 0.5) * rowStep; }

  /* ---- the small groups and the larger ones: uneven pieces of the sheet (each place belongs to the nearest of some
     points thrown at random, some points counting for more) ---- */
  function darts(dmin, pad) {
    const pts = [];
    for (let tries = 0; tries < 6000; tries++) {
      const x = (R() * 2 - 1) * (HW - pad), z = (R() * 2 - 1) * (HD - pad);
      if (pts.every(p => hyp2(p[0] - x, p[1] - z) >= dmin)) pts.push([x, z, 0.78 + R() * 0.5]);
    }
    return pts;
  }
  const cSeed = darts(2.3, 0.5);
  const siteC = new Int16Array(SITES), M = cSeed.length;
  for (let s = 0; s < SITES; s++) { let best = 0, bd = 1e9; for (let m = 0; m < M; m++) { const d = hyp2(sx[s] - cSeed[m][0], sz[s] - cSeed[m][1]) / cSeed[m][2]; if (d < bd) { bd = d; best = m; } } siteC[s] = best; }
  /* (a point that took no place, or one alone, joins its neighbour: every group has at least 3 places) */
  const cCount = m => { let n = 0; for (let s = 0; s < SITES; s++) if (siteC[s] === m) n++; return n; };
  for (let m = 0; m < M; m++) if (cCount(m) > 0 && cCount(m) < 3) for (let s = 0; s < SITES; s++) if (siteC[s] === m) { let best = -1, bd = 1e9; for (let k = 0; k < M; k++) { if (k === m || cCount(k) < 3) continue; const d = hyp2(sx[s] - cSeed[k][0], sz[s] - cSeed[k][1]); if (d < bd) { bd = d; best = k; } } siteC[s] = best; }
  const cList = []; for (let m = 0; m < M; m++) if (cCount(m)) cList.push(m);
  const cIndex = new Int16Array(M).fill(-1); cList.forEach((m, k) => { cIndex[m] = k; });
  for (let s = 0; s < SITES; s++) siteC[s] = cIndex[siteC[s]];
  const NC = cList.length, cCx = new Float32Array(NC), cCz = new Float32Array(NC), cN = new Int16Array(NC);
  for (let s = 0; s < SITES; s++) { const m = siteC[s]; cCx[m] += sx[s]; cCz[m] += sz[s]; cN[m]++; }
  for (let m = 0; m < NC; m++) { cCx[m] /= cN[m]; cCz[m] /= cN[m]; }
  /* THE TWO LARGER GROUPS (the second science read, 28 Nov 2026). A small group joins the left one or the right one:
     the line between them is where the small groups' own outlines meet, to one side of the block's middle, so the two
     are uneven. Each larger group reaches from its wall of the block, where it is cut (the block is cut from more
     water with more phospholipids), to a free end with a cap of heads. */
  const cG = new Int16Array(NC), X0 = (R() < 0.5 ? -1 : 1) * (1.1 + R() * 0.9);
  for (let m = 0; m < NC; m++) cG[m] = cCx[m] < X0 ? 0 : 1;
  const NG = 2, gCx = new Float32Array(NG), gCz = new Float32Array(NG), gN = new Int16Array(NG), gLen = new Float32Array(NG);
  for (let s = 0; s < SITES; s++) { const g = cG[siteC[s]]; gCx[g] += sx[s]; gCz[g] += sz[s]; gN[g]++; gLen[g] = Math.max(gLen[g], g ? HW - sx[s] : sx[s] + HW); }
  for (let g = 0; g < NG; g++) { gCx[g] /= gN[g]; gCz[g] /= gN[g]; }

  /* ---- a place's distance from the edge of its group, and the way out of the group there (for the lean of the edge
     molecules): once for the small groups, once for the larger ones. A wall of the block is an edge too, until the
     sheet is whole. ---- */
  /* xWalls: the left and the right wall of the block count as edges (a small group, free in the water). For a larger
     group they do not: it is cut at its wall, and only the line to the other group is its edge. */
  /* THE CAP AT THE END OF A GROUP: its outermost molecules lean CAP_MAX from upright; the lean falls to upright over
     CAP_W nm from the end. The ends of a leaning molecule's tails are drawn in by 0.25 nm for each nm of its length
     that its head reaches outwards, so that the edge closes; one that lies almost level is moved OUT instead (by up
     to 0.2 nm), so that the molecule behind it in its row, which leans less, has room to lie over the end of its
     tails (pullOf: by the 7th power of the reach, so only the last 20° count). */
  const CAP_MAX = 88 * PI / 180, CAP_W = 2.5, SIN_CAP = sin(CAP_MAX), LIFT = 0.36;
  const pullOf = r => { const r2 = r * r, r4 = r2 * r2; return 0.25 - 0.45 * r4 * r2 * r; };
  /* (how far the head of an outermost molecule reaches beyond its place) */
  const TIP = (LEN - pullOf(SIN_CAP)) * SIN_CAP;
  function rims(of, xWalls) {
    const rho = new Float32Array(SITES), nx = new Float32Array(SITES), nz = new Float32Array(SITES);
    for (let s = 0; s < SITES; s++) {
      let dmin = xWalls ? Math.min(sx[s] + HW, HW - sx[s]) + a / 2 : 99, ox = 0, oz = 0;
      const wall = (d, x, z) => { const k = fall(d / 0.9); ox += x * k; oz += z * k; };
      if (xWalls) { wall(sx[s] + HW, -1, 0); wall(HW - sx[s], 1, 0); }
      for (let t = 0; t < SITES; t++) {
        if (of(t) === of(s)) continue;
        const dx = sx[t] - sx[s], dz = sz[t] - sz[s], d = hyp2(dx, dz);
        if (d < dmin) dmin = d;
        if (d < 3.4) { const k = fall(d / 0.9) / d; ox += dx * k; oz += dz * k; }
      }
      rho[s] = Math.max(0, dmin - a / 2); const l = hyp2(ox, oz) || 1; nx[s] = ox / l; nz[s] = oz / l;
    }
    /* how far a place's molecule leans outwards (radians). The science read of the frames (28 Nov 2026): the end of a
       group showed bare tails to the water. So the end of a group is a rounded cap of heads: its outermost molecules
       lie almost level (88° from upright), heads outwards, and the lean falls evenly to upright over CAP_W nm from the
       end (the same from above and from below: seen from the side, a half-circle of heads). A group too small to have
       upright molecules in its middle gets a narrower cap and less of it, so that it is still a piece of two layers
       and never a ball of heads. */
    /* (the fourth read, 29 Nov 2026: the caps had openings between their heads, with tails side-on to the water. Two
       things were wrong. A row of places has a molecule every `a` nm, and a molecule that leans carries its head
       outwards: the heads of ONE row then stand about 1.7 nm apart along the cap, twice a head's width. The rows of
       the sheet are shifted against each other by half a place, so the heads of the next row can stand in those
       openings: but only if the lean goes by how far a place is from the END, measured along the row and counting the
       rows beside it (`dep`: 0 for the row that reaches farthest, a/2 for the rows between, and so on). The lean went
       by the distance to the nearest place of another group, which is the same for both kinds of row: so both
       outermost molecules lay level, one behind the other, and the openings of one row stood behind the openings of
       the next. Now the rows lean 88°, 59°, 30° and 73°, 44°, 15° in turn: a head every 0.8 to 0.9 nm along the cap.) */
    /* (the fifth read, 29 Nov 2026: where the end of a group runs slantwise across the rows, each row reaches farther
       than the row on one side of it and less far than the row on the other. Every such row then counted as a row
       that reaches farthest, all their outermost molecules lay level, and no head stood over the tails of the row at
       the back: the camera, which looks down a little, saw a tail there with its side to the water. So `dep` is
       taken against each of the two rows beside it apart, and of the two results a row with an even number takes
       the smaller, a row with an odd number the larger: along a slanted end the rows lean 88° and 73° in turn, as
       they do along a straight one.) */
    const dep = new Float32Array(SITES);
    for (let s = 0; s < SITES; s++) {
      const r = (s / Q.COLS) | 0; let own = xWalls ? Math.min(sx[s] + HW, HW - sx[s]) : 99, nA = 99, nB = 99;
      for (let t = 0; t < SITES; t++) { if (of(t) === of(s)) continue; const dr = ((t / Q.COLS) | 0) - r; if (dr < -1 || dr > 1) continue; const e = Math.abs(sx[t] - sx[s]) - a / 2; if (dr === 0) { if (e < own) own = e; } else if (dr < 0) { if (e < nA) nA = e; } else if (e < nB) nB = e; }
      const dA = Math.min(own, nA), dB = Math.min(own, nB);
      dep[s] = Math.max(0, r % 2 ? Math.max(dA, dB) : Math.min(dA, dB));
    }
    const deep = {}; for (let s = 0; s < SITES; s++) deep[of(s)] = Math.max(deep[of(s)] || 0, rho[s]);
    const cap = new Float32Array(SITES);
    /* (a cap only where the end is seen from the side, facing left or right. An edge that faces the camera or the back
       wall is left as a cut face, like the block's own front: a molecule that lay level there, head towards the
       camera, was drawn as a head in the middle of the tails.) */
    for (let s = 0; s < SITES; s++) { const dg = deep[of(s)], t = Math.max(0, 1 - dep[s] / Math.min(CAP_W, Math.max(0.9, 0.8 * dg))); cap[s] = CAP_MAX * t * Math.min(1, dg / 1.5) * smooth(Math.abs(nx[s]), 0.35, 0.8); nz[s] = 0; nx[s] = nx[s] < 0 ? -1 : 1; }
    /* (the sine of that lean: how far the molecule's head reaches outwards, as a share of its length) */
    const reach = new Float32Array(SITES); for (let s = 0; s < SITES; s++) reach[s] = sin(cap[s]);
    /* (how far the end of its tails is drawn in, for each nm that its head reaches outwards: PULL_IN) */
    const pull = new Float32Array(SITES); for (let s = 0; s < SITES; s++) pull[s] = pullOf(reach[s]);
    return { rho, nx, nz, cap, reach, pull };
  }
  const rimC = rims(s => siteC[s], true), rimG = rims(s => cG[siteC[s]], false);
  /* how far a place is from the middle of its small group (0 the middle … 1 its edge): a group gathers from its middle
     outwards, so that the water between its molecules always has a way out */
  const nearC = [];      /* for each place: the small groups that own it or a place beside it */
  for (let s = 0; s < SITES; s++) { const set = new Set([siteC[s]]); for (let t = 0; t < SITES; t++) if (hyp2(sx[t] - sx[s], sz[t] - sz[s]) < a * 1.05) set.add(siteC[t]); nearC.push([...set]); }
  const rank = new Float32Array(SITES);
  { const far = new Float32Array(NC); for (let s = 0; s < SITES; s++) { const m = siteC[s]; rank[s] = hyp2(sx[s] - cCx[m], sz[s] - cCz[m]); if (rank[s] > far[m]) far[m] = rank[s]; } for (let s = 0; s < SITES; s++) rank[s] /= far[siteC[s]] || 1; }

  /* ---- where each group is while it is free: turned and moved as one body (q: quaternion, c: its middle) ---- */
  const qMake = (ax, ay, az, ang) => { const l = hyp3(ax, ay, az) || 1, s = sin(ang / 2) / l; return [ax * s, ay * s, az * s, cos(ang / 2)]; };
  const qSlerpI = (q, e, out) => {      /* from q (e = 0) to no turn at all (e = 1) */
    const sgn = q[3] < 0 ? -1 : 1, k = 1 - e, x = sgn * q[0] * k, y = sgn * q[1] * k, z = sgn * q[2] * k, w = sgn * q[3] * k + e, l = Math.sqrt(x * x + y * y + z * z + w * w);
    out[0] = x / l; out[1] = y / l; out[2] = z / l; out[3] = w / l; return out;
  };
  const rot = (q, x, y, z, out) => {
    const tx = 2 * (q[1] * z - q[2] * y), ty = 2 * (q[2] * x - q[0] * z), tz = 2 * (q[0] * y - q[1] * x);
    out[0] = x + q[3] * tx + (q[1] * tz - q[2] * ty); out[1] = y + q[3] * ty + (q[2] * tx - q[0] * tz); out[2] = z + q[3] * tz + (q[0] * ty - q[1] * tx); return out;
  };
  /* HOW A LARGER GROUP STANDS IN THE BLOCK. It is fixed at its wall and SLANTED: from the wall its places stand higher
     and higher (the left group or the right one), or lower and lower (the other), and its molecules stay upright. So
     its cut end stays flat on the wall, nothing in it is pressed together, and the two free ends stand apart, one
     above the sheet's level and one below it. (A piece that was BENT pressed the heads of its inner layer together, and
     end molecules then found no room for their places.) It is also a little shorter than its place in the sheet (its
     places 5 % nearer to each other along the block, so that the heads just touch: SHORT) and stands INTO nm farther
     into its wall (about 1.3 nm; the block is cut from more: what passes the wall is not in the picture). Together
     that leaves the room that two whole caps need, tip to tip (TOUCH: twice a cap's reach beyond its outermost
     place and one head's width, less the a nm that two neighbours of the sheet stand apart). THE JOIN (shot 3): first both come level, caps whole: the
     two caps meet tip to tip; then both lengthen and come out of their walls to their true places, and as the gap between them closes each cap
     molecule turns up or down into its own layer, its head at the surface all the way. No head passes through the
     middle, and no end stands in water without its cap. gRise: how far a free end is from the sheet's level. */
  const SHORT = 0.05, TOUCH = 2 * TIP + 2 * Q.BEAD_R[0] - a, INTO = (TOUCH - SHORT * (gLen[0] + gLen[1])) / 2, upFirst = R() < 0.5 ? 1 : -1, gRise = [upFirst * (2.7 + R() * 0.5), -upFirst * (1.9 + R() * 0.4)], gPh = [[R() * 6.283, R() * 6.283, R() * 6.283, R() * 6.283], [R() * 6.283, R() * 6.283, R() * 6.283, R() * 6.283]];
  const cPose = [];
  for (let m = 0; m < NC; m++) {
    const g = cG[m], ox = cCx[m] - gCx[g], oz = cCz[m] - gCz[g], ang = (R() < 0.5 ? -1 : 1) * (14 + R() * 34) * PI / 180, dir = PI / 2 + (R() - 0.5) * 1.6;
    cPose[m] = { q: qMake(cos(dir), 0, sin(dir), ang), t: [ox * 0.5 + (R() - 0.5) * 0.9, (m % 2 ? -1 : 1) * (1.1 + R() * 1.5), oz * 0.3 + (R() - 0.5) * 0.6],
      a: 0.42 + R() * 0.16, bend: [(R() - 0.5) * 0.2, (R() - 0.5) * 0.2, (R() - 0.5) * 0.16], ph: [R() * 6.283, R() * 6.283, R() * 6.283, R() * 6.283] };
  }
  /* each lipid's own unevenness in its group: how much it leans, a small turn of its own, a small shift */
  const lean = new Float32Array(N), ownA = new Float32Array(N), ownD = new Float32Array(N), ownY = new Float32Array(N);
  /* (a cap molecule leans 95 to 101 % of what its place asks, and the more it leans the less it turns its own way:
     the molecules of a cap lie 0.72 nm from row to row, with no room to lean differently from their neighbours) */
  for (let j = 0; j < N; j++) { lean[j] = 0.95 + R() * 0.06; ownA[j] = (R() * 0.42); ownD[j] = R() * 6.283; ownY[j] = (R() - 0.5) * 0.5; }

  /* ---- where the place j of the sheet is at progress q and time t: its head's middle (out[0..2]) and the direction
     from its head to its tails (out[3..5]) ---- */
  const v = [0, 0, 0], w = [0, 0, 0];
  const wob = (ph, t, k) => sin(t * (0.31 + 0.07 * k) + ph[k]) * 0.6 + sin(t * (0.53 + 0.05 * k) + ph[(k + 1) % 4] * 1.7) * 0.4;
  /* each small group's frame at a moment: its own turn and move in its larger group (q1, t1; `loose` 1 … 0 as it
     joins), and the larger group's in the block (q2, t2; `free` 1 … 0 as the sheet forms) */
  const FQ1 = new Float32Array(NC * 4), FT1 = new Float32Array(NC * 3), FLO = new Float32Array(NC), FFR = new Float32Array(NC), FE1 = new Float32Array(NC);
  /* the two larger groups at a moment: how steeply each is slanted (GK: nm up for each nm from its wall), how much
     shorter than its place (GC: 1 - SHORT … 1), and how much of its cap is left (GCAP: 1 … 0, as the gap to the
     other group closes) */
  const GK = new Float32Array(NG), GC = new Float32Array(NG), GCAP = new Float32Array(NG);
  let fq = -1, ft = -1, GIN = 0, gapOn = 0; const qa = [0, 0, 0, 1];
  function frames(q, t) {
    fq = q; ft = t;
    /* shot 3: level first (to 0.45 of the way), then longer, out of the walls, and joined */
    const p = Math.max(0, Math.min(1, (q - 1.03) / 0.82)), level = smooth(p, 0, 0.45), closed = smooth(p, 0.44, 1);
    GIN = INTO * (1 - closed); gapOn = smooth(level, 0.45, 0.92);
    for (let g = 0; g < NG; g++) { GK[g] = gRise[g] / gLen[g] * (1 - level) * (1 + 0.05 * (1 - level) * wob(gPh[g], t * 0.8, 0)); GC[g] = 1 - SHORT * (1 - closed); }
    /* how much of the two caps is left: as much as the room between the two free ends allows. Two whole caps, tip to
       tip, need TOUCH nm between the groups' outermost places (beyond the a nm of two neighbours in the sheet). The
       room is the gap along the sheet and, while one end is higher than the other, their difference in height. */
    { const dy = GK[0] * GC[0] * gLen[0] - GK[1] * GC[1] * gLen[1], gap = a + (1 - GC[0]) * (gLen[0] + gLen[1]) + 2 * GIN;
      GCAP[0] = GCAP[1] = Math.max(0, Math.min(1, (hyp2(gap, 0.8 * dy) - a) / TOUCH)); }
    for (let m = 0; m < NC; m++) {
      const C = cPose[m], e1 = smooth(q, C.a, C.a + 0.3), loose = 1 - e1;
      FE1[m] = e1; FLO[m] = loose; FFR[m] = 1 - smooth(p, 0, 1);
      qSlerpI(C.q, e1, qa); const wa = 0.09 * loose; qa[0] += wa * wob(C.ph, t, 0); qa[2] += wa * wob(C.ph, t, 1); const l = hyp4(qa[0], qa[1], qa[2], qa[3]);
      for (let k = 0; k < 4; k++) FQ1[m * 4 + k] = qa[k] / l;
      FT1[m * 3] = loose * (C.t[0] + 0.3 * wob(C.ph, t, 2)); FT1[m * 3 + 1] = loose * (C.t[1] + 0.35 * wob(C.ph, t, 3)); FT1[m * 3 + 2] = loose * (C.t[2] + 0.3 * wob(C.ph, t, 0));
    }
  }
  const q1 = [0, 0, 0, 1];
  const bendAt = (m, dxm, dzm) => { const C = cPose[m]; return FLO[m] * (C.bend[0] * dxm * dxm + C.bend[1] * dzm * dzm + C.bend[2] * dxm * dzm); };
  function place(j, q, t, out) {
    if (q !== fq || t !== ft) frames(q, t);
    const L = j < SITES ? 0 : 1, s = j - L * SITES, sg = L ? -1 : 1, m = siteC[s], g = cG[m];
    const e1 = FE1[m], loose = FLO[m], free2 = FFR[m];
    /* the lean of an edge molecule: its head outwards, its tails staying in the middle of the group */
    /* (a small group's cap goes as it joins its larger group; a larger group's cap stays whole until the two caps touch,
       and then goes as fast as the gap between the two groups closes: GCAP) */
    /* (… so a cap molecule's head reaches outwards by the share GCAP of its full reach: the two caps' tips then stay
       just touching all the way while the gap closes, and each head slides up or down the other cap into its layer) */
    /* (the two leans are added with their directions, left or right: a molecule at the left edge of a small group
       that joins a larger group whose free end is on the right comes upright and then leans the other way. Before,
       its direction changed in one step, half way: it swept through the water beside it) */
    const lean2 = lean[j] * ((1 - smooth(e1, 0.15, 0.75)) * rimC.cap[s] * rimC.nx[s] + e1 * asinD(GCAP[g] * rimG.reach[s]) * rimG.nx[s]);
    const th = Math.min(PI / 2, Math.abs(lean2)), nx = lean2 < 0 ? -1 : 1;
    const st = sin(th), ct = cos(th), own = ownA[j] * (0.35 + 0.65 * loose) * free2 * (1 - 0.8 * st);
    let ux = -st * nx + own * cos(ownD[j]), uy = -sg * ct, uz = own * sin(ownD[j]);
    const ul = hyp3(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    /* its tails' ends stay near the middle plane; an edge molecule's are drawn in a little, so that the edge closes */
    const pullIn = (loose * rimC.pull[s] + e1 * rimG.pull[s]) * st, dxm = sx[s] - cCx[m], dzm = sz[s] - cCz[m];
    /* (a molecule that lies level at the end of a group lies beside the one of the other layer, not in it: LIFT nm
       from the middle plane, so that the two just touch and their two heads close the tip of the cap) */
    let x = sx[s] - nx * pullIn, y = sg * (Q.HEAD_Y - LEN + LIFT * st) + ownY[j] * free2 * 0.6 * ct + bendAt(m, dxm, dzm), z = sz[s];
    x -= LEN * ux; y -= LEN * uy; z -= LEN * uz;
    /* the small group in its larger one: turned about its own middle, and moved */
    if (loose > 0) {
      for (let k = 0; k < 4; k++) q1[k] = FQ1[m * 4 + k];
      rot(q1, x - cCx[m], y, z - cCz[m], v);
      x = cCx[m] + v[0] + FT1[m * 3]; y = v[1] + FT1[m * 3 + 1]; z = cCz[m] + v[2] + FT1[m * 3 + 2];
      rot(q1, ux, uy, uz, w); ux = w[0]; uy = w[1]; uz = w[2];
    }
    /* the larger group in the block: from its wall, a little shorter than its place, higher (or lower) the farther from the wall */
    /* (the fourth read, 29 Nov 2026. It is the END OF ITS TAILS that goes to its place in the slanted group, and the
       molecule is turned as the group is slanted: one that stands upright stays upright, one that lies level at the
       end of the group lies along the group's own slant. Before, each molecule was raised by where its HEAD was: a
       cap molecule, whose head reaches 2 nm beyond its place, was raised up to 0.9 nm more than the next one, into
       it; the cap's molecules pushed each other out of their places and left openings between their heads.) */
    { const dir = g ? -1 : 1, xw = g ? HW : -HW, sp = GC[g] * (x + LEN * ux - xw) * dir - GIN, ex = xw + dir * sp, ey = y + LEN * uy + GK[g] * sp, ez = z + LEN * uz;
      ux *= GC[g]; uy += GK[g] * dir * ux; const l = hyp3(ux, uy, uz); ux /= l; uy /= l; uz /= l;
      x = ex - LEN * ux; y = ey - LEN * uy; z = ez - LEN * uz; }
    out[0] = x; out[1] = y; out[2] = z; out[3] = ux; out[4] = uy; out[5] = uz; return out;
  }
  /* a point of the block in the small group m's own frame (out: x, y above its middle plane, z); the way back for a direction */
  const qc = [0, 0, 0, 1];
  function toGroup(m, x, y, z, out) {
    { const g = cG[m], dir = g ? -1 : 1, xw = g ? HW : -HW, sp = (x - xw) * dir; y -= GK[g] * sp; x = xw + dir * (sp + GIN) / GC[g]; }
    if (FLO[m] > 0) { qc[0] = -FQ1[m * 4]; qc[1] = -FQ1[m * 4 + 1]; qc[2] = -FQ1[m * 4 + 2]; qc[3] = FQ1[m * 4 + 3]; rot(qc, x - cCx[m] - FT1[m * 3], y - FT1[m * 3 + 1], z - cCz[m] - FT1[m * 3 + 2], out); x = out[0] + cCx[m]; y = out[1]; z = out[2] + cCz[m]; }
    out[0] = x; out[1] = y - bendAt(m, x - cCx[m], z - cCz[m]); out[2] = z; return out;
  }
  function upOf(m, out) {
    let x = 0, y = 1, z = 0;
    if (FLO[m] > 0) { for (let k = 0; k < 4; k++) q1[k] = FQ1[m * 4 + k]; rot(q1, x, y, z, out); x = out[0]; y = out[1]; z = out[2]; }
    out[0] = x; out[1] = y; out[2] = z; return out;
  }
  /* the place of the sheet nearest to a point of a group's frame (-1: beyond the sheet) */
  function siteAt(x, z) {
    if (x < -HW - 0.05 || x > HW + 0.05 || z < -HD - 0.05 || z > HD + 0.05) return -1;
    const r = Math.max(0, Math.min(Q.ROWS - 1, Math.round((z + HD) / rowStep - 0.5)));
    const c = Math.max(0, Math.min(Q.COLS - 1, Math.round((x + HW) / a - 0.25 - 0.5 * (r % 2))));
    return r * Q.COLS + c;
  }
  /* (a free group is kept inside the block: its turn is made smaller and it is moved until every one of its places is in) */
  const tmp = new Float32Array(6);
  function fit(q, list, P, lim) {
    for (let pass = 0; pass < 14; pass++) {
      fq = -1;      /* (the frames are made again: this group's own turn or move has just changed) */
      let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const j of list) { place(j, q, 0, tmp); for (let k = 0; k < 3; k++) { const p0 = tmp[k], p1 = tmp[k] + LEN * tmp[3 + k]; lo[k] = Math.min(lo[k], p0, p1); hi[k] = Math.max(hi[k], p0, p1); } }
      let ok = true;
      for (let k = 0; k < 3; k++) {
        const size = hi[k] - lo[k], room = 2 * lim[k];
        if (size > room) { ok = false; for (let e = 0; e < 3; e++) P.q[e] *= 0.82; const l = hyp4(P.q[0], P.q[1], P.q[2], P.q[3]); for (let e = 0; e < 4; e++) P.q[e] /= l; }
        else if (lo[k] < -lim[k]) { P.t[k] += -lim[k] - lo[k]; ok = false; } else if (hi[k] > lim[k]) { P.t[k] -= hi[k] - lim[k]; ok = false; }
      }
      if (ok) break;
    }
  }
  const LIM = [HW - 0.55, HH - 0.6, HD - 0.55];
  const inG = g => { const l = []; for (let j = 0; j < N; j++) if (cG[siteC[j % SITES]] === g) l.push(j); return l; };
  const inC = m => { const l = []; for (let j = 0; j < N; j++) if (siteC[j % SITES] === m) l.push(j); return l; };
  for (let m = 0; m < NC; m++) fit(0.2, inC(m), cPose[m], LIM);
  fq = -1;

  /* ---- the start: every phospholipid somewhere in the block, pointing anywhere, none touching another ---- */
  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), ux = new Float32Array(N), uy = new Float32Array(N), uz = new Float32Array(N);
  const BS = Q.BEAD_S, BR = Q.BEAD_R, NB = BS.length;
  {
    const bx = [], by = [], bz = [], br = [];
    for (let i = 0; i < N; i++) {
      let done = false;
      for (let tries = 0; tries < 60000; tries++) {
        anyWay(R, way); const dx = way[0], dy = way[1], dz = way[2];
        const x = (R() * 2 - 1) * (HW - 0.62), y = (R() * 2 - 1) * (HH - 0.62), z = (R() * 2 - 1) * (HD - 0.5);
        const ex = x + LEN * dx, ey = y + LEN * dy, ez = z + LEN * dz;
        /* (a tail may bend 0.5 nm to its side as it swings: its end starts that far from the left, right, top and bottom walls) */
        if (Math.abs(ex) > HW - 0.95 || Math.abs(ey) > HH - 0.95 || Math.abs(ez) > HD - 0.45) continue;
        let ok = true;
        for (let k = 0; k < NB && ok; k++) { const X = x + BS[k] * dx, Y = y + BS[k] * dy, Z = z + BS[k] * dz; for (let n = 0; n < bx.length; n++) { const dd = BR[k] + br[n] + 0.06; if (Math.abs(X - bx[n]) < dd && sq(X - bx[n]) + sq(Y - by[n]) + sq(Z - bz[n]) < dd * dd) { ok = false; break; } } }
        if (!ok) continue;
        px[i] = x; py[i] = y; pz[i] = z; ux[i] = dx; uy[i] = dy; uz[i] = dz;
        for (let k = 0; k < NB; k++) { bx.push(x + BS[k] * dx); by.push(y + BS[k] * dy); bz.push(z + BS[k] * dz); br.push(BR[k]); }
        done = true; break;
      }
      if (!done) throw new Error('form: no room for phospholipid ' + i + ' at the start');
    }
  }
  /* ---- which place each one takes: the nearest (so that no molecule crosses the block to its group), then pairs
     change places while that shortens the ways ---- */
  const slot = new Int32Array(N).fill(-1);
  {
    const Q0 = 0.2, tx = new Float32Array(N), ty = new Float32Array(N), tz = new Float32Array(N), mid = LEN / 2;
    const mx = i => px[i] + mid * ux[i], my = i => py[i] + mid * uy[i], mz = i => pz[i] + mid * uz[i];
    for (let j = 0; j < N; j++) { place(j, Q0, 0, tmp); tx[j] = tmp[0] + mid * tmp[3]; ty[j] = tmp[1] + mid * tmp[4]; tz[j] = tmp[2] + mid * tmp[5]; }
    /* (a molecule on one side of a group's middle plane takes a place of the layer on that side: it never has to cross
       a group that has formed) */
    const side = new Float32Array(N * NC), g3 = [0, 0, 0];
    frames(Q0, 0); for (let i = 0; i < N; i++) for (let m = 0; m < NC; m++) side[i * NC + m] = toGroup(m, mx(i), my(i), mz(i), g3)[1];
    const cost = (i, j) => { const L = j < SITES ? 1 : -1, sd = side[i * NC + siteC[j % SITES]] * L; return sq(mx(i) - tx[j]) + sq(my(i) - ty[j]) + sq(mz(i) - tz[j]) + (sd < 0 ? 30 + 20 * -sd : 0); };
    const pairs = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const c = cost(i, j); if (c < 30) pairs.push([c, i, j]); }
    pairs.sort((p, q) => p[0] - q[0]);
    const taken = new Uint8Array(N);
    for (const [, i, j] of pairs) if (slot[i] < 0 && !taken[j]) { slot[i] = j; taken[j] = 1; }
    const free = []; for (let j = 0; j < N; j++) if (!taken[j]) free.push(j);
    for (let i = 0; i < N; i++) if (slot[i] < 0) { let b = 0, bc = 1e9; free.forEach((j, k) => { const c = cost(i, j); if (c < bc) { bc = c; b = k; } }); slot[i] = free[b]; free.splice(b, 1); }
    for (let pass = 0; pass < 6; pass++) { let n = 0; for (let i = 0; i < N; i++) for (let k = i + 1; k < N; k++) { if (cost(i, slot[i]) + cost(k, slot[k]) > cost(i, slot[k]) + cost(k, slot[i]) + 1e-6) { const t = slot[i]; slot[i] = slot[k]; slot[k] = t; n++; } } if (!n) break; }
  }
  const slot0 = slot.slice();
  const x0 = px.slice(), y0 = py.slice(), z0 = pz.slice(), ux0 = ux.slice(), uy0 = uy.slice(), uz0 = uz.slice();
  const vx = new Float32Array(N), vy = new Float32Array(N), vz = new Float32Array(N), wx = new Float32Array(N), wy = new Float32Array(N), wz = new Float32Array(N);
  const phase = new Float32Array(N), kink = new Uint8Array(N), roll = new Float32Array(N), spin = new Float32Array(N);
  for (let i = 0; i < N; i++) { phase[i] = R() * 6.283; kink[i] = R() < 0.72 ? 1 : 0; roll[i] = R() * 6.283; spin[i] = (R() < 0.5 ? -1 : 1) * (0.25 + R() * 0.5); }

  /* ---- the grid that finds neighbours ---- */
  /* (the grid reaches XPAD nm beyond the left and the right wall: a group that waits stands a little into its wall, and its
     molecules there must find their neighbours too, or nothing keeps them apart) */
  const CELL = 0.95, XPAD = 3.2, HX = HW + XPAD, GX = Math.ceil((W + 2 * XPAD) / CELL), GY = Math.ceil(H / CELL), GZ = Math.ceil(D / CELL), cells = GX * GY * GZ;
  const head = new Int32Array(cells), next = new Int32Array(N * NB), bX = new Float32Array(N * NB), bY = new Float32Array(N * NB), bZ = new Float32Array(N * NB), dX = new Float32Array(N * NB), dY = new Float32Array(N * NB), dZ = new Float32Array(N * NB);
  const cellOf = (x, y, z) => { const cx = Math.max(0, Math.min(GX - 1, Math.floor((x + HX) / CELL))), cy = Math.max(0, Math.min(GY - 1, Math.floor((y + HH) / CELL))), cz = Math.max(0, Math.min(GZ - 1, Math.floor((z + HD) / CELL))); return (cy * GZ + cz) * GX + cx; };
  function beads() {
    head.fill(-1);
    for (let i = 0; i < N; i++) for (let k = 0; k < NB; k++) { const b = i * NB + k; bX[b] = px[i] + BS[k] * ux[i]; bY[b] = py[i] + BS[k] * uy[i]; bZ[b] = pz[i] + BS[k] * uz[i]; const c = cellOf(bX[b], bY[b], bZ[b]); next[b] = head[c]; head[c] = b; }
  }

  /* ---- the water ---- */
  const NW = Q.NW, wX = new Float32Array(NW), wY = new Float32Array(NW), wZ = new Float32Array(NW), wVx = new Float32Array(NW), wVy = new Float32Array(NW), wVz = new Float32Array(NW);
  const wAx = new Float32Array(NW), wAy = new Float32Array(NW), wAz = new Float32Array(NW), wRoll = new Float32Array(NW), wTw = new Float32Array(NW * 3);
  const wAt = new Int32Array(NW).fill(-1);      /* the phospholipid whose head it is at (-1: none) */
  const wOx = new Float32Array(NW), wOy = new Float32Array(NW), wOz = new Float32Array(NW);     /* where on that head */
  const wWith = new Int32Array(NW).fill(-1);    /* the water molecule it stays with (-1: none) */
  const wTime = new Float32Array(NW), wWait = new Float32Array(NW);
  const expo = mean => mean * (RW() + RW() + RW()) * 0.6666666666666666;      /* a time with a spread, its mean `mean` (sums only) */
  /* the nearest point of the tails of lipid i to a point: returns the distance, and sets nrm to the way out */
  const nrm = [0, 0, 0];
  function tailDist(i, x, y, z) {
    const ax = px[i] + Q.TAIL0 * ux[i], ay = py[i] + Q.TAIL0 * uy[i], az = pz[i] + Q.TAIL0 * uz[i], L = LEN - Q.TAIL0;
    let s = (x - ax) * ux[i] + (y - ay) * uy[i] + (z - az) * uz[i]; s = Math.max(0, Math.min(L, s));
    const dx = x - (ax + s * ux[i]), dy = y - (ay + s * uy[i]), dz = z - (az + s * uz[i]), d = hyp3(dx, dy, dz);
    if (d > 1e-6) { nrm[0] = dx / d; nrm[1] = dy / d; nrm[2] = dz / d; } else { nrm[0] = 0; nrm[1] = 1; nrm[2] = 0; }
    return d;
  }
  const seenL = new Int32Array(N).fill(-1), g3w = [0, 0, 0], CORE = 2.2; let stamp = 0, coreK = 0, hops = 0; const why = new Int32Array(10);
  const SHELL = [0.07, 0.15, 0.28, 0.45, 0.7, 1.0, 1.4, 1.9];
  const DIRS = []; for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) for (let az = -1; az <= 1; az++) { if (!ax && !ay && !az) continue; const l = hyp3(ax, ay, az); DIRS.push(ax / l, ay / l, az / l); }
  /* is the place s part of the small group m's middle? Its own places; and a place beside them that belongs to another
     group, once the two move as one body (then two groups that have joined leave no gap between them) */
  const mine = (m, s) => { const o = siteC[s]; if (o === m) return true; if (!nearC[s].includes(m) || FLO[m] > 0.05 || FLO[o] > 0.05) return false; return cG[o] === cG[m] || (FFR[m] < 0.12 && FFR[o] < 0.12); };
  /* WHAT THE STUDENT SEES (the science read of the frames, 28 Nov 2026): a water molecule that is 0.6 nm in FRONT of a
     group's tails is clear of them in the block, but in the picture it is drawn on them, and the picture then says
     "water at a tail". So a drawn water molecule is also kept out of the line of sight from the camera to the tails
     of every phospholipid that has gathered in a group or in the sheet: it never stands in front of them. Nor behind
     them where it would be seen beside them (the fourth read, 29 Nov 2026: a water molecule behind a cap, seen
     beside the end of a tail, was drawn touching that tail). One that is behind them and COVERED by a phospholipid
     is not seen at all, and is left where it is: most of the water under the far half of a group. (Single
     phospholipids at the start are not counted: a single one in water has water round its tails.) `eye` is where the
     camera stands (the view sets it, also when the picture is turned); `gath` says how far each phospholipid has
     gathered (0 … 1), by the same clock as the pull towards its place. */
  const eye = [1.26, 6.36, 44.6], gath = new Float32Array(N), sn = [0, 0, 0], fsn = [0, 0, 0];
  /* (COVER_T, COVER_H: a water molecule is drawn 0.3 nm wide; it is covered when the line of sight to its middle passes
     this near to the middle line of a tail, or to the middle of a head, that is in front of it) */
  const COVER_T = 0.21, COVER_H = 0.25;
  let sightD = 9, sightT = 0;
  /* how near the line of sight THROUGH a point passes to the tails of phospholipid i, in front of the point or behind
     it (sn: the way from the tails to that line; sightT: where on the line, less than 0 when the tails are in front
     of the point, between it and the camera) */
  function sight(i, x, y, z, rx, ry, rz) {
    const S0 = Q.SIGHT0, L = LEN - S0, ax = px[i] + S0 * ux[i], ay = py[i] + S0 * uy[i], az = pz[i] + S0 * uz[i];
    const wx2 = x - ax, wy2 = y - ay, wz2 = z - az, b = rx * ux[i] + ry * uy[i] + rz * uz[i], d = rx * wx2 + ry * wy2 + rz * wz2, e = ux[i] * wx2 + uy[i] * wy2 + uz[i] * wz2, den = 1 - b * b;
    let sc = den > 1e-6 ? (e - b * d) / den : e; sc = Math.max(0, Math.min(L, sc));
    const tc = b * sc - d; sightT = tc;
    const qx = x + tc * rx - ax - sc * ux[i], qy = y + tc * ry - ay - sc * uy[i], qz = z + tc * rz - az - sc * uz[i], q = hyp3(qx, qy, qz);
    if (q > 1e-6) { sn[0] = qx / q; sn[1] = qy / q; sn[2] = qz / q; } else { sn[0] = 0; sn[1] = 1; sn[2] = 0; }
    return q;
  }
  /* a point is moved out of the line of sight to every gathered tail (out: the point); true if it had to move */
  function unsee(out, strict) {
    let x = out[0], y = out[1], z = out[2], moved = false; sightD = 9;
    let rx = x - eye[0], ry = y - eye[1], rz = z - eye[2]; const rl = hyp3(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
    stamp++;
    /* (tails in front of the point: the nearest that the line passes to a phospholipid there, and the worst of them) */
    let cover = 9, frontD = 9;
    for (let t = -8.2; t < 9; t += 0.85) {
      const X = x + rx * t, Y = y + ry * t, Z = z + rz * t; if (Z > HD + 1) continue; if (Z < -HD - 1 || Math.abs(X) > HW + 1 || Math.abs(Y) > HH + 1) { if (t > 0) break; continue; }
      const cx = Math.floor((X + HX) / CELL), cy = Math.floor((Y + HH) / CELL), cz = Math.floor((Z + HD) / CELL);
      for (let ey = cy - 1; ey <= cy + 1; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 1; ez <= cz + 1; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 1; ex <= cx + 1; ex++) { if (ex < 0 || ex >= GX) continue;
        for (let b = head[(ey * GZ + ez) * GX + ex]; b >= 0; b = next[b]) {
          const i = (b / NB) | 0; if (seenL[i] === stamp) continue; seenL[i] = stamp;
          const want = Q.SIGHT * gath[i], q = sight(i, x, y, z, rx, ry, rz);
          if (sightT < 0) {
            /* in front of the point: does it cover the point (its tails, or its head)? */
            if (q - COVER_T < cover) cover = q - COVER_T;
            { const hx = px[i] - x, hy = py[i] - y, hz = pz[i] - z, th = hx * rx + hy * ry + hz * rz; if (th < 0) { const hd = hyp3(hx - th * rx, hy - th * ry, hz - th * rz) - COVER_H; if (hd < cover) cover = hd; } }
            if (gath[i] > 0 && q - want < frontD) { frontD = q - want; fsn[0] = sn[0]; fsn[1] = sn[1]; fsn[2] = sn[2]; }
            continue;
          }
          if (gath[i] <= 0) continue;
          if (q - want < sightD) sightD = q - want;
          if (q < want && !strict) { const p = want - q + 0.02; x += sn[0] * p; y += sn[1] * p; z += sn[2] * p; moved = true; }
        } } } }
    }
    /* (seen beside tails that are in front of it, and not covered: it is moved out of that line too) */
    if (cover > 0 && frontD < 9) {
      if (frontD < sightD) sightD = frontD;
      if (frontD < 0 && !strict) { const p = 0.02 - frontD; x += fsn[0] * p; y += fsn[1] * p; z += fsn[2] * p; moved = true; }
    }
    out[0] = x; out[1] = y; out[2] = z; return moved;
  }
  const us = [0, 0, 0];
  /* THE GAP BETWEEN THE TWO ENDS (the third science read, 28 Nov 2026: as the two caps met, their heads closed the gap
     above and below first, and the water molecules that stood between the two ends were shut inside the sheet). So,
     while the two ends come level, the water leaves the space between them, upwards or downwards: by the time the two
     caps touch, none is there. `gapOn` 0 … 1: how far the ends have come level. The space: between the two groups'
     outermost places, row by row (endX: where each row's end place stands now), 2.2 nm above and below the line from
     one end's middle to the other's. gapIn(x, y, z): how deep a point is in that space (0 or less: not in it). */
  const endS = [new Float32Array(Q.ROWS), new Float32Array(Q.ROWS)];      /* each group's end place of each row: how far from its wall, in the sheet */
  const endAt = [new Int16Array(Q.ROWS), new Int16Array(Q.ROWS)];      /* (and which place it is) */
  for (let r = 0; r < Q.ROWS; r++) for (let c = 0; c < Q.COLS; c++) { const s2 = r * Q.COLS + c, g = cG[siteC[s2]], far = g ? HW - sx[s2] : sx[s2] + HW; if (far > endS[g][r]) { endS[g][r] = far; endAt[g][r] = s2; } }
  let gapUp = 0;
  function gapIn(x, y, z) {
    if (gapOn <= 0) return 0;
    const r = Math.max(0, Math.min(Q.ROWS - 1, Math.round((z + HD) / rowStep - 0.5)));
    const sa = GC[0] * endS[0][r] - GIN, sb = GC[1] * endS[1][r] - GIN, xa = -HW + sa, xb = HW - sb;
    if (x < xa - 0.45 || x > xb + 0.45 || xb <= xa) return 0;
    const k = Math.max(0, Math.min(1, (x - xa) / (xb - xa))), ym = GK[0] * sa * (1 - k) + GK[1] * sb * k;
    gapUp = y >= ym ? 1 : -1;
    return CORE * gapOn - Math.abs(y - ym);
  }
  /* WHICH WATER MOLECULES THE PICTURE SHOWS NOW. The model keeps every drawn water molecule clear of the tails and out
     of the line of sight to a group's tails; but while two groups close on each other a molecule can be caught between
     them for a few steps before it has room again. Such a molecule is not shown for that moment (`hid`): the picture
     shows only some of the water anyway (text.js SIMPLE), and what it shows never stands at a tail or on one. The
     check counts how few are hidden. Asked for at every drawn frame (the camera may have been turned). */
  const hid = new Uint8Array(NW);
  function hide() {
    let n2 = 0;
    for (let n = 0; n < NW; n++) {
      const x = wX[n], y = wY[n], z = wZ[n]; let h = 0; stamp++;
      const cx = Math.floor((x + HX) / CELL), cy = Math.floor((y + HH) / CELL), cz = Math.floor((z + HD) / CELL);
      look: for (let ey = cy - 1; ey <= cy + 1; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 1; ez <= cz + 1; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 1; ex <= cx + 1; ex++) { if (ex < 0 || ex >= GX) continue;
        for (let b = head[(ey * GZ + ez) * GX + ex]; b >= 0; b = next[b]) { const i = (b / NB) | 0; if (seenL[i] === stamp) continue; seenL[i] = stamp; if (tailDist(i, x, y, z) < Q.SHOW_GAP) { h = 1; break look; } }
      } } }
      if (!h && coreK > 0.16) { us[0] = x; us[1] = y; us[2] = z; unsee(us, true); if (sightD < Q.SHOW_SIGHT - Q.SIGHT) h = 1; }
      if (!h && gapIn(x, y, z) > 0.05) h = 1;      /* (and one that is still in the gap between the two ends) */
      hid[n] = h; n2 += h;
    }
    return n2;
  }
  /* a water molecule is moved out of every tail's reach (and out of every head): true if it ended clear */
  function clear(n) {
    let x = wX[n], y = wY[n], z = wZ[n], ok = false;
    for (let it = 0; it < 12 && !ok; it++) {
      ok = true; stamp++;
      const cx = Math.floor((x + HX) / CELL), cy = Math.floor((y + HH) / CELL), cz = Math.floor((z + HD) / CELL);
      for (let ey = cy - 1; ey <= cy + 1; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 1; ez <= cz + 1; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 1; ex <= cx + 1; ex++) { if (ex < 0 || ex >= GX) continue;
        for (let b = head[(ey * GZ + ez) * GX + ex]; b >= 0; b = next[b]) {
          const i = (b / NB) | 0; if (seenL[i] === stamp) continue; seenL[i] = stamp;
          const d = tailDist(i, x, y, z);
          if (d < Q.WATER_KEEP) { const p = Q.WATER_KEEP - d + 0.02; x += nrm[0] * p; y += nrm[1] * p; z += nrm[2] * p; if (d < Q.WATER_GAP) ok = false; }
          else if (d < Q.WATER_SOFT && it === 0) { const p = 0.05 * (Q.WATER_SOFT - d) / (Q.WATER_SOFT - Q.WATER_KEEP); x += nrm[0] * p; y += nrm[1] * p; z += nrm[2] * p; }
          if (wAt[n] !== i) { const hx = x - px[i], hy = y - py[i], hz = z - pz[i], hd = hyp3(hx, hy, hz); if (hd < Q.HEAD_GAP - 0.03 && hd > 1e-6) { const p = (Q.HEAD_GAP - 0.03 - hd) / hd; x += hx * p; y += hy * p; z += hz * p; } }
        } } } }
      /* the middle of a group that is gathering: the water leaves it towards the nearer face, from the group's middle
         outwards and before the tails close (so that no water molecule is ever shut in among tails) */
      if (coreK > 0) for (let m = 0; m < NC; m++) {
        toGroup(m, x, y, z, g3w); if (g3w[1] > CORE || g3w[1] < -CORE) continue;
        const sAt = siteAt(g3w[0], g3w[2]); if (sAt < 0 || !mine(m, sAt)) continue;
        const hgt = CORE * smooth(coreK, 0.02 + 0.2 * rank[sAt], 0.26 + 0.2 * rank[sAt]); if (hgt <= 0) continue;
        const yl = g3w[1]; if (yl >= hgt || yl <= -hgt) continue;
        const p = (yl >= 0 ? hgt - yl : -hgt - yl) + (yl >= 0 ? 0.02 : -0.02); upOf(m, g3w); x += g3w[0] * p; y += g3w[1] * p; z += g3w[2] * p; ok = false;
      }
      /* out of the gap between the two larger groups' ends, as they come level */
      { const dg = gapIn(x, y, z); if (dg > 0) { y += gapUp * (dg + 0.02); ok = false; } }
      /* out of the line of sight to the tails of a group */
      if (coreK > 0.16) { us[0] = x; us[1] = y; us[2] = z; if (unsee(us, false)) { x = us[0]; y = us[1]; z = us[2]; ok = false; } }
      if (Math.abs(x) > HW - 0.2) { x = Math.sign(x) * (HW - 0.2); } if (Math.abs(y) > HH - 0.2) { y = Math.sign(y) * (HH - 0.2); } if (Math.abs(z) > HD - 0.2) { z = Math.sign(z) * (HD - 0.2); }
    }
    if (!ok) {
      why[Math.min(9, Math.floor(coreK * 5))]++;
      /* still within reach of a tail (two tails closing on it): it goes to the nearest place that has room, looked for
         in 26 directions at growing distances; the first distance that gives enough room is taken (so the move is as
         short as it can be: water runs to where there is room) */
      let best = room(x, y, z), bx2 = x, by2 = y, bz2 = z;
      for (let r = 0; r < SHELL.length && best < Q.WATER_KEEP - 0.02; r++) {
        const rr = SHELL[r];
        for (let k = 0; k < 26; k++) {
          const X = x + DIRS[k * 3] * rr, Y = y + DIRS[k * 3 + 1] * rr, Z = z + DIRS[k * 3 + 2] * rr;
          if (Math.abs(X) > HW - 0.2 || Math.abs(Y) > HH - 0.2 || Math.abs(Z) > HD - 0.2) continue;
          const c = room(X, Y, Z); if (c > best + 1e-4) { best = c; bx2 = X; by2 = Y; bz2 = Z; }
        }
        if (r >= 3 && best >= Q.WATER_GAP) hops++;
      }
      x = bx2; y = by2; z = bz2; ok = best >= Q.WATER_GAP;
    }
    wX[n] = x; wY[n] = y; wZ[n] = z; return ok;
  }
  /* how much room a point has: its distance from the nearest tail; inside a group's middle, less than nothing (how deep) */
  function room(x, y, z) {
    stamp++; let d = 9;
    const cx = Math.floor((x + HX) / CELL), cy = Math.floor((y + HH) / CELL), cz = Math.floor((z + HD) / CELL);
    for (let ey = cy - 1; ey <= cy + 1; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 1; ez <= cz + 1; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 1; ex <= cx + 1; ex++) { if (ex < 0 || ex >= GX) continue;
      for (let b = head[(ey * GZ + ez) * GX + ex]; b >= 0; b = next[b]) { const i = (b / NB) | 0; if (seenL[i] === stamp) continue; seenL[i] = stamp; const t = tailDist(i, x, y, z); if (t < d) d = t; }
    } } }
    if (coreK > 0) for (let m = 0; m < NC; m++) {
      toGroup(m, x, y, z, g3w); if (g3w[1] > CORE || g3w[1] < -CORE) continue;
      const sAt = siteAt(g3w[0], g3w[2]); if (sAt < 0 || !mine(m, sAt)) continue;
      const hgt = CORE * smooth(coreK, 0.02 + 0.2 * rank[sAt], 0.26 + 0.2 * rank[sAt]), in2 = hgt - Math.abs(g3w[1]); if (in2 > 0) d = Math.min(d, Q.WATER_GAP - 0.05 - in2);
    }
    { const dg = gapIn(x, y, z); if (dg > 0) d = Math.min(d, Q.WATER_GAP - 0.05 - dg); }
    /* (in the line of sight to a group's tails: as little room as a place that near to a tail would have) */
    if (coreK > 0.16) { us[0] = x; us[1] = y; us[2] = z; unsee(us, true); if (sightD < 0) d = Math.min(d, Q.WATER_GAP + sightD); }
    return d;
  }
  function waterStart() {
    beads();
    for (let n = 0; n < NW; n++) {
      for (let tries = 0; tries < 400; tries++) {
        /* about one in three starts beside another water molecule */
        if (n > 0 && n % 5 === 0 && tries < 20) { const m = n - 1, c = RW() * 2 - 1, ph = RW() * 6.283, s = Math.sqrt(1 - c * c); wX[n] = wX[m] + 0.29 * s * cos(ph); wY[n] = wY[m] + 0.29 * c; wZ[n] = wZ[m] + 0.29 * s * sin(ph); }
        else { wX[n] = (RW() * 2 - 1) * (HW - 0.25); wY[n] = (RW() * 2 - 1) * (HH - 0.25); wZ[n] = (RW() * 2 - 1) * (HD - 0.25); }
        const x = wX[n], y = wY[n], z = wZ[n];
        if (Math.abs(x) > HW - 0.2 || Math.abs(y) > HH - 0.2 || Math.abs(z) > HD - 0.2) continue;
        let far = true; for (let m = 0; m < n && far; m++) if (sq(wX[m] - x) + sq(wY[m] - y) + sq(wZ[m] - z) < 0.27 * 0.27) far = false;
        if (!far) continue;
        wAt[n] = -1; if (clear(n) && Math.abs(wX[n] - x) + Math.abs(wY[n] - y) + Math.abs(wZ[n] - z) < 1e-6) break;
      }
      const c = RW() * 2 - 1, ph = RW() * 6.283, s = Math.sqrt(1 - c * c); wAx[n] = s * cos(ph); wAy[n] = c; wAz[n] = s * sin(ph); wRoll[n] = RW() * 6.283;
      for (let k = 0; k < 3; k++) wTw[n * 3 + k] = (RW() - 0.5) * 5;
      wVx[n] = wVy[n] = wVz[n] = 0; wAt[n] = -1; wWith[n] = -1; wTime[n] = 0; wWait[n] = RW() * Q.FREE_MIN;
    }
    for (let n = 5; n < NW; n += 5) if (hyp3(wX[n] - wX[n - 1], wY[n] - wY[n - 1], wZ[n] - wZ[n - 1]) < 0.34) { wWith[n] = n - 1; wWith[n - 1] = n; wTime[n] = wTime[n - 1] = expo(Q.STAY_WATER); }
  }
  const S = { get hops() { return hops; }, why, Q, seed, N, SITES, W, D, H, a, NC, NG, NW, px, py, pz, ux, uy, uz, phase, kink, roll, spin, slot, wX, wY, wZ, wAx, wAy, wAz, wRoll, wAt, wWith, t: 0, tw: 0, q: 0, steps: 0, lsteps: 0, goal: 0, settle: 0, lit: 0, trapped: 0 };
  /* the phospholipid that the film follows (it is lit): FORM.LIT, chosen with the seed */
  S.lit = Q.LIT;
  waterStart();
  const R0 = rs.slice();      /* (where the phospholipids' stream stands when the film starts: Again goes back to it) */
  const w0 = { x: wX.slice(), y: wY.slice(), z: wZ.slice(), at: wAt.slice(), wi: wWith.slice(), ti: wTime.slice(), wa: wWait.slice() };

  const sN = Math.sqrt(2 * Q.D_LIPID * Q.DT) / Q.TAU, kv = Q.DT / Q.TAU, sR = Math.sqrt(2 * Q.D_ROT * Q.DT) / Q.TAU;
  const sW = Math.sqrt(2 * Q.D_WATER * Q.DT) / Q.TAU_W, kW = Q.DT / Q.TAU_W;
  const tg = new Float32Array(6);
  /* two molecules that are near each other change places when that shortens both ways (the nearer one takes the
     place). A place of a layer on the other side of its group's middle plane counts as far: a molecule takes a place of
     the layer on its own side, so none has to pass through a group that has formed. 500 pairs are looked at. */
  const ta = new Float32Array(6), tb = new Float32Array(6), gs = [0, 0, 0];
  const wayTo = (i, j, T) => {
    const m = siteC[j % SITES], h = LEN / 2, y = toGroup(m, px[i] + h * ux[i], py[i] + h * uy[i], pz[i] + h * uz[i], gs)[1] * (j < SITES ? 1 : -1);
    /* (and a place whose molecule points the way this one points already: at the end of a group a molecule that lay the
       wrong way round, tails outwards, had no room left to turn) */
    return sq(px[i] - T[0]) + sq(py[i] - T[1]) + sq(pz[i] - T[2]) + (y < -0.25 ? 40 + 12 * -y : 0) + 1.2 * (1 - (ux[i] * T[3] + uy[i] * T[4] + uz[i] * T[5]));
  };
  function swaps() {
    /* (each molecule that is not at its place looks at the molecules round it: the bead grid of the step before) */
    for (let i = 0; i < N; i++) {
      place(slot[i], S.q, S.t, ta); const mine = wayTo(i, slot[i], ta); if (mine < 0.2) continue;
      const x = px[i] + 0.8 * ux[i], y = py[i] + 0.8 * uy[i], z = pz[i] + 0.8 * uz[i], cx = Math.floor((x + HX) / CELL), cy = Math.floor((y + HH) / CELL), cz = Math.floor((z + HD) / CELL);
      let best = -1, gain = 0.12;
      for (let ey = cy - 2; ey <= cy + 2; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 2; ez <= cz + 2; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 2; ex <= cx + 2; ex++) { if (ex < 0 || ex >= GX) continue;
        for (let b = head[(ey * GZ + ez) * GX + ex]; b >= 0; b = next[b]) {
          if (b % NB !== 1) continue; const k = (b / NB) | 0; if (k === i) continue;
          place(slot[k], S.q, S.t, tb);
          const g = mine + wayTo(k, slot[k], tb) - wayTo(i, slot[k], tb) - wayTo(k, slot[i], ta); if (g > gain) { gain = g; best = k; }
        } } } }
      if (best >= 0) { const t = slot[i]; slot[i] = slot[best]; slot[best] = t; }
    }
  }
  function step() {
    const dt = Q.DT, playing = S.q < S.goal || S.settle > 0;
    S.steps++; S.tw += dt;
    /* the phospholipids move only while a shot plays, by their own clock (S.t) and their own random numbers: so their
       paths are the same however long the student waits between two shots. While a shot waits, the picture gives them
       the membrane's own small movements (formscene.js); the water never stops. */
    if (playing) lipids(dt);
    water(dt);
  }
  function lipids(dt) {
    S.t += dt; S.lsteps++;
    /* (when a shot has gone as far as it goes, the phospholipids move for SETTLE more steps: each comes to rest at its place) */
    if (S.q < S.goal) { S.q = Math.min(S.goal, S.q + dt / (S.q < 1 ? Q.T2 : Q.T3)); if (S.q >= S.goal) S.settle = Q.SETTLE; } else S.settle--;
    const q = S.q, calm = 1 - 0.72 * smooth(q, 0.1, 0.5) - 0.12 * smooth(q, 1.5, 2);
    frames(q, S.t); coreK = q;
    if (S.lsteps % 4 === 0 && q > 0.02 && q < 1.97) swaps();
    /* each phospholipid: its random movement, and the pull towards its place */
    for (let i = 0; i < N; i++) {
      place(slot[i], q, S.t, tg);
      const pull = Q.PULL * smooth(q, 0.04 + 0.2 * rank[slot[i] % SITES], 0.32 + 0.2 * rank[slot[i] % SITES]);
      gath[i] = smooth(q, 0.16 + 0.2 * rank[slot[i] % SITES], 0.4 + 0.2 * rank[slot[i] % SITES]);
      vx[i] += -vx[i] * kv + sN * gauss(); vy[i] += -vy[i] * kv + sN * gauss(); vz[i] += -vz[i] * kv + sN * gauss();
      wx[i] += -wx[i] * kv + sR * gauss(); wy[i] += -wy[i] * kv + sR * gauss(); wz[i] += -wz[i] * kv + sR * gauss();
      let mx = pull * (tg[0] - px[i]) * dt, my = pull * (tg[1] - py[i]) * dt, mz = pull * (tg[2] - pz[i]) * dt;
      const ml = hyp3(mx, my, mz), cap = 1.6 * dt; if (ml > cap) { mx *= cap / ml; my *= cap / ml; mz *= cap / ml; }
      px[i] += vx[i] * dt * calm + mx; py[i] += vy[i] * dt * calm + my; pz[i] += vz[i] * dt * calm + mz;
      /* its direction: a random turn, and a turn towards its place's direction */
      const kx = wy[i] * uz[i] - wz[i] * uy[i], ky = wz[i] * ux[i] - wx[i] * uz[i], kz = wx[i] * uy[i] - wy[i] * ux[i], pr = pull * 2.2 * dt;
      let ax = ux[i] + kx * dt * calm + pr * (tg[3] - ux[i]), ay = uy[i] + ky * dt * calm + pr * (tg[4] - uy[i]), az = uz[i] + kz * dt * calm + pr * (tg[5] - uz[i]);
      /* (pointing the other way exactly: any turn will do to begin with) */
      let al = hyp3(ax, ay, az); if (al < 0.05) { ax += 0.1; ay += 0.07; al = hyp3(ax, ay, az); }
      ux[i] = ax / al; uy[i] = ay / al; uz[i] = az / al;
      roll[i] += spin[i] * dt;
    }
    /* molecules that touch push each other apart (twice in a step), bead by bead; then each one is a straight rod again */
    for (let it = 0; it < 3; it++) {
      beads(); dX.fill(0); dY.fill(0); dZ.fill(0);
      for (let b = 0; b < N * NB; b++) {
        const i = (b / NB) | 0, rb = BR[b % NB], x = bX[b], y = bY[b], z = bZ[b];
        const cx = Math.floor((x + HX) / CELL), cy = Math.floor((y + HH) / CELL), cz = Math.floor((z + HD) / CELL);
        for (let ey = cy - 1; ey <= cy + 1; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 1; ez <= cz + 1; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 1; ex <= cx + 1; ex++) { if (ex < 0 || ex >= GX) continue;
          for (let c = head[(ey * GZ + ez) * GX + ex]; c >= 0; c = next[c]) {
            if (c <= b || ((c / NB) | 0) === i) continue;
            const dx = bX[c] - x, dy = bY[c] - y, dz = bZ[c] - z, rr = rb + BR[c % NB], d2 = dx * dx + dy * dy + dz * dz;
            if (d2 >= rr * rr || d2 < 1e-10) continue;
            const d = Math.sqrt(d2), p = 0.5 * (rr - d) / d;
            dX[b] -= dx * p; dY[b] -= dy * p; dZ[b] -= dz * p; dX[c] += dx * p; dY[c] += dy * p; dZ[c] += dz * p;
          } } } }
      }
      for (let i = 0; i < N; i++) {
        const b = i * NB; let any = false; for (let k = 0; k < NB; k++) if (dX[b + k] || dY[b + k] || dZ[b + k]) any = true;
        /* the walls of the block */
        for (let k = 0; k < NB; k++) { const X = bX[b + k] + dX[b + k], Y = bY[b + k] + dY[b + k], Z = bZ[b + k] + dZ[b + k], m = BR[k] - (BR[k] + INTO + 1.2) * gath[i], mz = BR[k] * 0.88, my = BR[k] + 0.12;
          if (Math.abs(X) > HW - m) { dX[b + k] += Math.sign(X) * (HW - m) - X; any = true; } if (Math.abs(Y) > HH - my) { dY[b + k] += Math.sign(Y) * (HH - my) - Y; any = true; } if (Math.abs(Z) > HD - mz) { dZ[b + k] += Math.sign(Z) * (HD - mz) - Z; any = true; } }
        if (!any) continue;
        /* the straight rod that fits the moved beads best: through their middle, along the line from the first to the last */
        let cx = 0, cy = 0, cz = 0, cs = 0; for (let k = 0; k < NB; k++) { cx += bX[b + k] + dX[b + k]; cy += bY[b + k] + dY[b + k]; cz += bZ[b + k] + dZ[b + k]; cs += BS[k]; }
        cx /= NB; cy /= NB; cz /= NB; cs /= NB;
        let ax = bX[b + NB - 1] + dX[b + NB - 1] - bX[b] - dX[b], ay = bY[b + NB - 1] + dY[b + NB - 1] - bY[b] - dY[b], az = bZ[b + NB - 1] + dZ[b + NB - 1] - bZ[b] - dZ[b];
        const al = hyp3(ax, ay, az) || 1; ux[i] = ax / al; uy[i] = ay / al; uz[i] = az / al;
        px[i] = cx - cs * ux[i]; py[i] = cy - cs * uy[i]; pz[i] = cz - cs * uz[i];
      }
    }
    beads();
  }
  function water(dt) {
    /* the water: every molecule moves at random all the time. At a head it stays for a time (it moves with the head and
       slides round it); with another water molecule it stays for a time; at a tail never. */
    S.trapped = 0;
    for (let n = 0; n < NW; n++) {
      wVx[n] += -wVx[n] * kW + sW * gaussW(); wVy[n] += -wVy[n] * kW + sW * gaussW(); wVz[n] += -wVz[n] * kW + sW * gaussW();
      wRoll[n] += wTw[n * 3] * dt;
      { const tx2 = wTw[n * 3 + 1] * dt, tz2 = wTw[n * 3 + 2] * dt, x = wAx[n] + tx2 * wAz[n] - tz2 * wAy[n], y = wAy[n] + tz2 * wAx[n], z = wAz[n] - tx2 * wAx[n], l = hyp3(x, y, z) || 1; wAx[n] = x / l; wAy[n] = y / l; wAz[n] = z / l; }
      wTime[n] -= dt; wWait[n] -= dt;
      const i = wAt[n];
      if (i >= 0) {
        /* at a head: it slides round the head (never onto the side of the tails) and leaves when its time is over */
        let ox = wOx[n] + wVx[n] * dt * 0.16, oy = wOy[n] + wVy[n] * dt * 0.16, oz = wOz[n] + wVz[n] * dt * 0.16;
        const along = ox * ux[i] + oy * uy[i] + oz * uz[i]; if (along > -0.05) { const k = along + 0.05; ox -= k * ux[i]; oy -= k * uy[i]; oz -= k * uz[i]; }
        const l = hyp3(ox, oy, oz) || 1; wOx[n] = ox / l; wOy[n] = oy / l; wOz[n] = oz / l;
        wX[n] = px[i] + Q.HEAD_GAP * wOx[n]; wY[n] = py[i] + Q.HEAD_GAP * wOy[n]; wZ[n] = pz[i] + Q.HEAD_GAP * wOz[n];
        if (wTime[n] <= 0) { wAt[n] = -1; wWait[n] = Q.FREE_MIN + expo(0.6); wVx[n] = wOx[n] * 2; wVy[n] = wOy[n] * 2; wVz[n] = wOz[n] * 2; }
      } else {
        const m = wWith[n];
        if (m >= 0) {
          /* with another water molecule: the two move together (the first of the pair leads), 0.29 nm apart */
          if (wTime[n] <= 0 || wWith[m] !== n || wAt[m] >= 0) { wWith[n] = -1; if (wWith[m] === n) wWith[m] = -1; wWait[n] = Q.FREE_MIN * 0.6; }
          else if (m < n) {
            let dx = wX[n] + wVx[n] * dt * 0.3 - wX[m], dy = wY[n] + wVy[n] * dt * 0.3 - wY[m], dz = wZ[n] + wVz[n] * dt * 0.3 - wZ[m]; const l = hyp3(dx, dy, dz) || 1;
            wX[n] = wX[m] + dx / l * 0.29; wY[n] = wY[m] + dy / l * 0.29; wZ[n] = wZ[m] + dz / l * 0.29;
          } else { wX[n] += wVx[n] * dt * 0.55; wY[n] += wVy[n] * dt * 0.55; wZ[n] += wVz[n] * dt * 0.55; }
        } else { wX[n] += wVx[n] * dt; wY[n] += wVy[n] * dt; wZ[n] += wVz[n] * dt; }
      }
      if (Math.abs(wX[n]) > HW - 0.2) { wX[n] = Math.sign(wX[n]) * (HW - 0.2); wVx[n] *= -1; } if (Math.abs(wY[n]) > HH - 0.2) { wY[n] = Math.sign(wY[n]) * (HH - 0.2); wVy[n] *= -1; } if (Math.abs(wZ[n]) > HD - 0.2) { wZ[n] = Math.sign(wZ[n]) * (HD - 0.2); wVz[n] *= -1; }
      const bx = wX[n], by = wY[n], bz = wZ[n];
      if (!clear(n)) S.trapped++;
      /* a water molecule at a head that a tail moves out of its place leaves the head */
      if (wAt[n] >= 0 && hyp3(wX[n] - bx, wY[n] - by, wZ[n] - bz) > 1e-4) {
        const j = wAt[n], hx = wX[n] - px[j], hy = wY[n] - py[j], hz = wZ[n] - pz[j], hd = hyp3(hx, hy, hz);
        if (hd < Q.HEAD_GAP + 0.07 && hd > Q.HEAD_GAP - 0.07) { wOx[n] = hx / hd; wOy[n] = hy / hd; wOz[n] = hz / hd; } else { wAt[n] = -1; wWait[n] = Q.FREE_MIN; }
      }
      /* free and ready: a head within reach holds it */
      if (wAt[n] < 0 && wWith[n] < 0 && wWait[n] <= 0) {
        const x = wX[n], y = wY[n], z = wZ[n], cx = Math.floor((x + HX) / CELL), cy = Math.floor((y + HH) / CELL), cz = Math.floor((z + HD) / CELL);
        find: for (let ey = cy - 1; ey <= cy + 1; ey++) { if (ey < 0 || ey >= GY) continue; for (let ez = cz - 1; ez <= cz + 1; ez++) { if (ez < 0 || ez >= GZ) continue; for (let ex = cx - 1; ex <= cx + 1; ex++) { if (ex < 0 || ex >= GX) continue;
          for (let b = head[(ey * GZ + ez) * GX + ex]; b >= 0; b = next[b]) {
            if (b % NB) continue; const j = (b / NB) | 0, hx = x - px[j], hy = y - py[j], hz = z - pz[j], hd = hyp3(hx, hy, hz);
            if (hd < Q.HEAD_GAP + 0.1 && hd > 1e-6 && (hx * ux[j] + hy * uy[j] + hz * uz[j]) / hd < -0.05) { wAt[n] = j; wOx[n] = hx / hd; wOy[n] = hy / hd; wOz[n] = hz / hd; wTime[n] = expo(Q.STAY_HEAD); break find; }
          } } } }
      }
    }
    /* two free water molecules that meet stay together for a time (looked for every fourth step) */
    if (S.steps % 4 === 0) for (let n = 0; n < NW; n++) {
      if (wAt[n] >= 0 || wWith[n] >= 0 || wWait[n] > 0) continue;
      for (let m = n + 1; m < NW; m++) {
        if (wAt[m] >= 0 || wWith[m] >= 0 || wWait[m] > 0) continue;
        const dx = wX[m] - wX[n]; if (dx > 0.36 || dx < -0.36) continue;
        if (dx * dx + sq(wY[m] - wY[n]) + sq(wZ[m] - wZ[n]) < 0.36 * 0.36) { wWith[n] = m; wWith[m] = n; wTime[n] = wTime[m] = expo(Q.STAY_WATER); break; }
      }
    }
  }
  /* the film: how far the model may go (0 the start, 1 the groups, 2 the sheet), and back to the start */
  S.step = step;
  S.play = goal => { S.goal = goal; };
  S.atGoal = () => S.q >= S.goal && S.settle <= 0;      /* (exactly: q stops AT the goal, and the settling follows) */
  S.restart = () => {
    px.set(x0); py.set(y0); pz.set(z0); ux.set(ux0); uy.set(uy0); uz.set(uz0); vx.fill(0); vy.fill(0); vz.fill(0); wx.fill(0); wy.fill(0); wz.fill(0);
    wX.set(w0.x); wY.set(w0.y); wZ.set(w0.z); wAt.set(w0.at); wWith.set(w0.wi); wTime.set(w0.ti); wWait.set(w0.wa); wVx.fill(0); wVy.fill(0); wVz.fill(0);
    slot.set(slot0); S.t = 0; S.q = 0; S.goal = 0; S.steps = 0; S.lsteps = 0; S.settle = 0; coreK = 0; gath.fill(0); rs.set(R0); frames(0, 0); beads();
  };
  /* one moment kept, and brought back (the film's Back, and its stills) */
  S.keep = () => ({ p: [px, py, pz, ux, uy, uz, vx, vy, vz, wx, wy, wz, roll].map(a2 => a2.slice()), w: [wX, wY, wZ, wVx, wVy, wVz, wAx, wAy, wAz, wRoll, wOx, wOy, wOz, wTime, wWait].map(a2 => a2.slice()), at: wAt.slice(), wi: wWith.slice(), sl: slot.slice(), t: S.t, q: S.q, steps: S.steps, lsteps: S.lsteps, r: rs.slice() });
  S.back = k => { [px, py, pz, ux, uy, uz, vx, vy, vz, wx, wy, wz, roll].forEach((a2, n) => a2.set(k.p[n])); [wX, wY, wZ, wVx, wVy, wVz, wAx, wAy, wAz, wRoll, wOx, wOy, wOz, wTime, wWait].forEach((a2, n) => a2.set(k.w[n])); wAt.set(k.at); wWith.set(k.wi); slot.set(k.sl); S.t = k.t; S.q = k.q; S.goal = k.q; S.settle = 0; S.steps = k.steps; S.lsteps = k.lsteps; rs.set(k.r); coreK = S.q; for (let i = 0; i < N; i++) gath[i] = smooth(S.q, 0.16 + 0.2 * rank[slot[i] % SITES], 0.4 + 0.2 * rank[slot[i] % SITES]); frames(S.q, S.t); beads(); };
  S.place = (j, q, t, out) => place(j, q, t, out);
  S.tailDist = (i, x, y, z) => tailDist(i, x, y, z);
  /* (the check) for the place j of the sheet, in its larger group: how far it is from the group's edge, and in the
     block as it stands now the way out of the group there (out) and the group's own "up" (up) */
  S.edge = (j, out, up) => {
    const s2 = j % SITES, m = siteC[s2]; if (fq !== S.q || ft !== S.t) frames(S.q, S.t);
    let x = rimG.nx[s2], y = 0, z = rimG.nz[s2];
    if (FLO[m] > 0) { for (let k = 0; k < 4; k++) q1[k] = FQ1[m * 4 + k]; rot(q1, x, y, z, out); x = out[0]; y = out[1]; z = out[2]; }
    out[0] = x; out[1] = y; out[2] = z; upOf(m, up); return { rho: rimG.rho[s2], cap: rimG.cap[s2] };
  };
  /* (the check) the join at this moment: how much of the larger groups' caps is left (1 … 0), how far the two groups'
     outermost places are from each other along the sheet, how far each free end is above the sheet's level; whole:
     every small group has joined its larger group; tipY:
     how far from the middle plane the head of an outermost molecule is when the share c of the cap is left */
  S.join = () => {
    if (fq !== S.q || ft !== S.t) frames(S.q, S.t);
    /* the gap's middle (the mean of the rows), and the height of the two ends there */
    let xa = 0, xb = 0, ya = 0, yb = 0; for (let r = 0; r < Q.ROWS; r++) { const sa = GC[0] * endS[0][r] - GIN, sb = GC[1] * endS[1][r] - GIN; xa += -HW + sa; xb += HW - sb; ya += GK[0] * sa; yb += GK[1] * sb; }
    xa /= Q.ROWS; xb /= Q.ROWS; ya /= Q.ROWS; yb /= Q.ROWS;
    /* (each group's shortest row: where its outermost place is nearest to its wall; and how steeply the group is slanted) */
    let ina = 99, inb = 99; for (let r = 0; r < Q.ROWS; r++) { ina = Math.min(ina, GC[0] * endS[0][r] - GIN); inb = Math.min(inb, GC[1] * endS[1][r] - GIN); }
    return { cap: GCAP[0], gap: a + (1 - GC[0]) * (gLen[0] + gLen[1]) + 2 * GIN, rise: [GK[0] * GC[0] * gLen[0], GK[1] * GC[1] * gLen[1]], xa, xb, ya, yb, gapOn, inner: [ina, inb], slant: [GK[0], GK[1]], whole: FE1.every(e => e >= 1), tipY: c => Q.HEAD_Y - LEN + LIFT * c * SIN_CAP + LEN * Math.sqrt(Math.max(0, 1 - c * c * SIN_CAP * SIN_CAP)) };
  };
  /* (the check) the direction of phospholipid i with its larger group's slant taken out: how it stands in its group */
  S.own = (i, out) => { if (fq !== S.q || ft !== S.t) frames(S.q, S.t); const g = cG[siteC[slot[i] % SITES]], x = ux[i] / GC[g], y = uy[i] - GK[g] * (g ? -1 : 1) * ux[i], l = hyp3(x, y, uz[i]) || 1; out[0] = x / l; out[1] = y / l; out[2] = uz[i] / l; return out; };
  /* (the picture) each larger group's end place of each row */
  S.endAt = endAt;
  S.gapIn = (x, y, z) => { if (fq !== S.q || ft !== S.t) frames(S.q, S.t); return gapIn(x, y, z); };
  S.setEye = (x, y, z) => { eye[0] = x; eye[1] = y; eye[2] = z; }; S.eye = eye; S.gath = gath; S.hid = hid; S.hide = hide;
  /* (the check) how near the line of sight through a point passes to the tails of phospholipid i; S.front says whether
     those tails are in front of the point (between it and the camera) */
  S.sight = (i, x, y, z) => { let rx = x - eye[0], ry = y - eye[1], rz = z - eye[2]; const rl = hyp3(rx, ry, rz) || 1, q = sight(i, x, y, z, rx / rl, ry / rl, rz / rl); S.front = sightT < 0; return q; };
  S.toGroup = (m, x, y, z, out) => { if (fq !== S.q || ft !== S.t) frames(S.q, S.t); return toGroup(m, x, y, z, out); }; S.siteAt = siteAt; S.siteC = siteC; S.rank = rank; S.cG = cG;
  S.groups = () => ({ small: Array.from({ length: NC }, (_, m) => inC(m).length), large: Array.from({ length: NG }, (_, g) => inG(g).length), ofSlot: j => [siteC[j % SITES], cG[siteC[j % SITES]]] });
  return S;
}
