# Builds the movement of a film from the measured demonstrations and pins every pick tip and fingertip to its string, with the exact shapes the renderer draws.  film.py name ...
import json,sys,time,os,numpy as np,torch
from scipy.spatial.transform import Rotation as Q, Slerp
from scipy.interpolate import PchipInterpolator as Pch
torch.set_num_threads(int(os.environ.get('SZAL','3')))
from geom import *; from fit_hand import six,bilin,WOOD
OUT='WIKI/tools/animation/movements/'; HZ=60; LAG=.05
HER=np.array(json.load(open('bal5p.json'))['L'])      # where the bridges of the left-hand lesson stand
slope=lambda s:np.arctan2(*(lambda a,b:(b[2]-a[2],b[1]-a[1]))(A[max(0,s-1)],A[min(12,s+1)]))
KH=json.load(open('koto_h3.json')); KH=np.c_[np.full(13,.09)+0*np.array(KH['e']),np.array(KH['K'])]      # the real koto of the lessons: start of every string, slopes
def onreal(s,x): return np.array([x,KH[s,1]+KH[s,3]*(x-.09),KH[s,2]+KH[s,4]*(x-.09)])
def ongame(s,x): a,b=A[int(s)],tip(int(s),L0[int(s)]); u=(x-a[0])/(b[0]-a[0]); return a+(b-a)*u
def frame3(P,s,x):      # directions at a string: along it, across to the next strings, up; P: place of string s at x
    s=float(s); i=int(np.clip(np.floor(s),0,11)); w=s-i; at=lambda q,x_: (1-w)*P(i+0,x_)+w*P(i+1,x_) if q is None else P(q,x_); o=at(None,x); u=at(None,x+.1)-o; u/=np.linalg.norm(u); lo,hi=max(0,int(np.floor(s-.999))),min(12,int(np.ceil(s+.999))); c=P(hi,x)-P(lo,x); c-=(c@u)*u; c/=np.linalg.norm(c); return o,np.stack([u,c,np.cross(u,c)],1)
def arch(s,s2,x=.13):      # what was on string s of the real koto comes to string s2 of the film's koto: to a tenth of a millimetre at the place of the pick, along the string, just as high above its neighbours
    o,F=frame3(onreal,s,x); o2,F2=frame3(ongame,s2,x); M=F2@F.T; return M,o2-M@o
BESIDE={'kor_gyors','kor_hosszu','kor_lanc','huvely','sukui_lassu','sukui_gyors'}      # while the thumb plays, the ring finger lies beside the middle finger, unseen by the camera
def calm(q,n):      # ring and little finger are mostly hidden, and the body model's guess flips now and then: flips of a few pictures go, and beside the middle finger means about as bent as that
    from scipy.ndimage import median_filter as mf, gaussian_filter1d as gf
    a=q['ang'].copy(); hz=1/np.median(np.diff(q['t'])); w=max(3,int(round(.24*hz))|1); a[:,13:21]=gf(mf(a[:,13:21],(w,1),mode='nearest'),.03*hz,axis=0,mode='nearest')
    if n in BESIDE:
        m=gf(a[:,9:13],.03*hz,axis=0,mode='nearest'); D=np.radians([[-22,6],[-14,4],[-22,8],[-18,8]])
        for k in range(4): a[:,13+k]=m[:,k]+np.clip(a[:,13+k]-m[:,k],*D[k])
        D=np.radians([[-26,4],[-16,4],[-14,8],[-12,8]])
        for k in range(4): a[:,17+k]=a[:,13+k]+np.clip(a[:,17+k]-a[:,13+k],*D[k])
    q['ang']=a
TAKE={}; RAW=bool(os.environ.get('RAW'))
def take(n):
    if n not in TAKE:
        TAKE[n]=load(n)
        if n in ('waren_b','chirashi'):      # a hand that shoots across the picture is a blur: single pictures that jump out are left out
            from scipy.ndimage import median_filter as mf; q=TAKE[n]; q['T']=mf(q['T'],(5,1)); q['ang']=mf(q['ang'],(5,1)); R_=mf(q['R'],(5,1,1)); x=R_[:,:,0]/np.linalg.norm(R_[:,:,0],axis=1,keepdims=True); y=R_[:,:,1]-(R_[:,:,1]*x).sum(1,keepdims=True)*x; y/=np.linalg.norm(y,axis=1,keepdims=True); q['R']=np.stack([x,y,np.cross(x,y)],-1)
        calm(TAKE[n],n); c=f'nyom_k/{n}.npz'
        if RAW: pass
        elif os.path.exists(c) and os.path.getmtime(c)>os.path.getmtime(f'nyom/{n}.json'): TAKE[n].update(dict(np.load(c)))
        else: z,rep=untangle(TAKE[n]); TAKE[n].update(z); os.makedirs('nyom_k',exist_ok=True); np.savez(c,**z); print('untangled',n,rep,flush=True)
    return TAKE[n]
