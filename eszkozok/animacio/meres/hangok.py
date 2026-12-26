# when a string is plucked: jumps of the high frequencies in the sound of a lesson. onsets(id, t0, t1)
import subprocess,numpy as np
from attekint import path
def onsets(v,a,b,gap=.055,k=5.0):
    fs=22050; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,a-.5)),'-t',str(b-a+1),'-i',path(v)[0],'-ac','1','-ar',str(fs),'-f','f32le','-'],capture_output=True).stdout,np.float32); hop=110; n=512
    F=np.lib.stride_tricks.sliding_window_view(np.r_[np.zeros(n//2,np.float32),x],n)[::hop]*np.hanning(n); S=np.abs(np.fft.rfft(F,axis=1)); f=np.fft.rfftfreq(n,1/fs); B=np.log(1e-4+S[:,(f>1800)&(f<9500)]); d=np.maximum(0,B[2:]-B[:-2]).mean(1); d=np.r_[0,d,0]
    med=np.median(d); mad=np.median(np.abs(d-med))+1e-6; T=[]; w=int(gap*fs/hop)
    for i in range(w,len(d)-w):
        if d[i]==d[i-w:i+w+1].max() and d[i]>med+k*1.48*mad: T.append((i*hop/fs+max(0,a-.5),float((d[i]-med)/mad)))
    return [(round(t,3),round(s,1)) for t,s in T if a<=t<=b]
if __name__=='__main__':
    import sys; print(onsets(sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),k=float(sys.argv[4]) if len(sys.argv)>4 else 5))
