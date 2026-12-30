# Hasegawa's own koto and the cameras of all his close-ups, from the strings found to a fraction of a pixel.  koto_ba.py -> koto_h.json
import json,sys,numpy as np,cv2,glob,time
from concurrent.futures import ProcessPoolExecutor as X
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.spatial.transform import Rotation as Q
from kalib import A,L0,tip,eye_of
from string_lines import lines
from zar import grab
HX=.09
def koto0(): T=np.array([tip(s,L0[s]) for s in range(13)]); d=T-A; return np.stack([A[:,1],A[:,2],d[:,1]/d[:,0],d[:,2]/d[:,0]],1)      # y,z at the end bridge, slopes per metre
def pt(K,s,x): return np.stack([x+0*K[s,0],K[s,0]+K[s,2]*(x-HX),K[s,1]+K[s,3]*(x-HX)],-1)
def pro(c,f,k,P,W=1920,H=1080): q=(Q.from_rotvec(c[:3]).as_matrix()@np.asarray(P).reshape(-1,3).T).T+c[3:6]; z=np.maximum(q[:,2],.02); u=q[:,0]/z; v=q[:,1]/z; r=1+k*(u*u+v*v); return np.stack([W/2+f*W*u*r,H/2+f*W*v*r],-1).reshape(np.asarray(P).shape[:-1]+(2,))
def bar(g,q):      # where the string comes to the white bone of the end bridge: the edge between the dark wood and the bone, along the string, beside it
    a,b=np.array(q['a']),np.array(q['b']); d=(a-b)/np.linalg.norm(a-b); n=np.array([-d[1],d[0]]); o=np.arange(-34,46,.5); V=[]
    for w in (-11,-8,8,11): p=a+o[:,None]*d+w*n; V.append(cv2.remap(g,p[:,0].astype(np.float32)[None],p[:,1].astype(np.float32)[None],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0])
    r=[]
    for v in V:
        v=cv2.GaussianBlur(v[None],(0,0),1.6)[0]; e=np.gradient(v,.5); i=int(e.argmax())
        if 4<i<len(o)-5 and e[i]>7 and v[max(0,i-14)]<95 and v[min(len(v)-1,i+9)]>135: r.append(o[i]+.25*(e[i-1]-e[i+1])/(e[i-1]-2*e[i]+e[i+1]-1e-9))
    return float(np.median(r)) if len(r)>=3 and np.ptp(r)<9 else None
def measure(q):
    v,t,c,f,k,K,half=q; im=grab(v,t); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); E=np.stack([pro(c,f,k,np.stack([pt(K,s,.104),pt(K,s,.33)])) for s in range(13)]); H,W=g.shape
    for s in range(13):      # only what is in the picture
        a,b=E[s]; u=b-a; ts=[1.]
        for i,m in ((0,W-14),(1,H-14)):
            if u[i]>0 and b[i]>m: ts.append((m-a[i])/u[i])
            if u[i]<0 and b[i]<14: ts.append((14-a[i])/u[i])
        E[s,1]=a+u*max(.05,min(ts))
    r=lines(g,E) if half is None else {s:l for s,l in lines(g,E).items() if l['moved']<half}
    for s,l in r.items(): l['bar']=bar(g,l)
    return v,t,r