KB=json.load(open('koto_b.json')); SB_,BB_,EB_=[np.array(KB[k]) for k in 'SBE']
def onher(s,x): s=int(s); a,b=(SB_[s],BB_[s]) if x<BB_[s][0] else (BB_[s],EB_[s]); return a+(b-a)*(x-a[0])/(b[0]-a[0])
def ongame2(s,x): s=int(s); T=tip(s,L0[s]); a,b=(A[s],T) if x<T[0] else (T,Bb[s]); return a+(b-a)*(x-a[0])/(b[0]-a[0])
def beside(s,s2,d=.17):      # left of the bridge: what was d behind the bridge of string s lies d behind the bridge of string s2
    x,x2=BB_[s][0]+d,tip(s2,L0[s2])[0]+d; o,F=frame3(onher,s,x); o2,F2=frame3(ongame2,s2,x2); M=F2@F.T; return M,o2-M@o
def herright(s,s2,x=.16): o,F=frame3(onher,s,x); o2,F2=frame3(ongame2,s2,x); M=F2@F.T; return M,o2-M@o
def pose(n,u,s,s2,g):      # the pose of a take at its times u, brought from string s to s2 (0..12; s2 may lie between two strings, or be one for every time)
    q=take(n); t=q['t']; left=q['side']=='left'; fl=np.array([1,1,-1]) if left else np.ones(3); u=np.clip(u,t[0],t[-1]); R=Slerp(t,Q.from_matrix(q['R']*fl))(u).as_matrix()*fl; T=Pch(t,q['T'])(u); a=Pch(t,q['ang'])(u); kind=g.get('koto') or ('beside' if left else 'real'); f=dict(beside=beside,real=arch,her=herright)[kind]
    if np.ndim(s2)==0: M,v=f(s,int(s2)) if kind=='beside' else f(s,s2); M=np.repeat(M[None],len(u),0); v=np.repeat(v[None],len(u),0)
    else: Z=[f(s,z) for z in s2]; M=np.stack([z[0] for z in Z]); v=np.stack([z[1] for z in Z])
    return np.einsum('tij,tjk->tik',M,R),np.einsum('tij,tj->ti',M,T)+v,a
