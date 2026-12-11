/* 水墨剪影图案库：每个图案画在 100×100 的方框里，用代码（SVG）绘制。
 * 想改某个图案，直接改这里的 SVG；想增加新图案，加一项并在 tools/motif_map.py 里指定哪些字词用它。
 * 颜色：墨 INK、朱砂 RED、赭石 OCHRE、青玉 JADE；浅色“留白”用 PAPER。 */
(() => {
  const INK = "#2b2622", RED = "#b8412c", OCHRE = "#b38b3a", JADE = "#5b8c7a", PAPER = "#f6efdd";
  const S = (w = 2.6, c = INK) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

  const cloudShape = `<circle cx="34" cy="58" r="15"/><circle cx="54" cy="46" r="20"/><circle cx="76" cy="57" r="15"/><rect x="24" y="56" width="62" height="17" rx="8.5"/>`;
  const bird = `<path d="M8 38 C26 26 40 36 50 50 C60 36 74 24 94 34 C76 38 64 48 56 62 L62 82 L50 68 L38 82 L44 62 C36 48 22 40 8 38Z"/>`;
  const legs = (xs, y0, y1) => xs.map((x) => `<path d="M${x} ${y0} L${x - 1} ${y1}" ${S(5)}/>`).join("");

  const M = {
    /* ---- 山水天象 ---- */
    mountain: `<path d="M-6 88 L18 48 L28 60 L50 14 L72 56 L82 44 L106 88Z"/><path d="M-6 88 L14 66 L34 78 L56 58 L80 76 L106 62 L106 92 L-6 92Z" opacity=".45"/>`,
    rock: `<path d="M6 90 L14 58 L32 42 L50 50 L60 34 L82 54 L94 90Z"/><path d="M52 90 L56 72 L70 64 L90 90Z" fill="${PAPER}" opacity=".22"/>`,
    water: `<g ${S(2.8)}><path d="M4 36 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0"/><path d="M10 54 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0" opacity=".75"/><path d="M2 72 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" opacity=".5"/></g>`,
    wave: `<path d="M-4 82 C8 44 40 18 66 30 C46 32 40 50 54 58 C66 64 82 56 84 40 C96 52 96 72 106 82Z"/><path d="M-4 90 q12 -8 26 0 t26 0 t26 0 t26 0" ${S(2.6)} opacity=".6"/>`,
    cloud: `<g opacity=".85">${cloudShape}</g><path d="M20 82 q10 -6 22 0 t22 0 t22 0" ${S(2.4)} opacity=".4"/>`,
    rain: `<g transform="translate(0 -14) scale(.95 .95)" opacity=".85">${cloudShape}</g><g ${S(2.8)}><path d="M30 68 l-6 16 M46 72 l-6 16 M62 68 l-6 16 M78 72 l-6 16"/></g>`,
    snow: `<g ${S(2.6)}><path d="M50 16 V84 M21 33 L79 67 M21 67 L79 33"/><path d="M42 22 L50 30 L58 22 M42 78 L50 70 L58 78 M24 44 L34 42 L32 34 M76 56 L66 58 L68 66"/></g><circle cx="16" cy="18" r="3"/><circle cx="86" cy="24" r="2.4"/><circle cx="84" cy="82" r="3"/><circle cx="14" cy="80" r="2.4"/>`,
    wind: `<g ${S(2.8)}><path d="M8 36 H60 c10 0 13 -13 4 -15 c-6 -1 -9 6 -4 9"/><path d="M8 54 H78 c13 0 15 15 4 17 c-7 1 -10 -8 -4 -10"/><path d="M18 72 H50 c8 0 9 9 3 10"/></g>`,
    sun: `<circle cx="50" cy="50" r="27" fill="${RED}" opacity=".88"/>`,
    moon: `<circle cx="50" cy="50" r="28" fill="${INK}" opacity=".1"/><circle cx="50" cy="50" r="28" ${S(2)} opacity=".8"/>`,
    star: `<path d="M50 14 l5 15 16 0 -13 9 5 15 -13 -9 -13 9 5 -15 -13 -9 16 0z"/><path d="M20 62 l3 8 8 0 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 0z" opacity=".7"/><path d="M78 56 l2.5 7 7 0 -5.5 4 2 7 -6 -4 -6 4 2 -7 -5.5 -4 7 0z" opacity=".7"/>`,
    rainbow: `<g ${S(7)}><path d="M8 80 A42 42 0 0 1 92 80" stroke="${RED}" opacity=".8"/><path d="M17 80 A33 33 0 0 1 83 80" stroke="${OCHRE}" opacity=".8"/><path d="M26 80 A24 24 0 0 1 74 80" stroke="${JADE}" opacity=".8"/></g>`,
    bolt: `<path d="M58 6 L26 54 H46 L38 94 L76 40 H54Z"/>`,
    fire: `<path d="M50 6 C60 28 80 40 76 64 C74 82 58 92 50 92 C42 92 26 82 26 62 C26 46 40 40 40 26 C46 32 48 20 50 6Z" fill="${RED}" opacity=".9"/><path d="M50 50 C56 62 62 66 58 78 C56 86 44 86 42 76 C40 66 48 62 50 50Z" fill="${PAPER}" opacity=".45"/>`,
    mist: `<g opacity=".28"><path d="M0 40 Q25 30 50 40 T100 40 V52 Q75 62 50 52 T0 52Z"/><path d="M0 66 Q25 56 50 66 T100 66 V76 Q75 86 50 76 T0 76Z" opacity=".7"/></g>`,

    /* ---- 草木花果 ---- */
    bamboo: `<g ${S(3.6)}><path d="M36 100 V6"/><path d="M60 100 V20"/></g><g ${S(2)}><path d="M31 72 h10 M31 44 h10 M55 82 h10 M55 52 h10"/></g><path d="M36 38 q20 -2 32 -16 q-20 0 -32 16z M60 56 q-20 -4 -32 -20 q20 2 32 20z M36 70 q18 2 30 16 q-20 0 -30 -16z M60 34 q16 -2 28 -14 q-18 -2 -28 14z"/>`,
    pine: `<path d="M48 100 C54 72 42 52 50 18" ${S(4.5)}/><path d="M22 36 q28 -26 58 0 q-30 -7 -58 0z M12 56 q36 -28 70 0 q-36 -8 -70 0z M26 74 q24 -22 52 0 q-26 -6 -52 0z"/>`,
    willow: `<path d="M30 100 C32 72 40 52 50 30" ${S(4.5)}/><g ${S(2)}><path d="M50 30 q-34 -4 -38 44 M50 30 q-22 2 -26 48 M50 30 q-10 6 -12 54 M50 30 q10 4 10 56 M50 30 q24 0 30 50 M50 30 q36 -6 42 40"/></g>`,
    blossom: `<path d="M-2 92 C24 82 40 60 70 50 S90 26 102 8" ${S(3.4)}/><path d="M40 64 C44 52 40 44 34 38 M66 52 C70 64 78 70 86 72" ${S(2.2)}/><g fill="${RED}" opacity=".85"><circle cx="30" cy="76" r="4.6"/><circle cx="48" cy="62" r="4.6"/><circle cx="34" cy="38" r="4.2"/><circle cx="64" cy="52" r="4.8"/><circle cx="86" cy="72" r="4.2"/><circle cx="80" cy="36" r="4.6"/><circle cx="94" cy="20" r="4"/></g>`,
    flower: `<path d="M50 56 C48 72 52 84 50 100" ${S(3)}/><g fill="${RED}" opacity=".85"><circle cx="50" cy="26" r="12"/><circle cx="64" cy="37" r="12"/><circle cx="59" cy="53" r="12"/><circle cx="41" cy="53" r="12"/><circle cx="36" cy="37" r="12"/></g><circle cx="50" cy="42" r="6" fill="${OCHRE}"/>`,
    lotus: `<ellipse cx="30" cy="76" rx="26" ry="9" opacity=".8"/><path d="M30 76 C34 86 30 94 32 100" ${S(2.8)}/><path d="M66 82 C56 62 58 44 66 34 C74 44 76 62 66 82Z" fill="${RED}" opacity=".7"/><path d="M66 82 C50 72 46 56 52 46 C60 52 66 66 66 82Z" fill="${RED}" opacity=".55"/><path d="M66 82 C82 72 86 56 80 46 C72 52 66 66 66 82Z" fill="${RED}" opacity=".55"/><path d="M66 82 V100" ${S(2.8)}/>`,
    grass: `<g ${S(2.8)}><path d="M20 98 q2 -34 -12 -54 M30 98 q0 -42 8 -66 M42 98 q4 -34 24 -48 M54 98 q-2 -30 -18 -48 M66 98 q2 -40 -4 -62 M78 98 q-2 -26 14 -42"/></g>`,
    wheat: `<path d="M50 98 V28" ${S(2.6)}/><g><ellipse cx="42" cy="34" rx="4.5" ry="10" transform="rotate(-22 42 34)"/><ellipse cx="58" cy="34" rx="4.5" ry="10" transform="rotate(22 58 34)"/><ellipse cx="42" cy="50" rx="4.5" ry="10" transform="rotate(-22 42 50)"/><ellipse cx="58" cy="50" rx="4.5" ry="10" transform="rotate(22 58 50)"/><ellipse cx="42" cy="66" rx="4.5" ry="10" transform="rotate(-22 42 66)"/><ellipse cx="58" cy="66" rx="4.5" ry="10" transform="rotate(22 58 66)"/><ellipse cx="50" cy="20" rx="4.2" ry="10"/></g>`,
    leaf: `<path d="M18 82 C18 42 48 20 82 18 C82 60 52 82 18 82Z"/><path d="M18 82 L66 34" ${S(1.8, PAPER)}/><path d="M60 92 C60 76 70 66 86 64 C86 80 76 90 60 92Z" opacity=".6"/>`,
    fruit: `<path d="M50 30 C18 26 12 64 36 82 C44 88 56 88 64 82 C88 64 82 26 50 30Z" fill="${RED}" opacity=".82"/><path d="M50 30 q12 -16 26 -12 q-8 14 -26 12z"/><path d="M50 30 V20" ${S(2.6)}/>`,
    tree: `<g opacity=".85"><circle cx="36" cy="38" r="20"/><circle cx="62" cy="34" r="23"/><circle cx="50" cy="56" r="21"/></g><path d="M48 72 L46 100 M52 72 L56 100" ${S(5)}/>`,

    /* ---- 鸟兽虫鱼 ---- */
    bird: bird,
    goose: `<g ${S(2.8)}><path d="M44 18 q5 -7 10 0 q5 -7 10 0"/><path d="M26 34 q5 -7 10 0 q5 -7 10 0"/><path d="M62 34 q5 -7 10 0 q5 -7 10 0"/><path d="M8 50 q5 -7 10 0 q5 -7 10 0"/><path d="M80 50 q5 -7 10 0 q5 -7 10 0"/></g>`,
    crane: `<ellipse cx="50" cy="52" rx="21" ry="12" transform="rotate(-14 50 52)"/><path d="M34 48 L6 62 L32 58Z"/><path d="M64 46 C74 30 66 18 76 12" ${S(4)}/><circle cx="77" cy="12" r="4"/><path d="M80 12 L95 16" ${S(2)}/><circle cx="77" cy="10" r="1.6" fill="${RED}"/>${legs([46, 54], 62, 94)}`,
    peacock: `<g transform="translate(50 74)" opacity=".8"><ellipse cx="0" cy="-34" rx="6" ry="30" transform="rotate(-66)"/><ellipse cx="0" cy="-34" rx="6" ry="30" transform="rotate(-44)"/><ellipse cx="0" cy="-34" rx="6" ry="30" transform="rotate(-22)"/><ellipse cx="0" cy="-34" rx="6" ry="30"/><ellipse cx="0" cy="-34" rx="6" ry="30" transform="rotate(22)"/><ellipse cx="0" cy="-34" rx="6" ry="30" transform="rotate(44)"/><ellipse cx="0" cy="-34" rx="6" ry="30" transform="rotate(66)"/></g><g fill="${JADE}"><ellipse cx="50" cy="74" rx="9" ry="14"/><circle cx="50" cy="55" r="5.5"/></g>`,
    fish: `<path d="M10 50 C26 26 58 26 74 50 C58 74 26 74 10 50Z"/><path d="M72 50 L94 32 L88 50 L94 68Z"/><path d="M40 30 L52 18 L58 32Z" opacity=".7"/><circle cx="24" cy="46" r="2.6" fill="${PAPER}"/>`,
    butterfly: `<path d="M50 50 C30 12 6 22 12 46 C14 58 36 58 50 50Z"/><path d="M50 50 C70 12 94 22 88 46 C86 58 64 58 50 50Z"/><path d="M50 50 C30 58 18 82 34 84 C44 84 50 68 50 50Z" opacity=".85"/><path d="M50 50 C70 58 82 82 66 84 C56 84 50 68 50 50Z" opacity=".85"/><path d="M50 40 V72 M50 40 q-6 -12 -12 -14 M50 40 q6 -12 12 -14" ${S(2.2)}/>`,
    insect: `<ellipse cx="46" cy="58" rx="26" ry="9"/><circle cx="76" cy="54" r="6.5"/><path d="M36 54 C30 30 58 26 64 52Z" opacity=".5"/><path d="M76 50 q6 -14 14 -16 M78 50 q2 -14 8 -20" ${S(2)}/><path d="M30 64 L18 86 M44 66 L40 88 M58 66 L64 88" ${S(2.4)}/>`,
    horse: `<ellipse cx="46" cy="50" rx="26" ry="12"/><path d="M64 46 L76 20 L88 24 L94 38 L82 36 L74 52Z"/><path d="M70 24 L62 40 L74 32Z" opacity=".8"/><path d="M28 54 L22 88 L28 88 L38 60Z"/><path d="M40 58 L38 90 L44 90 L48 62Z"/><path d="M56 58 L64 84 L70 84 L62 54Z"/><path d="M64 56 L76 78 L82 75 L68 50Z"/><path d="M21 46 C8 50 6 66 10 78 C16 66 18 58 26 56Z"/>`,
    beast: `<ellipse cx="50" cy="52" rx="28" ry="14"/><circle cx="82" cy="40" r="11"/><path d="M76 32 L74 20 L84 28Z M88 30 L94 20 L92 34Z"/><path d="M30 60 L26 92 L33 92 L40 66Z"/><path d="M44 64 L44 92 L51 92 L54 66Z"/><path d="M62 64 L66 92 L73 92 L68 62Z"/><path d="M72 58 L80 90 L86 88 L78 54Z"/><path d="M22 46 C8 38 8 22 16 14" ${S(5)}/><g ${S(2, PAPER)}><path d="M36 40 L40 50 M48 38 L52 48 M60 40 L63 50"/></g>`,
    rabbit: `<ellipse cx="46" cy="66" rx="24" ry="17"/><circle cx="68" cy="50" r="11"/><path d="M62 44 C56 20 62 10 68 14 C72 24 72 36 70 44Z"/><path d="M70 44 C72 24 80 18 84 22 C84 32 78 40 76 46Z"/><circle cx="22" cy="68" r="6"/>`,
    dragon: `<path d="M8 82 C24 52 40 94 56 58 C70 28 38 22 58 12" ${S(8)}/><path d="M56 14 L74 6 L88 16 L74 24Z"/><path d="M62 8 L58 -2 M70 6 L74 -4" ${S(2.4)}/><path d="M38 62 l-6 -10 M52 66 l8 -8 M20 70 l-8 -8" ${S(2.4)}/><circle cx="76" cy="14" r="2" fill="${PAPER}"/>`,
    snake: `<path d="M10 74 C26 40 40 96 54 62 C66 34 80 62 88 40" ${S(7)}/><circle cx="89" cy="36" r="6.5"/><path d="M94 34 l6 -3 M94 36 l6 3" ${S(1.8, RED)}/>`,
    turtle: `<path d="M16 66 C18 30 80 30 84 66Z"/><circle cx="90" cy="58" r="7.5"/><path d="M24 66 L18 80 L30 80 L34 66Z M62 66 L66 80 L78 80 L74 66Z"/><path d="M16 66 L6 70 L16 70Z"/><g ${S(1.8, PAPER)}><path d="M34 40 L40 66 M50 36 V66 M66 40 L60 66 M26 56 H78"/></g>`,

    /* ---- 建筑人物器物 ---- */
    pavilion: `<path d="M6 34 Q30 38 42 22 L50 10 L58 22 Q70 38 94 34 Q78 46 50 46 Q22 46 6 34Z"/><rect x="30" y="46" width="40" height="22" opacity=".9"/><path d="M38 46 V68 M50 46 V68 M62 46 V68" ${S(2, PAPER)}/><path d="M0 66 Q24 70 36 58 L64 58 Q76 70 100 66 Q82 80 50 80 Q18 80 0 66Z"/><rect x="18" y="80" width="64" height="8"/>`,
    house: `<path d="M6 52 L50 20 L94 52Z"/><rect x="20" y="50" width="60" height="38"/><rect x="42" y="62" width="16" height="26" fill="${PAPER}" opacity=".6"/><path d="M0 90 H100" ${S(2.4)}/>`,
    bridge: `<path d="M-2 50 Q50 24 102 50 V72 H90 A16 18 0 0 0 58 72 H42 A16 18 0 0 0 10 72 H-2Z"/><path d="M0 84 q12 -7 25 0 t25 0 t25 0 t25 0" ${S(2.4)} opacity=".5"/>`,
    boat: `<path d="M8 66 Q50 92 92 66Z"/><path d="M50 62 V10" ${S(2.8)}/><path d="M54 14 L82 58 L54 58Z" opacity=".75"/><path d="M0 88 q12 -7 25 0 t25 0 t25 0 t25 0" ${S(2.4)} opacity=".5"/>`,
    fisher: `<path d="M50 14 L72 34 L28 34Z"/><path d="M36 38 Q50 32 64 38 L72 92 L28 92Z"/><path d="M76 20 L84 94" ${S(2.6)}/><path d="M84 30 Q92 60 80 70" ${S(1.6)} opacity=".7"/>`,
    figure: `<circle cx="50" cy="22" r="11"/><path d="M34 38 Q50 30 66 38 L74 92 L26 92Z"/><path d="M34 46 L20 70 M66 46 L80 70" ${S(5)}/>`,
    robe: `<path d="M38 12 Q50 6 62 12 L58 30 L84 44 L74 94 L26 94 L16 44 L42 30Z"/><path d="M50 30 V94" ${S(2, PAPER)}/>`,
    sword: `<g transform="rotate(24 50 50)"><path d="M50 2 L55 62 L45 62Z"/><rect x="33" y="62" width="34" height="5.5" rx="2.5"/><rect x="46.5" y="67" width="7" height="22"/><circle cx="50" cy="92" r="4.5" fill="${RED}"/><path d="M50 62 V50" ${S(1.6, PAPER)}/></g>`,
    bow: `<path d="M70 6 C16 30 16 70 70 94" ${S(4)}/><path d="M70 6 V94" ${S(1.4)}/><path d="M18 50 H92" ${S(2.4)}/><path d="M92 50 l-10 -5 v10z"/><path d="M22 50 l-6 -6 M22 50 l-6 6" ${S(2)}/>`,
    drum: `<path d="M20 32 V68 A30 11 0 0 0 80 68 V32Z" fill="${RED}" opacity=".88"/><ellipse cx="50" cy="32" rx="30" ry="11"/><ellipse cx="50" cy="32" rx="25" ry="8" fill="${PAPER}" opacity=".35"/><g fill="${PAPER}" opacity=".7"><circle cx="30" cy="50" r="2"/><circle cx="50" cy="55" r="2"/><circle cx="70" cy="50" r="2"/></g>`,
    bell: `<path d="M26 78 Q28 40 50 30 Q72 40 74 78Z"/><rect x="22" y="78" width="56" height="7" rx="3.5"/><circle cx="50" cy="24" r="5"/><path d="M50 6 V20" ${S(2.4)}/><circle cx="50" cy="92" r="3.6" fill="${RED}"/>`,
    qin: `<path d="M6 40 L94 32 L96 54 L6 62Z"/><g ${S(1.4, PAPER)}><path d="M14 47 L90 41 M14 51 L90 45 M14 55 L90 49"/></g><circle cx="88" cy="34" r="2" fill="${RED}"/><path d="M12 62 L8 78 M86 54 L90 70" ${S(3)}/>`,
    book: `<path d="M8 24 Q30 16 50 28 Q70 16 92 24 V74 Q70 66 50 78 Q30 66 8 74Z"/><path d="M50 28 V78" ${S(1.8, PAPER)}/><g ${S(1.4, PAPER)}><path d="M16 38 Q30 33 42 40 M16 48 Q30 43 42 50 M58 40 Q70 33 84 38 M58 50 Q70 43 84 48"/></g>`,
    scroll: `<rect x="10" y="30" width="80" height="40" fill="${PAPER}" stroke="${INK}" stroke-width="2.6"/><rect x="4" y="26" width="9" height="48" rx="4.5"/><rect x="87" y="26" width="9" height="48" rx="4.5"/><g ${S(2)} opacity=".7"><path d="M22 42 H78 M22 52 H70 M22 62 H74"/></g>`,
    brush: `<g transform="rotate(28 50 50)"><rect x="46" y="2" width="8" height="58" rx="3.5"/><path d="M44 62 Q50 98 56 62Z"/><rect x="44" y="58" width="12" height="5" fill="${RED}"/></g>`,
    wine: `<path d="M36 22 H58 Q60 30 66 38 Q78 58 64 86 H30 Q16 58 28 38 Q34 30 36 22Z"/><rect x="34" y="14" width="26" height="9" rx="3" fill="${RED}"/><path d="M26 56 H68" ${S(2, PAPER)}/>`,
    teapot: `<path d="M26 40 Q50 28 74 40 Q82 70 66 80 H34 Q18 70 26 40Z"/><path d="M74 48 L94 36 L92 46 L76 60Z"/><path d="M26 48 Q8 46 10 62 Q12 72 28 70" ${S(4)}/><ellipse cx="50" cy="30" rx="12" ry="5"/><circle cx="50" cy="24" r="3.4"/>`,
    lantern: `<ellipse cx="50" cy="52" rx="22" ry="27" fill="${RED}" opacity=".88"/><g ${S(1.6, PAPER)} opacity=".6"><path d="M50 25 V79 M36 28 Q30 52 36 76 M64 28 Q70 52 64 76"/></g><rect x="38" y="20" width="24" height="6" rx="2"/><rect x="38" y="78" width="24" height="6" rx="2"/><path d="M50 84 V98 M44 84 V94 M56 84 V94" ${S(2)}/><path d="M50 6 V20" ${S(2)}/>`,
    window: `<rect x="18" y="14" width="64" height="72" ${S(5)}/><path d="M18 50 H82 M50 14 V86" ${S(2.6)}/><path d="M50 24 L72 50 L50 76 L28 50Z" ${S(2.4)}/><circle cx="50" cy="50" r="4"/>`,
    coin: `<circle cx="50" cy="50" r="32" fill="${OCHRE}" opacity=".92"/><circle cx="50" cy="50" r="32" ${S(2)}/><rect x="41" y="41" width="18" height="18" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`,
    jade: `<circle cx="50" cy="50" r="30" ${S(13, JADE)} opacity=".85"/><circle cx="50" cy="50" r="36.5" ${S(1.6)}/><circle cx="50" cy="50" r="23.5" ${S(1.6)}/>`,
    chess: `<g ${S(2)}><path d="M18 18 H82 M18 38 H82 M18 58 H82 M18 78 H82 M18 18 V78 M38 18 V78 M58 18 V78 M82 18 V78"/></g><circle cx="38" cy="38" r="8"/><circle cx="58" cy="58" r="8"/><circle cx="58" cy="38" r="8" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><circle cx="38" cy="58" r="8" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`,
    flag: `<path d="M26 4 V96" ${S(3.6)}/><path d="M28 10 H84 L70 28 L84 46 H28Z" fill="${RED}" opacity=".88"/>`,
    net: `<g ${S(2)}><path d="M8 8 L92 92 M30 8 L92 70 M52 8 L92 48 M8 30 L70 92 M8 52 L48 92 M92 8 L8 92 M70 8 L8 70 M48 8 L8 48 M92 30 L30 92 M92 52 L52 92"/></g>`,
    eye: `<path d="M6 50 Q50 12 94 50 Q50 88 6 50Z"/><circle cx="50" cy="50" r="16" fill="${PAPER}"/><circle cx="50" cy="50" r="9"/>`,
    path: `<path d="M46 98 C74 80 20 66 50 50 C70 38 46 30 54 14" ${S(11)} opacity=".6"/>`,
    cart: `<path d="M18 30 Q50 14 82 30 V44 H18Z"/><rect x="14" y="44" width="72" height="12"/><circle cx="32" cy="72" r="15" ${S(4.2)}/><circle cx="72" cy="72" r="15" ${S(4.2)}/><path d="M32 57 V87 M17 72 H47 M72 57 V87 M57 72 H87" ${S(1.8)}/>`,
  };

  /* 颜色泼墨：红 紫 白 青 黄 绿 黑 褐 灰 */
  const splash = (c, op = 0.85) =>
    `<g fill="${c}" opacity="${op}"><path d="M50 12 C70 8 90 28 88 50 C92 72 70 92 50 88 C28 92 8 72 12 50 C8 28 30 14 50 12Z"/><circle cx="86" cy="22" r="5"/><circle cx="14" cy="84" r="4"/><circle cx="92" cy="78" r="3"/></g><path d="M20 46 C34 36 66 36 80 46" fill="none" stroke="${PAPER}" stroke-width="2" opacity=".35"/>`;
  Object.assign(M, {
    "splash-red": splash(RED), "splash-purple": splash("#6b4a82"), "splash-white": `<g opacity=".9"><circle cx="50" cy="50" r="34" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/></g>`,
    "splash-blue": splash("#3d6a8f"), "splash-yellow": splash(OCHRE), "splash-green": splash(JADE),
    "splash-black": splash(INK, 0.9), "splash-brown": splash("#7a5a3c"), "splash-grey": splash("#8b8a86", 0.8),
  });

  window.MOTIFS = M;
  window.INK_COLORS = { INK, RED, OCHRE, JADE, PAPER };
})();
