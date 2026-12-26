# every picture of the finished films: is the koto there, is the size right, how long, does it have sound.  filmcheck.py [name ...]
import subprocess,sys,json,glob,os,numpy as np
from concurrent.futures import ThreadPoolExecutor as X
A='WIKI/sablon/anim/'; N=sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(A+'*.webm'))
idok=json.loads(subprocess.run(['node','-e',"import('WIKI/eszkozok/animacio/idok.mjs').then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.idok).map(([k,v])=>[k,[v.hossz,Math.min(...v.m.filter(x=>x[0]!=='b').map(x=>x[1]))]])))))"],capture_output=True,text=True).stdout)
def one(n):
    o=[]
    for e,dec in (('.webm',['-c:v','libvpx-vp9']),('.mp4',[])):
        r=subprocess.run(['ffmpeg','-v','error',*dec,'-i',A+n+e,'-vf','alphaextract,scale=96:20','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True); a=np.frombuffer(r.stdout,np.uint8).reshape(-1,1920) if r.stdout else np.zeros((1,1920)); m=a.mean(1); s=subprocess.run(['ffmpeg','-v','error','-i',A+n+e,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout; q=np.abs(np.frombuffer(s,np.float32)); first=np.argmax(q>.02)/8000 if len(q) and (q>.02).any() else None
        o.append((e,len(a),round(float(m.min()),1),round(float(m.max()),1),int(m.argmin()),None if first is None else round(first,3),r.stderr.decode()[:80]))
    h,f=idok[n]; bad=[x for x in o if abs(x[1]-h*60)>2 or x[2]<.8*x[3] or x[5] is None or abs(x[5]-f)>.06 or x[6]]
    return n,h,f,o if bad else None
with X(4) as x: R=list(x.map(one,N))
for r in R:
    if r[3]: print(*r)
print(len(R),'films checked,',sum(r[3] is None for r in R),'fine')
