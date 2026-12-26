# Models the village in Blender (pip install bpy). kufi.ttf beside this file is Noto Kufi Arabic, weight 800, as a TTF.
# python3 village.py p|l spring|night|winter|newroz out.png <percent of size> <samples>, then finish.py out.png village-p-spring.webp spring
# python3 village.py x spring faith.png 100 24 faith   renders one building alone
import warnings; warnings.simplefilter('ignore')
import bpy, math, random, sys, json
from mathutils import Vector, noise
from bpy_extras.object_utils import world_to_camera_view
a=sys.argv; LAY,THEME,OUT,PCT,SPP=a[1],a[2],a[3],int(a[4]),int(a[5]); ONLY=a[6] if len(a)>6 else None
R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection
NIGHT,WIN,NEW=THEME=='night',THEME=='winter',THEME=='newroz'
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
M={}
def mat(c,rough=.75,emit=0,bump=0,metal=0,sub=0):
    k=(c,rough,emit,bump,metal)
    if k in M: return M[k]
    m=bpy.data.materials.new(c); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin(c); b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9; g=n.new('ShaderNodeBump'); g.inputs['Strength'].default_value=bump; g.inputs['Distance'].default_value=.05
        co=n.new('ShaderNodeTexCoord'); l.new(co.outputs['Object'],t.inputs['Vector']); l.new(t.outputs['Fac'],g.inputs['Height']); l.new(g.outputs['Normal'],b.inputs['Normal'])
        mx=n.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.35; mx.inputs[1].default_value=lin(c); l.new(t.outputs['Color'],mx.inputs[2])
        h=n.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value=1.2; h.inputs['Saturation'].default_value=1; l.new(mx.outputs[0],h.inputs['Color'])
        rr=n.new('ShaderNodeRGBToBW'); l.new(t.outputs['Color'],rr.inputs[0]); l.new(rr.outputs[0],mx.inputs[2]); l.new(h.outputs[0],b.inputs['Base Color'])
    M[k]=m; return m
G=None                       # the group (empty) that new parts belong to
def add(me,m,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),bev=0,smooth=False,par=True):
    o=bpy.data.objects.new('o',me); C.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=sc
    if m is not None:
        if not me.materials: me.materials.append(m)
        elif me.materials[0]!=m: o.material_slots[0].link='OBJECT'; o.material_slots[0].material=m
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'
    if smooth and not me.polygons[0].use_smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if G and par: o.parent=G
    return o
def prim(kind,**k):
    getattr(bpy.ops.mesh,'primitive_'+kind+'_add')(**k); o=bpy.context.object; me=o.data; bpy.data.objects.remove(o); return me
