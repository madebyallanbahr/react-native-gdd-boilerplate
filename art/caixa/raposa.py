"""Raposa articulada e chapéu solto. Tudo é pixel do Koson: recorte, cópia e máscara."""
from corte import *
from contorno import fox
def al(m,s=1.0): a=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),s); return np.clip((a-70)*255/150,0,255).astype(np.uint8)
def poly(sh,p): z=np.zeros(sh[:2],np.uint8); cv2.fillPoly(z,[np.int32(p)],1); return z>0
def circ(sh,c,r): z=np.zeros(sh[:2],np.uint8); cv2.circle(z,c,r,1,-1); return z>0
def monta():
    f=fox(); sh=f.shape; A=f[...,3]; b,g,r=[f[...,i].astype(int) for i in range(3)]
    out={}; X,Y0=np.mgrid[0:sh[0],0:sh[1]][1],np.mgrid[0:sh[0],0:sh[1]][0]
    # articulações
    J1=(1005,1140); tail=poly(sh,[(940,1140),(1080,1140),(1300,1300),(1300,1560),(1000,1560)])&(np.mgrid[0:sh[0],0:sh[1]][0]>1140)
    J2=(668,1085); paw=poly(sh,[(400,1030),(668,1030),(668,1150),(400,1180)])
    cauda=f.copy(); cauda[...,3]=np.where(tail|circ(sh,J1,34),A,0); pata=f.copy(); pata[...,3]=np.where(paw|circ(sh,J2,26),A,0)
    corpo=f.copy(); corpo[...,3]=np.where((tail&(Y0>1150)&~circ(sh,J1,30))|(paw&(X<656)&~circ(sh,J2,22)),0,A)
    out['cauda'],out['pata'],out['corpo']=cauda,pata,corpo
    # chapéu: contorno por cor (verde) dentro do contorno à mão
    H=[(8,305),(30,282),(90,272),(165,266),(200,250),(250,195),(290,158),(340,98),(390,58),(440,50),(478,58),(500,20),(530,10),(556,28),(545,48),(522,60),(560,62),(612,76),(655,118),(695,180),(720,210),(755,216),(790,240),(850,222),(918,236),(930,270),(908,295),(925,330),(968,335),(982,370),(960,405),(925,408),(920,430),(890,395),(845,350),(790,290),(720,300),(650,296),(600,325),(550,343),(480,337),(430,317),(375,304),(330,309),(300,328),(280,330),(262,308),(225,354),(175,360),(150,374),(105,380),(100,345),(70,344),(8,318)]
    hull=poly(sh,H)&(A>0); laranja=(r-g>28)&(r>150)&(r-b>45); laranja=cv2.morphologyEx(laranja.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))>0
    braco=poly(sh,[(512,235),(520,200),(560,186),(600,184),(650,202),(712,210),(760,245),(860,345),(925,430),(800,430),(660,300),(645,284),(600,284),(568,292),(535,280)])
    orelha=poly(sh,[(254,152),(272,152),(292,185),(304,222),(300,240),(268,266),(240,266),(250,240)])
    chap=hull&~braco&~orelha
    fur=laranja&chap&(cv2.boxFilter(laranja.astype(np.float32),-1,(9,9))>.5); L,n=nd.label(fur); z=nd.sum(fur,L,range(n+1)); rasgo=(z[L]>300)&fur
    chap_v=chap&~rasgo
    hat=f.copy()
    # atrás do braço: repete a folha do próprio chapéu
    G=(poly(sh,H)|poly(sh,[(505,240),(515,180),(600,178),(700,195),(762,225),(800,250),(850,300),(880,390),(845,352),(790,300),(720,306),(650,300),(560,300)]))&~cv2.erode(chap_v.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&~rasgo
    G&=~((A==0)&~poly(sh,[(230,170),(320,150),(320,280),(230,280)]))
    yy,xx=np.nonzero(G); sy,sx=yy-92,xx.copy(); e=xx<330; sx=np.where(e,xx+75,sx); sy=np.where(e,np.maximum(yy-45,135),sy)
    d=xx>640; sx=np.where(d,xx-150,sx); sy=np.where(d,np.clip(yy-120,95,190),sy); ab=xx>790; sx=np.where(ab,830+np.abs((xx-790)%100-50),sx); sy=np.where(ab,262+np.abs((yy-250)%90-45),sy)
    hat[yy,xx,:3]=f[sy,sx,:3]
    # migalhas laranja que sobraram na folha
    hr=hat[...,2].astype(int)-hat[...,1]; mig=(hr>12)&(((X>520)&(Y0>255))|(hr>24)); mig=cv2.dilate(mig.astype(np.uint8),np.ones((5,5),np.uint8)); hat[...,:3]=cv2.inpaint(hat[...,:3].copy(),mig,5,cv2.INPAINT_TELEA)
    mh=(chap_v|G).astype(np.uint8); mh=cv2.morphologyEx(mh,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); L,n=nd.label(mh); mh=L==1+int(np.argmax(nd.sum(mh,L,range(1,n+1)))); 
    feather=cv2.GaussianBlur(hat[...,:3],(0,0),1.2); edge=cv2.morphologyEx(G.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((7,7),np.uint8))>0; hat[...,:3][edge]=feather[edge]
    hat[...,3]=al(mh); out['chapeu']=hat
    aba=f.copy(); aba[...,3]=np.where(chap,A,0); out['aba']=aba
    # cabeça sem chapéu: some o verde e o cinza que sobraram junto ao braço e às orelhas
    quente=(r-b>38)&(r>g+4)|(r<130)&(r-b>14); quente=cv2.medianBlur(quente.astype(np.uint8),5)>0; faixa=np.mgrid[0:sh[0],0:sh[1]][0]<440
    zona=faixa&(cv2.dilate((chap).astype(np.uint8),np.ones((25,25),np.uint8))>0)
    orelha=orelha&(quente|~zona); resto=(A>0)&~(chap|orelha)&(quente|~zona); s=np.zeros_like(f)
    coroa=poly(sh,[(262,345),(256,318),(262,285),(272,262),(296,240),(330,224),(375,216),(430,220),(490,236),(560,262),(640,288),(700,300),(700,345),(600,352),(470,352),(330,340)])
    pelo=f[520:760,860:980,:3].copy(); pelo=np.vstack([np.hstack([pelo,pelo[:,::-1]]*4),np.hstack([pelo,pelo[:,::-1]]*4)[::-1]])
    base=np.zeros((*sh[:2],3),np.uint8); base[160:640,190:1150]=pelo[:480,:960]
    # clareia para o focinho, como no original, com o tom medido logo abaixo da aba
    ref=f[345:365,430:560,:3].reshape(-1,3).mean(0); pm=pelo.reshape(-1,3).mean(0); Y=np.mgrid[0:sh[0],0:sh[1]][0]; t=np.clip((Y-250)/95.,0,1)[...,None]; base=np.clip(base.astype(float)-pm+pm*(1-t)+ref*t,0,255)
    img=base.copy(); m=coroa.copy(); m|=poly(sh,[(222,170),(262,190),(300,225),(300,330),(266,330),(262,285),(200,262)])
    def ore(dst,flip,esc,ang):
        nonlocal img,m
        o=f[150:268,238:306].copy(); om=(orelha&(A>0))[150:268,238:306].astype(np.uint8)*255
        if flip:o,om=o[:,::-1],om[:,::-1]
        w,h=o.shape[1],o.shape[0]; M=cv2.getRotationMatrix2D((w/2,h),ang,esc); M[:,2]+=np.array(dst)-[w/2,h]
        oo=cv2.warpAffine(o[...,:3].copy(),M,(sh[1],sh[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); mm=cv2.warpAffine(om.copy(),M,(sh[1],sh[0]))>127
        img=np.where(mm[...,None],oo,img); m|=mm
    ore((466,262),True,1.25,-14); img=np.where((orelha&(A>0))[...,None],f[...,:3],img); m|=orelha&(A>0)
    # contorno fino no tom do contorno do Koson, só na borda nova
    borda=m&~(cv2.erode((m|resto).astype(np.uint8),np.ones((5,5),np.uint8))>0); img[borda]=img[borda]*.45+np.array([40,62,78])*.55
    w=cv2.GaussianBlur(cv2.erode(resto.astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32),(0,0),4)[...,None]; w=np.where((resto&~m)[...,None],1,w)
    img=f[...,:3]*w+img*(1-w); s[...,:3]=np.where((m|resto)[...,None],img,f[...,:3]).clip(0,255); mm=(m|resto)
    mm=cv2.morphologyEx(mm.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); L,n=nd.label(mm); z=nd.sum(mm,L,range(n+1)); mm=(z[L]>6000)&(mm>0)
    s[...,3]=al(mm); s[...,3][(tail&(Y0>1150)&~circ(sh,J1,30))|(paw&(X<656)&~circ(sh,J2,22))]=0; out['semchapeu']=s
    return out
