"""Recorte: contorno à mão em coordenadas da vista, borda refinada por GrabCut só numa faixa."""
import numpy as np, cv2
from scipy import ndimage as nd
O='originais/'
def load(f): return cv2.imread(O+f)
def cut(img,view,poly,out_w,band=14,refine=True,holes=(),lock=()):
    """view: largura da vista onde o contorno foi lido. lock: retângulos onde o contorno à mão vale sem refino."""
    k=img.shape[1]/view; P=np.array(poly,float)
    x0,y0=np.floor(P.min(0)-band).astype(int); x1,y1=np.ceil(P.max(0)+band).astype(int)
    x0,y0=max(x0,0),max(y0,0); x1=min(x1,view); y1=min(y1,int(img.shape[0]/k))
    a=img[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]
    s=out_w/a.shape[1]; a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    q=k*s; T=lambda p:np.round((np.array(p,float)-[x0,y0])*q).astype(np.int32)
    hand=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(hand,[T(poly)],1)
    for h in holes: cv2.fillPoly(hand,[T(h)],0)
    m=hand
    if refine:
        r=max(2,int(band*q)); K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2)
        inn,out=cv2.erode(hand,K),cv2.dilate(hand,K)
        g=np.where(hand>0,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8); g[inn>0]=cv2.GC_FGD; g[out==0]=cv2.GC_BGD
        cv2.setRNGSeed(1); cv2.grabCut(a,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
        m=((g==1)|(g==3)).astype(np.uint8)
        for (lx0,ly0,lx1,ly1) in lock:
            (u0,v0),(u1,v1)=np.maximum(T([(lx0,ly0),(lx1,ly1)]),0); m[v0:v1,u0:u1]=hand[v0:v1,u0:u1]
        e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)); m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,e),cv2.MORPH_OPEN,e)
        L,n=nd.label(m); 
        if n>1: z=nd.sum(m,L,range(1,n+1)); m=(L==1+int(np.argmax(z))).astype(np.uint8)
        hole,n=nd.label(1-m); z=nd.sum(1-m,hole,range(1,n+1)); m[np.isin(hole,[i+1 for i,v in enumerate(z) if v<400])]=1
    # tira o halo: a cor da borda vem do interior mais próximo
    core=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    _,(iy,ix)=nd.distance_transform_edt(core==0,return_indices=True); a=a[iy,ix]
    al=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),1.0); al=np.clip((al-70)*255/150,0,255).astype(np.uint8)
    return np.dstack([a,al])
def show(im,path,bg=(200,60,200),h=1100):
    a=im[...,3:]/255.; o=im[...,:3]*a+np.array(bg)*(1-a); s=h/o.shape[0]; cv2.imwrite(path,cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA))
