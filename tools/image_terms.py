"""卡面字词 -> Wikimedia Commons 英文检索词（只收适合用实景照片表达的具体名词）。
键必须与卡面文字完全一致。想增删配图就改这里，再运行 tools/fetch_images.py。
"""
TERMS = {
    # 天象四时
    "云": "cumulus clouds sky", "雨": "rain falling", "雪": "snowfall winter", "风": "wind blowing grass",
    "晚照": "sunset glow", "晴空": "clear blue sky", "春": "spring blossom", "夏": "summer meadow",
    "秋": "autumn leaves forest", "冬": "winter snow landscape", "雪花": "snowflake macro",
    "霜": "frost on leaves", "露": "dew drops on leaf", "浪": "ocean wave", "波": "water ripples",
    "落日": "sunset over sea", "流霞": "sunset clouds", "雷声": "thunderstorm", "电影": "lightning storm",
    "雨绵绵": "drizzle rain window", "池冰": "ice on pond", "寒": "frozen lake", "晴": "sunny sky",
    "天": "sky", "地": "farmland landscape", "火": "campfire flames",
    # 山水
    "山": "mountain", "岩": "rock cliff", "涧": "mountain stream", "溪": "creek", "水": "water",
    "河": "river", "海": "sea beach", "巨海": "ocean horizon", "长江": "Yangtze River", "沙": "sand dunes",
    "泥": "mud", "雪岭": "snow mountains", "山川": "mountains and rivers landscape", "平原": "plain farmland",
    "旷野": "open field", "渔火": "fishing boats at night",
    # 草木花果
    "柳": "willow tree", "垂杨": "weeping willow", "御柳": "willow tree", "柳岸": "willow riverbank",
    "绿竹": "bamboo grove", "竹": "bamboo", "苍松": "pine tree", "松": "pine tree", "柏": "cypress tree",
    "芍药": "peony flower", "芙蓉": "cotton rose hibiscus flower", "桃": "peach fruit", "李": "plum fruit",
    "酸梅": "ume plum fruit", "桃枝": "peach blossom branch", "黄花": "yellow chrysanthemum",
    "梧桐": "Chinese parasol tree", "橘柚": "pomelo fruit", "橄榄": "olive fruit", "葡萄": "grapes",
    "瓜": "melon", "果": "fruits", "枯荷": "withered lotus pond", "池荷": "lotus pond", "碧草": "green grass",
    "苍苔": "moss", "青萍": "duckweed pond", "麦穗": "wheat ears", "禾苗": "rice seedlings",
    "麻": "hemp plant", "桑麻": "mulberry tree", "梅": "plum blossom", "花": "flowers", "菊": "chrysanthemum",
    # 鸟兽虫鱼
    "燕子": "barn swallow", "紫燕": "barn swallow", "莺儿": "oriole bird", "黄鹂": "black-naped oriole",
    "鹭鸶": "egret", "白鹭": "little egret", "独鹤": "red-crowned crane", "白鹤": "white crane bird",
    "孔雀": "peacock", "杜鹃": "common cuckoo bird", "昏鸦": "crow", "燕雀": "sparrow", "鹦鹉": "parrot",
    "鹡鸰": "wagtail bird", "苍鹰": "goshawk", "虎": "tiger", "熊": "brown bear", "象": "elephant",
    "犀": "rhinoceros", "鱼": "fish", "鳖": "soft-shelled turtle", "玳瑁": "hawksbill sea turtle",
    "狡兔": "rabbit", "妖狐": "red fox", "蛇": "snake", "巨蟒": "python snake", "牛": "ox cattle",
    "犬": "dog", "猫": "cat", "羊羔": "lamb", "蟋蟀": "cricket insect", "螳螂": "praying mantis",
    "舞蝶": "butterfly", "龟": "turtle", "马": "horse", "策马": "galloping horse", "御马": "horse",
    "金龙": "Chinese dragon statue", "鱼网": "fishing net", "珊瑚": "coral reef",
    # 建筑器物
    "楼": "Chinese tower", "阁": "Chinese pavilion", "城": "ancient city wall", "巷": "old alley",
    "街": "old street", "市": "market", "庵": "hermitage temple", "寺": "Buddhist temple", "殿": "palace hall",
    "雕栏": "carved stone balustrade", "珠帘": "bead curtain", "水阁": "waterside pavilion", "山亭": "pavilion on mountain",
    "茶": "tea cup", "酒": "wine jar", "围棋": "go board game", "竹简": "bamboo slips", "鼓": "drum",
    "旗": "flag", "宝剑": "jian sword", "佩剑": "sword", "弯弓": "bow and arrow", "戈": "dagger-axe ge",
    "琴": "guqin", "刀": "knife", "剑": "sword", "晨钟": "temple bell", "暮鼓": "drum",
    "玉": "jade", "珠": "pearl", "金": "gold nugget", "碧玉": "jade", "草履": "straw sandals",
    "芒鞋": "straw sandals", "笔架": "brush rest", "象箸": "chopsticks", "香": "incense", "炭": "charcoal",
    "薪": "firewood", "墨": "ink stick", "书": "ancient book", "画": "Chinese painting", "丝": "silk thread",
    "龙舟": "dragon boat", "孤舟": "small boat on lake", "渔舟": "fishing boat", "行舟": "sailing boat",
    "风帆": "sail", "雨笠": "bamboo hat", "烟蓑": "straw raincoat", "冠": "hat", "带": "belt", "帽": "cap",
    "桥": "stone bridge", "窗": "Chinese lattice window",
}

# ---- 人工抽查后的修正：不合适的删掉，其余改用更准确的检索词 ----
DROP = ["冠", "巨蟒", "戈", "杜鹃", "桑麻", "芒鞋", "草履", "行舟", "麻", "弯弓", "犬"]
TERMS.update({
    "刀": "chinese cleaver kitchen knife", "宝剑": "jian chinese straight sword", "佩剑": "jian chinese straight sword",
    "剑": "jian chinese straight sword", "巨海": "open ocean horizon waves", "帽": "straw hat",
    "旗": "red flag waving", "旷野": "wide open grassland", "暮鼓": "chinese drum tower",
    "松": "pine tree forest", "苍松": "old pine tree mountain", "枯荷": "withered lotus leaves winter",
    "柳": "willow leaves branches", "桃": "ripe peach fruit tree", "池冰": "frozen pond ice",
    "泥": "mud puddle", "溪": "small stream forest", "牛": "cow standing pasture", "珠": "pearl necklace",
    "琴": "guqin chinese zither", "电影": "lightning bolt night", "画": "chinese ink wash painting landscape",
    "碧草": "green grass close up", "碧玉": "green jade carving", "玉": "jade pendant", "花": "flowers blooming garden",
    "蛇": "grass snake", "街": "old street lanterns", "酸梅": "green plum fruit", "金": "gold bars",
    "雨": "raindrops on window glass", "雨笠": "conical bamboo hat", "青萍": "duckweed pond surface",
    "鱼": "goldfish", "鱼网": "fishing net boat", "鳖": "Chinese softshell turtle", "鼓": "chinese red drum",
})
for _w in DROP:
    TERMS.pop(_w, None)

# 抽查后确认配图不合适（抓到的图对不上，或含人物脸），不再使用，保留 emoji
for _w in ["帽", "宝剑", "佩剑", "剑", "雨笠", "碧草", "泥", "旷野", "池冰", "松", "街", "旗", "琴", "苍松", "碧玉", "青萍", "刀", "枯荷"]:
    TERMS.pop(_w, None)
