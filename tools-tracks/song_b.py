"""B: guitar-led pop-rock in E, 156 bpm. Own melody and riff. 20 bars and a last hit."""
import sys; from band import *
PRE=12 # sixteenths of engine before the band comes in
BPM=156; q=60/BPM/4; BARS=20; L=int((BARS*16*q+2.4)*SR); step=lambda b,s=0:b*16+s
E,A,Bn,Cs,D,G,Fs=40,45,47,49,50,43,42
RIFF=[(0,2,E,'X'),(2,1,E,'m'),(3,2,A,'X'),(5,1,E,'m'),(6,2,Bn,'X'),(8,1,E,'m'),(9,1,E,'m'),(10,2,D,'X'),(12,2,A,'X'),(14,1,E,'m'),(15,1,E,'m')]
LICK=[(0,2,E,'X'),(2,1,E,'m'),(3,2,A,'X'),(5,1,E,'m'),(6,2,Bn,'X'),(8,1,59,'n'),(9,1,62,'n'),(10,2,64,'n'),(12,2,68,'/'),(14,2,64,'n')]
HALF=[(0,2,E,'X'),(2,1,E,'m'),(3,2,A,'X'),(5,1,E,'m'),(6,2,Bn,'X'),(8,1,E,'m'),(10,1,E,'m'),(12,1,E,'m'),(14,1,E,'m')]
ANSWER=[(8,2,76),(10,1,78),(11,2,80),(13,1,78),(14,2,83)]                       # synth replies to the guitar
CH=[A,E,Bn,Cs,A,E,Bn,Bn]                                                       # chorus roots
HOOK=[[(0,2,76),(2,2,76),(4,3,73),(7,3,76),(10,6,78)],[(0,3,80),(3,3,78),(6,2,76),(8,6,71)],[(0,2,78),(2,2,78),(4,3,75),(7,3,78),(10,6,80)],[(0,3,83),(3,3,80),(6,2,76),(8,6,80)],
      [(0,2,76),(2,2,76),(4,3,73),(7,3,76),(10,6,78)],[(0,3,80),(3,3,78),(6,2,76),(8,6,71)],[(0,2,78),(2,2,78),(4,3,80),(7,3,81),(10,6,83)],[(0,6,83),(8,2,78),(10,2,80),(12,2,81),(14,2,82)]]
