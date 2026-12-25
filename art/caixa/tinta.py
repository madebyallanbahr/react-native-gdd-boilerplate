"""Tinta chapada sob a linha: a mancha original de cada bloco vira branco do papel, a linha preta e o grão ficam, a cor entra por região."""
from corte import *
INK=np.array([0x3C,0x30,0x22],float)   # bgr de #22303C
def hx(s): return np.array([int(s[i:i+2],16) for i in(5,3,1)],float)
PAPEL,PALHA,MAD,INDIGO,VERM,LUZ,VERDE=map(hx,('#F3EAD6','#C9A25B','#8E5F42','#2F5D8A','#B8402E','#F2C867','#5E8F6B'))
CINZA=hx('#D6CFBF')
class Peca:
    """classes: 0 papel claro, 1 mancha, 2 cor saturada; a linha preta herda a classe vizinha"""
    def __init__(s,f,view,poly,out_w,claro=165,escuro=62,sat=70,band=2,refine=False,pre=None,**k):
        im=load(f); s.view=view; im=pre(im) if pre else im
        r=cut(im,view,poly,out_w,band=band,refine=refine,**k); s.al=r[...,3]; h,w=s.al.shape
        kk=im.shape[1]/view; P=np.array(poly,float); x0,y0=np.maximum(np.floor(P.min(0)-band),0).astype(int); x1,y1=np.ceil(P.max(0)+band).astype(int); x1=min(x1,view); y1=min(y1,int(im.shape[0]/kk))
        a=im[int(y0*kk):int(y1*kk),int(x0*kk):int(x1*kk)]; s.o=(x0,y0); s.q=w/(x1-x0)
        s.im=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC)
        s.L=cv2.GaussianBlur(s.im,(0,0),.6).astype(float).mean(2)
        mx,mn=s.im.max(2).astype(int),s.im.min(2).astype(int); S=cv2.medianBlur((mx-mn).astype(np.uint8),5)
        c=np.where(s.L>claro,0,1); c[(S>sat)]=2; black=(s.L<escuro)&(S<=sat+20)
        c=c.astype(np.uint8); _,(iy,ix)=nd.distance_transform_edt(black,return_indices=True); c=c[iy,ix]; s.c=cv2.medianBlur(c,5)
        L,k_=nd.label(s.c==1); z=nd.sum(s.c==1,L,range(k_+1)); s.c[(z[L]<90)&(s.c==1)]=0; L,k_=nd.label(s.c==0); z=nd.sum(s.c==0,L,range(k_+1)); s.c[(z[L]<40)&(s.c==0)]=1
        s.tint=np.zeros((h,w,3)); s.tint[:]=PAPEL; s.n=np.ones((h,w)); s.light=np.ones((h,w))
        W=np.full((h,w),225.)
        for t in(0,1,2):
            m=(s.c==t)&~black&(s.al>0)
            if m.sum()>50: W[s.c==t]=np.median(s.L[m])
        s.W=W; lo=np.percentile(s.L[s.al>0],1.5); n=(s.L-lo)/(np.maximum(W,lo+25)*.93-lo); s.n=np.clip(n,0,1.0)
        g=np.clip(s.L/W,.9,1.08); s.g=g-cv2.GaussianBlur(g,(0,0),6)       # só o grão fino
    def m(s,poly):
        z=np.zeros(s.al.shape,np.uint8); cv2.fillPoly(z,[np.round((np.array(poly,float)-s.o)*s.q).astype(np.int32)],1); return z>0
    def pinta(s,cor,poly=None,classes=(1,)):
        z=np.isin(s.c,classes); z=z&s.m(poly) if poly is not None else z; s.tint[z]=cor; return s
    def limpa(s,poly,margem=0):
        """apaga letra: dentro do painel não há linha"""
        z=s.m(poly); s.n[z]=1; s.g[z]=s.g[z].clip(-.03,.03); s.c[z]=0; s.tint[z]=PAPEL; return s
    def claro(s,poly,cor=PAPEL): z=s.m(poly); s.c[z]=0; s.tint[z]=cor; return s
    def uni(s,poly,cor): s.limpa(poly); s.tint[s.m(poly)]=cor; return s
    def sai(s,cor=True,linha=1.0):
        t=s.tint if cor else np.where((s.c==0)[...,None],PAPEL,CINZA); t=cv2.GaussianBlur(t,(0,0),.7)
        n=(s.n**linha)[...,None]; o=INK+(t-INK)*n; o=o*(1+s.g[...,None]*1.1)
        return np.dstack([o.clip(0,255).astype(np.uint8),s.al])
