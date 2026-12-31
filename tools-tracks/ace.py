"""ACE-Step 1.5 XL turbo (official diffusers weights, safetensors, no remote code) on a CPU, one part of the model in memory at a time.
python ace.py run <name:prompt:lyr:seed> ...   -> gen/<name>.wav"""
import sys,os,gc,time,json,math,torch,numpy as np,soundfile as sf
torch.set_num_threads(2); from ace_prompts import P,LYR
B=os.path.abspath(os.path.join(os.path.dirname(__file__),'..')); M=f'{B}/models/acestep-v15-xl-turbo-diffusers'; D=torch.bfloat16; DUR=float(os.environ.get('DUR',32)); STEPS=int(os.environ.get('STEPS',8)); G=f'{B}/gen'; os.makedirs(G,exist_ok=True)
mem=lambda: [l.split()[1] for l in open('/proc/meminfo') if 'MemAvailable' in l][0][:-3]+' MB free'
from diffusers import AceStepPipeline,AceStepTransformer1DModel,AutoencoderOobleck,FlowMatchEulerDiscreteScheduler
from torch.overrides import TorchFunctionMode; import torch.nn.functional as F, contextlib
class Up(TorchFunctionMode):
    """Do every matrix product in 32-bit (as a GPU accumulates it); weights stay 16-bit in memory."""
    def __torch_function__(s,fn,types,args=(),kw=None):
        kw=kw or {}
        if fn in (F.linear,F.scaled_dot_product_attention,F.conv1d,F.conv_transpose1d): c=lambda z: z.float() if torch.is_tensor(z) and z.dtype==D else z; return fn(*[c(z) for z in args],**{k:c(z) for k,z in kw.items()}).to(D)
        return fn(*args,**kw)
UP=Up if os.environ.get('UP') else contextlib.nullcontext
@torch.no_grad()
def run(jobs):
    from transformers import AutoTokenizer,Qwen3Model
    from diffusers.pipelines.ace_step import AceStepConditionEncoder
    t0=time.time(); tok=AutoTokenizer.from_pretrained(f'{M}/tokenizer'); te=Qwen3Model.from_pretrained(f'{M}/text_encoder',dtype=D,use_safetensors=True); ce=AceStepConditionEncoder.from_pretrained(f'{M}/condition_encoder',torch_dtype=D,use_safetensors=True)
    pipe=AceStepPipeline(vae=None,text_encoder=te,tokenizer=tok,transformer=None,condition_encoder=ce,scheduler=FlowMatchEulerDiscreteScheduler.from_pretrained(f'{M}/scheduler')); pipe.is_turbo=True; print('text side',round(time.time()-t0),mem(),flush=True); C={}
    for n,p,l,s in jobs:
        k=(p,l); 
        if k in C: continue
        q=P[p]; ins=pipe._get_task_instruction(task_type='text2music'); a,b,c,d=pipe.encode_prompt(prompt=q['prompt'],lyrics=LYR[l],device='cpu',vocal_language='unknown',audio_duration=DUR,instruction=ins,bpm=q['bpm'],keyscale=q['keyscale'],timesignature='4')
        ref=ce.silence_latent[:,:750,:].to(D).contiguous(); h,_=ce(text_hidden_states=a,text_attention_mask=b,lyric_hidden_states=c,lyric_attention_mask=d,refer_audio_acoustic_hidden_states_packed=ref,refer_audio_order_mask=torch.arange(1)); L=math.ceil(DUR*25); src,L=pipe.prepare_src_latents(device='cpu',dtype=D,batch_size=1,latent_length=L); C[k]=(h,torch.cat([src,torch.ones_like(src)],-1))
    sig=pipe._get_timestep_schedule(num_inference_steps=STEPS,shift=3.0,device='cpu',dtype=torch.float32).tolist(); del te,ce,pipe; gc.collect(); print('conditions ready',round(time.time()-t0),mem(),'sigmas',[round(x,3) for x in sig],flush=True)
    tr=AceStepTransformer1DModel.from_pretrained(f'{M}/transformer',torch_dtype=D,use_safetensors=True,low_cpu_mem_usage=True).eval(); print('transformer',round(time.time()-t0),mem(),flush=True); Z={}
    sig=[s for s in sig if s>0]+[0.]
    for n,p,l,s in jobs:
        h,ctx=C[(p,l)]; x=torch.randn((1,ctx.shape[1],64),generator=torch.Generator().manual_seed(int(s))).to(D); t1=time.time(); X=x.float()
        for a,b in zip(sig[:-1],sig[1:]):
            t=torch.full((1,),a,dtype=D)
            with UP(): v=tr(hidden_states=X.to(D),timestep=t,timestep_r=t,encoder_hidden_states=h,context_latents=ctx,return_dict=False)[0].float()
            X=X+(b-a)*v
        torch.save(X,f'{G}/{n}.latent.pt'); Z[n]=X; print(n,'denoised in',round(time.time()-t1),'s',mem(),flush=True)
    del tr; gc.collect(); decode(Z)
@torch.no_grad()
def decode(Z):
    vae=AutoencoderOobleck.from_pretrained(f'{M}/vae',torch_dtype=torch.float32,use_safetensors=True).eval()
    for n,X in Z.items():
        t1=time.time(); X=X.transpose(1,2); W=100; O=12; T=X.shape[2]; out=torch.zeros(2,T*1920)      # decode in 4 s tiles with overlap, keep the middles
        for i in range(0,T,W): a,b=max(0,i-O),min(T,i+W+O); y=vae.decode(X[:,:,a:b]).sample[0]; e=min(T,i+W); out[:,i*1920:e*1920]=y[:,(i-a)*1920:(e-a)*1920]
        y=out.numpy(); y=y/max(1e-6,np.abs(y).max())*.89; sf.write(f'{G}/{n}.wav',y.T,48000); print(n,'decoded in',round(time.time()-t1),'s',mem(),flush=True)
if __name__=='__main__': run([a.split(':') for a in sys.argv[1:]]); print('FINISHED')
