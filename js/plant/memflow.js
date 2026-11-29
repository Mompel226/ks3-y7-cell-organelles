/* ============================================================
   memflow.js — the plant cell's membrane step with a course on (17 Nov 2026): three small scenes at the cell membrane,
   in the membrane's own 3D and at true sizes, in place of three definitions in a box: diffusion, osmosis and active
   transport (0610 3.1.1, 3.2.7 and 3.3.1 with 3.3.3; their words: text.js MEMSCENES, pieces of the step's own IGCSE
   lines). js/plant/view.js plays them, beat by beat.
   Daniel, 16 Nov 2026: "once you toggle the IGCSE, you see it … on the 3D representation instead of text"; 17 Nov: "Yes,
   carry on" to the game's way in, whose method this is (js/game/wayflow.js: a process shown as a POPULATION; memory
   teach-on-the-picture). Each definition speaks of a net movement, so one molecule on a curve would teach it wrong:
   - every scene shows MANY particles, each on a random walk (its velocity changes a little at random every moment: it
     keeps its way for about half a second, never straight, never steered);
   - the two sides of the membrane are two regions of the SAME size (memory concentration-pictures-equal-volumes), each
     kept at its own concentration, as the tissue keeps them: a particle that leaves a region at its far edge is
     replaced there (the far edge is the rest of the wall, or the rest of the cell);
   - a small molecule (carbon dioxide, water) that meets the membrane crosses it between the lipids only sometimes, and
     in BOTH directions; a counter beside the picture counts the crossings each way, and the difference is the net
     movement. A sugar molecule or an ion never crosses the lipids: it bounces off them;
   - each substance crosses by its real route (Biology Hub/docs/PICTURE-STANDARD.md, from Daniel's review of the
     Membrane Lab; his "Yes, build it", 28 Nov 2026): carbon dioxide between the lipids; water MOSTLY through a channel
     protein, a protein with a narrow pore that is open at both ends, where the molecules pass one after another (a
     few still cross between the lipids); a glucose molecule is wider than the pore and never enters it;
   - active transport: nitrate ions, fewer in the wall's water than in the cytoplasm; only the protein carrier moves
     them, one at a time, from the lower concentration to the higher, and each change of its shape is marked by a pulse
     of light that stands for energy from respiration.

   What is true here, and what the picture simplifies (memory biology-before-pedagogy):
   - the particles are at their true sizes beside the membrane (nm): water 0.3, carbon dioxide 0.55, a nitrate ion
     about 0.4 (N–O 0.124 nm), a sugar molecule drawn as the game's glucose, 0.9; the two layers of lipids 5 nm
     (js/ib/membrane.js); the channel protein for water 4.8 nm wide and 6.2 nm tall, its pore 0.5 nm wide along its
     narrow part and 2.2 nm at each mouth (a real water channel, an aquaporin, is four units side by side, about
     6.5 nm across together, each with its own pore, which is 0.28 nm wide at its narrowest: one water molecule; a
     plant cell membrane has many: Maurel et al. 2015, Physiological Reviews 95:1321. The picture draws one protein
     with one pore, cut through, and the pore a little wider than life so that the drawn molecule, 0.3 nm, is seen
     in it); the carrier 4.6 nm wide and 6.4 nm tall, two halves round a pocket, as the game's carriers
     (js/world/cellbuild.js; a real nitrate carrier of a plant cell is such a protein: NRT1.1, Parker & Newstead 2014,
     Nature 507:68; Sun et al. 2014, Nature 507:73);
   - carbon dioxide enters a palisade cell in the light, down its gradient: the chloroplasts use it (the leaf's own
     IGCSE line); water enters a cell whose contents are more concentrated than the water in its wall; a leaf cell
     takes up nitrate ions against their gradient (the inside of the cell is negative, and the cytoplasm holds a few
     mmol per dm³, measured with nitrate-selective microelectrodes: Miller & Smith 1996, Journal of Experimental Botany
     47:843; in leaf cells, Cookson, Williams & Miller 2005, Plant Physiology 138:1097; the uptake: Crawford & Glass
     1998, Trends in Plant Science 3:389). A real nitrate carrier takes its energy from a gradient of protons that a pump makes with
     ATP from respiration; the picture shows only that energy is used, as 0610 words it. Magnesium ions would be the
     wrong example: they enter down their electrical gradient;
   - simplified, and said on the picture: the movement is slowed down about a hundred million times; far more carbon
     dioxide molecules and nitrate ions are drawn than so small a space really holds (a real one would hold less than
     one); only some of the water molecules are drawn (real liquid water fills both sides, about 33 molecules in
     every cubic nanometre); the difference in water between the two sides is drawn far larger than it is.
   The random numbers are fixed (each scene's `seed`), chosen so that the counter says what the process does from
   whatever moment the reader starts it (memCheck: every scene run for 90 s, the count started at every second).
   Osmosis's two seeds (28 Nov 2026; memory teach-on-the-picture: a chosen run must be an ORDINARY run): of 16,000
   seeds for each box, about ten pass every rule of memCheck and of the three stills; of those, one whose 90 s are
   near the average of 150 other seeds, and whose stills come soon. A laptop's box: 58 molecules in and 11 out, 6 of
   the 69 between the lipids (the average: 51 in, 20 out, 6 of 71 between the lipids); a phone's: 66 in and 14 out
   (the average: 55 in, 19 out). The rules that every second must keep favour runs with fewer molecules out than the
   average: that is said to Daniel with the pictures.
   No imports: the simulation is plain numbers (memSim, memCheck: run by node too); makeMem draws it with what leaf.js
   hands in (three.js, the game's material, the stage).
   ============================================================ */

/* small, fixed random numbers (mulberry32) whose place can be kept and put back (a look ahead), and a bell curve */
function makeRng(seed) { let s = seed | 0; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.get = () => s; f.set = v => { s = v | 0; }; return f; }
const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * r()); };
/* the same bell curve from four random numbers, with + − × only (their sum, less 2, times the square root of 3: mean 0,
   spread 1). A scene marked `exact` uses it. Why (28 Nov 2026): once water turns at glucose molecules, a difference in
   the last digit grows at every turn, and a logarithm or a cosine rounds differently from one browser to the next
   (Chrome 158 against node 25: the same seed gave 59 in and 17 out, not 55 and 13). + − × ÷ and square roots round
   the same everywhere (memory teach-on-the-picture), so the run that the checks count is the run every pupil sees. */
