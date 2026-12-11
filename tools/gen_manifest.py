"""扫描 images/，生成 images/manifest.js（页面据此知道哪些字词有自己的图片）。"""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent / "images"
exts = {".jpg", ".jpeg", ".png", ".webp", ".svg"}
names = sorted(p.name for p in root.iterdir() if p.suffix.lower() in exts)
(root / "manifest.js").write_text(
    "// 自动生成：运行 `python3 tools/gen_manifest.py` 更新。\n"
    "// 图片按 字词.jpg / .png / .webp 命名（如 云.jpg、晚照.png），会覆盖默认的水墨图案。\n"
    "window.CARD_IMAGES = " + json.dumps(names, ensure_ascii=False) + ";\n",
    encoding="utf8",
)
print(len(names), "张图片已登记")
