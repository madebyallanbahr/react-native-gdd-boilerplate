"""Uso: python exportar.py <pasta de saída> [grupos], dentro de art/caixa e com os originais de fontes.json em originais/.
Grupos: vila, perto, fase3, chao, efeitos, raposa. Cada um grava medidas-<grupo>.json, transcrito em src/components/box-cuts.ts."""
import json,os,sys
from PIL import Image,ImageEnhance
from vila import *
import campo
R=1.5                                   # pixels por unidade da cena (780 de largura): 390 pt em tela 3x
SOMBRA=np.array([0x22,0x14,0x0e],float)
OUT=sys.argv[1]; GRUPOS=sys.argv[2:] or ['vila','perto','fase3','chao','efeitos','raposa']; J={}
os.makedirs(OUT,exist_ok=True)
def sobre(a,b):
    """b por cima de a, BGRA"""
    x,y=a[...,3:]/255.,b[...,3:]/255.; o=y+x*(1-y); c=np.where(o>0,(b[...,:3]*y+a[...,:3]*x*(1-y))/np.maximum(o,1e-4),0); return np.dstack([c,o*255])
def grava(nome,im,cores=255):
    im=im.clip(0,255).astype(np.uint8); im[im[...,3]<5]=0; assert max(im.shape[:2])<=1024,(nome,im.shape)
    Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)).quantize(cores,method=Image.Quantize.FASTOCTREE,kmeans=3,dither=0).save(f'{OUT}/caixa-{nome}.png',optimize=True)
def peca(nome,sem,cor,e,at,base=(),sombra=6,contato=0,r=R):
    """sem, cor: BGRA. e: unidades por pixel. at: canto na cena. base: linha de apoio, em unidades da peça.
    A sombra de papel e a de contato vão junto na imagem sem cor, que fica sempre por baixo."""
    h,w=sem.shape[:2]; W,H=w*e+sombra*.7+contato*.4,h*e+max(sombra,contato); r=min(r,1024/H*.998,1024/W*.998); tam=(round(W*r),round(H*r)); M=np.float32([[e*r,0,0],[0,e*r,0]])
    def poe(v,dx=0,dy=0):
        v=v.astype(np.float32).copy(); a=v[...,3:]/255; v[...,:3]*=a; m=M.copy(); m[:,2]=dx*r,dy*r
        if e*r<1: v=cv2.resize(v,(round(w*e*r),round(h*e*r)),interpolation=cv2.INTER_AREA); m=np.float32([[1,0,dx*r],[0,1,dy*r]])
        o=cv2.warpAffine(v,m,tam,flags=cv2.INTER_CUBIC if e*r>1 else cv2.INTER_LINEAR).clip(0,255); o[...,:3]=np.where(o[...,3:]>0,o[...,:3]*255/np.maximum(o[...,3:],1),0).clip(0,255); return o
    a=poe(sem); s=poe(sem,sombra*.7,sombra); s[...,:3]=SOMBRA; s[...,3]*=.3*(sombra>0)
    if contato:
        z=np.zeros(a.shape[:2],np.uint8); q=[(x,y) for x,y in base]+[(x+contato*.4,y+contato) for x,y in base[::-1]]; cv2.fillPoly(z,[np.int32(np.array(q)*r)],255,cv2.LINE_AA); t=np.zeros_like(a); t[...,:3]=SOMBRA; t[...,3]=z*.38; s[...,3]=np.where(z>0,0,s[...,3]); s=sobre(s,t)
    grava(nome+'-0',sobre(s,a)); grava(nome+'-1',poe(cor)) if cor is not None else None
    J[nome]=dict(w=round(tam[0]/r,1),h=round(tam[1]/r,1),at=[round(float(v),1) for v in at],base=[[round(float(x),1),round(float(y),1)] for x,y in base])
def de(nome,p,ponto,alvo,s,base=(),**k):
    """peça da gravura com um ponto dela preso a um ponto da cena; s: unidades por unidade da gravura"""
    f=lambda q:((q[0]-p.o[0])*s,(q[1]-p.o[1])*s); x,y=f(ponto); peca(nome,p.sai(False),p.sai(),s/p.q,(alvo[0]-x,alvo[1]-y),[f(q) for q in base],**k)