const gaussX = r => (r() + r() + r() + r() - 2) * 1.7320508075688772;
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* the space of a scene, in nm, round a point of the membrane: u across it (u < 0 the cell wall's side, u > 0 the
   cytoplasm), v along it (up the picture), w towards the viewer (a thin layer just in front of the cut face, where
   every particle is seen). M: half the two layers of lipids (the heads' outer faces). The two regions are the same
   size: U − M wide, 2V tall. v has no edge: a particle that leaves at the top comes in at the bottom (it fades over
   the last EV nm), so nothing turns back at a line that is not there. */
export const BOX = { U: 13.5, V: 8, W0: 0.18, W1: 1.3, M: 2.5, EU: 1.6, EV: 1.2 };
/* a phone's picture is narrow and tall (during a scene the steps' sheet is away, so the scene has the whole picture): it
   shows less of each side and more along the membrane; the same number of particles in each nm² */
export const BOX_N = { U: 9.6, V: 10, W0: 0.18, W1: 1.3, M: 2.5, EU: 1.4, EV: 1.2 };
/* the carrier (active transport), in the same frame: its two halves reach HU across the membrane and HV along it; an
   ion within CAP of its open mouth binds */
export const CAR = { HU: 3.2, HV: 2.3, CAP: 1.7, mouth: 3.9 };
/* the channel protein for water (osmosis), in the same frame, its middle at v = 0: a body that reaches HU across the
   membrane and HV along it (its outline a barrel: (u / HU)^4 + (v / HV)^4 = 1), with a pore straight through it, open
   at BOTH ends: MOUTH is half the pore's width at each end, PORE half its width along its narrow middle (|u| < NARROW).
   A water molecule that meets a mouth enters (chance `enter`) if the pore has room: the pore holds molecules going ONE
   way at a time, in single file, each at least `gap` behind the one before (the Membrane Lab's channel:
   labs/membrane-lab/js/mem-sim.js `channels`). The protein is the same from both sides: the same chance at each mouth.
   The pore's two funnels are real space (the picture standard: a particle turns only where it hits something): a
   glucose molecule, or a water molecule that the pore has no room for, goes into a funnel as far as it fits and turns
   at the funnel's walls. Each funnel is a shallow cup, 0.7 nm deep (NARROW: the narrow part is 4.8 nm long): glucose,
   0.9 nm, fits no further than its own half into it, so it is seen to meet the rim and turn. (A deeper funnel, tried
   first, let a glucose molecule sit 1.2 nm inside the protein while water went past it: read from the frames.)
   A water molecule loose in a funnel that reaches the narrow middle goes through from there if the pore has room,
   and turns back if it has none (the pore is full of molecules coming the other way). */
export const CHAN = { HU: 3.1, HV: 2.4, MOUTH: 1.1, PORE: 0.25, NARROW: 2.4, gap: 0.55, enter: 1 };
export const poreHalf = u => CHAN.PORE + (CHAN.MOUTH - CHAN.PORE) * sm(CHAN.NARROW, CHAN.HU, Math.abs(u));
/* each scene's particles. out, in: how many in each region of the laptop's box (a phone's box holds the same in each
   nm²); s: speed each way, on average (nm a second); tau: how long one keeps its way (s); r: its radius;
   cross: the chance that one that meets the lipids crosses them (0: never). through: its speed in the membrane.
   exact: the scene's random movement is worked out with + − × ÷ and square roots only (see gaussX).
   channel: the scene has the channel protein; turns: the kind that never crosses, one of which is followed as it turns
   at the membrane; pore: this kind passes through its pore, at this speed (about the
   speed of its own random movement). bumps: the larger kind that this kind turns at (the science read, 28 Nov 2026:
   a followed water molecule lay under a glucose ring, and its name's line ended on the ring; the picture standard:
   two solid particles never lie over each other, and each turns only at a contact). */
export const SCENES = {
  diffusion: { hero: 'co2', kinds: { co2: { out: 36, in: 5, s: 3.3, tau: 0.55, r: 0.28, cross: 0.16, through: 2.4 } }, seed: 633, seedN: 1 },
  osmosis: { hero: 'water', channel: true, turns: 'sugar', exact: true, kinds: { water: { out: 66, in: 24, s: 3.4, tau: 0.5, r: 0.15, cross: 0.008, through: 2.8, pore: 4.6, bumps: 'sugar' }, sugar: { out: 2, in: 15, s: 1.2, tau: 0.6, r: 0.45, cross: 0 } }, seed: 8756, seedN: 12064 },
  active: { hero: 'nitrate', carrier: true, kinds: { nitrate: { out: 10, in: 30, s: 2.4, tau: 0.5, r: 0.2, cross: 0 } }, seed: 1, seedN: 1 }
};
export const DT = 1 / 30, FADE = 10;      /* a step of the simulation (s); a particle fades in or out over 10 steps */
/* the carrier's cycle (s): an ion binds; the open side shuts; the other side opens (the pulse of energy, through both
   changes of shape); the ion leaves; the empty carrier changes back */
export const CYCLE = { bind: 0.6, shut: 0.5, turn: 0.6, leave: 0.6, back: 0.9 };

/* the simulation. narrow: a phone's box; obstacles: [{ u, v, r }], what no particle may pass over (the cut end of a
   cellulose fibre at the face); state: a kept state to go on from (clone) */
export function memSim(id, { seed, narrow = false, obstacles = [], state = null } = {}) {
  const C = SCENES[id], B = narrow ? BOX_N : BOX, r = makeRng(seed == null ? (narrow ? C.seedN : C.seed) : seed), M = B.M;
  const share = ((B.U - B.M) * B.V) / ((BOX.U - BOX.M) * BOX.V);      /* a phone's box against the laptop's */
  const G = C.exact ? gaussX : gauss;
  const K = {}; Object.keys(C.kinds).forEach(k => { const o = C.kinds[k]; K[k] = Object.assign({}, o, { out: Math.max(1, Math.round(o.out * share)), in: Math.max(1, Math.round(o.in * share)), k: Math.sqrt(2 * DT / o.tau) }); });
  /* (c.chIn, c.chOut: the crossings that went through the channel's pore) */
  let P = [], c = { in: 0, out: 0, steps: 0, chIn: 0, chOut: 0 }, car = C.carrier ? { ph: 'open', t: 0, ion: -1, s: -1, pulse: 0, n: 0, from: [0, 0] } : null;
  const chan = !!C.channel, wMid = (B.W0 + B.W1) / 2;
  /* the channel protein: within its outline (inBarrel) only the pore is free, and only as far as a particle fits it */
  /* (products, not powers: a power may round differently in another browser) */
  const inBarrel = (u, v, rad) => { if (!chan) return false; const a = u / (CHAN.HU + rad), b = v / (CHAN.HV + rad), a2 = a * a, b2 = b * b; return a2 * a2 + b2 * b2 < 1; };
  const inChan = (u, v, rad) => inBarrel(u, v, rad) && Math.abs(v) + rad > poreHalf(u);
  const inBody = (u, v, rad) => (!!car && (u / (CAR.HU + rad)) ** 2 + (v / (CAR.HV + rad)) ** 2 < 1) || inChan(u, v, rad);
  /* room in the pore for one more going `dir`, from u0: none in it goes the other way, and none is nearer than `gap` */
  /* (nor while a glucose molecule lies on the pore's own line at one of its mouths: water would have to pass under it) */
  const poreRoom = (dir, u0) => { for (const q of P) { if (q.dead) continue;
      if (q.ch) { if (q.ch !== dir || Math.abs(q.u - u0) < CHAN.gap) return false; }
      else if (!K[q.kind].pore && !q.gone && Math.abs(q.v) < K[q.kind].r + 0.3 && Math.abs(q.u) < CHAN.HU + K[q.kind].r + 0.15) return false; }
    return true; };
  const inObst = (u, v, rad) => obstacles.some(o => (u - o.u) ** 2 + (v - o.v) ** 2 < (o.r + rad) ** 2);
  const free = (u, v, rad) => Math.abs(u) > M + rad && !inBody(u, v, rad) && !inObst(u, v, rad);
  function place(p, side, start) {
    const k = K[p.kind];
    for (let n = 0; n < 60; n++) {
      p.u = side * (start ? M + k.r + 0.05 + (B.U - M - k.r - 0.1) * r() : B.U - 0.15 - 0.5 * r()); p.v = (2 * r() - 1) * B.V; p.w = B.W0 + k.r + (B.W1 - B.W0 - 2 * k.r) * r();
      if (free(p.u, p.v, k.r)) break;
    }
    p.vu = G(r) * k.s; p.vv = G(r) * k.s; p.vw = G(r) * k.s * 0.5; if (!start) p.vu = -side * Math.abs(p.vu);
    p.ax = G(r); p.ay = G(r); p.az = G(r);
    p.side = side; p.m = 0; p.f = start ? FADE : 0; p.gone = 0; p.dead = false; p.cap = 0; p.ch = 0; p.via = 0; p.hit = -1; p.tx = -1;
    return p;
  }
  if (state) { P = state.P.map(o => Object.assign({}, o)); c = Object.assign({}, state.c); if (car) Object.assign(car, state.car, { from: state.car.from.slice() }); r.set(state.rng); }
  else Object.keys(K).forEach(kind => { const k = K[kind];
    for (let i = 0; i < k.out; i++) P.push(place({ kind }, -1, true));
    for (let i = 0; i < k.in; i++) P.push(place({ kind }, 1, true));
    for (let i = 0; i < 5; i++) P.push({ kind, dead: true, gone: 0, f: 0, side: 0, m: 0, cap: 0, ch: 0, via: 0, hit: -1, tx: -1, u: 0, v: 0, w: 0, vu: 0, vv: 0, vw: 0, ax: 1, ay: 0, az: 0 }); });
  const count = (kind, side) => { let n = 0; for (const p of P) if (p.kind === kind && !p.dead && !p.gone && p.side === side) n++; return n; };
  function step() {
    c.steps++;
    /* each region keeps its concentration: a new particle comes in at the far edge when the region holds too few */
    for (const kind in K) for (const side of [-1, 1]) {
      if (count(kind, side) < (side < 0 ? K[kind].out : K[kind].in) && r() < 3 * DT) { const p = P.find(q => q.kind === kind && q.dead); if (p) place(p, side, false); }
    }
    if (car) carrierStep();
    /* (the larger kind first: a kind that turns at another moves after it, so that at the end of every step no
       molecule lies over one of the other kind) */
    for (const pass of [0, 1]) for (const p of P) {
      if (p.dead || p.cap) continue;
      const k = K[p.kind]; if ((k.bumps ? 1 : 0) !== pass) continue;
      if (p.gone) { if (++p.gone > FADE) p.dead = true; continue; }
      if (p.f < FADE) p.f++;
      p.ax += G(r) * 0.07; p.ay += G(r) * 0.07; p.az += G(r) * 0.07;
      if (p.ch) {
        /* in the channel's pore: straight through it, between its walls (in its narrow middle there is room for one
           molecule's width only), in the middle of the layer that is seen */
        p.u += p.ch * k.pore * DT; const lim = Math.max(0, poreHalf(p.u) - k.r); p.v = Math.max(-lim, Math.min(lim, p.v * 0.93 + G(r) * 0.012)); p.w += (wMid - p.w) * 0.12;
        if (p.ch * p.u > CHAN.HU + k.r) { p.side = p.ch; p.via = 1; p.tx = c.steps; if (p.ch > 0) { c.in++; c.chIn++; } else { c.out++; c.chOut++; } p.vu = p.ch * Math.abs(G(r)) * k.s; p.vv = G(r) * k.s; p.ch = 0; }
      } else if (p.m) {
        /* in the membrane, between the lipids: straight across, with a little wobble along it */
        p.u += p.m * k.through * DT; { const nv = p.v + G(r) * 0.25 * DT * 6; if (!inBody(p.u, nv, k.r)) p.v = nv; } p.w += p.vw * DT * 0.3;
        if (p.m * p.u > M + k.r) { p.side = p.m; p.via = 0; p.tx = c.steps; if (p.m > 0) c.in++; else c.out++; p.vu = p.m * Math.abs(G(r)) * k.s; p.vv = G(r) * k.s; p.m = 0; }
      } else {
        p.vu += -p.vu * DT / k.tau + k.s * k.k * G(r); p.vv += -p.vv * DT / k.tau + k.s * k.k * G(r); p.vw += -p.vw * DT / k.tau + k.s * 0.5 * k.k * G(r);
        const pu = p.u, pv = p.v;
        p.u += p.vu * DT; p.v += p.vv * DT; p.w += p.vw * DT;
        /* a mouth of the channel's pore: a water molecule that meets it goes through if the pore has room. Without
           room it stays loose in the funnel, as a glucose molecule does: each turns at the funnel's walls (the body,
           below), and a water molecule that comes to the narrow middle goes through from there, or turns back */
        if (chan && k.pore && inBarrel(p.u, p.v, k.r)) {
          const dir = pu < 0 ? 1 : -1;
          if (Math.abs(pu) > CHAN.HU && !inBarrel(pu, pv, k.r) && !inChan(p.u, p.v, k.r) && poreRoom(dir, -dir * (CHAN.HU + k.r)) && r() < CHAN.enter) { p.ch = dir; p.u = -dir * (CHAN.HU + k.r); continue; }
          if (Math.abs(p.u) < CHAN.NARROW + k.r && !inChan(p.u, p.v, k.r)) { if (poreRoom(dir, p.u)) { p.ch = dir; continue; } p.u = pu; p.vu = -p.vu; }
        }
        /* the lipids: a small molecule crosses them sometimes; every other particle goes back the way it came (not in
           the protein's pore: there it meets the pore's walls) */
        if (Math.abs(p.u) < M + k.r && !inBarrel(p.u, p.v, 0)) {
          if (k.cross && !inBody(p.u, p.v, k.r + 0.3) && r() < k.cross) { p.m = p.side > 0 ? -1 : 1; p.u = -p.m * (M + k.r); }
          else { p.u = pu; p.vu = -p.vu; p.hit = c.steps; }
        }
        /* the carrier's own body, and a fibre's cut end: back */
        if (inBody(p.u, p.v, k.r) || inObst(p.u, p.v, k.r)) {
          const u1 = p.u, v1 = p.v; if (inBody(u1, v1, k.r)) p.hit = c.steps; p.u = pu; p.v = pv;
          const hit = (u, v) => inBody(u, v, k.r) || inObst(u, v, k.r);
          if (hit(u1, pv)) p.vu = -p.vu; if (hit(pu, v1)) p.vv = -p.vv; if (!hit(u1, pv) && !hit(pu, v1)) { p.vu = -p.vu; p.vv = -p.vv; }
        }
        /* the far edge: the rest of the wall, or of the cell. A region that holds too many loses one there */
        if (Math.abs(p.u) > B.U) {
          if (count(p.kind, p.side) > (p.side < 0 ? k.out : k.in)) { p.gone = 1; continue; }
          p.u = Math.sign(p.u) * (2 * B.U - Math.abs(p.u)); p.vu = -p.vu;
        }
        /* a small molecule turns where it meets a larger one (water, at a glucose molecule: solid, and far heavier): it
           never lies over one. It goes back to where it was; one that a glucose molecule has moved onto is put
           beside it, where there is room */
        if (k.bumps) for (const q of P) { if (q.kind !== k.bumps || q.dead || q.gone) continue;
          const R = k.r + K[q.kind].r, du = p.u - q.u, dv = p.v - q.v, d2 = du * du + dv * dv; if (d2 >= R * R) continue;
          const d = Math.sqrt(d2) || 1e-6, nu = du / d, nv = dv / d;
          if ((pu - q.u) * (pu - q.u) + (pv - q.v) * (pv - q.v) >= R * R) { p.u = pu; p.v = pv; }
          else if (free(q.u + nu * R, q.v + nv * R, k.r)) { p.u = q.u + nu * R; p.v = q.v + nv * R; }
          /* (pressed against the membrane or the protein by the glucose molecule: it slides along, away from it) */
          else { const sv = (dv < 0 ? -1 : 1) * Math.sqrt(Math.max(0, R * R - du * du)); if (free(p.u, q.v + sv, k.r)) p.v = q.v + sv; else if (free(p.u, q.v - sv, k.r)) p.v = q.v - sv; }
          const vn = p.vu * nu + p.vv * nv; if (vn < 0) { p.vu -= 2 * vn * nu; p.vv -= 2 * vn * nv; } }
      }
      if (p.v > B.V) p.v -= 2 * B.V; else if (p.v < -B.V) p.v += 2 * B.V;
      if (p.w < B.W0 + k.r) { p.w = 2 * (B.W0 + k.r) - p.w; p.vw = Math.abs(p.vw); } else if (p.w > B.W1 - k.r) { p.w = 2 * (B.W1 - k.r) - p.w; p.vw = -Math.abs(p.vw); }
    }
  }
  /* the carrier: open to the wall's side until an ion comes within reach of its mouth; then its cycle (CYCLE) */
  function carrierStep() {
    car.t += DT; car.pulse = 0;
    const ion = car.ion >= 0 ? P[car.ion] : null, wMid = (B.W0 + B.W1) / 2;
    if (car.ph === 'open') {
      car.s = -1;
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.dead || p.gone || p.side > 0 || p.f < FADE) continue;
        if (Math.hypot(p.u + CAR.mouth, p.v) < CAR.CAP) { car.ion = i; car.ph = 'bind'; car.t = 0; car.from = [p.u, p.v, p.w]; p.cap = 1; break; } }
    } else if (car.ph === 'bind') {
      const a = sm(0, 1, car.t / CYCLE.bind); ion.u = car.from[0] + (0 - car.from[0]) * a; ion.v = car.from[1] * (1 - sm(0, 0.7, car.t / CYCLE.bind)); ion.w = car.from[2] + (wMid - car.from[2]) * a;
      if (car.t >= CYCLE.bind) { car.ph = 'shut'; car.t = 0; }
    } else if (car.ph === 'shut') {
      car.s = -1 + sm(0, 1, car.t / CYCLE.shut); ion.u = 0; ion.v = 0; car.pulse = Math.sin(Math.PI * car.t / (CYCLE.shut + CYCLE.turn));
      if (car.t >= CYCLE.shut) { car.ph = 'turn'; car.t = 0; }
    } else if (car.ph === 'turn') {
      car.s = sm(0, 1, car.t / CYCLE.turn); car.pulse = Math.sin(Math.PI * (CYCLE.shut + car.t) / (CYCLE.shut + CYCLE.turn));
      if (car.t >= CYCLE.turn) { car.ph = 'leave'; car.t = 0; }
    } else if (car.ph === 'leave') {
      car.s = 1; ion.u = (CAR.mouth + 0.2) * sm(0, 1, car.t / CYCLE.leave);
      if (car.t >= CYCLE.leave) { const k = K[ion.kind]; ion.cap = 0; ion.side = 1; ion.vu = Math.abs(G(r)) * k.s + 0.6; ion.vv = G(r) * k.s; c.in++; car.n++; car.ion = -1; car.ph = 'back'; car.t = 0; }
    } else if (car.ph === 'back') {
      car.s = 1 - 2 * sm(0, 1, car.t / CYCLE.back);
      if (car.t >= CYCLE.back) { car.ph = 'open'; car.t = 0; car.s = -1; }
    }
  }
  /* how much of a particle shows (0 … 1): it fades in and out, and near the edges of the space */
  const show = p => p.dead ? 0 : (p.gone ? Math.max(0, 1 - p.gone / FADE) : p.f / FADE) * sm(B.U, B.U - B.EU, Math.abs(p.u)) * sm(B.V, B.V - B.EV, Math.abs(p.v));
  const sim = { id, B, K, get P() { return P; }, get c() { return c; }, car, chan, step, show, count, free, inBody, inObst, inBarrel,
    /* the same simulation from this moment, for a look ahead: it changes nothing here */
    clone: () => memSim(id, { narrow, obstacles, state: { P, c, car: car || { from: [] }, rng: r.get() } }) };
  return sim;
}

