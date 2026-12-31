"""AI take -> sample: balance, real recorded claps and V8 on the measured beat grid, a two-bar stomp-and-clap break, ending and mastering."""
import sys; from band import *; from aimaster import eq,rd; from grid import grid
V=dict(clap=-16,eng=-16)
JOBS={'C':dict(take='g2_1',bpm=152,bars=18,clapfrom=4,brk=8),'D':dict(take='elec2_i1',bpm=150,bars=17,clapfrom=4,brk=8)}
def finish(n,overlay=True):
    j=JOBS[n]; x,_=eq(rd(f'{B}/gen/{j["take"]}.wav')); g=grid((__import__('librosa').resample(x.mean(1).astype(np.float32),orig_sr=SR,target_sr=22050),22050),j['bpm']); T=60/g['bpm']; p=g['first']; x=level(x,-6)
    if not overlay: return master(x),g
    pre=3*T; b=lambda bar,beat=0.: pre+p+(bar*4+beat)*T; N=len(x)+int(pre*SR); mus=np.concatenate([np.zeros((int(pre*SR),2)),x]); clap=np.zeros((N,2)); kick=np.zeros((N,2)); eng=np.zeros((N,2))
    # break: the band steps back (quiet, thin), feet and hands take over, V8 climbs into the return
    k=j['brk']; t=np.arange(N)/SR; duck=np.interp(t,[b(k)-.02,b(k)+.01,b(k+2)-.03,b(k+2)-.005],[0,1,1,0])[:,None]; thin=hp(lp(mus,1800,1),160)*db(-9); mus=mus*(1-duck)+thin*duck
    add(eng,engine(pre+1.0,.7,1.55,back=.3),0); add(eng,engine(8*T+.1,.62,1.75,back=.06),b(k)-.03,1.)
    D=Drums(N,T/4)
    for bar in(k,k+1):
        for s in((0,1.5,2) if bar==k else(0,.75,1.5,2)): y=dhit('kick/oh_kick_snon_vl4_*','kick'); add(kick,y/np.abs(y).max(),b(bar,s)+R.normal(0,.003))
        for s in((1,2.5,3,3.75) if bar==k else(1,2.5,3,3.5,3.75)): add(clap,crowdclap(14,.011),b(bar,s)-.012,2.2)
    for bar in range(j['clapfrom'],j['bars']):
        if bar in(k,k+1): continue
        for s in(1,3): add(clap,crowdclap(10),b(bar,s)-.012,1.)
    y=dhit('crash/oh_crash_crash_vl3_*','cym'); y=fade(y/np.abs(y).max(),int(2.5*SR),900); add(kick,y*.5,b(k+2)); add(kick,y*.4,b(0))
    clap=level(hp(clap,200),V["clap"]); clap=clap+.25*verb(clap,1.1,7000,7); eng=level(eng,V["eng"]); eng=eng+.12*verb(eng,1,4000,8); kick=np.tanh(1.6*hp(kick,42))*db(-7); kick=kick+.2*verb(kick,.8,4000,9)
    X=(mus+clap+eng+kick)*.4; e=b(j['bars'])+.9; X=fade(X[:int(min(e*SR,N))],None,900); return master(X),dict(g,pre=pre)
if __name__=='__main__':
    for n in sys.argv[1:]:
        x,g=finish(n); g.pop('beats'); sf.write(f'{B}/work/{n}ai.wav',x,SR); mp3(x,f'{B}/work/{n}ai.mp3'); print(n,len(x)/SR,g)
