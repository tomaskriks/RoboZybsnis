import sys,numpy as np,librosa,glob
E=[40,63,100,160,250,400,630,1000,1600,2500,4000,6300,10000,16000]
def ltas(f):
    x,sr=librosa.load(f,sr=44100,duration=60) if isinstance(f,str) else (f,44100); S=(np.abs(librosa.stft(x,n_fft=4096))**2).mean(1); fr=librosa.fft_frequencies(sr=sr,n_fft=4096); v=np.array([10*np.log10(S[(fr>=c/1.26)&(fr<c*1.26)].sum()+1e-12) for c in E]); return v-10*np.log10((10**(v/10)).sum())
if __name__=='__main__':
    print('Hz'.ljust(24),*[str(e).rjust(6) for e in E]); r=[]
    for f in sorted(glob.glob('calib/rock*.mp3')): v=ltas(f); r.append(v); print(f[6:30].ljust(24),*[f'{a:6.1f}' for a in v])
    r=np.median(r,0); np.save('work/rock_ltas.npy',r); print('median rock'.ljust(24),*[f'{a:6.1f}' for a in r])
    for f in sys.argv[1:]: print(f[-24:].ljust(24),*[f'{a:6.1f}' for a in ltas(f)])
