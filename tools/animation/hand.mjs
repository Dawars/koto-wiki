// Corrections to the game's hands for the films, after a real player seen from above and from the side. The game's files stay as they are: record.mjs changes the text on its way to the browser (FOLTOK),
// and hands.js then asks the functions in KEZ. If the game changes one of these places, record.mjs says so.
// What was wrong, and what the pictures show [Sakura film TgMC-AKTXLQ from above, Hasegawa's lessons from the side]:
//  - the ring finger floated. It lies on a string right at the end bridge, about three strings beyond the thumb, and index and middle finger hang down close beside it
//  - the wrist ended in a cloud. Now it is the whole arm of the body model, with its own joints and skin
//  - the idle left hand was pushed in among the bridges, because it had to be in the picture. It lies left of the bridges, or is not seen
export const FOLTOK = {
  // for comparing with a lesson: the scene as the lesson's camera saw it (globalThis.KAMERA, set by anim.kamera in recording.html)
  '/game-stage.js': [
    ["...A.dent?.s === s ? A.dent.at : A.low[s] > 0 ?", "...A.dent?.all?.[s] ? A.dent.all[s] : A.dent?.all ? [] : A.low[s] > 0 ?"],      // every string bends under the hand: horpad
    ["const fx = v => { const f = v.s * (v.d ?? DIST);", "const fx = v => { if (globalThis.KAMERA) return KAMERA.fx; const f = v.s * (v.d ?? DIST);"],
    ["eyes = () => { const { p, q = 0, d = DIST } = A.look;", "eyes = () => { if (globalThis.KAMERA) return KAMERA; const { p, q = 0, d = DIST } = A.look;"],
  ],
  '/hands-view.js': [
    ["const q0 = s.at.map(p => { const q = into(p); q[0] += P.edge - P.L / 2; q[2] -= P.T / 2 + P.R * .93; return q; })", "const q0 = s.at.map((p, i) => { const q = into(p); q[0] += P.edge - P.L / 2; q[2] -= P.T / 2 + P.R * .93; globalThis.KEZ?.[s.col[i][3] ? 'gyuru' : 'dont'](q, P, f); return q; })"],
    // the leather ring goes round the finger and the base of the plate, as on a real hand: the plate comes out from under the ring, close to the pad
    ["mid[0] + d[0] * (r + .0002 + out), Math.max(floor, mid[1] + d[1] * (r + .0002 + out))", "mid[0] + d[0] * (r + .0007 + out), Math.max(floor, mid[1] + d[1] * (r + .0007 + out))"],
    ["    wrapped(leather.map(i => q0[i]), P.R, -P.R * .93, faces).forEach", "    if (globalThis.KEZ) for (let i = 0; i < s.tri.length; i += 3) { const t = [0, 1, 2].map(k => s.tri[i + k]); if (t.every(j => !s.col[j][3])) faces.push(t.map(j => [q0[j][0], q0[j][1] * 1.05, q0[j][2] + (q0[j][2] < -P.R * .93 - P.T / 2 + KEZ.kozel[f] ? -.0004 : .0004)])); } wrapped(leather.map(i => q0[i]), P.R, globalThis.KEZ ? -1 : -P.R * .93, faces).forEach"],
    ["...(A.dent?.s === s ? A.dent.at : A.dent?.second?.s === s ? A.dent.second.at : [])", "...(A.dent?.all?.[s] ?? [])"],
    // the whole arm of the model with its own joints (arm.bin.gz) in place of the short wrist: seven more bones, K
    ["uniform vec4 B[48]; uniform vec4 arm;", "uniform vec4 B[48]; uniform vec4 K[21]; vec4 bone(int j) { return j < 48 ? B[j] : K[j - 48]; } uniform vec4 arm;"],
    ["float a = arm.w * smoothstep(.022, -.040, x.x); vec3 x0 = bend(x, a), m0 = bend(m, a),", "vec3 x0 = x, m0 = m,"],
    ["X += pull[i] * vec3(dot(B[j], p), dot(B[j + 1], p), dot(B[j + 2], p)); N += pull[i] * vec3(dot(B[j].xyz, m0), dot(B[j + 1].xyz, m0), dot(B[j + 2].xyz, m0));", "vec4 b0 = bone(j), b1 = bone(j + 1), b2 = bone(j + 2); X += pull[i] * vec3(dot(b0, p), dot(b1, p), dot(b2, p)); N += pull[i] * vec3(dot(b0.xyz, m0), dot(b1.xyz, m0), dot(b2.xyz, m0));"],
    ["['B', 'mvp', 'how', 'size', 'eye', 'arm', 'band', 'fist']", "['B', 'K', 'mvp', 'how', 'size', 'eye', 'arm', 'band', 'fist']"],
    // the flesh: before each hand is drawn, its skin takes the shape that belongs to its bent fingers (flesh.bin.gz)
    ["gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.data, gl.STATIC_DRAW); let off = 0;", "gl.bindBuffer(gl.ARRAY_BUFFER, M.vbo = gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.data, gl.DYNAMIC_DRAW); let off = 0;"],
    ["gl.uniform4fv(U.B, s.B);", "gl.uniform4fv(U.B, s.B); globalThis.KEZ.hus(gl, M, hand, s.left, STEP, SIZE); gl.uniform4fv(U.K, globalThis.KEZ.csontok(s.left, hand.rig, SIZE));"],
    ["data.push(...mid, -1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,", "data.push(...mid, -1, 0, 0, 22, 0, 0, 0, 1, 0, 0, 0,"],
    ["s = skin * mix(vec3(.42, .27, .27), vec3(1.10, 1.05, 1.), .55 * day + .45 * half_)", "s = skin * mix(vec3(.62, .46, .43), vec3(1.10, 1.05, 1.), .55 * day + .45 * half_)"],      // less black in the shade: there is no evening sky here
    // the painted relief of the game is made for small hands on a big screen; here the flesh itself has its shape
    ["h += .00130 * spot(m, v, .0060, .0062) + .00060 * spot(e, v, .0042, .0060);", "h += .00060 * spot(m, v, .0070, .0066) + .00025 * spot(e, v, .0050, .0060);"], ["h += (.0030 * exp(-dot(d, d) / .000060) + .00075", "h += (.0014 * exp(-dot(d, d) / .000075) + .00050"],
    ["vec3(.60, .46, .44), hollow()", "vec3(.84, .75, .73), hollow()"],
    ["float a = smoothstep(-.092, -.034, rest.x);", "float a = 1.;"],
    ["a = .8 * smoothstep(-.050, -.012, rest.x);", "a = .8;"],
    ["const x0 = Math.max(0, Math.floor(box[0]))", "box[0] = box[1] = 0; box[2] = A.W; box[3] = A.H; const x0 = Math.max(0, Math.floor(box[0]))"],
    ["createHands(hand.rig, { ...a, calm, style, who })", "createHands(hand.rig, { ...a, view: () => 9, calm, style, who })"],
  ],
  '/hands.js': [
    // a pick leans: the ring holds its base off the pad, its edge comes forward towards the nail
    [": [tips[f][0] * .86, 0, -.0065 * K]; return add(", ": [tips[f][0] * .86, 0, -.0065 * K]; if (P && globalThis.KEZ) KEZ.dont(p, P, f); return add("],
    // WORN_FILM: longer picks, as the teacher of the lessons wears them (measured in his close-ups: they stand out 12 to 15 mm)
    ["export const WORN = { thumb: { W: .0180, L: .0250, T: .0018, R: .0094, edge: .0315 }, index: { W: .0143, L: .0215, T: .0016, R: .0074, edge: .0277 }, middle: { W: .0148, L: .0225, T: .0016, R: .0077, edge: .0293 } };", "export const WORN = { thumb: { W: .0151, L: .0215, T: .0018, R: .0094, edge: .0342 }, index: { W: .0132, L: .0223, T: .0016, R: .0074, edge: .0303 }, middle: { W: .0137, L: .0216, T: .0016, R: .0077, edge: .0321 } };"],
    // a teacher's own movement in place of the calculated one: see atvesz
    ["return told.hands = v.map((v, i) => { if (!i) S.apart(", "told.hands = v.map((v, i) => { if (!i) S.apart("],
    ["return { W, bones: S.bones(v.slice(9)), a: v.slice(9), left: !!i, size, elbow: unit([1, 2, 3].map(k => dot(d, W[k]))) }; }); },", "return { W, bones: S.bones(v.slice(9)), a: v.slice(9), left: !!i, size, elbow: unit([1, 2, 3].map(k => dot(d, W[k]))) }; }); globalThis.KEZ?.atvesz(told.hands, S, song); return told.hands; },"],
    // the strings bend where the measured fingertips press them
    ["if (left.kind !== 'press' || left.pulled) return null;", "if (globalThis.KEZ?.mozgas) return KEZ.horpad(h, S, P, lengths()); if (left.kind !== 'press' || left.pulled) return null;"],
    ["export const HANDS = { first: { size: 1, poses: POSES },", "export const HANDS = { first: { size: 1, poses: POSES }, film: { size: .99 / SIZE, poses: POSES },"],
    ["const d = add(elbows[i].step(Body.arm(T, W, !!i).elbow, 16, ms), W[0], -1);", "const kar = Body.arm(T, W, !!i); if (globalThis.KEZ) { const e = KEZ.konyok(W, !!i, right, kar.elbow); if (e) kar.elbow = e; (KEZ.most ??= [])[i] = { W, ...kar }; } const konyok = elbows[i].step(kar.elbow, 16, ms); if (globalThis.KEZ) KEZ.most[i].elbow = [...konyok]; const d = add(konyok, W[0], -1);"],
    ["// ---- how deep to press ----", "globalThis.KEZ?.alapok(POSES, pose);\n// ---- how deep to press ----"],
    ["    const u = pick ? course(touches[0][1]) : null; if (pick) {", "    if (globalThis.KEZ && pick) k = null; const u = pick ? course(touches[0][1]) : null; if (pick) {"],
    ["k = near() ? right.k ?? null : null; q.ms = ms;", "k = near() && !globalThis.KEZ ? right.k ?? null : null; q.ms = ms;"],
    ["    // the other fingers lie on the strings, not in them\n", "    if (globalThis.KEZ) a = KEZ.pihen({ p, touches, pick, mirror, a, into, world, S, P, AT, MID, rested, headX: GEOM.headX, line: u && along(W, u) }) ?? a;\n    // the other fingers lie on the strings, not in them\n"],
  ],
};
export const KEZ = {
  // How far the flesh swells and folds in this pose: relu(A f) P C, made by husom.py from the pose correctives of the body model. a: the 21 angles; gives 3 n numbers in metres, on the hand at rest
  husBe(b) { const v = new DataView(b), l = v.getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))); let p = 4 + l; const f = n => { const a = new Float32Array(b.slice(p, p + 4 * n)); p += 4 * n; return a; }; KEZ.husom = { ...H, A: f(H.acts * 90), P: f(H.acts * H.k), C: new Int16Array(b.slice(p, p + 6 * H.k * H.n)) }; },
  husTol(a) {
    const { n, acts, k, unit, A, P, C } = KEZ.husom, mul = (X, Y) => X.map(r => [0, 1, 2].map(j => r[0] * Y[0][j] + r[1] * Y[1][j] + r[2] * Y[2][j])), c = Math.cos, s = Math.sin, Rx = t => [[1, 0, 0], [0, c(t), -s(t)], [0, s(t), c(t)]], Ry = t => [[c(t), 0, s(t)], [0, 1, 0], [-s(t), 0, c(t)]], Rz = t => [[c(t), -s(t), 0], [s(t), c(t), 0], [0, 0, 1]], M = [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], T = [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], f = [];
    for (let g = 0; g < 5; g++) { const q = g ? 5 + 4 * (g - 1) : 0; for (const U of g ? [mul(Rz(a[q + 1]), Ry(a[q])), Ry(a[q + 2]), Ry(a[q + 3])] : [mul(mul(Rz(a[1]), Ry(a[0])), Rx(a[2])), Ry(a[3]), Ry(a[4])]) { const E = mul(mul(M, U), T); f.push(E[0][0] - 1, E[1][0], E[2][0], E[0][1], E[1][1] - 1, E[2][1]); } }
    const w = new Float64Array(k), o = new Float32Array(3 * n); for (let i = 0; i < acts; i++) { let h = 0; for (let j = 0; j < 90; j++) h += A[90 * i + j] * f[j]; if (h > 0) for (let j = 0; j < k; j++) w[j] += h * P[k * i + j]; } for (let j = 0; j < k; j++) { const u = w[j] * unit, z = 3 * n * j; for (let i = 0; i < 3 * n; i++) o[i] += u * C[z + i]; } return o;
  },
  hus(gl, M, hand, left, STEP, SIZE) {
    const h = KEZ.kezek?.[+left]; if (!KEZ.husom || !h || KEZ.husEro === 0) return; const key = h.a.map(v => v.toFixed(4)).join(), Q = (M.hus ??= { d: new Float32Array(M.data), last: null, by: [{}, {}] });
    if (!Q.near) { const N = M.data.length / STEP, at = i => [M.data[STEP * i], M.data[STEP * i + 1], M.data[STEP * i + 2]]; Q.near = []; for (let i = hand.n; i < N; i++) { const p = at(i), kind = M.data[STEP * i + 17]; if (kind === 1 || p[0] < -.05) continue; const L = []; for (let j = 0; j < hand.n; j++) { const e = Math.hypot(M.data[STEP * j] - p[0], M.data[STEP * j + 1] - p[1], M.data[STEP * j + 2] - p[2]); if (L.length < 6 || e < L[5][0]) { L.push([e, j]); L.sort((a, b) => a[0] - b[0]); L.length = Math.min(6, L.length); } } const W = L.map(([e]) => 1 / (e + .0008)), z = W.reduce((a, b) => a + b); Q.near.push([i, L.map((l, k) => [l[1], W[k] / z])]); } }      // nails and rings go with the skin below them
    const B = Q.by[+left]; if (B.key !== key) {
      const o = KEZ.husTol(h.a), k = (KEZ.husEro ?? 1) * SIZE, d = B.d ??= new Float32Array(M.data), m = new Float32Array(3 * hand.n); B.key = key; for (let i = 0; i < hand.n; i++) for (let q = 0; q < 3; q++) d[STEP * i + q] = M.data[STEP * i + q] + k * o[3 * i + q];
      for (let i = 0; i < hand.tri.length; i += 3) { const [a, b, c] = [hand.tri[i], hand.tri[i + 1], hand.tri[i + 2]], u = [0, 1, 2].map(q => d[STEP * b + q] - d[STEP * a + q]), v = [0, 1, 2].map(q => d[STEP * c + q] - d[STEP * a + q]), g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const j of [a, b, c]) for (let q = 0; q < 3; q++) m[3 * j + q] += g[q]; }
      for (let i = 0; i < hand.n; i++) { const l = Math.hypot(m[3 * i], m[3 * i + 1], m[3 * i + 2]) || 1; for (let q = 0; q < 3; q++) d[STEP * i + 3 + q] = m[3 * i + q] / l; }
      for (const [i, L] of Q.near) for (let q = 0; q < 3; q++) d[STEP * i + q] = M.data[STEP * i + q] + k * L.reduce((s, [j, w]) => s + w * o[3 * j + q], 0);
    }
    if (Q.last !== B.key + left) { Q.last = B.key + left; gl.bindBuffer(gl.ARRAY_BUFFER, M.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.d); }
  },
  // How the picks sit on the fingers, degrees, measured on the teacher's picks together with his hand in twenty demonstrations of six lessons. dol: the plate leans from the pad towards the nail; gurul: turned about the finger; fordul: turned in its own plane. Index and middle finger: straight along the finger, 7 to 11 degrees of lean
  dol: [22, 10.5, 10.5], gurul: [10, 6, 6], fordul: [7, 1, 1],
  dont(q, P, f) { const s = P.R / [.0094, .0074, .0077][f], h = KEZ.hegy[f] * s, w = KEZ.dol[f] / 57.3, u = KEZ.fordul[f] / 57.3, v = KEZ.gurul[f] / 57.3; let x = q[0] - h, y = q[1], z = q[2] + P.R * .93 + P.T / 2; [x, z] = [x * Math.cos(w) - z * Math.sin(w), x * Math.sin(w) + z * Math.cos(w)]; z += KEZ.kozel[f] * s - P.R * .93 - P.T / 2;      // it turns on the fingertip and lies on it
    [x, y] = [x * Math.cos(u) - y * Math.sin(u), x * Math.sin(u) + y * Math.cos(u)]; [y, z] = [y * Math.cos(v) - z * Math.sin(v), y * Math.sin(v) + z * Math.cos(v)]; const at = Math.max(KEZ.tove[f] * s, h + x), in_ = Math.max(0, Math.min(1, (at / s - KEZ.tove[f]) / .0042)); q[0] = at; q[1] = y * (.72 + .28 * in_ * in_ * (3 - 2 * in_)); q[2] = z; return q; },
  // The leather ring lies where the teacher wears it: its middle so far from the last joint, and wider than the game's [measured in the lesson close-ups]
  gyuru(q, P, f) { const c = P.edge - P.L / 2 - [.0087, .0069, .0075][f]; q[0] = KEZ.gyuruhely[f] + (q[0] - c) * 1.12; return q; }, gyuruhely: [.0160, .0104, .0131],
  tove: [.0152, .0099, .0125],      // the plate begins inside the ring, and is narrower there
  kozel: [.00537, .00336, .00313],
  hegy: [0.0225, 0.0187, 0.0207],
  // A movement measured on a teacher (movements/<film>.json, made by measuring/): for every picture the place of the wrist, the directions of the hand and the 21 angles of its joints. mozgas: { right: { hz, T, R, ang }, left: ... } of the film that runs
  mozgas: null,
  atvesz(hands, S, song) { KEZ.S = S; KEZ.kezek = hands; if (!KEZ.mozgas || !song) return; for (const [i, side] of ['right', 'left'].entries()) { const M = KEZ.mozgas[side]; if (!M) continue; const x = Math.max(0, Math.min(M.T.length - 1.001, song.t * M.hz)), k = Math.floor(x), u = x - k, mix = (a, b) => a.map((v, j) => v + u * (b[j] - v)), unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, h = hands[i];
    const r = mix(M.R[k], M.R[k + 1]), X = unit([r[0], r[3], r[6]]), y = [r[1], r[4], r[7]], d = X[0] * y[0] + X[1] * y[1] + X[2] * y[2], Y = unit(y.map((v, j) => v - d * X[j])), Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]].map(v => i ? -v : v), W = [mix(M.T[k], M.T[k + 1]), X, Y, Z], a = mix(M.ang[k], M.ang[k + 1]);
    const el = M.konyok ? unit(M.konyok) : unit([-.075, .225, .10]); h.W = W; h.a = a; h.bones = S.bones(a); KEZ.most[i].W = W; KEZ.most[i].elbow = KEZ.hajlik(W, el); const e = KEZ.most[i].elbow.map((v, j) => v - W[0][j]); h.elbow = unit([1, 2, 3].map(q => e[0] * W[q][0] + e[1] * W[q][1] + e[2] * W[q][2])); } },
  // The strings under the left hand. Behind its bridge every string gives way to whatever part of the hand pushes on it, not only the one that is pressed, and stays taut in between: the lowest line from the bridge to the left end that passes under all of it.
  // vastag: how thick the fingers are, millimetres, at [bone, how far along it], measured on the drawn hand. nyom: [[string, [fingers]], ...], where the tip itself holds the string
  vastag: { at: [[0, .45], [0, .65], [0, .85], [1, .17], [1, .5], [1, .83], [2, .17], [2, .5], [2, .8], [2, .97]], mm: [[15.3, 15.3, 13.8, 12.4, 10.1, 9.4, 9.7, 7.9, 6.7, 5.4], [10.2, 10.2, 9.3, 8.8, 8.4, 8, 7.7, 6.9, 5.8, 4.6], [10.6, 10.6, 9.5, 9.4, 8.5, 8.2, 8, 7.3, 5.9, 4.7], [9.5, 9.5, 8.6, 8.4, 8.1, 7.7, 7.6, 7.1, 5.9, 4.7], [8, 8, 7.6, 7.6, 7.4, 7.3, 7, 6.3, 5.5, 4.4]] },
  horpad(h, S, P, L) {
    const w = q => [0, 1, 2].map(i => h.W[0][i] + h.W[1][i] * q[0] + h.W[2][i] * q[1] + h.W[3][i] * q[2]), mix = (a, b, u) => a.map((v, i) => v + u * (b[i] - v)), balls = [];
    for (let f = 0; f < 5; f++) { const B = [1, 2, 3].map(k => h.bones[3 * f + k]), pad = S.tip(h.a, f), F = B[2], x = [0, 1, 2].reduce((v, i) => v + (pad[i] - F[0][i]) * F[1][i], 0) / .86, J = [...B.map(q => q[0]), F[0].map((v, i) => v + x * F[1][i])], G = KEZ.vastag.at.map(([b, u], k) => [mix(J[b], J[b + 1], u), KEZ.vastag.mm[f][k] / 1000]); G.forEach(([p, r], k) => { for (let m = 0; m < (k < 9 ? 4 : 1); m++) { const u = m / 4, n = G[k + 1]; balls.push([w(n ? mix(p, n[0], u) : p), n ? r + u * (n[1] - r) : r]); } }); if (f) for (const u of [.2, .35, .5, .65, .8, .95]) balls.push([w(mix([0, 0, -.004], J[0], u)), .0125]); }
    const all = {}, tips = new Map((KEZ.mozgas.nyom ?? []).map(([s, fingers]) => [s, fingers.map(f => w(S.tip(h.a, f)))]));
    for (let s = 0; s < L.length; s++) {
      const x0 = .09 + L[s], x1 = 1.59, A = P(s, x0), Z = P(s, x1), pts = []; for (const [c, r] of balls) { if (c[0] < x0 + .012 || c[0] > x1 - .02) continue; const q = P(s, c[0]), d = c[1] - q[1]; if (Math.abs(d) >= r) continue; const z = c[2] - Math.sqrt(r * r - d * d); if (z < q[2] - .0003) pts.push([c[0], q[1], z]); }
      for (const t of tips.get(s) ?? []) { if (t[0] < x0 + .012) continue; const q = P(s, t[0]); if (Math.abs(t[1] - q[1]) < .004 && q[2] - t[2] > .0003) pts.push([t[0], q[1], t[2]]); }
      if (!pts.length) continue; pts.sort((a, b) => a[0] - b[0]); const H = [A]; for (const p of [...pts, Z]) { while (H.length > 1) { const a = H.at(-2), b = H.at(-1); if ((b[2] - a[2]) * (p[0] - a[0]) >= (p[2] - a[2]) * (b[0] - a[0]) - 1e-12) H.pop(); else break; } H.push(p); } if (H.length > 2) all[s] = H.slice(1, -1);
    }
    const K = Object.keys(all).map(Number); return K.length ? { s: K[0], at: all[K[0]], all } : null;
  },
  hajlik(W, d) { const b = W[1].map(v => -v), c = d.reduce((s, v, i) => s + v * b[i], 0), by = Math.acos(Math.max(-1, Math.min(1, c))), most = 45 / 57.3; if (by > most) { const s = Math.sin(by), p = Math.sin(by - most) / s, q = Math.sin(most) / s; d = b.map((v, i) => p * v + q * d[i]); } return d.map((v, i) => W[0][i] + .27 * v); },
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
