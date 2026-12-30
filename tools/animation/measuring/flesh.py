"""Flesh: how the skin of the hand swells and folds when fingers bend, from the pose correctives of Meta's Momentum Human Rig (Apache 2.0), packed small for the films.
python3 flesh.py <mhr_rest.npz> <rig.npz> <lod1.npz> <folder of movements> <flesh.bin.gz>
offsets = relu(A f) P C;  f: 6 numbers for each of the 15 finger joints (first two columns of its turn, minus the identity), C: the K most important shapes"""
import numpy as np, json, gzip, sys, os, glob
rest, rig, lod, moves, to = sys.argv[1:6]; d = np.load(rest); P, R, V, F, SI, SW = [d[k] for k in ('P', 'R', 'V', 'F', 'SI', 'SW')]
fr = lambda j: np.stack([-R[j][:, 0], R[j][:, 2], R[j][:, 1]], 1); W = fr(42); o = P[42]; at = lambda j: (W.T @ (P[j] - o)) / 100
J = [42, 61, 62, 63, 56, 57, 58, 52, 53, 54, 48, 49, 50, 44, 45, 46]; X = ((V - o) @ W) / 100
m = {j: i for i, j in enumerate(J)}; m.update({60: 0, 43: 0, 64: 3, 59: 6, 55: 9, 51: 12, 47: 15}); m.update({40: 16, 65: 17, 66: 18, 67: 19, 68: 20, 41: 21}); m.update({j: 22 for j in (39, 69, 70, 71, 72, 73)})
elbow, shoulder = at(40), at(39); up = (shoulder - elbow) / np.linalg.norm(shoulder - elbow); own = np.where(np.isin(SI, list(m)), SW, 0).sum(1); keep = (own > .6) & ((X - elbow) @ up < .235)
f = F[keep[F].all(1)]; used = np.unique(f); new = -np.ones(len(V), int); new[used] = np.arange(len(used)); f = new[f]; _, first = np.unique(f.reshape(-1), return_index=True); order = f.reshape(-1)[np.sort(first)]; idx = used[order]      # the corners in the order of arm.bin.gz
G = np.load(rig); q = G['joint_prerotations']; C = np.array([[-1., 0, 0], [0, 0, 1], [0, 1, 0]])
rm = lambda q: (lambda x, y, z, w: np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]))(*q)
for a, b in ((62, 61), (63, 62), (57, 56), (54, 53)): e = np.abs(fr(b).T @ fr(a) - C.T @ rm(q[a]) @ C).max(); assert e < 2e-3, (a, b, e)      # the turns are counted from the same rest position
si, sw = G['0.sparse_indices'], G['0.sparse_weight']; cols = np.concatenate([np.arange((j - 2) * 6, (j - 2) * 6 + 6) for j in J[1:]]); col = {c: i for i, c in enumerate(cols)}; out, inn = (si[0], si[1]) if si[0].max() > 750 else (si[1], si[0]); hit = np.isin(inn, cols); acts = np.unique(out[hit]); row = {r: i for i, r in enumerate(acts)}
A = np.zeros((len(acts), 90), np.float32); [A.__setitem__((row[r], col[c]), v) for r, c, v in zip(out[hit], inn[hit], sw[hit])]
B = np.load(lod)['corrective_blendshapes'][acts][:, idx].astype(np.float32); B = np.einsum('avk,kl->avl', B, W.astype(np.float32)) / 100; big = np.abs(B).max((1, 2)); print('shapes of the fingers', len(acts), 'corners', len(idx))
def Rx(a): c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a); return np.stack([o, z, z, z, c, -s, z, s, c], -1).reshape(-1, 3, 3)
def Ry(a): c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a); return np.stack([c, z, s, z, o, z, -s, z, c], -1).reshape(-1, 3, 3)
def Rz(a): c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a); return np.stack([c, -s, z, s, c, z, z, z, o], -1).reshape(-1, 3, 3)
def feats(a):
    U = []
    for g in range(5):
        k = 0 if g == 0 else 5 + 4 * (g - 1); U += [Rz(a[:, k + 1]) @ Ry(a[:, k]) @ Rx(a[:, 2]), Ry(a[:, 3]), Ry(a[:, 4])] if g == 0 else [Rz(a[:, k + 1]) @ Ry(a[:, k]), Ry(a[:, k + 2]), Ry(a[:, k + 3])]
    E = np.einsum('ij,tnjk,lk->tnil', C, np.stack(U, 1), C) - np.eye(3); return np.concatenate([E[..., 0], E[..., 1]], -1).reshape(len(a), -1).astype(np.float32)
a = np.concatenate([np.array(z[s]['ang'])[::9] for g in sorted(glob.glob(moves + '/*.json')) for z in [json.load(open(g))] for s in ('right', 'left') if s in z and len(z[s]['ang']) > 2]); rng = np.random.default_rng(1); a = np.concatenate([a, a[rng.permutation(len(a))[:600]] + rng.normal(0, .12, (min(600, len(a)), 21))])
h = np.maximum(feats(a) @ A.T, 0); O = h @ B.reshape(len(acts), -1); print('poses', len(a), 'biggest swelling mm', round(1000 * float(np.linalg.norm(O.reshape(len(a), -1, 3), axis=2).max()), 1), 'typical', round(1000 * float(np.linalg.norm(O.reshape(len(a), -1, 3), axis=2).max(1).mean()), 1))
S = O.T @ O if O.shape[1] < 4000 else None; w, v = np.linalg.eigh(O @ O.T); k = 56; VT = (v[:, ::-1][:, :k] / np.sqrt(w[::-1][:k])).T @ O; PK = B.reshape(len(acts), -1) @ VT.T; e = np.linalg.norm((h @ PK @ VT - O).reshape(len(a), -1, 3), axis=2); print('kept', k, 'shapes; left out mm: most', round(1000 * float(e.max()), 2), '99%', round(1000 * float(np.quantile(e, .99)), 3))
u = np.abs(VT).max() / 32000; head = json.dumps(dict(n=len(idx), acts=len(acts), k=k, unit=float(u)), separators=(',', ':')).encode(); head += b' ' * (-(4 + len(head)) % 4); raw = np.uint32(len(head)).tobytes() + head + A.astype('<f4').tobytes() + PK.astype('<f4').tobytes() + np.round(VT / u).astype('<i2').tobytes(); open(to, 'wb').write(gzip.compress(raw, 9, mtime=0)); print(os.path.getsize(to) // 1024, 'kB')
np.savez('husom_proba.npz', a=a[:3], O=O[:3])
