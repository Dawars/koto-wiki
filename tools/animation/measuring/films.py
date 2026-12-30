import os
# what each film is put together from: pieces of the measured demonstrations, and what sounds when. Writes movements/<film>.json and times.json.  films.py film ... | mind
import json,sys,os,time,numpy as np,film
LAGS=json.load(open('keses.json')); VID={l.split(':')[0]:l.split(':')[1] for l in open('sor4.txt')}; VID.update(nami='S6x-SRq4Yas',bal_pizz='kjNSM7BJ1G8'); lag=lambda n:LAGS.get(VID.get(n),.0)
from film import compose,polish,HZ,LAG,OUT,A,L0,tip,take,S
E=json.load(open('esemenyek.json')); DIR=lambda f,x: (1 if x else -1) if f==0 else (-1 if x else 1)      # the thumb goes away from the player, the fingers come; a back stroke the other way
F={}
FF={'huvely':0,'kor_gyors':0,'kor_hosszu':0,'kor_lanc':0,'sukui_lassu':0,'sukui_gyors':0,'wari_lassu':1}
def snap(t): return round(t*HZ)/HZ      # every sound falls exactly on a picture
def P(n,anch,s,s2,lead=.45,tail=.45,**o):      # a piece of take n: anch [(film time, onset in the lesson), ...]; before and after at its own speed
    A_=[]
    for t,on in anch: t=snap(t); A_.append((max(t,A_[-1][0]+1/HZ) if A_ else t,on))      # and two strings never on the same one
    anch=A_; w=[(t,on-lag(n)) for t,on in anch]; k=o.pop('sp',1.); w=[(w[0][0]-lead,w[0][1]-lead*k)]+w+[(w[-1][0]+tail,w[-1][1]+tail*k)]; return dict(n=n,w=w,s=s,s2=s2,at=anch[0][1]-lag(n),f=FF.get(n,next((q[0] for q in E.get(n,[]) if abs(q[2]-anch[0][1])<1e-6),2)),**({'szabad':True} if n in ('waren_b','chirashi','suri','nami') else {}),**o)
def ev(g,to={},skip=()):      # its plucks in film time; to: another string for (finger, string)
    W=np.array(g['w']); out=[]
    for q in E.get(g['n'],[]):
        f,s,on=q[:3]; u=on-lag(g['n'])
        if W[0,1]-.001<=u<=W[-1,1]+.001 and (f,s) not in skip: out.append((f,to.get((f,s),s+(g['s2']-g['s'] if not g.get('path') else 0)),float(np.interp(u,W[:,1],W[:,0])),DIR(f,len(q)>3)))
    return out
def onframes(E_):
    last={}; out=[]
    for f,s,t,d in sorted(E_,key=lambda q:q[2]): k=round(t*HZ); k=max(k,last.get(f,-9)+1); last[f]=k; out.append((f,s,k/HZ,d))
    return out
def film_(name,hossz,segs,evs=None,v=.62,L=None,press=(),m=(),rub=(),**o):
    evs=onframes(evs if evs is not None else [e for g in segs for e in ev(g)]); m=[[x[0],snap(x[1]),*x[2:]] for x in m]; rub=[(f,s,snap(a),snap(b)) for f,s,a,b in rub]
    F[name]=dict(hossz=hossz,R=segs,ev=evs if evs is not None else [e for g in segs for e in ev(g)],v=v,L=L,press=press,m=list(m),rub=rub,**o)
