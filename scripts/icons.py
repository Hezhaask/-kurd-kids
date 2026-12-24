"""Makes the app icons in public/ from Qaspa's portrait. Needs: pip install pillow"""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parent.parent
face = Image.open(root / 'src/art/img/av-qaspa.webp').convert('RGBA')
face = face.crop(face.getbbox())

def icon(name, size, share, radius=0):
    """share: how much of the icon the portrait fills. It stands on the lower edge."""
    big = size * 4
    im = Image.new('RGBA', (big, big))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, big - 1, big - 1), radius * big, fill='#facc15')
    w = int(big * share)
    art = face.resize((w, w * face.height // face.width), Image.LANCZOS)
    layer = Image.new('RGBA', im.size)
    layer.paste(art, ((big - w) // 2, big - art.height))
    clear = Image.new('RGBA', im.size)
    im.alpha_composite(Image.composite(layer, clear, im.getchannel('A')))
    im.resize((size, size), Image.LANCZOS).save(root / 'public' / f'{name}.png')

icon('icon-192', 192, 0.86, 0.22)
icon('icon-512', 512, 0.86, 0.22)
icon('apple-touch-icon', 180, 0.86)
icon('icon-maskable', 512, 0.66)  # Android crops this one to a circle
