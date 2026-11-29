"""글쓰기 화면으로 올린 사진(assets/uploads)이 너무 크면 줄인다. 파일 이름·형식은 그대로 둔다."""
import pathlib
from PIL import Image, ImageOps
MAX, LIMIT = 1600, 600_000
for f in pathlib.Path(__file__).resolve().parent.parent.joinpath('assets/uploads').rglob('*'):
    if f.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp') or f.stat().st_size <= LIMIT:
        continue
    im = ImageOps.exif_transpose(Image.open(f))
    im.thumbnail((MAX, MAX), Image.LANCZOS)
    if f.suffix.lower() in ('.jpg', '.jpeg'):
        im.convert('RGB').save(f, quality=82, optimize=True, progressive=True)
    elif f.suffix.lower() == '.png':
        im.save(f, optimize=True)
    else:
        im.save(f, quality=82)
    print('optimized', f.name, f.stat().st_size)
