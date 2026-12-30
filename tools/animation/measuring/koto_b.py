# the koto of the left-hand lesson: starts, bridges and left ends of all strings, and the camera of every chapter, from pictures without hands -> koto_b.json
import json,sys,numpy as np,cv2,time
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Q
from concurrent.futures import ThreadPoolExecutor as X
from kalib import A,Bb,tip,L0
from koto_ba import pro,HX
def track(g,P,segs,own,half,thr=5.):      # one string along the places P (N x 2), as one unbroken path over its whole visible length; segs: all pieces of strings in the picture, own: the numbers of this string's pieces
    H,W=g.shape; N=len(P); d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; n=np.stack([-d[:,1],d[:,0]],1); gap=np.full(N,99.)
    for q,(a,b) in enumerate(segs):
        if q in own: continue
        u=b-a; den=n[:,0]*u[1]-n[:,1]*u[0]; w=a-P; r=(w[:,0]*u[1]-w[:,1]*u[0])/np.where(np.abs(den)<1e-6,1e-6,den); tt=(P+r[:,None]*n-a)@u/(u@u); gap=np.minimum(gap,np.where((tt>-.01)&(tt<1.01),np.abs(r),99.))
    hw=np.minimum(half,.47*gap); ok=(P[:,0]>5)&(P[:,0]<W-6)&(P[:,1]>6)&(P[:,1]<min(H-7,907))&(gap>3.4)
    if ok.sum()<20: return None
    I=np.arange(np.where(ok)[0][0],np.where(ok)[0][-1]+1); st=.25; o=np.arange(-half-4,half+4.01,st); X_=P[I][:,None]+o[None,:,None]*n[I][:,None]; v=cv2.remap(g,X_[...,0].astype(np.float32),X_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(float); k=int(round(1.6/st)); r=np.zeros_like(v); r[:,k:-k]=np.minimum(v[:,k:-k]-v[:,:-2*k],v[:,k:-k]-v[:,2*k:]); r[np.abs(o)[None]>hw[I][:,None]]=-30.; r=np.clip(r,-30,45.); r[~ok[I]]=0.
    step=np.linalg.norm(np.diff(P[I],axis=0),axis=1).mean(); mx=1; c=np.zeros_like(r); bk=np.zeros(r.shape,int); c[0]=r[0]; pen=1.2      # the best unbroken path: at most a quarter pixel aside from place to place
    for z in range(1,len(I)):
        best=c[z-1].copy(); b=np.zeros(len(o),int)
        for m in (-1,1): q=np.roll(c[z-1],m)-pen; q[0 if m==1 else -1]=-1e9; w=q>best; best[w]=q[w]; b[w]=-m
        c[z]=best+r[z]; bk[z]=b
    p=np.zeros(len(I),int); p[-1]=int(c[-1].argmax())
    for z in range(len(I)-1,0,-1): p[z-1]=p[z]+bk[z,p[z]]
    R=r[np.arange(len(I)),p]; sub=np.zeros(len(I))
    for z in range(len(I)):
        w=slice(max(0,p[z]-5),p[z]+6); base=max(v[z,max(0,p[z]-k-1)],v[z,min(len(o)-1,p[z]+k+1)]); ww=np.clip(v[z,w]-base,0,None); sub[z]=(ww*o[w]).sum()/ww.sum() if ww.sum()>0 else o[p[z]]
    good=(R>thr)&ok[I]
    if good.sum()<18 or good.mean()<.3: return None
    T=I[good].astype(float); O=sub[good]; t0,t1=T.min(),T.max(); tn=(T-t0)/(t1-t0+1e-9); keep=np.ones(len(T),bool)
    for _ in range(5):      # a lens bends a straight string only a little
        if keep.sum()<15: return None
        cf=np.polyfit(tn[keep],O[keep],2 if np.ptp(tn[keep])>.4 else 1); e=np.abs(O-np.polyval(cf,tn)); keep=e<max(.4,2.2*np.median(e[keep]))
    if keep.mean()<.5 or np.median(e[keep])>.5: return None
    us=np.linspace(T[keep].min(),T[keep].max(),9).astype(int); return dict(P=[(P[i]+n[i]*np.polyval(cf,(i-t0)/(t1-t0+1e-9))).tolist() for i in us],rms=float(np.sqrt((e[keep]**2).mean())),n=int(keep.sum()),share=float(keep.sum()/ok.sum()))
def ivory(im,p,d,reach=46):      # where the bridge stands under its string: the middle of the ivory just below the string, along it. p: about where, d: direction of the string
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32); n=np.array([-d[1],d[0]]); n=n if n[1]>0 else -n; o=np.arange(-reach,reach+.1,.5); M=[]
    for w in (5.,7.,9.): q=p+o[:,None]*d+w*n; v=cv2.remap(lab,q[:,0].astype(np.float32)[None],q[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0]; M.append((v[:,0]>196)&(np.abs(v[:,1]-128)<8)&(v[:,2]-128<18))
    C=[]
    for m in M:
        z=np.where(m)[0]
        if not len(z): continue
        run=np.split(z,np.where(np.diff(z)>2)[0]+1); run=[q for q in run if 16<=len(q)<=80 and q[0]>0 and q[-1]<len(o)-1]
        if run: q=min(run,key=lambda q:abs(o[q].mean())); C.append((o[q[0]]+o[q[-1]])/2)
    return float(np.median(C)) if len(C)>=2 and np.ptp(C)<6 else None
HARD=1.
class M:      # the model: 13 x (start y,z), (bridge x,y,z), (left end y,z)
    def __init__(s):
        L=np.array(json.load(open('bal5p.json'))['L']); L[0]=1.12;      # the first string sounds an octave lower: its bridge stands far to the left, outside the picture
        B=np.array([tip(k,L[k]) for k in range(13)]); s.x0=np.r_[A[:,1:].ravel(),B.ravel(),Bb[:,1:].ravel()]; s.pr=np.r_[np.tile([.004,.004],13),np.r_[[.15,.008,.015],[.05,.006,.009],np.tile([.03,.005,.006],11)],np.tile([.006,.006],13)]
    def pts(s,x): a=x[:26].reshape(13,2); b=x[26:65].reshape(13,3); e=x[65:91].reshape(13,2); return np.c_[np.full(13,HX),a],b,np.c_[np.full(13,Bb[0,0]),e]
def segs(S,B,E,c,f,k1=0.): p=[pro(c,f,k1,np.stack([S[k],B[k]])) for k in range(13)]+[pro(c,f,k1,np.stack([B[k],E[k]])) for k in range(13)]; return p
def measure(im,S,B,E,c,f,half,thr=5.,k1=0.):
    g=cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(0,0),.6).astype(np.float32); sg=segs(S,B,E,c,f,k1); r={}
    for k in range(13):
        for w,(a,b,u0,u1) in enumerate(((S[k],B[k],.03,.965),(B[k],E[k],.03,.97))):
            u=np.linspace(u0,u1,260); q=track(g,pro(c,f,k1,a+(b-a)*u[:,None]),sg,(k,k+13),half if k>8 else max(half,3.5),thr)
            if q: r[k+13*w]=q
    return r
