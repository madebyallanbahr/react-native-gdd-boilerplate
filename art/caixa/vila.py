"""Vila da Goyu em planos: fila, meio, longe, direita, hospedaria. Chão, céu e estrelas com o grão das próprias gravuras."""
import casas
from casas import *
ESTR=hx('#C2A676'); TERRA=hx('#8C8659')
def meio():
    P=[(256,293),(262,288),(268,289),(300,300),(313,306),(322,320),(334,338),(345,338),(357,334),(368,327),(377,332),(392,350),(408,366),(425,385),(441,404),(438,414),(425,424),(398,428),(398,490),(360,494),(360,507),(334,512),(300,517),(284,524),(262,535),(256,535)]
    p=Peca(G,1200,P,640)
    # verde só onde há folha impressa: o contorno da copa vem da mancha das folhas, não de um polígono
    escuro=cv2.morphologyEx((p.n<.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)).astype(np.float32)
    copa=(cv2.GaussianBlur(escuro,(0,0),2.4*p.q)>.13)|(cv2.GaussianBlur(escuro,(0,0),1*p.q)>.3); copa=nd.binary_fill_holes(copa)
    def verde(poly): z=copa&p.m(poly); p.tint[z]=VERDE; p.c[z&(p.c==0)]=1
    p.pinta(MAD).pinta(PALHA,[(250,286),(445,286),(445,412),(425,426),(368,424),(358,419),(328,414),(322,432),(250,432)])
    verde([(268,306),(306,306),(322,322),(332,336),(358,336),(388,366),(388,400),(368,406),(374,420),(328,414),(321,434),(262,434),(262,385),(290,378),(284,345)])
    verde([(361,421),(396,430),(396,464),(361,464)])
    p.limpa([(336,423),(358,423),(358,458),(336,458)]).limpa([(323,470),(332,469),(332,502),(322,503)])
    return p
def longe():
    P=[(474,440),(467,433),(470,424),(463,417),(468,408),(461,400),(466,391),(459,383),(465,376),(461,367),(468,362),(466,354),(472,347),(478,341),(488,345),(500,338),(508,338),(518,347),(510,360),(516,363),(524,369),(530,360),(542,358),(552,370),(560,374),(563,376),(570,367),(576,366),(592,369),(600,380),(607,375),(613,378),(618,381),(624,378),(630,386),(636,384),(642,390),(657,410),(656,418),(655,434),(640,438),(605,446),(582,451),(562,455),(500,465),(474,468)]
    im=load(G); k=im.shape[1]/1200
    def copia(a):
        a=a.copy()
        def c(x0,y0,x1,y1,sx,sy):
            s=lambda v:int(v*k); w,h=s(x1-x0),s(y1-y0); a[s(y0):s(y0)+h,s(x0):s(x0)+w]=im[s(sy):s(sy)+h,s(sx):s(sx)+w]
        c(498,435,527,470,472,437); c(527,434,568,457,564,430); c(606,426,619,447,619,424)
        return a
    p=Peca(G,1200,P,760,pre=copia,claro=150)
    p.pinta(PALHA).pinta(MAD,[(470,430),(530,410),(655,416),(655,440),(474,470)],(1,2))
    p.pinta(VERDE,[(436,340),(520,336),(520,358),(500,366),(470,372),(478,400),(472,410),(520,418),(505,436),(476,438),(472,470),(436,470)],(0,1,2)).pinta(VERDE,[(522,356),(556,356),(556,374),(530,378)],(0,1,2))
    return p
