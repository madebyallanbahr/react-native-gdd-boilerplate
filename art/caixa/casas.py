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
