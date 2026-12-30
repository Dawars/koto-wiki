# measures one demonstration by itself: camera, hand, then which finger plucks which string, then the hand again with the picks on their strings. auto.py name:id:t0:t1 ...
import sys,json,time,numpy as np,warnings,os; warnings.filterwarnings('ignore')
import fit_hand,read_hmr; from fit_hand import fit; from hurok import nearest; from onsets import onsets; from magas import pitch; from kalib import proj,A; from zar import grab,fit as lock
from esemeny_t import strings
def one(q): v,t,c0,wide=q; c,i=lock(grab(v,t),np.array(c0),wide); return t,c.tolist(),i
def camera(v,a,b):
    K=json.load(open('kamerak.json'))
    if v in REFK:
        from kovet import follow
        k=REFK[v]; ts=np.linspace(a+.03,b-.03,max(4,int((b-a)/.35)+1)); C,i=follow(v,float(k.split('@')[1]),K[k],ts); h=[proj(np.array(c),A[2:11],1920,1080) for _,c in C]; return C,max(float(np.linalg.norm(x-h[len(h)//2],axis=1).mean()) for x in h),i
    from concurrent.futures import ProcessPoolExecutor as X
    c0=json.load(open('kamerak.json'))[SEED.get(v,'WfY49XZMpoQ@83.9')]; ts=np.linspace(a+.05,b-.05,max(3,int((b-a)/.45)+1))
    with X(3) as x:
        first=max(x.map(one,[(v,float(t),c0,True) for t in ts[::max(1,len(ts)//3)]]),key=lambda q:q[2]['near']+.6*q[2]['expl']); R=list(x.map(one,[(v,float(t),first[1],True) for t in ts]))
    h=[proj(np.array(c),A[2:11],1920,1080) for _,c,_ in R]; mv=max(float(np.linalg.norm(x-h[len(h)//2],axis=1).mean()) for x in h); good=[(t,c) for t,c,i in R if i['near']+.6*i['expl']>first[2]['near']+.6*first[2]['expl']-.18]
    return good,mv,[(i['near'],i['expl']) for _,_,i in R]
SEED={}
REFK={'BMnSnJ7O_U4':'BMnSnJ7O_U4@62.5','75PBl2Qd_Vk':'75PBl2Qd_Vk@52','SwjPDCsPRk0':'SwjPDCsPRk0@26.8','6VwtCnouYnc':'6VwtCnouYnc@36','_5sZQF2DUxk':'_5sZQF2DUxk@43','kjNSM7BJ1G8':'kjNSM7BJ1G8@41','AaYubl1zu8A':'AaYubl1zu8A@43'}
def starts(al,many):
    R=np.array(al['R']); rot=lambda ax,g:(lambda c,s:np.array([[1,0,0],[0,c,-s],[0,s,c]]) if ax=='x' else np.array([[c,-s,0],[s,c,0],[0,0,1]]))(np.cos(np.radians(g)),np.sin(np.radians(g)))
    return [al]+([dict(ang=al['ang'],R=(R@rot('x',g)).tolist()) for g in (60,-60,120)]+[dict(ang=al['ang'],R=(rot('z',g)@R).tolist()) for g in (45,-45)] if many else [])
LAGS=json.load(open('keses.json')); LAG_=[.05]
def contacts(G,a):      # on its string from 35 ms before it lets go until it does; the thumb then lies on the next string
    ev=[]
    for k,q in enumerate(G):
        t=q[2]-LAG_[0]
        if t-.04<a or any(0<q[2]-z[2]<.045 and z[0]==q[0] for z in G): continue      # two strings with one stroke: the first is enough
        near=min([abs(q[2]-z[2]) for z in G if z is not q and z[0]==q[0]]+[1.]); lead=min(.034,near*.35); ev+=[(q[0],q[1]-1,t-lead),(q[0],q[1]-1,t)]
        if q[0]==0 and len(q)==3 and q[1]>1 and near>.09: ev.append((0,q[1]-2,t+.05))
    return ev
def finish(name,v,a,b,cam,G,al,rest,t0):
    LAG_[0]=LAGS.get(v,.05)
    k=f'kam3/{name}.json'
    if os.path.exists(k): cam=json.load(open(k))['cams']; fit_hand.koto(json.load(open('koto_h3.json'))['K'])
    r=fit(v,a,b,cam,ev=contacts(G,a),its=620,rest=0.,hmr=read_hmr.load(name,cam),sam=f'sam/{name}.json' if os.path.exists(f'sam/{name}.json') else None); r['name']=name; r['events']=G; d=[]
    for i_,f_,s_ in [(int(np.argmin(np.abs(np.array(r['t'])-t_))),f_,s_) for f_,s_,t_ in contacts(G,a)]:
        if fit_hand.KOTO is None: break
        import geom; q=geom.hand(S_(r['R']),S_(r['T']),S_(r['ang']))[1][i_,f_].numpy(); p0,p1=fit_hand.real(s_,.09),fit_hand.real(s_,.26); u=(p1-p0)/np.linalg.norm(p1-p0); w=q-p0; d.append(1000*np.linalg.norm(w-(w@u)*u))
    print(name,'pick tips from their strings mm',np.round(d,2).tolist())
    json.dump(r,open(f'nyom/{name}.json','w')); print(name,'done',round(time.time()-t0),'s',flush=True)
S_=fit_hand.S
def run(name,v,a,b):
    t0=time.time(); old=f'nyom/{name}.json'; old=json.load(open(old)) if os.path.exists(old) else None; KAM={'5n4lf2pI8rc':'tote_kam.json'}; ok=v not in KAM and old and old['id']==v and old['t'][0]-a<.12 and b-old['t'][-1]<.12; cam,mv,q=(json.load(open(f'kam3/{name}.json'))['cams'],0,'exact') if os.path.exists(f'kam3/{name}.json') else (json.load(open(KAM[v])),0,'by hand') if v in KAM else (old['cams'],0,'kept') if ok else ([],0,'exact') if os.path.exists(f'kam3/{name}.json') else camera(v,a,b); print(f'{name}: camera {q} moves {mv:.0f} px, used {len(cam)}',flush=True); CM=fit_hand.cams_at(cam,[0]) if False else None; al=starts(json.load(open('nyom/alap.json')),v in REFK); G=json.load(open('esemenyek.json')).get(name) or []; rest=1. if G and all(q[0]==0 for q in G) else 0.; os.path.exists(f'hmr/{name}.npz') or print(name,'has no HMR estimate')
    if os.path.exists(f'hmr/{name}.npz'): return finish(name,v,a,b,cam,G,al,rest,t0)
    r=fit(v,a,b,cam,its=420,start=al,rest=rest); T=np.array(r['t']); Y=np.array(r['Y']); W,H=r['W'],r['H']; CM=fit_hand.cams_at(cam,T); uv=np.stack([[proj(CM[i],Y[i,f],W,H) for f in range(3)] for i in range(len(T))]); O=[q for q in onsets(v,a+.1,b-.02,k=9) if q[1]>15]; ev=[]; rep=[]
    for o,s in O:
        S=strings(pitch(v,o)); i,j=int(np.argmin(abs(T-(o-.083)))),int(np.argmin(abs(T-(o-.02)))); k=max(0,int(np.argmin(abs(T-(o-.15))))); C=[]
        for f in range(3):
            n=nearest(uv[i,f]*1920/W,CM[i],1920,1080)[0]; sp=np.linalg.norm(Y[j,f]-Y[i,f])/max(.03,T[j]-T[i]); up=Y[i,f][2]-fit_hand.string_top(fit_hand.S([Y[i,f][1]]))[0].item(); C.append((n[0]+(0 if n[1] in S else 22)+max(0,up-.012)*1500-min(sp,.6)*18,f,n[1],round(n[0]),round(float(sp),2),n[1] in S))
        C.sort(); rep.append((round(o,2),S,[c[1:] for c in C[:2]])); c=C[0]
        if c[0]<18 or (c[5] and c[0]<34): ev.append((c[1],c[2]-1,o-.083)); m=nearest(uv[j,c[1]]*1920/W,CM[j],1920,1080)[0]; ev+=[(c[1],m[1]-1,o-.024)] if m[0]<14 and m[1]!=c[2] and c[1]==0 else []
        for d in C[1:]:      # a second finger in the same moment
            if d[0]<4 and d[4]>.12: ev.append((d[1],d[2]-1,o-.083))
    if G: ev=contacts(G,a)
    print(name,'plucks:',rep,flush=True); r=fit(v,a,b,cam,ev=ev,its=620,rest=rest,start=[dict(ang=np.median(np.array(r['ang']),0).tolist(),R=r['R'][len(r['R'])//2])] if v in REFK else al); r['name']=name; r['onsets']=O; r['plucks']=[(o,S,c) for o,S,c in rep]; json.dump(r,open(f'nyom/{name}.json','w')); print(name,'done',round(time.time()-t0),'s',flush=True)
if __name__=='__main__':
    for a in sys.argv[1:]:
        n,v,x,y=a.split(':')
        try: run(n,v,float(x),float(y))
        except Exception as e: import traceback; print(n,'FAILED',repr(e)[:200]); traceback.print_exc()
