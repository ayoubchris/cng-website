"""Make the 960px-wide copies of the site stills that phones load (srcset in src/App.tsx).
Run after any re-render of public/renders/*.webp:  python3 scripts/render-960.py   (needs Pillow)."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent / 'public' / 'renders'
for src in sorted(root.glob('*.webp')):
    if src.stem.endswith('-960'):
        continue
    im = Image.open(src).convert('RGB')
    w, h = im.size
    out = src.with_name(f'{src.stem}-960.webp')
    im.resize((960, round(h * 960 / w)), Image.LANCZOS).save(out, 'WEBP', quality=80, method=6)
    print(f'{out.name}: {out.stat().st_size // 1024} KB (full size {src.stat().st_size // 1024} KB)')
