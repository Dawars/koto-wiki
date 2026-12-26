# the untangled takes for the picture of the renderer, from the lesson's own camera
import json,sys,numpy as np,film
D='WIKI/eszkozok/animacio/proba/'
for n in sys.argv[1:]:
    q=film.take(n); r=q['m']; T=np.array(q['t']); hz=float(1/np.median(np.diff(T))); g=np.arange(T[0],T[-1],1/hz); ip=lambda M:np.stack([np.interp(g,T,np.array(M).reshape(len(T),-1)[:,k]) for k in range(np.array(M).reshape(len(T),-1).shape[1])],1)
    json.dump(dict(**{q['side']:dict(hz=hz,T=ip(q['T']).round(5).tolist(),R=ip(np.array(q['R']).reshape(len(T),9)).round(4).tolist(),ang=ip(q['ang']).round(4).tolist())},cams=r['cams'],t0=float(T[0]),t1=float(T[-1]),id=r['id']),open(D+n+'.json','w'))
