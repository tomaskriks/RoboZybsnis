import subprocess,json,numpy as np,sys,os; sys.path.insert(0,'mus/venv/lib/python3.11/site-packages'); from scipy.signal import lfilter
P='/home/user/burzgis/public/music/'; SR=44100
for n in('theme','electro','band','dance'):
    pass
for n in('theme','electro','band','dance'):
    for s,r,c,g in(('','112k',2,0),('-calm','56k',1,1.2)): subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'mus/loops/{n}{s}.wav','-af',f'volume={g}dB','-ac',str(c),'-c:a','libmp3lame','-b:a',r,'-map_metadata','-1',P+n+s+'.mp3'],check=True)
loops={n:json.load(open(f'mus/loops/{n}.json')) for n in('theme','electro','band','dance')}
def dec(b): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','-','-f','f32le','-ac','2','-af','pan=stereo|c0=c0|c1=c0' if 0 else 'anull','-ar',str(SR),'-'],input=b,capture_output=True).stdout,np.float32).reshape(-1,2)
def ch(b): open('_t.mp3','wb').write(b); return int(subprocess.run(['ffprobe','-v','error','-show_entries','stream=channels','-of','csv=p=0','_t.mp3'],capture_output=True,text=True).stdout)
def load(b): x=dec(b); return x*(2**.5 if ch(b)==1 else 1)
def loud(x):  # loudest 0.1 s, weighted like the ear
    b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]; b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621]; y=lfilter(b2,a2,lfilter(b1,a1,x,axis=0),axis=0); e=(y**2).mean(1); w=int(.1*SR); e=np.concatenate([e,np.zeros(w)]); c=np.cumsum(np.r_[0,e]); return 10*np.log10((c[w:]-c[:-w]).max()/w+1e-12)
J=json.load(open(P+'music.json')); H=open(P+'hits.mp3','rb').read()
OLD={'win':('win',.95),'rev':('rev',1),'boost':('boost',.8),'smash':('smash',1),'crush':('crush',1),'land':('land',.6),'jump':('jump',.5),'pillow':('kick',.9),'drop':('drop',.6)}
PICK=dict(rev='B',boost='B',crush='B',bolt='C',smash='C',splash='C',drop='B',slide='B',jump='B',land='C',pillow='C',pop='B',win='B'); blob=b''; idx={}; vol={}
for k,c in PICK.items():
    b=open(f'snd/out/{k}-{c}.mp3','rb').read(); n=load(b)
    if k in OLD: q,v=OLD[k]; o,l=J['hits'][q]; a=loud(load(H[o:o+l]))+20*np.log10(v)
    else: x=np.fromfile(f'snd/a/{k}.f32',np.float32); a=loud(np.stack([x,x],1))+4.5
    v=10**((a-loud(n))/20); pk=float(abs(n).max()); vol[k]=round(min(v,1.1/pk),2); idx[k]=[len(blob),len(b),vol[k]]; blob+=b; print(k,c,'wanted',round(float(v),2),'used',vol[k],'peak',round(pk,2),'sec',round(len(n)/SR,2))
open(P+'real.mp3','wb').write(blob); json.dump({'hits':idx,'loops':loops},open(P+'new.json','w')); print(len(blob),loops); os.remove('_t.mp3')
