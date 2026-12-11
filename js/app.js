(() => {
  "use strict";
  const BOOK = window.SHENGLV;
  const IMAGES = new Set(window.CARD_IMAGES || []);   // images/<字词>.<扩展名>
  const EXTS = ["jpg", "jpeg", "png", "webp", "svg"];
  const $ = (s) => document.querySelector(s);

  /* ---------- 设置 ---------- */
  const KEY = "shenglv.v1";
  const st = Object.assign(
    { v: 0, r: 0, p: -1, view: "focus", pinyin: true, speak: false, shuffle: false },
    safeParse(localStorage.getItem(KEY))
  );
  function safeParse(s) { try { return JSON.parse(s) || {}; } catch { return {}; } }
  const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  if (!BOOK.volumes[st.v] || !BOOK.volumes[st.v].rhymes[st.r]) { st.v = 0; st.r = 0; st.p = -1; }

  /* ---------- 卡组 ---------- */
  let deck = [];       // [{card, para}]
  let idx = 0;

  function buildDeck() {
    const out = [];
    const push = (rh) => rh.paras.forEach((para, pi) => para.cards.forEach((card) => out.push({ card, para, pi })));
    if (st.v === -1) BOOK.volumes.forEach((v) => v.rhymes.forEach(push));
    else {
      const rh = BOOK.volumes[st.v].rhymes[st.r];
      if (st.p === -1) push(rh);
      else rh.paras[st.p].cards.forEach((card) => out.push({ card, para: rh.paras[st.p], pi: st.p }));
    }
    if (st.shuffle || st.v === -1) shuffle(out);
    deck = out;
    idx = 0;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  }

  /* ---------- 卡面 ---------- */
  function lenClass(n) { return n <= 7 ? "l" + n : "lx"; }

  function hanzi(word, py) {
    const rubies = [...word].map((ch, i) => `<ruby>${ch}<rt>${py[i] || ""}</rt></ruby>`).join("");
    return `<span class="hz ${lenClass([...word].length)}">${rubies}</span>`;
  }

  function imageFor(word) {
    for (const ext of EXTS) if (IMAGES.has(`${word}.${ext}`)) return `images/${encodeURIComponent(word)}.${ext}`;
    return null;
  }

  /* ---------- 水墨场景（代码绘制） ---------- */
  const { INK, RED } = window.INK_COLORS;
  const MOTIFS = window.MOTIFS;
  function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const SLOTS = {
    1: [[55, 24, 1.85]],
    2: [[16, 46, 1.5], [160, 84, 1.15]],
    3: [[4, 62, 1.25], [104, 28, 1.1], [198, 102, 0.95]],
  };
  // 远山：用字词做种子，同一个字词每次画出来一样
  function farHills(r) {
    const mk = (base, amp, op) => {
      let d = `M-10 400 L-10 ${base}`;
      for (let x = 20; x <= 320; x += 30 + r() * 20) d += ` L${x} ${base - r() * amp}`;
      return `<path d="${d} L310 400Z" fill="${INK}" opacity="${op}"/>`;
    };
    return `<g filter="url(#ink-soft)">${mk(212 + r() * 16, 46, 0.08)}${mk(232 + r() * 14, 30, 0.07)}</g>`;
  }
  function scene(word, motifs, cat) {
    const r = rng(hash(word));
    const ids = motifs.length ? motifs : ["mist"];
    const wash = [0, 1].map(() => `<ellipse cx="${r() * 300}" cy="${50 + r() * 130}" rx="${70 + r() * 50}" ry="${36 + r() * 36}" fill="${INK}" opacity="${0.05 + r() * 0.06}"/>`).join("");
    const hasSun = ids.some((m) => m === "sun" || m === "moon" || m === "splash-red");
    const sun = !hasSun && ["sky", "land", "water", "plant"].includes(cat) && r() < 0.75
      ? `<circle cx="${190 + r() * 80}" cy="${34 + r() * 36}" r="${13 + r() * 8}" fill="${RED}" opacity=".78" filter="url(#ink-soft)"/>` : "";
    const slots = SLOTS[Math.min(ids.length, 3)];
    const marks = ids.slice(0, 3).map((id, i) => {
      const [x, y, k] = slots[i];
      const jx = (r() - 0.5) * 14, jy = (r() - 0.5) * 10;
      const flip = r() < 0.4;
      const body = `<g fill="${INK}">${MOTIFS[id] || ""}</g>`;
      const tf = flip ? `translate(${x + jx + 100 * k} ${y + jy}) scale(${-k} ${k})` : `translate(${x + jx} ${y + jy}) scale(${k})`;
      return `<g transform="${tf}"><g filter="url(#ink-halo)" opacity=".32">${body}</g><g filter="url(#ink)">${body}</g></g>`;
    }).join("");
    return `<svg class="scene" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g filter="url(#ink-wash)">${wash}</g>${farHills(r)}${sun}${marks}
      <rect y="250" width="300" height="150" fill="url(#fade)"/></svg>`;
  }
  // 全局滤镜（只放一份）：墨边毛糙、墨晕、淡墨
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".45"/></filter>
    <filter id="ink-halo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="ink-soft" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.5"/></filter>
    <filter id="ink-wash" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efdd" stop-opacity="0"/><stop offset="1" stop-color="#f6efdd" stop-opacity=".75"/></linearGradient>
  </defs></svg>`);

  function face(card, side) {
    const w = card[side], py = card["p" + side], mo = card["m" + side], cat = card["c" + side];
    const img = imageFor(w);
    const tag = card.k === "word" ? "" : card.k === "couplet" ? "联" : "句";
    return `<div class="face ${side === "a" ? "front" : "back"} c-${cat}${img ? " has-img" : ""}"${img ? ` style="background:#333 url('${img}') center / cover no-repeat"` : ""}>
      ${img ? "" : scene(w, mo, cat)}
      ${tag ? `<span class="tag">${tag}</span>` : ""}
      <button class="spk" data-say="${w}" aria-label="朗读 ${w}" tabindex="-1">🔊</button>
      <div class="plate">${hanzi(w, py)}</div>
    </div>`;
  }

  function cardEl(card) {
    const el = document.createElement("div");
    el.className = "card";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `${card.a}对${card.b}，点击翻面`);
    el.innerHTML = `<div class="inner">${face(card, "a")}${face(card, "b")}</div>`;
    return el;
  }

  function flip(el, card) {
    const to = !el.classList.contains("flipped");
    el.classList.toggle("flipped", to);
    el.setAttribute("aria-pressed", to);
    if (st.speak) say(to ? card.b : card.a);
  }

  /* ---------- 朗读 ---------- */
  function say(text) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/；/g, "，"));
    u.lang = "zh-CN"; u.rate = 0.65; u.pitch = 1.15;
    speechSynthesis.speak(u);
  }

  /* ---------- 视图 ---------- */
  const stage = $("#stage");

  function render() {
    document.body.classList.toggle("no-py", !st.pinyin);
    $("#t-pinyin").setAttribute("aria-pressed", st.pinyin);
    $("#t-speak").setAttribute("aria-pressed", st.speak);
    $("#t-shuffle").setAttribute("aria-pressed", st.shuffle);
    $("#t-view").textContent = st.view === "focus" ? "多卡" : "单卡";
    $("#count").textContent = `共 ${deck.length} 张`;
    st.view === "focus" ? renderFocus() : renderGrid();
  }

  function renderGrid() {
    const g = document.createElement("div");
    g.className = "grid";
    const more = document.createElement("button");
    more.className = "chip more";
    let shown = 0;
    const CHUNK = 60;                       // 全书 900 张一次画太多会卡，分批加载
    const addMore = () => {
      const frag = document.createDocumentFragment();
      deck.slice(shown, shown + CHUNK).forEach(({ card }) => frag.appendChild(cardEl(card)));
      g.appendChild(frag);
      shown = Math.min(deck.length, shown + CHUNK);
      more.textContent = `再来 ${CHUNK} 张（已显示 ${shown} / ${deck.length}）`;
      more.style.display = shown >= deck.length ? "none" : "";
    };
    g.addEventListener("click", (e) => {
      if (e.target.closest(".spk")) return;
      const el = e.target.closest(".card");
      if (el) flip(el, deck[[...g.children].indexOf(el)].card);
    });
    more.onclick = addMore;
    addMore();
    const wrap = document.createElement("div");
    wrap.append(g, more);
    wrap.style.textAlign = "center";
    stage.replaceChildren(wrap);
  }

  function renderFocus() {
    stage.innerHTML = `<div class="focus">
      <div class="focus-row">
        <button class="nav-btn" id="prev" aria-label="上一张">‹</button>
        <div id="slot"></div>
        <button class="nav-btn" id="next" aria-label="下一张">›</button>
      </div>
      <div class="progress" id="progress"></div>
      <div class="dots" id="dots"></div>
      <p class="hint">点一下卡片，看看它的对子 ✨</p>
      <div class="context" id="context"></div>
    </div>`;
    $("#prev").onclick = () => go(-1);
    $("#next").onclick = () => go(1);
    showFocus(false);
  }

  function showFocus(animate = true) {
    const item = deck[idx];
    if (!item) return;
    const { card, para, pi } = item;
    const el = cardEl(card);
    if (animate) el.classList.add("pop");
    el.addEventListener("click", (e) => { if (!e.target.closest(".spk")) flip(el, card); });
    $("#slot").replaceChildren(el);
    $("#progress").textContent = `${idx + 1} / ${deck.length}`;
    $("#prev").disabled = idx === 0;
    $("#next").disabled = idx === deck.length - 1;
    const dots = $("#dots");
    dots.style.display = deck.length <= 40 ? "" : "none";
    if (deck.length <= 40) dots.innerHTML = deck.map((_, i) => `<i class="${i === idx ? "cur" : ""}"></i>`).join("");
    $("#context").innerHTML = contextHTML(para, card, pi);
  }

  function go(d) {
    const n = idx + d;
    if (n < 0 || n >= deck.length) return;
    idx = n;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    showFocus();
  }

  function contextHTML(para, card, pi) {
    const rhName = locate(card);
    const lines = para.text.match(/[^。]+。/g) || [];
    const body = lines.map((l) => {
      if (l !== card.s) return `<span>${l}</span>`;
      let h = l;
      if (card.k === "word") h = h.replace(card.a + "对" + card.b, (m) => `<mark>${m}</mark>`);
      else h = h.replace(card.a, (m) => `<mark>${m}</mark>`).replace(card.b, (m) => `<mark>${m}</mark>`);
      return `<span>${h}</span>`;
    }).join("");
    return `<span class="src">${rhName} · 第${"一二三"[pi]}段</span>${body}`;
  }
  const where = new Map();
  BOOK.volumes.forEach((v) => v.rhymes.forEach((r) => r.paras.forEach((p) => p.cards.forEach((c) => where.set(c, `${v.name} · ${r.name}`)))));
  const locate = (card) => where.get(card) || "";

  /* ---------- 导航 ---------- */
  function renderNav() {
    const vols = $("#nav-vols");
    vols.innerHTML = BOOK.volumes.map((v, vi) =>
      `<div class="vol"><b>${v.name}</b>${v.rhymes.map((r, ri) =>
        `<button class="chip${st.v === vi && st.r === ri ? " on" : ""}" data-v="${vi}" data-r="${ri}">${r.name}</button>`).join("")}</div>`
    ).join("") +
      `<div class="vol"><b>复习</b><button class="chip${st.v === -1 ? " on" : ""}" data-v="-1" data-r="0">全书随机</button></div>`;
    const ps = $("#nav-paras");
    if (st.v === -1) { ps.innerHTML = ""; return; }
    ps.innerHTML = [["全部", -1], ["第一段", 0], ["第二段", 1], ["第三段", 2]]
      .map(([t, p]) => `<button class="chip${st.p === p ? " on" : ""}" data-p="${p}">${t}</button>`).join("");
  }

  $("#nav-vols").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    st.v = +b.dataset.v; st.r = +b.dataset.r; st.p = -1;
    refresh();
  });
  $("#nav-paras").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    st.p = +b.dataset.p; refresh();
  });

  function refresh() { save(); buildDeck(); renderNav(); render(); }

  /* ---------- 工具栏 ---------- */
  $("#t-pinyin").onclick = () => { st.pinyin = !st.pinyin; save(); render(); };
  $("#t-speak").onclick = () => { st.speak = !st.speak; save(); render(); };
  $("#t-shuffle").onclick = () => { st.shuffle = !st.shuffle; refresh(); };
  $("#t-view").onclick = () => { st.view = st.view === "focus" ? "grid" : "focus"; save(); render(); };

  // 喇叭按钮（事件委托）
  stage.addEventListener("click", (e) => {
    const s = e.target.closest(".spk");
    if (s) { e.stopPropagation(); say(s.dataset.say); }
  });

  /* ---------- 键盘 / 滑动 ---------- */
  document.addEventListener("keydown", (e) => {
    if (st.view !== "focus" || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp" || e.key === "ArrowDown") {
      const el = $("#slot .card"); if (!el) return;
      e.preventDefault(); flip(el, deck[idx].card);
    }
  });
  let tx = null;
  stage.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (tx === null || st.view !== "focus") return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  });

  refresh();
})();
