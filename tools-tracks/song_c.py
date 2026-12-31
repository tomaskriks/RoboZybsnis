"""C: synth-led dance-pop with rock guitars in A, 150 bpm, four on the floor. Own melody. 18 bars and a last hit."""
import sys; from band import *; import song_b as SB
BPM=150; q=60/BPM/4; BARS=18; L=int((BARS*16*q+2.4)*SR); step=lambda b,s=0:b*16+s
A,Fs,D,E,Bn=45,42,50,40,47
ROOT=[A,Fs,D,E]
HOOK=[[(0,1,69),(1,1,73),(2,2,76),(5,1,76),(6,2,78),(9,1,76),(10,2,73),(12,2,71),(14,2,73)],[(0,1,69),(1,1,73),(2,2,78),(5,1,78),(6,2,81),(9,1,78),(10,2,76),(12,4,73)],
      [(0,1,69),(1,1,74),(2,2,78),(5,1,78),(6,2,81),(9,1,83),(10,2,81),(12,2,78),(14,2,76)],[(0,1,71),(1,1,76),(2,2,80),(5,1,80),(6,2,83),(9,1,80),(10,2,83),(12,4,88)]]
GALLOP=[(0,2,'X'),(2,1,'m'),(3,1,'m'),(4,2,'X'),(6,1,'m'),(7,1,'m'),(8,2,'X'),(10,2,'X'),(12,1,'m'),(13,1,'m'),(14,2,'X')]
STAB=[(3,1.4,'s'),(8,1.4,'s'),(11,1.4,'s'),(14,2,'X')]
def compose():
    gl,gr=Guitar(L,q,'green'),Guitar(L,q,'black'); g3=Guitar(L,q,'green'); ld=Guitar(L,q,'black'); bs=np.zeros(L); dr=Drums(L,q); z=lambda:np.zeros((L,2)); clap,syn,hook,arp,pad,eng=z(),z(),z(),z(),z(),z(); notes=[]
    def hk(b,i,g=1.,guitar=False):
        prev=None
        for s,l,m in HOOK[i]:
            add(hook,leadsynth(m,l*q*.85,None),step(b,s)*q,g); add(hook,supersaw(m,l*q*.85,5,.13,8000,dec=.15),step(b,s)*q,.5*g); notes.append((step(b,s)*q,l*q,m))
            if guitar: ld.play(step(b,s),l,m-12,'n')
    def chug(b,ev,r,v=1.):
        for s,l,h in ev:
            for g in(gl,gr): g.play(step(b,s),l,r,h,v*(.8 if h=='m' else 1.))
    def bass(b,r,pat=range(0,16,2)):
        for s in pat: add(bs,bassnote((r-12) if r-12>=28 else r,1.7*q),step(b,s)*q+R.normal(0,.002),db(R.normal(0,.5)))
    floor='X...X...X...X...'
    # 0-3 synth hook, guitars answer in stabs; 4-7 guitars take over
    for b in range(4):
        hk(b,b%4,.9,True); dr.bar(b,k=floor,h='..x...x...x...x.')
        for s in(4,12): add(clap,crowdclap(),step(b,s)*q)
        chug(b,STAB,ROOT[b]); 
        if b>=2: bass(b,ROOT[b])
        if b==3: dr.bar(b,s='........x.x.xxXX')
    for b in range(4,8):
        r=ROOT[b-4]; chug(b,GALLOP,r); bass(b,r); dr.bar(b,k='X...X.x.X...X.x.',S='....X.......X...',h='x.x.x.x.x.x.x.x.' if b<7 else 'x.x.x.x.........')
        for s in(4,12): add(clap,crowdclap(7),step(b,s)*q,.6)
        for s,m in((2,r+31),(3,r+28),(6,r+31),(10,r+36),(11,r+31),(14,r+36)) if r!=Fs else((2,r+31),(3,r+27),(6,r+31),(10,r+36),(11,r+31),(14,r+36)): add(syn,supersaw(m,q*.8,5,.13,7000,dec=.09),step(b,s)*q)
        if b==7: dr.bar(b,s='........x.xxXXXX',t='............x.x.')
    dr.hit(step(4),'c'); 
    # 8-9 claps and engine
    for b in(8,9):
        for s in((0,6,8) if b==8 else(0,3,6,8)): dr.hit(step(b,s),'k',.75)
        for s in((4,10,12,15) if b==8 else(4,10,12,14)): add(clap,crowdclap(14,.011),step(b,s)*q,2.6)
        for s in range(0,16,2): 
            for g in(gl,gr): g.play(step(b,s),1,E,'m',.5+.03*(s+16*(b-8))/2)
        add(pad,supersaw(64,16*q,7,.25,5000,att=.9*16*q,rel=.02),step(b)*q,.5+.3*(b-8))
    dr.bar(9,s='........xxxxXXXX'); add(eng,engine(2*16*q+.12,.62,1.75,back=.06),step(8)*q-.05)
    # 10-17 chorus
    for b in range(10,18):
        i=(b-10)%4; r=ROOT[i]; hk(b,i,1.,True); bass(b,r)
        for s,l,h in((0,3,'X'),(3,1,'m'),(4,2,'X'),(6,2,'X'),(8,3,'X'),(11,1,'m'),(12,2,'X'),(14,2,'X')):
            for g in(gl,gr): g.play(step(b,s),l,r,h,.8 if h=='m' else 1.)
        tr=(0,7,12,15) if r==Fs else(0,7,12,16)
        for s in(0,8): g3.play(step(b,s),7.6,r,'X',tones=tr)
        for j in tr[1:]: 
            for s in(0,3,6,8,11,14): add(pad,supersaw(r+12+j,q*1.6,5,.18,5200,att=.004),step(b,s)*q,.33)
        tri=[r+24+j for j in tr[1:]]+[r+36]
        for s in range(16): add(arp,pan(supersaw(tri[(s*3)%4],q*.7,3,.08,5000,dec=.06).mean(1),.6*(-1)**s),step(b,s)*q,1. if s%4==0 else .7)
        dr.bar(b,k='X...X...X...X.x.',S='....X.......X...',o='..x...x...x...x.',h='x.-.x.-.x.-.x.-.')
        for s in(4,12): add(clap,crowdclap(10),step(b,s)*q,.9)
        if b in(13,17): dr.bar(b,t='..........x.x...',l='............x.x.',s='........-.x.xxXX')
    for b in(10,14): dr.hit(step(b),'c',1.1)
    e=step(18)
    for g in(gl,gr): g.play(e,14,A,'X')
    g3.play(e,14,A,'X',tones=(0,7,12,16)); add(bs,bassnote(33,1.4),e*q); dr.hit(e,'k',1.1); dr.hit(e,'S'); dr.hit(e,'c',1.2); add(clap,crowdclap(12),e*q); add(hook,leadsynth(81,.9),e*q); ld.play(e,10,69,'n'); add(eng,engine(1.5,.8,1.5),e*q+.05,.8)
    return dict(gl=gl.b,gr=gr.b,g3=g3.b,ld=ld.b,bs=bs,dr=dr,clap=clap,syn=syn,hook=hook,arp=arp,pad=pad,eng=eng),dict(gl=gl.log,ld=ld.log,hook=notes)
LV=dict(gtr=.5,g3=-8,ld=-1,hook=-5,syn=-10,arp=-22,pad=-17)
def mix(t,**k): lv=dict(LV); lv.update(k.pop('lv',{})); return SB.mix(t,q=q,lv=lv,**k)
