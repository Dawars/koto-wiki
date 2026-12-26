# how thick the drawn fingers are, from their own mesh: distance of the skin from the bone along each finger, for the hand size of the films
import gzip,struct,json,numpy as np,torch
from fk import fk
b=gzip.open('WIKI/eszkozok/animacio/kar.bin.gz').read(); n=struct.unpack('<I',b[:4])[0]; H=json.loads(b[4:4+n]); p=4+n; N=H['n']; X=[]
for k in range(3): X.append(np.cumsum(np.frombuffer(b[p:p+2*N],'<i2').astype(int))); p+=2*N
V=np.stack(X,1)*H['unit']*.99; p+=6*H['tri']; J=np.frombuffer(b[p:p+4*N],np.uint8).reshape(4,N).T; p+=4*N; W=np.frombuffer(b[p:p+4*N],np.uint8).reshape(4,N).T/255
Jr,_,_=fk(torch.zeros(1,21),.99); Jr=Jr[0].numpy(); R=[]
for f in range(5):
    P=Jr[1+4*f:5+4*f]; own=((J>=3*f+1)&(J<=3*f+3)&(W>.0)); m=(W*own).sum(1)>.7; v=V[m]; out=[]
    for a,c in ((0,1),(1,2),(2,3)):
        u=P[c]-P[a]; l=np.linalg.norm(u); t=(v-P[a])@u/l**2; d=np.linalg.norm(v-P[a]-t[:,None]*u,axis=1)
        for lo,hi in ((.0,.35),(.35,.7),(.7,1.)): z=d[(t>=lo)&(t<hi)&(d<.02)]; out.append(round(1000*float(np.median(z)),1) if len(z)>4 else None)
    R.append(out); print('finger',f,'mm along it (3 bones x 3 thirds):',out,'bones mm',[round(1000*float(np.linalg.norm(P[k+1]-P[k])),1) for k in range(3)])
json.dump(R,open('vastag.json','w'))