BASE=lambda x: 529+(x-686)*.4
def direita():
    im=load(G); k=im.shape[1]/1200
    def copia(a):
        a=a.copy(); s=lambda v:int(v*k)
        y1=s(610)
        for x in range(s(735),s(848)):
            v=x/k
            if v<793: t0,t1,fx=s(368),s(462),x; ini=s(462)
            else: t0,t1,fx=s(505),s(565),s(817)+(x-s(793))%s(9); ini=s(440) if v<829 else s(566)
            if v>=829: t0,t1,fx=s(500),s(560),x
            n=t1-t0
            for y in range(ini,y1):
                q=(y-ini)%(2*n); q=q if q<n else 2*n-1-q; a[y,x]=im[t1-1-q if v<793 else t0+q,fx]
        for x in range(s(684),s(735)):   # postes finos: base numa linha só
            n=s(30); 
            for y in range(s(520),s(570)): q=(y-s(520))%(2*n); q=q if q<n else 2*n-1-q; a[y,x]=im[s(519)-q,x]
        return a
    P=[(845,592.6),(845,190),(786,190),(790,205),(775,203),(757,202),(738,215),(728,222),(728,240),(714,250),(716,268),(728,280),(735,285),(716,296),(700,298),(696,316),(678,322),(678,332),(690,340),(675,354),(664,362),(652,376),(668,392),(676,404),(686,404),(686,529)]
    p=Peca(G,1200,P,640,band=4,refine=True,lock=[(684,404,850,620),(784,186,850,620)],pre=copia)
    f=folhas2(np.dstack([p.im,p.al]),p); p.al=f[...,3]; p.im=f[...,:3]
    p.pinta(MAD).pinta(PALHA,[(790,212),(668,388),(690,388),(718,362),(757,340),(770,318),(800,300),(850,270),(850,190),(786,190)])
    p.pinta(VERDE,[(790,195),(700,195),(640,340),(640,410),(664,390),(722,302),(790,212)],(0,1,2)).pinta(VERDE,[(800,312),(829,320),(829,436),(806,425)],(1,2)).pinta(VERDE,[(668,424),(713,395),(713,515),(700,515),(690,460),(668,460)],(1,2))
    p.uni([(794,440),(828,440),(828,600),(794,600)],PAPEL)
    return p
def folhas2(p,q):
    h,w=p.shape[:2]; y,x=np.mgrid[0:h,0:w]; vx,vy=x/q.q+q.o[0],y/q.q+q.o[1]
    fora=(vx<757-(vy-265)*.77)&(vy<404); fora|=(vy<262)&(vx<790)
    return limpa(p,lambda b,g,r:(b+g+r)>270,fora)
def grao(w,h,ref,esc,forca,s=1.6):
    """grão da madeira: só a variação fina da tinta chapada da gravura"""
    f,x0,y0,x1,y1=ref; im=load(f); k=im.shape[1]/1200; a=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)].astype(np.float32).mean(2); a=cv2.resize(a,None,fx=esc,fy=esc,interpolation=cv2.INTER_AREA if esc<1 else cv2.INTER_CUBIC)
    a=a-cv2.GaussianBlur(a,(0,0),14); a=a[24:-24,24:-24]; a=a-np.clip(a.mean(1,keepdims=True),-1,1)*0; a/=a.std()+1e-3; a=np.vstack([a,a[::-1]]); a=np.hstack([a,a[:,::-1]]); a=np.tile(a,(h//a.shape[0]+1,w//a.shape[1]+1))[:h,:w]; return 1+np.clip(a,-2.6,2.6)*forca
def cume():
    def pre(im):
        k=im.shape[1]/1200; a=im.copy(); y,x=np.mgrid[0:int(50*k),int(840*k):int(975*k)]; vy=y/k; m=vy<50; sy=np.clip(((100-vy)*k).astype(int),0,a.shape[0]-1); sx=np.clip(x+int(12*k),0,a.shape[1]-1); a[y,x]=im[sy,sx]
        for q0,q1 in [((869,51),(884,34)),((884,34),(963,2))]: cv2.line(a,tuple(int(v*k) for v in q0),tuple(int(v*k) for v in q1),(46,38,34),int(2.2*k),cv2.LINE_AA)
        return a
    o=casas.Peca; casas.Peca=lambda *z,**w:o(*z,pre=pre,**w)
    P=[(869,51),(877,40),(884,34),(894,29),(963,2)]+[q for q in ALTO if not(q[1]<=60 or q==(963,118))]; 
    try: p=casa(P)
    finally: casas.Peca=o
    return p.pinta(PALHA,[(860,0),(980,0),(980,113),(824,181),(840,90)])
def curva(p,n=12):
    from scipy.interpolate import splprep,splev
    t,_=splprep(np.array(p,float).T,s=0,k=3); return list(zip(*splev(np.linspace(0,1,n*4),t)))