if 'vila' in GRUPOS:
    de('fila',fila(),(262,543),(168,864),1.36,[(48,609),(131,585),(131,572),(150,571),(262,543)],sombra=8,contato=15)
    # a mesma peça serve às fases 1 e 2; a base acompanha a cerca, as portas e o fundo
    de('meio',meio(),(398,490),(278,800),.92,[(262,535),(300,517),(360,507),(360,494),(398,490)],contato=9,r=2)
    de('longe',longe(),(655,434),(620,681),.95,[(474,468),(500,465),(562,455),(605,446),(655,434)],sombra=5,contato=8,r=1.6)
    de('direita',direita(),(686,529),(556,756),1.05,[(686,529),(760,558.6),(845,592.6)],contato=10)
    de('casa',cume(),(845,592),(640,858),1.2,[(845,592),(963,641)],sombra=8,contato=15)
if 'perto' in GRUPOS:
    p=casas.casa(casas.PERTO,660); e=1089/p.al.shape[0]; at=(238,-46); q=e*p.q
    jan=[(851,299),(908,287),(951,264),(951,437),(851,435)]; z=p.m(jan)
    M=[(876,373),(885,352),(892,346),(890,337),(897,332),(908,333),(915,343),(921,358),(930,361),(942,370),(951,390),(951,437),(890,437),(882,420),(880,404),(884,397)]
    m=p.m(M); luz=m&(np.abs(p.tint-LUZ).max(2)<4)&(p.n>.55); L,n=nd.label(luz); fora=set(np.unique(L[m&~cv2.erode(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)]))-{0}
    cabelo=p.m([(879,386),(880,374),(886,365),(896,360),(897,352),(904,346),(915,346),(922,353),(921,362),(925,370),(923,384),(912,392),(905,384),(895,376),(886,378)])
    m&=~np.isin(L,list(fora))|cabelo; m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); L,n=nd.label(m); m=nd.binary_fill_holes(L==1+int(np.argmax(nd.sum(m,L,range(1,n+1)))))
    ap,co=p.sai(False),p.sai(); fundo=[]
    # a sala continua atrás da mulher: papel ou luz chapada, com o grão de um trecho limpo dela
    for v,c in ((ap,PAPEL),(co,LUZ)):
        f=v.copy().astype(float); g=cv2.dilate((m|p.m(M)).astype(np.uint8),np.ones((int(9*p.q),)*2,np.uint8))>0; f[...,:3][g]=c
        if v is ap: f[...,:3]=np.where((p.n>.6)[...,None]&p.m(jan)[...,None],c,f[...,:3])
        fundo.append(f)
    ys,xs=np.nonzero(z); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    for v in(ap,co): v[...,3]=np.where(z,0,v[...,3])
    peca('perto',ap,co,e,at,sombra=8)
    for f in fundo: f[...,3]=np.where(z,f[...,3],0)
    mg=6; corta=lambda f:f[y0-mg:y1+mg,x0-mg:x1+mg]
    def cheia(f):   # passa por baixo da moldura, para o recorte da janela nunca abrir fresta
        f=corta(f).copy(); k=f[...,3]>200; _,(iy,ix)=nd.distance_transform_edt(~k,return_indices=True); f=f[iy,ix]; f[...,3]=255; return f
    peca('sala',cheia(fundo[0]),cheia(fundo[1]),e,(at[0]+(x0-mg)*e,at[1]+(y0-mg)*e),sombra=0)
    ap,co=p.sai(False),p.sai(); my,mx=np.nonzero(m); a0,b0,a1,b1=mx.min(),my.min(),mx.max()+1,my.max()+1; ex=int(9*p.q); r=[]
    for v in(ap,co):
        v=v.copy(); v[...,3]=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),.8); v=v[b0:b1,a0:a1]; r.append(np.vstack([v,v[-1-int(4*p.q)-ex:-1-int(4*p.q)][::-1]]))
    peca('mulher',r[0],r[1],e,(at[0]+a0*e,at[1]+b0*e),sombra=0)
if 'fase3' in GRUPOS:
    s=760/980*.85; v=[campo.salgueiro(i) for i in(0,1)]; e=646/v[0].shape[0]; c=int(480/e)   # o resto da copa sai da tela
    peca('salgueiro',v[0][:,:c],v[1][:,:c],e,(338,146),[(262,642.5),(285,645)],sombra=7,r=1.4)
    v=[campo.capim(i) for i in(0,1)]; peca('capim',v[0],v[1],800/v[0].shape[1],(-10,944),sombra=0,r=1.25)
    h=campo.homem(); e=171*.85/h.al.shape[0]; peca('homem',h.sai(False),h.sai(),e,(532,811),[(130,143),(154,143)],sombra=5)
