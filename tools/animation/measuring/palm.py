# the underside of the palm as a height map, from the mesh, in the directions of the hand
import json
from self_intersection import *
P,_=frames(torch.zeros(1,21)); m=(fing==0)|((part>=1)&(bone==0)); v=V[m]; xs=np.arange(-.02,.1001,.004); ys=np.arange(-.052,.0401,.004); Z=np.full((len(xs),len(ys)),np.nan)
for i,x in enumerate(xs):
    for j,y in enumerate(ys):
        d=np.hypot(v[:,0]-x,v[:,1]-y); q=v[d<.0065]
        if len(q)>=2: Z[i,j]=q[:,2].min()
M=~np.isnan(Z); print(M.sum(),'of',M.size); print((Z[::3,::2]*1000).round())
from scipy.ndimage import distance_transform_edt as edt
D=np.where(M,edt(np.pad(M,1))[1:-1,1:-1],0)*.004; k=edt(~M,return_distances=False,return_indices=True); json.dump(dict(x0=xs[0],y0=ys[0],d=.004,Z=Z[tuple(k)].tolist(),D=D.tolist()),open('tenyer.json','w'))
