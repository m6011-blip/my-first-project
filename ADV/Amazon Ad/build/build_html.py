import re,base64,io,sys
from PIL import Image
A='../assets_in/'
svg=open(A+'brand/amazon_logo.svg').read()
head=svg[:svg.index('<path')]
paths=re.findall(r'<path.*?/>',svg,re.S)
use=re.search(r'<use.*?/>',svg,re.S).group(0)
def mk(body,fill):
    h=re.sub(r'style="fill:#221f1f"','',head); h=h.replace('width="603"','viewBox="0 0 603 182" width="603"')
    return h+body+'</svg>'
smile=mk(''.join(paths[:2]),'')
letters_paths=''.join(re.sub(r'<path','<path style="fill:#ffffff"',p) for p in paths[2:])
letters=mk(letters_paths.replace('<use','<use style="fill:#ffffff"')+re.sub(r'<use','<use style="fill:#ffffff"',use),'')
# the use element referencing path30 must come after path30 is defined: path30 is last in paths[2:], so fine
def b64(b,m): return 'data:%s;base64,%s'%(m,base64.b64encode(b).decode())
def png(name,maxd):
    im=Image.open(A+'products/'+name); im.thumbnail((maxd,maxd)); bio=io.BytesIO(); im.save(bio,'PNG',optimize=True); return b64(bio.getvalue(),'image/png')
rep={'LETTERS':b64(letters.encode(),'image/svg+xml'),'SMILE':b64(smile.encode(),'image/svg+xml'),
 'ECHO':png('echodot_cut.png',700),'KINDLE':png('kindle_cut.png',800),'FIRETV':png('firetv_cut.png',800),'RING':png('ring_cut.png',700)}
t=open('scene.template.html').read()
for k,v in rep.items(): t=t.replace('{{%s}}'%k,v)
open('scene.html','w').write(t); print('ok',len(t)//1024,'KB')
