"""A small rock band made of recorded CC0 instruments. A song file (song_*.py) says WHAT is played, this file knows HOW it sounds.
Drums: Virtuosity Drums. Guitars: Black And Green Guitars (left = green Gretsch, right = black Hofner). Bass: Growlybass. Claps and engine: Freesound CC0."""
import os,glob,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve,lfilter
from numba import njit
B=os.path.abspath(os.path.join(os.path.dirname(__file__),'..')); SR=44100; R=np.random.default_rng(11)
TUNE=json.load(open(f'{B}/work/tune.json')); NN=['c','db','d','eb','e','f','gb','g','ab','a','bb','b']; hz=lambda m:440*2**((m-69)/12)
db=lambda d:10**(d/20)
def flt(x,kind,f,n=2): return sosfilt(butter(n,np.array(f)/(SR/2) if np.ndim(f) else f/(SR/2),kind,output='sos'),x,axis=0)
lp=lambda x,f,n=2:flt(x,'low',f,n); hp=lambda x,f,n=2:flt(x,'high',f,n); bpf=lambda x,a,b,n=2:flt(x,'band',(a,b),n)
def peak(x,f,g,q=1.0):
    A=10**(g/40); w=2*np.pi*f/SR; a=np.sin(w)/2/q; b=[1+a*A,-2*np.cos(w),1-a*A]; c=[1+a/A,-2*np.cos(w),1-a/A]; return lfilter(np.array(b)/c[0],np.array(c)/c[0],x,axis=0)
def shelf(x,f,g,high=True):
    y=hp(x,f,1) if high else lp(x,f,1); return x+(db(g)-1)*y
_c={}
def load(path,mono=False):
    if path not in _c:
        x,s=sf.read(path,always_2d=True); x=x.astype(np.float64)
        if s!=SR: x=resample_poly(x,147,160,axis=0) if s==48000 else resample_poly(x,SR,s,axis=0)
        _c[path]=x
    x=_c[path]; return x.mean(1) if mono else x
def cut(x,on_ms=2,thr=.06): i=np.argmax(np.abs(x if x.ndim==1 else x.mean(1))>thr*np.abs(x).max()); return x[max(0,i-int(on_ms*SR/1000)):]
def speed(x,r):
    """Play x at speed r (number or curve)."""
    p=np.arange(0,len(x)-2,r) if np.ndim(r)==0 else np.cumsum(r); p=p[p<len(x)-2]; i=p.astype(int); f=p-i
    if x.ndim==2: f=f[:,None]
    a=x[np.maximum(i-1,0)]; b=x[i]; c=x[i+1]; d=x[np.minimum(i+2,len(x)-1)]; return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
def fade(x,n=None,ms=12):
    x=x[:n].copy() if n else x.copy(); k=min(len(x),int(ms*SR/1000)); w=np.linspace(1,0,k); x[-k:]*=w if x.ndim==1 else w[:,None]; return x
def add(buf,x,at,g=1.):
    i=int(round(at*SR)); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(buf)-i)
    if n>0:
        if buf.ndim==2 and x.ndim==1: x=np.stack([x,x],1)
        buf[i:i+n]+=g*x[:n]
def pan(x,p): a=(p+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)*1.414
@njit(cache=True)
def _env(d,thr,ratio,att,rel):
    g=np.empty(len(d)); e=0.
    for i in range(len(d)):
        o=20*np.log10(d[i]+1e-9)-thr; t=o*(1-1/ratio) if o>0 else 0.; k=att if t>e else rel; e=k*e+(1-k)*t; g[i]=-e
    return g
def comp(x,thr,ratio,att=10,rel=120,make=0,side=None):
    d=np.abs(x if side is None else side); d=d.max(1) if d.ndim==2 else d; g=db(_env(d,thr,ratio,np.exp(-1/(att*SR/1000)),np.exp(-1/(rel*SR/1000)))+make); return x*(g[:,None] if x.ndim==2 else g)
def ir(sec,dark,seed,pre=.012):
    r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR; o=[]
    for _ in range(2): w=r.normal(size=n); y=lp(w,dark)*np.exp(-t*6.9/sec)+.6*lp(w,900)*np.exp(-t*5/sec); o.append(y)
    y=np.stack(o,1); y=hp(y,180); y/=np.sqrt((y**2).sum(0)); return np.concatenate([np.zeros((int(pre*SR),2)),y])
def verb(x,sec=1.0,dark=6000,seed=1):
    x=x if x.ndim==2 else np.stack([x,x],1); h=ir(sec,dark,seed); return np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in(0,1)],1)

