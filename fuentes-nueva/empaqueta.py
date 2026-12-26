"""Pasa los dibujos (PNG) a ../nueva/img en webp, con su version borrosa."""
from PIL import Image,ImageFilter; import os
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; S=AQUI+'dibujos/'; O=AQUI+'../nueva/img/'; os.makedirs(O,exist_ok=True)
for p in ['sergio','comunes']:
    for f in ['pc','movil']:
        for m,n in [('d','d'),('n1','n')]:
            r=f'{S}{p}-{f}-{m}.png'
            if not os.path.exists(r): continue
            im=Image.open(r).convert('RGB'); im.save(f'{O}{p}-{f}-{n}.webp',quality=82,method=6)
            b=im.resize((im.width//5,im.height//5),Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)); b=Image.blend(b,Image.new('RGB',b.size,(238,242,248) if n=='d' else (9,13,34)),.58); b.save(f'{O}{p}-{f}-b{n}.webp',quality=80)
for c in ['pila','pilaC']:
    if os.path.exists(S+c+'.png'):
        im=Image.open(S+c+'.png'); b=im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); im.crop(b).save(f'{O}{c}.webp',quality=88,method=6)
