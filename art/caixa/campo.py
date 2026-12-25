from tinta import *
Y='yokkaichi.jpg'
def salgueiro(cor=True):
    im=load(Y); k=im.shape[1]/1600; x0,y0,x1,y1=432,104,1022,652; a=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]; H=980; s=H/a.shape[0]; a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); q=k*s
    T=lambda p:np.round((np.array(p,float)-[x0,y0])*q).astype(np.int32); f=a.astype(float); L=f.mean(2); sat=f.max(2)-f.min(2)
    preto=(L<84)&(sat<60)
    fora=np.zeros(L.shape,np.uint8)
    copa=[(432,470),(470,430),(500,395),(500,345),(560,312),(640,300),(715,310),(745,330),(748,300),(700,290),(660,296),(585,300),(620,230),(680,165),(730,148),(800,140),(810,112),(870,110),(925,130),(935,170),(970,155),(1018,230),(1018,340),(960,330),(890,325),(885,400),(850,472),(836,472),(850,420),(812,440),(812,350),(770,400),(735,440),(700,420),(660,410),(600,450),(610,470),(560,470),(520,478),(470,474),(432,470)]
    cv2.fillPoly(fora,[T(copa)],1); tr=np.zeros(L.shape,np.uint8)
    TR=[(842,285),(858,300),(835,330),(815,362),(800,390),(801,430),(806,475),(797,512),(772,538),(738,572),(706,602),(692,626),(682,652),(655,652),(640,640),(625,625),(640,598),(660,578),(702,552),(735,520),(762,492),(764,458),(742,466),(728,486),(714,478),(704,440),(684,414),(664,398),(690,402),(712,424),(728,456),(762,446),(764,400),(782,365),(806,325)]
    cv2.fillPoly(tr,[T(TR)],1)
    dens=cv2.GaussianBlur((preto&(fora>0)).astype(np.float32),(0,0),5); folha=(fora>0)&(dens>.26)&(L<150)&(sat<55); m=((preto&(fora>0))|folha); m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    LL,n=nd.label(m,np.ones((3,3))); z=nd.sum(m,LL,range(n+1)); m=((z[LL]>60)&(m>0))|(tr>0)
    folhas=np.ones(L.shape,bool)&~(tr>0)
    n_=np.clip((L-38)/(118-38),0,1); t=np.where(folhas[...,None],VERDE*1.0,MAD) if cor else np.where(folhas[...,None],hx('#C9C3B2'),PAPEL)
    # traço isolado de folha vira verde escuro, não preto puro, para não sumir na noite
    ink=np.where(folhas[...,None],hx('#1F3A33') if cor else INK,INK); o=ink+(t-ink)*n_[...,None]
    if cor: o=np.where((folhas&(dens<.42))[...,None],VERDE*.92*(.55+.45*n_[...,None]),o)
    e=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),.6).clip(0,255); return np.dstack([o.clip(0,255),e]).astype(np.uint8)
def capim(cor=True):
    im=load(Y); k=im.shape[1]/1600; x0,y0,x1,y1=800,539,1222,612; a=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]; s=1024/a.shape[1]; a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); L=cv2.GaussianBlur(a,(0,0),.8).astype(float).mean(2)
    preto=L<100; h,w=L.shape; m=preto.copy()
    # corpo do capim: abaixo da linha média das pontas
    topo=np.array([np.argmax(preto[:,max(0,x-14):x+14].any(1)) for x in range(w)],float); topo=nd.maximum_filter1d(topo,31); topo=nd.gaussian_filter1d(topo,38)+h*.16; Yg=np.mgrid[0:h,0:w][0]; corpo=Yg>topo[None]
    LL,n=nd.label(m,np.ones((3,3))); z=nd.sum(m,LL,range(n+1)); m=(z[LL]>70)&m; LL,n=nd.label(m|corpo,np.ones((3,3))); z=nd.sum(m|corpo,LL,range(n+1)); m=(z[LL]>130)&(m|corpo); t=VERDE if cor else hx('#D6CFBF'); n=np.clip((L-60)/(150-60),0,1); tt=np.where((preto&~corpo)[...,None],t*.6 if cor else INK,INK+(t-INK)*n[...,None])
    e=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),.7); return np.dstack([tt.clip(0,255),e]).astype(np.uint8)
def viajante():
    p=Peca(Y,1600,[(1222,520),(1240,512),(1262,502),(1300,498),(1322,485),(1345,479),(1348,474),(1362,461),(1390,455),(1391,449),(1407,450),(1410,456),(1440,460),(1449,472),(1440,477),(1413,480),(1411,484),(1414,495),(1413,527),(1400,537),(1390,560),(1380,580),(1375,600),(1364,616),(1363,645),(1382,652),(1380,658),(1366,660),(1362,667),(1341,667),(1341,650),(1344,615),(1341,592),(1334,586),(1320,560),(1303,556),(1295,542),(1278,544),(1262,535),(1240,530)],460,band=3,claro=195,escuro=70,sat=45)
    p.pinta(PALHA,[(1215,470),(1420,470),(1420,620),(1363,620),(1355,585),(1335,586),(1215,560)],(0,1,2)).pinta(VERM,[(1340,440),(1455,440),(1455,473),(1445,478),(1348,476)],(0,1,2)).pinta(MAD,[(1340,583),(1352,582),(1363,618),(1345,612)],(0,1,2)); return p