def box(x,y,z,w,d,h,m,bev=.06,rot=(0,0,0)):   # z is the foot
    me=bpy.data.meshes.new('b'); v=[(sx*w/2,sy*d/2,sz*h/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); return add(me,m,(x,y,z+h/2),rot,bev=bev)
def cyl(x,y,z,r,h,m,r2=None,n=40,rot=(0,0,0),bev=0,smooth=True):
    me=prim('cone',radius1=r,radius2=r if r2 is None else r2,depth=h,vertices=n); o=add(me,m,(x,y,z+h/2),rot,bev=bev)
    if smooth:
        for p in me.polygons: p.use_smooth=len(p.vertices)<=4
    return o
UV=prim('uv_sphere',segments=40,ring_count=24); ICO=prim('ico_sphere',subdivisions=3); ICO1=prim('ico_sphere',subdivisions=2); TOR={}
def sph(x,y,z,r,m,sc=(1,1,1)): return add(UV,m,(x,y,z),sc=(r*sc[0],r*sc[1],r*sc[2]),smooth=True)
def ring(x,y,z,r,t,m,rot=(0,0,0)): return add(prim('torus',major_radius=r,minor_radius=t,major_segments=48),m,(x,y,z),rot,smooth=True)
def poly(pts,d,m,loc,rot=(math.pi/2,0,0),bev=.02):   # flat outline pushed out by d, standing upright and facing -Y
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=d/2; c.bevel_depth=bev
    s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for p,q in zip(s.points,pts): p.co=(q[0],q[1],0,1)
    o=bpy.data.objects.new('p',c); C.objects.link(o); c.materials.append(m); o.location=loc; o.rotation_euler=rot
    if G:o.parent=G
    return o
def archpts(w,h,pointed=True):
    r=w/2; s=h-r*(1.25 if pointed else 1); p=[(-r,0),(r,0)]
    for i in range(0,13):
        t=i/12*math.pi; k=1.25 if pointed else 1
        y=math.sin(t); 
        if pointed: y=y**.8*k if 0 else (1-abs(math.cos(t))**1.6)*k
        p.append((r*math.cos(t),s+r*y))
    return p
def arch(x,y,z,w,h,frame,inner,rot=0,pointed=True,t=.12):
    off=Vector((0,-.02,0)); off.rotate(Vector((0,0,0)).to_track_quat('Z','Y')) if 0 else None
    c,s=math.cos(rot),math.sin(rot)
    poly(archpts(w+2*t,h+t*1.3,pointed),.16,frame,(x+s*.0,y,z),(math.pi/2,0,rot))
    poly(archpts(w,h,pointed),.1,inner,(x+s*.07,y-c*.07,z+.01),(math.pi/2,0,rot))
def text(ch,x,y,z,size,m,rot=(math.pi/2,0,0),d=.05):   # size is the larger side of the letter itself
    c=bpy.data.curves.new('t','FONT'); c.font=FONT; c.body=ch; c.size=1; c.extrude=.06; c.bevel_depth=.012
    o=bpy.data.objects.new('t',c); C.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    X=[v.co.x for v in me.vertices]; Y=[v.co.y for v in me.vertices]; k=size/max(max(X)-min(X),max(Y)-min(Y)); a_,b_=(max(X)+min(X))/2,(max(Y)+min(Y))/2
    for v in me.vertices: v.co.x=(v.co.x-a_)*k; v.co.y=(v.co.y-b_)*k
    me.materials.clear(); add(me,m,(x,y,z),rot)
FONT=bpy.data.fonts.load(sys.path[0]+'/kufi.ttf')
STONE='#d9b98c'; CREAM='#f3e3c0'; WOOD='#8a5a34'; DARK='#5a3a24'; SNOW=mat('#f4f9ff',.6)
GLOW=mat('#ffbe4a',.5,2.0) if NIGHT else mat('#6fb6d6',.15)
DOOR=mat('#ff9f36',.5,1.3) if NIGHT else mat('#7a4a2a',.6)
def stones(w,d,h,z=0,n=16,cols=('#c9a271','#e6cda2','#b98f62')):
    for i in range(n):
        s=R.choice([0,0,0,1,2]); bw,bh=R.uniform(.28,.5),R.uniform(.16,.24); zz=z+R.uniform(.15,h-.35); m=mat(R.choice(cols),.85)
        if s==0: box(R.uniform(-w/2+.3,w/2-.3),-d/2,zz,bw,.09,bh,m,.03)
        else: box((1 if s==1 else -1)*w/2,R.uniform(-d/2+.3,d/2-.3),zz,.09,bw,bh,m,.03)
def roof(w,d,z,m=None,o=.18):
    box(0,0,z,w+2*o,d+2*o,.26,m or mat('#a9794c',.8,bump=.4),.08)
    box(0,0,z+.2,w-.1,d-.1,.12,mat('#e0c08c',.9,bump=.4),.04)
    k=int(w/.55)
    for i in range(k): cyl(-w/2+w*(i+.5)/k,-d/2-.16,z-.16,.075,.4,mat(WOOD),n=12,rot=(math.pi/2,0,0))
    if WIN: box(0,0,z+.24,w+2*o+.02,d+2*o+.02,.26,SNOW,.13)
def window(x,y,z,w=.5,h=.7,rot=0): arch(x,y,z,w,h,mat('#8a5a34'),GLOW,rot,False,.08)
def crescent(x,y,z,r):
    g=mat('#e8b423',.25,metal=.9,emit=.25 if NIGHT else 0); cyl(x,y,z-.02,.035,r*.9,g,n=12); p=[]
    zc=z+r*1.7
    for i in range(25): t=math.radians(-235+ i*(290/24)); p.append((r*math.cos(t),r*math.sin(t)))
    for i in range(24,-1,-1): t=math.radians(-235+ i*(290/24)); p.append((r*.76*math.cos(t),r*.24+r*.76*math.sin(t)))
    poly(p,.07,g,(x,y,zc),bev=.01)

def mosque():
    w=mat(CREAM,.7,bump=.25); t=mat('#1a9c93',.25); t2=mat('#0f766e',.4); g=mat('#e8b423',.3,metal=.7)
    box(0,0,0,7.6,5.4,.3,mat('#cfae7c',.85,bump=.4),.08); box(0,-2.9,0,2.6,.9,.2,mat('#cfae7c',.85),.05)
    box(0,.3,.3,5.8,4,2.6,w,.09); roofm=mat('#e6cf9f',.8)
    box(0,.3,2.8,6.1,4.3,.28,t2,.06); box(0,.3,3.02,5.7,3.9,.14,roofm,.05)
    for i in range(13): box(-2.75+i*5.5/12,-1.72,3.05,.26,.16,.3,w,.05)
    cyl(0,.4,3.1,1.95,.75,w,n=48); ring(0,.4,3.85,1.95,.09,g)
    for i in range(10):
        an=math.pi*(1+ (i+.5)/10); arch(1.93*math.cos(an),.4+1.93*math.sin(an),3.24,.26,.46,t2,GLOW,an+math.pi/2,True,.05)
    # onion dome
    prof=[(1.86,0),(2.02,.35),(2.0,.8),(1.75,1.3),(1.3,1.75),(.75,2.08),(.3,2.32),(.1,2.55),(0,2.7)]
    N=64; vs=[];fs=[]
    P=[]
    for (r0,z0),(r1,z1) in zip(prof,prof[1:]): P+= [(r0+(r1-r0)*k/4,z0+(z1-z0)*k/4) for k in range(4)]
    P.append(prof[-1])
    for r,z in P:
        for j in range(N): an=2*math.pi*j/N; q=r*(1+.018*math.cos(16*an)); vs.append((q*math.cos(an),q*math.sin(an),z))
    for i in range(len(P)-1):
        for j in range(N): fs.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
    me=bpy.data.meshes.new('dome'); me.from_pydata(vs,[],fs); add(me,t,(0,.4,3.88),smooth=True)
    if WIN: sph(0,.45,5.62,1.3,SNOW,(1,1,.72))
    sph(0,.4,6.5,.16,g); crescent(0,.4,6.6,.34)
    # portal
    box(0,-1.85,.3,2.3,.5,3.15,w,.07); box(0,-1.85,3.4,2.5,.6,.2,t2,.05); arch(0,-2.12,.3,1.25,2.3,t,DOOR,0,True,.2)
    for s in(-1,1):
        for x in(1.75,2.45): arch(s*x,-1.72,.95,.42,1.2,t2,GLOW,0,True,.08)
        x=s*3.35; cyl(x,-1.6,.3,.5,.9,w,n=8,smooth=False); cyl(x,-1.6,1.1,.4,3.7,w,r2=.33); ring(x,-1.6,2.4,.38,.05,t2); ring(x,-1.6,3.6,.36,.05,t2)
        cyl(x,-1.6,4.7,.36,.25,t2,r2=.6); cyl(x,-1.6,4.95,.6,.3,w,n=16); cyl(x,-1.6,5.2,.27,.85,w); 
        for k in range(4): arch(x+.27*math.cos(math.pi*(1+(k+.5)/4)),-1.6+.27*math.sin(math.pi*(1+(k+.5)/4)),5.4,.13,.45,t2,GLOW,math.pi*(1+(k+.5)/4)+math.pi/2,True,.02)
        cyl(x,-1.6,6.05,.4,1.0,t,r2=0); 
        if WIN: cyl(x,-1.6,6.5,.25,.6,SNOW,r2=0)
        crescent(x,-1.6,7.0,.2)
def school():
    w=mat('#f0cf94',.75,bump=.3); 
    for s,c,sym in((1,'#2f9e5b',('پ','ژ','ە')),(-1,'#e5a50a',('١','٢','٣'))):   # reading starts on the right
        k=mat(c,.5); x=s*2.35
        box(x,0,0,4.2,3.2,2.3,w,.08); box(x,0,0,4.3,3.3,.35,mat('#b98f62',.85,bump=.4),.05)
        box(x,0,2.25,4.55,3.55,.26,k,.08); box(x,0,2.45,4.1,3.1,.12,mat('#e0c08c',.9),.04)
        if WIN: box(x,0,2.5,4.5,3.5,.24,SNOW,.12)
        for d in(-1.25,1.25): window(x+d,-1.6,.75,.75,1.05)
        arch(x,-1.6,0,.85,1.5,k,DOOR,0,False,.13)
        for i,ch in enumerate(sym):   # toy blocks on the roof
            X=x+(1-i)*1.15; q=mat(('#e4572e','#2e86de','#8e5bd0') [i] if s>0 else ('#8e5bd0','#e4572e','#2e86de')[i],.45)
            box(X,-.9,2.55,.95,.95,.95,q,.1,(0,0,(-.12,.1,-.06)[i])); text(ch,X,-1.42,3.03,.62,mat('#fffaf0',.5),(math.pi/2,0,(-.12,.1,-.06)[i]),.04)
    box(0,-.2,0,1.1,3.4,2.75,mat('#e2b46f',.75,bump=.3),.08); box(0,-.2,2.7,1.35,3.65,.24,mat('#b3432b',.6),.07)
    cyl(0,-1.92,1.55,.4,.1,mat('#fffaf0'),rot=(math.pi/2,0,0)); ring(0,-1.97,1.6,.4,.06,mat('#b3432b'),(math.pi/2,0,0))
    box(0,-2.0,1.6,.05,.04,.28,mat(DARK),0); box(.1,-2.0,1.58,.22,.04,.05,mat(DARK),0)
    box(0,-.6,2.9,.12,.12,1.1,mat(WOOD),.02); box(0,-.6,3.95,.8,.6,.1,mat('#b3432b'),.03); sph(0,-.6,3.62,.26,mat('#e8b423',.25,metal=.8))
def square():
    p=mat('#cdb08a',.9,bump=.4); cyl(0,0,0,3.1,.18,p,n=48,bev=.05)
    for i in range(34): an=i*2.4; r=2.8*math.sqrt((i+.5)/34); box(r*math.cos(an),r*math.sin(an),.12,.42,.34,.09,mat(R.choice(['#dfc6a0','#c0a078','#e9d6b5']),.9),.04,(0,0,an))
    # teahouse canopy: striped cloth on four posts
    for x in(-1.7,1.7):
        for y in(.3,2.1): cyl(x,y,.15,.08,2.5 if y>1 else 2.15,mat(WOOD),n=12)
    for i in range(8): box(-1.75+i*.5,1.15,2.45,.5,2.5,.09,mat('#c1272d' if i%2 else '#fff3da',.8),.02,(.17,0,0)); 
    for i in range(8): cyl(-1.75+i*.5,-.09,2.08,.25,.09,mat('#c1272d' if i%2 else '#fff3da',.8),n=24,rot=(math.pi/2,0,0))
    if WIN: box(0,1.2,2.55,4.1,2.5,.16,SNOW,.07,(.17,0,0))
    box(0,1.9,.15,3.2,.5,.75,mat(WOOD,.7,bump=.3),.05)
    g=mat('#d9982b',.22,metal=.9); cyl(.9,1.85,.9,.2,.12,g); sph(.9,1.85,1.27,.3,g,(1,1,1.1)); cyl(.9,1.85,1.5,.17,.2,g); sph(.9,1.85,1.8,.13,mat('#fff7e6',.3)) 
    for i in range(3): cyl(-.9+i*.45,1.75,.9,.09,.2,mat('#b5441a',.1),r2=.11,n=16)
    # dama table
    cyl(0,-1.0,.1,.45,.75,mat(WOOD),n=20); box(0,-1.0,.82,2.3,2.0,.16,mat('#6b4022',.5),.05)
    for i in range(8):
        for j in range(8): box(-.98+i*.28,-1.85+j*.243,.97,.27,.235,.03,mat('#f1d9a8' if (i+j)%2 else '#b67a43',.5),0)
    for i in range(8):
        for j,c in((1,'#c1272d'),(2,'#c1272d'),(5,'#fff3da'),(6,'#fff3da')):
            if R.random()<.7: cyl(-.98+i*.28,-1.85+j*.243,1.0,.1,.07,mat(c,.4),n=16)
    for x in(-1.65,1.65): cyl(x,-1.0,.1,.36,.5,mat('#c1272d' if x<0 else '#f2c230',.8),n=24,bev=.08); cyl(x,-1.0,.58,.37,.08,mat('#fff3da'),n=24)
    for i,c in enumerate(('#2e86de','#22a65b','#f2c230','#e4572e')): sph(1.5+.27*math.cos(i*1.6),-2.2+.27*math.sin(i*1.6),.32,.14,mat(c,.08))
def workshop():
    w=mat('#efc9a2',.75,bump=.3); box(0,0,0,4.2,3,2.4,w,.08); stones(4.2,3,2.4,n=14); roof(4.2,3,2.35)
    k=mat('#d6456a',.5); arch(-.95,-1.5,0,1.0,1.65,k,DOOR,0,False,.13); window(1.05,-1.5,.95,1.1,.85)
    for i in range(6): box(.37+i*.28,-1.85,1.95,.28,.9,.07,mat('#d6456a' if i%2 else '#fff3da',.8),.02,(.35,0,0))
    # big palette on the roof
    pts=[]
    for i in range(48): t=i/48*2*math.pi; r=1+.07*math.cos(3*t+.6); pts.append((1.35*r*math.cos(t),.9*r*math.sin(t)))
    poly(pts,.14,mat('#e3bb84',.45),(0,-.75,3.5),(math.pi/2-.22,0,0),.04)
    for i,c in enumerate(('#e02d2d','#f58220','#f6cf1c','#25a65a','#2e9be0','#8e5bd0')):
        t=math.radians(200-i*46); x,z=.95*math.cos(t),.55*math.sin(t); sph(x,-.75-.17+z*.2,3.5+z*.98,.2,mat(c,.15),(1,.5,1))
    cyl(.75,-.98,3.0,.07,2.0,mat('#c4793a',.4),n=16,rot=(0,.55,0)); cyl(.27,-.98,2.95,.12,.42,mat('#2e9be0',.4),r2=.08,n=16,rot=(0,.55+math.pi,0))
    # paint pots and an easel
    for i,c in enumerate(('#e02d2d','#2e9be0','#f6cf1c')): cyl(.45+i*.55,-2.35,0,.21,.36,mat('#f3ede0',.5),r2=.24,n=24); cyl(.45+i*.55,-2.35,.33,.21,.05,mat(c,.2),n=24)
    for x in(-.32,.32): cyl(-2.4+x*.8,-2.1,0,.05,1.9,mat(WOOD),n=10,rot=(.18,-x*.5,0))
    box(-2.4,-2.22,.65,1.15,.08,.95,mat('#fffdf5'),.02,(-.12,0,0)); sph(-2.62,-2.29,1.32,.15,mat('#f6cf1c'),(1,.2,1)); box(-2.4,-2.31,.72,1.0,.05,.3,mat('#25a65a'),.02,(-.12,0,0))
    # kilim on the wall
    for i in range(9): box(2.14,-.0,.6+i*.17,.07,1.5,.17,mat(('#c1272d','#f2c230','#1f7a4a','#fff3da','#28559a')[i%5],.9),0)
def mill():
    w=mat('#cdb394',.8,bump=.4); box(0,.2,0,3.4,3,2.7,w,.08); stones(3.4,3.0,2.7,n=0); G2=[]
    for i in range(13): box(R.uniform(-1.4,1.4),-1.3,R.uniform(.2,2.3),R.uniform(.3,.5),.09,.2,mat(R.choice(['#b3946f','#ddc7a4','#a5835c']),.85),.03)
    # gable roof of tiles
    for s in(-1,1): box(s*.98,.2,3.18,2.35,3.6,.2,SNOW if WIN else mat('#c4532d',.7,bump=.5),.06,(0,s*.62,0))
    if not WIN:
        for s in(-1,1):
            for i in range(9): cyl(s*.98+s*.0,-1.45+i*.41,2.33+.0,.1,2.3,mat('#d8693c',.7),n=12,rot=(0,s*(.62+math.pi/2),0)) if 0 else None
    poly([(-1.7,0),(1.7,0),(0,1.22)],2.9,w,(0,.2,2.65)); 
    arch(.1,-1.3,0,.95,1.6,mat('#1d6fa5',.5),DOOR,0,False,.13); window(-1.05,-1.3,1.15,.5,.7); window(1.2,-1.3,1.15,.4,.7)
    # gears on the gable: the thinking house
    def gear(x,z,r,n,c,yy):
        m=mat(c,.35,metal=.2); cyl(x,yy,z-.09,r,.18,m,rot=(math.pi/2,0,0),bev=.03)
        for i in range(n): t=2*math.pi*i/n; box(x+(r+.07)*math.cos(t),yy,z+(r+.07)*math.sin(t)-r*.17,.24*r/.5,.17,r*.34,m,.03,(0,-t,0))
        cyl(x,yy-.08,z-.09,r*.45,.18,mat('#fff3da',.5),rot=(math.pi/2,0,0)); cyl(x,yy-.14,z-.09,r*.2,.18,m,rot=(math.pi/2,0,0))
    gear(-.42,2.78,.55,10,'#2e86de',-1.45); gear(.55,2.5,.38,8,'#f2a11c',-1.45)
    # water wheel
    x=2.15; m=mat('#7a4a28',.7,bump=.3)
    for dx in(-.3,.3): ring(x+dx,-.1,1.15,1.35,.09,m,(0,math.pi/2,0)); 
    for i in range(12):
        t=2*math.pi*i/12; box(x,-.1+1.28*math.cos(t),1.15+1.28*math.sin(t)-.17,.62,.07,.36,m,.02,(t-math.pi/2 +math.pi/2,0,0))
        if i<6: cyl(x,-.1,-.15,.05,2.6,m,n=8,rot=(t,0,0))
    cyl(x-.1,-.1,1.0,.16,.9,mat('#4d3020'),n=16,rot=(0,math.pi/2,0))
def citadel():
    e=mat('#c99a62',.95,bump=.6); b=mat('#e0b06c',.8,bump=.35); b2=mat('#d39f5a',.8,bump=.35)
    cyl(0,0,-.3,4.4,2.6,e,r2=3.1,n=56)
    N=22
    for i in range(N):
        t=2*math.pi*i/N; x,y=2.9*math.cos(t),2.9*math.sin(t); h=R.uniform(1.15,1.6); tw=i%4==0
        box(x,y,2.1,.6 if not tw else .75,.88,h+(.35 if tw else 0),b if i%2 else b2,.06,(0,0,t))
        for k in(-.28,0,.28): box(x*1.03-math.sin(t)*k,y*1.03+math.cos(t)*k,2.1+h+(.35 if tw else 0),.24,.17,.17,b,.03,(0,0,t))
        if math.sin(t)<-.1: arch(3.24*math.cos(t),3.24*math.sin(t),2.65,.22,.45,mat('#a87840'),GLOW,t+math.pi/2,False,.04)
        if WIN: box(x,y,2.1+h+(.35 if tw else 0),.7,.9,.2,SNOW,.09,(0,0,t))
    for i in range(16):
        t=R.uniform(0,6.28); r=R.uniform(.2,2.0); h=R.uniform(1.2,2.3); s=R.uniform(.7,1.1); x,y=r*math.cos(t),r*math.sin(t)*.9
        box(x,y,2.1,s,s,h,R.choice([b,b2,mat('#ecc88c',.8)]),.06,(0,0,R.uniform(-.2,.2))); window(x,y-s/2,2.1+h-.62,.2,.36)
        if WIN: box(x,y,2.1+h-.02,s+.06,s+.06,.18,SNOW,.08)
    # gate and ramp
    box(0,-3.0,1.9,1.5,.9,2.35,b,.07); arch(0,-3.45,2.05,.75,1.35,mat('#a87840'),DOOR,0,True,.13)
    for k in(-.55,-.18,.18,.55): box(k,-3.35,4.22,.22,.22,.24,b,.04)
    if WIN: box(0,-3.0,4.22,1.55,.95,.2,SNOW,.09)
    for i in range(9): box(0,-3.5-i*.2,-.15,1.15+i*.05,.24,2.15-i*.235,mat('#e6cda2',.9),.03)
B={'faith':mosque,'school':school,'kurdish':square,'art':workshop,'brain':mill,'knowledge':citadel}
SIZE={'faith':(3.9,3.1,8),'school':(4.7,2,4.1),'kurdish':(3.1,3.0,2.9),'art':(2.9,2.5,4.8),'brain':(2.6,1.9,4.2),'knowledge':(4.2,4.6,4.9)}
if LAY=='p':
    POS={'knowledge':(-4.35,21.2,.12,.72),'brain':(4.35,20.6,-.2,.9),'faith':(0,12.9,0,.95),'school':(0,3.4,0,.86),'kurdish':(-3.6,-4.6,.1,.88),'art':(3.6,-4.6,-.14,.88)}
    PATHS=[[(0,-14),(.2,-8.5),(0,-1.2),(0,.6)],[(-3.6,-5.5),(0,-2.6),(3.2,-7.4)],[(-2,.9),(0,.6),(5,.8),(5.6,4),(3.4,6.8),(0,7.6),(0,9.5)],[(3.4,6.8),(5.4,9),(5.4,14),(4.4,18)],[(-3.2,6.9),(-5.4,9),(-5.4,14),(-4.4,18)],[(-3.4,6.9),(0,7.4)]]
    RIVER=[(9.6,28),(8.2,22),(7.9,17.6),(8.6,12),(7.4,6),(7.6,0),(8.6,-6),(8.3,-14)]; W,H=1080,1800; TILT,VC,WIDTH=32,6.1,14.8; XR=8.5
else:
    POS={'knowledge':(-9.2,13.0,.18,1.0),'brain':(8.9,12.6,-.2,1.15),'faith':(0,9.4,0,1.12),'kurdish':(-9.0,.2,.1,1.08),'school':(0,-.6,0,.98),'art':(8.8,.3,-.15,1.08)}
    PATHS=[[(0,-10),(0,-3.4)],[(-14,-4.6),(-6,-3.9),(0,-3.6),(6,-3.6),(14,-4.4)],[(-5.5,-3.8),(-5.5,2),(-4.6,4.0),(0,4.2),(5.2,4),(5.5,-3.6)],[(5.2,4),(5.6,5.6),(8.6,9.6)],[(-5.0,3.8),(-5.2,5.2),(-9.0,6.6)]]
    RIVER=[(15,26),(13.2,16),(13.0,9),(13.8,4),(13.2,-2),(14.5,-14)]; W,H=1920,1210; TILT,VC,WIDTH=30,5.1,28.5; XR=16
SN,CS=math.sin(math.radians(TILT)),math.cos(math.radians(TILT)); CEN=(0,(VC-1.5*CS)/SN,1.5)
def seg(p,a,b):
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;t=max(0,min(1,((p[0]-ax)*dx+(p[1]-ay)*dy)/(dx*dx+dy*dy))); return math.hypot(p[0]-ax-t*dx,p[1]-ay-t*dy)
def smooth(P):
    q=P
    for _ in range(3):
        r=[q[0]]
        for a_,b_ in zip(q,q[1:]): r+=[(a_[0]*.75+b_[0]*.25,a_[1]*.75+b_[1]*.25),(a_[0]*.25+b_[0]*.75,a_[1]*.25+b_[1]*.75)]
        q=r+[q[-1]]
    return q
PATHS=[smooth(p) for p in PATHS]; RIVER=smooth(RIVER)
def dl(p,L): return min(seg(p,a_,b_) for a_,b_ in zip(L,L[1:]))
def free(x,y,m=0): return all(math.hypot((x-q[0])/(SIZE[k][0]*q[3]+m),(y-q[1])/(SIZE[k][1]*q[3]+m+.4))>1.12 for k,q in POS.items())
FAR=max(q[1] for q in POS.values())
def gh(x,y):
    h=.16*noise.noise((x*.22,y*.22,3))+.05*noise.noise((x*.9,y*.9,1)); n=min(math.hypot(x-q[0],y-q[1])/(max(SIZE[k][:2])*q[3]) for k,q in POS.items()); h*=max(0,min(1,(n-.9)*1.6))
    e=max(0,abs(x)-XR); b=max(0,y-FAR-3.5); h+=.03*e*e+ .10*b+.9*min(1,b/5)*noise.noise((x*.16,y*.12,8))
    d=dl((x,y),RIVER); 
    if d<1.7: h-=1.0*(1-d/1.7)**.6
    return h
def terrain():
    x0,x1,y0,y1=-XR-9,XR+9,-13,FAR+6; st=.16; nx,ny=int((x1-x0)/st),int((y1-y0)/st)
    if WIN: g1,g2,p1=lin('#f2f7fd'),lin('#dce9f6'),lin('#c9b79c')
    else: g1,g2,p1=lin('#7cc342'),lin('#4f9f33'),lin('#e3bd84')
    if NEW: g1,g2=lin('#93cf4a'),lin('#5cad38')
    v=[];col=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x,y=x0+i*st,y0+j*st; h=gh(x,y); d=min(dl((x,y),p) for p in PATHS)+.18*noise.noise((x*1.3,y*1.3,0)); k=.5+.5*noise.noise((x*.35,y*.35,5))+.18*noise.noise((x*2.2,y*2.2,5)); k=max(0,min(1,k))
            c=[g1[q]*(1-k)+g2[q]*k for q in range(3)]; t=max(0,min(1,(.72-d)/.16)); r=dl((x,y),RIVER); s=max(0,min(1,(1.45-r)/.25)); t=max(t,s); v.append((x,y,h-(.05 if t>.5 and s<.5 else 0))); col+=[c[q]*(1-t)+p1[q]*t for q in range(3)]+[1]
    f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); at=me.color_attributes.new('c','FLOAT_COLOR','POINT'); at.data.foreach_set('color',col)
    m=bpy.data.materials.new('g'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.1
    q=n.new('ShaderNodeVertexColor'); q.layer_name='c'; l.new(q.outputs[0],b.inputs['Base Color']); nn=n.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value=9; co=n.new('ShaderNodeTexCoord'); l.new(co.outputs['Object'],nn.inputs['Vector']); bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.12; l.new(nn.outputs['Fac'],bu.inputs['Height']); l.new(bu.outputs['Normal'],b.inputs['Normal'])
    add(me,m,smooth=True)
    w=[];ff=[]
    for i,(x,y) in enumerate(RIVER):
        if y>FAR+6: y=FAR+6
        a_=RIVER[max(0,i-1)];b_=RIVER[min(len(RIVER)-1,i+1)];dx,dy=b_[0]-a_[0],b_[1]-a_[1];L=math.hypot(dx,dy); z=-.34+.10*max(0,y-FAR-3.5); w+=[(x-dy/L*1.5,y+dx/L*1.5,z),(x+dy/L*1.5,y-dx/L*1.5,z)]
        if i: ff.append((2*i-2,2*i-1,2*i+1,2*i))
    me=bpy.data.meshes.new('w'); me.from_pydata(w,[],ff); wm=mat('#bfe3f5' if WIN else ('#1c4f86' if NIGHT else '#3fb4e6'),.12,bump=.5); add(me,wm)
def mountains():
    base=FAR+14
    for k,(dy,hh,c1,c2) in enumerate(((0,4.6,'#79a85c','#a08a68'),(7,8.6,'#7d9a80','#7f86a6'))):
        if WIN: c1,c2='#d5e4f2','#b9cadd'
        x0,x1=-XR*2.4,XR*2.4; nx,ny=200,40; v=[];col=[]; s0=lin('#ffffff'); a1,a2=lin(c1),lin(c2)
        for j in range(ny+1):
            for i in range(nx+1):
                x=x0+(x1-x0)*i/nx; y=(j/ny-.5)*12; r=1-abs(noise.noise((x*.13+k*9,.3*y*.13+k,2.5)))*2.0; e=1-abs(y)/6; pk=.45+.55*noise.noise((x*.085+k*5,1.5,k*3))+.45
                h=hh*max(0,e)**1.1*max(.1,r*.55+pk*.5)+.35*noise.noise((x*.7,y*.7,k)); v.append((x,base+dy+y,h+((-(9+dy)*SN-1.0)/CS)))
                u=max(0,min(1,(h/hh-.25)*2)); w_=max(0,min(1,(h/hh-.74+.12*noise.noise((x*1.1,y*1.1,4)))*9)) if (k or WIN) else 0; col+=[ (a1[q]*(1-u)+a2[q]*u)*(1-w_)+s0[q]*w_ for q in range(3)]+[1]
        f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
        me=bpy.data.meshes.new('m'); me.from_pydata(v,[],f); me.color_attributes.new('c','FLOAT_COLOR','POINT').data.foreach_set('color',col)
        m=bpy.data.materials.new('mt'); m.use_nodes=True; n=m.node_tree.nodes; q=n.new('ShaderNodeVertexColor'); q.layer_name='c'; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=1; m.node_tree.links.new(q.outputs[0],b.inputs['Base Color']); add(me,m,smooth=True)
def tree(x,y,s,kind):
    z=gh(x,y)-.05; tr=mat('#7a5232',.9)
    cols=['#3f9a3a','#57b045','#6cc04c']
    if NEW and kind!='pine': cols=['#f7a8c4','#fbc4d6','#f28db0']
    if WIN: cols=['#eef5fc','#dbe8f4','#ffffff']
    if kind=='poplar':
        cyl(x,y,z,.1*s,1.0*s,tr,n=10); m=mat('#eaf2fa' if WIN else R.choice(['#4c9e3c','#5fae42']),.9); add(ICO,m,(x,y,z+2.3*s),sc=(.48*s,.48*s,1.75*s),smooth=True); add(ICO1,m,(x+.18*s,y-.15*s,z+1.6*s),sc=(.36*s,.36*s,.9*s),smooth=True)
    elif kind=='pine':
        cyl(x,y,z,.12*s,.7*s,tr,n=10)
        for i in range(3): cyl(x,y,z+(.5+i*.62)*s,(.95-i*.23)*s,1.0*s,mat('#2f7d4a',.9),r2=.08*s,n=18); 
        if WIN:
            for i in range(3): cyl(x,y,z+(.78+i*.62)*s,(.68-i*.19)*s,.76*s,SNOW,r2=.05*s,n=18)
    else:
        cyl(x,y,z,.16*s,1.1*s,tr,r2=.1*s,n=10)
        for i in range(7): t=i*2.4; r=.5*s*(i>0); add(ICO1,mat(cols[i%3],.95),(x+r*math.cos(t),y+r*math.sin(t),z+(1.55+.35*math.sin(i*1.9))*s),sc=[(.62 if i else .8)*s]*3,smooth=True)
def bush(x,y,s): 
    z=gh(x,y)
    for i in range(3): add(ICO1,mat('#e8f1fa' if WIN else R.choice(['#3f9a3a','#57b045']),.95),(x+.3*s*(i-1),y+.1*(i%2),z+.18*s),sc=[.36*s*(1.2 if i==1 else 1)]*3,smooth=True)
def sheep(x,y,r):
    global G
    g=grp(x,y,gh(x,y),r,1); w=mat('#fbf6ea',.95); d=mat('#4a3a30')
    for i in range(7): add(ICO1,w,((i%3-1)*.24,(i//3-1)*.13,.42+.05*(i%2)),sc=[.24]*3,smooth=True).parent=g
    G=g; sph(.5,0,.52,.15,d,(1.2,.9,1)); sph(.42,0,.66,.12,w)
    for a_ in(-.2,.22):
        for b_ in(-.1,.1): cyl(a_,b_,0,.04,.28,d,n=8)
    G=None
def fence(P):
    for (a_,b_) in zip(P,P[1:]):
        n=max(1,int(math.dist(a_,b_)/.6)); an=math.atan2(b_[1]-a_[1],b_[0]-a_[0])
        for i in range(n+1): x,y=a_[0]+(b_[0]-a_[0])*i/n,a_[1]+(b_[1]-a_[1])*i/n; box(x,y,gh(x,y)-.05,.1,.1,.62,mat('#a87446'),.02)
        mx,my=(a_[0]+b_[0])/2,(a_[1]+b_[1])/2
        for z in(.22,.42): box(mx,my,gh(mx,my)+z,math.dist(a_,b_),.05,.07,mat('#b9854f'),.01,(0,0,an))
def grp(x,y,z,r,s):
    e=bpy.data.objects.new('g',None); C.objects.link(e); e.location=(x,y,z); e.rotation_euler=(0,0,r); e.scale=(s,s,s); return e
def bridge(x,y,r):
    global G; G=grp(x,y,gh(x+2.4,y),r,1)
    for i in range(11): t=i/10*2-1; box(t*1.9,0,.38*(1-t*t)-.05,.36,1.3,.12,mat('#a87446',.8),.03,(0,.4*t*.5,0))
    for s in(-.62,.62):
        for t in(-1,-.33,.33,1): box(t*1.8,s,.38*(1-t*t),.09,.09,.6,mat('#8a5a34'),.02)
    G=None

if ONLY:
    G=grp(0,0,0,.0 if ONLY in('faith','school') else -.18,1); B[ONLY](); G=None; sx,sy,sz=SIZE[ONLY]; TILT=22; CEN=(0,0,sz*.47); WIDTH=max(sx*2.25,sz*1.12); W=H=560
else:
    for k,(x,y,r,s) in POS.items(): G=grp(x,y,.02,r,s); B[k](); G=None
    terrain(); mountains()
    y1=FAR+5.6
    for x,y,q in ([(-6.3,8.4,.4),(-6.9,7.3,2.6),(-5.6,7.2,-.4)] if LAY=='p' else [(-13.4,1.6,.4),(-14.2,.5,2.6),(-13.0,.4,-.4)]): sheep(x,y,q)
    done=([(-6.2,.6),(6,-1.6)] if LAY=='p' else [(-4.7,-5.4),(4.7,-5.4)]) if NEW else []; done+=[(-6.3,8),(-6.3,6),(-6.3,4.6)] if LAY=='p' else [(-13.4,1),(-13.4,-1),(-13.4,-2.6)]
    cm=mat('#5b6fa8' if NIGHT else '#ffffff',1,0 if NIGHT else .35)
    for cx,v_,s_ in ([(-6.6,21.6,.95),(7.0,22.9,.8)] if LAY=='p' else [(-7,16.0,1.0),(6.0,16.6,.8),(12.6,15.2,.9)]):
        y=FAR+30; z=(v_-y*SN)/CS
        for i,(dx,dz,q) in enumerate(((-1.5,0,.7),(-.7,.35,1),(.3,.55,1.15),(1.2,.2,.9),(1.9,0,.6))): add(ICO,cm,(cx+dx*s_,y+.2*i,z+dz*s_),sc=(q*s_,q*s_*.6,q*s_*.8),smooth=True)

    def ok(x,y,gap,m): return free(x,y,m) and min(dl((x,y),p) for p in PATHS)>.95+m*.4 and dl((x,y),RIVER)>1.7+m*.4 and all(math.hypot(x-a_,y-b_)>gap for a_,b_ in done)
    def front(x,y,h):   # nothing tall right in front of a building or over its name board
        return any(abs(x-q[0])<SIZE[k][0]*q[3]+.7 and 0<q[1]-y<SIZE[k][1]*q[3]+2.2+h*1.35 for k,q in POS.items())
    for i in range(2600):
        x,y=R.uniform(-XR-5,XR+5),R.uniform(-9,y1); s=R.uniform(.75,1.15); far=y>FAR+3.5
        if ok(x,y,1.5 if far else 1.9,.35) and not front(x,y,2.6*s): tree(x,y,s,R.choice(['round','round','poplar','pine'] if not NEW else ['round','round','round','poplar'])); done.append((x,y))
        if len(done)>(90 if LAY=='p' else 120): break
    for i in range(700):
        x,y=R.uniform(-XR-3,XR+3),R.uniform(-9,FAR+5)
        if ok(x,y,.9,-.1) and not front(x,y,.0) and R.random()<.5: bush(x,y,R.uniform(.6,1)); done.append((x,y))
        if len(done)>(120 if LAY=='p' else 170): break
    if not WIN:
        fm=[mat(c,.6) for c in(('#e02d2d','#e02d2d','#f6cf1c','#ffffff','#f58ab0'))]
        for i in range(2200):
            x,y=R.uniform(-XR-2,XR+2),R.uniform(-9,FAR+5)
            if noise.noise((x*.55,y*.55,11))>.18 and free(x,y,-.5) and min(dl((x,y),p) for p in PATHS)>.85 and dl((x,y),RIVER)>1.4: z=gh(x,y); s=R.uniform(.06,.1); add(ICO1,R.choice(fm),(x,y,z+.14),sc=(s,s,s),smooth=True)
    for i in range(60):
        t=R.choice([q for q in RIVER if q[1]<FAR+3.5]); x,y=t[0]+R.uniform(-1.6,1.6),t[1]+R.uniform(-1,1); s=R.uniform(.1,.26); add(ICO1,mat(R.choice(['#a9a297','#8d877e','#c2bbae']),.9),(x,y,gh(x,y)),sc=(s*1.3,s,s*.8),smooth=False)
    if LAY!='p': bridge(12.75,-4.1,-.05)
    if NEW:   # the Newroz fire on the near hill
        global_fire=[(-6.2,.6),(6.0,-1.6)] if LAY=='p' else [(-4.7,-5.4),(4.7,-5.4)]
        for x,y in global_fire:
            z=gh(x,y)
            for i in range(6): cyl(x,y,z,.07,.95,mat(DARK),n=10,rot=(.55*math.cos(i*1.05),.55*math.sin(i*1.05),0))
            fl=[(0,0),(.34,.08),(.5,.34),(.46,.62),(.3,.86),(.34,1.12),(.14,.98),(.06,1.5),(-.14,1.16),(-.2,.9),(-.4,1.0),(-.36,.72),(-.52,.42),(-.36,.1)]
            for i,(k,c) in enumerate(((1.15,'#f2430d'),(.8,'#ff8a0a'),(.48,'#ffd21a'))): poly([(u*k*1.05,v*k) for u,v in fl],.12,mat(c,.6,.55),(x,y-.16*i-.1,z+.28),(math.pi/2-.3,0,0),.05)
            L=bpy.data.lights.new('f','POINT'); L.energy=45; L.color=(1,.5,.15); L.shadow_soft_size=.4; o=bpy.data.objects.new('f',L); C.objects.link(o); o.location=(x,y,z+1.1)
# light
S.render.film_transparent=True
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
bg.inputs[0].default_value=lin('#2c4480') if NIGHT else lin('#cfe6ff'); bg.inputs[1].default_value=.55 if NIGHT else (.95 if WIN else .85)
L=bpy.data.lights.new('s','SUN'); L.energy=1.1 if NIGHT else (2.7 if WIN else 3.9); L.angle=.09; L.color=(.62,.74,1) if NIGHT else (1,.93,.8); o=bpy.data.objects.new('s',L); C.objects.link(o); o.rotation_euler=(math.radians(46),math.radians(-14),math.radians(-38))
if NIGHT and not ONLY:
    for k,(x,y,r,s) in POS.items():
        L=bpy.data.lights.new('p','POINT'); L.energy=70 if k!='faith' else 170; L.color=(1,.68,.32); L.shadow_soft_size=.6; o=bpy.data.objects.new('p',L); C.objects.link(o); o.location=(x,y-SIZE[k][1]*s-.9,1.9)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.objects.link(co); S.camera=co; cam.lens_unit='FOV'
hf=math.radians(9 if LAY=='p' else 17); cam.sensor_fit='HORIZONTAL'; cam.angle=hf; D=WIDTH/2/math.tan(hf/2); t=math.radians(TILT); c=Vector(CEN)
co.location=c+Vector((0,-math.cos(t),math.sin(t)))*D; co.rotation_euler=(math.pi/2-t,0,0); cam.clip_end=1000
S.render.resolution_x,S.render.resolution_y,S.render.resolution_percentage=W,H,PCT
S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.05; S.render.threads_mode='AUTO'
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy'; S.view_settings.exposure=.55 if not NIGHT else .5
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=OUT
if not ONLY:
    bpy.context.view_layer.update(); J={}
    def pr(v): q=world_to_camera_view(S,co,Vector(v)); return (q.x*100,(1-q.y)*100)
    for k,(x,y,r,s) in POS.items():
        X,Y,Z=[e*s for e in SIZE[k]]; q=[pr((x+i*X,y+j*Y,h)) for i in(-1,1) for j in(-1,1) for h in((0,) if j<0 else (0,Z))]; J[k]=[round(e,1) for e in(min(e[0] for e in q),min(e[1] for e in q),max(e[0] for e in q),max(e[1] for e in q))]
    json.dump(J,open(OUT.replace('.png','.json'),'w')); print(J)
bpy.ops.render.render(write_still=True)
