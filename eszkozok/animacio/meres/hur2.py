# all 13 strings over their whole visible length, and the place where each leaves the bone of the end bridge, once the camera is nearly known
import cv2,numpy as np
from koto_ba import pt,pro,HX
from kalib import L0
def follow(im,K,c,f,half=4.,N=150):
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB); g=cv2.GaussianBlur(lab[...,0],(0,0),.7).astype(np.float32); H,W=g.shape; xs=np.array([np.linspace(HX+.012,HX+L0[s]-.018,N) for s in range(13)]); P=np.stack([pro(c,f,0.,pt(K,s,xs[s])) for s in range(13)]); out={}
    for s in range(13):
        p=P[s]; d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; n=np.stack([-d[:,1],d[:,0]],1); gap=np.full(N,99.)
        for q in range(13):      # how far the other strings are, across this one
            if q==s: continue
            a,b=pro(c,f,0.,pt(K,q,np.array([HX+.002,HX+L0[q]]))); u=b-a; den=n[:,0]*u[1]-n[:,1]*u[0]; w=a-p; r=(w[:,0]*u[1]-w[:,1]*u[0])/np.where(np.abs(den)<1e-6,1e-6,den); tt=(p+r[:,None]*n-a)@u/(u@u); gap=np.minimum(gap,np.where((tt>-.02)&(tt<1.02),np.abs(r),99.))
        hw=np.minimum(half,.46*gap); ok=(p[:,0]>10)&(p[:,0]<W-11)&(p[:,1]>10)&(p[:,1]<H-11)&(gap>4.6)
        if ok.sum()<14: continue
        o=np.arange(-half-5,half+5.01,.25); X=p[ok][:,None]+o[None,:,None]*n[ok][:,None]; v=cv2.remap(g,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(float); per=np.linalg.norm(np.gradient(pro(c,f,0.,pt(K,s,xs[s])+np.array([0,0,0])),axis=0),axis=1)[ok]; x=xs[s][ok]; T=[]; O=[]; Q=[]
        zz=(np.stack([x*0+1,x],1)); w=1.6; k=int(w/.25)
        for i in range(len(x)):
            r=np.full(len(o),-1.); r[k:-k]=v[i,k:-k]-np.maximum(v[i,:-2*k],v[i,2*k:]); m=np.abs(o)<=hw[ok][i]
            if m.sum()<5: continue
            rr=np.where(m,r,-1); j=int(rr.argmax())
            if rr[j]<4 or j<2 or j>len(o)-3 or not m[j-1] or not m[j+1]: continue
            z=slice(max(0,j-5),j+6); base=max(v[i,max(0,j-k-2)],v[i,min(len(o)-1,j+k+2)]); ww=np.clip(v[i,z]-base,0,None); T.append(x[i]); O.append(float((ww*o[z]).sum()/max(ww.sum(),1e-6))); Q.append(rr[j])      # the middle of the bright band
        T,O,Q=np.array(T),np.array(O),np.array(Q)
        if len(T)<12: continue
        best=None; rng=np.random.default_rng(s)
        for _ in range(120):
            a,b=rng.choice(len(T),2,replace=False)
            if abs(T[a]-T[b])<.1*np.ptp(T): continue
            mm=(O[b]-O[a])/(T[b]-T[a]); e=np.abs(O-(O[a]+mm*(T-T[a]))); sc=(e<.6).sum()
            if best is None or sc>best[0]: best=(sc,e<.7)
        if best is None: continue
        I=best[1]
        for _ in range(3):
            if I.sum()<10: break
            cf=np.polyfit(T[I],O[I],1); e=np.abs(O-np.polyval(cf,T)); I=e<.7
        if I.sum()<10 or I.mean()<.35 or np.ptp(T[I])<.045: continue
        ends=np.array([T[I].min(),T[I].max()]); px=[]
        for xx in ends: i=int(np.argmin(np.abs(xs[s]-xx))); px.append((P[s,i]+n[i]*np.polyval(cf,xs[s,i])).tolist())
        out[s]=dict(P=px,x=ends.tolist(),rms=float(np.sqrt((e[I]**2).mean())),n=int(I.sum()),se=float(np.sqrt((e[I]**2).mean()/max(1,I.sum()/3))))
    return out,lab
def crown(lab,line,K,c,f,s,reach=(.012,-.045)):      # where the string bends over the bone and is seen no more: along its own line, from the playing side outwards, the end of the bright thread. A point of the picture, and metres from HX
    a,b=pro(c,f,0.,pt(K,s,HX+np.array(reach))); p0,p1=np.array(line['P']); u=(p0-p1)/np.linalg.norm(p0-p1); a=p0+u*((a-p0)@u); b=p0+u*((b-p0)@u); L=np.linalg.norm(b-a); n=np.array([-u[1],u[0]]); o=np.arange(0,L,.25); G=lab.astype(np.float32); V=[]
    if L<12: return None
    for w in (-1.,-.5,0,.5,1.): p=a+o[:,None]*u+w*n; V.append(cv2.remap(G[...,0],p[:,0].astype(np.float32)[None],p[:,1].astype(np.float32)[None],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0])
    l=cv2.GaussianBlur(np.mean(V,0)[None],(0,0),2.2)[0]; e=np.gradient(l,.25); H,W=lab.shape[:2]; k=14
    for i in range(k,len(o)-k):
        if e[i]>-4 or e[i]>e[max(0,i-5):i+6].min(): continue
        if l[max(0,i-9)]>140 and l[max(0,i-9)]-l[i+k-4]>34 and l[i+8:i+k].max()<l[i-9]-28 and l[:i-8].min()>118:
            q=(e[i-1]-e[i+1])/(2*(e[i-1]-2*e[i]+e[i+1])-1e-9); p=a+u*(o[i]+.25*float(np.clip(q,-1,1)))
            if not (8<p[0]<W-8 and 8<p[1]<H-8): return None
            # back to metres: along the projected string
            x=HX+np.linspace(reach[0],reach[1],400); P=pro(c,f,0.,pt(K,s,x)); return dict(p=p.tolist(),x=float(x[int(((P-p)@u*np.sign((P[-1]-P[0])@u)).__abs__().argmin())]-HX))
    return None
if __name__=='__main__':
    import sys,json; from zar import grab; D=json.load(open(sys.argv[1])); K=np.array(D['K']); T=[]
    for a in sys.argv[3:]:
        n,v,t=a.split(':'); C=json.load(open(f'kam/{n}.json'))['cams']; i=int(np.argmin([abs(q[0]-float(t)) for q in C])); t,c=C[i]; c=np.array(c); im=grab(v,t+.002); r,lab=follow(im,K,c[:6],c[6]); B={s:crown(lab,l,K,c[:6],c[6],s) for s,l in r.items()}; o=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); q=lambda P:tuple((np.asarray(P)*2+.5).round().astype(int))
        for s,l in r.items(): cv2.line(o,q(l['P'][0]),q(l['P'][1]),(0,0,255),2,cv2.LINE_AA)
        for s,b in B.items():
            if b: p=np.array(b['p']); cv2.circle(o,q(p),7,(255,255,0),2,cv2.LINE_AA); cv2.putText(o,str(s+1),q(p+np.array([-12,-9])),0,.9,(0,255,255),2)
        print(a,'strings',sorted(k+1 for k in r),'| rms px',np.round([l['rms'] for l in r.values()],2).tolist(),'| starts at mm',{s+1:round(1000*b['x'],1) for s,b in B.items() if b}); x0,y0=q(pro(c[:6],c[6],0.,pt(K,0,HX)))[0]-160,q(pro(c[:6],c[6],0.,pt(K,6,HX)))[1]-260; x0,y0=max(0,x0),max(0,y0); T.append(o[y0:y0+1100,x0:x0+1900])
    cv2.imwrite(sys.argv[2],np.vstack(T),[1,88])
