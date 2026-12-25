from tinta import *
def limpa(p,fundo,area=None):
    """apaga do alfa o fundo que sobrou ligado à borda; fundo(b,g,r)->máscara"""
    b,g,r=[p[...,i].astype(int) for i in range(3)]; bad=fundo(b,g,r)&(p[...,3]>0)
    if area is not None: bad&=area
    bad=cv2.morphologyEx(bad.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    L,n=nd.label(bad|(p[...,3]==0)); ed=set(np.unique(L[p[...,3]==0]))-{0}; z=nd.sum(bad,L,range(n+1)); kill=np.isin(L,list(ed)+[i for i in range(1,n+1) if z[i]>60])&(bad>0)
    m=((p[...,3]>127)&~kill).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    core=cv2.erode(m,np.ones((3,3),np.uint8)); _,(iy,ix)=nd.distance_transform_edt(core==0,return_indices=True)
    al=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),1.0); al=np.clip((al-70)*255/150,0,255).astype(np.uint8)
    return np.dstack([p[...,:3][iy,ix],al])
def folhas(p):
    h,w=p.shape[:2]; y,x=np.mgrid[0:h,0:w]; q=w/(790-662+12); vx,vy=x/q+656,y/q+194
    fora=vx< 757-(vy-265)*.77   # à esquerda da água do telhado só há folha
    fora|=(vy<262)&(vx<790)
    return limpa(p,lambda b,g,r:(b+g+r)>270,fora)
G='goyu.jpg'
ALTO=[(876,42),(1140,42),(1140,50),(963,118),(963,641),(952,636),(845,592),(845,338),(822,320),(812,303),(790,310),(763,317),(790,290),(812,270),(786,197),(769,197),(769,192),(820,122),(855,68)]
# a mesma hospedaria vista de perto, da água do telhado ao parapeito
PERTO=[(784,185),(963,185),(963,590),(845,590),(845,338),(822,320),(812,303),(790,310),(763,317),(790,290),(812,270),(786,197)]
def casa(contorno=ALTO,larg=900):   # casa da janela, com a mulher inteira
    p=Peca(G,1200,contorno,larg)
    p.pinta(MAD).pinta(PALHA,[(876,38),(1145,38),(980,113),(824,181),(819,176),(819,199),(760,199)])
    sala=[(851,305),(950,268),(953,320),(953,437),(851,434)]
    p.pinta(LUZ,sala,(0,1,2))
    for q in([(863,312),(892,312),(892,356),(863,354)],[(900,311),(909,311),(909,343),(900,345)],[(867,361),(877,361),(877,402),(867,402)]): p.uni([(q[0][0]-1.5,q[0][1]-1.5),(q[1][0]+2,q[1][1]-1.5),(q[2][0]+2,q[2][1]+1.5),(q[3][0]-1.5,q[3][1]+1.5)],LUZ)
    p.uni([(934,316),(952,322),(952,343),(934,343)],LUZ)   # resto de letreiro da lanterna
    mulher=[(877,372),(886,352),(898,347),(903,342),(916,344),(919,358),(928,362),(940,370),(952,402),(950,418),(944,437),(903,437),(890,428),(884,405),(884,398),(890,394),(878,384)]
    p.pinta(PAPEL,mulher,(0,)); p.pinta(INDIGO,[(884,398),(900,404),(921,390),(922,365),(930,360),(942,370),(953,403),(950,438),(925,438),(912,420),(905,436),(898,434),(884,412)],(2,1))
    # o claro em volta do cabelo e da manga é a sala acesa, não papel
    p.pinta(LUZ,[(874,340),(922,340),(922,361),(904,367),(887,373),(882,388),(874,388)],(0,)).pinta(LUZ,[(917,340),(953,340),(953,402),(947,388),(938,367),(927,360),(917,362)],(0,))
    return p
def fila():   # casas da esquerda
    p=Peca(G,1200,[(46,131),(62,152),(80,190),(97,198),(122,163),(135,168),(165,185),(200,222),(240,268),(275,318),(281,379),(262,380),(262,543),(230,550),(212,558),(150,571),(145,571),(131,570),(131,585),(48,609)],900)
    p.pinta(MAD).pinta(PALHA,[(40,125),(130,155),(285,310),(285,381),(238,381),(178,366),(160,373),(120,364),(40,356)])
    p.limpa([(51,382),(120,384),(120,438),(51,438)]).limpa([(239,384),(258,384),(258,434),(239,424)])
    # vãos claros entre as tábuas viram madeira: a mancha irregular parecia sujeira
    porta=p.m([(40,372),(150,372),(150,380),(262,380),(262,620),(40,620)])&(p.c==0); p.c[porta]=1; p.tint[porta]=MAD
    p.limpa([(51,382),(120,384),(120,438),(51,438)]).limpa([(239,384),(258,384),(258,434),(239,424)]).limpa([(232,452),(241,448),(241,535),(232,538)]).limpa([(134,378),(142,374),(142,568),(134,567)])
    p.pinta(LUZ,[(152,383),(181,383),(181,514),(152,516)],(0,))
    return p
