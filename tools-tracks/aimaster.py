"""Finish an AI take: balance it towards the average spectrum of real rock recordings (at most +-9 dB), light compression, -14 LUFS, limiter."""
import sys; from band import *; from ltas import E,ltas; from scipy.signal import firwin2
REF=np.load(f'{B}/work/rock_ltas.npy')
def eq(x,amount=.8,cap=9,tilt=1.5):
    d=REF-ltas(x.mean(1).astype(np.float32)); d=d-np.average(d[2:11]); d=np.clip(d*amount,-cap,cap); d[8:]+=tilt; f=np.array(E,float); g=np.interp(np.log(np.linspace(1,SR/2,1025)),np.log(f),d); h=firwin2(4097,np.linspace(0,1,1025),10**(g/20)); return np.stack([fftconvolve(x[:,c],h,'same') for c in(0,1)],1),d
def rd(p):
    x,s=sf.read(p,always_2d=True); return resample_poly(x,147,160,axis=0) if s==48000 else x
if __name__=='__main__':
    os.makedirs(f'{B}/gen/m',exist_ok=True)
    for p in sys.argv[1:]: x,d=eq(rd(p)); x=master(x*.3); sf.write(f'{B}/gen/m/{os.path.basename(p)}',x,SR); print(os.path.basename(p),d.round(1),flush=True)