def compose():
    gl,gr=Guitar(L,q,'green'),Guitar(L,q,'black'); g3=Guitar(L,q,'black'); ld=Guitar(L,q,'black'); bs=np.zeros(L); dr=Drums(L,q); clap=np.zeros((L,2)); st=np.zeros((L,2)); syn=np.zeros((L,2)); hook=np.zeros((L,2)); arp=np.zeros((L,2)); pad=np.zeros((L,2)); eng=np.zeros((L,2)); hooknotes=[]
    def riff(b,ev,both=True):
        for s,l,m,h in ev:
            for g in((gl,gr) if both else (gl,)): g.play(step(b,s),l,m,h,.8 if h=='m' else 1.)
    def bass(b,ev):
        for s,l,m in ev: add(bs,bassnote(m,l*q*.95),step(b,s)*q+R.normal(0,.003),db(R.normal(0,.5)))
    rb=[(s,l,(m-12 if m<52 else {59:35,62:38,64:28,68:32}[m])) for s,l,m,h in RIFF]; lb=[(s,l,(m-12 if m<52 else {59:35,62:38,64:40,68:44}[m])) for s,l,m,h in LICK]
    # 0-3 intro: guitar left alone with claps, then everybody
    for b in range(4): riff(b,[RIFF,LICK][b%2],b>=2)
    for b in (0,1):
        for s in(4,12): add(clap,crowdclap(),step(b,s)*q)
        dr.bar(b,k='x.....x...x.....'); dr.bar(b,h='x...x...x...x...')
    dr.bar(1,s='..........xxxxXX',t='............x.x.')
    for b in(2,3): bass(b,[rb,lb][b%2])
    # 4-7 verse: guitar asks, synth answers
    for b in range(4,8):
        riff(b,RIFF if b%2==0 else HALF); bass(b,rb if b%2==0 else [(s,l,m-12) for s,l,m,h in HALF])
        if b%2:
            for s,l,m in ANSWER: add(syn,supersaw(m,l*q*.9,5,.12,7500,dec=.12),step(b,s)*q); add(syn,supersaw(m-12,l*q*.9,3,.1,4000,dec=.12),step(b,s)*q,.6)
    for b in range(2,8):
        dr.bar(b,k='X..x..X...X..x..',S='....X.......X...',h='X.x.X.x.X.x.X.x.' if b!=7 else 'X.x.X.x.........')
        if b==7: dr.bar(b,s='........x.xx.XXX',t='..........x.....',l='...........x.x..')
        for s in(4,12): add(clap,crowdclap(7),step(b,s)*q,.55)
    dr.hit(step(2),'c'); dr.hit(step(4),'c',.8)
    # 8-11 stadium break: feet and hands, chugs creep in, the engine pulls everybody into the chorus
    for b in range(8,12):
        for s in(0,3,8,10) if b<11 else(0,3,6,8): dr.hit(step(b,s),'k',.65); dr.hit(step(b,s),'l',.22)
        for s in((6,12,14) if b%2==0 else(6,12,14,15)) if b<11 else(4,12): add(clap,crowdclap(14,.011),step(b,s)*q,2.3)
        for s in range(0,16,2):
            if b>=10: 
                for g in(gl,gr): g.play(step(b,s),1,E if b==10 else (E if s<8 else Bn),'m',.65+.03*s+.15*(b-10))
                bass(b,[(s,1.6,E-12 if b==10 or s<8 else Bn-12)])
        if b==11: dr.bar(b,s='x.x.x.x.xxxxXXXX'); add(pad,supersaw(59,16*q,7,.25,5000,att=.9*16*q,rel=.02),step(b)*q,.8)
    for s,l,m in ((0,2,64),(3,2,64),(6,2,67),(8,2,64)): 
        for g in(gl,gr): g.play(step(8,s),l*.8,m-24,'s'); 
        bass(8,[(s,l*.7,m-36)])
    add(eng,engine(2*16*q+.15,.62,1.75,back=.06),step(10)*q-.05,1.)
    # 12-19 chorus: big ringing chords, singing hook in synth and lead guitar, running sixteenths behind
    for b in range(12,20):
        r=CH[b-12]; last=b==19
        for s,l,h in((0,3,'X'),(3,1,'m'),(4,2,'X'),(6,2,'X'),(8,2,'m'),(10,3,'X'),(13,1,'m'),(14,2,'X')) if not last else((0,3,'X'),(3,3,'X'),(6,2,'X'),(8,1,'m'),(10,1,'m'),(12,1,'m'),(14,1,'m')):
            for g in(gl,gr): g.play(step(b,s),l,r,h,.8 if h=='m' else 1.)
        third=(0,7,12,16) if r!=Cs else(0,7,12,15)
        for s in(0,4,8,12): g3.play(step(b,s),3.6,r,'X',tones=third)
        bass(b,[(s,1.7,r-12) for s in range(0,16,2)])
        prev=None
        for s,l,m in HOOK[b-12]: add(hook,leadsynth(m,l*q*.92,prev),step(b,s)*q); ld.play(step(b,s),l,m-12,'n'); hooknotes.append((step(b,s)*q,l*q,m)); prev=m
        tri=[r+24+i for i in third[1:]]+[r+36]
        for s in range(16): add(arp,pan(supersaw(tri[(s*3)%4]+(12 if s%8==6 else 0),q*.7,3,.08,5000,dec=.06).mean(1),.6*(-1)**s),step(b,s)*q,1. if s%4==0 else .7)
        for i in third[1:]: add(pad,supersaw(r+12+i,16*q*.98,7,.2,3800,att=.02),step(b)*q,.33)
        dr.bar(b,k='X...x...X...x.x.' if b%2==0 else 'X...x.x.X...x...',S='....X.......X...' if not last else '....X...........',o='x.x.x.x.x.x.x.x.' if not last else 'x.x.x.x.........')
        if last: dr.bar(b,s='........xxxxXXXX',t='........x.x.....',l='............x.x.')
        for s in(4,12): add(clap,crowdclap(11),step(b,s)*q,.9)
        if b%2==1 and not last: add(clap,crowdclap(11),step(b,14)*q,.7)
    for b in(12,16): dr.hit(step(b),'c',1.1)
    # last hit
    e=step(20); 
    for g in(gl,gr): g.play(e,14,E,'X')
    g3.play(e,14,E,'X',tones=(0,7,12,16)); add(bs,bassnote(28,1.4),e*q); dr.hit(e,'k',1.1); dr.hit(e,'S'); dr.hit(e,'c',1.2); add(clap,crowdclap(12),e*q); add(hook,leadsynth(88,.9,83),e*q); ld.play(e,10,76,'n'); add(eng,engine(1.5,.8,1.5),e*q+.05,.8)
    return dict(gl=gl.b,gr=gr.b,g3=g3.b,ld=ld.b,bs=bs,dr=dr,clap=clap,syn=syn,hook=hook,arp=arp,pad=pad,eng=eng),dict(gl=gl.log,ld=ld.log,hook=hooknotes)
