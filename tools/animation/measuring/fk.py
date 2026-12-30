import json,torch,numpy as np
S=lambda v:torch.tensor(v,dtype=torch.float32)
D=json.load(open('vaz.json')); RIG=D['rig']; SIZE=D['SIZE']; OFF=S(RIG['off']); ROT=S(RIG['rot']); TIPS=S(RIG['tips'])
def Rx(a): o,z=torch.ones_like(a),torch.zeros_like(a);c,s=a.cos(),a.sin();return torch.stack([o,z,z,z,c,-s,z,s,c],-1).view(*a.shape,3,3)
def Ry(a): o,z=torch.ones_like(a),torch.zeros_like(a);c,s=a.cos(),a.sin();return torch.stack([c,z,s,z,o,z,-s,z,c],-1).view(*a.shape,3,3)
def Rz(a): o,z=torch.ones_like(a),torch.zeros_like(a);c,s=a.cos(),a.sin();return torch.stack([c,-s,z,s,c,z,z,z,o],-1).view(*a.shape,3,3)
P=[D['WORN'][n] for n in D['FINGERS']]; PICK=S([[p['edge']-.0015,c*(p['W']/2-.0015),-(p['R']*.93+p['T']/2)] for p,c in zip(P,D['CORNER'])])
def fk(ang,scale=1.,pickscale=1.):      # ang T x 21; joints: wrist, then for each finger 3 joints and the tip; the tips of the picks; all in the directions of the hand
    T=ang.shape[0]; J=[torch.zeros(T,3)]; picks=[]; frames=[]
    for f in range(5):
        a=ang[:,:5] if f==0 else ang[:,5+4*(f-1):9+4*(f-1)]; j=1+3*f; p=(OFF[j]*scale).expand(T,3); R=ROT[j].expand(T,3,3)
        if f==0: R=R@Rz(a[:,1])@Ry(a[:,0])@Rx(a[:,2]); fl=[a[:,3],a[:,4]]
        else: R=R@Rz(a[:,1])@Ry(a[:,0]); fl=[a[:,2],a[:,3]]
        J.append(p)
        for k in range(2): p=p+(R@(OFF[j+1+k]*scale)); R=R@ROT[j+1+k]@Ry(fl[k]); J.append(p)
        J.append(p+R@(TIPS[f]*scale)); frames.append((p,R))
        if f<3: picks.append(p+R@(PICK[f]*pickscale))
    return torch.stack(J,1),torch.stack(picks,1),frames
if __name__=='__main__':
    A=S([t['a'] for t in D['T']]); J,K,F=fk(A,SIZE); B=S([t['bones'] for t in D['T']]); print('joint places, worst difference mm',float((J[:,[1,2,3,5,6,7,9,10,11,13,14,15,17,18,19]]-B[:,1:16,0]).norm(dim=-1).max()*1000)); print('pick tips mm',float((K-S([t['tips'] for t in D['T']])).norm(dim=-1).max()*1000))
    print('directions',float(max((F[f][1][:,:,0]-B[:,3*f+3,1]).norm(dim=-1).max() for f in range(5))))
