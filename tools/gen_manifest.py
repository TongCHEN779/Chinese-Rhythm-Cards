"""扫描 images/，生成 images/manifest.js（哪些字词有图）和 images/credits.js（图片来源，供 credits.html 使用）。"""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent / "images"
exts = {".jpg", ".jpeg", ".png", ".webp", ".svg"}
names = sorted(p.name for p in root.iterdir() if p.suffix.lower() in exts)
(root / "manifest.js").write_text(
    "// 自动生成：运行 `python3 tools/gen_manifest.py` 更新。\n"
    "// 图片按 字词.jpg / .png / .webp 命名（如 云.jpg、晚照.png），会覆盖默认的 emoji 配图。\n"
    "window.CARD_IMAGES = " + json.dumps(names, ensure_ascii=False) + ";\n",
    encoding="utf8",
)
cj = root / "credits.json"
credits = json.loads(cj.read_text(encoding="utf8")) if cj.exists() else {}
credits = {w: c for w, c in credits.items() if f"{w}.jpg" in names}      # 图删了，来源也去掉
(root / "credits.js").write_text("window.CARD_CREDITS = " + json.dumps(credits, ensure_ascii=False) + ";\n", encoding="utf8")
print(len(names), "张图片已登记，", len(credits), "条来源")
