"""Cuts the right hand with its whole arm out of Meta's Momentum Human Rig (Apache 2.0) and packs it like the game's hand.bin.gz, with seven more joints for the arm.
python3 kar_kivag.py <mhr_rest.npz: the body at rest, P R V F SI SW>      -> kar.bin.gz
Joints 0 to 15 are the game's (hand, then three for each finger). 16 to 21: the forearm from the elbow (16) over four twist joints to the wrist (21). 22: the upper arm."""
import numpy as np, json, gzip, sys, os
d = np.load(sys.argv[1]); P, R, V, F, SI, SW = [d[k] for k in ('P', 'R', 'V', 'F', 'SI', 'SW')]
fr = lambda j: np.stack([-R[j][:, 0], R[j][:, 2], R[j][:, 1]], 1)      # x to the fingertips, y to the thumb, z out of the back of the hand
W = fr(42); o = P[42]; at = lambda j: (W.T @ (P[j] - o)) / 100
J = [42, 61, 62, 63, 56, 57, 58, 52, 53, 54, 48, 49, 50, 44, 45, 46]; PA = [-1, 0, 1, 2, 0, 4, 5, 0, 7, 8, 0, 10, 11, 0, 13, 14]; TIP = [64, 59, 55, 51, 47]
G = [W.T @ fr(j) for j in J]; p = [at(j) for j in J]
off = [(G[a].T @ (p[i] - p[a]) if a >= 0 else p[i]) for i, a in enumerate(PA)]; rot = [(G[a].T @ G[i] if a >= 0 else np.eye(3)) for i, a in enumerate(PA)]; tips = [G[k].T @ (at(t) - p[k]) for k, t in zip((3, 6, 9, 12, 15), TIP)]
X = ((V - o) @ W) / 100; m = {j: i for i, j in enumerate(J)}; m.update({60: 0, 43: 0, 64: 3, 59: 6, 55: 9, 51: 12, 47: 15}); m.update({40: 16, 65: 17, 66: 18, 67: 19, 68: 20, 41: 21}); m.update({j: 22 for j in (39, 69, 70, 71, 72, 73)})
elbow, shoulder = at(40), at(39); up = (shoulder - elbow) / np.linalg.norm(shoulder - elbow); own = np.where(np.isin(SI, list(m)), SW, 0).sum(1); keep = (own > .6) & ((X - elbow) @ up < .235)      # the upper arm nearly to the shoulder
f = F[keep[F].all(1)]; used = np.unique(f); new = -np.ones(len(V), int); new[used] = np.arange(len(used)); f = new[f]; x = X[used]; w = np.zeros((len(used), 23))
for k in range(SI.shape[1]):
    for v, (s, q) in enumerate(zip(SI[used, k], SW[used, k])):
        if int(s) in m: w[v, m[int(s)]] += q
w /= w.sum(1, keepdims=True); top = np.argsort(-w, 1)[:, :4]; tw = np.take_along_axis(w, top, 1); print('corners', len(x), 'triangles', len(f), 'most weight lost', round(float((1 - tw.sum(1)).max()), 3)); tw /= tw.sum(1, keepdims=True)
# packed as in the game: corners in the order in which the triangles use them, every coordinate as steps
_, first = np.unique(f.reshape(-1), return_index=True); order = f.reshape(-1)[np.sort(first)]; new = np.empty(len(x), int); new[order] = np.arange(len(order)); x, top, tw = x[order], top[order], tw[order]; f = new[f]
U = 5e4; q = np.round(x * U).astype(int); b = np.round(tw * 255).astype(int); b[:, 0] += 255 - b.sum(1); steps = np.diff(q, axis=0, prepend=0); assert abs(steps).max() < 32767 and b.min() >= 0
head = json.dumps(dict(n=len(x), tri=len(f), unit=1 / U, parent=PA, off=np.round(off, 5).tolist(), rot=np.round(rot, 4).tolist(), tips=np.round(tips, 5).tolist(), elbow=np.round(elbow, 5).tolist(), shoulder=np.round(shoulder, 5).tolist()), separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4)
raw = np.uint32(len(head)).tobytes() + head + steps.astype('<i2').T.tobytes() + np.diff(f.reshape(-1).astype(int), prepend=0).astype('<i2').tobytes() + top.astype('u1').T.tobytes() + b.astype('u1').T.tobytes()
to = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kar.bin.gz'); open(to, 'wb').write(gzip.compress(raw, 9, mtime=0)); print(os.path.getsize(to) // 1024, 'kB', 'elbow', elbow.round(3), 'shoulder', shoulder.round(3))
