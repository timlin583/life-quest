# Builds assets/companions.webp + src/companions.atlas.js from the source sheet evening.png.
# Each used cell is cropped to its alpha box; (ox,oy) re-registers the knight so the stool
# corner (x=198,y=236 in strip-3 space) stays fixed across strips.
import json,sys,numpy as np
from PIL import Image
SRC=sys.argv[1] if len(sys.argv)>1 else 'art/evening.png'
A=Image.open(SRC).convert('RGBA');N=np.array(A)
def cellbox(s,i):x0=1536*(s%2)+256*(i%6);y0=1024*(s//2)+256*(i//6);return x0,y0
def stool(c):
  c=c.astype(int);r,g,b,a=c[...,0],c[...,1],c[...,2],c[...,3]
  m=(a>200)&(r>95)&(r<200)&(g>45)&(g<115)&(b>15)&(b<80)&((r-g)>35)&((r-g)<100)
  m[:190,:]=False;m[:,:150]=False
  ys,xs=np.nonzero(m)
  return int(np.percentile(xs,98)),int(ys.max())
USE={0:list(range(0,9))+[12],1:list(range(0,12))+list(range(18,24)),2:list(range(0,6)),3:list(range(24)),4:list(range(24)),5:list(range(18,24))}
pieces=[]
for s,cells in USE.items():
  for i in cells:
    x0,y0=cellbox(s,i);c=N[y0:y0+256,x0:x0+256]
    if s==1:dx=dy=0
    else:
      rx,by=stool(c)
      if s==0 and i<=12:rx=179
      if s==3:rx=198
      dx,dy=198-rx,236-by
      if s in(4,5):dy=236-232
    ys,xs=np.nonzero(c[...,3]>6)
    bx0,by0,bx1,by1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    pieces.append((f'{s}.{i}',A.crop((x0+bx0,y0+by0,x0+bx1,y0+by1)),int(bx0+dx),int(by0+dy)))
# props: closed book (on the ground in strip-0 cell 10), backpack, mug
pieces.append(('book',A.crop((1060,474,1126,497)),0,0))
pieces.append(('pack',A.crop((2,3074,190,3251)),0,0))
pieces.append(('mug',A.crop((194,3074,382,3244)),0,0))
W=2048;x=y=rowh=0;out={}
pieces.sort(key=lambda p:-p[1].height)
place=[]
for k,im,ox,oy in pieces:
  if x+im.width>W:x=0;y+=rowh+2;rowh=0
  place.append((k,im,x,y,ox,oy));x+=im.width+2;rowh=max(rowh,im.height)
H=y+rowh
sheet=Image.new('RGBA',(W,H))
for k,im,px,py,ox,oy in place:
  sheet.paste(im,(px,py));out[k]=[px,py,im.width,im.height,ox,oy]
sheet.save('assets/companions.webp','WEBP',quality=88,method=6,alpha_quality=90)
open('src/companions.atlas.js','w').write('const COMP_ATLAS='+json.dumps(out,separators=(',',':'))+';\n')
print(W,H,len(out))
