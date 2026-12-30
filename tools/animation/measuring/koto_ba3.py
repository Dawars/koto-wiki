# the koto and the cameras together, with all strings over their whole length and the places where they bend over the bone (x = HX).  koto_ba3.py -> koto_h3.json
import json,sys,numpy as np,cv2,time,os
from concurrent.futures import ProcessPoolExecutor as X
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.spatial.transform import Rotation as Q
from koto_ba import koto0,pt,pro,HX
from strings_full import follow,crown
from zar import grab
def measure(q):
    cv2.setNumThreads(1); v,t,c,f,K,half,reach=q; im=grab(v,t+.002); K=np.array(K); r,lab=follow(im,K,np.array(c),f,half=half)
    for s,l in r.items(): l['crown']=crown(lab,l,K,np.array(c),f,s,reach=reach)
    return r
def solve(F,K0,vf,sl=.25,sc=.8,pri=(.003,.003,.015,.015),pf=.35,it=60):
    vids=sorted(vf); nv=len(vids); n=len(F); I=[(i,s,l) for i,q in enumerate(F) for s,l in q['r'].items()]; fi=np.array([i for i,_,_ in I]); si=np.array([s for _,s,_ in I]); vi=np.array([vids.index(F[i]['v']) for i in fi]); P=np.array([l['P'] for _,_,l in I]); XX=np.array([l['x'] for _,_,l in I]); hc=np.array([l['crown'] is not None for _,_,l in I]); C0=np.array([l['crown']['p'] if l['crown'] else [0,0] for _,_,l in I]); m=len(I); nk=65
    x0=np.r_[K0.ravel(),np.zeros(13),np.log([vf[v] for v in vids]),np.concatenate([q['c'] for q in F])]; lf=np.log([vf[v] for v in vids]); pr=np.tile(pri,13); a1=nk+nv
    def res(x,full=False):
        K=x[:52].reshape(13,4); e=x[52:65]; f=np.exp(x[65:a1])[vi]*1920; C=x[a1:].reshape(n,6); R=Q.from_rotvec(C[:,:3]).as_matrix()[fi]; T=C[fi,3:]
        def pj(A): q=np.einsum('nij,nj->ni',R,A)+T; z=np.maximum(q[:,2],.02); return np.stack([960+f*q[:,0]/z,540+f*q[:,1]/z],1)
        a,b=pj(pt(K,si,np.full(m,HX+.01))),pj(pt(K,si,np.full(m,HX+.30))); d=b-a; d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; nn=np.stack([-d[:,1],d[:,0]],1); e0=((P[:,0]-a)*nn).sum(1); e1=((P[:,1]-a)*nn).sum(1); ec=(C0-pj(pt(K,si,HX+e[si])))*hc[:,None]
        if full: return e0,e1,ec
        return np.r_[e0/sl,e1/sl,ec[:,0]/sc,ec[:,1]/sc,(x[:52]-K0.ravel())/pr,e/.0004,(x[65:a1]-lf)/pf,((K[12,0]-K[0,0])-.21)/1e-5,K[:,0].sum()/1e-3,e.sum()/1e-5]
    M=4*m+52+13+nv+3; J=lil_matrix((M,len(x0)),dtype=int)
    for r in range(m):
        for b in range(4): row=b*m+r; J[row,4*si[r]:4*si[r]+4]=1; J[row,65+vi[r]]=1; o=a1+6*fi[r]; J[row,o:o+6]=1; J[row,52+si[r]]=1
    for j in range(65): J[4*m+j,j]=1
    for j in range(nv): J[4*m+65+j,65+j]=1
    J[M-3,[0,48]]=1; J[M-2,[4*s for s in range(13)]]=1; J[M-1,52:65]=1
    q=least_squares(res,x0,jac_sparsity=J,loss='soft_l1',f_scale=2.,x_scale='jac',max_nfev=it); e0,e1,ec=res(q.x,True); x=q.x; e=np.abs(np.r_[e0,e1]); c=np.linalg.norm(ec[hc],axis=1); return x[:52].reshape(13,4),x[52:65],dict(zip(vids,np.exp(x[65:a1]))),x[a1:].reshape(n,6),dict(e=e,c=c,fi=fi,si=si,hc=hc,e0=e0,e1=e1,ec=ec)
