# SAM 3D Body (HMR, gives the parameters of the MHR body model), hand decoder only, on the stretches measured here. hmr.py side:name:id:t0:t1:jsonl:video:focal ...  (from hmr.tsv)
import sys,os,json,time,glob
os.environ['MOMENTUM_ENABLED']='0'; os.environ.setdefault('PYTORCH_ENABLE_MPS_FALLBACK','1')
B='WORK/'; sys.path[:0]=[B+'sam3d/code']
import warnings; warnings.filterwarnings('ignore')
import torch,cv2,numpy as np
DEV=os.environ.get('DEV','mps'); torch.Tensor.cuda=lambda s,*a,**k:s.to(DEV)
_load=torch.hub.load; torch.hub.load=lambda repo,name,source='github',**k:_load(B+'sam3d/dinov3',name,source='local',**k)
from sam_3d_body.build_models import load_sam_3d_body
from sam_3d_body.data.utils.prepare_batch import prepare_batch
from sam_3d_body.data.transforms import Compose,GetBBoxCenterScale,TopdownAffine,VisionTransformWrapper
from sam_3d_body.utils import recursive_to
from torchvision.transforms import ToTensor
s=glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--facebook--sam-3d-body-dinov3/snapshots/*'))[0]
a=time.time(); model,cfg=load_sam_3d_body(s+'/model.ckpt',device=DEV,mhr_path=s+'/assets/mhr_model.pt'); print('loaded',round(time.time()-a,1),'s',model.backbone_dtype,flush=True)
class OnCpu(torch.nn.Module):
    def __init__(s,m): super().__init__(); s.__dict__['m']=m.cpu()
    def forward(s,*a): return tuple(x.float().to(DEV) for x in s.m(*[x.cpu() if torch.is_tensor(x) else x for x in a]))
for m in list(model.modules()):
    if isinstance(getattr(m,'mhr',None),torch.nn.Module): m.mhr=OnCpu(m.mhr)
tf=Compose([GetBBoxCenterScale(padding=.9),TopdownAffine(input_size=cfg.MODEL.IMAGE_SIZE,use_udp=False),VisionTransformWrapper(ToTensor())])

import subprocess
def pictures(p,ts):
    a=ts[0]; n=len(ts); r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,a-.004):.3f}','-i',p,'-frames:v',str(n),'-vf','scale=1920:-2','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; h=len(r)//n//1920//3; return np.frombuffer(r[:n*h*1920*3],np.uint8).reshape(n,h,1920,3)
def cat(B_):
    if torch.is_tensor(B_[0]): return torch.cat(B_,0)
    if isinstance(B_[0],dict): return {k:cat([b[k] for b in B_]) for k in B_[0]}
    return B_[0]
BATCH=int(os.environ.get('BATCH','8')); HZ=float(os.environ.get('HZ','10'))
for a in sys.argv[1:]:
    side,name,v,t0,t1,f,p,foc=a.split('|'); out=f'hmr/{name}.npz'
    if os.path.exists(out) and not os.environ.get('UJRA'): continue
    L=[l for l in map(json.loads,open(f)) if l['hands']]; T=np.array([l['t'] for l in L]); full=[l['t'] for l in map(json.loads,open(f))]; IM=pictures(p,full); W,H=1920,IM.shape[1]; hz=1/np.median(np.diff(T)); step=max(1,round(hz/HZ)); Q=[]
    for l in L[::step]:
        h=np.array(max(l['hands'],key=lambda h:sum(q[2] for q in h['p']))['p']); g=h[:,2]>.15; q=np.c_[h[:,0]*W,(1-h[:,1])*H][g]
        if len(q)<6: continue
        c=(q.min(0)+q.max(0))/2; e=max(np.ptp(q,0))*1.35; box=np.r_[c-e/2,c+e/2]; im=IM[min(len(IM)-1,full.index(l['t']))]
        if side=='left': im=im[:,::-1].copy(); box[[0,2]]=W-box[[2,0]]-1
        fo=float(foc)*W; K=torch.tensor([[[fo,0,W/2],[0,fo,H/2],[0,0,1]]],dtype=torch.float32); Q.append((l['t'],box,prepare_batch(im,tf,box[None].astype(np.float32),cam_int=K)))
    R=[]; a_=time.time()
    for i in range(0,len(Q),BATCH):
        with torch.no_grad(): b=recursive_to(cat([q[2] for q in Q[i:i+BATCH]]),DEV); model._initialize_batch(b); o=model.forward_step(b,decoder_type='hand')['mhr_hand']
        R.append({k:o[k].detach().float().cpu().numpy() for k in ('pred_joint_coords','joint_global_rots','pred_cam_t','pred_keypoints_2d')})
    c={k:np.concatenate([r[k] for r in R]) for k in R[0]}; kp=c['pred_keypoints_2d'][:,21:42]
    if side=='left': kp=kp.copy(); kp[...,0]=W-1-kp[...,0]
    np.savez(out,t=np.array([q[0] for q in Q]),J=c['pred_joint_coords'],G=c['joint_global_rots'],cam=c['pred_cam_t'],kp=kp,W=W,H=H,side=side); print(name,len(Q),'pictures',round((time.time()-a_)/len(Q),2),'s each',flush=True)