def tip_x(n,f,on): q=take(n); i=int(np.argmin(abs(q['t']-on))); return hand(S(q['R'][i:i+1]),S(q['T'][i:i+1]),S(q['ang'][i:i+1]))[1][0,f,0].item()
def compose(segs,N,side):      # a piece: n take; w [(film time, take time), ...]; s its string there, s2 in the film (or path [(film time, string)]); dz [(film time, metres up)]; hely: pick so far from the start of the string
    t=np.arange(N)/HZ; R=np.zeros((N,3,3)); T=np.zeros((N,3)); a=np.zeros((N,21)); fl=np.array([1,1,-1]) if side=='left' else np.ones(3); segs=sorted(segs,key=lambda g:g['w'][0][0]); on=np.full(N,-1)
    for k,g in enumerate(segs):
        W=np.array(g['w'],float); i=np.where((t>=W[0,0]-1e-9)&(t<=W[-1,0]+1e-9))[0]
        if not len(i): continue
        u=np.interp(t[i],W[:,0],W[:,1]) if len(W)<3 else Pch(W[:,0],W[:,1])(t[i]); s2=Pch(*np.array(g['path'],float).T)(np.clip(t[i],g['path'][0][0],g['path'][-1][0]))-1 if g.get('path') else g['s2']-1; r,p,q=pose(g['n'],u,g['s']-1,s2,g)
        if side=='right' and not g.get('szabad'):      # the lessons look along the strings: how far from the bone the hand plays is hardly seen, and a real hand keeps it. The tip plays 4 cm from the bone, or where the film says
            q0=take(g['n']); f_=g.get('f',0); X0=np.interp(g['at'],q0['t'],q0['T'][:,0]); dx_=q0['T'][:,0]-X0; p[:,0]-=.75*np.interp(u,q0['t'],dx_); p=p+[(g['hely'] if g.get('hely') is not None else .04)+.09-tip_x(g['n'],f_,g['at']),0,0]
        if g.get('dx'): p=p+[g['dx'],0,0]
        if g.get('dz'): D=np.array(g['dz'],float); p=p+np.stack([0*t[i],0*t[i],Pch(D[:,0],D[:,1])(np.clip(t[i],D[0,0],D[-1,0]))],1)
        if g.get('xz'): D=np.array(g['xz'],float); p=p+np.stack([Pch(D[:,0],D[:,1])(np.clip(t[i],D[0,0],D[-1,0])),0*t[i],0*t[i]],1)      # along the strings
        w=np.ones(len(i))
        if k and (on[i]>=0).any(): o=on[i]>=0; x=np.linspace(0,1,o.sum()+2)[1:-1]; w[o]=x*x*x*(10-15*x+6*x*x)
        for j,z in enumerate(i):
            if w[j]>=1: R[z],T[z],a[z]=r[j],p[j],q[j]
            else: R[z]=Slerp([0,1],Q.from_matrix(np.stack([R[z]*fl,r[j]*fl])))(w[j]).as_matrix()*fl; T[z]+=w[j]*(p[j]-T[z]); a[z]+=w[j]*(q[j]-a[z])
        on[i]=k
    k=np.where(on>=0)[0]; R[:k[0]],T[:k[0]],a[:k[0]]=R[k[0]],T[k[0]],a[k[0]]; R[k[-1]+1:],T[k[-1]+1:],a[k[-1]+1:]=R[k[-1]],T[k[-1]],a[k[-1]]; z=k[0]
    while z<k[-1]:      # the ways between them
        if on[z+1]>=0: z+=1; continue
        y=z+1
        while on[y]<0: y+=1
        n=y-z; x=np.arange(1,n)/n; w=x*x*x*(10-15*x+6*x*x); R[z+1:y]=Slerp([0,1],Q.from_matrix(np.stack([R[z]*fl,R[y]*fl])))(w).as_matrix()*fl; h=segs[on[y]].get('lift',min(.022,.004+.25*np.linalg.norm(T[y]-T[z]))); T[z+1:y]=T[z]+w[:,None]*(T[y]-T[z])+np.stack([0*x,0*x,h*16*x**2*(1-x)**2],1); a[z+1:y]=a[z]+w[:,None]*(a[y]-a[z]); z=y
    return R,T,a