/* a look ahead (the scenes' hero): the next particle of `kind` that will have crossed into the cell (or, into: −1, out
   of it) within `secs`, with its way until a second after it; null if none does. For a still, its way is the arrow.
   In a scene with the channel protein, the next that crosses THROUGH THE CHANNEL: the followed molecule shows the
   route that most take. */
export function nextAcross(sim, kind, secs = 8, into = 1, skip = -1) {
  const S = sim.clone(), B = sim.B, n0 = S.P.map(p => p.side), path = S.P.map(() => []), no = new Set([skip]);
  /* (one that stays whole in the picture all its way: never in the fading edges of the space, where its name would
     leave it) */
  const whole = q => Math.abs(q[0]) < B.U - B.EU - 0.2 && Math.abs(q[1]) < B.V - B.EV - 0.2;
  /* (with the channel protein, never one that is already in the pore or between the lipids: its name came up in the
     middle of the pore, with no way behind it: the science read, 28 Nov 2026) */
  S.P.forEach((p, k) => { if (p.kind !== kind || p.dead || p.gone || n0[k] !== -into || !whole([p.u, p.v]) || (sim.chan && (p.ch || p.m))) no.add(k); });
  for (let i = 0; i < secs / DT; i++) {
    S.step();
    for (let j = 0; j < S.P.length; j++) { if (no.has(j)) continue; const p = S.P[j], q = [p.u, p.v, p.w]; if (p.dead || p.gone || !whole(q)) { no.add(j); continue; } path[j].push(q); }
    let j = -1;
    for (let k = 0; k < S.P.length && j < 0; k++) { if (no.has(k) || S.P[k].side !== into) continue; if (sim.chan && !S.P[k].via) no.add(k); else j = k; }
    if (j >= 0) {
      /* its way for 1.2 s more, on a copy (the look ahead itself goes on from here if this one is not taken). With the
         channel protein, one that stays across: a molecule that comes straight back through the pore (within 2.4 s)
         is not the one to follow: its arrow went in and turned back inside the pore (a phone's still, 28 Nov 2026) */
      const T = S.clone(), tail = []; let back = false, on = true;
      for (let k = 0; k < 2.4 / DT; k++) { T.step(); const p = T.P[j], q = [p.u, p.v, p.w]; if (p.dead || p.gone) break; if (p.ch || p.m || p.side !== into) { back = true; break; } if (k < 1.2 / DT && on) { if (whole(q)) tail.push(q); else on = false; } }
      if (sim.chan && back) { no.add(j); continue; }
      return { i: j, path: path[j].concat(tail), after: i * DT }; }
  }
  return null;
}