if 'chao' in GRUPOS:
    # estrada: só a forma, em branco; a cor é da tela. O grão é da tinta impressa e se repete sem emenda
    ruas={1:[(-160,1050),(40,900),(150,800),(262,722),(330,690),(400,690),(400,730),(430,800),(560,1050)],2:[(-160,1050),(-70,1030),(190,878),(330,772),(420,715),(560,676),(640,676),(600,712),(540,760),(565,800),(650,868),(800,955),(860,1050)],
      3:curva([(0,1060),(40,1030),(190,880),(330,790),(440,742),(500,712),(512,690),(508,672)])+curva([(522,672),(532,690),(530,714),(500,748),(490,790),(540,870),(680,1030),(720,1060)])}
    hor={1:680,2:668,3:680}; r=1.06
    for n,q in ruas.items():
        w,h=940,1006-hor[n]; z=np.zeros((round(h*r)*4,round(w*r)*4),np.uint8); cv2.fillPoly(z,[np.int32([((x+140)*r*4,(y-hor[n])*r*4) for x,y in q])],255); z=cv2.resize(z,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA)
        grava(f'rua-{n}',np.dstack([np.full((*z.shape,3),255.),z]),64); J[f'rua-{n}']=dict(w=w,h=h,at=[-140,hor[n]])
    for n,ref,esc,f in (('ceu',(G,95,56,480,99),1.5,.032),('chao',(G,246,640,425,766),1.1,.05)):
        a,x0,y0,x1,y1=ref; im=load(a); k=im.shape[1]/1200; a=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)].astype(np.float32).mean(2); a=cv2.resize(a,None,fx=esc,fy=esc,interpolation=cv2.INTER_CUBIC); a=(a-cv2.GaussianBlur(a,(0,0),14))[24:-24,24:-24]; a/=a.std()
        lin=[]; h,w=a.shape; rr=np.random.RandomState(3)   # tijolos de 512 com transição larga, para não repetir desenho
        T=np.zeros((512,512),np.float32); Wt=np.zeros_like(T); bh,bw=min(h,150),min(w,300)
        jan=np.outer(np.hanning(bh+2)[1:-1],np.hanning(bw+2)[1:-1]).astype(np.float32)
        for y in range(0,512,bh//3):
            for x in range(0,512,bw//3):
                sy,sx=rr.randint(0,h-bh+1),rr.randint(0,w-bw+1); b=a[sy:sy+bh,sx:sx+bw]; b=b[:,::-1] if rr.rand()<.5 else b; iy,ix=np.ix_((np.arange(bh)+y)%512,(np.arange(bw)+x)%512); T[iy,ix]+=b*jan; Wt[iy,ix]+=jan**2
        v=np.clip(T/np.sqrt(Wt),-2.6,2.6)*f; al=np.where(v<0,-v,v*.8)*255
        im=np.dstack([np.repeat(np.where(v<0,0,255)[...,None],3,2),np.round(al)]).astype(float); im[...,3]=np.maximum(im[...,3],0)
        o=im.astype(np.uint8); Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGRA2RGBA)).quantize(64,method=Image.Quantize.FASTOCTREE,dither=0).save(f'{OUT}/caixa-grao-{n}.png',optimize=True)
