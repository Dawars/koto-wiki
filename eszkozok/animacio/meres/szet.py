# fingers, picks and palm of one hand: how deep they are in each other
import json,torch
from fk import S
VT=json.load(open('vastag.json')); FR_=[(0,.45,1),(0,.65,1),(0,.85,2),(1,.17,3),(1,.5,4),(1,.83,5),(2,.17,6),(2,.5,7),(2,.8,8),(2,.97,8)]; RAD=S([[(VT[f][k] or VT[f][k+1] or 9.)*(.80 if u>.9 else 1.)/1000+.0009 for _,u,k in FR_] for f in range(5)])      # the flesh of the fingers as beads along the bones, as thick as the drawn ones
PAL=[(f,u) for f in (1,2,3,4) for u in (.45,.65,.85)]; own_=torch.arange(5).repeat_interleave(len(FR_)); PAIR=(own_[:,None]<own_[None])
def beads(J): b=torch.stack([torch.stack([J[:,1+4*f+k]+(J[:,2+4*f+k]-J[:,1+4*f+k])*u for k,u,_ in FR_],1) for f in range(5)],1); return b,torch.stack([J[:,0]+(J[:,1+4*f]-J[:,0])*u for f,u in PAL],1)
def past(d,r,n):      # d: from the one to the other; r: how near they may come; n: the side on which it belongs: how far it has to go that way to be free, also when it has gone right through
    l=(d*n).sum(-1); p=(d**2).sum(-1)-l**2; return ((r**2-p).clamp(min=1e-12).sqrt()-l)*(p<r**2)
PM=json.load(open('tenyer.json')); PZ,PDi=S(PM['Z'])[None,None],S(PM['D'])[None,None]
def palm(q,r,J,R):      # how deep balls are in the palm: under it they have to come out downwards, at its edge sideways. The palm is as thick as the drawn one
    l=torch.einsum('tji,tkj->tki',R,q-J[:,:1]); nx,ny=PZ.shape[2:]; g=torch.stack([2*(l[...,1]-PM['y0'])/(PM['d']*(ny-1))-1,2*(l[...,0]-PM['x0'])/(PM['d']*(nx-1))-1],-1)[:,None]; sm=lambda M,p:torch.nn.functional.grid_sample(M.expand(len(q),-1,-1,-1),g,align_corners=True,padding_mode=p)[:,0,0]
    z,d=sm(PZ,'border'),sm(PDi,'zeros'); return torch.where(d>.0005,torch.minimum(l[...,2]+r-z,d+.6*r),0*d-.01)
NEAR=(torch.arange(len(FR_))[:,None]-torch.arange(len(FR_))[None]).abs()<=2      # beside each other
def limits(left): return (S([-.5,-.7,-.6,-.35,-.6]+([-.6,-.6,-.2,-.32] if left else [-.45,-.35,-.05,-.1])*4),S([.95,.75,.75,.95,1.15]+([1.6,.6,1.9,1.2] if left else [1.55,.35,1.85,1.15])*4))
def inside(J,G,left,R):      # how deep fingers, picks and palm are in each other, metres: neighbouring fingers (they never change places); fingertips in the palm; the other fingers and the thumb; plates in fingers; plates in each other
    b,pal=beads(J); T_=b.shape[0]; side=R[:,:,1][:,None,None]; down=-R[:,:,2][:,None,None]; out=[]
    for f in (1,2,3): r2=RAD[f][:,None]+RAD[f+1][None]; out.append(torch.where(NEAR,past(b[:,f][:,:,None]-b[:,f+1][:,None],r2,side),r2-torch.cdist(b[:,f],b[:,f+1])).reshape(T_,-1))
    tp=b[:,:,5:].reshape(T_,-1,3); out.append(palm(tp,RAD[:,5:].reshape(-1),J,R)-.0005)
    for f,g in ((0,1),(0,2),(0,3),(0,4),(1,3),(2,4),(1,4)): out.append((RAD[f][:,None]+RAD[g][None]-torch.cdist(b[:,f],b[:,g])).reshape(T_,-1))
    if not left:
        for f in range(3):
            for g in range(5):
                if g==f: continue
                if f and g in (f-1,f+1) and g: out.append(past(G[:,f][:,:,None]-b[:,g][:,None],(RAD[g]+.0009)[None],side*(1. if g>f else -1.)).reshape(T_,-1))
                else: out.append((RAD[g][None]+.0009-torch.cdist(G[:,f],b[:,g])).reshape(T_,-1))
        for f,g in ((0,1),(0,2),(1,2)): out.append((.0021-torch.cdist(G[:,f],G[:,g])).reshape(T_,-1))
    return out
FLESH=.0003      # so much soft skin gives