/* a look ahead: the next particle of `kind` that will turn at the membrane (at the lipids or at a protein in it) within
   `secs`, whole in the picture until then; null if none does. (The second followed particle: a glucose molecule, which
   does NOT cross.) */
export function nextTurn(sim, kind, secs = 7, skip = -1) {
  const S = sim.clone(), B = sim.B, h0 = S.P.map(p => p.hit), no = new Set([skip]);
  const whole = q => Math.abs(q[0]) < B.U - B.EU - 0.2 && Math.abs(q[1]) < B.V - B.EV - 0.2;
  S.P.forEach((p, k) => { if (p.kind !== kind || p.dead || p.gone || !whole([p.u, p.v])) no.add(k); });
  for (let i = 0; i < secs / DT; i++) { S.step();
    for (let j = 0; j < S.P.length; j++) { if (no.has(j)) continue; const p = S.P[j]; if (p.dead || p.gone || !whole([p.u, p.v])) { no.add(j); continue; } if (p.hit !== h0[j]) return { i: j, after: i * DT }; } }
  return null;
}

/* the checks (tools/plant-check.mjs K): each scene run for 90 s, for a laptop's box and a phone's. What each must say:
   - diffusion: more carbon dioxide crosses into the cell than out of it; osmosis: more water (a sugar molecule never
     between the lipids);
   - active transport: no ion crosses the lipids, none leaves the cell, the carrier moves ions in, one at a time;
   - each region keeps its concentration (the mean number in each, in equal spaces);
   - never a particle that cannot cross between the lipids, in the carrier's body or on a fibre's cut end;
   - osmosis (chan): most water crosses through the channel's pore, in both directions, and a few molecules between
     the lipids; in the pore never two molecules going opposite ways (twoWays), never two nearer than the drawn
     molecule is wide (tight), never one outside the pore's walls (outOfPore); glucose never in a wall of it
     (inSolid) and never as far in as its narrow part (deep; inFunnel: the moments a glucose molecule is in a mouth's
     cup); a water molecule not over a glucose molecule (over: the moments one lies 0.2 nm or more inside another's
     edge; a few thirtieths of a second in 90 s, where one is pressed against the membrane); outSeen: of 36 moments
     two seconds apart, those at which a molecule is about to cross out within 4 s and stay out (the net beat follows
     it); and both
     directions are SEEN: from any second, a molecule has crossed out of the cytoplasm too within 22 s (dry: the
     seconds from which none does; the last beat waits 20 s for one);
   - the count, started at ANY second from 2 to 60 (the reader starts it), says the same: after 2 s never more the
     wrong way; from 6 s at least 2 more the right way; from 12 s at least `ratio` times as many (those times are for
     q = 1: a laptop's box has q = 1.5, a phone's smaller box q = 2; osmosis q = 2 in both). */
export function memCheck({ narrow = false, obstacles = [], seeds = null, only = null } = {}) {
  const out = {};
  for (const id of Object.keys(SCENES)) {
    if (only && id !== only) continue;
    const C = SCENES[id], S = memSim(id, { narrow, obstacles, seed: seeds ? seeds[id] : undefined }), hero = C.hero, K = S.K;
    const cum = [[0, 0]]; let inLipids = 0, inSolid = 0, twoInCarrier = 0, twoWays = 0, tight = 0, outOfPore = 0, most = 0, inFunnel = 0, deep = 0, over = 0, outSeen = 0;
    const mean = {}; Object.keys(K).forEach(k => { mean[k] = [0, 0]; });
    for (let t = 1; t <= 90; t++) {
      for (let i = 0; i < 30; i++) { S.step();
        S.P.forEach(p => { if (p.dead || p.gone) return; const k = K[p.kind];
          if (!k.cross && !p.cap && Math.abs(p.u) < S.B.M + k.r - 1e-6 && !S.inBarrel(p.u, p.v, 0)) inLipids++;
          if (!k.pore && S.inBarrel(p.u, p.v, 0)) { inFunnel++; if (Math.abs(p.u) < CHAN.NARROW + 0.15) deep++; }
          if (k.bumps && !p.ch && !p.m && S.show(p) > 0.5) for (const q of S.P) if (q.kind === k.bumps && !q.dead && !q.gone && Math.hypot(p.u - q.u, p.v - q.v) < k.r + K[q.kind].r - 0.2) { over++; break; }
          if (!p.cap && !p.ch && (S.inBody(p.u, p.v, k.r - 0.02) || S.inObst(p.u, p.v, k.r - 0.02))) inSolid++;
          if (p.ch && (!k.pore || Math.abs(p.v) > poreHalf(p.u) - k.r + 1e-6 || Math.abs(p.u) > CHAN.HU + k.r + 0.2)) outOfPore++; });
        if (S.chan) { const F = S.P.filter(p => p.ch && !p.dead); most = Math.max(most, F.length); if (F.some(p => p.ch !== F[0].ch)) twoWays++;
          for (let a = 0; a < F.length; a++) for (let b = a + 1; b < F.length; b++) if (Math.abs(F[a].u - F[b].u) < 0.3) tight++; }
        if (S.car && S.P.filter(p => p.cap).length > 1) twoInCarrier++; }
      cum.push([S.c.in, S.c.out]);
      /* (osmosis: is there, every other second, a molecule about to cross OUT that the net beat can follow?) */
      if (S.chan && t >= 10 && t <= 80 && t % 2 === 0 && nextAcross(S, hero, 4, -1, -1)) outSeen++;
      Object.keys(K).forEach(k => { mean[k][0] += S.count(k, -1) / 90; mean[k][1] += S.count(k, 1) / 90; });
    }
    /* (a phone's box is half the size, so its counts are smaller: a little more time for each. Osmosis: the water
       crosses through ONE channel protein, which carries the same flow in a laptop's box as in a phone's: the
       phone's times for both) */
    const ratio = id === 'diffusion' ? 2 : id === 'osmosis' ? 1.3 : 1e9, q = narrow || id === 'osmosis' ? 2 : 1.5;
    let wrong = 0, worst = '';
    for (let t0 = 2; t0 <= 60; t0++) for (let d = 1; d <= 28; d++) {
      const a = cum[t0 + d][0] - cum[t0][0], b = cum[t0 + d][1] - cum[t0][1];
      const bad = id === 'active' ? (b > 0 || (d >= 14 * q && a < 1) || (d >= 28 && a < 2)) : ((d >= 2 * q && b > a) || (d >= 6 * q && a - b < 2) || (d >= 12 * q && a < ratio * b));
      if (bad) { wrong++; if (!worst) worst = `from ${t0} s, after ${d} s: ${a} in, ${b} out`; }
    }
    out[id] = { seed: seeds ? seeds[id] : narrow ? C.seedN : C.seed, wrong, worst, inLipids, inSolid, twoInCarrier, at20: cum[20], at60: cum[60], total: cum[90], moved: S.car ? S.car.n : null,
      chan: S.chan ? { in: S.c.chIn, out: S.c.chOut, lipidIn: S.c.in - S.c.chIn, lipidOut: S.c.out - S.c.chOut, twoWays, tight, outOfPore, most, inFunnel, deep, over, outSeen, dry: cum.slice(2, 61).filter((x, n) => cum[n + 2 + 22][1] === x[1]).length } : null,
      regions: Object.fromEntries(Object.keys(K).map(k => [k, { want: [K[k].out, K[k].in], mean: mean[k].map(x => +x.toFixed(1)) }])) };
  }
  return out;
}

