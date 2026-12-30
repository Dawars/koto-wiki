# The teacher's hand in space: our hand skeleton fitted to the 21 points of every picture. fit_hand.py name id t0 t1 cam@t [finger:string:time ...]
import sys,json,os,subprocess,numpy as np,torch
from fk import fk,Rz,Ry,S,P as WORN,D as VAZ,TIPS as TIPX
from lapok import plates
from attekint import path
from kalib import on,L0,eye_of
from overlap import inside,FLESH,limits
from scipy.spatial.transform import Rotation as Q
torch.set_num_threads(int(os.environ.get("SZAL","3")))
G=json.load(open('geo.json')); HY=np.array([p[1] for p in G['a']]); HZ=np.array([p[2] for p in G['a']])
six=lambda r:(lambda a,b:torch.stack([a,b,torch.linalg.cross(a,b)],-1))(*(lambda a:(a,(lambda b:b/b.norm(dim=-1,keepdim=True))(r[...,3:]-(a*r[...,3:]).sum(-1,keepdim=True)*a)))(r[...,:3]/r[...,:3].norm(dim=-1,keepdim=True)))
FIX=os.environ.get('FIX','0')=='1'
ROLL=os.environ.get('ROLL','1')=='1'; sh=lambda v:(-1,)+(1,)*(v.dim()-2)
KIVAG={}      # id: (x0,y0,x1,y1) of the picture where only the hand that is wanted is seen, 1920 wide: the finder then sees it twice as large
def track(v,a,b,side='right'):
    if v in KIVAG:
        x0,y0,x1,y1=KIVAG[v]; f=f'nyom/{v}_{a:g}_{b:g}_k.jsonl'
        if not os.path.exists(f):
            d=max(0.,a-1.); q=f'nyom/{v}_{a:g}_k.mp4'; w,h=x1-x0,y1-y0; subprocess.run(['ffmpeg','-y','-v','error','-ss',str(d),'-i',path(v)[0],'-t',str(b-d+.5),'-an','-vf',f'scale=1920:-2,crop={w}:{h}:{x0}:{y0},scale={2*w}:{2*h}:flags=lanczos','-c:v','libx264','-crf','12','-preset','veryfast',q],check=True)
            L=[json.loads(l) for l in subprocess.run(['./kezkereso',q,str(a-d),str(b-d),'1'],capture_output=True,text=True,timeout=90).stdout.splitlines()]
            for l in L:
                l['t']=round(l['t']+d,5); l['w'],l['h']=1920,1080
                for h_ in l['hands']: h_['p']=[[(x0+p[0]*w)/1920,1-(y0+(1-p[1])*h)/1080,p[2]] for p in h_['p']]
            open(f,'w').write(''.join(json.dumps(l)+'\n' for l in L))
        return [json.loads(l) for l in open(f)]
    f=f'nyom/{v}_{a:g}_{b:g}.jsonl'
    if not os.path.exists(f):
        p,d=path(v)[0],0.
        if not p.endswith('.mp4'):      # the system's reader hangs on mkv and webm: a copy of the stretch
            d=max(0.,a-1.); q=f'nyom/{v}_{a:g}.mp4'; subprocess.run(['ffmpeg','-y','-v','error','-ss',str(d),'-i',p,'-t',str(b-d+.5),'-an','-c:v','libx264','-crf','14','-preset','veryfast',q],check=True); p=q
        L=[json.loads(l) for l in subprocess.run(['./kezkereso',p,str(a-d),str(b-d),'1'],capture_output=True,text=True,timeout=90).stdout.splitlines()]
        for l in L: l['t']=round(l['t']+d,5)
        open(f,'w').write(''.join(json.dumps(l)+'\n' for l in L))
    return [json.loads(l) for l in open(f)]
def pictures(v,ts,w=1920):
    # all pictures of the shot at once: ts are the times of the tracked frames
    a=ts[0]; n=len(ts); fps=round(1/np.median(np.diff(ts)),3); r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,a-.004):.3f}','-i',path(v)[0],'-frames:v',str(n),'-vf',f'scale={w}:-2','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; h=len(r)//n//w//3; return np.frombuffer(r[:n*h*w*3],np.uint8).reshape(n,h,w,3)
