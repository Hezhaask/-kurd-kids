# Puts dama stones on the table in place of the chessmen; everything else in the two pictures stays as it is.
import numpy as np, cv2
U='/mnt/user-data/uploads/'
J={'p':('6647dcd5-image.jpg',1588/1512,(210,2060,480,2260),[(50,226),(965,150),(1030,650),(85,722)],[(420,95),(960,95)]),
   'l':('6624e519-image.jpg',2304/2212,(290,1290,560,1490),[(32,226),(900,100),(1020,502),(100,628)],[(60,60),(880,60)])}
rng=np.random.default_rng(3)
def wood(h,w,c,amp=16,s=(1.2,40)):
    n=cv2.GaussianBlur(rng.normal(size=(h,w)).astype('f4'),(0,0),sigmaX=s[1],sigmaY=s[0]); n/=n.std()
    return np.clip(np.array(c,'f4')[None,None]+n[...,None]*amp*np.array([.7,.9,1]),0,255)
for k,(f,s,b,Q,_) in J.items():
    im=cv2.imread(U+f); x0,y0,x1,y1=[round(v*s) for v in b]; c=im[y0:y1,x0:x1]; Z=1600; H=round(Z*(y1-y0)/(x1-x0)); z=Z/1080
    big=cv2.resize(c,(Z,H),interpolation=cv2.INTER_CUBIC).astype('f4'); out=big.copy(); Q=np.array(Q,'f4')*z
    # rug behind the heads that stood above the far edge: taken from just above
    A,B=Q[0],Q[1]; d=int(72*z); up=np.roll(big,d,0); band=np.zeros((H,Z),'f4')
    lift=np.array([0,-(70 if k=='p' else 62)*z]); cv2.fillPoly(band,[np.int32([A+[70*z if k=='l' else 330*z,0]+lift*(.75 if k=='l' else .55),B+[-0*z,0]+lift*(.95),B+[8*z,8*z],A+[70*z if k=='l' else 330*z,8*z]])],1)
    if k=='p': cv2.fillPoly(band,[np.int32([A+[60*z,-0]+lift*.85,A+[480*z,-38*z]+lift*.9,A+[480*z,0],A+[60*z,5*z]])],1)
    band=cv2.GaussianBlur(band,(0,0),4)[...,None]; out=out*(1-band)+up*band
    # table top seen from straight above
    N=1200; T=wood(N,N,(58,98,146)); m=78; q=(N-2*m)/8
    for side in (0,1): 
        v=wood(N,N,(54,92,140),s=(40,1.2)); T[:, (slice(0,m) if side==0 else slice(N-m,N))]=v[:, (slice(0,m) if side==0 else slice(N-m,N))]
    li,dk=wood(N,N,(188,216,236),9),wood(N,N,(44,78,130),13)
    for i in range(8):
        for j in range(8): a=[slice(int(m+j*q),int(m+(j+1)*q)),slice(int(m+i*q),int(m+(i+1)*q))]; T[tuple(a)]=((li if (i+j)%2==0 else dk)[tuple(a)])*(1+rng.normal()*.03)
    cv2.rectangle(T,(m,m),(N-m,N-m),(34,56,86),5); T=np.clip(T,0,255)
    P=cv2.getPerspectiveTransform(np.float32([(0,0),(N,0),(N,N),(0,N)]),Q); w=cv2.warpPerspective(T.astype('f4'),P,(Z,H),flags=cv2.INTER_AREA)
    mask=np.zeros((H,Z),'f4'); cv2.fillPoly(mask,[np.int32(Q*16)],1,cv2.LINE_AA,4) if 0 else cv2.fillPoly(mask,[np.int32(Q)],1); mask=cv2.GaussianBlur(mask,(0,0),1.2)
    out=out*(1-mask[...,None])+w*mask[...,None]
    def pt(u,v): r=P@np.array([u,v,1]); return r[:2]/r[2]
    stones=[(i,j,j<4) for j in (1,2,5,6) for i in range(8)]
    sh=np.zeros((H,Z),'f4'); geo=[]
    for i,j,far in stones:
        u,v=m+(i+.5)*q,m+(j+.5)*q; o=pt(u,v); rx=np.linalg.norm(pt(u+q*.36,v)-o); ry=rx*.56; geo.append((o,rx,ry,far)); cv2.ellipse(sh,tuple(np.int32(o+[rx*.42,ry*.2+4])),(int(rx*1.02),int(ry*1.05)),0,0,360,1,-1,cv2.LINE_AA)
    sh=cv2.GaussianBlur(sh,(0,0),5)[...,None]*.5; out*=1-sh
    for o,rx,ry,far in geo:
        t=rx*.5; C=[(40,40,44),(66,66,72),(92,92,100),(30,30,33)] if far else [(110,164,204),(150,200,232),(180,222,246),(98,148,188)]
        body=np.int32(o); topc=np.int32(o-[0,t]); R=(int(rx),int(ry))
        lay=out.copy(); cv2.ellipse(lay,tuple(body),R,0,0,360,C[0],-1,cv2.LINE_AA); cv2.rectangle(lay,(body[0]-R[0],topc[1]),(body[0]+R[0],body[1]),C[0],-1)
        cv2.rectangle(lay,(body[0]-R[0],topc[1]),(body[0]-int(R[0]*.35),body[1]+0),tuple(min(255,v*1.18) for v in C[0]),-1)
        cv2.ellipse(lay,tuple(topc),R,0,0,360,C[1],-1,cv2.LINE_AA); cv2.ellipse(lay,tuple(topc),(int(rx*.95),int(ry*.95)),0,150,300,C[2],2,cv2.LINE_AA); cv2.ellipse(lay,tuple(topc),(int(rx*.62),int(ry*.62)),0,0,360,C[3],3,cv2.LINE_AA); cv2.ellipse(lay,tuple(topc),(int(rx*.56),int(ry*.56)),0,0,360,C[1],-1,cv2.LINE_AA); out=lay
    small=cv2.resize(cv2.GaussianBlur(out,(0,0),1.6),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); ch=np.abs(out-big).max(2)>1; ch=cv2.resize(cv2.dilate(ch.astype('f4'),np.ones((9,9))),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)[...,None]
    im[y0:y1,x0:x1]=np.clip(c*(1-ch)+small*ch,0,255).astype('u1'); cv2.imwrite(f'{k}.png',im)
    X,Y=(30,1790,640,2310) [0:2] if k=='p' else (100,1060); cv2.imwrite(f'/tmp/z{k}.png',im[round(Y*s):round((Y+520)*s),round(X*s):round((X+640)*s)])
