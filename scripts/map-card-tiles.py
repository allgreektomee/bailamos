"""대문 '찾아오는 길' 지도 카드의 그림(public/images/map/*.webp)을 다시 굽는 스크립트.

네이버 지도는 iframe 임베드가 X-Frame-Options 로 막히고 JS SDK 는 도메인 키가 필요하므로,
사이트에는 OpenStreetMap 타일을 미리 구워 둔 정적 지도 위에 HTML 마커를 얹는다.

    python3 scripts/map-card-tiles.py

- 데스크톱: z17 · 888x560 css(2배 저장) — 스튜디오엘리와 홍대입구역 1·2번 출구가 함께 보인다.
- 모바일: z17 · 380x330 css(2배 저장) — 스튜디오 주변만. 출구 안내는 카드 아래 글줄이 맡는다.
- 출력되는 마커 퍼센트를 app/globals.css 의 `.nmap-card` 변수(--studio-x 등)에 넣는다.
타일은 캐시 폴더에 받아 두고 재사용한다. (OpenStreetMap 데이터 © OpenStreetMap contributors)
"""

import math
import os
import urllib.request

from PIL import Image

CACHE = "map-cache"
OUT = "public/images/map"

STUDIO = (37.559724, 126.919058)  # 스튜디오엘리 · 연남로3길 72
EXIT1 = (37.556277, 126.922678)  # 홍대입구역 1번 출구
EXIT2 = (37.557156, 126.923888)  # 홍대입구역 2번 출구


def merc(lat, lon, z):
    n = 2 ** z * 256
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def tile(z, x, y):
    os.makedirs(CACHE, exist_ok=True)
    path = f"{CACHE}/z{z}_{x}_{y}.png"
    if not os.path.exists(path):
        url = f"https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        req = urllib.request.Request(url, headers={"User-Agent": "BailamosTangoSite/1.0 (pjw810423@gmail.com)"})
        with urllib.request.urlopen(req, timeout=30) as r, open(path, "wb") as f:
            f.write(r.read())
    return Image.open(path).convert("RGB")


def render(name, lat, lon, z, w, h, scale):
    sw, sh = int(round(w * scale)), int(round(h * scale))
    cx, cy = merc(lat, lon, z)
    left, top = cx - w / 2, cy - h / 2
    img = Image.new("RGB", (sw, sh), (247, 245, 242))
    for tx in range(int(left // 256), int((left + w) // 256) + 1):
        for ty in range(int(top // 256), int((top + h) // 256) + 1):
            t = tile(z, tx % (2 ** z), ty)
            if scale != 1:
                t = t.resize((int(round(256 * scale)), int(round(256 * scale))), Image.LANCZOS)
            img.paste(t, (int(round((tx * 256 - left) * scale)), int(round((ty * 256 - top) * scale))))
    os.makedirs(OUT, exist_ok=True)
    img.save(f"{OUT}/{name}.webp", "WEBP", quality=84, method=6)
    print(f"{name}: {sw}x{sh}px")


def pct(lat, lon, clat, clon, z, w, h):
    cx, cy = merc(clat, clon, z)
    x, y = merc(lat, lon, z)
    return round(50 + (x - cx) / w * 100, 2), round(50 + (y - cy) / h * 100, 2)


if __name__ == "__main__":
    desktop = (37.5580005, 126.921478)
    render("studio-nearby@2x", *desktop, 17, 888, 560, 2)
    for k, v in (("studio", STUDIO), ("exit1", EXIT1), ("exit2", EXIT2)):
        print("  desktop", k, pct(*v, *desktop, 17, 888, 560))

    mobile = (37.55960, 126.91920)
    render("studio-nearby-m@2x", *mobile, 17, 380, 330, 2)
    print("  mobile studio", pct(*STUDIO, *mobile, 17, 380, 330))
