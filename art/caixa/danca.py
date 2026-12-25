"""A dança: 12 quadros por segundo. Cada pose deforma a própria gravura do Koson; nada é desenhado."""
import cv2; cv2.setNumThreads(1)
from tinta import *
import raposa
PAD=260; ES=.5; h0,w0=1570,1300      # folha com margem, na metade da resolução do recorte
hh,ww=int((h0+2*PAD)*ES),int((w0+2*PAD)*ES)
def prep(p):
    p=cv2.copyMakeBorder(p,PAD,PAD,PAD,PAD,cv2.BORDER_CONSTANT,value=(0,0,0,0)).astype(np.float32); a=p[...,3:]/255; p[...,:3]*=a; return cv2.resize(p,(ww,hh),interpolation=cv2.INTER_AREA)
F=raposa.monta(); C={k:prep(F[k]) for k in('semchapeu','pata','cauda','aba','chapeu')}
Y,X=np.mgrid[0:hh,0:ww].astype(np.float32); X=X/ES-PAD; Y=Y/ES-PAD
X4,Y4=[cv2.resize(q,(ww//6,hh//6),interpolation=cv2.INTER_AREA) for q in(X,Y)]
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
PE=(735,1530)
def giro(x,y,c,g):
    g=np.radians(g); dx,dy=x-c[0],y-c[1]; return dx*np.cos(g)-dy*np.sin(g)-dx,dx*np.sin(g)+dy*np.cos(g)-dy
def campo_(x,y,p,qual):
    """posição de repouso -> deslocamento"""
    tronco=ss(1120,560,y) if qual=='corpo' else np.zeros_like(x) if qual=='cauda' else np.full_like(x,0.)
    t=((x-840)*-.83+(y-560)*-.55)/470; cab=ss(.12,.78,t)*(y<700) if qual=='corpo' else 0*x
    coxa=ss(800,640,x)*ss(740,840,y)*ss(1300,1130,y) if qual=='corpo' else np.ones_like(x)*(qual=='pata')
    ux=uy=0
    for c,g,w in (((640,390),p['cab'],cab),((730,900),p['coxa'],coxa),((880,1010),p['tronco'],tronco)):
        # do osso de fora para o de dentro
        a,b=giro(x+ux,y+uy,c,g); ux=ux+a*w; uy=uy+b*w
    if qual=='pata':
        a,b=giro(x,y,(668,1085),p['pata']); ux=a; uy=b; a,b=giro(x+ux,y+uy,(730,900),p['coxa']); ux=ux+a; uy=uy+b
    if qual=='cauda':
        g=p['cauda']; k=ss(1130,1500,y); a,b=giro(x,y,(1005,1140),g*(.55+.75*k)); ux,uy=a,b
    # apoio: achata/estica pelo pé e inclina
    x1,y1=x+ux,y+uy; sy=p['sy']; sx=1/sy**.8; x1=PE[0]+(x1-PE[0])*sx; y1=PE[1]+(y1-PE[1])*sy; a,b=giro(x1,y1,PE,p['lean'])
    return x1+a-x,y1+b-y
def ruido(sem,amp,esc=46):
    r=np.random.RandomState(sem); n=[cv2.resize(r.randn(hh//esc+2,ww//esc+2).astype(np.float32),(ww,hh),interpolation=cv2.INTER_CUBIC)*amp for _ in(0,1)]; return n
def pose(p,sem,tremor=1.5):
    """raposa sem chapéu e a aba que vai por cima dela, na mesma folha"""
    n=ruido(sem,tremor); r=[]
    for grupo in ((('cauda','cauda'),('pata','pata'),('semchapeu','corpo')),(('aba','corpo'),)):
        out=np.zeros((hh,ww,4),np.float32)
        for im,q in grupo:
            x,y=X4,Y4
            for _ in range(8): u,v=campo_(x,y,p,q); x=X4-u; y=Y4-v
            x,y=[b+cv2.resize((c-d).astype(np.float32),(ww,hh),interpolation=cv2.INTER_LINEAR) for b,c,d in ((X,x,X4),(Y,y,Y4))]
            k=cv2.remap(C[im],((x+n[0]+PAD)*ES).astype(np.float32),((y+n[1]+PAD)*ES).astype(np.float32),cv2.INTER_CUBIC,borderValue=(0,0,0,0)).clip(0,255); out=out*(1-k[...,3:]/255)+k
        a=out[...,3:]; out[...,:3]=np.where(a>0,out[...,:3]/np.maximum(a/255,1e-3),0).clip(0,255); r.append(out)
    return r
P=lambda sy=1,lean=0,tronco=0,cab=0,coxa=0,pata=0,cauda=0: dict(sy=sy,lean=lean,tronco=tronco,cab=cab,coxa=coxa,pata=pata,cauda=cauda)
# lado direito e esquerdo se alternam a cada nota; o salto passa pelo meio
POSES={
  'fica-d': P(1.0,4,6,7,4,-4,4),    'pousa-d':P(.88,3,5,-3,-8,10,-20),  'volta-d':P(1.05,4.5,7,5,9,-12,12),
  'fica-e': P(1.0,-4,-6,-7,4,-4,4), 'pousa-e':P(.88,-3,-5,9,-8,10,-20), 'volta-e':P(1.05,-4.5,-7,-5,9,-12,12),
  'arma':   P(.93,0,0,-4,-5,8,8),   'salta':  P(1.09,0,0,4,12,-18,-16), 'ar':     P(1.03,0,0,-3,18,-8,-26)}
