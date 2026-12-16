import sys, glob
from PIL import Image, ImageDraw
files = sorted(glob.glob(sys.argv[1]+'-*.jpg')); cols=int(sys.argv[3]) if len(sys.argv)>3 else 4
ims=[Image.open(f) for f in files]; w=int(sys.argv[4]) if len(sys.argv)>4 else 560
th=[im.resize((w, int(im.height*w/im.width))) for im in ims]; h=max(t.height for t in th)
rows=(len(th)+cols-1)//cols; S=Image.new('RGB',(cols*w+(cols-1)*6, rows*(h+22)),(40,40,40)); d=ImageDraw.Draw(S)
for i,(t,f) in enumerate(zip(th,files)):
    x=(i%cols)*(w+6); y=(i//cols)*(h+22); S.paste(t,(x,y+22)); d.text((x+4,y+5),f.split('/')[-1],fill=(255,255,0))
S.save(sys.argv[2], quality=80)
