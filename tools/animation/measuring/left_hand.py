# the left hand of the lesson 5pSHnN_XpQU (one fixed camera): left_hand.py name ...
import sys,json,subprocess,time,numpy as np
import fit_hand,read_hmr; from fit_hand import fit,KIVAG,S,pictures
from attekint import path
from kalib import tip,Bb
from dallam import yin,SR
V='5pSHnN_XpQU'; KIVAG[V]=(1000,120,1920,915); C=json.load(open('bal5p.json')); LL=np.array(C['L'])
# name: a, b, [(string, pitch of the open string, fingers)], which finger holds in a pull
KB=json.load(open('koto_b.json')); S_,B_,E_=[np.array(KB[k]) for k in 'SBE']; CAM=dict(ny2='ny1',ato2='ato',han2='han',kum2='kum',tsu2='tsu',hiki='kesh',hiki2='kesh',kake2='kake')
TAKES={'ny1':(224.2,226.2,[(6,63.1,(1,2))]),'ny2':(235.6,238.6,[(6,63.1,(1,2))]),'ny3':(244.9,249.3,[(6,63.1,(1,2))]),'ato':(545.3,548.6,[(9,70.1,(1,2))]),'ato2':(548.9,552.2,[(9,70.1,(1,2))]),'han':(584.6,587.4,[(9,70.1,(1,2))]),'han2':(596.2,598.6,[(9,70.1,(1,2))]),'kum':(622.7,625.0,[(9,70.1,(1,2))]),'kum2':(637.2,640.4,[(9,70.1,(1,2))]),'tsu':(690.9,692.6,[(9,70.1,(1,2))]),'tsu2':(693.6,695.0,[(9,70.1,(1,2))]),
 'hiki':(460.7,463.6,[(6,63.1,(0,1))]),'hiki2':(464.9,467.6,[(6,63.1,(0,1))]),'kake':(344.3,346.3,[(7,67.1,(0,)),(6,63.1,(1,2))]),'kake2':(347.5,350.0,[(7,67.1,(0,)),(6,63.1,(1,2))])}
def curve(a,b):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-i',path(V)[0],'-t',str(b-a+.3),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(r,np.float32); P=[(a+i*.06+.05,p) for i,(p,e) in enumerate(yin(x,n=1000)) if p]
    x2=yin(x[int(.03*SR):],n=1000); P+=[(a+.03+i*.06+.05,p) for i,(p,e) in enumerate(x2) if p]; return sorted(P)
def depth(semis,a=.15,b=.6): return (2*1.5*147*(2**(np.maximum(semis,0)/6)-1)/(1e10*np.pi*.0011**2/4)/(1/a+1/b))**.5
def run(n):
    global C
    a,b,G=TAKES[n]; t0=time.time(); P=curve(a,b); lines=[]
    def press(T):
        R=[]
        for s,base,fs in G:
            l=B_[s-1],E_[s-1]
            for i,t in enumerate(T):
                q=[p-base for u,p in P if abs(u-t)<.045]
                if not q: continue
                h=float(np.median(q)); 
                if not -1.2<h<3.4: continue
                on=1. if h>.35 or h<-.15 else 0.
                for f in fs: R.append((i,f,l[0],l[1],float(depth(h)) if h>0 else 0.,on))
        return R
    def mask(T,P0):      # points under the white card of the picture are guesses
        im=pictures(V,T,960); k=960/1920; M=np.ones(P0.shape[:2],np.float32)
        for i in range(min(len(im),len(T))):
            for j in range(21): x,y=(P0[i,j]*k).astype(int); q=im[i][max(0,y-4):y+5,max(0,x-4):x+5]; M[i,j]=.05 if q.size and (q.min(2)>246).mean()>.5 else 1.
        return M
    y=float(np.mean([B_[s-1][1] for s,_,_ in G])); q_=CAM.get(n,n); C=dict(cam=KB['cams'][q_]); r=fit(V,a,b,C['cam'],side='left',use_plates=False,its=600,hmr=read_hmr.load('bal_'+n,[[a,C['cam']],[b,C['cam']]]),k1=KB['k1'][q_],press=press,plane=(1,y),mask=mask); r['name']=n; r['curve']=P; r['strings']=[[s,b_,list(f)] for s,b_,f in G]; json.dump(r,open(f'nyom/bal_{n}.json','w'))
    p=np.array(r['pads']); print(n,'done',round(time.time()-t0),'s | fingertips x cm',(np.median(p[:,:3,0],0)*100).round(1).tolist(),'bridge at',round(B_[G[0][0]-1][0]*100,1),flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]: run(n)
