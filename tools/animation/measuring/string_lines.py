# every string of a picture as a line, to a fraction of a pixel.  lines(gray, cam, koto) -> {s: (point, direction, spread px, share seen)}
import cv2,numpy as np
from kalib import proj,A,tip,L0
def ridge(g,P,n,half):      # brightest thin ridge beside each place P along the normal n: offset in pixels, strength
    o=np.arange(-half,half+.01,.5); X=P[:,None]+o[None,:,None]*n[:,None]; v=cv2.remap(g,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(float)
    return o,v
def lines(gray,ends,half=None,N=90,width=None):      # ends: 13 x 2 x 2, both ends of the visible part of each string as expected
    g=cv2.GaussianBlur(gray,(0,0),.8).astype(np.float32); H,W=g.shape; out={}; mids=ends.mean(1)
    for s in range(len(ends)):
        a,b=ends[s]; u=b-a; l=np.linalg.norm(u)
        if l<40: continue
        d=u/l; n=np.array([-d[1],d[0]]); gap=min([abs((ends[q][k]-ends[s][k])@n) for q in (s-1,s+1) if 0<=q<len(ends) for k in (0,1)]); h=min(16.,.42*gap)
        if h<2.5: continue
        t=np.linspace(0,1,N); P=a+t[:,None]*u; ok=(P[:,0]>12)&(P[:,0]<W-13)&(P[:,1]>12)&(P[:,1]<H-13)
        if ok.sum()<12: continue
        P,t=P[ok],t[ok]; o,v=ridge(g,P,np.repeat(n[None],len(P),0),h+4)
        w=width or max(1.6,min(5.,gap*.05)); k=int(round(w/.5)); c=v[:,2*k:-2*k]; r=c-np.maximum(v[:,:-4*k],v[:,4*k:]); oo=o[2*k:-2*k]      # a ridge: brighter than both sides
        j=r.argmax(1); q=r[np.arange(len(r)),j]; good=(q>9)&(j>0)&(j<r.shape[1]-1); jj=np.clip(j,1,r.shape[1]-2); R=np.arange(len(r)); y0,y1,y2=r[R,jj-1],r[R,jj],r[R,jj+1]; sub=(y0-y2)/(2*(y0-2*y1+y2)-1e-9); off=oo[jj]+.5*np.clip(sub,-1,1)
        # the middle of the bright band, finer than its brightest place
        T,O,Qq=t[good],off[good],q[good]
        if len(T)<12: continue
        best=None; rng=np.random.default_rng(s)
        for _ in range(160):
            i1,i2=rng.choice(len(T),2,replace=False)
            if abs(T[i1]-T[i2])<.12: continue
            m=(O[i2]-O[i1])/(T[i2]-T[i1]); e=np.abs(O-(O[i1]+m*(T-T[i1]))); c_=(e<.8).sum()-.02*np.minimum(e,3).sum()
            if best is None or c_>best[0]: best=(c_,e<.9)
        if best is None: continue
        I=best[1]
        if I.sum()<12 or np.ptp(T[I])<.3: continue
        for _ in range(3): m,c0=np.polyfit(T[I],O[I],1,w=np.sqrt(np.minimum(Qq[I],60))); e=np.abs(O-(m*T+c0)); I=e<.8
        if I.sum()<12: continue
        p=a+n*c0; e2=b+n*(c0+m); out[s]=dict(a=p.tolist(),b=e2.tolist(),rms=float(np.sqrt((e[I]**2).mean())),seen=float(I.sum()/N),moved=float(np.abs([c0,c0+m]).max()),t0=float(T[I].min()),t1=float(T[I].max()))
    return out
if __name__=='__main__':
    import sys,json; from zar import grab; from fit_hand import cams_at
    n,t=sys.argv[2].split('@'); t=float(t); m=json.load(open(f'nyom/{n}.json')); im=grab(m['id'],t+.004); c=cams_at(m['cams'],[t])[0]; from kalib import on; E=np.stack([proj(c,np.array([on(s,L0[s],.102),on(s,L0[s],.30)]),1920,1080) for s in range(13)]); r=lines(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),E); o=im.copy()
    for s,q in r.items(): cv2.line(o,tuple(np.array(q['a']).astype(int)),tuple(np.array(q['b']).astype(int)),(0,0,255),1,cv2.LINE_AA); print(s+1,'rms px',round(q['rms'],2),'seen',round(q['seen'],2),'from the expected place px',round(q['moved'],1))
    cv2.imwrite(sys.argv[1],o)