T1=lambda t,n,lead=.42,tail=.42,**o: P('huvely',[(t,21.947)],10,n,lead,tail,**o)      # one calm stroke of the thumb
# --- right hand
film_('huvelykujj-0',6,[P('huvely',[(.9,21.947),(1.563,22.610),(2.247,23.294)],10,8,.75,.55),T1(3.35,7),T1(4.45,8,tail=.55)])
film_('mutato-es-kozepso-0',5.2,[P('kake_lassu',[(.9,52.41)],4,8,.5,.35),P('kake_lassu',[(1.9,53.56)],5,7,.36,.35),P('kake_lassu',[(2.9,52.41)],4,6,.42,.35),P('kake_lassu',[(3.9,53.56)],5,8,.36,.5)])
film_('mutato-es-kozepso-1',5.2,[P('kake_lassu',[(.9,54.71)],3,7,.5,.4),P('kake_lassu2',[(1.9,55.922)],4,6,.4,.38),P('kake_lassu',[(2.9,54.71)],3,5,.45,.4),P('kake_lassu2',[(3.9,55.922)],4,7,.4,.38)])
film_('hangszin-0',8,[P('huvely',[(.9+i*1.05+.2*(i>>1),21.947)],10,5,.42,.4,hely=h) for i,h in enumerate((.03,.03,.1,.1,.2,.2))],hely=True)
film_('kororin-0',8.2,[P('kor_gyors',[(.9,83.548),(1.0,83.648),(1.145,83.793)],10,7,.33,1.2),P('kor_hosszu',[(3.1,89.776),(4.213,90.889),(4.342,91.018)],10,7,.6,.7),P('kor_lanc',[(5.75,97.942),(5.825,98.017),(5.935,98.127),(6.209,98.401),(6.304,98.496),(6.409,98.601),(6.703,98.895),(6.768,98.960),(6.888,99.080)],12,9,.09,.7)])
a,b=[(2,5),(0,10)],[(2,4),(0,9)]
def pairs(t,L): return [P('tote_a' if i%2==0 else 'tote_b',[(t+.55*i,35.483),(t+.55*i+.275,35.772)] if i%2==0 else [(t+.55*i,38.491),(t+.55*i+.275,38.775)],5,n,.42 if i==0 else .16,.12 if i<len(L)-1 else .5) for i,n in enumerate(L)]
film_('tote-tote-0',5.2,pairs(.9,[5,5,5,4,4]))
film_('sukuizume-0',7.2,[P('sukui_lassu',[(.9,30.693),(1.628,31.421),(2.341,32.134),(3.02,32.813)],7,7,.4,.35),P('sukui_gyors',[(4.0,36.403),(4.329,36.732),(4.708,37.111),(5.028,37.431),(5.367,37.770),(5.696,38.099)],7,7,.33,.25)])
film_('awasezume-0',5,[P('awase_a',[(.9,29.32)],2,1,.6,.55),P('awase_c',[(2.1,60.78)],2,2,.6,.6),P('awase_c',[(3.4,60.78)],2,5,.6,.9)],evs=[(2,1,.9,1),(0,5,.9,-1),(2,2,2.1,1),(0,7,2.1,-1),(2,5,3.4,1),(0,10,3.4,-1)])
chord=lambda t,n,lead=.45,tail=.6: P('kor_gyors',[(t,83.548),(t+.0334,83.648),(t+.0667,83.793)],10,n,lead,tail)
film_('akkordok-0',4.4,[chord(.9,10),chord(2.4,9)],v=.55)
film_('akkordok-1',5,[P('arp',[(.9,62.859),(1.04,62.999),(1.135,63.094)],5,5,.6,.9),P('arp',[(2.8,62.859),(2.94,62.999),(3.035,63.094)],5,4,.6,1.1)],v=.55)
mid=lambda t,n,lead=.5,tail=.4: P('wari_lassu2',[(t,15.906)],3,n,lead,tail)
shanten=lambda t,n,lead=.45: P('wari_gyors',[(t,25.42),(t+.834,26.254)],3,n,lead,.8)
film_('kakizume-0',5.6,[mid(.9,7),mid(2.0,1),shanten(3.3,7)],v=.55)
film_('warizume-0',7.2,[P('wari_lassu',[(.9,12.519)],3,7,.45,.35),mid(1.7,7,.42,.35),P('wari_gyors',[(2.6,26.254)],3,7,.35,.7),P('wari_gyors',[(4.0,24.712),(4.708,25.42),(5.542,26.254)],3,7,.5,.9)],v=.55)
film_('kakezume-0',9,[P('kake_lassu',[(.9,52.41),(1.75,53.56),(2.6,54.71)],4,6,.5,.3),P('kake_lassu2',[(3.45,55.922),(4.35,57.174)],4,6,.35,.6),P('kake_gyors',[(5.8,69.418),(6.328,69.946),(6.817,70.435),(7.351,70.969),(7.925,71.543)],4,6,.45,1.0)])
def four(t,n): return [P('kor_lanc',[(t,97.413),(t+.16,97.523),(t+.32,97.613)],13,n,.12,.035),P('kor_lanc',[(t+.48,98.127)],10,n-3,.05,.05)]
film_('gyors-hangok-0',4.6,[P('kor_lanc',[(.9,97.413),(1.06,97.523),(1.22,97.613)],13,10,.4,.035),*four(.9,10)[1:],*four(1.54,9),*four(2.18,8),T1(2.82,7,.1,.6)])
three=lambda t,o,s,n,lead=.12,tail=.05: P('kor_lanc',[(t,o[0]),(t+.2,o[1]),(t+.4,o[2])],s,n,lead,tail)
film_('gyors-hangok-1',4.6,[three(.9,(97.942,98.017,98.127),12,10,.1),three(1.5,(98.401,98.496,98.601),11,9),three(2.1,(98.895,98.960,99.080),10,8),T1(2.7,7,.12,.6)])
film_('siklasok-0',4.2,[P('hikiren',[(.9,69.978)],1,1,.5,1.5)],v=.5)
down=lambda t0,times,lead=.4,tail=.6: dict(n='huvely',w=[(t0-lead,21.897),(times[-1]+tail,21.897)],s=10,s2=13,at=21.897,path=[(t0-.035,13.07)]+[(t,13-i) for i,t in enumerate(times)]+[(times[-1]+.12,.85)],dz=[(t0-lead,.028),(t0-.10,.004),(t0-.04,0),(times[-1]+.06,0),(times[-1]+.35,.022),(times[-1]+tail,.024)])
tm=[.9+i*.1+(.09*(i-10) if i>10 else 0)+(.03 if i>11 else 0) for i in range(13)]
film_('siklasok-1',4.4,[down(.9,tm)],evs=[(0,13-i,t,-1) for i,t in enumerate(tm)],v=.5)
gl=lambda t0,i: t0+1.15*(i/12-.07*np.sin(2*np.pi*i/12)); td=[gl(.9,i) for i in range(13)]
film_('glissando-0',5.6,[down(.9,td,tail=.5),P('hikiren',[(3.1,69.978)],1,1,.42,1.5)],evs=[(0,13-i,t,-1) for i,t in enumerate(td)]+[(f,s,3.1+on-69.978,1) for f,s,on in E['hikiren']],v=.5)
UR=[[1,13,t]+(['x'] if i%2 else []) for i,t in enumerate([52.453,52.523,52.608,52.693,52.773,52.872,52.937,53.032,53.097,53.207,53.291,53.366,53.461,53.531,53.631,53.690,53.795,53.875])]
E['uraren_b']=UR+[[2,12,53.975,'x'],[2,11,54.040,'x'],[1,12,54.214,'x'],[2,10,54.255,'x'],[2,9,54.289,'x'],[1,11,54.349,'x'],[1,10,54.444,'x'],[1,9,54.534,'x'],[1,8,54.738,'x'],[1,7,54.918,'x'],[0,8,55.486],[0,7,55.581],[0,6,55.686]]
film_('uraren-0',5.4,[P('uraren_b',[(.9,52.453),(4.133,55.686)],13,13,.2,.6)],v=.45)
film_('tremolo-0',5.2,[P('uraren_b',[(.9,52.453),(2.322,53.875)],13,10,.2,.04),P('kake_lassu',[(3.3,53.56)],5,9,.42,.6)],v=.5)
film_('enekelt-szotagok-0',5.2,[shanten(.9,7),shanten(3.0,7,.42)],v=.55)
film_('nagyon-hangosan-0',5.6,[P('kor_hosszu',[(.9,89.776)],10,7,.4,.5,sp=.8),P('kor_hosszu',[(2.3,89.776)],10,7,.42,.5),P('kor_hosszu',[(3.7,89.776)],10,7,.45,.7,sp=1.3)],v=[.22,.5,1.])
film_('suhintasok-0',4.4,[P('waren_b',[(.9,29.355)],1,1,.45,.8),P('waren_b',[(2.6,29.355)],1,1,.45,.9)],evs=[],m=[x for t in (.9,2.6) for x in (['s',t,[1],'waren',dict(ido=.3)],['s',t+.05,[2],'waren',dict(ido=.3)])],free=True,rub=[z for t in (.9,2.6) for z in ((1,1,t,t),(1,2,t+.05,t+.05))])
film_('suhintasok-1',4.2,[P('chirashi',[(.9,25.691)],8,5,.45,.6),P('chirashi',[(2.4,25.691)],8,5,.45,.9)],evs=[],m=[['s',.9,5,'chirashizume',dict(ido=.12)],['s',2.4,5,'chirashizume',dict(ido=.12)]],free=True,rub=[(1,5,t,t+.05) for t in (.9,2.4)])
def rubbing(t,end): return dict(n='suri',w=[(t-.5,36.35),(end,36.75)],s=5,s2=2,at=36.4,szabad=True,dz=[(t-.5,.022),(t-.14,.002),(t-.05,0),(t+.86,0),(t+1.15,.02),(end,.022)],xz=[(t-.5,0),(t,0),(t+.36,.032),(t+.46,.032),(t+.84,0),(end,0)])      # the lesson's strokes are about a centimetre long; here three, so that they are seen
film_('suhintasok-2',4.8,[rubbing(.9,2.2),rubbing(2.9,4.8)],evs=[],m=[['s',.9,[1,2],'surizume',dict(ido=.36,busy=.84)],['s',2.9,[1,2],'surizume',dict(ido=.36,busy=.84)]],free=True,rub=[z for t in (.9,2.9) for z in ((1,2,t,t+.84),(2,1,t,t+.84))])
film_('suhintasok-3',4.4,[P('nami',[(.9,693.25)],6,6,.45,.7,koto='her'),P('nami',[(2.6,693.25)],6,6,.45,.9,koto='her')],evs=[],m=[x for t in (.9,2.6) for x in (['hang',t,'rub',4,.55,dict(ido=.07)],['hang',t+.012,'rub',5,.55,dict(ido=.07)])],free=True,rub=[z for t in (.9,2.6) for z in ((1,6,t-.02,t+.04),(2,5,t-.02,t+.04))])
hit=lambda t,n,end=.62: dict(n='kake_lassu',w=[(t-.5,53.45),(t+end,53.45)],s=5,s2=n,at=53.45,dz=[(t-.5,.03),(t-.14,.052),(t-.03,.012),(t,0),(t+.05,.020),(t+.2,.045),(t+end,.034)])
film_('suhintasok-4',4.2,[hit(.9,5),hit(1.9,7,.6),hit(2.9,5,.9)],evs=[],m=[['hang',t,'hit',n-1,1.1] for t,n in ((.9,5),(1.9,7),(2.9,5))],rub=[(1,n,t-.005,t+.012) for t,n in ((.9,5),(1.9,7),(2.9,5))],free=True)
# --- left hand; pr(...): half tones over time for a string, weight 1 where the fingertip has to lie on it
def pr(points,on): p=np.array(points,float); return lambda t: (float(np.interp(t,p[:,0],p[:,1])),1. if any(a<=t<=b for a,b in on) else 0.)
still=lambda n,u,a,b,s,s2,**o: dict(n=n,w=[(a,u),(b,u+.02)],s=s,s2=s2,at=u,**o)
hold=lambda n,u0,u1,a,b,s,s2,**o: dict(n=n,w=[(a,u0),(b,u1)],s=s,s2=s2,at=u0,**o)
def nyomas(k,take_,u0,u1,s0):
    film_(f'nyomas-{k-1}',6.2,[T1(.9,6),T1(2.75,6,tail=.6)],L=[hold('bal_ato',545.45,546.95,1.45,2.62,9,6),hold(take_,u0,u1,2.85,4.55,s0,6),hold('bal_han',585.45,587.2,4.66,6.2,9,6)],press=[(6,(1,2),pr([(2.32,0),(2.55,k),(4.75,k),(4.95,0)],[(2.34,4.93)]))],m=[['b',2.35,6,k,.16],['b',4.77,6,0,.16]])
