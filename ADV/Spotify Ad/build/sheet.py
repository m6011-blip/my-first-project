import sys,glob,os
from PIL import Image,ImageDraw
d=sys.argv[1];out=sys.argv[2];cols=int(sys.argv[3]) if len(sys.argv)>3 else 3
fs=sorted(glob.glob(d+'/t_*.jpg'),key=lambda p:float(os.path.basename(p)[2:-4]))
_im=Image.open(fs[0]);tw,th=(270,480) if _im.height>_im.width else (640,360);rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*(th+26)),(12,12,12));dr=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(f).resize((tw,th));x=(i%cols)*tw;y=(i//cols)*(th+26);S.paste(im,(x,y+26));dr.text((x+6,y+6),os.path.basename(f)[2:-4]+' s',fill=(255,200,100))
S.save(out,quality=90)
