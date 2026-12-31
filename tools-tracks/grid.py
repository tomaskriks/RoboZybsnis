"""Find the beat grid of a steady clip: period and phase from a straight-line fit through the tracked beats, then which beats carry the snare."""
import sys,numpy as np,librosa
def grid(f,bpm):
    x,sr=librosa.load(f,sr=22050) if isinstance(f,str) else f; h=128; S=np.abs(librosa.stft(x,n_fft=1024,hop_length=h)); fr=librosa.fft_frequencies(sr=sr,n_fft=1024); L=np.log1p(20*S/S.max()); fl=lambda a,b:np.maximum(0,np.diff(L[(fr>=a)&(fr<b)],axis=1)).mean(0)
    on=fl(30,8000); t=(np.arange(len(on))+1)*h/sr; best=None
    for b in np.arange(bpm*.985,bpm*1.015,.02):
        T=60/b; z=np.abs(np.sum(on*np.exp(-2j*np.pi*t/(T)))) + .5*np.abs(np.sum(on*np.exp(-2j*np.pi*t/(T/2))))
        if best is None or z>best[0]: best=(z,b)
    b=best[1]; T=60/b; ph=np.linspace(0,T,100,endpoint=False); sm=np.convolve(on,np.hanning(9)/4,'same'); sc=[np.interp(np.arange(p,t[-1],T),t,sm).mean() for p in ph]; p=ph[int(np.argmax(sc))]
    # drift: best local offset of each 4-beat stretch
    dr=[]
    for k in range(0,int((t[-1]-p)/T)-4,4):
        g=p+T*(k+np.arange(4)); o=np.arange(-.05,.051,.004); v=[np.interp(g+q,t,sm).sum() for q in o]; dr.append(o[int(np.argmax(v))]*1000)
    beats=np.arange(p,t[-1],T); hi=fl(2000,8000); lo=fl(30,120); e=lambda c: np.array([np.interp(np.arange(q-.02,q+.03,.005),t,c).max() for q in beats]); H,Lw=e(hi),e(lo); return dict(bpm=round(b,2),first=round(p,3),drift_ms=np.round(dr).astype(int).tolist(),snare=[round(float(H[i::4].mean()),3) for i in range(4)],kick=[round(float(Lw[i::4].mean()),3) for i in range(4)],beats=beats)
if __name__=='__main__':
    for a in sys.argv[1:]:
        f,b=a.split(':'); g=grid(f,float(b)); x,sr=librosa.load(f,sr=8000); r=20*np.log10(librosa.feature.rms(y=x,frame_length=8000,hop_length=4000)[0]+1e-4); g.pop('beats'); print(f,g,'\n   level per 0.5 s',r.astype(int).tolist())