FE=json.load(open('felszin.json')); WOOD=S(FE['wood']); BARP=S(FE['bar']); FX0,FY0,FD,HX=FE['x0'],FE['y0'],FE['d'],FE['headX']
KOTO=None
def koto(K):      # the real instrument of the lesson: 13 x (across, height at the end bridge, slopes per metre)
    global KOTO,HY,HZ; KOTO=np.array(K); HY,HZ=KOTO[:,0],KOTO[:,1]
G0=np.array(G['a']); real=lambda s,x: np.array([x,KOTO[s,0]+KOTO[s,2]*(x-.09),KOTO[s,1]+KOTO[s,3]*(x-.09)]) if KOTO is not None else on(s,L0[s],x)
def lift(y): u=np.linspace(-.13,.13,53); o=np.argsort(HY); d=S(np.interp(u,HY[o],HZ[o])-np.interp(u,G0[:,1],G0[:,2])); v=((y.clamp(-.1299,.1299)+.13)/.005); i=v.detach().long().clamp(max=51); w=v-i; return d[i]*(1-w)+d[i+1]*w      # how much higher the real koto lies here than the game's
def bilin(M,x,y): u=((x-FX0)/FD).clamp(0,M.shape[0]-1.001); v=((y-FY0)/FD).clamp(0,M.shape[1]-1.001); i,j=u.detach().long(),v.detach().long(); a,b=u-i,v-j; return M[i,j]*(1-a)*(1-b)+M[i+1,j]*a*(1-b)+M[i,j+1]*(1-a)*b+M[i+1,j+1]*a*b
def solid(p,rad):      # how deep points with a radius are in the wood or in the end bridge, metres (0: outside)
    x,y,z=p[...,0],p[...,1],p[...,2]; z=z-lift(y) if KOTO is not None else z; w=bilin(WOOD,x,y); d=(w+rad-z).clamp(min=0)*(w>-.1); u=x-HX; h=bilin(WOOD,torch.full_like(x,HX),y)+.0155; half=.0065+rad; top=(h+rad-.0023*(u.abs()/.0042).clamp(max=1)-z).clamp(min=0); side=(half-u.abs()).clamp(min=0); return d+torch.minimum(top,side)*(y.abs()<.118)      # out of the bridge the shorter way
def by_shape(w,c):      # whose ring is which: the model's three places brought over the rings by a common shift, and the order that fits best
    import itertools; K=[q for q in itertools.product([-1]+list(range(len(c))),repeat=3) if len([k for k in q if k>=0])==min(3,len(c)) and len({k for k in q if k>=0})==min(3,len(c))]; best=(1e9,None)
    for q in K:
        k=[f for f in range(3) if q[f]>=0]; X=w[k]; Y=c[[q[f] for f in k]]; sh_=Y.mean(0)-X.mean(0); e=float(np.sqrt((((Y-Y.mean(0))-(X-X.mean(0)))**2).sum(1).mean())+.15*np.linalg.norm(sh_)); best=min(best,(e,q))
    return best[1]
def sam_plates(f,T,P,C,want3=None):
    R=json.load(open(f)); PL=[[None]*3 for _ in T]
    for r_ in R:
        i=int(np.argmin(np.abs(T-r_['t']))); c=np.array([q['c'] for q in r_['rings']]).reshape(-1,2)
        if not len(c) or abs(T[i]-r_['t'])>.02: continue
        want=np.stack([.45*P[i,4*f_+4]+.55*P[i,4*f_+3] for f_ in range(3)]); D=np.linalg.norm(want[:,None]-c[None],axis=2); import itertools
        best=min(itertools.product([-1]+list(range(len(c))),repeat=3),key=lambda q:sum(55 if k<0 else D[f_,k] for f_,k in enumerate(q))+1e6*(len([k for k in q if k>=0])!=len({k for k in q if k>=0})))
        if want3 is not None and len(c)>=2: best=by_shape(want3[i],c)
        for f_,k in enumerate(best):
            if k<0: continue
            u=P[i,4*f_+4]-P[i,4*f_+3]; o=dict(ring=c[k].tolist(),off=float(np.linalg.norm(want[f_]-c[k]))); u=u if o['off']<45 or want3 is None else np.array([-.3 if f_ else .3,1.]); cand=[]
            for q in r_['plates']:
                if q['ring']!=k or q['far']<14 or q['far']>130: continue
                p=np.array(q['p'],float); v=p.mean(0)-c[k]
                if v@u<-.25*np.linalg.norm(v)*np.linalg.norm(u): continue
                cand.append((q['s'],p))
            if cand: s_,p=max(cand,key=lambda q:q[0]); o.update(p=p,s=s_)
            PL[i][f_]=o
    return PL