if __name__=='__main__':
    t0=time.time(); d=json.load(open('koto_h.json')); K=np.array(d['K']); T=[l.strip().split(':')[:2] for l in open('sor4.txt') if os.path.exists(f"kam/{l.split(':')[0]}.json")]; F=[]; vf={}
    for n,v in T:
        C=json.load(open(f'kam/{n}.json'))['cams']
        for i in np.linspace(3,len(C)-4,4 if n not in ('huvely','arp','chirashi','kaki_b') else 5).astype(int): F.append(dict(n=n,v=v,t=C[i][0],c=np.array(C[i][1][:6])))
        vf.setdefault(v,C[0][1][6])
    # the lens belongs to the take where it was found
    for rnd,(half,reach) in enumerate([(4.,(.012,-.046)),(5.,(.012,-.02)),(3.,(.012,-.010)),(2.5,(.012,-.008))]):
        with X(6) as x: R=list(x.map(measure,[(q['v'],q['t'],q['c'].tolist(),float(vf[q['v']]),K.tolist(),half,reach) for q in F],chunksize=2))
        G=[]
        for q,r in zip(F,R):
            if rnd==0:      # within one picture all starts lie on one bone: throw out those that do not
                h={s:l['crown']['x'] for s,l in r.items() if l['crown']}
                if len(h)>=3:
                    S=np.array(list(h)); V=np.array(list(h.values())); md=np.median(V)
                    for s,xv in h.items():
                        if abs(xv-md)>.014: r[s]['crown']=None
            if len(r)>=6: G.append(dict(q,r=r))
        F=G; K,e,vf,C,E=solve(F,K if rnd else koto0(),vf,sc=3. if rnd==0 else .8,pri=(.003,.003,.02,.02)); 
        for q,c in zip(F,C): q['c']=c
        print('round',rnd,'pictures',len(F),'strings',len(E['fi']),'starts',int(E['hc'].sum()),'| line off px median',np.median(E['e']).round(3),'90%',np.percentile(E['e'],90).round(2),'| start off px median',np.median(E['c']).round(2),'90%',np.percentile(E['c'],90).round(2),round(time.time()-t0),'s',flush=True)
    json.dump(dict(K=K.tolist(),e=e.tolist(),VF={v:[float(f),0.] for v,f in vf.items()},edge=0.,F=[dict(v=q['v'],n=q['n'],t=q['t'],c=q['c'].tolist()) for q in F]),open('koto_h3.json','w'))
    print('lens',{v:round(float(f),2) for v,f in vf.items()}); G0=koto0(); print('across mm',(K[:,0]*1000).round(1).tolist(),'\nheight',(K[:,1]*1000).round(1).tolist(),'\ngame height',(G0[:,1]*1000).round(1).tolist(),'\nrise per 10 cm mm',(K[:,3]*100).round(1).tolist(),'start mm',(e*1000).round(2).tolist())
    z=lambda i:np.linalg.norm(-Q.from_rotvec(F[i]['c'][:3]).as_matrix().T@F[i]['c'][3:6]-[.12,0,.1])/(vf[F[i]['v']]*1920)*1000
    mm=np.array([z(i) for i in E['fi']]); print('in mm: lines median',np.median(E['e']*np.r_[mm,mm]).round(3),'90%',np.percentile(E['e']*np.r_[mm,mm],90).round(3),'| starts median',np.median(E['c']*mm[E['hc']]).round(3),'90%',np.percentile(E['c']*mm[E['hc']],90).round(3)); print({n:(round(float(np.median(np.abs(E['e0'][[F[i]['n']==n for i in E['fi']]]))),2),round(float(np.median(np.linalg.norm(E['ec'][np.array([F[i]['n']==n for i in E['fi']])&E['hc']],axis=1))),2) if (np.array([F[i]['n']==n for i in E['fi']])&E['hc']).any() else None) for n in dict.fromkeys(q['n'] for q in F)})