# ---------- guitar and bass
def gsample(gtr,m,kind='ord',vel='f'):
    n=NN[m%12]+str(m//12); 
    if kind=='stac' : fs=glob.glob(f'{B}/smp/bg/Samples/{gtr}/stac/staccato_{n}_rr*.wav')
    else: fs=glob.glob(f'{B}/smp/bg/Samples/{gtr}/ord/twang_{n}_{vel}_rr*.wav')
    f=str(R.choice(sorted(fs))); k=[v[1] for q,v in TUNE.items() if q.startswith(f'{gtr}/ord/twang_{n}_{vel}')] or [0]
    c=TUNE.get(f'{gtr}/ord/{os.path.basename(f)}',[0,np.median(k)])[1]; c=c if abs(c)<60 else 0
    x=cut(load(f,True)); x=x/np.sqrt(np.mean(x[:int(.25*SR)]**2)); return x,c
def gnote(gtr,m,d,kind='ord',cents=0,vib=0,slide=0):
    x,c=gsample(gtr,m,kind); n=int((d+.03)*SR); t=np.arange(n)/SR; k=(cents-c)/100+vib*np.clip((t-.12)/.15,0,1)*np.sin(2*np.pi*5.6*t)-slide*np.clip(1-t/.07,0,1); return fade(speed(x,2**(k/12)),int(d*SR),14)
def power(gtr,m,d,mute=False,tones=(0,7,12)):
    """Power chord with the strings struck one after another; muted = heel of the hand on the bridge."""
    b=np.zeros(int((d+.05)*SR)); st=R.uniform(.0015,.0045); det=R.normal(0,2.5)
    for i,s in enumerate(tones[:2] if mute else tones):
        y=gnote(gtr,m+s,d,'stac' if mute else 'ord',det+R.normal(0,1.5))
        if mute: t=np.arange(len(y))/SR; y=lp(y,1500,1)*np.exp(-t/.075)*1.25
        add(b,y,i*st,(1,.8,.62,.55)[min(i,3)])
    return b
def ampsim(x,gain,bright=0,cab=6000):
    """Tight low end, two clipping stages at 4x sample rate, then a closed-back guitar cabinet."""
    x=hp(x,105,1); x=peak(x,750,3,.7); u=resample_poly(x*gain,4,1); u=np.tanh(u+.18)-np.tanh(.18); s=butter(1,[90/(2*SR),7500/(2*SR)],'band',output='sos'); u=sosfilt(s,u); u=np.tanh(1.9*u); y=resample_poly(u,1,4)[:len(x)]
    y=hp(y,82,2); y=peak(y,125,2.5,1.1); y=peak(y,420,-3.5,.9); y=peak(y,2700,5+bright,.8); y=lp(y,cab,4); return y
class Guitar:
    """One take of one player: events are (step, length, notes, how)."""
    def __init__(s,L,q,gtr,late=0): s.b=np.zeros(L); s.q=q; s.g=gtr; s.log=[]
    def play(s,step,ln,m,how='X',g=1.,**k):
        q=s.q; at=step*q+R.normal(0,.0035); 
        if how=='X': y=power(s.g,m,ln*q*.97,**k)
        elif how=='m': y=power(s.g,m,min(ln*q,.17),True)
        elif how=='s': y=power(s.g,m,ln*q*.55,**k)            # short stab
        else: y=gnote(s.g,m,ln*q*.98,vib=.18 if ln>=4 else 0,slide=1 if how=='/' else 0)*1.15   # single string
        add(s.b,y,max(0,at),g*db(R.normal(0,.7))); s.log.append((round(step*q,4),round(ln*q,4),m,how))
def bassnote(m,d,hard=True):
    keys={}
    for f in glob.glob(f'{B}/smp/bass/sustain/*_{"ff" if hard else "f"}_rr*.wav'): keys.setdefault(TUNE['bass/sustain/'+os.path.basename(f)][0],[]).append(f)
    k=min(keys,key=lambda a:(abs(a-m),a)); f=str(R.choice(sorted(keys[k]))); c=TUNE['bass/sustain/'+os.path.basename(f)][1]; c=c if abs(c)<60 else 0
    x=cut(load(f,True),1); x=x/np.sqrt(np.mean(x[:int(.3*SR)]**2)); return fade(speed(x[:int(4*SR)],2**((m-k-c/100)/12)),int(d*SR),10)
def bassamp(x): lowp=lp(x,220,2); d=resample_poly(np.tanh(resample_poly(hp(x,200,1)*1.6,4,1)),1,4)[:len(x)]; d=lp(d,3200,2); return comp(.95*lowp+.34*d,-14,4,8,90)

# ---------- drums: every hit is the same strike heard by four microphones
MIX={'kick':dict(kickmic=1.0,snaremic=.05,oh=.35,room=.35),'snare':dict(kickmic=0,snaremic=.95,oh=.7,room=.6),'hh':dict(kickmic=0,snaremic=.1,oh=1.,room=.25),'tom':dict(kickmic=.35,snaremic=.35,oh=.9,room=.6),'cym':dict(kickmic=0,snaremic=0,oh=1.,room=.4)}
_last={}
def dhit(pat,group):
    c=sorted(glob.glob(f'{B}/smp/drums/Samples/oh/{pat}.flac')); f=[z for z in c if z!=_last.get(pat)] or c; f=str(R.choice(f)); _last[pat]=f; o=None
    for mic,g in MIX[group].items():
        if not g: continue
        p=f.replace('/oh/',f'/{mic}/',1).replace('oh_',f'{mic}_'); 
        if not os.path.exists(p): continue
        x=load(p); x=x if x.shape[1]==2 else np.repeat(x,2,1); o=x*g if o is None else o[:min(len(o),len(x))]+g*x[:min(len(o),len(x))]
    return o
class Drums:
    P={'k':('kick/oh_kick_snon_vl4_*','kick'),'s':('snare/oh_snare_center_vl3[0-6]','snare'),'S':('snare/oh_snare_rimshot_vl1[0-2]','snare'),'g':('snare/oh_snare_center_vl[68]','snare'),'h':('hh/oh_hh_closed_vl[34]_*','hh'),'H':('hh/oh_hh_half_vl[34]_*','hh'),'o':('hh/oh_hh_open_vl[34]_*','hh'),'t':('htom/oh_htom_center_vl1[4-6]','tom'),'l':('ltom/oh_ltom_center_vl1[4-6]','tom'),'c':('crash/oh_crash_crash_vl3_*','cym'),'r':('ride/oh_ride_bell_vl3_*','cym')}
    G={'k':1.,'s':1.,'S':1.,'g':1.5,'h':.55,'H':.5,'o':.55,'t':1.1,'l':1.15,'c':.75,'r':.5}
    def __init__(s,L,q): s.t={k:np.zeros((L,2)) for k in('kick','snare','hh','tom','cym')}; s.q=q
    def hit(s,step,k,v=1.):
        p,g=s.P[k]; x=dhit(p,g); x=x/(np.abs(x).max()+1e-9); x=x[:int((5 if g=='cym' else 1.2)*SR)]
        if g=='hh': x=fade(x,int((.45 if k in 'oH' else .16)*SR),40)
        add(s.t[g],x,max(0,step*s.q+R.normal(0,.002 if g=='kick' else .003)-.002),v*s.G[k]*db(R.normal(0,.6)))
    def bar(me,b,**rows):
        """rows: k='x...x...' one letter per sixteenth; X = accent, x = normal, - = soft"""
        for k,p in rows.items():
            for i,c in enumerate(p.replace(' ','')):
                if c in "Xx-": me.hit(b*16+i,k,{'X':1.,'x':.8,'-':.45}[c])
    def out(s):
        t=s.t; k=t['kick']; k=peak(peak(hp(k,42),330,-6,.9),3600,7,.8); k=np.tanh(1.5*k)/1.2
        sn=peak(peak(hp(t['snare'],110),210,3,1.2),4200,3.5,.8); sn=np.tanh(1.5*sn)/1.2; hh=hp(t['hh'],600)*.8; tm=np.tanh(1.3*peak(peak(t['tom'],110,4,.9),500,-4)); cy=hp(t['cym'],350)
        d=.95*k+.95*sn+.5*hh+.9*tm+.6*cy; smash=comp(d,-30,8,3,90,14); return comp(d+.35*hp(smash,110),-14,3.5,9,100),k

# ---------- claps, stomps, engine
CL=[('561119',[0]),('561089',[0]),('789991',[.55]),('463688',[.05]),('860150',[0]),('208875',[0]),('151219',[.65,1.4,1.95,2.45])]
def clapset():
    o=[]
    for f,ts in CL:
        x=load(f'{B}/work/fs_{f}.wav',True)
        for t in ts: y=cut(x[int(t*SR):int((t+.5)*SR)],1,.25); y=fade(y,int(.22*SR),80); o.append(y/np.sqrt(np.mean(y[:int(.03*SR)]**2)))
    return o
_cs=[]
def crowdclap(people=9,spread=.008):
    if not _cs: _cs.extend(clapset())
    b=np.zeros((int(.5*SR),2))
    for i in range(people): k=int(R.choice(len(_cs),p=np.array([.4,.4,.2,.4,1,.4,2,2,2,2])/10.8)); y=speed(_cs[k],2**(R.normal(0,1.5)/12)); add(b,pan(y,R.uniform(-.95,.95)),max(0,.012+R.normal(0,spread)),db(R.normal(0,2.5)))
    return b/np.abs(b).max()
def engine(d,r0,r1,start=10.6,back=.25):
    """Recorded V8 hot rod; the playing speed follows the revs so that it climbs from r0 to r1 and drops off at the end."""
    x=load(f'{B}/work/fs_146832.wav',True)[int(start*SR):]; n=int(d*SR); u=np.arange(n)/n; c=r0+(r1-r0)*np.clip(u/(1-back),0,1)**1.6; c=np.where(u>1-back,r1-(r1-r0)*.55*(u-1+back)/back,c); y=speed(x,c)[:n]; y=hp(y,55); y=np.tanh(2.2*y/np.sqrt(np.mean(y**2))*.35); t=np.arange(len(y))/SR; y*=np.minimum(1,t*14); y=fade(y,None,220)
    return np.stack([y,np.roll(y,int(.009*SR))],1)

# ---------- synths
def saw(f,n,ph=None):
    p=(np.cumsum(f) if np.ndim(f) else np.arange(n)*f)/SR+(R.random() if ph is None else ph); dt=(f if np.ndim(f) else np.full(n,f))/SR; p=p%1; y=2*p-1
    a=p<dt; t=p/dt; y=np.where(a,y-(2*t-t*t-1),y); a=p>1-dt; t=(p-1)/dt; return np.where(a,y-(t*t+2*t+1),y)
def supersaw(m,d,voices=5,width=.14,cutoff=6500,att=.004,rel=.06,dec=None,q0=None):
    n=int((d+rel)*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for i in range(voices): k=(i/(voices-1)*2-1) if voices>1 else 0; o+=pan(saw(hz(m+k*width),n),k*.8)
    o=lp(hp(o/voices**.5,hz(m)*.7,1),cutoff); e=np.minimum(1,t/att)*np.clip((d+rel-t)/rel,0,1)
    if dec: e*=.25+.75*np.exp(-t/dec)
    return o*e[:,None]
def leadsynth(m,d,prev=None):
    n=int((d+.05)*SR); t=np.arange(n)/SR; g=(m if prev is None else m+(prev-m)*np.exp(-t/.012))+.12*np.clip((t-.15)/.1,0,1)*np.sin(2*np.pi*5.8*t); f=hz(g)*np.ones(n); sq=saw(f,n,0)-saw(f,n,.5+.0); y=pan(.5*sq,0)+.6*pan(saw(f*1.004,n),-.5)+.6*pan(saw(f*.996,n),.5)
    e=np.minimum(1,t/.004)*(.65+.35*np.exp(-t/.12))*np.clip((d+.05-t)/.05,0,1); return lp(y,5200)*e[:,None]
def pingpong(x,tm,fb=.38,n=4,bright=3500):
    o=np.zeros_like(x); y=x.mean(1); 
    for i in range(1,n+1): k=int(i*tm*SR); o[k:]+=pan(lp(y[:-k],bright,1),.75*(-1)**i)*fb**i
    return o
# ---------- mix down
@njit(cache=True)
def _lim(p,look,rel,c):
    n=len(p); g=np.ones(n); r=1.
    for i in range(n):
        m=0.
        for j in range(i,min(n,i+look)): 
            if p[j]>m: m=p[j]
        t=min(1.,c/(m+1e-12)); r=t if t<r else min(t,r+(1-r)*rel); g[i]=r
    return g
def limiter(x,ceil=-1.6):
    p=np.maximum.reduce([np.abs(resample_poly(x[:,c],4,1)).reshape(-1,4).max(1) for c in(0,1)]); look=int(.0025*SR); g=_lim(p,look,1/(.06*SR),db(ceil)); k=look//2; g=np.convolve(np.concatenate([np.full(k,g[0]),g]),np.ones(k)/k)[k:k+len(g)]; g=np.minimum(g,_lim(p,look,1/(.06*SR),db(ceil)));  return x*g[:,None]
def rms(x): y=np.abs(x) if x.ndim==1 else np.abs(x).max(1); a=y>1e-4; return np.sqrt(np.mean(x[a]**2)) if a.any() else 1.
def level(x,d): return x*db(d)/rms(x)   # loudness of the part while it plays
def master(x,target=-14.,ceil=-1.6):
    import pyloudnorm as pl
    x=hp(x,34); x=peak(x,100,-2.5,.8); x=peak(x,3200,2.5,.7); x=shelf(x,8000,3); M=pl.Meter(SR); x=x*db(-16-M.integrated_loudness(x)); x=comp(x,-15,2.2,18,140,2)
    for _ in range(5): x=x*db(target+.15-M.integrated_loudness(x)); x=limiter(np.tanh(x*1.05)/1.05 if _<2 else x,ceil)
    return x
def mp3(x,path,rate='160k'): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1',path],input=x.astype(np.float32).tobytes(),check=True)