def press_depth(semis,s,x): b=L0[s]+.09; l=(x-tip(s,L0[s])[0]).clamp(min=.02); m=(1.59-x-.02).clamp(min=.05); d=(2*1.5*147*(2**(semis.clamp(min=0)/6)-1)/(1e10*np.pi*.0011**2/4)/(1/l+1/m)).sqrt(); return d
from overlap import *
def turn(v): th=(v**2).sum(-1,keepdim=True).add(1e-12).sqrt()[...,None]; o=0*v[:,0]; K=torch.stack([torch.stack([o,-v[:,2],v[:,1]],-1),torch.stack([v[:,2],o,-v[:,0]],-1),torch.stack([-v[:,1],v[:,0],o],-1)],1); return torch.eye(3)+K*(torch.sin(th)/th)+K@K*((1-torch.cos(th))/th**2)
def untangle(q,its=420):      # a measured take in which nothing is inside another: hidden fingers are only guessed by the body model. The picks (left: the fingertips) stay where they were measured, the wrist gives way a little, the bare fingers make room
    R0,T0,A0=S(q['R']),S(q['T']),S(q['ang']); left=q['side']=='left'; N=len(A0); da,dr,dt=[torch.zeros(N,k,requires_grad=True) for k in (21,3,3)]; J0,Y0,_,_,_=hand(R0,T0,A0); op=torch.optim.Adam([dict(params=[da],lr=.02),dict(params=[dr],lr=.01),dict(params=[dt],lr=.001)]); sch=torch.optim.lr_scheduler.CosineAnnealingLR(op,its); lo,hi=limits(left); wt=S([1.6]*5+[1.6,.6,1.6,1.6]*2+[1.5,.3,1.2,1.2]*2)
    tips=[8,12,16,4] if left else None; sm=lambda v,p,k:((v[1:]-v[:-1])**2).mean()*p+((v[2:]-2*v[1:-1]+v[:-2])**2).mean()*k
    for n in range(its):
        a=A0+da; R=turn(dr)@R0; T=T0+dt; J,Y,PD,G,X=hand(R,T,a); L=sum(((z-FLESH).clamp(min=0)**2).sum(1).mean() for z in inside(J,G,left,R))*4e5+((da**2)*wt).mean()*8+sm(da,160,300)+(dr**2).mean()*30+sm(dr,200,400)+(dt**2).mean()*3e4+sm(dt,2e5,4e5)+(((a-hi).clamp(min=0)**2)+((lo-a).clamp(min=0)**2)).mean()*200
        L=L+(((J[:,tips]-J0[:,tips]) if left else (Y-Y0))**2).sum(-1).mean()*2e4
        op.zero_grad(); L.backward(); op.step(); sch.step()
    with torch.no_grad(): a=A0+da; R=turn(dr)@R0; T=T0+dt; J,Y,_,G,_=hand(R,T,a); w=torch.stack([z.max(1).values for z in inside(J,G,left,R)]).max(0).values; mv=1000*((Y-Y0) if not left else (J-J0)[:,tips[:3]]).norm(dim=-1)
    return dict(ang=a.numpy(),R=R.numpy(),T=T.numpy()),dict(still_mm=round(1000*float(w.max()),1),tips_moved_mm=[round(float(mv.median()),2),round(float(mv.quantile(.95)),1),round(float(mv.max()),1)],turned_deg=round(57.3*float(da.detach().abs().max())),hand_deg=round(57.3*float(dr.detach().norm(dim=1).max())))