def loja():
    p=Peca('narumi.jpg',1200,[(300,258),(400,287),(450,328),(518,389),(518,392),(485,395),(485,422),(543,443),(541,467),(533,470),(533,588),(520,588),(520,480),(516,480),(515,547),(482,560),(482,582),(300,640)],860,escuro=48)
    p.pinta(MAD,None,(1,2)); toldo=[(240,474),(538,449),(540,466),(516,478),(516,548),(482,560),(460,540),(380,520),(240,530)]
    p.pinta(INDIGO,toldo,(1,2)); p.uni([(386,467),(515,453),(515,472),(386,486)],INDIGO)
    p.uni([(385,384),(408,384),(408,425),(385,425)],PALHA); p.pinta(PALHA,[(385,385),(485,392),(485,422),(385,422)],(0,1,2))
    return p
def fundo():
    P=[(790,200),(765,202),(750,215),(728,218),(714,243),(716,270),(728,292),(700,298),(675,320),(672,330),(688,340),(665,352),(662,375),(670,388),(687,392),(686,526),(712,531),(716,552),(735,558),(757,547),(757,470),(790,470)]
    p=Peca(G,1200,P,520,band=6,refine=True,lock=[(684,390,800,600),(757,190,800,600)])
    f=folhas(np.dstack([p.im,p.al])); p.al=f[...,3]; p.im=f[...,:3]
    p.pinta(MAD).pinta(PALHA,[(790,212),(662,385),(690,392),(718,365),(735,345),(765,320),(790,300)])
    p.pinta(VERDE,[(790,195),(700,195),(650,320),(650,398),(664,384),(722,300),(790,212)],(0,1,2))
    return p

def muro(cor=True):   # muro, telhados e pinheiro ao longe, sem as figuras da gravura
    im=load('narumi.jpg'); k=im.shape[1]/1200; x0,y0,x1,y1=1022,254,1157,449; a=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]; q=5.0; a=cv2.resize(a,(int((x1-x0)*q),int((y1-y0)*q)),interpolation=cv2.INTER_CUBIC)
    L=cv2.GaussianBlur(a,(0,0),1.0).astype(float).mean(2); h,w=L.shape
    T=lambda p:np.round((np.array(p,float)-[x0,y0])*q).astype(np.int32)
    def m(*ps):
        z=np.zeros((h,w),np.uint8)
        for p in ps: cv2.fillPoly(z,[T(p)],1)
        return z>0
    copa=m([(1052,254),(1145,254),(1145,292),(1112,296),(1104,310),(1150,306),(1150,330),(1112,342),(1106,352),(1099,343),(1094,340),(1080,322),(1050,330),(1026,332),(1026,312),(1062,294),(1090,300),(1094,290),(1078,278),(1052,278)])
    tronco=m([(1095,338),(1099,338),(1101,352),(1097,372),(1100,392),(1102,449),(1092,449),(1091,402),(1095,392),(1092,360),(1093,350)]); alto=np.mgrid[0:h,0:w][0]<(352-y0)*q
    predio=m([(1022,363),(1056,343),(1076,349),(1090,352),(1102,354),(1112,358),(1118,366),(1128,378),(1134,378),(1134,449),(1022,449)])
    mato=m([(1022,342),(1040,331),(1048,340),(1066,336),(1080,350),(1058,346),(1036,360),(1022,366)],[(1115,366),(1130,345),(1148,342),(1152,352),(1142,366),(1154,368),(1157,380),(1157,449),(1128,449),(1132,410),(1105,414),(1100,398),(1108,390),(1134,386)])
    cal=m([(1068,402),(1091,404),(1091,422),(1068,420)],[(1104,412),(1130,414),(1130,424),(1103,424)])
    esc=(L<128)
    folha=(copa|mato)&esc; lim=cv2.morphologyEx(folha.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); LL,n=nd.label(lim); z=nd.sum(lim,LL,range(n+1)); folha=(z[LL]>500)&(lim>0)&(~tronco|alto)
    folha&=~(predio&~mato)
    t=np.zeros((h,w,3)); t[:]=MAD if cor else CINZA
    cal&=~folha&~tronco; t[cal]=PAPEL
    telha=m([(1030,376),(1070,378),(1078,392),(1066,396),(1030,390)])
    if cor: t[tronco]=MAD*1.12; t[predio&~telha&m([(1030,340),(1134,340),(1134,400),(1078,398),(1070,378),(1030,376)])]=PALHA*.86
    else: t[tronco]=PAPEL
    n_=np.where(cal,np.clip((L-60)/75,0,1),np.where(tronco&~folha,np.clip((L-55)/65,0,1),np.clip((L-52)/30,0,1)))
    o=INK+(t-INK)*n_[...,None]
    f=np.clip((L-50)/45,0,1)[...,None]; fc=hx('#2C5145')+(VERDE*.92-hx('#2C5145'))*f if cor else INK+(hx('#A9A698')-INK)*f
    o=np.where(folha[...,None],fc,o)
    al=(folha|tronco|predio).astype(np.uint8); al=cv2.morphologyEx(al,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); e=cv2.GaussianBlur((al*255).astype(np.float32),(0,0),1.1); e=np.clip((e-70)*255/150,0,255)
    return np.dstack([o.clip(0,255),e]).astype(np.uint8)
