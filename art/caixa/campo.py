from tinta import *
Y='yokkaichi.jpg'; PELE=hx('#E9C9A0')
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
def homem():   # o viajante que corre atrás do chapéu, com rosto
    P=[(398,737),(402,731),(410,727),(411,724),(421,723),(424,729),(429,732),(438,718),(449,705),(444,701),(447,693),(452,688),(453,684),(459,683),(458,677),(459,662),(465,654),(476,650),(484,651),(489,650),(492,645),(499,640),(507,638),(512,633),(520,629),(525,629),(540,622),(553,619),(560,621),(568,628),(574,636),(577,644),(573,652),(582,650),(590,652),(597,658),(597,663),(626,658),(640,656),(645,653),(652,653),(655,657),(660,668),(664,680),(660,685),(655,685),(649,680),(643,672),(640,684),(635,696),(631,701),(633,714),(632,723),(626,729),(618,728),(610,722),(602,718),(590,720),(587,727),(580,731),(565,730),(561,738),(568,750),(574,760),(580,771),(583,778),(584,783),(577,785),(566,787),(556,785),(549,780),(548,774),(556,769),(561,765),(551,755),(540,745),(531,742),(525,741),(521,732),(527,727),(512,728),(507,725),(504,719),(490,725),(480,721),(470,719),(460,719),(458,716),(448,723),(436,735),(430,742),(424,746),(418,745),(412,738),(405,740)]
    p=Peca(Y,1600,P,900,band=3,claro=170,escuro=74,sat=60)
    roupa=[(440,630),(545,632),(560,650),(640,664),(664,664),(640,690),(636,740),(590,776),(570,768),(515,745),(500,722),(440,722)]
    pele=[[(455,648),(485,650),(497,662),(507,672),(511,683),(497,690),(486,701),(476,701),(466,694),(458,686)],[(396,720),(428,720),(446,700),(456,697),(464,706),(455,718),(428,748),(396,744)],[(512,681),(522,680),(530,682),(540,672),(546,657),(551,653),(558,656),(562,668),(556,674),(530,687),(514,687)],[(638,655),(655,652),(666,682),(655,688)],[(545,766),(566,766),(586,776),(586,788),(545,788)]]
    p.pinta(PALHA,None,(0,1,2)).pinta(INDIGO,roupa,(1,2)).pinta(PAPEL,roupa,(0,))
    p.pinta(PALHA,[(524,628),(553,617),(579,645),(572,656),(545,641)],(0,1,2)).pinta(MAD,[(505,640),(512,640),(520,680),(514,682)],(0,1,2))
    for q in pele:
        z=p.m(q); p.c[z]=0; p.tint[z]=PELE
    return p
