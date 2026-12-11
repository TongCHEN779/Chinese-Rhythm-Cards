# 声律启蒙 · 对对碰

把车万育《声律启蒙》全文（上下卷共 30 韵、90 段）做成可翻面的对词卡片，给宝宝认字、学声韵。
共 **900 张卡**：正面 `云`，点一下翻到背面 `雨`；背景是配图，字上带拼音。

## 使用

纯静态页面，直接双击 `index.html` 就能用（或 `python3 -m http.server` 后访问）。

- 点卡片翻面；`←` `→` 切换；`空格` 翻面；手机左右滑动切换
- 🔊 朗读（浏览器自带中文语音）；「朗读」开关＝翻面时自动读
- 「拼音」显示/隐藏；「打乱」随机顺序；「多卡」一页看一整韵
- 「全书随机」＝900 张随机复习
- 卡片下方显示原文，当前这一对高亮

## 配图

- 约 140 个常见具体名词（云、雨、山、燕子、荷……）用来自 Wikimedia Commons 的免费照片，其余用 emoji + 色块渐变。
  照片的作者与许可见页面底部「图片来源」（`credits.html`）。
- 增删照片：编辑 `tools/image_terms.py`（字词 → 英文检索词），然后
  ```bash
  .venv/bin/pip install pillow
  .venv/bin/python tools/fetch_images.py    # 已有的跳过；删掉某张图再运行即可重抓
  python3 tools/gen_manifest.py             # 登记图片与来源
  ```
  自动检索不一定准，抓完请浏览一遍，不合适的删掉并加入 `image_terms.py` 的 DROP。
- 用自己的图：放进 `images/`，命名 `云.jpg`、`晚照.png`，运行 `python3 tools/gen_manifest.py`。
- emoji 配图可在 `tools/emoji_map.py` 修改。

## 重新生成数据

```bash
python3 -m venv .venv && .venv/bin/pip install pypinyin
.venv/bin/python tools/build_data.py     # data/source.txt -> data/cards.js
```

- `data/source.txt`：简体全文（取自 Wikisource，公有领域，已校正若干错字）
- 拆卡规则见 `tools/parse.py`：`甲对乙` → 一张卡；无“对”字的联句（如“三尺剑，六钧弓”）上下句成一张卡
- 拼音由 pypinyin 自动生成并对少量古音词手工指定，个别多音字可能需要人工校对