nyomas(1,'bal_ny1',224.7,225.9,6); nyomas(2,'bal_ny2',236.6,238.0,6); nyomas(3,'bal_ny3',246.6,248.8,6)
film_('kake-oshi-0',6.2,[T1(1.1,7),T1(2.3,6),T1(3.4,7,tail=.6)],L=[dict(hold('bal_kake',344.45,345.0,.3,1.5,7,7),w=[(.3,344.42),(.95,344.72),(1.5,345.0)],dz=[(.3,.028),(.62,.002),(.7,0),(1.5,0)]),hold('bal_kake',345.52,345.8,1.86,4.38,7,7,lift=.012),hold('bal_kake',346.05,346.22,4.62,6.2,7,7,dz=[(4.62,.012),(4.9,.03),(6.2,.034)])],press=[(7,(0,),pr([(.7,0),(.88,1),(4.4,1),(4.58,0)],[(.72,4.56)])),(6,(1,2),pr([(1.75,0),(1.95,2),(4.4,2),(4.58,0)],[(1.8,4.56)]))],m=[['b',.72,7,1,.16],['b',1.78,6,2,.16],['b',4.42,7,0,.16],['b',4.43,6,0,.16]])
two=lambda t,lead=.42,tail=.6: P('kor_gyors',[(t,83.548),(t+.0334,83.648)],10,8,lead,tail)
film_('kake-oshi-1',6,[T1(.9,8),T1(2.3,7),two(3.5)],evs=[(0,8,.9,-1),(0,7,2.3,-1),(0,8,3.5,-1),(0,7,3.5334,-1)],L=[hold('bal_ato',545.45,546.95,.9,2.12,9,7),hold('bal_ny2',236.6,238.0,2.35,4.55,6,7),hold('bal_han',585.45,587.2,4.66,6.,9,7)],press=[(7,(1,2),pr([(1.87,0),(2.1,2),(4.78,2),(4.98,0)],[(1.89,4.96)]))],m=[['b',1.9,7,2,.16],['b',4.8,7,0,.16]])
film_('utannyomas-0',6.6,[T1(.9,9),T1(3.7,9,tail=.6)],L=[z for t in (.9,3.7) for z in (hold('bal_ato',545.45,547.6,t-.21,t+1.6,9,9),hold('bal_han',585.5,586.9,t+1.72,t+2.6 if t<3 else 6.6,9,9))],press=[(9,(1,2),pr([(t_,h) for t in (.9,3.7) for t_,h in ((t+.5,0),(t+1.05,2),(t+1.9,2),(t+2.12,0))],[(t+.52,t+2.1) for t in (.9,3.7)]))],m=[x for t in (.9,3.7) for x in (['b',t+.5,9,2,.5],['b',t+1.92,9,0,.18])])
film_('utannyomas-1',6.6,[T1(1.2,9),T1(3.9,9,tail=.6)],L=[z for t in (1.2,3.9) for z in (dict(hold('bal_ato',546.0,547.0,t-.75,t-.18,9,9),w=[(t-.75,546.0),(t-.45,546.2),(t-.24,546.8),(t-.18,546.9)]),hold('bal_han',584.75,587.0,t-.1,t+1.5 if t<3 else 6.6,9,9))],press=[(9,(1,2),pr([(t_,h) for t in (1.2,3.9) for t_,h in ((t-.45,0),(t-.22,2),(t+.78,2),(t+1.0,0))],[(t-.43,t+.98) for t in (1.2,3.9)]))],m=[x for t in (1.2,3.9) for x in (['b',t-.45,9,2,.18],['b',t+.8,9,0,.16])])
film_('utannyomas-2',6,[T1(.9,9),T1(2.5,9),T1(4.1,9,tail=.6)],L=[hold('bal_tsu',690.95,692.35,t-.3,t+1.1 if t<4 else 6.,9,9) for t in (.9,2.5,4.1)],press=[(9,(1,2),pr([(t_,h) for t in (.9,2.5,4.1) for t_,h in ((t+.34,0),(t+.46,1.5),(t+.62,0))],[(t+.35,t+.61) for t in (.9,2.5,4.1)]))],m=[x for t in (.9,2.5,4.1) for x in (['b',t+.34,9,1.5,.09],['b',t+.47,9,0,.1])])
def grip(t,end): return dict(n='bal_hiki',w=[(t-.35,461.62),(t+.4,461.66),(t+1.0,462.0),(end,462.04)],s=6,s2=9,at=461.7,dz=[(t-.35,.022),(t+.05,.006),(t+.22,0),(t+1.55,0),(t+1.85,.02),(end,.022)],xz=[(t-.35,0),(t+.38,0),(t+.68,-.008),(t+1.05,-.008),(t+1.42,0),(end,0)])
film_('huzas-0',6.2,[T1(.9,9),T1(3.5,9,tail=.6)],L=[grip(.9,3.1),grip(3.5,6.2)],press=[(9,(0,),lambda t:(0.,1.) if any(a+.24<=t<=a+1.52 for a in (.9,3.5)) else None)],m=[x for t in (.9,3.5) for x in (['b',t+.38,9,-.7,.3],['b',t+1.05,9,0,.4])])
film_('rezegtetes-0',6.6,[T1(1.2,9),T1(3.9,9,tail=.6)],L=[z for t in (1.2,3.9) for z in (dict(hold('bal_ato',546.0,547.6,t-.75,t+1.5,9,9),w=[(t-.75,546.0),(t-.45,546.2),(t-.22,546.8),(t+1.5,547.7)]),hold('bal_han',585.5,586.9,t+1.62,t+2.3 if t<3 else 6.6,9,9))],press=[(9,(1,2),pr([(t_,h) for t in (1.2,3.9) for t_,h in ((t-.45,0),(t-.22,2),(t+.55,2),(t+.7,.9),(t+.88,2),(t+1.75,2),(t+1.95,0))],[(t-.43,t+1.93) for t in (1.2,3.9)]))],m=[x for t in (1.2,3.9) for x in (['b',t-.45,9,2,.18],['b',t+.56,9,.9,.12],['b',t+.71,9,2,.14],['b',t+1.77,9,0,.15])])
sw=[(1.3,0)]+[(1.35+.1*i,(.02,.5)[i%2]) for i in range(1,26)]+[(4.0,0)]
film_('rezegtetes-1',5.6,[T1(.9,7,tail=.6)],L=[hold('bal_ato',545.45,546.15,.9,5.6,9,7,dx=-.09)],press=[(7,(1,2),pr(sw,[(1.2,4.3)]))],m=[['b',1.35+.1*i,7,(.5,.02)[i%2],.05] for i in range(25)]+[['b',3.9,7,0,.05]])
film_('zizego-hang-0',5,[T1(.9,9),T1(2.8,9,tail=.6)],L=[hold('bal_kesh',776.35,777.75,0,5,9,9)],press=[(9,(1,),lambda t:(0.,1.))],m=[['hang',t,'buzz',8,.62] for t in (.9,2.8)],mute=True)
piz=lambda t,n,lead=.35,tail=.3: dict(P('bal_pizz',[(t,82.175)],7,n,lead,tail),koto='real')
film_('pizzicato-0',6,[T1(-2,7,.2,.2)],evs=[],L=[piz(.9,5,.45),piz(1.65,7),piz(2.4,6),piz(3.15,8),piz(4.4,5,.45,1.2)],bare=[(2,5,.9),(2,7,1.65),(2,6,2.4),(2,8,3.15),(2,5,4.4),(1,8,4.4)],hidden=True)
half=lambda n: L0[n-1]/2
def bell(t,n): return hold('bal_ato',545.45,545.6,t-.42,t+.02,9,n,to_half=n)
film_('uveghangok-0',6.4,[T1(1.1,8),T1(2.6,10),T1(4.1,11,tail=.6)],L=[dict(bell(t,n),dz=[(t-.42,.02),(t-.16,0),(t+.015,0),(t+.03,.004)]) for t,n in ((1.1,8),(2.6,10),(4.1,11))]+[dict(bell(4.1,11),w=[(4.3,545.45),(6.4,545.6)],dz=[(4.3,.03),(6.4,.032)])],press=[(n,(1,),(lambda t0:lambda t:(0.,1.) if t0-.14<=t<=t0+.012 else None)(t)) for t,n in ((1.1,8),(2.6,10),(4.1,11))],uveg=True)
st=[(.9+.75*i,n) for i,n in enumerate((10,9,8,9,10))]
film_('staccato-0',5.2,[T1(t,n,.3,.3) for t,n in st],L=[dict(hold('bal_ato',545.45,545.7,t-.12,t+.46,9,n,dx=-.12),dz=[(t-.12,.016),(t+.06,.012),(t+.16,0),(t+.36,0),(t+.46,.012)]) for t,n in st],press=[(n,(1,2),(lambda t0:lambda t:(0.,1.) if t0+.16<=t<=t0+.36 else None)(t)) for t,n in st],m=[['hang',t+.16,'still',n-1] for t,n in st])
film_('staccato-1',5.2,[T1(.9,10),T1(2.8,10,tail=.6)],L=[dict(hold('bal_ato',545.45,545.8,t+.2,t+1.4,9,10,dx=-.12),dz=[(t+.2,.022),(t+.55,.014),(t+.75,0),(t+1.15,0),(t+1.4,.02)]) for t in (.9,2.8)],press=[(10,(1,2),(lambda t0:lambda t:(0.,1.) if t0+.75<=t<=t0+1.15 else None)(t)) for t in (.9,2.8)],m=[['hang',t+.75,'still',9] for t in (.9,2.8)])
def pack(R,T,a): return dict(hz=HZ,T=T.round(5).tolist(),R=R.reshape(-1,9).round(5).tolist(),ang=a.round(4).tolist())
def build(n,its=380):
    t0=time.time(); f=F[n]; N=round(f['hossz']*HZ)+1; out={}; rep={}; film.FREE=f.get('free',False) or f.get('hely',False)
    if not f.get('hidden'): R,T,a=compose(f['R'],N,'right'); R,T,a,rep['right'],_=polish(R,T,a,'right',ev=f['ev'],rub=f['rub'],its=its,name=n); out['right']=pack(R,T,a)
    if f['L']:
        for g in f['L']:
            if g.get('to_half'): n_=g['to_half']; b=tip(n_-1,L0[n_-1])[0]; g['s2']=n_; g['dx']=.09+half(n_)-(b+HOL)      # the index finger comes to the middle of the string
        R,T,a=compose(f['L'],N,'left'); R,T,a,rep['left'],_=polish(R,T,a,'left',press=f['press'],bare=[(a,b,snap(c)) for a,b,c in f.get('bare',())],its=its,name=n); out['left']=pack(R,T,a); out['nyom']=[[s-1,list(fs)] for s,fs,_ in f['press']]
    os.makedirs('rep',exist_ok=True); json.dump(rep,open(f'rep/{n}.json','w')); json.dump(out,open(OUT+n+'.json','w')); ops=[]
    v=f['v']; k=0
    for q in sorted(f['ev'],key=lambda q:q[2]): ops.append(['p',round(q[2],5),q[1],dict(v=v[k] if isinstance(v,list) else round(v*(.8 if q[3]!=(-1 if q[0]==0 else 1) else 1.),2),**({'nema':True} if f.get('mute') else {}),**({'uveg':True} if f.get('uveg') else {}),**({'hely':float(x)} if f.get('hely') and (x:=(.03,.03,.1,.1,.2,.2)[k]) else {}))]); k+=1
    for q in f.get('bare',()): ops.append(['p',round(snap(q[2]),5),q[1],dict(csupasz='left')])
    json.dump(dict(hossz=f['hossz'],m=ops+f['m']),open(f'idok/{n}.json','w')); print(n,rep,round(time.time()-t0),'s',flush=True)
HOL=.185      # the index finger of the take lies so far left of its bridge
if __name__=='__main__':
    os.makedirs('idok',exist_ok=True); names=list(F) if sys.argv[1:]==['mind'] else sys.argv[1:]; [build(n) for n in names]