def polish(R0,T0,A0,side,ev=(),rub=(),press=(),bare=(),its=420,name=''):
    # ev: (finger, string, time, direction of the pick over the string); rub: (finger, string, t0, t1); press: (string, fingers, function of time giving half tones, or None where the hand is free)
    LEFT=side=='left'; N=len(T0); t=np.arange(N)/HZ; R0,T0,A0=S(R0),S(T0),S(A0); f3=S([1.,1.,-1.]) if LEFT else S([1.,1.,1.]); dr=torch.zeros(N,3,requires_grad=True); dt=torch.zeros(N,3,requires_grad=True); da=torch.zeros(N,21,requires_grad=True)
    def rot(v): th=(v**2).sum(-1,keepdim=True).add(1e-12).sqrt()[...,None]; K=torch.zeros(N,3,3); K=torch.stack([torch.stack([0*v[:,0],-v[:,2],v[:,1]],-1),torch.stack([v[:,2],0*v[:,0],-v[:,0]],-1),torch.stack([-v[:,1],v[:,0],0*v[:,0]],-1)],1); return torch.eye(3)+K*(torch.sin(th)/th)+K@K*((1-torch.cos(th))/th**2)
    con=[]
    for f,s,te,d in ev:
        for off,dy,dz in ((-.035,-.0012,-.0010),(-.0175,-.0008,-.0013),(0.,0.,-.0012),(.0175,.0016,-.0004)): 
            if off and any(q[0]==f and abs(q[2]-te)>1e-6 and (q[2]-te)*off>0 and abs(off)>.4*abs(q[2]-te) for q in ev): continue      # the next string is already near
            k=(te+off)*HZ; i=int(np.floor(k)); u=k-i
            if 0<=i<N-1: con.append((i,u,f,s-1,d*dy,dz if dz is not None else 9.))
    for f,s,a,b in rub:
        if round(a*HZ)==round(b*HZ): con+=[(max(0,round(a*HZ)-1),0.,f,s-1,-.0025,9.),(round(a*HZ)+1,0.,f,s-1,.0025,9.)]
        for i in range(max(0,round(a*HZ)),min(N-1,round(b*HZ)+1)): con.append((i,0.,f,s-1,0.,.0004))
    if con: ci,cu,cf,cs,cy,cz=[torch.tensor(np.array(q),dtype=torch.long if k in (0,2,3) else torch.float32) for k,q in enumerate(zip(*con))]
    pr=[]
    for s,fs,h in press:
        for i in range(N):
            v=h(float(t[i]))
            if v is not None: pr+=[(i,f,s-1,v[0],v[1]) for f in fs]
    for f,s,te in bare:      # a bare finger that plucks: its pad on the string until the sound
        for off in (-.05,-.0333,-.0167,0.): i=int(round((te+off)*HZ)); pr.append((i,f,s-1,0.,1.)) if 0<=i<N else None
    if pr: pi,pf,ps,ph,pw=[torch.tensor(np.array(q),dtype=torch.long if k<3 else torch.float32) for k,q in enumerate(zip(*pr))]
    want={(f,s) for f,s,_,_ in ev}|{(f,s) for f,s,_,_ in rub}; bad=None; keep_=[]
    def state(): a=A0+da; R=rot(dr)@R0; T=T0+dt; return R,T,a,*hand(R,T,a)
    def unwanted(Y):      # a pick may only pass a string where it plucks it: elsewhere it goes over it
        out=[]
        for tc,f,s,d,z in crossings(Y.detach().numpy(),t,air=.0012):
            if any(f==q[0] and s==q[1] and abs(tc-q[2])<.05 and d==('+' if q[3]>0 else '-') for q in ev) or any(f==q[0] and abs(s-q[1])<2 and q[2]-.05<tc<q[3]+.05 for q in rub): continue
            i=int(tc*HZ); out+=[(i,f,s-1),(i+1,f,s-1)]
        return out
    def ways(Y):      # what to do about them: an idle finger that hangs between two strings and only strays a little stays in its gap; one that really goes elsewhere lifts over the string
        y=Y.detach().numpy(); up=[]; stay={}; seen=set()
        for i,f,s in unwanted(Y)[::2]:
            p=np.stack([ongame(s,v) for v in y[:,f,0]]); d=y[:,f,1]-p[:,1]; low=y[:,f,2]-p[:,2]<.0012; sg=np.sign(d[max(0,i-1)]) or 1.; j=i+1
            while j<N and d[j]*sg<=0 and j-i<75: j+=1
            back=j<N and j-i<75; far=np.abs(d[i+1:j]).max() if j>i+1 else 0.
            k=i
            while k>0 and d[k]*sg>0 and i-k<75: k-=1
            far2=np.abs(d[k+1:i+1]).max() if i>k else 0.; back2=k>0 and i-k<75
            if back and far<.009: stay.update({(z,f,s):sg for z in range(i+1,j) if low[z]})
            elif back2 and far2<.009: stay.update({(z,f,s):-sg for z in range(k+1,i+1) if low[z]})
            else: up+=[(i,f,s),(i+1,f,s)]
        return up,[(z,f,s,g) for (z,f,s),g in stay.items()]
    def exact_pads():      # every fingertip that holds or touches a string lies on it in every picture
        if not pr: return
        g=pw>.5; ii,ff,ss,hh=pi[g],pf[g],ps[g],ph[g]; X0=state()[5].detach()[...,0]      # along its string every fingertip stays where it was: side by side
        for rnd in range(26):
            push=torch.zeros(N,3); np_=torch.zeros(N); add=torch.zeros(N,21); wt=torch.zeros(N,21); worst=0.; R,T,a,J,Y,PD,G,X=state(); R,T=R.detach(),T.detach()
            for f in sorted(set(ff.tolist())):
                m=ff==f; i=ii[m]; aa=a.detach()[i].clone().requires_grad_(); y=hand(R[i],T[i],aa)[2][:,f]; q=string_at(ss[m],y[:,0]); d=press_depth_t(hh[m],ss[m],y[:,0].detach()); e=torch.stack([y[:,1]-q[:,1],y[:,2]-(q[:,2]-d),.4*(y[:,0]-X0[i,f])],1); push[i,1]-=e.detach()[:,0]; push[i,2]-=e.detach()[:,1]; np_[i]+=1; worst=max(worst,float(e.detach()[:,:2].norm(dim=1).max())*1000); own=list(range(0,5)) if f==0 else list(range(5+4*(f-1),9+4*(f-1)))
                g_=torch.stack([torch.autograd.grad(e[:,z].sum(),aa,retain_graph=True)[0][:,own] for z in (0,1,2)],1); W_=S([1.,.5,.4,1.,1.] if f==0 else [1.,.6,1.,.6]); M_=(g_*W_)@g_.transpose(1,2)+S([1e-9,1e-9,3e-7]).diag(); x=-(W_[None,:,None]*g_.transpose(1,2))@torch.linalg.solve(M_,e.detach()[...,None]); x=x[...,0].clamp(-.2,.2)
                full=torch.zeros(N,len(own)); full[i]=x; have=np.zeros(N,bool); have[i.numpy()]=True; idx=np.where(have)[0]
                for z in np.where(~have)[0]:
                    k=idx[np.argmin(np.abs(idx-z))]; w=np.cos(np.pi/2*min(1.,abs(z-k)/7.))**2; full[z]=full[k]*w
                add[:,own]+=full
            have=np.where(np_.numpy()>0)[0]; push[have]/=np_[have][:,None]
            for z in np.where(np_.numpy()==0)[0]: k=have[np.argmin(np.abs(have-z))]; push[z]=push[k]*np.cos(np.pi/2*min(1.,abs(z-k)/9.))**2
            with torch.no_grad(): da.add_(add*(.8 if rnd%2 else .5)); dt.add_(push*(.0 if rnd>20 else .5) if worst>.15 else 0*push)      # the wrist gives way too, where the fingers alone do not reach
            if worst<.02: break
    EVX=list(ev)+[(f,s,i/HZ,1) for f,s,a_,b_ in rub for i in range(max(1,round(a_*HZ)),min(N-3,round(b_*HZ))+1)]
    def exact():      # the last tenths: at the moment of the sound the tip lies on its string, by the smallest turn of that finger's own joints
        own=lambda f:list(range(0,5)) if f==0 else list(range(5+4*(f-1),9+4*(f-1)))
        for rnd in range(30):
            worst=0.; R,T,a,J,Y,PD,G,X=state(); add=torch.zeros_like(da)
            for f,s,te,d in EVX:
                k=te*HZ; i=int(np.floor(k+1e-6)); u=max(0.,k-i)
                if not 1<=i<N-2: continue
                fr=[i,i+1]; aa=a.detach()[fr].clone().requires_grad_(); RR,TT=R.detach()[fr],T.detach()[fr]; y=hand(RR,TT,aa)[1][:,f]; y=y[0]*(1-u)+y[1]*u; q=string_at(torch.tensor([s-1]),y[None,0])[0]; e=torch.stack([y[1]-q[1],y[2]-q[2]+.0003]); worst=max(worst,float(e.detach().norm())*1000)
                g=torch.stack([torch.autograd.grad(e[z],aa,retain_graph=True)[0].sum(0)[own(f)] for z in (0,1)]); W_=S([1.,.5,.4,1.,1.] if f==0 else [1.,.5,1.,.6]); st=(W_*g.T.T)@g.T+1e-9*torch.eye(2); x=-W_*(g.T@torch.linalg.solve(st,e.detach()))
                near=min([abs(te-q_[2]) for q_ in EVX if q_[0]==f and abs(te-q_[2])>1e-6]+[.2]); h=max(1.02 if rub else 1.6,min(4.5,near*HZ*.85))      # how many pictures long the correction comes and goes
                for z in range(max(0,int(k-h)),min(N,int(k+h)+2)):
                    w=np.cos(np.pi/2*min(1.,abs(z-k)/h))**2; add[z,own(f)]+=(w/max(.2,(1-u)*np.cos(np.pi/2*min(1.,abs(i-k)/h))**2+u*np.cos(np.pi/2*min(1.,abs(i+1-k)/h))**2))*x
            with torch.no_grad(): da.add_(add)
            if worst<.02: break
    STIFF=S([1.6]*5+[.7]*16)
    ac=lambda q:(lambda d:torch.sqrt(d**2+1e-9)-3e-5)(q[2:]-2*q[1:-1]+q[:-2]); op=torch.optim.Adam([dict(params=[dr],lr=.006),dict(params=[dt],lr=.0012),dict(params=[da],lr=.008)]); sch=torch.optim.lr_scheduler.CosineAnnealingLR(op,its)
    for n in range(its+100):
        if n==its:      # exactly onto the strings, then once more everything together from there
            exact(); exact_pads(); op=torch.optim.Adam([dict(params=[dr],lr=.0015),dict(params=[dt],lr=.0003),dict(params=[da],lr=.002)]); sch=torch.optim.lr_scheduler.CosineAnnealingLR(op,100)
        KS=1. if n<its*.4 else 4. if n<its*.65 else 14.      # towards the end nothing may be inside anything any more
        R,T,a,J,Y,PD,G,X=state(); L=((da**2)*STIFF).mean()*6+(dr**2).mean()*110+((dt**2)*S([.25,1.,1.])).mean()*1.3e5+ac(da).mean()*14+ac(dr).mean()*16+ac(dt).mean()*900+((da[1:]-da[:-1])**2).mean()*60+((dr[1:]-dr[:-1])**2).mean()*60+((dt[1:]-dt[:-1])**2).mean()*3e4
        L=L+((a[2:]-2*a[1:-1]+a[:-2]).abs()-.12).clamp(min=0).pow(2).mean()*(400 if n<its*.65 else 2500)+(((T[2:]-2*T[1:-1]+T[:-2]).norm(dim=-1)-.004).clamp(min=0)**2).mean()*2e5      # nothing starts or stops from one picture to the next
        b_=beads(J)[0].flatten(1,2); L=L+solid(b_,RAD.reshape(-1)[None]-.0009).pow(2).sum(1).mean()*1.5e5*KS      # whole fingers stay out of the wood and the end bridge
        lo,hi=limits(LEFT); L=L+(((a-hi).clamp(min=0)**2)+((lo-a).clamp(min=0)**2)).mean()*200*KS
        if con:
            y=Y[ci,cf]*(1-cu)[:,None]+Y[(ci+1).clamp(max=N-1),cf]*cu[:,None]; q=string_at(cs,y[:,0]); e=y[:,1]-q[:,1]-cy; z=torch.where(cz<5,y[:,2]-q[:,2]-cz,0*e); L=L+((e**2+z**2)*2e5).sum()/max(5,N/60)*(1 if n<its*.4 else 4 if n<its*.65 else 10)+(y[:,0]-.131).abs().sub(.022).clamp(min=0).pow(2).mean()*2e4*(0 if rub or FREE else 1)
        if pr:
            y=PD[pi,pf]; q=string_at(ps,y[:,0]); d=press_depth_t(ph,ps,y[:,0].detach()); z=y[:,2]-(q[:,2]-d-.0002); L=L+(pw*((y[:,1]-q[:,1])**2+z**2)).mean()*2.5e5*KS**.8+((1-pw)*(-z).clamp(min=0)**2).mean()*1e5
        L=L+(solid(G,.0004).pow(2).sum((1,2)).mean()*2e5*KS if not LEFT else 0.)+solid(PD,.0004).pow(2).sum(1).mean()*3e5*KS
        L=L+sum(((z-FLESH).clamp(min=0)**2).sum(1).mean() for z in inside(J,G,LEFT,R))*7e5*KS
        if n==its-1 or n==its+99: globals()['VOR']=[round(1000*float(z.max()),1) for z in inside(J,G,LEFT,R)][:5]
        if not LEFT: q=PD[:,3:]; h=q[...,2]-top_t(q[...,0],q[...,1])-.0002; L=L+(-h).clamp(min=0).pow(2).mean()*1.5e5
        if n>=its//4 and n%20==0 and not LEFT: bad,keep_=ways(Y)
        if keep_: ki_,kf_,ks_,kg_=[torch.tensor(q) for q in zip(*keep_)]; y=Y[ki_.clamp(max=N-1),kf_]; q=string_at(ks_,y[:,0]); L=L+((.0011-(y[:,1]-q[:,1])*kg_).clamp(min=0)**2).sum().float()*3e4
        if bad: bi,bf,bs=[torch.tensor(q) for q in zip(*bad)]; y=Y[bi.clamp(max=N-1),bf]; q=string_at(bs,y[:,0]); L=L+((q[:,2]+.0024-y[:,2]).clamp(min=0)**2).sum()*4e4
        op.zero_grad(); L.backward(); op.step(); sch.step()
    exact(); exact_pads()
    with torch.no_grad(): R,T,a,J,Y,PD,G,X=state()
    rep=dict(moved_mm=round(float((dt**2).sum(-1).sqrt().max())*1000,1),bent_deg=round(float(da.detach().abs().max())*57.3,1),turned_deg=round(float((dr.detach()**2).sum(-1).sqrt().max())*57.3,1),deepest_mm=round(1000*float(max(solid(G,0.).max() if not LEFT else 0.,solid(PD,0.).max())),2),other_strings=len(unwanted(Y))//2 if not LEFT else 0)
    C=crossings(Y.numpy(),t,air=.0012); miss=[]; off=[]
    for f,s,te,d in ev:
        c=[q for q in C if q[1]==f and q[2]==s and q[3]==('+' if d>0 else '-') and abs(q[0]-te)<.05]; (off.append(min(abs(q[0]-te) for q in c)*1000) if c else miss.append((f,s,round(te,2))))
    for f,s,te in miss: print('   missed',f,s,te,'crossings near:',[q for q in C if q[1]==f and abs(q[0]-te)<.12],'height over it mm',[round(1000*float(Y[k,f,2]-string_at(torch.tensor([s-1]),Y[k:k+1,f,0])[0,2]),1) for k in range(int(te*HZ)-3,min(N,int(te*HZ)+4))],'beside mm',[round(1000*float(Y[k,f,1]-string_at(torch.tensor([s-1]),Y[k:k+1,f,0])[0,1]),1) for k in range(int(te*HZ)-3,min(N,int(te*HZ)+4))])
    i=int((dt**2).sum(-1).argmax()); rep['moved_at']=round(i/HZ,2)
    z_=[z.max(1).values for z in inside(J,G,LEFT,R)]; w_=torch.stack(z_).max(0).values; k_=int(w_.argmax()); rep['in_each_other_mm']=[round(1000*float(w_.clamp(min=0).max()),1),round(k_/HZ,2),int(torch.stack([z[k_] for z in z_]).argmax()),int((w_>.002).sum())]
    E_=[]
    for f,s,te,d in EVX:
        k=te*HZ; i=int(np.floor(k)); u=k-i
        if i<N-1: y=Y[i,f]*(1-u)+Y[i+1,f]*u; q=string_at(torch.tensor([s-1]),y[None,0])[0]; E_.append(1000*float(torch.stack([y[1]-q[1],y[2]-q[2]+.0003]).norm()))
    rep['bones_in_wood_mm']=round(1000*float(solid(beads(J)[0].flatten(1,2),RAD.reshape(-1)[None]-.0009).max()),1); rep['before_exact']=VOR; rep['jerk_deg']=round(57.3*float((a[2:]-2*a[1:-1]+a[:-2]).abs().max())); rep['tip_from_string_mm']=round(max(E_),3) if E_ else None
    rep.update(plucks=len(ev),missed=miss,latest_ms=round(max(off or [0]),1)); 
    if pr: y=PD[pi,pf]; q=string_at(ps,y[:,0]); d=press_depth_t(ph,ps,y[:,0]); g=pw>.5; rep['fingertip_off_mm']=[round(float(v),2) for v in (1000*torch.sqrt((y[:,1]-q[:,1])**2+(y[:,2]-q[:,2]+d)**2))[g].quantile(S([.5,.95,1.]))] if g.any() else 0
    return R.numpy(),T.numpy(),a.numpy(),rep,(Y.numpy(),PD.numpy(),J.numpy())
SB0=S(np.array([tip(s,L0[s])[0] for s in range(13)])); ZS=S(A)
def press_depth_t(h,s,x): l=(x-SB0[s]).clamp(min=.03); m=(1.57-x).clamp(min=.05); d=(2*1.5*147*(2**(h.clamp(min=0)/6)-1)/(1e10*np.pi*.0011**2/4)/(1/l+1/m)).clamp(min=0).add(1e-12).sqrt(); q=string_at(s,x); return torch.minimum(d,(q[:,2]-bilin(WOOD,x,q[:,1])-.004).clamp(min=.001))
def top_t(x,y):      # how high the strings lie at a place
    u=((y+.105)/.0175).clamp(0,11.999); i=u.detach().floor().long(); w=u-i; a,b=string_at(i,x)[...,2],string_at(i+1,x)[...,2]; return a+(b-a)*w
FREE=False
