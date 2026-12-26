# how far the sound lies behind the picture in a lesson: the picture in which the plucked string first swings (its sharp line blurs) against the moment of its sound
import json,sys,numpy as np,cv2,os
from concurrent.futures import ProcessPoolExecutor as X
from koto_ba import pt,pro,HX
from kalib import L0
from zar import grab
D=json.load(open('koto_h3.json')); K=np.array(D['K']); E=json.load(open('esemenyek.json')); TT={l.split(':')[0]:l.strip().split(':') for l in open('sor4.txt')}
def sharp(g,c,s):
    x=np.linspace(HX+.05,HX+L0[s]*.72,150); P=pro(c[:6],c[6],0.,pt(K,s,x)); d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; n=np.stack([-d[:,1],d[:,0]],1); ok=(P[:,0]>12)&(P[:,0]<1908)&(P[:,1]>12)&(P[:,1]<1068); o=np.arange(-9,9.1,.5); X_=P[:,None]+o[None,:,None]*n[:,None]; v=cv2.remap(g,X_[...,0].astype(np.float32),X_[...,1].astype(np.float32),cv2.INTER_LINEAR).astype(float); r=v[:,14:23].max(1)-np.maximum(v[:,4:9].mean(1),v[:,28:33].mean(1)); r[~ok]=np.nan; return r
def one(n):
    from attekint import path; import subprocess
    if n not in TT or not os.path.exists(f'kam3/{n}.json') or not E.get(n): return n,[]
    _,v,a,b=TT[n]; a,b=float(a),float(b); C=json.load(open(f'kam3/{n}.json'))['cams']; ts=np.array([c[0] for c in C]); r=subprocess.run(['ffmpeg','-v','error','-ss',f'{ts[0]-.004:.3f}','-i',path(v)[0],'-t',f'{ts[-1]-ts[0]+.03:.3f}','-vf','scale=1920:-2,format=gray','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout; IM=np.frombuffer(r,np.uint8).reshape(-1,1080,1920); fps=1/np.median(np.diff(ts)); out=[]
    idx=np.round((ts-ts[0])*fps).astype(int)
    for q in E[n]:
        f,s,on=q[:3]; w=[i for i in range(len(ts)) if on-.32<ts[i]<on+.26 and idx[i]<len(IM)]
        if len(w)<12: continue
        Z=np.stack([sharp(cv2.GaussianBlur(IM[idx[i]],(3,3),0),C[i][1],s-1) for i in w]); T=ts[w]-on; early=T<-.13; ref=np.nanmedian(Z[early],0) if early.sum()>=3 else np.nanmedian(Z,0); good=np.isfinite(ref)&(ref>14)
        if good.sum()<25: continue
        lev=np.nanmedian(Z[:,good]/ref[good],1); 
        if early.sum()<3 or lev[early].min()<.72: continue      # it was swinging before
        k=np.where((lev[:-1]<.68)&(lev[1:]<.85))[0]; k=k[T[k]>-.14]
        if not len(k): continue
        k=k[0]; hi,lo=lev[k-1],lev[k]; out.append((round(float(T[k]),3),'TIM'[f]+str(s),np.round(lev,2).tolist() if '-v' in sys.argv else None))
    return n,out
if __name__=='__main__':
    N=[n for n in TT if n in E]; R={}
    with X(6) as x:
        for n,o in x.map(one,N): R.setdefault(TT[n][1],[]).extend([(t,n,z) for t,z,_ in o]); print(n,[(t,z) for t,z,_ in o],flush=True)
    print(); LAGS={}
    for v,o in R.items():
        if o: t=np.array([q[0] for q in o]); m=float(np.median(t)); LAGS[v]=round(-(m-.017),3); print(v,'first swinging picture, ms after the sound: median',round(m*1000),'spread',round(1000*float(np.median(np.abs(t-m)))),'from',len(t),'plucks -> the picture is ahead by ms',round(1000*LAGS[v]))
    json.dump(LAGS,open('keses.json','w'))
