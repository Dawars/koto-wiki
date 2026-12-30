import json,glob,numpy as np,os
from self_intersection import *
import film
from films import F
U=sorted({(g['n']) for f in F.values() for k in 'RL' for g in (f[k] or [])})
U=[u for k,u in enumerate(U) if k%2==int(os.environ.get("RESZ","0"))] if "RESZ" in os.environ else U
for n in U:
    q=film.take(n); ang=S(q['ang']); t=q['t']; i=np.arange(0,len(t),max(1,len(t)//70)); r=check(ang[i]); d=np.array([z[0] for z in r]); b=np.where(d>1.5)[0]
    print(f"{n:14s} deepest {d.max():4.1f} mm; pictures over 1.5 mm {len(b)}/{len(d)}:",' '.join(f"{t[i[k]]:.2f}:{d[k]}({r[k][1]})" for k in b[:9]),flush=True)
