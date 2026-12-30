# times.mjs from the pieces, in the order of the pages; the resting left hand for the films of the right hand
import json,glob,numpy as np,film,films
from films import OUT,F,still,pack
from film import compose,polish
A_='WIKI/tools/animation/'; idok={}
R,T,a=compose([still('bal_ato',545.5,0,.6,9,8)],30,'left'); R,T,a,rep,_=polish(R,T,a,'left',press=[(8,(1,2),lambda t:(0.,1.))],its=200); print('resting left hand',rep); q=pack(R[:2]*0+R[15],T[:2]*0+T[15],a[:2]*0+a[15]); q['hz']=.01
for n in F:
    d=json.load(open(f'idok/{n}.json')); P=[x for x in d['m'] if x[0]=='p']
    for i,x in enumerate(P):      # a string plucked again at once is stopped by the pick first
        if any(0<x[1]-y[1]<.2 and x[2]==y[2] for y in P[:i]): x[3]['gyors']=True
    idok[n]=d; m=json.load(open(OUT+n+'.json'))
    if 'left' not in m or m['left'].get('hz')==.01: m['left']=q; json.dump(m,open(OUT+n+'.json','w'))
f=lambda x:json.dumps(x,ensure_ascii=False,separators=(', ',': '))
open(A_+'times.mjs','w').write("// Made by measuring/films.py and measuring/osszeir.py: what sounds when, from the measured movements. Not to be changed by hand.\nexport const idok = {\n"+''.join(f"  '{n}': {{ hossz: {d['hossz']}, m: [{', '.join(f(x) for x in d['m'])}] }},\n" for n,d in idok.items())+"};\n"); print(len(idok),'films')
