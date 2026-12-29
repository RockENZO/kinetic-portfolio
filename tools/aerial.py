"""Brings the photos for the Aerial page over from Pinterest. Run by .github/workflows/aerial.yml, or by hand: python3 tools/aerial.py

The page shows the public board named in aerial.json, in the board's order. Pins saved from other people are never taken.
A description written on Pinterest becomes the caption. No key is needed.
"""
import colorsys, io, json, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'media/aerial'
API = 'https://widgets.pinterest.com/v3/pidgets/'
SIZES = {'': (3840, 86), 'large': (2560, 86), 'small': (1280, 84), 'mini': (800, 79)}  # the longest side, and the quality
MADE = 2  # raise this when the copies are made in another way, and all of them are made again


def sizes(w, h):
    """The copies a photo needs: 'large' only where the first one is larger still."""
    return {f: s for f, s in SIZES.items() if f != 'large' or max(w, h) > s[0]}


def plain(image):
    """In the colours of the web. Cameras and phones often save in a wider range, which looks dull when it is not converted."""
    image, profile = ImageOps.exif_transpose(image), image.info.get('icc_profile')
    if profile and image.mode == 'RGB':
        try:
            return ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile('sRGB'))
        except ImageCms.PyCMSError:
            pass
    return image.convert('RGB')


def fetch(url):
    for wait in (2, 6, 0):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
                return r.read(40_000_000)
        except urllib.error.HTTPError as e:
            if e.code in (403, 404):
                raise
            if not wait:
                raise
        except OSError:
            if not wait:
                raise
        time.sleep(wait)


def ask(path):
    try:
        return json.loads(fetch(API + path))
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read())  # a missing board is an answer, too
        except ValueError:
            raise e


def pins(conf):
    """The pins to show, and whether Pinterest gave its limit of 50, so that older ones may be missing."""
    d = ask(f"boards/{conf['user']}/{urllib.parse.quote(conf['board'])}/pins/")
    if d.get('status') != 'success':
        sys.exit(f"Pinterest did not give the board {conf['board']}, nothing was changed: {d.get('message')}")
    found, me = d['data']['pins'], d['data']['user']['id']
    own = [p for p in found if (p.get('native_creator') or {}).get('id') == me and not p.get('is_video')]
    print(f'{len(found)} pins on the board, {len(own)} to show')
    return own, len(found) >= 50


def picture(pin):
    url = pin['images']['564x']['url']
    base = url.rsplit('.', 1)[0]
    tries = [base.replace('/564x/', '/originals/') + e for e in ('.jpg', '.png', '.webp')] + [url.replace('/564x/', f'/{s}/') for s in ('1200x', '736x')] + [url]
    for t in tries:
        try:
            return plain(Image.open(io.BytesIO(fetch(t)))), '/originals/' in t
        except urllib.error.HTTPError as e:
            if e.code not in (403, 404):
                raise
    raise RuntimeError('No picture for pin ' + pin['id'])


def tube(image):
    """The strongest colour in the photo, set to a depth that reads on the page by day and by night."""
    bins = [[0, 0, 0] for _ in range(24)]
    for r, g, b in image.resize((72, 72)).get_flattened_data() if hasattr(image, 'get_flattened_data') else image.resize((72, 72)).getdata():
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s < .25 or v < .2:
            continue
        w = s * s * v
        # Skies and seas are everywhere; a warm light in them is what makes the picture.
        if h < .14 or h > .92:
            w *= 1.7
        k = bins[int(h * 24) % 24]
        k[0] += w; k[1] += w * h; k[2] += w * s
    best = max(bins, key=lambda k: k[0])
    if best[0] < 5:
        return '#8d99a8'
    h, s = best[1] / best[0], best[2] / best[0]
    # Yellow and green look far brighter than blue at the same setting, so all are brought to one brightness.
    low, high = .1, .8
    for _ in range(12):
        light = (low + high) / 2
        r, g, b = colorsys.hls_to_rgb(h, light, min(.9, max(.62, s)))
        if .2126 * r ** 2.2 + .7152 * g ** 2.2 + .0722 * b ** 2.2 < .27:
            low = light
        else:
            high = light
    return '#%02x%02x%02x' % tuple(round(v * 255) for v in (r, g, b))


def edge(image, top):
    """What the photo looks like where a phone's browser bar continues it."""
    w, h = image.size
    r, g, b = image.crop((0, 0, w, h // 10) if top else (0, h - h // 10, w, h)).resize((1, 1), Image.BOX).getpixel((0, 0))
    return [round(v * .66) for v in (r, g, b)]


def add(pin, known):
    old = known.get(pin['id'])
    if not old or not old.get('full') or old.get('made') != MADE:
        image, full = picture(pin)
        if not old or full:
            for folder, (side, quality) in sizes(*image.size).items():
                copy = image.copy()
                copy.thumbnail((side, side), Image.LANCZOS)
                (OUT / folder).mkdir(parents=True, exist_ok=True)
                copy.save(OUT / folder / (pin['id'] + '.webp'), quality=quality, method=6)
            old = {'id': pin['id'], 'w': image.width, 'h': image.height, 'tube': tube(image), 'edge': [edge(image, True), edge(image, False)], 'full': full, 'made': MADE}
    text = ' '.join((pin.get('description') or '').split())[:80]
    return {**{k: v for k, v in old.items() if k != 'text'}, **({'text': text} if text else {})}


def main():
    conf = json.loads((ROOT / 'tools/aerial.json').read_text())
    file = OUT / 'list.json'
    before = json.loads(file.read_text()) if file.exists() else []
    known = {p['id']: p for p in before if all((OUT / f / (p['id'] + '.webp')).exists() for f in sizes(p['w'], p['h']))}
    found, cut = pins(conf)
    if not found:
        sys.exit('Pinterest returned no photos to show, so the page keeps the ones it has.')
    with ThreadPoolExecutor(4) as pool:
        photos = list(pool.map(lambda p: add(p, known), found[:conf['most']]))
    if cut and len(photos) < conf['most']:
        have = {p['id'] for p in photos}
        photos += [p for p in before if p['id'] not in have][:conf['most'] - len(photos)]
    keep = {p['id'] for p in photos}
    for old in OUT.rglob('*.webp'):
        if old.stem not in keep:
            old.unlink()
    file.write_text('[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False) for p in photos) + '\n]\n')
    print(f'{len(keep - known.keys())} new, {len({p["id"] for p in before} - keep)} removed, {len(photos)} on the page')


if __name__ == '__main__':
    main()