def solve(F,x0,m,f0,k0,it=80):
    n=len(F); vids=sorted(f0); nv=len(vids); I=[(i,k,q) for i,z in enumerate(F) for k,q in z['r'].items()]; Pq=np.array([q['P'] for _,_,q in I]); fi=np.array([i for i,_,_ in I]); ki=np.array([k for _,k,_ in I]); vi=np.array([vids.index(z['v']) for z in F]); o=91+2*nv; U0=np.linspace(0,1,24)
    def e(x):
        S,B,E=m.pts(x); U,V=np.r_[S,B][ki],np.r_[B,E][ki]; C=x[o:].reshape(n,6); R=Q.from_rotvec(C[:,:3]).as_matrix()[fi]; f=np.exp(x[91:91+nv])[vi[fi]]*1920; kk=x[91+nv:o][vi[fi]]; W=U[:,None]+(V-U)[:,None]*U0[None,:,None]; q=np.einsum('nij,nkj->nki',R,W)+C[fi,3:][:,None]; z=np.maximum(q[...,2],.02); a=q[...,0]/z; b=q[...,1]/z; r=1+kk[:,None]*(a*a+b*b); L=np.stack([960+f[:,None]*a*r,540+f[:,None]*b*r],-1)      # the string as a chain of 23 short pieces
        d=L[:,1:]-L[:,:-1]; l=np.linalg.norm(d,axis=2)+1e-9; w=Pq[:,:,None]-L[:,None,:-1]; t=(w*d[:,None]).sum(-1)/l[:,None]**2; far=np.maximum(0,np.maximum(-t,t-1))*l[:,None]; j=far.argmin(2); ii,pp=np.indices(j.shape); dd=d[ii,j]/l[ii,j][...,None]; ww=w[ii,pp,j]; return ww[...,0]*-dd[...,1]+ww[...,1]*dd[...,0]
    def res(x):
        S,B,E=m.pts(x); H=[]
        for i,z in enumerate(F):
            c=x[o+6*i:o+6+6*i]; f=float(np.exp(x[91+vi[i]])); k=x[91+nv+vi[i]]
            H.append(((pro(c,f,k,S)[list(z['start'])]-np.array(list(z['start'].values())))/HARD).ravel())
            for k_,x_,y_ in z['via']: a_=pro(c,f,k,S[k_]+(B[k_]-S[k_])*np.linspace(0,1,60)[:,None]); H.append(np.array([(np.interp(x_,a_[:,0],a_[:,1])-y_)/1.2]))      # strings 1 and 2, whose bridges are outside the picture
            q=[t_ for t_ in z['top'] if t_ not in z.get('iv',{})]
            if q: H.append(((pro(c,f,k,B)[q]-np.array([z['top'][t_] for t_ in q]))/2.).ravel())
            if z.get('iv'): q=np.array(list(z['iv'])); H.append((((pro(c,f,k,B)[q]-np.array([w[0] for w in z['iv'].values()]))*np.array([w[1] for w in z['iv'].values()])).sum(1)/1.).ravel())
        return np.r_[e(x).ravel()/.3,np.concatenate(H),(x[:91]-m.x0)/m.pr,(x[91:91+nv]-np.log([f0[v] for v in vids]))/.035,x[91+nv:o]/.03,((S[12,1]-S[0,1])-.21)/1e-5,S[:,1].sum()/1e-3]
    x=np.r_[x0,np.log([f0[v] for v in vids]),[k0[v] for v in vids],np.concatenate([z['c'] for z in F])]; q=least_squares(res,x,loss='soft_l1',f_scale=2.,x_scale='jac',max_nfev=it); a=e(q.x); return q.x[:91],{v:float(np.exp(q.x[91+j])) for j,v in enumerate(vids)},{v:float(q.x[91+nv+j]) for j,v in enumerate(vids)},q.x[o:].reshape(n,6),np.abs(a),ki,fi
