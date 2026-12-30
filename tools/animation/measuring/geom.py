# the exact shapes the renderer draws (hand size .99, its picks) and where they meet the strings. Everything in metres, koto coordinates
import json,numpy as np,torch
from fk import fk,S,TIPS
from fit_hand import solid
from kalib import A,Bb,tip,L0
SZ=.99; k=SZ/.92; W0=dict(W=[.0151,.0132,.0137],L=[.0215,.0223,.0216],T=[.0018,.0016,.0016],R=[.0094,.0074,.0077],edge=[.0342,.0303,.0321]); W={q:[x*k for x in v] for q,v in W0.items()}
DOL=[22.,10.5,10.5]; GURUL=[10.,6.,6.]; FORDUL=[7.,1.,1.]; KOZEL=[.00537,.00336,.00313]; HEGY=[.0225,.0187,.0207]; CORNER=[1,-1,-1]      # hand.mjs
def leaned(f,p):      # KEZ.dont
    w,u,v=[np.radians(q[f]) for q in (DOL,FORDUL,GURUL)]; p=np.array(p,float).reshape(-1,3); h=HEGY[f]*k; x=p[:,0]-h; y=p[:,1]; z=p[:,2]+W['R'][f]*.93+W['T'][f]/2; x,z=x*np.cos(w)-z*np.sin(w),x*np.sin(w)+z*np.cos(w); z=z+KOZEL[f]*k-W['R'][f]*.93-W['T'][f]/2
    x,y=x*np.cos(u)-y*np.sin(u),x*np.sin(u)+y*np.cos(u); y,z=y*np.cos(v)-z*np.sin(v),y*np.sin(v)+z*np.cos(v); return np.stack([h+x,y,z],1)
Z=[-(W['R'][f]*.93+W['T'][f]/2) for f in range(3)]
END=[S(leaned(f,[W['edge'][f]-.0015,CORNER[f]*(W['W'][f]/2-.0015),Z[f]])[0]) for f in range(3)]      # the point that plucks: at the end, on the leading corner
MIDDLE=[S(leaned(f,[W['edge'][f]-.0015,0,Z[f]])[0]) for f in range(3)]
GRID=[S(leaned(f,[[W['edge'][f]-u*W['L'][f],v*W['W'][f]/2,Z[f]] for u in (0,.12,.3,.5,.7) for v in (-1,-.5,0,.5,1)])) for f in range(3)]
PAD=[S([TIPS[f,0].item()*SZ*.86,0,-.0065*SZ]) for f in range(5)]
SA,SB=S(A),S(np.array([tip(s,L0[s]) for s in range(13)])); SC=S(Bb)      # strings: end bridge, own bridge, left end
def string_at(s,x):      # points of the strings s at the places x (right of the bridges unless beyond)
    a,b,c=SA[s],SB[s],SC[s]; r=x<=b[...,0]; p,q=torch.where(r[...,None],a,b),torch.where(r[...,None],b,c); u=((x-p[...,0])/(q[...,0]-p[...,0]))[...,None]; return p+(q-p)*u
def hand(R,T,ang):      # joints, contact points of the picks, pads of the five fingers, plates; R with the mirrored third column for a left hand
    J,_,fr=fk(ang,SZ); w=lambda f,c:(lambda v:torch.einsum('tij,tj->ti',R,v)+T)(fr[f][0]+torch.einsum('tij,j->ti',fr[f][1],c)); g=lambda f:(lambda v:torch.einsum('tij,tkj->tki',R,v)+T[:,None])(fr[f][0][:,None]+torch.einsum('tij,kj->tki',fr[f][1],GRID[f]))
    return torch.einsum('tij,tkj->tki',R,J)+T[:,None],torch.stack([w(f,END[f]) for f in range(3)],1),torch.stack([w(f,PAD[f]) for f in range(5)],1),torch.stack([g(f) for f in range(3)],1),torch.stack([torch.einsum('tij,tj->ti',R,fr[f][1][:,:,0]) for f in range(5)],1)
def crossings(Y,t,air=.001):      # every time a contact point goes past a string below it: (time, finger, string 1..13, direction, how deep mm)
    out=[]; Y=np.asarray(Y); t=np.asarray(t); sa,sb=A,np.array([tip(s,L0[s]) for s in range(13)])
    for f in range(Y.shape[1]):
        y=Y[:,f]
        for s in range(13):
            u=(y[:,0]-sa[s,0])/(sb[s,0]-sa[s,0]); q=sa[s]+(sb[s]-sa[s])*u[:,None]; d=y[:,1]-q[:,1]; h=y[:,2]-q[:,2]
            for i in np.where((d[1:]*d[:-1]<0))[0]:
                w=d[i]/(d[i]-d[i+1]); z=h[i]+w*(h[i+1]-h[i])
                if z<air: out.append((round(float(t[i]+w*(t[i+1]-t[i])),3),f,s+1,'+' if d[i+1]>0 else '-',round(-1000*float(z),1)))
    return sorted(out)
def load(n):
    m=json.load(open(f'nyom/{n}.json')); return dict(t=np.array(m['t']),R=np.array(m['R']),T=np.array(m['T']),ang=np.array(m['ang']),side=m.get('side','right'),scale=m['scale'],m=m)
if __name__=='__main__':
    import sys; from onsets import onsets
    for n in sys.argv[1:]:
        q=load(n); J,Y,PD,G,X=hand(S(q['R']),S(q['T']),S(q['ang'])); m=q['m']; ON=[(round(t-.05,2),round(s)) for t,s in onsets(m['id'],q['t'][0],q['t'][-1],k=5)]; print('==',n,round(q['t'][0],2),round(q['t'][-1],2),'sounds (as seen, -50 ms):',ON[:26]); print('   ',' '.join(f"{t:.2f}:{'TIM'[f]}{s}{d}{z:g}" for t,f,s,d,z in crossings(Y.numpy(),q['t'])))
