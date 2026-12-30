import json,sys,numpy as np,cv2,warnings; warnings.filterwarnings('ignore')
import fit_hand,read_hmr,os; from fit_hand import S; from zar import grab
KB=json.load(open('koto_b.json')); n=sys.argv[1]
if n=='nami':
    fit_hand.KIVAG['S6x-SRq4Yas']=(130,300,1030,900); c=KB['cams']['nami']; cam=[[692.3,c],[694.9,c]]; S_,B_=np.array(KB['S']),np.array(KB['B']); K=np.c_[S_[:,1:],(B_-S_)[:,1:]/(B_-S_)[:,:1]]; fit_hand.koto(K); r=fit_hand.fit('S6x-SRq4Yas',692.3,694.9,cam,its=600,hmr=read_hmr.load('nami',cam),use_plates=False,k1=KB['k1']['nami'],plane=(1,-.01),surf=((1,2),lambda t:693.12<t<693.24)); json.dump(r,open('nyom/nami.json','w'))
if n=='kesh':
    c=KB['cams']['kesh']; cam=[[776.2,c],[777.9,c]]; B_,E_=np.array(KB['B']),np.array(KB['E']); fit_hand.track=lambda v,a,b,side='right':[json.loads(l) for l in open('nyom/kezi_bal_kesh.jsonl')]
    press=lambda T:[(i,1,B_[8],E_[8],0.,1.) for i in range(len(T))]; r=fit_hand.fit('5pSHnN_XpQU',776.2,777.9,cam,side='left',use_plates=False,its=600,hmr=read_hmr.load('bal_kesh',cam),press=press,plane=(1,float(B_[8][1])),k1=KB['k1']['kesh']); json.dump(r,open('nyom/bal_kesh.json','w')); print('index pad x from the bridge cm',round(100*(np.median(np.array(r['pads'])[:,1,0])-B_[8][0]),1))
if n=='pizz':
    from camera3 import pose,K,HX; from strings_full import follow; d=json.load(open('pizz_kam.json')); c,f=np.array(d['cam'][:6]),d['cam'][6]; im=grab('kjNSM7BJ1G8',81.65); from scipy.optimize import least_squares; from koto_ba import pro,pt
    from kalib import look
    LR=[(12,372,1000),(11,595,1070),(11,500,800),(10,770,1070),(10,660,760),(9,930,1070),(9,830,760),(8,1085,1070),(8,945,700),(7,1245,1070),(7,1060,520),(6,1380,1070),(6,1265,740),(6,1030,20),(5,1530,1070),(5,1410,745),(5,1150,10),(4,1265,10),(4,1400,370),(3,1345,10),(2,1440,10),(1,1530,20),(0,1735,20),(0,1910,480)]      # which string passes where, read off the picture
    si=np.array([q[0] for q in LR]); PQ=np.array([q[1:] for q in LR],float); best=None
    def el(q,si,PQ): a,b=pro(q[:6],np.exp(q[6]),0.,pt(K,si,np.full(len(si),HX+.10))),pro(q[:6],np.exp(q[6]),0.,pt(K,si,np.full(len(si),HX+.42))); u=b-a; u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9; return ((PQ-a)*np.stack([-u[:,1],u[:,0]],1)).sum(1)
    for e_ in ((.1,.1,.8),(.3,.2,.9),(.2,-.1,.8),(0.,.3,.7),(.3,.05,1.2),(.15,.25,.6)):
        for f_ in (1.,1.6,2.4):
            for at_ in ((.40,.0,.1),(.5,-.03,.1)):
                try: q=least_squares(lambda q:np.r_[el(q,si,PQ)/3,(q[6]-np.log(1.6))/.5],np.r_[look(np.array(e_),at_),np.log(f_)],loss='soft_l1',f_scale=2.,max_nfev=200)
                except Exception: continue
                if best is None or q.cost<best.cost: best=q
    q=best.x; print('by hand off px',np.abs(el(q,si,PQ)).round(0).astype(int).tolist())
    for half in (12.,6.,3.5,2.5):
        rr,_=follow(im,K,q[:6],float(np.exp(q[6])),half=half); s_=np.repeat(np.array(list(rr)),2); P=np.array([l['P'] for l in rr.values()]).reshape(-1,2); q=least_squares(lambda z:np.r_[el(z,s_,P)/.3,el(z,si,PQ)/12],q,loss='soft_l1',f_scale=2.).x; print('strings',sorted(k+1 for k in rr),'off px',np.median(np.abs(el(q,s_,P))).round(2),'lens',round(float(np.exp(q[6])),2))
    c,f=q[:6],float(np.exp(q[6]))
    cam=[[81.6,np.r_[c,f].tolist()],[83.2,np.r_[c,f].tolist()]]; fit_hand.koto(K); fit_hand.track=lambda v,a,b,side='right':[json.loads(l) for l in open('nyom/kezi_bal_pizz.jsonl')]; on=82.175-.05
    def press(T): i=int(np.argmin(abs(np.array(T)-on))); return [(k,2,fit_hand.real(6,.3),fit_hand.real(6,.55),0.,1.) for k in range(max(0,i-2),i+1)]
    r=fit_hand.fit('kjNSM7BJ1G8',81.6,83.2,cam,side='left',use_plates=False,its=700,hmr=read_hmr.load('bal_pizz',cam),press=press,plane=(1,0.)); json.dump(r,open('nyom/bal_pizz.json','w')); print('pads at the pluck',np.array(r['pads'])[int(np.argmin(abs(np.array(r['t'])-on)))][1:3].round(3).tolist())

if n=='suri':
    cam=json.load(open('kam3/suri.json'))['cams']; fit_hand.koto(json.load(open('koto_h3.json'))['K']); r=fit_hand.fit('6VwtCnouYnc',35.8,39.6,cam,its=600,hmr=read_hmr.load('suri',cam),sam='sam/suri.json' if os.path.exists('sam/suri.json') else None,plane=(0,.36),surf=((1,2),lambda t:True)); json.dump(r,open('nyom/suri.json','w'))
