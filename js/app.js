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

  function face(card, side) {
    const w = card[side], py = card["p" + side], em = card["e" + side], cat = card["c" + side];
    const img = imageFor(w);
    const art = img || !em.length ? "" : em.join("");
    const glow = img ? "" : em.length
      ? `<div class="glow">${em[0]}</div>`
      : `<div class="glow mark">${[...w][0]}</div>`;
    const n = img ? 0 : Math.min(em.length, 3);
    const tag = card.k === "word" ? "" : card.k === "couplet" ? "联" : "句";
    return `<div class="face ${side === "a" ? "front" : "back"} c-${cat}${img ? " has-img" : ""}"${img ? ` style="background:#333 url('${img}') center / cover no-repeat"` : ""}>
      ${glow}
      ${tag ? `<span class="tag">${tag}</span>` : ""}
      <button class="spk" data-say="${w}" aria-label="朗读 ${w}" tabindex="-1">🔊</button>
      <div class="art n${n}">${art ? em.map((e) => `<span>${e}</span>`).join("") : ""}</div>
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
    const frag = document.createDocumentFragment();
    deck.forEach(({ card }) => frag.appendChild(cardEl(card)));
    g.appendChild(frag);
    g.addEventListener("click", (e) => {
      if (e.target.closest(".spk")) return;
      const el = e.target.closest(".card");
      if (el) flip(el, deck[[...g.children].indexOf(el)].card);
    });
    stage.replaceChildren(g);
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
