# sky behind the render, a little more color, and a WebP for the app
import sys,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
src,dst,theme=sys.argv[1:4]; q=int(sys.argv[4]) if len(sys.argv)>4 else 80
im=Image.open(src).convert('RGBA'); W,H=im.size
top,low={'spring':('#4fb0ee','#d6f0fb'),'newroz':('#5ab4ee','#fde9e6'),'winter':('#86bfe8','#eef6fc'),'night':('#0d1840','#3b4f92')}[theme]
c=lambda h:[int(h[i:i+2],16) for i in(1,3,5)]; a,b=c(top),c(low); g=Image.new('RGB',(1,100)); 
for y in range(100): t=min(1,y/26)**.9; g.putpixel((0,y),tuple(round(a[i]*(1-t)+b[i]*t) for i in range(3)))
sky=g.resize((W,H),Image.BICUBIC).convert('RGBA')
if theme=='night':
    r=random.Random(5); K=2; l=Image.new('RGBA',(W*K,H*K//3)); d=ImageDraw.Draw(l)
    for i in range(150): x,y,s=r.uniform(0,W*K),r.uniform(0,H*K*.2),r.choice([1.2,1.6,2.2,3.4])*W/1080; d.ellipse([x-s,y-s,x+s,y+s],fill=(255,250,225,r.randint(120,255)))
    s=min(W,H)*.045*K; x,y=W*K*(.43 if W<H else .945),H*K*(.05 if W<H else .075); m=Image.new('L',l.size); dm=ImageDraw.Draw(m); dm.ellipse([x-s,y-s,x+s,y+s],fill=255); dm.ellipse([x-s*.45,y-s*1.12,x+s*1.45,y+s*.8],fill=0)
    l.paste((255,240,190,255),mask=m); glow=Image.new('RGBA',l.size,(255,236,180,0)); glow.putalpha(m.filter(ImageFilter.GaussianBlur(s*.5)).point(lambda v:v*2//3)); l=Image.alpha_composite(glow,l); l=l.resize((W,H//3),Image.LANCZOS); sky.alpha_composite(l,(0,0))
sky.alpha_composite(im); o=ImageEnhance.Color(sky.convert('RGB')).enhance(1.12); o=ImageEnhance.Contrast(o).enhance(1.05); o.save(dst,quality=q,method=6)
