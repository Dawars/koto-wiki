# does the drawn hand go into itself? Tested on its real skin: a point of the skin that lies inside another finger (winding number of the closed mesh).  self_intersection.py [film[:t0:t1] ...]  EVERY=3
import gzip,struct,json,sys,os,numpy as np,torch
from fk import S,OFF,ROT,Rx,Ry,Rz
OUT='WIKI/tools/animation/movements/'; DEV=os.environ.get('DEV','mps'); SZ=.99
b=gzip.open('WIKI/tools/animation/arm.bin.gz').read(); n=struct.unpack('<I',b[:4])[0]; H=json.loads(b[4:4+n]); p=4+n; N=H['n']; X=[]
for k in range(3): X.append(np.cumsum(np.frombuffer(b[p:p+2*N],'<i2').astype(int))); p+=2*N
V=np.stack(X,1)*H['unit']*SZ; TRI=np.cumsum(np.frombuffer(b[p:p+6*H['tri']],'<i2').astype(int)).reshape(-1,3); p+=6*H['tri']; JJ=np.frombuffer(b[p:p+4*N],np.uint8).reshape(4,N).T.astype(int); p+=4*N; W=np.frombuffer(b[p:p+4*N],np.uint8).reshape(4,N).T/255
if TRI.min()<0 or TRI.max()>=N: sys.exit('triangles read wrongly')
def frames(ang):      # all 16 joints: place and direction, in the directions of the hand
    T=ang.shape[0]; P=[torch.zeros(T,3)]; R_=[torch.eye(3).expand(T,3,3)]
    for f in range(5):
        a=ang[:,:5] if f==0 else ang[:,5+4*(f-1):9+4*(f-1)]; j=1+3*f; q=(OFF[j]*SZ).expand(T,3); R=ROT[j].expand(T,3,3)
        if f==0: R=R@Rz(a[:,1])@Ry(a[:,0])@Rx(a[:,2]); fl=[a[:,3],a[:,4]]
        else: R=R@Rz(a[:,1])@Ry(a[:,0]); fl=[a[:,2],a[:,3]]
        P.append(q); R_.append(R)
        for k in range(2): q=q+(R@(OFF[j+1+k]*SZ)); R=R@ROT[j+1+k]@Ry(fl[k]); P.append(q); R_.append(R)
    return torch.stack(P,1),torch.stack(R_,1)
P0,R0=frames(torch.zeros(1,21)); V_=S(V); J_=torch.tensor(np.where(JJ<16,JJ,0)); W_=S(W/np.maximum(W.sum(1,keepdims=True),1e-6))
loc=torch.einsum('nkji,nkj->nki',R0[0][J_],V_[:,None]-P0[0][J_])
def skin(ang): P,R=frames(ang); return (W_[None,...,None]*(torch.einsum('tnkij,nkj->tnki',R[:,J_],loc)+P[:,J_])).sum(2)
fing=np.where(W.max(1)>.5,np.take_along_axis(JJ,W.argmax(1)[:,None],1)[:,0],-1); part=np.where((fing>=1)&(fing<=15),(fing-1)//3,-1); bone=np.where(part>=0,(fing-1)%3,-1)
far=[i for i in np.where((part>=0)&(bone>=1))[0]]; far=np.array(far)      # the skin of the two outer bones of every finger
keep=np.array([not (JJ[t].min()>15) for t in TRI]); tri=torch.tensor(TRI[keep])
vote=np.array([np.bincount(part[t]+1,minlength=6).argmax()-1 for t in TRI[keep]]); GRP=[torch.tensor(TRI[keep][vote==g]).to(DEV) for g in range(-1,5)]; FAR=torch.tensor(far).to(DEV); PF=part[far]
def check(ang):      # a point of finger f counts when it lies inside the skin of another finger or of the palm; folds of a finger's own skin do not count
    v=skin(ang); out=[]
    for k in range(len(v)):
        x=v[k].to(DEV); q=x[FAR]; best=(0.,'')
        for g,tr in zip(range(-1,5),GRP):
            t=x[tr]; a,b_,c=[t[None,:,i]-q[:,None] for i in range(3)]; la,lb,lc=a.norm(dim=-1),b_.norm(dim=-1),c.norm(dim=-1)
            w=(2*torch.atan2((a*torch.linalg.cross(b_,c)).sum(-1),la*lb*lc+(a*b_).sum(-1)*lc+(b_*c).sum(-1)*la+(c*a).sum(-1)*lb)).sum(1)/(4*np.pi); IN=np.where((w.abs().cpu().numpy()>.5)&(PF!=g))[0]
            if g<0: IN=IN[(bone[far[IN]]==2)|(PF[IN]>0)]
            if not len(IN): continue
            d=torch.cdist(q[torch.tensor(IN).to(DEV)],x[tr.unique()]).min(1).values.cpu().numpy(); z=int(d.argmax())
            if d[z]>best[0]: best=(float(d[z]),'TIMRL'[PF[IN[z]]]+' in '+('palm' if g<0 else 'TIMRL'[g]))
        out.append((round(1000*best[0],1),best[1]))
    return out
if __name__=='__main__':
    every=int(os.environ.get('EVERY','3')); A=sys.argv[1:] or sorted(f[:-5] for f in os.listdir(OUT) if f.endswith('.json'))
    for a in A:
        n,*z=a.split(':'); D=json.load(open(OUT+n+'.json'))
        for side in ('right','left'):
            if side not in D: continue
            ang=S(D[side]['ang']); i=np.arange(0,len(ang),every)
            if z: i=i[(i/60>=float(z[0])-1e-6)&(i/60<=float(z[1])+1e-6)]
            r=check(ang[i]); d=np.array([q[0] for q in r]); k=int(d.argmax()); print(f"{n} {side} deepest {d[k]} mm at {i[k]/60:.2f} s ({r[k][1]}); pictures with more than 1 mm: {(d>1).sum()} of {len(d)}",flush=True)
