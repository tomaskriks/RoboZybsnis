"""Game loops from the four picked tracks: <name>.mp3 (action, with the engine start in front) and <name>-calm.mp3 (thinking music) on the same timeline.
The loop repeats exactly: everything that rings past the end is laid over the beginning."""
import sys,re,librosa; from band import *; import pyloudnorm as pl; from grid import grid; from aimaster import eq,rd
OUT=f'{B}/loops'; os.makedirs(OUT,exist_ok=True); G=.3   # G: seconds of the loop repeated after its end, so an mp3 player's small offset does no harm
lufs=lambda x: pl.Meter(SR).integrated_loudness(x)
def wrap(x,pre,L):
    a,l=int(round(pre*SR)),int(round(L*SR)); y=np.zeros((a+3*l+len(x),2)); y[:a]=x[:a]
    for k in range(3): add(y,x[a:],(a+k*l)/SR)
    return y[:a+2*l+int(2*SR)]
def cutout(y,pre,L,vol): n=int((pre+L+G)*SR); y=y[:n]; return y*db(vol-lufs(y[int(pre*SR):]))
def save(n,act,calm,pre,L):
    act=cutout(act,pre,L,-14.7); act=limiter(act,-1.2); calm=cutout(calm,pre,L,-18.1); calm[:int(pre*SR)]*=np.linspace(0,1,int(pre*SR))[:,None]
    for f,x,r,c in((n,act,'112k',2),(n+'-calm',calm,'56k',1)): sf.write(f'{OUT}/{f}.wav',x,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{OUT}/{f}.wav','-ac',str(c),'-c:a','libmp3lame','-b:a',r,'-map_metadata','-1',f'{OUT}/{f}.mp3'],check=True)
    json.dump([round(pre,6),round(L,6)],open(f'{OUT}/{n}.json','w')); print(n,'pre',round(pre,3),'loop',round(L,3),flush=True)
def band(n,mod):
    s=open(f'{B}/src/{mod}.py').read(); s=s[:s.index("if __name__")] if "if __name__" in s else s
    i=s.index('    e=step(20)' if mod=='song_b' else '    e=step(18)'); j=s.index('    return dict(gl=gl.b',i); s=s[:i]+f"    dr.hit(step(BARS),'c',.9)\n"+s[j:]; M={'__name__':mod}; exec(s,M)
    t,_=M['compose'](); q=M['q']; L=M['BARS']*16*q; import song_b as SB; pre=SB.PRE*q
    x=sum(M['mix']({k:(v.copy() if isinstance(v,np.ndarray) else v) for k,v in t.items()}).values())*.2; act=master(wrap(x,pre,L))
    # thinking version: bass, soft chords and running notes stay; the band moves to the next room, the tune only hums along
    c=M['mix']({k:(v.copy() if isinstance(v,np.ndarray) else v) for k,v in t.items()},lv=dict(hook=-17,syn=-20,arp=-13,pad=-6,g3=-14)); g=lp(c['guitars'],1300,2)*db(-9); dr=hp(c['drums'],5500,2)*db(-9)+lp(c['drums'],110,2)*db(-9); y=c['bass']*db(-2)+g+c['synth']*db(3)+dr+hp(c['claps'],300)*db(-16); y=lp(y,7000,1)
    save(n,act,comp(wrap(y*.2,pre,L),-24,2,15,160),pre,L)
def ai(n,job):
    import ai_finish as F; j=dict(F.JOBS[job]); N=16; j['bars']=N; x,_=eq(rd(f'{B}/gen/{j["take"]}.wav')); y=librosa.resample(x.mean(1).astype(np.float32),orig_sr=SR,target_sr=22050); g=grid((y,22050),j['bpm']); T=60/g['bpm']; p=g['first']; L=N*4*T; pre=3*T
    C=librosa.feature.chroma_cqt(y=librosa.effects.harmonic(y,margin=2),sr=22050,hop_length=512); bc=lambda b:C[:,int((p+b*4*T)*43.066):int((p+(b+1)*4*T)*43.066)].mean(1); print(n,'bar',N,'against bar 0, notes alike:',round(float(np.corrcoef(bc(N),bc(0))[0,1]),2),'bar 8:',round(float(np.corrcoef(bc(8),bc(0))[0,1]),2))
    x=level(x,-6); lead=int(.03*SR); i0=int(p*SR)-lead; mus=x[max(0,i0):]; mus=np.concatenate([np.zeros((max(0,-i0),2)),mus]); l=int(round(L*SR)); mus=mus[:l+lead+int(.06*SR)].copy(); 
    w=np.linspace(0,1,lead)[:,None]; mus[:lead]*=np.sin(w*np.pi/2); k=len(mus)-l; e=np.ones(k); e[lead-int(.02*SR):]=np.cos(np.linspace(0,1,k-lead+int(.02*SR))*np.pi/2); mus[l:]*=e[:,None]   # the take hands over to its own beginning on the downbeat
    tl=int((pre+L+3)*SR); base=np.zeros((tl,2)); add(base,mus,pre-lead/SR); b=lambda bar,beat=0.: pre+(bar*4+beat)*T; clap,kick,eng=(np.zeros((tl,2)) for _ in range(3))
    k=j['brk']; t=np.arange(tl)/SR; duck=np.interp(t,[b(k)-.02,b(k)+.01,b(k+2)-.03,b(k+2)-.005],[0,1,1,0])[:,None]; thin=hp(lp(base,1800,1),160)*db(-9); act=base*(1-duck)+thin*duck
    add(eng,engine(pre+1.0,.7,1.55,back=.3),0); add(eng,engine(8*T+.1,.62,1.75,back=.06),b(k)-.03)
    for bar in(k,k+1):
        for s in((0,1.5,2) if bar==k else(0,.75,1.5,2)): y=dhit('kick/oh_kick_snon_vl4_*','kick'); add(kick,y/np.abs(y).max(),b(bar,s)+R.normal(0,.003))
        for s in((1,2.5,3,3.75) if bar==k else(1,2.5,3,3.5,3.75)): add(clap,crowdclap(14,.011),b(bar,s)-.012,2.2)
    for bar in range(4,N):
        if bar not in(k,k+1): [add(clap,crowdclap(10),b(bar,s)-.012) for s in(1,3)]
    y=dhit('crash/oh_crash_crash_vl3_*','cym'); y=fade(y/np.abs(y).max(),int(2.5*SR),900); add(kick,y*.5,b(k+2)); add(kick,y*.4,b(N))
    clap=level(hp(clap,200),F.V['clap']); clap=clap+.25*verb(clap,1.1,7000,7); eng=level(eng,F.V['eng']); eng=eng+.12*verb(eng,1,4000,8); kick=np.tanh(1.6*hp(kick,42))*db(-7); kick=kick+.2*verb(kick,.8,4000,9)
    act=master(wrap((act+clap+eng+kick)*.4,pre,L))
    # thinking version: only the ringing part of the take (hits removed), darker, with a light recorded hi-hat
    W=wrap(base,pre,L); H=np.stack([librosa.effects.harmonic(W[:,c].astype(np.float32),margin=(2.2,1.),kernel_size=(41,17),n_fft=4096) for c in(0,1)],1).astype(float); H=lp(hp(H,60),1900,2); H=H+.25*verb(H,1.2,3000,4)
    D=Drums(len(W),T/4); [D.bar(z,h='x.-.x.-.x.-.x.-.') for z in range(2*N)]; hh=np.zeros_like(W); add(hh,hp(D.t['hh'],600),pre); hh=hh[:len(W)]; calm=level(H,-14)+level(hh,-34); save(n,act,comp(calm,-24,2,15,160),pre,L)
J={'theme':lambda:ai('theme','C'),'electro':lambda:ai('electro','D'),'band':lambda:band('band','song_b'),'dance':lambda:band('dance','song_c')}
if __name__=='__main__': [J[n]() for n in sys.argv[1:]]
