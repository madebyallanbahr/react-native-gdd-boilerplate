"""Uso: python exportar.py <pasta de saída>, dentro de art/caixa e com os originais de fontes.json em originais/."""
import cv2,json,os,sys,numpy as np
from PIL import Image
import casas,campo,raposa
from tinta import *
from PIL import ImageEnhance
def plain(im,g=.8,lo=30,hi=215):
    a=np.asarray(im).astype(float); v=a[...,:3].max(2)*.75+a[...,:3].mean(2)*.25
    v=np.clip((v-lo)/(hi-lo),0,1)**g; ink=np.array([43,42,51.]);pap=np.array([239,230,210.])
    return Image.fromarray(np.dstack([ink+(pap-ink)*v[...,None],a[...,3]]).astype('uint8'),'RGBA')
def tone(im,sat=1,con=1,paper=(243,234,214),mul=1):
    a=im.getchannel('A'); r=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(con)
    r=np.asarray(r).astype(float); r=r*(1-mul)+r*np.array(paper)/255*mul; r=Image.fromarray(r.clip(0,255).astype('uint8')); r.putalpha(a); return r
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); R=1.9; J={}
def salva(nome,i,im,uh,crop=None):
    """uh: altura em unidades da cena (780 de largura)"""
    h,w=im.shape[:2]; u=uh/h; x0=y0=0
    if crop is not None: x0,y0,x1,y1=crop; im=im[y0:y1,x0:x1]
    s=min(R*u,1.0,1000/im.shape[0],1000/im.shape[1]); r=cv2.resize(im.astype(np.float32),(round(im.shape[1]*s),round(im.shape[0]*s)),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
    r[r[...,3]<6]=0; p=Image.fromarray(cv2.cvtColor(r,cv2.COLOR_BGRA2RGBA)).quantize(255,method=Image.Quantize.FASTOCTREE,kmeans=3,dither=0)
    p.save(f'{OUT}/caixa-{nome}-{i}.png',optimize=True); J[nome]=dict(w=round(im.shape[1]*u,1),h=round(im.shape[0]*u,1),x=round(x0*u,1),y=round(y0*u,1))
casa=casas.casa(); jan=[(851,299),(908,287),(951,264),(951,437),(851,435)]; z=casa.m(jan); ap,co=casa.sai(False),casa.sai()
mix=co.copy(); mix[z]=ap[z]; salva('casa',0,ap,740); salva('casa',1,mix,740)
ys,xs=np.nonzero(z); bb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
for i,v in((0,ap),(1,co)): v=v.copy(); v[...,3]=np.where(z,v[...,3],0); salva('janela',i,v,740,bb)
perto=casas.casa(casas.PERTO,660); z=perto.m(jan); ap,co=perto.sai(False),perto.sai(); mix=co.copy(); mix[z]=ap[z]; salva('perto',0,ap,1089); salva('perto',1,mix,1089)
ys,xs=np.nonzero(z); bb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
for i,v in((0,ap),(1,co)): v=v.copy(); v[...,3]=np.where(z,v[...,3],0); salva('vigia',i,v,1089,bb)
for n,f,uh in(('fila',casas.fila,640),('loja',casas.loja,560),('fundo',casas.fundo,520)):
    p=f(); salva(n,0,p.sai(False),uh); salva(n,1,p.sai(),uh)
for i in(0,1):
    salva('salgueiro',i,campo.salgueiro(i),760); salva('capim',i,campo.capim(i),150); salva('homem',i,campo.homem().sai(bool(i)),171)
    salva('muro',i,casas.muro(i),410)
F=raposa.monta()
def rgba(v): return Image.fromarray(cv2.cvtColor(v,cv2.COLOR_BGRA2RGBA))
back=lambda im: cv2.cvtColor(np.asarray(im),cv2.COLOR_RGBA2BGRA)
for n,v in F.items():
    a=v[...,3]>5; L,k=nd.label(a); zz=nd.sum(a,L,range(k+1)); v=v.copy(); v[...,3][(zz[L]<200)]=0; ys,xs=np.nonzero(v[...,3]>5); bb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); nome={'corpo':'raposa','semchapeu':'raposa-solta'}.get(n,n)
    salva(nome,0,back(plain(rgba(v),.8,30,235)),480,bb); salva(nome,1,back(tone(rgba(v),sat=1,con=1,mul=.5)),480,bb)
json.dump(J,open(f'{OUT}/medidas.json','w'),indent=1); print(json.dumps(J))