/* a still's own moment, in plain numbers (makeMem draws it; node runs it too: the seed search, and the check of what
   each still shows). The scene after `sec` seconds, always the same; then on to the beat's own moment (the science
   read, 17 Nov 2026: the arrow began away from the named particle, and a smooth arrow across the membrane stood under
   "random movement"). The followed particle is always ON its arrow, and the arrow is its true way:
     'wander': a particle of the wall's side whose next seconds turn most, and stay in the wall (random movement);
     'start' : the next to cross, at the start of the last seconds of its way to the other side;
     'in'    : the same particle while it is between the lipids, or in the channel's pore, its way before and after;
     'bind'  : an ion entering the open carrier; 'turn': the carrier changing shape round it, the light on.
   opt: { narrow, at, mark (the second from which the counter counts), other, seed (the seed search: another seed) }. other (the science read, 28 Nov 2026):
   a SECOND molecule's way, for a thinner arrow: 'turn', a molecule of the scene's `turns` kind (glucose) that comes to
   the membrane and turns ("partially permeable" is seen: one kind passes, one does not); 'out', a molecule that has
   just crossed OUT of the cytoplasm (the beat of the NET movement: the counter says some cross out, and one arrow in
   read as "water only goes in"): the still's moment is then one soon after a molecule has crossed out.
   Returns { S, hero, arrow, arrow2, zero, t }. */
export function memStill(k, sec, opt = {}, obstacles = []) {
  const id = k, S = memSim(k, { narrow: !!opt.narrow, obstacles, seed: opt.seed }), kind = SCENES[id].hero, at = opt.at || 'start';
  const H = Math.round((S.chan ? 4.4 : 2.6) / DT), hist = S.P.map(() => []);
  let tSim = 0, zero = [0, 0], hero = -1, arrow = [], arrow2 = [], tries = 0;
  const fwd = n => { for (let i = 0; i < n; i++) { S.step(); tSim += DT; if (opt.mark != null && Math.abs(tSim - opt.mark) < DT / 2) zero = [S.c.in, S.c.out];
    S.P.forEach((p, j) => { const h = hist[j]; if (p.dead || p.gone) { h.length = 0; return; } const l = h[h.length - 1]; if (l && Math.abs(l[1] - p.v) > S.B.V) h.length = 0; h.push([p.u, p.v, p.w]); if (h.length > H) h.shift(); }); } };
  const whole = q => Math.abs(q[0]) < S.B.U - S.B.EU - 0.2 && Math.abs(q[1]) < S.B.V - S.B.EV - 0.2;
  /* a particle's way from now on, for `secs` (a look ahead: it changes nothing) */
  const ahead = (j, secs) => { const F = S.clone(), out = []; for (let i = 0; i < secs / DT; i++) { F.step(); const p = F.P[j], q = [p.u, p.v, p.w]; if (p.dead || p.gone || !whole(q)) break; out.push(q); } return out; };
  /* a way through the channel's pore, tidied (the science read, 28 Nov 2026: a spur at the tail read as two tails, a
     head that hooked back as water returning): from the last stretch before the mouth that does not come back on
     itself (0.4 s of it at least, 2.6 s at most), through the pore, to where the molecule first turns back or is 1 nm
     past the far mouth. into: 1 into the cytoplasm, -1 out of it. Returns the first and the last place of P to draw */
  const tidy = (P, into) => { const ux = q => into * q[0];
    /* (its LAST time through: iE, the last place before the near mouth; iX, the first place past the far mouth after it) */
    let iE = P.length - 1; while (iE > 0 && ux(P[iE]) > -CHAN.HU - 0.2) iE--;
    let iX = P.findIndex((q, i) => i > iE && ux(q) > CHAN.HU + 0.15); if (iX < 0) iX = P.length - 1;
    /* (and never back into an earlier visit to the mouth: the arrow begins outside the protein) */
    let a = iE; const lo = Math.max(0, iE - Math.round(2.6 / DT)), out = q => ux(q) < -CHAN.HU - 0.2;
    scan: while (a > lo && out(P[a - 1])) { const q = P[a - 1]; for (let j = a + 8; j <= iE; j++) if (Math.hypot(q[0] - P[j][0], q[1] - P[j][1]) < 0.35) break scan; a--; }
    { const lead = Math.max(0, iE - Math.round(0.4 / DT)); while (a > lead && out(P[a - 1])) a--; }
    let b = iX, mx = -1e9; for (let j = iX; j < P.length; j++) { const x = ux(P[j]); if (x > mx) { mx = x; b = j; } if (x > CHAN.HU + 1 || x < mx - 0.12) break; }
    return [a, b]; };
  fwd(Math.round(sec / DT));
    if (at === 'wander') {
      const F = S.clone(), path = S.P.map(() => []), ok = S.P.map(p => p.kind === kind && !p.dead && !p.gone && p.side < 0 && !p.m && !p.cap && whole([p.u, p.v]));
      for (let i = 0; i < 3.4 / DT; i++) { F.step(); F.P.forEach((p, j) => { if (!ok[j]) return; const q = [p.u, p.v, p.w]; if (p.dead || p.gone || p.m || p.cap || p.side > 0 || !whole(q)) { ok[j] = false; return; } path[j].push(q); }); }
      let best = -1, bs = 0;
      path.forEach((P, j) => { if (!ok[j] || P.length < 3 / DT) return; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
        const net = Math.hypot(P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1]); if (L < 4 || net < 1.6) return; const sc = L / net; if (sc > bs) { bs = sc; best = j; } });
      if (best >= 0) { hero = best; arrow = [[S.P[best].u, S.P[best].v, S.P[best].w]].concat(path[best]); }
    } else if ((at === 'bind' || at === 'turn') && S.car) {
      for (let i = 0; i < 60 / DT; i++) { fwd(1); const c = S.car; if ((at === 'turn' ? c.ph === 'turn' && c.t >= CYCLE.turn * 0.12 : c.ph === 'bind' && c.t >= CYCLE.bind * 0.5) && hist[c.ion].length > 1.2 / DT) { hero = c.ion; break; } }
      if (hero >= 0) arrow = hist[hero].concat(ahead(hero, at === 'turn' ? 1.7 : 2.9));
    } else {
      /* the second molecule's way in the first beat, worked out AT the still's own moment (a first version moved the
         moment to find one: up to 0.7 s of work on a fast laptop). A glucose molecule that COMES to the membrane from
         1.2 nm away or more, turns at it (not at a mouth of the pore) and is 0.6 nm away again; all of its way within
         5.8 nm of the scene's middle (clear of the caption above and of the words below). The molecule is always ON
         its arrow: one that turned 0.9 to 2.6 s ago, its way so far (it is at the arrow's head); none: the next to
         turn within 3.2 s, its way from now to 1 s after the turn (it is at the arrow's tail). One that only shook
         beside the membrane gave a knot of an arrow (a phone's still, 29 Nov 2026). */
      const K0 = SCENES[id].turns ? S.K[SCENES[id].turns] : null, lim = K0 ? S.B.M + K0.r : 0;
      const turnPast = () => { const n0 = S.c.steps;
        for (let j = 0; j < S.P.length; j++) { const q = S.P[j], h = hist[j]; if (q.kind !== SCENES[id].turns || q.dead || q.gone || !whole([q.u, q.v])) continue;
          const age = n0 - q.hit, i1 = h.length - 1 - age, a = Math.max(0, i1 - Math.round(1.6 / DT)); if (q.hit < 0 || age < 0.9 / DT || age > 2.6 / DT || i1 < 12) continue;
          if (Math.abs(h[i1][1]) > CHAN.MOUTH + 0.8 && h.slice(a, i1).some(z => Math.abs(z[0]) > lim + 1.2) && Math.abs(q.u) > lim + 0.6 && h.slice(a).every(z => Math.abs(z[1]) < 5.8)) return h.slice(a); }
        return []; };
      const turnAhead = () => { const F = S.clone(), n0 = F.c.steps, path = {};
        F.P.forEach((q, j) => { if (q.kind === SCENES[id].turns && !q.dead && !q.gone && whole([q.u, q.v])) path[j] = [[q.u, q.v, q.w]]; });
        for (let i = 0; i < 4.2 / DT; i++) { F.step();
          for (const j in path) { const q = F.P[j], P = path[j]; if (!P) continue; if (q.dead || q.gone || !whole([q.u, q.v]) || Math.abs(q.v) > 5.8) { path[j] = null; continue; } P.push([q.u, q.v, q.w]);
            const th = q.hit - n0; if (th > 0.6 / DT && i + 1 - th === Math.round(1 / DT) && Math.abs(P[th][1]) > CHAN.MOUTH + 0.8 && P.slice(0, th).some(z => Math.abs(z[0]) > lim + 1.2) && Math.abs(q.u) > lim + 0.6) return P; } }
        return []; };
      /* (a molecule that has, at this very step, come out of the pore on the wall's side) */
      const justOut = q => !q.dead && !q.gone && q.kind === kind && q.side < 0 && q.via && q.tx === S.c.steps;
      for (let n = 0; n < 260 && hero < 0; n++) {
        /* ('out': first on to the next moment at which a molecule has just crossed out; then the next to cross in) */
        if (opt.other === 'out' && tries < 40) { let i = 0; while (i++ < 40 / DT && !S.P.some(justOut)) fwd(1); }
        const x = nextAcross(S, kind, id === 'active' ? 16 : 9, 1, -1), p = x ? S.P[x.i] : null;
        if (!p || p.cap || p.m || p.ch || x.path.length < 1.6 / DT) { fwd(6); continue; }
        /* (with the channel protein the still begins where the tidy way begins) */
        const T0 = S.chan ? tidy(x.path, 1) : null, extra = T0 ? T0[0] : Math.max(0, x.path.length - Math.round(4 / DT));
        fwd(extra); hero = x.i; arrow = [[p.u, p.v, p.w]].concat(T0 ? x.path.slice(extra, T0[1] + 1) : x.path.slice(extra));
        if (at === 'in') { /* on, until it is in the middle of the lipids, or of the channel's pore */ let i = 0; while (i++ < 4 / DT && !((p.m || p.ch) && Math.abs(p.u) < 0.9)) fwd(1);
          if (S.chan) { const P2 = hist[hero].concat(ahead(hero, 2.4)), T1 = tidy(P2, 1); arrow = P2.slice(T1[0], T1[1] + 1); } else arrow = hist[hero].concat(ahead(hero, 1.6)); }
        /* the second molecule (see `other` above). 'out': a molecule that came out of the pore on the wall's side 0.25 to
           2.2 s ago, and was in the cytoplasm before: its way so far, tidied; none at this moment: on to the next
           (forty times at most). 'turn': the look ahead above */
        if (opt.other === 'out' && tries < 40) { const n0 = S.c.steps, j = S.P.findIndex((q, j) => q.kind === kind && !q.dead && !q.gone && !q.ch && !q.m && j !== hero && whole([q.u, q.v]) && q.side < 0 && q.via && q.tx > n0 - 2.2 / DT && q.tx < n0 - 0.25 / DT
            && hist[j].length > n0 - q.tx + Math.round(1.9 / DT) && hist[j][hist[j].length - 1 - (n0 - q.tx) - Math.round(1.9 / DT)][0] > CHAN.HU + 0.2);
          if (j < 0) { tries++; hero = -1; arrow = []; fwd(2); continue; }
          const T2 = tidy(hist[j], -1); arrow2 = hist[j].slice(T2[0], T2[1] + 1); }
        else if (opt.other === 'turn' && K0) { arrow2 = turnPast(); if (!arrow2.length) arrow2 = turnAhead(); }
      }
    }
  return { S, hero, arrow, arrow2, zero, t: tSim };
}

