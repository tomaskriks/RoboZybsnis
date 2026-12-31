import sys,json,subprocess,numpy as np,librosa,pyloudnorm as pl; import measure
B=measure.__file__.rsplit('/src',1)[0]; SR=44100
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2)
P={'theme':152.02,'electro':150.03,'band':156,'dance':150}
for n in sys.argv[1:]:
    pre,L=json.load(open(f'{B}/loops/{n}.json')); A=None
    for f in(n,n+'-calm'):
        x=rd(f'{B}/loops/{f}.mp3'); a,b=int((pre+.1)*SR),int((pre+.1+L)*SR); assert b<len(x); l=x[a:b]; j=np.concatenate([l,l,l]); m=j.mean(1); s=len(l)
        d=np.abs(np.diff(m)); D=d[s-20:s+20].max()/np.percentile(d,99.9)   # a click would be a jump far above the usual steps
        same=np.corrcoef(x[a-2000:a+2000].mean(1),x[b-2000:b+2000].mean(1))[0,1]
        y=librosa.resample(m,orig_sr=SR,target_sr=22050); on=librosa.onset.onset_strength(y=y,sr=22050,hop_length=128); T=60/P[n]; t0=lambda k:np.argmax(np.array([np.interp((np.arange(k,k+16)*T+o)*22050/128,np.arange(len(on)),on).sum() for o in np.arange(0,T,.004)]))*4
        B0=lambda c:t0(c); nb=round(L/T); o1=np.array([np.interp(((np.arange(nb//2,nb//2+16))*T+o)*22050/128,np.arange(len(on)),on).sum() for o in np.arange(0,T,.004)]); o2=np.array([np.interp(((np.arange(nb+nb//2,nb+nb//2+16))*T+o)*22050/128,np.arange(len(on)),on).sum() for o in np.arange(0,T,.004)]); sh=(np.argmax(o2)-np.argmax(o1))*4
        import soundfile as sf; q=f'{B}/work/lc_{f}.wav'; sf.write(q,l,SR); M=measure.measure(q); H,Pc=librosa.effects.hpss(librosa.resample(l.mean(1),orig_sr=SR,target_sr=22050)); 
        print(f.ljust(14),'click',round(float(D),2),'ends match',round(float(same),3),'beats after the join shifted ms',sh,'| LUFS',M['LUFS'],'peak',M['true_peak_dB'],'bpm',M['bpm'],M['key'],'in scale',M['in_scale_pct'],'speech band',M['speech_band_dBFS'],'hits share',round(float((Pc**2).sum()/((Pc**2).sum()+(H**2).sum())),2),'silence',M['longest_silence_s'],flush=True)