def solve(F,K0,verbose=True,sig_line=.35,sig_bar=1.5,koto=True,loss='soft_l1'):      # F: list of dict(v,t,c,f,k,lines)
    vids=sorted({q['v'] for q in F}); nv=len(vids); n=len(F); nk=52; x0=np.r_[K0.ravel(),*[[next(q['f'] for q in F if q['v']==v),next(q['k'] for q in F if q['v']==v)] for v in vids],*[q['c'] for q in F],0.]; I=[]
    for i,q in enumerate(F):
        for s,l in q['lines'].items(): I.append((i,int(s),l))
    fi=np.array([i for i,_,_ in I]); si=np.array([s for _,s,_ in I]); vi=np.array([vids.index(F[i]['v']) for i in fi]); P0=np.array([np.array(l['a'])+(np.array(l['b'])-np.array(l['a']))*l['t0'] for _,_,l in I]); P1=np.array([np.array(l['a'])+(np.array(l['b'])-np.array(l['a']))*l['t1'] for _,_,l in I]); D=np.array([(np.array(l['a'])-np.array(l['b']))/np.linalg.norm(np.array(l['a'])-np.array(l['b'])) for _,_,l in I]); B=np.array([np.array(l['a'])+(l['bar'] if l['bar'] is not None else 0)*d for (_,_,l),d in zip(I,D)]); hb=np.array([l['bar'] is not None for _,_,l in I]); sp=np.array([.03,.03,.02,.02])
    prior=np.tile([.003,.0025,.015,.015],13); ck=slice(0,52); cv_=slice(52,52+2*nv); cc=slice(52+2*nv,52+2*nv+6*n)
    def res(x,full=False):
        K=x[ck].reshape(13,4); VF=x[cv_].reshape(nv,2); C=x[cc].reshape(n,6); R=Q.from_rotvec(C[:,:3]).as_matrix()[fi]; T=C[fi,3:]; f=VF[vi,0]; k=VF[vi,1]
        def pj(X): q=np.einsum('nij,nj->ni',R,X)+T; z=np.maximum(q[:,2],.02); u=q[:,0]/z; v=q[:,1]/z; r=1+k*(u*u+v*v); return np.stack([960+f*1920*u*r,540+f*1920*v*r],1)
        a,b=pj(pt(K,si,HX+.012)),pj(pt(K,si,np.full(len(si),HX+.24))); d=b-a; d/=np.linalg.norm(d,axis=1,keepdims=True); nn=np.stack([-d[:,1],d[:,0]],1); e0=((P0-a)*nn).sum(1); e1=((P1-a)*nn).sum(1); p=pj(pt(K,si,np.full(len(si),HX+x[-1]))); eb=((B-p)*D).sum(1)*hb
        if full: return e0,e1,eb
        return np.r_[e0/sig_line,e1/sig_line,eb/sig_bar,((x[ck]-K0.ravel())/prior)*(1. if koto else 1e4),(x[cv_].reshape(nv,2)[:,1])/.0015,(np.log(np.maximum(x[cv_].reshape(nv,2)[:,0],.2)/VF0)/.25),(x[-1]-.002)/.001,((K[12,0]-K[0,0])-.21)/1e-5,(K[:,0].sum())/1e-4*.1]
    VF0=x0[cv_].reshape(nv,2)[:,0].copy(); m=len(I); M=3*m+52+2*nv+3; J=lil_matrix((M,len(x0)),dtype=int)
    for r in range(m):
        for b in (0,1,2):
            row=b*m+r; J[row,4*si[r]:4*si[r]+4]=1; J[row,52+2*vi[r]:54+2*vi[r]]=1; o=52+2*nv+6*fi[r]; J[row,o:o+6]=1; J[row,-1]=1
    for j in range(52): J[3*m+j,j]=1
    for j in range(nv): J[3*m+52+j,53+2*j]=1; J[3*m+52+nv+j,52+2*j]=1
    J[3*m+52+2*nv,-1]=1; J[3*m+53+2*nv,[0,48]]=1; J[3*m+54+2*nv,[4*s for s in range(13)]]=1
    q=least_squares(res,x0,jac_sparsity=J,loss=loss,f_scale=2.,x_scale='jac',max_nfev=60,method='trf'); e0,e1,eb=res(q.x,True); x=q.x; K=x[ck].reshape(13,4); VF=x[cv_].reshape(nv,2); C=x[cc].reshape(n,6)
    e=np.abs(np.r_[e0,e1])
    if verbose: print('lines',m,'pictures',n,'| off px: median',np.median(e).round(3),'90%',np.percentile(e,90).round(2),'| bone edge px median',np.median(np.abs(eb[hb])).round(2),'| bone edge mm',round(x[-1]*1000,2)); print('focal',{v:VF[j].round(3).tolist() for j,v in enumerate(vids)})
    return K,{v:VF[j].tolist() for j,v in enumerate(vids)},C,(fi,si,e0,e1,eb*hb),x[-1]
if __name__=='__main__':
    t0=time.time(); from fit_hand import cams_at; T=[l.strip().split(':') for l in open('sor4.txt')]; skip={'BMnSnJ7O_U4','AaYubl1zu8A','6VwtCnouYnc','75PBl2Qd_Vk','SwjPDCsPRk0','_5sZQF2DUxk','5n4lf2pI8rc'}; J=[]; K=koto0()
    for n,v,a,b in T:
        if v in skip: continue
        m=json.load(open(f'nyom/{n}.json')); 
        for t in np.linspace(float(a)+.1,float(b)-.1,4): c=cams_at(m['cams'],[t])[0]; J.append((v,round(float(t),3),c[:6],float(c[6]),0.,K,None))
    with X(6) as x: R=list(x.map(measure,J))
    F=[dict(v=v,t=t,c=j[2],f=j[3],k=0.,lines=r) for (v,t,r),j in zip(R,J) if len(r)>=6]; print('found',len(F),'of',len(J),'pictures',round(time.time()-t0),'s'); K1,VF,C,E,w=solve(F,K)
    for rnd,half in ((1,9.),(2,4.)):
        J=[(q['v'],q['t'],C[i],VF[q['v']][0],VF[q['v']][1],K1,half) for i,q in enumerate(F)]
        with X(6) as x: R=list(x.map(measure,J))
        F=[dict(v=v,t=t,c=j[2],f=j[3],k=j[4],lines=r) for (v,t,r),j in zip(R,J) if len(r)>=6]; K1,VF,C,E,w=solve(F,K if rnd==1 else K); print('round',rnd,round(time.time()-t0),'s')
    print('koto: across mm',(K1[:,0]*1000).round(1).tolist(),'\nheight mm',(K1[:,1]*1000).round(1).tolist(),'\ngame mm',(K[:,0]*1000).round(1).tolist(),(K[:,1]*1000).round(1).tolist()); json.dump(dict(K=K1.tolist(),VF=VF,edge=w,F=[dict(v=q['v'],t=q['t'],c=C[i].tolist()) for i,q in enumerate(F)]),open('koto_h.json','w'))
    fi,si,e0,e1,eb=E; print('off by string px',[round(float(np.median(np.abs(np.r_[e0[si==s],e1[si==s]]))),2) if (si==s).any() else None for s in range(13)])