/* ---------------- the drawing ----------------
   ctx: { THREE, magicStandard, halo, stage, X0 (the membrane's middle, in the frame the group is added to: x across the
   membrane towards the cytoplasm, y along it, z to the viewer), at: { diffusion, osmosis, active } (each scene's place
   along the membrane; the carrier stands at `active`), fibres: [{ p, q, s }] (leaf.js: the wall's cellulose fibres) }.
   One InstancedMesh for each kind of atom, and one for the sugar's ring: a hundred particles are a few draws. */
export function makeMem(ctx) {
  const { THREE, magicStandard, halo, stage, X0, at, fibres = [] } = ctx;
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const g = new THREE.Group(); g.name = 'membrane-scenes'; g.visible = false;
  const pass = o => { o.raycast = () => {}; return o; };      /* a particle never hides a name's part (view.js inView) */

  /* ---- the cut ends of the wall's fibres at the face, by each scene: no particle is drawn over one ----
     a fibre (leaf.js `layer`): a tube 3 nm wide along its own y, bowed 30 nm towards the viewer in its middle, turned
     and placed; it is cut at the face (z = 0). Where its middle line lies within 2 nm behind the face (or just in
     front of it), its bright cut end shows there */
  const cutEnds = id => { const out = [], y0 = at[id], q = V3();
    for (const f of fibres) { for (let i = 0; i <= 900; i++) { const t = i / 900 - 0.5; q.set(0, t * f.s.y, 30 * Math.cos(t * Math.PI)).applyQuaternion(f.q).add(f.p);
        if (q.z < -2 || q.z > 1.5 || Math.abs(q.x - X0) > BOX.U + 2 || q.x > X0 - BOX.M + 1.2 || Math.abs(q.y - y0) > BOX.V + 2) continue;
        if (!out.some(o => Math.hypot(o.u - (q.x - X0), o.v - (q.y - y0)) < 0.7)) out.push({ u: q.x - X0, v: q.y - y0, r: 1.6 }); } }
    return out; };
  const OBST = { diffusion: cutEnds('diffusion'), osmosis: cutEnds('osmosis'), active: cutEnds('active') };

  /* ---- the carrier: two halves that meet face to face round a pocket (js/world/cellbuild.js `carrier`, at true size).
     Its own frame: y through the membrane (+ the cytoplasm), x along the membrane. pose(s): −1 open to the wall's side,
     0 shut on both sides, 1 open to the cytoplasm; the halves turn 14° about the ends of their faces (the rocker
     switch of such carriers is about 15 to 20°: js/world/cellbuild.js; a smaller turn, tried first, did not read as an
     open mouth: the science read, 17 Nov 2026) ---- */
  const CG = { rx: 1.9, ry: CAR.HU, rz: 1.7, cx: 0.42, P: 0.34, Ph: 0.46, Pz: 0.4, turn: 0.24 };
  const yEnd = CG.ry * Math.sqrt(1 - (CG.cx / CG.rx) ** 2);
  const halfGeo = sd => { const geo = new THREE.SphereGeometry(1, 40, 30), p = geo.attributes.position, v = V3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      let x = sd * CG.cx + v.x * CG.rx; const y = v.y * CG.ry * (1 + 0.05 * Math.sin(v.x * 5 + sd)), z = v.z * CG.rz;
      if (sd * x <= 0) { const k = 1 - (y / CG.Ph) ** 2 - (z / CG.Pz) ** 2; x = k > 0 ? sd * CG.P * Math.sqrt(k) : 0; }
      p.setXYZ(i, x, y, z); }
    geo.computeVertexNormals(); return geo; };
  const carMat = magicStandard({ color: ctx.carrierColor != null ? ctx.carrierColor : 0x3fd6b0, emissive: 0x0e5a48, emissiveIntensity: 0.55, roughness: 0.38, transparent: true, opacity: 0.8 }, { rim: 0xffffff, rimK: 0.45 });
  const carrier = new THREE.Group(); carrier.name = 'carrier'; carrier.rotation.z = -Math.PI / 2; carrier.position.set(X0, at.active, (BOX.W0 + BOX.W1) / 2);
  const halves = [-1, 1].map(sd => { const h = new THREE.Mesh(halfGeo(sd), carMat); h.renderOrder = 5; carrier.add(h); return h; });
  const pose = s => { const py = s < 0 ? yEnd : -yEnd; halves.forEach((h, k) => { const a = (k ? -1 : 1) * Math.sign(s) * CG.turn * Math.abs(s); h.rotation.z = a; h.position.set(py * Math.sin(a), py * (1 - Math.cos(a)), 0); }); };
  pose(0);
  /* the pulse of light at each change of shape: energy from respiration */
  const pulse = pass(new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: 0xfff1a8, transparent: true, depthWrite: false, depthTest: false, opacity: 0, blending: THREE.AdditiveBlending })));
  pulse.renderOrder = 10; pulse.position.set(X0 + 0.6, at.active, 2.6); g.add(pulse);

  /* ---- the channel protein for water (osmosis; 28 Nov 2026): a barrel with a narrow pore straight through it, open at
     BOTH ends (a carrier never is). It is drawn CUT at the face, like the wall and the membrane round it, so that the
     pore and the water molecules in it are seen from the front: two lobes, one on each side of the pore, and behind
     them the far half of the barrel, whose cut face is the pore's floor (darker: the inside of the protein). Its own
     frame: x through the membrane (+ the cytoplasm), y along it, z to the viewer; z = 0 is the middle of the layer the
     particles move in. Blue, so that it is never taken for the carrier (the Membrane Lab's colours: mem-draw.js) ---- */
  const CZ = { rz: 1.25, floor: -0.62 };
  const chanGeo = part => { const geo = new THREE.SphereGeometry(1, 72, 44), p = geo.attributes.position, v = V3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      const rho = Math.hypot(v.x, v.y), cx = rho > 1e-6 ? v.x / rho : 1, cy = rho > 1e-6 ? v.y / rho : 0, t = ((Math.abs(cx) / CHAN.HU) ** 4 + (Math.abs(cy) / CHAN.HV) ** 4) ** -0.25;
      const x = rho * t * cx; let y = rho * t * cy * (1 + 0.03 * Math.sin(x * 2.6 + part)), z = v.z * CZ.rz;
      if (part === 0) z = Math.min(z, CZ.floor);                          /* the far half, cut at the pore's floor */
      else { const h = poreHalf(x); if (part * y < h) y = part * h; }      /* a lobe: its flat face is a wall of the pore */
      p.setXYZ(i, x, y, z); }
    geo.computeVertexNormals(); return geo; };
  const chanMat = magicStandard({ color: ctx.channelColor != null ? ctx.channelColor : 0x1f7fe6, emissive: 0x0a4a96, emissiveIntensity: 0.5, roughness: 0.42 }, { rim: 0xdff1ff, rimK: 0.32 });
  /* (the floor's own light is its colour: under the scene's warm light a dark blue turned violet, the colour kept for
     extension work. A darker shade of the lobes' own blue, not black: a black band read as a gap between two
     proteins, the science read, 28 Nov 2026) */
  const chanIn = magicStandard({ color: 0x041830, emissive: 0x0f4a94, emissiveIntensity: 1, roughness: 0.9 }, { rim: 0xffffff, rimK: 0 });
  const channel = new THREE.Group(); channel.name = 'channel'; channel.position.set(X0, at.osmosis, (BOX.W0 + BOX.W1) / 2);
  [[0, chanIn], [1, chanMat], [-1, chanMat]].forEach(([part, m]) => { const x = new THREE.Mesh(chanGeo(part), m); x.renderOrder = 5; channel.add(x); });

  /* ---- the particles ---- */
  const ball = new THREE.SphereGeometry(1, 14, 10);
  const mat = (color, e, k) => magicStandard({ color, roughness: 0.38, emissive: e, emissiveIntensity: k }, { rim: 0xffffff, rimK: 0.55 });
  const pool = (geo, m, n) => { const x = pass(new THREE.InstancedMesh(geo, m, n)); x.count = 0; x.frustumCulled = false; x.renderOrder = 7; g.add(x); return x; };
  const NB = 320, mC = pool(ball, mat(0x5a6480, 0x141822, 0.45), 60), mO = pool(ball, mat(0xff6f6f, 0x5a1010, 0.55), NB), mH = pool(ball, mat(0xffffff, 0x404858, 0.5), NB), mN = pool(ball, mat(0x6f8cff, 0x10205a, 0.6), 60);
  const mS = pool(new THREE.TorusGeometry(0.37, 0.085, 8, 6), mat(0xffd56a, 0x5a3c08, 0.55), 30);
  const GN = 260, gpos = new Float32Array(GN * 3), gsz = new Float32Array(GN), gal = new Float32Array(GN), gcol = new Float32Array(GN * 3);
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gpos, 3)); gGeo.setAttribute('aSize', new THREE.BufferAttribute(gsz, 1)); gGeo.setAttribute('aA', new THREE.BufferAttribute(gal, 1)); gGeo.setAttribute('aC', new THREE.BufferAttribute(gcol, 3));
  const gMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uMap: { value: halo() }, uK: { value: 1 } },
    vertexShader: 'attribute float aSize; attribute float aA; attribute vec3 aC; uniform float uK; varying float vA; varying vec3 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(220.0, aSize * uK / -mv.z); vA = aA; vC = aC; }',
    fragmentShader: 'uniform sampler2D uMap; varying float vA; varying vec3 vC; void main() { vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vC * t.a * vA * 1.6, t.a * vA); }' });
  const glows = pass(new THREE.Points(gGeo, gMat)); glows.frustumCulled = false; glows.renderOrder = 9; g.add(glows);
  /* (and a soft dark shade behind each, drawn first: on the pale wall a light alone does not show; the same places and
     sizes as the lights) */
  const sMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uMap: { value: halo() }, uK: { value: 1 } },
    vertexShader: 'attribute float aSize; attribute float aA; uniform float uK; varying float vA; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(220.0, aSize * 0.9 * uK / -mv.z); vA = aA; }',
    fragmentShader: 'uniform sampler2D uMap; varying float vA; void main() { vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(0.03, 0.04, 0.14, min(1.0, t.a * 1.9) * min(1.0, vA * 1.5) * 0.72); }' });
  const shades = pass(new THREE.Points(gGeo, sMat)); shades.frustumCulled = false; shades.renderOrder = 6; g.add(shades);
  /* each kind: its atoms [pool, x, y, radius] in its own frame (nm), its glow [size (nm), strength, colour] */
  const KIND = {
    co2: { atoms: [[mC, 0, 0, 0.103], [mO, 0.177, 0, 0.098], [mO, -0.177, 0, 0.098]], glow: [2.0, 0.62, new THREE.Color(0xe6e8ff)] },
    water: { atoms: [[mO, 0, 0, 0.096], [mH, 0.09, 0.064, 0.06], [mH, -0.09, 0.064, 0.06]], glow: [1.5, 0.62, new THREE.Color(0x9fe6ff)] },
    nitrate: { atoms: [[mN, 0, 0, 0.085], [mO, 0.124, 0, 0.08], [mO, -0.062, 0.107, 0.08], [mO, -0.062, -0.107, 0.08]], glow: [1.8, 0.66, new THREE.Color(0xa8ffd8)] },
    sugar: { atoms: [[mS, 0, 0, 1]], glow: [2.6, 0.3, new THREE.Color(0xffe3a0)] }
  };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = V3(), O3 = V3(), K3 = V3(), AX = V3(), XA = V3(1, 0, 0), ZA = V3(0, 0, 1);
  let nG = 0;
  const count0 = () => { [mC, mO, mH, mN, mS].forEach(m => { m.count = 0; }); nG = 0; };
  function put(kind, p, q, k, hero) {
    const D = KIND[kind];
    for (const [mesh, ox, oy, rad] of D.atoms) { if (mesh.count >= mesh.instanceMatrix.count) continue; O3.set(ox * k, oy * k, 0).applyQuaternion(q).add(p); K3.setScalar(rad * k); M4.compose(O3, q, K3); mesh.setMatrixAt(mesh.count++, M4); }
    if (nG < GN) { const [sz, a, c] = D.glow, h = hero ? 1 : 0; gpos[nG * 3] = p.x; gpos[nG * 3 + 1] = p.y; gpos[nG * 3 + 2] = p.z; gsz[nG] = sz * (1 + 0.9 * h); gal[nG] = Math.min(1, a * (1 + 0.9 * h)) * k; gcol[nG * 3] = c.r; gcol[nG * 3 + 1] = c.g; gcol[nG * 3 + 2] = c.b; nG++; }
  }
  const flush = () => { [mC, mO, mH, mN, mS].forEach(m => { m.instanceMatrix.needsUpdate = true; }); gGeo.setDrawRange(0, nG); ['position', 'aSize', 'aA', 'aC'].forEach(a => { gGeo.attributes[a].needsUpdate = true; }); };

  /* ---- a scene being played ---- */
  let S = null, id = null, narrow = false, acc = 0, zero = [0, 0], hero = -1, heroT = 0, heroEnd = 0, trail = [], tSim = 0;
  /* (28 Nov 2026) mode: what a beat shows beside the followed molecule (view.js `second`): 'turn', the way of one molecule
     of the scene's `turns` kind (glucose) that is about to turn at the membrane; 'out', in the beat of the NET movement,
     a molecule that is about to cross OUT of the cytoplasm is followed too (a pupil who only ever follows molecules
     that go in concludes that each molecule is pulled in: memory teach-on-the-picture, the water view's science read) */
  let mode = null, heroN = 0, heroInto = 1, other = -1, otherEnd = 0, trail2 = [];
  const now = { id: null, on: false, hero: V3(), kind: '', inMembrane: false, crossed: false, into: 1, trail: [], trail2: [], arrow: [], arrow2W: [], carrier: '' };
  const world = (u, v, w, out = V3()) => g.localToWorld(out.set(X0 + u, at[id] + v, w));
  function start(k, { phone = false } = {}) { id = k; narrow = phone; S = memSim(k, { narrow, obstacles: OBST[k] }); acc = 0; tSim = 0; zero = [0, 0]; hero = -1; trail = []; heroN = 0; heroInto = 1; other = -1; otherEnd = 0; trail2 = []; now.trail2 = []; now.arrow2W = []; now.id = k; g.visible = true; }
  function stop() { S = null; id = null; now.id = null; now.on = false; g.visible = false; pose(0); pulse.material.opacity = 0; count0(); flush(); }
  /* the hero: the next particle that will cross into the cell (a look ahead), followed until a little after it has
     crossed; then the next. Its way so far is its trail */
  function pickHero() {
    const kind = SCENES[id].hero, secs = id === 'active' ? 16 : 9;
    /* (the beat of the net movement: when a molecule is about to cross OUT of the cytoplasm, within 4 s, it is the one
       followed, never two such in a row; else the next to cross in. With 9 s the name stood most of the time on a
       molecule that wandered in the cytoplasm while the others went in unnamed: the frames, 29 Nov 2026) */
    let into = mode === 'out' && heroInto > 0 && heroN > 0 ? -1 : 1, n = nextAcross(S, kind, into < 0 ? 4 : secs, into, hero);
    if (!n && into < 0) { into = 1; n = nextAcross(S, kind, secs, 1, hero); }
    if (n) heroN++;
    heroInto = into; hero = n ? n.i : -1; heroEnd = n ? tSim + n.after + 1.2 : tSim + 1; trail = []; now.arrow = n ? n.path : [];
    if (hero < 0) { /* none crosses soon: the nearest to the membrane on the wall's side, for a moment */
      let bd = 1e9; S.P.forEach((p, i) => { if (p.kind !== kind || p.dead || p.gone || p.side > 0 || p.m || p.cap || p.ch || S.show(p) < 0.99) return; const d = Math.hypot(p.u + S.B.M + 2.5, p.v * 0.6); if (d < bd) { bd = d; hero = i; } }); heroEnd = tSim + 2; }
  }
  function draw() {
    count0(); sMat.uniforms.uK.value = gMat.uniforms.uK.value = (stage.H * stage.renderer.getPixelRatio() / 2) / Math.tan(THREE.MathUtils.degToRad(stage.cam.fov / 2));
    now.on = false;
    S.P.forEach((p, i) => { const k = S.show(p); if (k <= 0.01) return;
      const e = k * k * (3 - 2 * k); AX.set(p.ax, p.ay, p.az).normalize(); Q.setFromUnitVectors(p.kind === 'sugar' ? ZA : XA, AX);
      P3.set(X0 + p.u, at[id] + p.v, p.w); put(p.kind, P3, Q, e, i === hero);
      if (i === hero) { world(p.u, p.v, p.w, now.hero); now.on = e > 0.5; now.kind = p.kind; now.inMembrane = !!p.m || !!p.cap || !!p.ch; now.crossed = p.side === heroInto; now.into = heroInto; } });
    if (S.car) { pose(S.car.s); pulse.material.opacity = 0.95 * S.car.pulse; pulse.scale.setScalar(5 + 9 * S.car.pulse); carMat.emissiveIntensity = 0.55 + 1.6 * S.car.pulse; now.carrier = S.car.ph; }
    flush();
  }
  /* dt: the real seconds since the last frame; the simulation steps at its own fixed pace (at most four steps a frame) */
  function frame(dt) {
    if (!S) return;
    acc = Math.min(acc + dt, 4 * DT); let did = false;
    while (acc >= DT) { S.step(); tSim += DT; acc -= DT; did = true;
      if (hero >= 0) { const p = S.P[hero], l = trail[trail.length - 1];
        /* (its way is one line: a particle that leaves at the top and comes in at the bottom starts a new one) */
        if (p.dead || p.gone || tSim > heroEnd || S.show(p) < 0.3) hero = -1; else { if (l && Math.abs(l[1] - p.v) > S.B.V) trail = []; trail.push([p.u, p.v, p.w]); if (trail.length > 54) trail.shift(); } }
      if (hero < 0) pickHero();
      /* the second followed particle: the next glucose molecule to turn at the membrane, until a little after its turn */
      if (mode === 'turn' && SCENES[id].turns) {
        if (other >= 0) { const p = S.P[other], l = trail2[trail2.length - 1]; if (p.dead || p.gone || tSim > otherEnd || S.show(p) < 0.3) other = -1; else { if (l && Math.abs(l[1] - p.v) > S.B.V) trail2 = []; trail2.push([p.u, p.v, p.w]); if (trail2.length > 80) trail2.shift(); } }
        if (other < 0 && tSim >= otherEnd) { const n = nextTurn(S, SCENES[id].turns, 7, other); other = n ? n.i : -1; otherEnd = n ? tSim + n.after + 1.4 : tSim + 1.5; trail2 = []; } } }
    if (did) { draw(); now.trail = trail.map(q => world(q[0], q[1], q[2])); now.trail2 = mode === 'turn' ? trail2.map(q => world(q[0], q[1], q[2])) : []; }
  }
  /* a still (Reduce motion, the tests): the scene's own moment (memStill), drawn; its hero where its way begins, that
     way (the still's arrow), and the second molecule's way (a thinner arrow) */
  function still(k, sec, opt = {}) {
    id = k; narrow = !!opt.phone; acc = 0; trail = []; trail2 = []; other = -1; now.id = k; now.trail2 = []; g.visible = true;
    const R = memStill(k, sec, { narrow, at: opt.at, mark: opt.mark, other: opt.other }, OBST[k]);
    S = R.S; hero = R.hero; tSim = R.t; zero = R.zero; now.arrow = R.arrow; heroInto = 1;
    if (hero < 0) pickHero();
    heroEnd = tSim + 99; draw(); now.trail = [];
    const thin = P => P.filter((_, i) => i % 3 === 0 || i === P.length - 1).map(q => world(q[0], q[1], q[2]));
    now.arrowW = thin(now.arrow); now.arrow2W = thin(R.arrow2);
  }
  return { group: g, carrier, channel, pose, now, start, stop, frame, still,
    /* what the beat shows beside the followed molecule: 'turn', 'out' or nothing (see `mode`) */
    second(m) { mode = m || null; other = -1; otherEnd = 0; trail2 = []; now.trail2 = []; }, obstacles: OBST, half: BOX.M, carrierSize: [2 * CAR.HV + 1.4, 2 * CAR.HU], channelSize: [2 * CHAN.HV + 0.5, 2 * CHAN.HU],
    /* the middle of the membrane at the scene being played (the stage's own frame) */
    centre: () => g.localToWorld(V3(X0, at[id || 'diffusion'], (BOX.W0 + BOX.W1) / 2)),
    /* the counter: crossings each way since `mark()` */
    mark() { if (S) zero = [S.c.in, S.c.out]; }, counts: () => S ? { in: S.c.in - zero[0], out: S.c.out - zero[1] } : { in: 0, out: 0 },
    get sim() { return S; }, get time() { return tSim; }, get heroState() { const p = hero >= 0 && S ? S.P[hero] : null; return { i: hero, end: +heroEnd.toFixed(2), t: +tSim.toFixed(2), on: now.on, show: p ? +S.show(p).toFixed(2) : null, u: p ? +p.u.toFixed(2) : null, v: p ? +p.v.toFixed(2) : null, ch: p ? p.ch : 0, m: p ? p.m : 0 }; },
    /* how many molecules are in the channel's pore now, and which way they go (the checks) */
    pore: () => { const F = S ? S.P.filter(p => p.ch && !p.dead) : []; return { n: F.length, dir: F.length ? F[0].ch : 0, oneWay: F.every(p => p.ch === F[0].ch), us: F.map(p => +p.u.toFixed(2)) }; },
    /* for the checks: a minute and a half of each scene, with the cut fibres of its own place */
    check: phone => { const out = {}; for (const k of Object.keys(SCENES)) out[k] = memCheck({ narrow: !!phone, obstacles: OBST[k], only: k })[k]; return out; },
    /* what is drawn now, for the checks: each kind's particles on each side that show whole */
    census: () => { const c = {}; if (S) S.P.forEach(p => { if (S.show(p) < 0.9 || p.m || p.cap || p.ch) return; const kk = p.kind + (p.side < 0 ? ':wall' : ':cell'); c[kk] = (c[kk] || 0) + 1; }); return c; },
    sizes: () => ({ water: 2 * (0.09 + 0.06), co2: 2 * (0.177 + 0.098), nitrate: 2 * (0.124 + 0.08), sugar: 2 * (0.37 + 0.085), carrier: [2 * (CG.rx + CG.cx), 2 * CG.ry], lipids: 2 * BOX.M, channel: [2 * CHAN.HV, 2 * CHAN.HU], pore: [2 * CHAN.PORE, 2 * CHAN.MOUTH] }),
    dispose() { /* the group's own geometries and materials go with the scene (stage.js disposeGroup) */ } };
}