if __name__=='__main__':
    t0=time.time(); m=M(); c5=np.array(json.load(open('bal5p.json'))['cam']); c6=np.array(json.load(open('jobb_s6x_kam.json'))['cam']); N=['ny1','ny3','ato','han','kum','tsu','kake','kesh','nami']; dx=dict(ato=-9,han=-9,kum=-9,tsu=-9.2,kesh=-9.4)
    # starts read off by hand to a pixel in the first look, refined by the lines
    F=[]
    for n in N:
        c=(c6 if n=='nami' else c5)[:6].copy(); f=(c6 if n=='nami' else c5)[6]
        if n in dx: c[:3]=(Q.from_rotvec([0,dx[n]/1920/f,0])*Q.from_rotvec(c[:3])).as_rotvec(); c[3:]=Q.from_rotvec([0,dx[n]/1920/f,0]).as_matrix()@c[3:]
        F.append(dict(n=n,v='S6x-SRq4Yas' if n=='nami' else '5pSHnN_XpQU',c=c,im=cv2.imread(f'ures_{n}.png')))
        d_=dx.get(n,0.)+(1. if n=='kake' else 0.)
        F[-1]['start']={0:(328,893),1:(337,857),2:(345,826),3:(353,798),4:(362,774),5:(370,752),6:(380,731),7:(388,713)} if n=='nami' else {0:(75+d_,880),1:(90+d_,842),2:(102+d_,807),3:(112+d_,777)}
        F[-1]['via']=[(0,1915,897.),(0,960,895.),(1,1915,828.),(1,960,843.)] if n=='nami' else [(0,1915,900.),(1,1915,817.),(0,1000,890.),(1,1000,827.)]
        F[-1]['top']={2:(1897,787),3:(1803,743),4:(1519,705),5:(1440,682),6:(1231,657),7:(1138,637),8:(1086,626),9:(961,618),10:(932,612),11:(828,611),12:(785,618)} if n=='nami' else {k:(x_+d_,y_) for k,x_,y_ in ((2,1789,770),(3,1696,723),(4,1381,677),(5,1294,649),(6,1074,618),(7,976,597),(8,926,583),(9,798,573),(10,772,565),(11,662,564),(12,621,568))}
    x=m.x0; f={'5pSHnN_XpQU':float(c5[6]),'S6x-SRq4Yas':float(c6[6])}
    for z in F: z['r']={}
    # first the cameras and bridges alone, from the points read off by hand
    Fz=[dict(z,r={0:dict(P=[z['start'][0],z['start'][0]])}) for z in F]
    def first():
        n=len(F)
        def res(q): xx,C=q[:91],q[93:].reshape(n,6); S,B,E=m.pts(xx); return np.concatenate([np.r_[((pro(C[i],float(np.exp(q[91+(z['n']=='nami')])),0.,S)[list(z['start'])]-np.array(list(z['start'].values())))/1.5).ravel(),((pro(C[i],float(np.exp(q[91+(z['n']=='nami')])),0.,B)[list(z['top'])]-np.array(list(z['top'].values())))/1.5).ravel()] for i,z in enumerate(F)]+[(xx-m.x0)/m.pr,(q[91:93]-np.log([c5[6],c6[6]]))/.1])
        q=least_squares(res,np.r_[m.x0,np.log([c5[6],c6[6]]),np.concatenate([z['c'] for z in F])],x_scale='jac',loss='soft_l1',f_scale=2.,max_nfev=60).x
        for i,z in enumerate(F): z['c']=q[93+6*i:99+6*i]
        return q[:91],{'5pSHnN_XpQU':float(np.exp(q[91])),'S6x-SRq4Yas':float(np.exp(q[92]))}
    x,f=first(); print('first look',f,round(time.time()-t0),'s')
    k1={v:0. for v in f}
    for half,HARD,thr in ((13.,1.5,24.),(7.,2.,16.),(4.,3.,9.),(3.,5.,6.),(2.4,5.,5.)):
        S,B,E=m.pts(x)
        with X(5) as ex: R=list(ex.map(lambda z:measure(z['im'],S,B,E,z['c'],f[z['v']],half,thr,k1[z['v']]),F))
        for z,r in zip(F,R):
            z['r']=r; z['iv']={}; k_=k1[z['v']]; pb=pro(z['c'],f[z['v']],k_,B); pa=pro(z['c'],f[z['v']],k_,B+(S-B)*.06)
            for q in range(2,13):
                d_=(pb[q]-pa[q])/np.linalg.norm(pb[q]-pa[q]); h=np.array(z['top'][q]) if q in z['top'] else pb[q]; o_=ivory(z['im'],h,d_)
                if o_ is not None: z['iv'][q]=((h+o_*d_),d_)
        x,f,k1,C,e,ki,fi=solve(F,x,m,f,k1)
        for z,c in zip(F,C): z['c']=c
        print('window',half,'pieces of string',len(ki),'of',26*len(F),'| off px median',np.median(e).round(3),'90%',np.percentile(e,90).round(2),'lens',{k:(round(v,3),round(k1[k],3)) for k,v in f.items()},round(time.time()-t0),'s',flush=True)
    S,B,E=m.pts(x); json.dump(dict(k1={z['n']:k1[z['v']] for z in F},S=S.tolist(),B=B.tolist(),E=E.tolist(),f=f,cams={z['n']:np.r_[z['c'],f[z['v']]].tolist() for z in F}),open('koto_b.json','w')); print('bridges from the start cm',((B[:,0]-HX)*100).round(2).tolist()); print('bridge tops height mm',(B[:,2]*1000).round(1).tolist()); print({z['n']:(round(float(np.median(e[fi==j])),2),round(float(np.percentile(e[fi==j],90)),2)) for j,z in enumerate(F)})