if 'efeitos' in GRUPOS:
    im=load('seki.jpg'); k=im.shape[1]/1870; a=im[int(150*k):int(560*k),int(200*k):int(1440*k)]; g=cv2.GaussianBlur(a.astype(np.float32).mean(2),(0,0),.8); m=(g>165).astype(np.uint8); L,c,st,ce=cv2.connectedComponentsWithStats(m)
    ok=sorted([i for i in range(1,L) if 90<st[i,4]<420 and max(st[i,2],st[i,3])<1.5*min(st[i,2],st[i,3]) and st[i,4]>.6*st[i,2]*st[i,3]],key=lambda i:-st[i,4])
    for n,i in enumerate((ok[0],ok[len(ok)//2],ok[-1]),1):   # três flocos de neve viram estrelas
        x,y,w,h=st[i,:4]; z=(c[y-1:y+h+1,x-1:x+w+1]==i).astype(np.float32); q=max(z.shape); t=np.zeros((q,q),np.float32); t[(q-z.shape[0])//2:(q-z.shape[0])//2+z.shape[0],(q-z.shape[1])//2:(q-z.shape[1])//2+z.shape[1]]=z; z=cv2.resize(t,(24,24),interpolation=cv2.INTER_CUBIC).clip(0,1); grava(f'estrela-{n}',np.dstack([np.full((24,24,3),255.),z*255]),32)
    k=im.shape[1]/330; a=im[int(104*k):int(119*k),int(64*k):int(91*k)].astype(np.float32).mean(2); h,w=a.shape   # poeira: copa nevada
    topo=np.array([(np.argmax(q<105) if (q<105).any() else h) for q in cv2.GaussianBlur(a,(0,0),1).T],float); topo=nd.median_filter(topo,9); t=np.linspace(-1,1,w); topo=np.maximum(topo,h*(1-np.sqrt(np.clip(1-t**2,0,1)))*.8)
    m=(np.mgrid[0:h,0:w][0]>=topo).astype(np.uint8)*255; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); m=cv2.resize(m,(126,36),interpolation=cv2.INTER_AREA); grava('poeira',np.dstack([np.full((36,126,3),255.),m]),32)
    im=load('numazu.jpg'); k=im.shape[1]/1700; a=im[int(545*k):int(800*k),int(280*k):int(800*k)]; f=cv2.GaussianBlur(a.astype(np.float32),(0,0),2); m=((f[...,2]-f[...,0]>8)).astype(np.uint8)   # névoa: nuvem em dedos
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); L,n=nd.label(m); m=(L==1+int(np.argmax(nd.sum(m,L,range(1,n+1))))); m=nd.binary_fill_holes(m); h,w=m.shape
    m=cv2.resize((m*255).astype(np.uint8),(420,206),interpolation=cv2.INTER_AREA); grava('nevoa',np.dstack([np.full((*m.shape,3),255.),m]),32)
    qx=305/1200
    for n,(x0,y0,x1,y1) in enumerate(((522,34,616,148),(622,40,664,152)),1):   # duas folhas soltas
        a=im[int((610+y0*qx)*k):int((610+y1*qx)*k),int((1240+x0*qx)*k):int((1240+x1*qx)*k)]; a=cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); f=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.5); m=(f[...,0]-f[...,2]>0).astype(np.uint8); L,c=nd.label(m); m=(L==1+int(np.argmax(nd.sum(m,L,range(1,c+1)))))*255.
        ys,xs=np.nonzero(m); m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; e=60/max(m.shape); m=cv2.resize(m.astype(np.float32),None,fx=e,fy=e,interpolation=cv2.INTER_AREA); m=cv2.copyMakeBorder(m,2,2,2,2,cv2.BORDER_CONSTANT,value=0); grava(f'folha-{n}',np.dstack([np.full((*m.shape,3),255.),m]),32)
if 'raposa' in GRUPOS:
    import danca as D
    UN=397*.82/1300; e=UN/D.ES
    def sem_cor(v,g=.8,lo=30,hi=235):
        t=v[...,:3].max(2)*.75+v[...,:3].mean(2)*.25; t=np.clip((t-lo)/(hi-lo),0,1)**g; return np.dstack([np.array([51.,42,43])+(np.array([210.,230,239])-np.array([51.,42,43]))*t[...,None],v[...,3]])
    papel=lambda v: np.dstack([v[...,:3]*(.5+np.array([214,234,243])/510),v[...,3]])
    def folha(nome,v,cor):
        """grava só a caixa da pose, já com a sombra de papel"""
        r=1.45; ys,xs=np.nonzero(v[...,3]>5); x0,y0,x1,y1=xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3; v=v[y0:y1,x0:x1]; v=v.astype(np.float32).copy(); v[...,:3]*=v[...,3:]/255
        v=cv2.resize(v,None,fx=e*r,fy=e*r,interpolation=cv2.INTER_AREA); h,w=v.shape[:2]; o=np.zeros((h+9,w+6,4),np.float32); o[:h,:w]=v; s=np.roll(o,(9,6),(0,1)); s=np.dstack([np.repeat(SOMBRA[None,None],h+9,0).repeat(w+6,1),s[...,3]*.3*(cor!='aba')]); o[...,:3]=np.where(o[...,3:]>0,o[...,:3]*255/np.maximum(o[...,3:],1),0); o=sobre(s,o); grava(nome,o)
        J[nome]=dict(w=round((w+6)/r,1),h=round((h+9)/r,1),x=round((x0-D.PAD*D.ES)*e,1),y=round((y0-D.PAD*D.ES)*e,1))
    for i,(n,p) in enumerate(D.POSES.items()):
        c,a=D.pose(p,i+1); folha('raposa-'+n,papel(c),1); folha('aba-'+n,papel(a),'aba')
        if n=='fica-d': folha('raposa-sem-cor',sem_cor(c),1); folha('aba-sem-cor',sem_cor(a),'aba')
    v=D.C['chapeu'].copy(); a=v[...,3:]; v[...,:3]=np.where(a>0,v[...,:3]/np.maximum(a/255,1e-3),0).clip(0,255); folha('chapeu',papel(v),1)
json.dump(J,open(f'{OUT}/medidas-{"-".join(GRUPOS)}.json','w'),indent=1)
