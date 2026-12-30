# the camera of every picture of a demonstration from all its strings and their starts (koto_h3.json) -> kam3/<name>.json.  camera3.py name:id:t0:t1 ...
import json,sys,numpy as np,cv2,time,os
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Q
from concurrent.futures import ProcessPoolExecutor as X
from koto_ba import pt,pro,HX
from strings_full import follow,crown
D=json.load(open('koto_h3.json')); K=np.array(D['K']); EE=np.array(D['e'])
def measure(im,c,f,half,reach): r,lab=follow(im,K,c,f,half=half,N=110); return r,{s:q for s,q in ((s,crown(lab,l,K,c,f,s,reach=reach)) for s,l in r.items()) if q}
def pose(c0,f,r,h,near=None):
    s=np.array(list(r)); P=np.array([l['P'] for l in r.values()]); hs=np.array(list(h),int); H=np.array([q['p'] for q in h.values()]).reshape(-1,2)
    def e(c):
        a,b=pro(c,f,0.,pt(K,s,np.full(len(s),HX+.01))),pro(c,f,0.,pt(K,s,np.full(len(s),HX+.30))); d=b-a; d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; n=np.stack([-d[:,1],d[:,0]],1); return np.r_[((P[:,0]-a)*n).sum(1),((P[:,1]-a)*n).sum(1)],((H-pro(c,f,0.,pt(K,hs,HX+EE[hs]))) if len(hs) else np.zeros((0,2)))
    def res(c): l,g=e(c); return np.r_[l/.2,(g/.7).ravel()]+0. if near is None else np.r_[l/.2,(g/.7).ravel(),(c-near)/.004]
    q=least_squares(res,np.array(c0),loss='soft_l1',f_scale=2.,x_scale=np.full(6,.03),max_nfev=60); l,g=e(q.x); return q.x,np.abs(l),np.linalg.norm(g,axis=1)
def take(a):
    cv2.setNumThreads(1); from attekint import path; import subprocess
    n,v,x,y=a.split(':'); x,y=float(x),float(y); t0=time.time(); g=next(p for p in (f'nyom/{v}_{x:g}_{y:g}.jsonl',) if os.path.exists(p)); ts=[json.loads(l)['t'] for l in open(g)]; r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,ts[0]-.004):.3f}','-i',path(v)[0],'-frames:v',str(len(ts)),'-vf','scale=1920:-2','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; hh=len(r)//len(ts)//1920//3; IM=np.frombuffer(r[:len(ts)*hh*1920*3],np.uint8).reshape(-1,hh,1920,3); f=D['VF'][v][0]; S=sorted([(q['t'],np.array(q['c'])) for q in D['F'] if q['v']==v and (q['n']==n or not any(z['n']==n for z in D['F']))],key=lambda q:q[0])
    if not S: S=sorted([(q['t'],np.array(q['c'])) for q in D['F'] if q['v']==v],key=lambda q:q[0])
    far=not S
    if far: S=[(q[0],np.array(q[1][:6])) for q in json.load(open(f'kam/{n}.json'))['cams']]; f=json.load(open(f'kam/{n}.json'))['cams'][0][1][6]
    out=[None]*len(IM); i0=int(np.argmin([min(abs(t-q[0]) for q in S) for t in ts[:len(IM)]]))
    def go(rng):
        prev=None; miss=0
        for i in rng:
            t=ts[i]; c=prev if prev is not None else np.array(min(S,key=lambda q:abs(q[0]-t))[1])
            for half,reach in ((5.,(.012,-.045)),(5.,(.012,-.02)),(4.,(.012,-.012)),(2.5,(.012,-.008)))[0 if far and prev is None else 2:]:
                rr,h=measure(IM[i],c,f,half,reach)
                if len(rr)<5: break
                c,l,g_=pose(c,f,rr,h)
            if len(rr)<5 or np.median(l)>1.: miss+=1; prev=None if miss>3 else prev; continue
            miss=0; prev=c; out[i]=(t,c,float(np.median(l)),float(np.median(g_)) if len(g_) else None,len(rr),len(h))
    go(range(i0,len(IM))); go(range(i0-1,-1,-1)); G=[q for q in out if q]
    if len(G)<4: return n,'too few pictures',len(G)
    T=np.array([q[0] for q in G]); C=np.array([q[1] for q in G]); W=np.array([1/(.05+q[2]) for q in G]); S_=C.copy()
    for k in range(6):      # the hand that turns the camera is calm
        for i in range(len(T)): w=np.abs(T-T[i])<.085; S_[i,k]=np.polyfit(T[w]-T[i],C[w,k],2 if w.sum()>4 else 1 if w.sum()>2 else 0,w=W[w])[-1]
    mm=np.linalg.norm(-Q.from_rotvec(C[len(C)//2][:3]).as_matrix().T@C[len(C)//2][3:6]-[.12,0,.1])/(f*1920)*1000; e=np.array([q[2] for q in G]); cr=np.array([q[3] for q in G if q[3] is not None]); mv=np.array([np.abs(pro(C[i],f,0.,pt(K,np.arange(1,12),.13))-pro(S_[i],f,0.,pt(K,np.arange(1,12),.13))).mean() for i in range(len(T))])
    json.dump(dict(cams=[[float(t),np.r_[c,f].tolist()] for t,c in zip(T,S_)]),open(f'kam3/{n}.json','w')); return n,f"{len(G)}/{len(IM)} pictures, strings {np.mean([q[4] for q in G]):.1f}, starts {np.mean([q[5] for q in G]):.1f} | lines mm {np.median(e)*mm:.3f} (90% {np.percentile(e,90)*mm:.3f}) | starts mm {np.median(cr)*mm if len(cr) else -1:.3f} (90% {np.percentile(cr,90)*mm if len(cr) else -1:.3f}) | smoothing mm {np.median(mv)*mm:.3f}",round(time.time()-t0)
if __name__=='__main__':
    os.makedirs('kam3',exist_ok=True)
    with X(6) as x:
        for q in [x.submit(take,a) for a in sys.argv[1:]]:
            try: print(*q.result(),flush=True)
            except Exception as e: print('FAILED',repr(e)[:200],flush=True)
