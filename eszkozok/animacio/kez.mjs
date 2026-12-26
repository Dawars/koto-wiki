// Corrections to the game's hands for the films, after a real player seen from above and from the side. The game's files stay as they are: felvesz.mjs changes the text on its way to the browser (FOLTOK),
// and hands.js then asks the functions in KEZ. If the game changes one of these places, felvesz.mjs says so.
// What was wrong, and what the pictures show [Sakura film TgMC-AKTXLQ from above, Hasegawa's lessons from the side]:
//  - the ring finger floated. It lies on a string right at the end bridge, about three strings beyond the thumb, and index and middle finger hang down close beside it
//  - the wrist ended in a cloud. Now it is the whole arm of the body model, with its own joints and skin
//  - the idle left hand was pushed in among the bridges, because it had to be in the picture. It lies left of the bridges, or is not seen
export const FOLTOK = {
  '/hands-view.js': [
    // the whole arm of the model with its own joints (kar.bin.gz) in place of the short wrist: seven more bones, K
    ["uniform vec4 B[48]; uniform vec4 arm;", "uniform vec4 B[48]; uniform vec4 K[21]; vec4 bone(int j) { return j < 48 ? B[j] : K[j - 48]; } uniform vec4 arm;"],
    ["float a = arm.w * smoothstep(.022, -.040, x.x); vec3 x0 = bend(x, a), m0 = bend(m, a),", "vec3 x0 = x, m0 = m,"],
    ["X += pull[i] * vec3(dot(B[j], p), dot(B[j + 1], p), dot(B[j + 2], p)); N += pull[i] * vec3(dot(B[j].xyz, m0), dot(B[j + 1].xyz, m0), dot(B[j + 2].xyz, m0));", "vec4 b0 = bone(j), b1 = bone(j + 1), b2 = bone(j + 2); X += pull[i] * vec3(dot(b0, p), dot(b1, p), dot(b2, p)); N += pull[i] * vec3(dot(b0.xyz, m0), dot(b1.xyz, m0), dot(b2.xyz, m0));"],
    ["['B', 'mvp', 'how', 'size', 'eye', 'arm', 'band', 'fist']", "['B', 'K', 'mvp', 'how', 'size', 'eye', 'arm', 'band', 'fist']"],
    ["gl.uniform4fv(U.B, s.B);", "gl.uniform4fv(U.B, s.B); gl.uniform4fv(U.K, globalThis.KEZ.csontok(s.left, hand.rig, SIZE));"],
    ["data.push(...mid, -1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,", "data.push(...mid, -1, 0, 0, 22, 0, 0, 0, 1, 0, 0, 0,"],
    ["s = skin * mix(vec3(.42, .27, .27), vec3(1.10, 1.05, 1.), .55 * day + .45 * half_)", "s = skin * mix(vec3(.62, .46, .43), vec3(1.10, 1.05, 1.), .55 * day + .45 * half_)"],      // less black in the shade: there is no evening sky here
    ["float a = smoothstep(-.092, -.034, rest.x);", "float a = 1.;"],
    ["a = .8 * smoothstep(-.050, -.012, rest.x);", "a = .8;"],
    ["const x0 = Math.max(0, Math.floor(box[0]))", "box[0] = box[1] = 0; box[2] = A.W; box[3] = A.H; const x0 = Math.max(0, Math.floor(box[0]))"],
    ["createHands(hand.rig, { ...a, calm, style, who })", "createHands(hand.rig, { ...a, view: () => 9, calm, style, who })"],
  ],
  '/hands.js': [
    ["const d = add(elbows[i].step(Body.arm(T, W, !!i).elbow, 16, ms), W[0], -1);", "const kar = Body.arm(T, W, !!i); if (globalThis.KEZ) { const e = KEZ.konyok(W, !!i, right, kar.elbow); if (e) kar.elbow = e; (KEZ.most ??= [])[i] = { W, ...kar }; } const konyok = elbows[i].step(kar.elbow, 16, ms); if (globalThis.KEZ) KEZ.most[i].elbow = [...konyok]; const d = add(konyok, W[0], -1);"],
    ["// ---- how deep to press ----", "globalThis.KEZ?.alapok(POSES, pose);\n// ---- how deep to press ----"],
    ["    const u = pick ? course(touches[0][1]) : null; if (pick) {", "    if (globalThis.KEZ && pick) k = null; const u = pick ? course(touches[0][1]) : null; if (pick) {"],
    ["k = near() ? right.k ?? null : null; q.ms = ms;", "k = near() && !globalThis.KEZ ? right.k ?? null : null; q.ms = ms;"],
    ["    // the other fingers lie on the strings, not in them\n", "    if (globalThis.KEZ) a = KEZ.pihen({ p, touches, pick, mirror, a, into, world, S, P, AT, MID, rested, headX: GEOM.headX, line: u && along(W, u) }) ?? a;\n    // the other fingers lie on the strings, not in them\n"],
  ],
};
export const KEZ = {
  // The bones of the arm, each as three rows of four numbers from its place at rest to the koto. All is worked out in the directions of the hand, where the left one is a right one in the mirror.
  // Wrist and elbow are given, the shoulder comes from the game's sitting player. The forearm turns little by little from the elbow, which only folds, to the wrist, which goes with the hand.
  csontok(left, rig, SIZE) {
    const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); };
    const { W, elbow, shoulder } = KEZ.most[left ? 1 : 0], local = p => [1, 2, 3].map(k => dot(sub(p, W[0]), W[k])), e0 = rig.elbow.map(v => v * SIZE), s0 = rig.shoulder.map(v => v * SIZE), e = unit(local(elbow)).map(v => v * len(e0)), s = local(shoulder), far = KEZ.nyujt;
    const a0 = unit(e0.map(v => -v)), a = unit(e.map(v => -v)), u0 = unit(sub(e0, s0)), u = unit(sub(e, s)), n0 = unit(cross(u0, a0)), n1 = cross(u, a), n = len(n1) > .05 ? unit(n1) : n0;
    const frames = (A, B) => [0, 1, 2].map(r => [0, 1, 2].map(c => A.reduce((v, q, k) => v + B[k][r] * q[c], 0))), full = (x, y) => [x, y, cross(x, y)], mul = (R, p) => R.map(q => dot(q, p)), turn = (k, w) => { const c = Math.cos(w), t = Math.sin(w), [x, y, z] = k; return [[c + x * x * (1 - c), x * y * (1 - c) - z * t, x * z * (1 - c) + y * t], [y * x * (1 - c) + z * t, c + y * y * (1 - c), y * z * (1 - c) - x * t], [z * x * (1 - c) - y * t, z * y * (1 - c) + x * t, c + z * z * (1 - c)]]; }, times = (A, B) => A.map(q => [0, 1, 2].map(c => q[0] * B[0][c] + q[1] * B[1][c] + q[2] * B[2][c]));
    const Re = frames(full(a0, n0), full(a, n)), Ru = frames(full(u0, n0), full(u, n)), k = cross(a0, a), Rw = len(k) < 1e-6 ? [[1, 0, 0], [0, 1, 0], [0, 0, 1]] : turn(unit(k), Math.atan2(len(k), dot(a0, a))), nw = mul(Rw, n0), twist = Math.atan2(dot(cross(n, nw), a), dot(n, nw));
    const out = new Float32Array(84), put = (j, R, k = 1) => { const t = sub(e, mul(R, e0)).map((v, i) => v - a[i] * far * k * k); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) out[12 * j + 4 * r + c] = W[1][r] * R[0][c] + W[2][r] * R[1][c] + W[3][r] * R[2][c]; out[12 * j + 4 * r + 3] = W[0][r] + W[1][r] * t[0] + W[2][r] * t[1] + W[3][r] * t[2]; } };
    for (let j = 0; j < 6; j++) put(j, times(turn(a, twist * j / 5), Re), 1 - j / 5); put(6, Ru); (KEZ.szogek ??= [])[left ? 1 : 0] = { csuklo: 57.3 * Math.acos(Math.max(-1, Math.min(1, a[0]))), csavar: 57.3 * twist, konyok: 57.3 * Math.acos(Math.max(-1, Math.min(1, dot(u, a)))) }; return out;
  },
  // No wrist bends by more than 28 degrees in all: where it would, the elbow goes aside [the overhead pictures: 20 to 32 degrees, and that is already much].
  konyok(W, left, g, was) {
    const [x, y, z] = W[0]; let d = left || g.kind === 'scrape' || g.next?.rub && g.kind !== 'figure' ? was.map((v, i) => v - W[0][i]) : [-KEZ.kar_[0] + .35 * (.045 - x), KEZ.kar_[1] + .35 * (-.02 - y), KEZ.kar_[2]];
    const l = Math.hypot(...d); d = d.map(v => v / l); const b = W[1].map(v => -v), c = d.reduce((s, v, i) => s + v * b[i], 0), by = Math.acos(Math.max(-1, Math.min(1, c))), most = KEZ.torik / 57.3; if (by > most) { const s = Math.sin(by), p = Math.sin(by - most) / s, q = Math.sin(most) / s; d = b.map((v, i) => p * v + q * d[i]); }
    return d.map((v, i) => W[0][i] + .255 * v); }, kar_: [.085, .240, .01], torik: 28,
  nyujt: .15,      // the elbow stands this much farther away, metres, so that it stays outside the picture: from above the upper arm points at the viewer and would look like a stump. The half of the forearm near the hand keeps its shape
  // the right hand's own poses: where the hand points, where its back looks, the angles of the fingers in degrees
  P: {
    thumb: [[.50, -.85, -.15], [-.44, -.24, .866], [33, 24, -33, 4, -40], [24, 6, 38, 20], [30, 0, 44, 24], [38, -4, 48, 26], [30, -14, 38, 20]],
  },
  alapok(POSES, pose) { for (const [n, v] of Object.entries(KEZ.P)) { POSES[n] = pose(...v); POSES[n].turn = [0, 0, 0]; }
    // the other grips point as much to the left as the thumb's now does
    const c = Math.cos(KEZ.fordit), k = Math.sin(KEZ.fordit), turned = ([x, y, z]) => [x * c - y * k, y * c + x * k, z]; for (const n of ['index', 'middle', 'near', 'far', 'open', 'wide']) { const p = POSES[n]; POSES[n] = { ...p, f: turned(p.f), d: turned(p.d), turn: [0, 0, 0] }; } KEZ.POSES = POSES; KEZ.pose = pose; },
  fordit: 12 / 57.3,
  kis: -1,      // the little finger, on the end bridge: between the ring finger's string and the next one (-1)
  tav: 3.5,      // how many strings beyond the thumb the ring finger lies
  hol: [[.062, -.006, .006], [.046, -.004, .004], [.022, 0, .0005]],      // index, middle, ring finger: metres from the end bridge, towards the player, above the string
  pihen({ p, touches, pick, mirror, a, into, S, P, MID, headX, rested, line }) {
    if (!pick || mirror || p.across || p.pinch) return a; const F = touches.map(q => q[0]), at = f => MID + touches.find(q => q[0] === f)[1][1] / .0175; if (F.includes(3)) return a;
    a = S.reach(a, F[0], into(touches[0][1]), true, 14, line);      // the pick lies along its string again, although the hand points elsewhere
    const far = F.find(f => f === 1 || f === 2), r = Math.round(far !== undefined ? at(far) + 1 : at(0) - KEZ.tav); if (r < 0 || r > 12) return a;
    for (const f of [3, 2, 1]) { if (F.includes(f)) continue; const [x, y, z] = KEZ.hol[f - 1], q = P(r, headX + x); a = S.reach(a, f, into([q[0], q[1] + y, q[2] + z]), f < 3); } if (!F.includes(4) && KEZ.kis !== null) { const q = rested(Math.max(-1, Math.round(r + KEZ.kis))); a = S.reach(a, 4, into([q[0], q[1], q[2] + .001]), false); } return a;
  },
};
globalThis.KEZ = KEZ;
