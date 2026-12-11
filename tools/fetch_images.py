"""从 Wikimedia Commons 按 image_terms.py 抓取可自由使用的图片。

只接受 CC0 / 公有领域 / CC BY / CC BY-SA，居中裁成 3:4、缩到 480x640 存成 images/<字词>.jpg，
并把作者、许可、来源写进 images/credits.json（页面「图片来源」据此生成）。
已有的图片会跳过；删掉某张再运行就会重抓。

    .venv/bin/pip install pillow
    .venv/bin/python tools/fetch_images.py [字词 ...]
"""
import io
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from image_terms import TERMS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "images"
CREDITS = IMG / "credits.json"
API = "https://commons.wikimedia.org/w/api.php"
UA = "ChineseRhythmCards/1.0 (educational flashcard site; Pillow/urllib)"
OK_LIC = re.compile(r"^(CC0|Public domain|PD|CC[ -]BY(?!-N)(?!.*-ND)|CC[ -]BY-SA)", re.I)
BAD_TITLE = re.compile(r"map|logo|diagram|stamp|coat of arms|icon|\.svg|poster|screenshot|banner|cartoon|"
                       r"drawing|sketch|statue of|nude|flag of", re.I)


def get(url, binary=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except Exception as e:                       # 429 / 网络抖动：退避重试
            time.sleep(10 * (attempt + 1))
            err = e
    raise err


def strip(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html or "")).strip()


def search(q, quality):
    term = q + (' incategory:"Quality images"' if quality else "")
    params = {
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 12,
        "gsrsearch": term + " filetype:bitmap", "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 900,
    }
    data = get(API + "?" + urllib.parse.urlencode(params))
    pages = sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if ii.get("mime") != "image/jpeg" or not OK_LIC.match(lic):
            continue
        if BAD_TITLE.search(p["title"]) or ii.get("width", 0) < 800 or ii.get("height", 0) < 600:
            continue
        return {
            "title": p["title"], "thumb": ii["thumburl"], "page": ii["descriptionurl"], "license": lic,
            "author": strip(meta.get("Artist", {}).get("value")) or "未署名",
        }
    return None


def save(thumb_bytes, dest):
    im = Image.open(io.BytesIO(thumb_bytes)).convert("RGB")
    w, h = im.size
    tw = min(w, int(h * 3 / 4))                      # 居中裁成 3:4
    th = int(tw * 4 / 3)
    left, top = (w - tw) // 2, max(0, (h - th) // 2)
    im = im.crop((left, top, left + tw, top + th)).resize((480, 640), Image.LANCZOS)
    im.save(dest, "JPEG", quality=78, optimize=True, progressive=True)


def main():
    only = set(sys.argv[1:])
    credits = json.loads(CREDITS.read_text(encoding="utf8")) if CREDITS.exists() else {}
    todo = [(w, q) for w, q in TERMS.items() if (not only or w in only)]
    got = miss = 0
    for w, q in todo:
        dest = IMG / f"{w}.jpg"
        if dest.exists() and not only:
            continue
        try:
            hit = search(q, True) or search(q, False)
            if hit:
                data = get(hit["thumb"], binary=True)
        except Exception as e:
            print("失败", w, e)
            continue
        time.sleep(1.5)
        if not hit:
            miss += 1
            print("无结果", w, q)
            continue
        save(data, dest)
        credits[w] = {k: hit[k] for k in ("title", "author", "license", "page")}
        got += 1
        print("✓", w, "←", hit["title"], "|", hit["license"])
        time.sleep(1.5)
        CREDITS.write_text(json.dumps(credits, ensure_ascii=False, indent=1), encoding="utf8")
    print("新增", got, "无结果", miss)


if __name__ == "__main__":
    main()