def mix(t,q=q,gain=5.2,lv={}):
    G=dict(gtr=1.2,g3=-7,ld=-8,bs=-5.5,dr=0,clap=-1.5,syn=-10,hook=-3,arp=-23,pad=-18,eng=-10); G.update(lv)
    d,k=t['dr'].out(); duck=lambda x,a: comp(x,-24,a,3,130,side=np.abs(k).max(1))
    gt=pan(ampsim(t['gl'],gain*.16),-.85)+pan(ampsim(t['gr'],gain*.19,.8,5600),.85); g3=pan(ampsim(t['g3'],.32,1,6200),0); g3[:,1]=np.roll(g3[:,1],int(.013*SR)); gt=level(gt,G['gtr']); gt=gt+.05*verb(gt,.7,5000,3)
    ld=ampsim(t['ld'],1.1,1,5600); ld=pan(ld,.1); ld=level(ld,G['ld']); ld=ld+pingpong(ld,3*q)*.5
    hook=level(t['hook'],G['hook']); syn=level(t['syn'],G['syn']); sy=hook+syn; sy=sy+.55*pingpong(sy,3*q)+.12*verb(sy,1.3,6500,5)
    cl=hp(t['clap'],200); cl=level(cl,G['clap']); cl=cl+.22*verb(cl,1.1,7000,7); en=level(t['eng'],G['eng']); en=en+.15*verb(en,1,4000,8)
    stems=dict(drums=level(d,G['dr'])+0*d,bass=pan(level(bassamp(t['bs']/3),G['bs']),0),guitars=gt+level(g3,G['g3']),lead=ld,synth=duck(sy,1.8)+duck(level(t['arp'],G['arp'])+level(hp(t['pad'],250),G['pad']),4),claps=cl,engine=en)
    room=verb(stems['drums'],.6,6000,9)*.07; stems['drums']=stems['drums']+room
    pre=int(PRE*q*SR); stems={k:np.concatenate([np.zeros((pre,2)),v]) for k,v in stems.items()}
    e0=np.zeros_like(stems['engine']); add(e0,engine(PRE*q+1.0,.7,1.55,back=.3),0); e0=level(e0,G['eng']+3); stems['engine']+=e0+.12*verb(e0,1,4000,8); return stems
if __name__=='__main__':
    import time; t0=time.time(); t,log=compose(); s=mix(t); x=sum(s.values())*.2; x=master(x); x=fade(x[:int(((BARS*16+PRE)*q+2.2)*SR)],None,700); n=sys.argv[1] if len(sys.argv)>1 else 'B'
    os.makedirs(f'{B}/work/stems_{n}',exist_ok=True); sf.write(f'{B}/work/{n}.wav',x,SR); [sf.write(f'{B}/work/stems_{n}/{k}.wav',v*.2,SR,subtype='FLOAT') for k,v in s.items()]; json.dump(log,open(f'{B}/work/{n}_notes.json','w')); mp3(x,f'{B}/work/{n}.mp3'); print('peak',np.abs(x).max(),'dur',len(x)/SR,'took',round(time.time()-t0,1))
    print({k:round(20*np.log10(rms(v)),1) for k,v in s.items()})
