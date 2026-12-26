# reads the HMR estimate: angles of our 21 joints, directions of the hand and its joints in koto coordinates
import json,numpy as np
from scipy.spatial.transform import Rotation as Q
B='WORK/'; ROT=np.array(json.load(open(B+'fit/rig.json'))['rot']); J=[42,61,62,63,56,57,58,52,53,54,48,49,50,44,45,46]; TIP=[64,59,55,51,47]; FL=np.diag([1.,-1,-1])
fr=lambda R: np.stack([-R[...,:,0],R[...,:,2],R[...,:,1]],-1)
def load(n,cams=None):
    d=np.load(f'hmr/{n}.npz'); T=len(d['t']); F=FL@fr(d['G'][:,J]); A=np.zeros((T,21)); left=str(d['side'])=='left'
    rel=lambda j,p: np.einsum('ji,tjk->tik',ROT[j],np.einsum('tji,tjk->tik',F[:,p],F[:,j]))
    for g in range(5):
        j=1+3*g; D=rel(j,0); b=np.arcsin(np.clip(-D[:,2,0],-1,1)); s=np.arctan2(D[:,1,0],D[:,0,0]); x=np.arctan2(D[:,2,1],D[:,2,2]); k=[np.arctan2(E[:,0,2],E[:,0,0]) for E in (rel(j+1,j),rel(j+2,j+1))]
        if g==0: A[:,:5]=np.stack([b,s,x,*k],1)
        else: A[:,5+4*(g-1):9+4*(g-1)]=np.stack([b,s,*k],1)
    P=d['J'][:,J+TIP]+d['cam'][:,None]; W=F[:,0].copy()
    if left: P=P*[-1,1,1]; W=np.diag([-1.,1,1])@W
    r=dict(t=d['t'],A=A,P=P,W=W,kp=d['kp'],left=left)
    if cams is not None:
        C=np.stack([np.interp(d['t'],[c[0] for c in cams],[c[1][k] for c in cams]) for k in range(7)],1); R=Q.from_rotvec(C[:,:3]).as_matrix(); r['P']=np.einsum('tji,tkj->tki',R,P-C[:,None,3:6]); r['W']=np.einsum('tji,tjk->tik',R,W)
    return r
if __name__=='__main__':
    import sys
    np.set_printoptions(linewidth=200,suppress=True)
    for n in sys.argv[1:]:
        m=json.load(open(f'nyom/{n}.json')); r=load(n,m['cams']); T=np.array(m['t']); a=np.degrees(np.array(m['ang'])); R=np.array(m['R']); print('==',n)
        for i in range(0,len(r['t']),max(1,len(r['t'])//6)):
            k=int(np.argmin(abs(T-r['t'][i]))); h=np.degrees(r['A'][i]); print(f"{r['t'][i]:7.2f} HMR th {h[:5].round()} ix {h[5:9].round()} mi {h[9:13].round()} ri {h[13:17].round()} li {h[17:].round()} fwd {r['W'][i][:,0].round(2)} back {r['W'][i][:,2].round(2)}\n        fit th {a[k,:5].round()} ix {a[k,5:9].round()} mi {a[k,9:13].round()} ri {a[k,13:17].round()} li {a[k,17:].round()} fwd {R[k][:,0].round(2)} back {R[k][:,2].round(2)}")
