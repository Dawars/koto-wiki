# SAM 3 on the demonstrations: the black rings and the ivory plates of the picks.  sam_maszk.py line-of-hmr.tsv ...  -> sam/<name>.json
import torch,time,cv2,numpy as np,sys,json,os,glob,subprocess
from transformers import Sam3Processor,Sam3Model
from PIL import Image
D='mps'; p=glob.glob('CACHE/huggingface/hub/models--facebook--sam3/snapshots/*')[0]; m=Sam3Model.from_pretrained(p,dtype=torch.float32).to(D).eval(); pr=Sam3Processor.from_pretrained(p); rng=np.random.default_rng(0)
def pictures(p,ts):
    n=len(ts); r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,ts[0]-.004):.3f}','-i',p,'-frames:v',str(n),'-vf','scale=1920:-2','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; h=len(r)//n//1920//3; return np.frombuffer(r[:n*h*1920*3],np.uint8).reshape(n,h,1920,3)
TX=[('black ring',.5),('white plastic piece',.10)]; txt={t:pr(text=t,return_tensors='pt').to(D) for t,_ in TX}
for a in sys.argv[1:]:
    side,name,v,t0,t1,f,p_,foc=a.split('|'); out=f'sam/{name}.json'
    if os.path.exists(out): continue
    L=[json.loads(l) for l in open(f)]; IM=pictures(p_,[l['t'] for l in L]); hz=1/np.median(np.diff([l['t'] for l in L])); step=max(1,round(hz/float(os.environ.get('HZ','10')))); R=[]; s=time.time()
    for i in range(0,len(L),step):
        l=L[i]
        if not l['hands'] or i>=len(IM): continue
        h=np.array(max(l['hands'],key=lambda h:sum(q[2] for q in h['p']))['p']); g=h[:,2]>.15; H=IM.shape[1]; q=np.c_[h[:,0]*1920,(1-h[:,1])*H][g]
        if len(q)<6: continue
        x0,y0=np.maximum(q.min(0)-[110,60],0).astype(int); x1,y1=np.minimum(q.max(0)+[110,120],[1920,H]).astype(int); c=IM[i][y0:y1,x0:x1]; I=pr(images=Image.fromarray(c),return_tensors='pt').to(D); W=[]
        with torch.no_grad():
            em=m.get_vision_features(pixel_values=I['pixel_values'])
            for t,th in TX: o=m(vision_embeds=em,input_ids=txt[t]['input_ids'],attention_mask=txt[t]['attention_mask']); r=pr.post_process_instance_segmentation(o,threshold=th,mask_threshold=.5,target_sizes=[list(c.shape[:2])])[0]; W.append([(float(q),k.cpu().numpy().astype(np.uint8)) for q,k in zip(r['scores'],r['masks'])])
        rings=[(q,k) for q,k in W[0] if 150<k.sum()<12000]; P=[]; DT=[cv2.distanceTransform(1-r,cv2.DIST_L2,3) for _,r in rings]
        for q,k in sorted(W[1],key=lambda w:-w[0])[:14]:
            ys,xs=np.nonzero(k)
            if not 80<len(xs)<9000: continue
            d=[float(D_[ys,xs].min()) for D_ in DT]
            if not d or min(d)>9: continue
            j=rng.permutation(len(xs))[:110]; P.append(dict(s=round(q,2),n=int(len(xs)),ring=int(np.argmin(d)),p=np.stack([xs[j]+x0,ys[j]+y0],1).tolist(),far=float(DT[int(np.argmin(d))][ys,xs].max())))
        R.append(dict(t=l['t'],rings=[dict(s=round(q,2),n=int(k.sum()),c=[float(np.nonzero(k)[1].mean()+x0),float(np.nonzero(k)[0].mean()+y0)]) for q,k in rings],plates=P))
    json.dump(R,open(out,'w')); print(name,len(R),'pictures',round((time.time()-s)/max(1,len(R)),2),'s each | rings',np.mean([len(r['rings']) for r in R]).round(1),'plates',np.mean([len(r['plates']) for r in R]).round(1),flush=True)