def cams_at(cam,ts):      # one camera, or a list of [time, camera]: the shot pans
    if isinstance(cam[0],(int,float)): return np.repeat(np.array(cam,float)[None],len(ts),0)
    t=np.array([c[0] for c in cam]); C=np.array([c[1] for c in cam]); return np.stack([np.interp(ts,t,C[:,k]) for k in range(7)],1)
def string_top(y): return torch.tensor(np.interp(y.detach().numpy(),HY,HZ),dtype=torch.float32)
def fit(v,a,b,cam,ev=(),its=700,side='right',near=None,scale0=1.0,verbose=True,contact_w=3.,use_plates=True,plate_w=3.,start=None,press=(),plane=(0,.115),mask=None,fixed=None,rest=0.,hmr=None,sam=None,k1=0.,surf=None):      # surf: (fingers, function of the time: True where these picks lie on the strings, wherever along them)
    F=[l for l in track(v,a,b) if l['hands']]; W,H=F[0]['w'],F[0]['h']; P,C,T=[],[],[]
    for l in F:
        hs=[h for h in l['hands'] if near is None or near(np.mean([p[0] for p in h['p'] if p[2]>.05] or [0]),1-np.mean([p[1] for p in h['p'] if p[2]>.05] or [0]))]
        if not hs: continue
        h=max(hs,key=lambda h:sum(p[2] for p in h['p'])); p=np.array(h['p']); P.append(np.c_[p[:,0]*W,(1-p[:,1])*H]); C.append(np.where(p[:,2]>.12,p[:,2],0)); T.append(l['t'])
    P0,C0=np.array(P),np.array(C)
    if k1: u_=(P0-[W/2,H/2])/(cams_at(cam,np.array(T))[:,6].mean()*W); P0=[W/2,H/2]+(P0-[W/2,H/2])/(1+k1*(u_**2).sum(-1,keepdims=True))      # the lens straightened
    T=np.array(T); n=len(T); P,C=S(P0),S(C0); CM=cams_at(cam,T); C=C.clone(); LEFT=side=='left'; C=C*S(mask(T,P0)) if mask else C; C[:,13:]*=(0. if hmr is not None else .07) if not LEFT else .7
    if LEFT: C[:,17:]*=(C[:,20:21]>.4).float(); C[:,13:17]*=(C[:,16:17]>.35).float()
    #     # ring and little finger are mostly hidden: the tracker guesses them
    if use_plates:
        if sam:      # rings and plates found by SAM 3
            w3=None
            if os.environ.get('GYURU'):      # the tracker mixes the fingers up here: the body model says whose ring is which, and where the tracker is far from the ring it is not believed
                from kalib import proj as pj; q=np.stack([np.interp(T,hmr['t'],hmr['P'].reshape(len(hmr['t']),-1)[:,k]) for k in range(63)],1).reshape(-1,21,3); q=np.stack([pj(CM[i],q[i],1920,1080) for i in range(len(T))]); w3=.45*q[:,16:19]+.55*q[:,[3,6,9]]
            PL=sam_plates(sam,T,P0*1920/W,C0,w3)
            if w3 is not None:
                cut=np.array([[1. if PL[i][f_] is None or PL[i][f_]['off']<45 else 0. for f_ in range(3)] for i in range(len(T))]); have=[i for i in range(len(T)) if any(PL[i])]; cut=np.stack([cut[min(have,key=lambda k:abs(k-i))] for i in range(len(T))]); print('tracker not believed: thumb, index, middle',(1-cut).mean(0).round(2))
                for f_ in range(3): C[:,1+4*f_:5+4*f_]*=S(cut[:,f_:f_+1])
        else: im=pictures(v,T); PL=[plates(im[i],P0[i]*1920/W,C0[i],CM[i]) for i in range(len(im))]
        idx=[(i,fi) for i in range(len(PL)) for fi in range(3) if PL[i][fi] is not None and len(PL[i][fi].get('p',[]))>=25]; pi=torch.tensor([q[0] for q in idx]); pf=torch.tensor([q[1] for q in idx]); pp=S(np.stack([PL[i][fi]['p'][np.random.default_rng(1).integers(0,len(PL[i][fi]['p']),70)] for i,fi in idx])*W/1920) if idx else None
    else: idx=[]
    RG=[(i,f_,*PL[i][f_]['ring']) for i in range(len(T)) for f_ in range(3) if use_plates and sam and PL[i][f_] is not None and 'ring' in PL[i][f_]] if use_plates else []
    if RG: rgi,rgf,rgx,rgy=[torch.tensor(q,dtype=torch.long if k<2 else torch.float32) for k,q in enumerate(zip(*RG))]; rgp=torch.stack([rgx,rgy],1)*W/1920
    ED0=S([.036,.0345,.036]); LEN=S([.029,.0265,.0275])*1.05; TI0=S([.30,.12,.12]); WI0=S([.0165,.0145,.0148]); PZ0=S([-.0070,-.0058,-.0061]); SG=S([1.,-1.,-1.]); gx,gy=torch.meshgrid(torch.linspace(0,1,7),torch.linspace(-.5,.5,5),indexing='ij'); gx,gy=gx.reshape(-1),gy.reshape(-1); tipx=TIPX[:3,0]*.96
    RC=S(Q.from_rotvec(CM[:,:3]).as_matrix()); tc=S(CM[:,3:6]); f=float(CM[0,6])*W; eye=S(np.stack([eye_of(c) for c in CM])); m=1.
    lo=S([-.5,-.7,-.5,-.35,-.45]+[-.35,-.3,0,0]*4); hi=S([.9,.7,.6,.9,1.1]+[1.5,.3,1.75,1.0]*4); mid=S([.1,0,0,.2,.2]+[.5,0,.6,.3]*4); (lo,hi)=limits(True) if LEFT else (lo,hi)
    cen=(P*C[...,None]).sum(1)/C.sum(1,keepdim=True).clamp(min=.1); ray=torch.einsum('ti,tij->tj',torch.cat([(cen-S([W/2,H/2]))/f,torch.ones(n,1)],1),RC); at=eye+ray*((plane[1]-eye[:,plane[0]])/ray[:,plane[0]])[:,None]      # the hand is about 11 cm from the right end
    GATE=torch.ones(len(idx)) if idx else torch.zeros(1)
    best=None; evi=[(int(np.argmin(np.abs(T-t))),fi,s) for fi,s,t in ev]
    AH=RH=None
    if hmr is not None:      # the estimate of SAM 3D Body: the angles of all joints and where the hand points; it also knows the fingers that are hidden
        from scipy.ndimage import gaussian_filter1d as gf
        ip=lambda M:np.stack([np.interp(T,hmr['t'],M.reshape(len(hmr['t']),-1)[:,k]) for k in range(M.reshape(len(hmr['t']),-1).shape[1])],1); AH=S(ip(hmr['A'])); w=ip(hmr['W']).reshape(-1,3,3); x=w[:,:,0]/np.linalg.norm(w[:,:,0],axis=1,keepdims=True); y=w[:,:,1]-(w[:,:,1]*x).sum(1,keepdims=True)*x; y/=np.linalg.norm(y,axis=1,keepdims=True); RH=S(np.stack([x,y,np.cross(x,y)*(-1 if LEFT else 1)],-1)); WA=S([.6,.6,.6,1,1]+[1.]*8+[2.2]*8); TH=S(ip(hmr['P'][:,0]))
    if FIX:
        from geom import GRID,MIDDLE,END,SZ; import geom
        GF=torch.stack([S(geom.leaned(k,[[geom.W['edge'][k]-(1-u)*(geom.W['edge'][k]-.0225*SZ/.99*(.95 if k else 1.)),v*geom.W['W'][k]/2*2,geom.Z[k]] for u,v in zip(gx.tolist(),gy.tolist())])) for k in range(3)]); CF=torch.stack(list(END)); NF=torch.stack([S(geom.leaned(k,[[.02,0,geom.Z[k]+.01]])[0]-geom.leaned(k,[[.02,0,geom.Z[k]]])[0])*100 for k in range(3)])
    PR=tuple(torch.tensor(np.array(q),dtype=torch.long if k<2 else torch.float32) for k,q in enumerate(zip(*press(T)))) if press else None
    def model(r,tr,an,sc,pk):
        J,_,fr=fk(an,torch.exp(sc)*scale0,1.); R=six(r)*(S([1.,1.,-1.]) if LEFT else 1.); global PADS; pf_=torch.stack([q[0]+torch.einsum('tij,j->ti',q[1],S([TIPX[k,0]*.86,0,-.0065])) for k,q in enumerate(fr)],1); PADS=torch.einsum('tij,tkj->tki',R,pf_)+tr[:,None]; X=torch.einsum('tij,tkj->tki',R,J)+tr[:,None]; ed=ED0+pk[:3]; wi=WI0+pk[3:6]; ti=TI0+pk[6:9]*50; PZ=PZ0+pk[15:18]; ro=pk[9:12]*50; ya=pk[12:15]*50; spin=lambda v,f=None:(lambda x,y,z:torch.stack([x,y*ro.cos().view(sh(v))-z*ro.sin().view(sh(v)),y*ro.sin().view(sh(v))+z*ro.cos().view(sh(v))],-1))(*(lambda x,y,z:(tipx.view(sh(v))+(x-tipx.view(sh(v)))*ya.cos().view(sh(v))-y*ya.sin().view(sh(v)),(x-tipx.view(sh(v)))*ya.sin().view(sh(v))+y*ya.cos().view(sh(v)),z))(v[...,0],v[...,1],v[...,2])); BASE=ed-LEN      # ti: how much the plate leans from the pad towards the nail, its base held off by the ring
        fp=torch.stack([q[0] for q in fr[:3]],1); fR=torch.stack([q[1] for q in fr[:3]],1)      # last bone of thumb, index, middle
        dt=tipx-BASE; c=torch.stack([tipx+(LEN-.002-dt)*ti.cos(),SG*(wi/2-.0015),PZ+(LEN-.002-dt)*ti.sin()],-1); c=spin(c) if not FIX else CF; K=fp+torch.einsum('tfij,fj->tfi',fR,c); Y=torch.einsum('tij,tkj->tki',R,K)+tr[:,None]
        al=(ed-tipx)[:,None]*(gx*1.12-.12); g=torch.stack([tipx[:,None]+al*ti.cos()[:,None],wi[:,None]*gy,PZ[:,None]+al*ti.sin()[:,None]],-1); g=spin(g) if not FIX else GF; GQ=fp[:,:,None]+torch.einsum('tfij,fkj->tfki',fR,g); GQ=torch.einsum('tij,tfkj->tfki',R,GQ)+tr[:,None,None]
        if FIX: return R,X,Y,GQ,torch.einsum('tij,tfj->tfi',R,torch.einsum('tfij,fj->tfi',fR,NF)),setr(R,fp,fR,tr,pk)
        global RINGC; RINGC=torch.einsum('tij,tkj->tki',R,fp+torch.einsum('tfij,fj->tfi',fR,torch.stack([S([.0155,.0135,.0150])+pk[18:21],torch.zeros(3),torch.full((3,),.0005)],1)))+tr[:,None]
        PN=torch.einsum('tfij,fj->tfi',fR,(lambda q:torch.stack([q[:,0],q[:,1]*ro.cos()-q[:,2]*ro.sin(),q[:,1]*ro.sin()+q[:,2]*ro.cos()],-1))(torch.stack([-ti.sin(),0*ti,ti.cos()],-1))); return R,X,Y,GQ,torch.einsum('tij,tfj->tfi',R,PN)
    def setr(R,fp,fR,tr,pk): globals()['RINGC']=torch.einsum('tij,tkj->tki',R,fp+torch.einsum('tfij,fj->tfi',fR,torch.stack([S([.0155,.0115,.0142])+pk[18:21]*.3,torch.zeros(3),torch.full((3,),.0005)],1)))+tr[:,None]
    def uvs(X,i=None): q=torch.einsum('tij,tkj->tki',RC if i is None else RC[i],X)+(tc if i is None else tc[i])[:,None]; return S([W/2,H/2])+f*q[...,:2]/q[...,2:].clamp(min=.05),q[...,2]
    def loss(p,w_sm=1.,full=False):
        r,tr,an,sc,pk=p; R,X,Y,GQ,FR=model(r,tr,an,sc,pk)[:5]; uv,z=uvs(X); e=((uv-P)*(z.detach().clamp(min=.1)/f)[...,None]).norm(dim=-1); hu=torch.where(e<.006,e**2,.012*e-.006**2)
        ac=lambda q:(lambda d:torch.sqrt(d**2+1e-8)-1e-4)(q[2:]-2*q[1:-1]+q[:-2])      # quick strokes are allowed, trembling is not
        L=dict(px=(C*hu).sum()/C.sum()*3e5, lim=((an-hi).clamp(min=0)**2+(lo-an).clamp(min=0)**2).mean()*400, pri=((an-mid)**2).mean()*.7+(an[:,6::4]**2).mean()*2+(an[:,1:3]**2).mean()*.6, dip=((an[:,8::4]-.55*an[:,7::4])**2).mean()*1.5, pair=((an[:,17:]-an[:,13:17]-S([0,-.06,0,0]))**2).mean()*1.4+((an[:,[13,15,16]]-an[:,[9,11,12]]+S([.06,0,0]))**2).mean()*(.8 if LEFT else 1.6),
            sm=w_sm*(ac(an).mean()*4+ac(r).mean()*6+ac(tr).mean()*250+((an[1:]-an[:-1])**2).mean()*8+((r[1:]-r[:-1])**2).mean()*10+((tr[1:]-tr[:-1])**2).mean()*2e3), sc=sc**2*900, pick=(pk**2*S([1,1,1,4,4,4.,.7,.7,.7]+([.25]*3+[.5]*3 if ROLL else [1e4]*6)+[2.]*3+[.15]*3)).sum()*2e4*S(1.), dep=((X[:,0,0]-.115).abs()-.07).clamp(min=0).pow(2).mean()*3e3 if not LEFT and surf is None else 0*tr.sum())
        L['solid']=(solid(GQ,.0009).pow(2).sum((1,2)).mean()*6e4+solid(X[:,[4,8,12,16,20]],.0065).pow(2).sum(1).mean()*1.5e5+solid(X[:,[3,7,11,15,19]],.008).pow(2).sum(1).mean()*1.5e5); deep=torch.cat([solid(GQ,.0009).flatten(1),solid(X[:,[4,8,12,16,20]],.0065)],1).max().detach()*1000; L['deep']=0*deep+0.; L['deep']=torch.tensor(0.); globals()['DEEP']=float(deep)
        if idx and GATE.any():
            q=GQ[pi,pf]; u2,z2=uvs(q,pi); mm=(z2.detach().mean(1)/f)[:,None]*1000; d=torch.cdist(pp,u2); hub=lambda x:torch.where(x<3,x**2,6*x-9)
            pw=hub((d.min(2).values*mm-1.1).clamp(min=0)).mean(1)+.6*hub((d.min(1).values*mm-1.1).clamp(min=0)).mean(1); globals()['PW']=pw.detach(); L['plate']=plate_w*sum((pw*GATE)[pf==k].sum()/GATE[pf==k].sum()*w for k,w in ((0,1.),(1,.5),(2,.5)) if GATE[pf==k].any())/2*1.5
        if not LEFT:      # ring and little finger lie on the strings, not in them; while the thumb plays, the ring finger rests there
            q=PADS[:,3:]; h=q[...,2]-(string_top(q[...,1])+.0005); L['rest']=(-h).clamp(min=0).pow(2).mean()*3e4+(h[:,0].clamp(min=0).clamp(max=.05).pow(2).mean()*rest*1.5e3 if rest else 0.)
        if AH is not None:
            for k in ('pri','dip','pair'): L[k]=L[k]*.04
            L['hmr']=((an-AH)**2*WA).mean()*16; L['ori']=((R-RH)**2).sum((1,2)).mean()*2.5; L['palm']=0*tr.sum()
        if RG: q=RINGC[rgi,rgf]; u2,z2=uvs(q[:,None],rgi); e2=((u2[:,0]-rgp)*(z2.detach()[:,0]/f)[:,None]).norm(dim=-1)*1000; L['ring']=torch.where(e2<4,e2**2,8*e2-16).mean()*.12
        if surf is not None:
            m_=torch.tensor([bool(surf[1](t_)) for t_ in T]); y_=Y[m_][:,list(surf[0])].reshape(-1,3); xs=y_[:,0].detach(); YS=S(KOTO[:,0])[None]+S(KOTO[:,2])[None]*(xs[:,None]-.09); ZS_=S(KOTO[:,1])[None]+S(KOTO[:,3])[None]*(xs[:,None]-.09); k_=torch.searchsorted(YS.contiguous(),y_[:,1:2].detach().contiguous()).clamp(1,12)[:,0]; i_=torch.arange(len(k_)); w_=((y_[:,1]-YS[i_,k_-1])/(YS[i_,k_]-YS[i_,k_-1])).clamp(0,1); L['surf']=((y_[:,2]-(ZS_[i_,k_-1]*(1-w_)+ZS_[i_,k_]*w_))**2).mean()*4e4+((y_[:,1].abs()-.108).clamp(min=0)**2).mean()*4e4
        L['inside']=sum(((z-FLESH).clamp(min=0)**2).sum(1).mean() for z in inside(X,GQ,LEFT,R))*(1.2e5 if w_sm==1. else 2e4)
        L['along']=(FR[:,0,0]**2).mean()*(0. if LEFT else 4)
        if press:      # fingers of the left hand on their string: (picture, finger, string, half tones, 0 not yet on it / 1 on it)
            i_,f_,a_,b_,h_,on_=PR; p_=PADS[i_,f_]; u=((p_[:,0]-a_[:,0])/(b_[:,0]-a_[:,0])).clamp(0,1)[:,None]; q_=a_+(b_-a_)*u; dz=p_[:,2]-(q_[:,2]-h_); L['press']=(on_*((p_[:,1]-q_[:,1])**2+dz**2)+(1-on_)*.3*(-dz).clamp(min=0)**2).mean()*2e5
        L['palm']=(.2-R[:,2,2]).clamp(min=0).pow(2).mean()*4
        if evi:
            q=[]
            for i,fi,s in evi:
                a_,b_=S(real(s,.09)),S(real(s,.26)); u=(b_-a_)/(b_-a_).norm(); d=Y[i,fi]-a_; q.append((d-(d@u)*u).norm()**2+.3*((d@u)-.05).abs().sub(.04).clamp(min=0)**2)
            L['con']=torch.stack(q).mean()*contact_w*(4e5 if FIX else 1e5/3)
        return (sum(L.values()),L,e,X,Y,uv) if full else sum(L.values())
    SOFT=90.
    def gate(p):
        nonlocal GATE,SOFT
        GATE=torch.ones(len(idx)); loss(p); g=1/(1+(PW/SOFT)**2); GATE=g; return g
    ST=([(0,.7,0),(.5,.7,0),(-.5,.7,0),(0,1.2,0),(.3,.2,0)] if side=='right' else [(y,t,0) for y in (0,.5,1.) for t in (.5,1.1)]) if start is None else [(k,None,0) for k in range(len(start))]
    if AH is not None: ST=[(0,None,0)]
    for yaw,tilt,lean in ST:
        R0=Rz(S(-np.pi/2+yaw))@Ry(S(tilt)) if tilt is not None else S(start[yaw]['R']) if start else torch.eye(3); r=torch.cat([R0[:,0],(-R0[:,1] if LEFT and tilt is not None else R0[:,1])]).repeat(n,1).requires_grad_(); tr=(at-(R0@S([.08,0,-.02]))).clone().requires_grad_(); an=(mid if tilt is not None else S(start[yaw]['ang']) if start else mid).repeat(n,1).clone().requires_grad_()
        if AH is not None: r=torch.cat([RH[:,:,0],RH[:,:,1]],1).clone().requires_grad_(); an=AH.clone().requires_grad_(); tr=(at-torch.einsum('tij,j->ti',RH,S([.08,0,-.02]))).clone().requires_grad_()
        sc=S(0.).requires_grad_(); pk=torch.zeros(21).requires_grad_(); p=[r,tr,an,sc,pk]
        op=torch.optim.Adam([dict(params=[r],lr=.03),dict(params=[tr],lr=.004),dict(params=[an],lr=.03),dict(params=[sc],lr=.003),dict(params=[pk],lr=.0003)])
        for i in range(its//4): op.zero_grad(); l=loss(p,.4); l.backward(); op.step()
        l=float(l.detach())
        if best is None or l<best[0]: best=(l,[x.detach().clone() for x in p],(yaw,tilt)); 
    p=[x.requires_grad_() for x in best[1]]; op=torch.optim.Adam([dict(params=[p[0]],lr=.012),dict(params=[p[1]],lr=.002),dict(params=[p[2]],lr=.012),dict(params=[p[3]],lr=.002),dict(params=[p[4]],lr=.0002)]); sch=torch.optim.lr_scheduler.CosineAnnealingLR(op,its)
    for i in range(its):
        if AH is not None and idx and (i==0 or i>=its//5 and i%15==0): SOFT=max(12.,90.*(1-i/(its*.8))); GATE=torch.zeros(len(idx)) if i==0 else gate(p)      # first without the plates; then only those that lie where the hand can have them: a pale fingertip is no pick
        op.zero_grad(); l=loss(p); l.backward(); op.step(); sch.step()
    l,L,e,X,Y,uv=loss(p,full=True); pk=p[4].detach(); g=C>.3
    if verbose: print(v,a,b,'frames',n,'start',best[2],'loss',round(float(l.detach()),2),{k:round(float(x.detach()),2) for k,x in L.items()},'| off: median',round(float(e[g].median()*1000),1),'mm, 90%',round(float(e[g].quantile(.9)*1000),1),'| size',round(float(p[3].detach().exp())*scale0,3),'picks mm: edge',((ED0+pk[:3])*1000).numpy().round(1),'wide',((WI0+pk[3:6])*1000).numpy().round(1),'tilt',((TI0+pk[6:9]*50)*57.3).numpy().round(0),'roll',(pk[9:12]*50*57.3).numpy().round(0),'turn',(pk[12:15]*50*57.3).numpy().round(0),'off the finger mm',((PZ0+pk[15:18])*1000).numpy().round(1),'ring at mm',((S([.0155,.0135,.0150])+pk[18:21])*1000).numpy().round(1),'plate',round(float(L.get('plate',S(0.)).detach()),2),'by finger mm2',[round(float(PW[pf==k].median()),1) if idx and (pf==k).any() else None for k in range(3)],'plates seen',len(idx),'kept',int(GATE.sum()),'| deepest in the wood or bridge mm',round(DEEP,2))
    R=(six(p[0])*(S([1.,1.,-1.]) if LEFT else 1.)).detach().numpy(); return dict(plates=uvs(model(*p)[3].flatten(1,2))[0].detach().numpy().round(1).reshape(n,3,-1,2).tolist() if idx else None,side=side,pads=PADS.detach().tolist(),id=v,t=T.tolist(),R=R.tolist(),T=p[1].detach().tolist(),ang=p[2].detach().tolist(),scale=float(p[3].detach().exp())*scale0,cam=CM[n//2].tolist(),cams=[[float(t),c.tolist()] for t,c in zip(T[::6],CM[::6])],X=X.detach().tolist(),Y=Y.detach().tolist(),uv=uv.detach().tolist(),ev=[list(q) for q in ev],edge=(ED0+pk[:3]).tolist(),wide=(WI0+pk[3:6]).tolist(),tilt=(TI0+pk[6:9]*50).tolist(),off=(PZ0+pk[15:18]).tolist(),roll=(pk[9:12]*50).tolist(),turn=(pk[12:15]*50).tolist(),W=W,H=H)
