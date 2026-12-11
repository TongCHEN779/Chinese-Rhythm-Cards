"""把 data/source.txt 解析成 卷 -> 韵 -> 段 -> 对句卡片。

规则（对应《声律启蒙》的行文）：
  * “甲对乙” 拆成一张卡：正面甲、背面乙。
  * 句中没有“对”的两个分句（如“三尺剑，六钧弓”）互为对仗，成一张卡。
  * 用“；”隔开的联（如“两鬓风霜…；一蓑烟雨…”）上联/下联成一张卡。
"""
import re
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / "data" / "source.txt"


def split_sentence(sent):
    """返回 [(front, back, kind)]"""
    if "；" in sent:
        a, b = sent.split("；", 1)
        return [(a.strip("，"), b.strip("，"), "couplet")]
    clauses = [c for c in sent.split("，") if c]
    cards, pending = [], []
    for c in clauses:
        if "对" in c:
            if pending:
                raise ValueError("奇数个无“对”分句: %s" % sent)
            x, y = c.split("对", 1)
            cards.append((x, y, "word"))
        else:
            pending.append(c)
            if len(pending) == 2:
                cards.append((pending[0], pending[1], "phrase"))
                pending = []
    if pending:
        raise ValueError("分句配不成对: %s" % sent)
    return cards


def parse():
    volumes = []   # [{name, rhymes:[{name, paras:[{text, sentences:[{text,cards}]}]}]}]
    vol = rhyme = None
    para_lines = []

    def flush():
        nonlocal para_lines
        if para_lines and rhyme is not None:
            text = "".join(para_lines)
            sents = []
            for s in re.findall(r"[^。]+。", text):
                s = s.strip()
                cards = split_sentence(s[:-1])
                sents.append({"text": s, "cards": cards})
            rhyme["paras"].append({"text": text, "sentences": sents})
        para_lines = []

    for raw in SRC.read_text(encoding="utf8").split("\n"):
        line = raw.strip()
        if line.startswith("@@"):
            flush()
            vol = {"name": line[2:], "rhymes": []}
            volumes.append(vol)
        elif line.startswith("##"):
            flush()
            rhyme = {"name": line[2:], "paras": []}
            vol["rhymes"].append(rhyme)
        elif line == "":
            flush()
        else:
            para_lines.append(line)
    flush()
    return volumes


if __name__ == "__main__":
    vols = parse()
    n = 0
    for v in vols:
        for r in v["rhymes"]:
            c = sum(len(s["cards"]) for p in r["paras"] for s in p["sentences"])
            n += c
            print(v["name"], r["name"], len(r["paras"]), "段", c, "卡")
    print("总计", n, "张")
