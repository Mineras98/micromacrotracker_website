"""Store screenshots -> img/shots/<lang>/<n>.webp (needs the app repo next to this one, and Pillow).
   python build/images.py [de,fr]"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent.parent
V3 = HERE.parent / 'micro_macro_tracker' / 'store_screenshots' / 'v3' / 'output'
langs = sys.argv[1].split(',') if len(sys.argv) > 1 else ['en'] + sorted(p.name for p in (V3 / 'locales').iterdir())


def one(lang):
    src = V3 / 'variants/final/play' if lang == 'en' else V3 / 'locales' / lang / 'play'
    files = sorted(src.glob('*.png'))
    assert len(files) == 8, (lang, len(files))
    out = HERE / 'img/shots' / lang
    out.mkdir(parents=True, exist_ok=True)
    for i, f in enumerate(files, 1):
        Image.open(f).convert('RGB').resize((540, 960), Image.LANCZOS).save(out / f'{i}.webp', quality=82, method=6)
    return lang


with ThreadPoolExecutor(4) as ex:
    print(*ex.map(one, langs))
