# every finished film beside its lesson: the same moment, seen by the lesson's camera.  side_by_side.py write | side_by_side.py sheet out.jpg film ...
import sys,json,cv2,os,numpy as np
from scipy.spatial.transform import Rotation as Q
import film
from film import *
from films import F
D='WIKI/tools/animation/proba/'
def cam_at(n,u):
    m=film.take(n)['m']; C=json.load(open(f'kam3/{n}.json'))['cams'] if os.path.exists(f'kam3/{n}.json') else m['cams']; t=[c[0] for c in C]; return np.array([np.interp(u,t,[c[1][k] for c in C]) for k in range(7)])
def pairs(name):
    f=F[name]; Z=json.load(open(OUT+name+'.json')); P=[]
    for side in ('right','left'):
        if side not in Z or not f['R' if side=='right' else 'L'] or side=='right' and f.get('hidden'): continue
        seen={}
        for g in f['R' if side=='right' else 'L']:
            if seen.get(g['n'],0)>=2: continue
            seen[g['n']]=seen.get(g['n'],0)+1; W=np.array(g['w'],float); T_=[]
            ev=[e[2] for e in f['ev'] if W[0,0]<=e[2]<=W[-1,0]] if side=='right' else []
            T_=[ev[0],min(ev[0]+.14,W[-1,0]),ev[len(ev)//2] if len(ev)>2 else W[0,0]+.05] if ev else [W[0,0]+.35*(W[-1,0]-W[0,0]),W[0,0]+.8*(W[-1,0]-W[0,0])]
            if g.get('szabad') and side=='right': T_=T_[:1]
            for t in T_:
                if t<0: continue
                u=float(np.clip(np.interp(t,W[:,0],W[:,1]) if len(W)<3 else Pch(W[:,0],W[:,1])(t),film.take(g['n'])['t'][0],film.take(g['n'])['t'][-1])); s2=float(Pch(*np.array(g['path'],float).T)(np.clip(t,g['path'][0][0],g['path'][-1][0])))-1 if g.get('path') else g['s2']-1; kind=g.get('koto') or ('beside' if side=='left' else 'real'); s=g['s']-1
                M,v=dict(beside=beside,real=arch,her=herright)[kind](s,int(round(s2)) if kind=='beside' else s2); q=film.take(g['n']); i=int(np.argmin(abs(q['t']-u))); k=min(len(Z[side]['T'])-1,round(t*HZ)); v=np.array(Z[side]['T'][k])-M@q['T'][i]
                c=cam_at(g['n'],u); R=Q.from_rotvec(c[:3]).as_matrix(); c2=np.r_[Q.from_matrix(R@M.T).as_rotvec(),c[3:6]-R@M.T@v,c[6]]; w=np.array(q['T'][i]); p=R@w+c[3:6]; P.append(dict(film=name,t=round(t,3),n=g['n'],id=q['m']['id'],u=round(u,3),cam=c2.tolist(),at=(p[:2]/p[2]*c[6]*1920+[960,540]).tolist(),side=side))
    return P
if sys.argv[1]=='write': A=[p for n in F for p in pairs(n)]; json.dump(A,open(D+'parok.json','w')); print(len(A),'pairs')
else:
    from zar import grab
    from concurrent.futures import ThreadPoolExecutor as X
    A=[p for p in json.load(open(D+'parok.json')) if p['film'] in sys.argv[3:]]
    def one(p):
        f=f"ki/par_{p['film']}@{p['t']:.2f}_{p['side'][0]}.png"; im=grab(p['id'],p['u']+.004)
        o=cv2.imread(f,-1)
        if o is None: return None
        o=o.astype(float); al=o[...,3:]/255; g=(245*(1-al)+o[...,:3]*al).astype(np.uint8); w=1000 if p['side']=='right' else 900; h=round(w*.62); d=[-400,190] if p['side']=='right' else [150,170]; x=int(np.clip(p['at'][0]+d[0]-w/2+0,0,1920-w)); y=int(np.clip(p['at'][1]+d[1]-h/2,0,1080-h)); a=np.hstack([cv2.resize(z[y:y+h,x:x+w],(330,round(330*h/w)),interpolation=cv2.INTER_AREA) for z in (im,g)]); cv2.putText(a,f"{p['film']} {p['t']:.2f} | {p['n']} {p['u']:.2f}",(5,14),0,.42,(0,0,255),1,cv2.LINE_AA); cv2.rectangle(a,(0,0),(a.shape[1]-1,a.shape[0]-1),(0,0,0),1); return a
    with X(6) as x: R=[r for r in x.map(one,A) if r is not None]
    R+=[np.full_like(R[0],255)]*(-len(R)%3); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[k:k+3]) for k in range(0,len(R),3)]),[1,86]); print(len(R))
