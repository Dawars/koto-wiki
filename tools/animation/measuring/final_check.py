# the finished movements, on the skin that is drawn: fingers in each other, skin or picks in the wood or the end bridge, fastest wrist, biggest jump of a joint.  final_check.py [k/n]
import sys,os
import film
from film import *
from self_intersection import *
from fit_hand import solid
import befog; befog.KOTO=None
k,n=map(int,(sys.argv[1] if len(sys.argv)>1 else '0/1').split('/')); A_=sys.argv[2:] or sorted(f[:-5] for f in os.listdir(OUT) if f.endswith('.json'))[k::n]
for a in A_:
    D=json.load(open(OUT+a+'.json'))
    for side in ('right','left'):
        if side not in D: continue
        q=D[side]; ang=S(q['ang']); T=S(q['T']); R=S(q['R']).view(-1,3,3)
        if len(ang)<3: continue
        i=np.arange(0,len(ang),2); r=check(ang[i]); d=np.array([z[0] for z in r]); m=int(d.argmax())
        v=torch.einsum('tij,tkj->tki',R[i],skin(ang[i]))+T[i][:,None]; w=solid(v,0.); wm=w.max(1).values; mw=int(wm.argmax()); vv=v[mw,int(w[mw].argmax())]
        J,Y,PD,G,X=hand(R,T,ang); g=solid(G,0.).flatten(1).max(1).values
        sp=(T[1:]-T[:-1]).norm(dim=1)*HZ; ja=(ang[1:]-ang[:-1]).abs().max()*57.3; tr=(ang[2:]-2*ang[1:-1]+ang[:-2]).abs().max()*57.3
        print(f"{a:22s} {side:5s} in each other {d[m]:.1f} mm @{i[m]/60:.2f} {r[m][1]:9s} | skin in wood {1000*float(wm.max()):.1f} mm @{i[mw]/60:.2f} at x={float(vv[0]):.2f} y={float(vv[1]):.2f}| pick in wood {1000*float(g.max()):.2f} | wrist {float(sp.max()):.2f} m/s | joint {float(ja):.0f}° a picture, jerk {float(tr):.0f}",flush=True)
