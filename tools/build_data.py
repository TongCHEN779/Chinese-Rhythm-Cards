"""生成 data/cards.js：卡片文字 + 拼音 + 水墨图案 id。

用法（需要 pypinyin）：
    python3 -m venv .venv && .venv/bin/pip install pypinyin
    .venv/bin/python tools/build_data.py
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from parse import parse                      # noqa: E402
from emoji_map import PHRASES, CHARS         # noqa: E402
from motif_map import EMOJI2MOTIF            # noqa: E402

from pypinyin import pinyin, Style, load_phrases_dict   # noqa: E402

# 古诗文里容易读错的词，手工指定读音（每字一个）
load_phrases_dict({
    "鬓皤": [["bìn"], ["pó"]], "雕虫": [["diāo"], ["chóng"]], "冯妇": [["féng"], ["fù"]],
    "葛巾": [["gé"], ["jīn"]], "石渠": [["shí"], ["qú"]], "夷齐": [["yí"], ["qí"]],
    "鲍叔": [["bào"], ["shū"]], "匼匝": [["kē"], ["zā"]], "石碏": [["shí"], ["què"]],
    "郏鄏": [["jiá"], ["rǔ"]], "邯郸": [["hán"], ["dān"]], "斝": [["jiǎ"]],
    "荼蘼": [["tú"], ["mí"]], "鸲鹆": [["qú"], ["yù"]], "蟋蟀": [["xī"], ["shuài"]],
    "睍睆": [["xiàn"], ["huǎn"]], "喈喈": [["jiē"], ["jiē"]], "圉圉": [["yǔ"], ["yǔ"]],
    "雝雝": [["yōng"], ["yōng"]], "恰恰": [["qià"], ["qià"]],
})

LIMIT = {"word": 2, "phrase": 3, "couplet": 3}


def pick(word, kind):
    """返回 (emoji 列表, 色调)"""
    n = len(word)
    covered = [False] * n
    hits = []                                   # (位置, emoji, cat)
    for L in range(n, 1, -1):                   # 先整词/长词
        for i in range(n - L + 1):
            sub = word[i:i + L]
            if sub in PHRASES and not any(covered[i:i + L]):
                e, c = PHRASES[sub]
                hits.append((i, e, c))
                for j in range(i, i + L):
                    covered[j] = True
    for i, ch in enumerate(word):               # 再单字
        if not covered[i] and ch in CHARS:
            e, c = CHARS[ch]
            hits.append((i, e, c))
    # 重复 emoji 去掉；数目颜色类放在最后，名额不够时先舍
    seen, uniq = set(), []
    for h in sorted(hits):
        if h[1] not in seen:
            seen.add(h[1])
            uniq.append(h)
    ranked = sorted(uniq, key=lambda h: (h[2] == "color", h[0]))[:LIMIT[kind]]
    ranked.sort()
    if not ranked:
        return [], "plain"
    cat = next((h[2] for h in sorted(ranked, key=lambda h: (h[2] == "color", h[0]))), "plain")
    motifs = []
    for h in ranked:                       # emoji 概念 -> 水墨图案，同一图案只留一个
        m = EMOJI2MOTIF.get(h[1])
        if m and m not in motifs:
            motifs.append(m)
    return motifs, cat


def py(word):
    return [x[0] for x in pinyin(word, style=Style.TONE, errors=lambda s: list(s))]


def build():
    vols = parse()
    out = {"title": "声律启蒙", "author": "〔清〕车万育", "volumes": []}
    miss = []
    total = 0
    for v in vols:
        ov = {"name": v["name"], "rhymes": []}
        for r in v["rhymes"]:
            orr = {"name": r["name"], "paras": []}
            for p in r["paras"]:
                op = {"text": p["text"], "cards": []}
                for s in p["sentences"]:
                    for a, b, kind in s["cards"]:
                        ea, ca = pick(a, kind)
                        eb, cb = pick(b, kind)
                        if not ea:
                            miss.append(a)
                        if not eb:
                            miss.append(b)
                        op["cards"].append({
                            "a": a, "b": b, "k": kind,
                            "pa": py(a), "pb": py(b),
                            "ma": ea, "mb": eb, "ca": ca, "cb": cb,
                            "s": s["text"],
                        })
                        total += 1
                orr["paras"].append(op)
            ov["rhymes"].append(orr)
        out["volumes"].append(ov)
    return out, miss, total


if __name__ == "__main__":
    data, miss, total = build()
    dest = Path(__file__).resolve().parent.parent / "data" / "cards.js"
    dest.write_text("window.SHENGLV = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
                    encoding="utf8")
    print("cards:", total, "faces:", total * 2, "no-motif faces:", len(miss))
    Path(sys.argv[1] if len(sys.argv) > 1 else "/dev/null").write_text("\n".join(miss), encoding="utf8") \
        if len(sys.argv) > 1 else None
