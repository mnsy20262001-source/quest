// アプリが作る算数・数学の問題（スマホの中だけで作る。外には何も送らない）
// 1つの問題 = { q: 問題文(HTML), a: 正しい答え(文字), type: 答えの形, unit: 単位, steps: [ときかた(HTML)], p: 照合用の数 }
(function () {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function red(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return [n / g, d / g]; }
  // 分数の見た目
  function F(n, d) {
    if (d === 1) return String(n);
    var s = n < 0 ? '−' : ''; n = Math.abs(n);
    return s + '<span class="fr"><b>' + n + '</b><b>' + d + '</b></span>';
  }
  function fa(n, d) { var r = red(n, d); return r[1] === 1 ? String(r[0]) : r[0] + '/' + r[1]; } // 答えの文字
  function S(n) { return n < 0 ? '−' + Math.abs(n) : String(n); } // −の表示
  function P(n) { return n < 0 ? '(−' + Math.abs(n) + ')' : '(+' + n + ')'; } // (+3) (−5)
  function dec(intVal, places) { // 整数と小数点の位置から小数の文字を作る（誤差なし）
    var neg = intVal < 0, s = String(Math.abs(intVal));
    if (places > 0) { while (s.length <= places) s = '0' + s; s = s.slice(0, s.length - places) + '.' + s.slice(s.length - places); s = s.replace(/0+$/, '').replace(/\.$/, ''); }
    return (neg ? '-' : '') + s;
  }
  function D(intVal, places) { return dec(intVal, places).replace('-', '−'); }
  // 1次式 ax+b を正しい形の文字に（a=1→x, a=-1→-x, b=0→なし）
  function lin(a, b) {
    var s = '';
    if (a !== 0) s = (a === 1 ? '' : a === -1 ? '-' : String(a)) + 'x';
    if (b !== 0) s += (s ? (b > 0 ? '+' : '-') + Math.abs(b) : String(b));
    return s || '0';
  }
  function linShow(a, b) { return lin(a, b).replace(/-/g, '−'); }
  function cx(n) { return (n === 1 ? '' : n === -1 ? '−' : S(n)) + 'x'; } // 係数つきの x
  function term(n, isX, first) { // 式の中の1つの項（+ / − つき）
    var body = isX ? (Math.abs(n) === 1 ? 'x' : Math.abs(n) + 'x') : String(Math.abs(n));
    if (first) return (n < 0 ? '−' : '') + body;
    return (n < 0 ? ' − ' : ' + ') + body;
  }

  // ===== 図（SVG）=====  ラベルには data-v に数を入れておき、問題文と合っているか自動で確かめる
  var FIG = {
    wrap: function (body, h) { return '<svg class="fig" viewBox="0 0 300 ' + (h || 190) + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; },
    t: function (x, y, v, unit, anchor) { return '<text x="' + x + '" y="' + y + '" data-v="' + v + '" text-anchor="' + (anchor || 'middle') + '" fill="#FFD84D" font-size="15">' + v + unit + '</text>'; },
    ln: function (x1, y1, x2, y2, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (dash ? '#7FB2FF' : '#F4EDD8') + '" stroke-width="' + (dash ? 2 : 3) + '"' + (dash ? ' stroke-dasharray="6 5"' : '') + '/>'; },
    poly: function (pts) { return '<polygon points="' + pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' ') + '" fill="rgba(74,144,226,.18)" stroke="#F4EDD8" stroke-width="3" stroke-linejoin="round"/>'; },
    sq: function (x, y, dir) { return '<polyline points="' + x + ',' + (y - 10) + ' ' + (x + 10 * dir) + ',' + (y - 10) + ' ' + (x + 10 * dir) + ',' + y + '" fill="none" stroke="#7FB2FF" stroke-width="2"/>'; },
    fit: function (w, h, maxW, maxH) { var k = Math.min(maxW / w, maxH / h); return [w * k, h * k]; },
    triangle: function (b, h) {
      var d = FIG.fit(b, h, 210, 120), W = Math.max(d[0], 160), H = Math.max(d[1], 60), x0 = (300 - W) / 2, y0 = 160, ax = x0 + W * 0.7;
      return FIG.wrap(FIG.poly([[x0, y0], [x0 + W, y0], [ax, y0 - H]]) + FIG.ln(ax, y0 - H, ax, y0, true) + FIG.sq(ax, y0, -1) + FIG.t(x0 + W / 2, y0 + 22, b, 'cm') + FIG.t(ax - 7, y0 - H * 0.3, h, 'cm', 'end'));
    },
    para: function (b, h) {
      var d = FIG.fit(b, h, 180, 120), W = Math.max(d[0], 110), H = Math.max(d[1], 60), off = 45, x0 = (300 - W - off) / 2, y0 = 160;
      return FIG.wrap(FIG.poly([[x0, y0], [x0 + W, y0], [x0 + W + off, y0 - H], [x0 + off, y0 - H]]) + FIG.ln(x0 + off, y0 - H, x0 + off, y0, true) + FIG.sq(x0 + off, y0, 1) + FIG.t(x0 + W / 2, y0 + 22, b, 'cm') + FIG.t(x0 + off + 8, y0 - H / 2, h, 'cm', 'start'));
    },
    trap: function (u, l, h) {
      var k = Math.min(210 / l, 120 / h), L = Math.max(l * k, 160), U = Math.max(L * u / l, 50), H = Math.max(h * k, 60), x0 = (300 - L) / 2, y0 = 160, ux = x0 + (L - U) * 0.35, hx = ux + Math.min(U * 0.3, 30);
      return FIG.wrap(FIG.poly([[x0, y0], [x0 + L, y0], [ux + U, y0 - H], [ux, y0 - H]]) + FIG.ln(hx, y0 - H, hx, y0, true) + FIG.sq(hx, y0, 1) + FIG.t(ux + U / 2, y0 - H - 8, u, 'cm') + FIG.t(x0 + L / 2, y0 + 22, l, 'cm') + FIG.t(hx + 8, y0 - H / 2 + 5, h, 'cm', 'start'));
    },
    circle: function (r, isDia) {
      var cx = 150, cy = 92, R0 = 70;
      var body = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R0 + '" fill="rgba(74,144,226,.18)" stroke="#F4EDD8" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#F4EDD8"/>';
      if (isDia) body += FIG.ln(cx - R0, cy, cx + R0, cy) + FIG.t(cx, cy - 8, r * 2, 'cm');
      else body += FIG.ln(cx, cy, cx + R0, cy) + FIG.t(cx + R0 / 2, cy - 8, r, 'cm');
      return FIG.wrap(body);
    },
    cuboid: function (a, b, c) { // a=たて(おく行き) b=横 c=高さ
      var k = Math.min(170 / b, 100 / c), W = Math.max(b * k, 90), H = Math.max(c * k, 50), D = Math.max(Math.min(a * k * 0.5, 60), 25), x0 = 50, y0 = 170;
      var f = [[x0, y0], [x0 + W, y0], [x0 + W, y0 - H], [x0, y0 - H]], dx = D, dy = -D * 0.7;
      var body = FIG.poly(f) + FIG.poly([[x0, y0 - H], [x0 + W, y0 - H], [x0 + W + dx, y0 - H + dy], [x0 + dx, y0 - H + dy]]) + FIG.poly([[x0 + W, y0], [x0 + W + dx, y0 + dy], [x0 + W + dx, y0 - H + dy], [x0 + W, y0 - H]]);
      body += FIG.t(x0 + W / 2, y0 + 18, b, 'cm') + FIG.t(x0 - 6, y0 - H / 2, c, 'cm', 'end') + FIG.t(x0 + W + dx / 2 + 8, y0 + dy / 2 + 12, a, 'cm', 'start');
      return FIG.wrap(body, 200);
    },
    cylinder: function (r, h) {
      var k = Math.min(70 / r, 110 / h), R0 = Math.max(Math.min(r * k, 75), 40), H = Math.max(Math.min(h * k, 105), 55), cx = 150, ry = R0 * 0.3, top = ry + 26;
      var body = '<path d="M' + (cx - R0) + ',' + top + ' L' + (cx - R0) + ',' + (top + H) + ' A' + R0 + ',' + ry + ' 0 0 0 ' + (cx + R0) + ',' + (top + H) + ' L' + (cx + R0) + ',' + top + '" fill="rgba(74,144,226,.18)" stroke="#F4EDD8" stroke-width="3"/>';
      body += '<ellipse cx="' + cx + '" cy="' + top + '" rx="' + R0 + '" ry="' + ry + '" fill="rgba(74,144,226,.3)" stroke="#F4EDD8" stroke-width="3"/><circle cx="' + cx + '" cy="' + top + '" r="3" fill="#F4EDD8"/>';
      body += FIG.ln(cx, top, cx + R0, top) + FIG.t(cx + R0 / 2, top - ry - 6, r, 'cm') + FIG.ln(cx + R0 + 14, top, cx + R0 + 14, top + H, true) + FIG.t(cx + R0 + 20, top + H / 2, h, 'cm', 'start');
      return FIG.wrap(body, 190);
    }
  };

  var G = {};

  // ===== 小学校 =====
  G.frac_mul = { name: '分数のかけ算', grade: '小6', type: 'frac', gen: function () {
    var b = R(2, 9), d = R(2, 9), a = R(1, 9), c = R(1, 9);
    if (a % b === 0 || c % d === 0 || gcd(a, b) !== 1 || gcd(c, d) !== 1) return null;
    var n = a * c, dd = b * d, r = red(n, dd);
    var st = ['分数×分数は、<b>分子どうし・分母どうし</b>をかけるよ。', F(a, b) + ' × ' + F(c, d) + ' = <span class="fr"><b>' + a + '×' + c + '</b><b>' + b + '×' + d + '</b></span> = ' + F(n, dd)];
    if (r[1] !== dd || r[0] !== n) st.push('約分すると ' + F(r[0], r[1]) + '（とちゅうで約分すると計算が楽だよ）');
    return { q: F(a, b) + ' × ' + F(c, d) + ' = ?', a: fa(n, dd), steps: st, p: { k: 'mul', a: a, b: b, c: c, d: d } };
  } };
  G.frac_div = { name: '分数のわり算', grade: '小6', type: 'frac', gen: function () {
    var b = R(2, 9), d = R(2, 9), a = R(1, 9), c = R(1, 9);
    if (a % b === 0 || c % d === 0 || gcd(a, b) !== 1 || gcd(c, d) !== 1 || (a === c && b === d)) return null;
    var n = a * d, dd = b * c, r = red(n, dd);
    var st = ['分数でわるときは、<b>わる数をひっくり返して（逆数にして）かける</b>よ。', F(a, b) + ' ÷ ' + F(c, d) + ' = ' + F(a, b) + ' × ' + F(d, c), '= <span class="fr"><b>' + a + '×' + d + '</b><b>' + b + '×' + c + '</b></span> = ' + F(n, dd)];
    if (r[1] !== dd || r[0] !== n) st.push('約分すると ' + F(r[0], r[1]));
    return { q: F(a, b) + ' ÷ ' + F(c, d) + ' = ?', a: fa(n, dd), steps: st, p: { k: 'div', a: a, b: b, c: c, d: d } };
  } };
  G.frac_add = { name: '分数のたし算・ひき算', grade: '小5', type: 'frac', gen: function () {
    var b = R(2, 9), d = R(2, 9); if (b === d) return null;
    var a = R(1, b - 1), c = R(1, d - 1), plus = Math.random() < 0.5;
    if (gcd(a, b) !== 1 || gcd(c, d) !== 1) return null;
    if (!plus && a * d <= c * b) { var t = a; a = c; c = t; t = b; b = d; d = t; }
    if (!plus && a * d <= c * b) return null;
    var L = lcm(b, d), A = a * (L / b), C = c * (L / d), n = plus ? A + C : A - C;
    var st = ['分母がちがうので、まず<b>通分</b>（分母を同じにする）。' + b + 'と' + d + 'の最小公倍数は ' + L + '。',
      F(a, b) + ' = ' + F(A, L) + '、 ' + F(c, d) + ' = ' + F(C, L),
      F(A, L) + (plus ? ' + ' : ' − ') + F(C, L) + ' = ' + F(n, L)];
    var r = red(n, L); if (r[1] !== L) st.push('約分すると ' + F(r[0], r[1]));
    return { q: F(a, b) + (plus ? ' + ' : ' − ') + F(c, d) + ' = ?', a: fa(n, L), steps: st, p: { k: plus ? 'add' : 'sub', a: a, b: b, c: c, d: d } };
  } };
  G.dec_mul = { name: '小数のかけ算', grade: '小5', type: 'num', gen: function () {
    var x = R(11, 99), y = R(2, 99), px = 1, py = pick([0, 1]);
    if (x % 10 === 0 || (py && y % 10 === 0)) return null;
    var prod = x * y, pl = px + py;
    return { q: D(x, px) + ' × ' + D(y, py) + ' = ?', a: dec(prod, pl),
      steps: ['小数点をとって、整数として計算：' + x + ' × ' + y + ' = ' + prod, 'かけられる数とかける数の、小数点より右のけた数の合計は ' + pl + 'けた。', '答えの小数点を右から' + pl + 'けた動かして ' + D(prod, pl)], p: { k: 'dmul', x: x, px: px, y: y, py: py } };
  } };
  G.dec_div = { name: '小数のわり算', grade: '小5', type: 'num', gen: function () {
    var q = R(2, 60), y = R(2, 19); if (y % 10 === 0) return null; // 答え q（整数）、わる数 y/10
    var x = q * y; // わられる数 x/10
    return { q: D(x, 1) + ' ÷ ' + D(y, 1) + ' = ?', a: String(q),
      steps: ['わる数 ' + D(y, 1) + ' を整数にするため、わる数とわられる数の<b>両方を10倍</b>する。', D(x, 1) + ' ÷ ' + D(y, 1) + ' = ' + x + ' ÷ ' + y, x + ' ÷ ' + y + ' = ' + q], p: { k: 'ddiv', x: x, y: y } };
  } };
  G.percent = { name: '割合・百分率', grade: '小5', type: 'num', gen: function () {
    var v = pick([1, 2, 3]);
    if (v === 1) { var base = pick([200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000]), pc = pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
      var ans = base * pc / 100; if (ans !== Math.floor(ans)) return null;
      return { q: base + '円の' + pc + '%は何円？', a: String(ans), unit: '円', steps: ['<b>くらべる量 = もとにする量 × 割合</b>', pc + '% は 割合で ' + D(pc, 2) + '（100でわる）', base + ' × ' + D(pc, 2) + ' = ' + ans + '（円）'], p: { k: 'p1', base: base, pc: pc } }; }
    if (v === 2) { var all = pick([20, 25, 40, 50, 80, 200]), part = R(1, all - 1), pc2 = part * 100 / all;
      if (pc2 !== Math.floor(pc2)) return null;
      return { q: all + '人のうち' + part + '人がサッカー部です。サッカー部は全体の何%？', a: String(pc2), unit: '%', steps: ['<b>割合 = くらべる量 ÷ もとにする量</b>', part + ' ÷ ' + all + ' = ' + D(pc2, 2), '百分率にするには100倍して ' + pc2 + '%'], p: { k: 'p2', all: all, part: part } }; }
    var pc3 = pick([10, 20, 25, 40, 50, 75]), base3 = R(2, 40) * 4, cmp = base3 * pc3 / 100;
    if (cmp !== Math.floor(cmp)) return null;
    return { q: 'ある数の' + pc3 + '%が ' + cmp + ' です。ある数は？', a: String(base3), steps: ['<b>もとにする量 = くらべる量 ÷ 割合</b>', pc3 + '% は ' + D(pc3, 2), cmp + ' ÷ ' + D(pc3, 2) + ' = ' + base3], p: { k: 'p3', pc: pc3, cmp: cmp } };
  } };
  G.speed = { name: '速さ', grade: '小5', type: 'num', gen: function () {
    var v = pick([1, 2, 3]), sp = pick([4, 5, 6, 12, 15, 40, 45, 50, 60, 80]), h = R(2, 6), dist = sp * h;
    if (v === 1) return { q: '時速' + sp + 'kmで' + h + '時間進むと、道のりは何km？', a: String(dist), unit: 'km', steps: ['<b>道のり = 速さ × 時間</b>', sp + ' × ' + h + ' = ' + dist + '（km）'], p: { k: 's1', sp: sp, h: h } };
    if (v === 2) return { q: dist + 'kmを' + h + '時間で進みました。時速は何km？', a: String(sp), unit: 'km', steps: ['<b>速さ = 道のり ÷ 時間</b>', dist + ' ÷ ' + h + ' = ' + sp + '（時速' + sp + 'km）'], p: { k: 's2', dist: dist, h: h } };
    return { q: dist + 'kmの道のりを時速' + sp + 'kmで進むと、何時間かかる？', a: String(h), unit: '時間', steps: ['<b>時間 = 道のり ÷ 速さ</b>', dist + ' ÷ ' + sp + ' = ' + h + '（時間）'], p: { k: 's3', dist: dist, sp: sp } };
  } };
  G.ratio = { name: '比', grade: '小6', type: 'mix', gen: function () {
    var v = pick([1, 2]);
    if (v === 1) { var a = R(1, 9), b = R(1, 9); if (gcd(a, b) !== 1 || a === b) return null; var k = R(2, 9);
      return { q: (a * k) + ' : ' + (b * k) + ' をいちばん簡単な比にすると？', type: 'ratio', a: a + ':' + b, steps: ['両方を同じ数でわっても比は変わらない。', (a * k) + 'と' + (b * k) + 'の最大公約数は ' + k, (a * k) + '÷' + k + ' : ' + (b * k) + '÷' + k + ' = ' + a + ' : ' + b], p: { k: 'r1', x: a * k, y: b * k } }; }
    var a2 = R(1, 9), b2 = R(1, 9), k2 = R(2, 9); if (a2 === b2) return null;
    return { q: a2 + ' : ' + b2 + ' = ' + (a2 * k2) + ' : x のとき、x は？', type: 'num', a: String(b2 * k2), steps: [a2 + ' が ' + (a2 * k2) + ' になったので、' + k2 + '倍している。', 'だから x も ' + b2 + ' の ' + k2 + '倍。', b2 + ' × ' + k2 + ' = ' + (b2 * k2)], p: { k: 'r2', a: a2, b: b2, c: a2 * k2 } };
  } };
  G.circle = { name: '円周・円の面積', grade: '小5〜6', type: 'num', gen: function () {
    var r = R(2, 10), v = pick([1, 2]);
    if (v === 1) { var area = r * r * 314; return { fig: FIG.circle(r, false), q: '半径' + r + 'cmの円の面積は何cm²？（円周率は3.14）', a: dec(area, 2), unit: 'cm²', steps: ['<b>円の面積 = 半径 × 半径 × 3.14</b>', r + ' × ' + r + ' × 3.14 = ' + (r * r) + ' × 3.14 = ' + D(area, 2)], p: { k: 'c1', r: r } }; }
    var dia = r * 2, len = dia * 314;
    return { fig: FIG.circle(r, true), q: '直径' + dia + 'cmの円の円周は何cm？（円周率は3.14）', a: dec(len, 2), unit: 'cm', steps: ['<b>円周 = 直径 × 3.14</b>', dia + ' × 3.14 = ' + D(len, 2)], p: { k: 'c2', d: dia } };
  } };
  G.area = { name: '三角形・四角形の面積', grade: '小5', type: 'num', gen: function () {
    var v = pick([1, 2, 3]);
    if (v === 1) { var b = R(3, 20), h = R(2, 15); if (b * h % 2) return null; return { fig: FIG.triangle(b, h), q: '底辺' + b + 'cm、高さ' + h + 'cmの三角形の面積は何cm²？', a: String(b * h / 2), unit: 'cm²', steps: ['<b>三角形の面積 = 底辺 × 高さ ÷ 2</b>', b + ' × ' + h + ' ÷ 2 = ' + (b * h / 2)], p: { k: 'a1', b: b, h: h } }; }
    if (v === 2) { var b2 = R(3, 20), h2 = R(2, 15); return { fig: FIG.para(b2, h2), q: '底辺' + b2 + 'cm、高さ' + h2 + 'cmの平行四辺形の面積は何cm²？', a: String(b2 * h2), unit: 'cm²', steps: ['<b>平行四辺形の面積 = 底辺 × 高さ</b>', b2 + ' × ' + h2 + ' = ' + (b2 * h2)], p: { k: 'a2', b: b2, h: h2 } }; }
    var u = R(2, 12), l = R(3, 16), h3 = R(2, 12); if (u >= l || (u + l) * h3 % 2) return null;
    return { fig: FIG.trap(u, l, h3), q: '上底' + u + 'cm、下底' + l + 'cm、高さ' + h3 + 'cmの台形の面積は何cm²？', a: String((u + l) * h3 / 2), unit: 'cm²', steps: ['<b>台形の面積 = (上底 + 下底) × 高さ ÷ 2</b>', '(' + u + ' + ' + l + ') × ' + h3 + ' ÷ 2 = ' + (u + l) + ' × ' + h3 + ' ÷ 2 = ' + ((u + l) * h3 / 2)], p: { k: 'a3', u: u, l: l, h: h3 } };
  } };
  G.volume = { name: '体積', grade: '小5〜6', type: 'num', gen: function () {
    if (Math.random() < 0.5) { var a = R(2, 12), b = R(2, 12), c = R(2, 12); return { fig: FIG.cuboid(a, b, c), q: 'たて' + a + 'cm、横' + b + 'cm、高さ' + c + 'cmの直方体の体積は何cm³？', a: String(a * b * c), unit: 'cm³', steps: ['<b>直方体の体積 = たて × 横 × 高さ</b>', a + ' × ' + b + ' × ' + c + ' = ' + (a * b * c)], p: { k: 'v1', a: a, b: b, c: c } }; }
    var r = R(1, 6), h = R(2, 10), v = r * r * h * 314;
    return { fig: FIG.cylinder(r, h), q: '底面の半径' + r + 'cm、高さ' + h + 'cmの円柱の体積は何cm³？（円周率は3.14）', a: dec(v, 2), unit: 'cm³', steps: ['<b>柱の体積 = 底面積 × 高さ</b>', '底面積 = ' + r + ' × ' + r + ' × 3.14 = ' + D(r * r * 314, 2), D(r * r * 314, 2) + ' × ' + h + ' = ' + D(v, 2)], p: { k: 'v2', r: r, h: h } };
  } };
  G.lcm_gcd = { name: '倍数と約数', grade: '小5', type: 'num', gen: function () {
    var a = R(4, 30), b = R(4, 30); if (a === b) return null;
    if (Math.random() < 0.5) { var L = lcm(a, b); if (L > 120) return null; return { q: a + 'と' + b + 'の最小公倍数は？', a: String(L), steps: lcmSteps(a, b, L), p: { k: 'lcm', a: a, b: b } }; }
    var g = gcd(a, b); if (g === 1) return null;
    return { q: a + 'と' + b + 'の最大公約数は？', a: String(g), steps: gcdSteps(a, b, g), p: { k: 'gcd', a: a, b: b } };
  } };
  // v82：「→ 28」だけでなく、さがす様子を1行ずつ（いっしょにとくで数を入れられるように）
  function lcmSteps(a, b, L) { var big = Math.max(a, b), sm = Math.min(a, b), ms = []; for (var k = big; k <= L; k += big) ms.push(k);
    return ['大きいほうの ' + big + ' の倍数を順に書いて、' + sm + 'でわり切れる最初の数をさがす。', big + ' の倍数：' + ms.join('、') + (ms.length < 2 ? '、…' : ''), L + ' ÷ ' + sm + ' = ' + (L / sm) + '（わり切れる）', '最小公倍数 = ' + L]; }
  function gcdSteps(a, b, g) { var big = Math.max(a, b), sm = Math.min(a, b);
    return ['小さいほうの ' + sm + ' の約数を大きい順にためして、' + big + 'もわり切れる数をさがす。', big + ' ÷ ' + g + ' = ' + (big / g) + '（わり切れる）', sm + ' ÷ ' + g + ' = ' + (sm / g) + '（わり切れる）', '最大公約数 = ' + g]; }
  G.moji = { name: '文字と式（式の値）', grade: '小6', type: 'num', gen: function () {
    var a = R(2, 9), b = R(1, 20), x = R(2, 12), v = pick([1, 2]);
    if (v === 1) return { q: 'x = ' + x + ' のとき、' + a + ' × x + ' + b + ' の値は？', a: String(a * x + b), steps: ['x のところに ' + x + ' を入れる。', a + ' × ' + x + ' + ' + b + ' = ' + (a * x) + ' + ' + b + ' = ' + (a * x + b)], p: { k: 'm1', a: a, b: b, x: x } };
    var tot = a * x + b;
    return { q: '1本 x 円のえんぴつを' + a + '本と、' + b + '円の消しゴムを買ったら ' + tot + '円でした。x は？', a: String(x), unit: '円', steps: ['式にすると ' + a + ' × x + ' + b + ' = ' + tot, a + ' × x = ' + tot + ' − ' + b + ' = ' + (tot - b), 'x = ' + (tot - b) + ' ÷ ' + a + ' = ' + x], p: { k: 'm2', a: a, b: b, tot: tot } };
  } };
  G.prop = { name: '比例と反比例', grade: '小6', type: 'num', gen: function () {
    var k = R(2, 9), x1 = R(2, 6), x2 = R(2, 12); if (x1 === x2) return null;
    if (Math.random() < 0.5) return { q: 'y は x に比例します。x = ' + x1 + ' のとき y = ' + (k * x1) + ' です。x = ' + x2 + ' のとき y は？', a: String(k * x2), steps: ['比例は <b>y = きまった数 × x</b>。', 'きまった数 = ' + (k * x1) + ' ÷ ' + x1 + ' = ' + k, 'y = ' + k + ' × ' + x2 + ' = ' + (k * x2)], p: { k: 'pr', k2: k, x1: x1, y1: k * x1, x2: x2 } };
    var c = x1 * k * x2; // 反比例 xy = c（x2でもわり切れるように）
    return { q: 'y は x に反比例します。x = ' + x1 + ' のとき y = ' + (c / x1) + ' です。x = ' + x2 + ' のとき y は？', a: String(c / x2), steps: ['反比例は <b>x × y = きまった数</b>。', 'きまった数 = ' + x1 + ' × ' + (c / x1) + ' = ' + c, 'y = ' + c + ' ÷ ' + x2 + ' = ' + (c / x2)], p: { k: 'inv', x1: x1, y1: c / x1, x2: x2 } };
  } };
  G.avg = { name: '平均', grade: '小5', type: 'num', gen: function () {
    var n = R(3, 5), arr = [], s = 0; for (var i = 0; i < n; i++) { var v = R(2, 20); arr.push(v); s += v; }
    if (s % n) return null;
    return { q: arr.join('、') + ' の平均は？', a: String(s / n), steps: ['<b>平均 = 合計 ÷ 個数</b>', '合計 = ' + arr.join(' + ') + ' = ' + s, s + ' ÷ ' + n + ' = ' + (s / n)], p: { k: 'avg', arr: arr } };
  } };
  G.case_ = { name: '場合の数', grade: '小6', type: 'num', gen: function () {
    var v = pick([1, 2, 3]);
    if (v === 1) { var n = R(3, 5), f = 1, ex = []; for (var i = n; i >= 1; i--) { f *= i; ex.push(i); } return { q: n + '人が1列にならびます。ならび方は何通り？', a: String(f), unit: '通り', steps: ['1番目は' + n + '通り、2番目は残りの' + (n - 1) + '通り…と考える。', ex.join(' × ') + ' = ' + f], p: { k: 'perm', n: n } }; }
    var m = R(4, 7);
    if (v === 2) return { q: m + '人の中から代表と副代表を1人ずつ選びます。選び方は何通り？', a: String(m * (m - 1)), unit: '通り', steps: ['代表は' + m + '通り、副代表は残りの' + (m - 1) + '通り。', m + ' × ' + (m - 1) + ' = ' + (m * (m - 1))], p: { k: 'p2', n: m } };
    return { q: m + 'チームで、どのチームとも1回ずつ試合をします。試合は全部で何試合？', a: String(m * (m - 1) / 2), unit: '試合', steps: ['相手の選び方は ' + m + ' × ' + (m - 1) + ' = ' + (m * (m - 1)) + ' 通り。', 'でもAとB、BとAは同じ試合なので2でわる。', (m * (m - 1)) + ' ÷ 2 = ' + (m * (m - 1) / 2)], p: { k: 'c2', n: m } };
  } };

  // ===== 中1 =====
  G.seifu_add = { name: '正負の数（たし算・ひき算）', grade: '中1', type: 'num', gen: function () {
    var a = R(-12, 12), b = R(-12, 12); if (!a || !b) return null; var minus = Math.random() < 0.5;
    var ans = minus ? a - b : a + b;
    var st = minus ? ['<b>ひき算は、ひく数の符号を変えてたし算にする</b>。', P(a) + ' − ' + P(b) + ' = ' + P(a) + ' + ' + P(-b)] : ['符号が同じなら絶対値をたして同じ符号、ちがうなら絶対値の差に大きいほうの符号。'];
    st.push('= ' + S(ans));
    return { q: P(a) + (minus ? ' − ' : ' + ') + P(b) + ' = ?', a: String(ans), steps: st, p: { k: minus ? 'sub' : 'add', a: a, b: b } };
  } };
  G.seifu_mul = { name: '正負の数（かけ算・わり算）', grade: '中1', type: 'num', gen: function () {
    var a = R(-9, 9), b = R(-9, 9); if (!a || !b) return null;
    if (Math.random() < 0.5) return { q: P(a) + ' × ' + P(b) + ' = ?', a: String(a * b), steps: ['<b>符号：同じなら＋、ちがえば−</b>', '絶対値をかける：' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b), '答え ' + S(a * b)], p: { k: 'mul', a: a, b: b } };
    var p = a * b;
    return { q: P(p) + ' ÷ ' + P(b) + ' = ?', a: String(a), steps: ['<b>符号：同じなら＋、ちがえば−</b>', '絶対値をわる：' + Math.abs(p) + ' ÷ ' + Math.abs(b) + ' = ' + Math.abs(a), '答え ' + S(a)], p: { k: 'div', a: p, b: b } };
  } };
  G.seifu_pow = { name: '正負の数（累乗・四則）', grade: '中1', type: 'num', gen: function () {
    var v = pick([1, 2, 3]);
    if (v === 1) { var a = R(2, 5), neg = Math.random() < 0.5, ans = neg ? -(a * a) : a * a;
      return { q: (neg ? '−' + a + '²' : '(−' + a + ')²') + ' = ?', a: String(ans), steps: neg ? ['−' + a + '² は「' + a + '² に − がついている」だけ。かっこがないので − は2乗しない。', '−(' + a + ' × ' + a + ') = ' + S(ans)] : ['(−' + a + ')² は (−' + a + ') × (−' + a + ')。', 'マイナス×マイナスはプラス：' + ans], p: { k: neg ? 'negsq' : 'sq', a: a } }; }
    if (v === 2) { var x = R(-9, 9), y = R(-5, 5), z = R(2, 5); if (!y || !x) return null; var ans2 = x - y * z;
      return { q: S(x) + ' − ' + P(y) + ' × ' + z + ' = ?', a: String(ans2), steps: ['<b>かけ算・わり算を先に</b>計算する。', P(y) + ' × ' + z + ' = ' + S(y * z), S(x) + ' − ' + P(y * z) + ' = ' + S(x) + ' + ' + P(-y * z) + ' = ' + S(ans2)], p: { k: 'mix', x: x, y: y, z: z } }; }
    var b = R(2, 4), c = R(-6, 6); if (!c) return null; var ans3 = 2 * (-b) * (-b) + c;
    return { q: '2 × (−' + b + ')² + ' + P(c) + ' = ?', a: String(ans3), steps: ['<b>累乗が先</b>：(−' + b + ')² = ' + (b * b), '次にかけ算：2 × ' + (b * b) + ' = ' + (2 * b * b), '最後にたし算：' + (2 * b * b) + ' + ' + P(c) + ' = ' + S(ans3)], p: { k: 'pw', b: b, c: c } };
  } };
  G.moji_calc = { name: '文字式の計算', grade: '中1', type: 'expr', gen: function () {
    var v = pick([1, 2, 3]);
    if (v === 1) { var a = R(-9, 9), b = R(-9, 9), c = R(-9, 9); if (!a || !b || !c || a + b === 0) return null;
      return { q: term(a, true, true) + term(b, true) + term(c, false) + ' を計算しよう', a: lin(a + b, c), steps: ['<b>x の項どうしをまとめる</b>（数の項はそのまま）。', cx(a) + ' と ' + cx(b) + ' で ' + cx(a + b), '答え ' + linShow(a + b, c)], p: { k: 'e1', a: a, b: b, c: c } }; }
    if (v === 2) { var k = R(-5, 5), p = R(-6, 6), q = R(-9, 9); if (!k || !p || !q || k === 1) return null;
      return { q: S(k) + '(' + term(p, true, true) + term(q, false) + ') を計算しよう', a: lin(k * p, k * q), steps: ['<b>分配法則</b>：かっこの中の1つ1つに ' + S(k) + ' をかける。', P(k) + ' × ' + (p < 0 ? '(' + cx(p) + ')' : cx(p)) + ' = ' + cx(k * p) + '、 ' + P(k) + ' × ' + P(q) + ' = ' + S(k * q), '答え ' + linShow(k * p, k * q)], p: { k: 'e2', k2: k, p: p, q: q } }; }
    var a2 = R(1, 9), b2 = R(-9, 9), c2 = R(1, 9), d2 = R(-9, 9); if (!b2 || !d2 || a2 === c2) return null;
    return { q: '(' + term(a2, true, true) + term(b2, false) + ') − (' + term(c2, true, true) + term(d2, false) + ') を計算しよう', a: lin(a2 - c2, b2 - d2), steps: ['<b>−( ) をはずすときは、中の符号を全部変える</b>。', term(a2, true, true) + term(b2, false) + term(-c2, true) + term(-d2, false), 'x の項：' + cx(a2) + ' − ' + cx(c2).replace('−', '') + ' = ' + cx(a2 - c2).replace(/^0x$/, '0') + '、数の項：' + S(b2) + ' ' + (d2 > 0 ? '− ' + d2 : '+ ' + (-d2)) + ' = ' + S(b2 - d2), '答え ' + linShow(a2 - c2, b2 - d2)], p: { k: 'e3', a: a2, b: b2, c: c2, d: d2 } };
  } };
  G.eq1 = { name: '1次方程式', grade: '中1', type: 'num', gen: function () {
    var x = R(-9, 9), v = pick([1, 2, 3]);
    if (v === 1) { var a = R(2, 9) * pick([1, -1]), b = R(-15, 15); if (!b) return null; var c = a * x + b;
      return { q: term(a, true, true) + term(b, false) + ' = ' + S(c) + '　x は？', a: String(x), steps: ['<b>移項</b>：' + S(b) + ' を右へ（符号を変える）。', cx(a) + ' = ' + S(c) + ' ' + (b > 0 ? '− ' + b : '+ ' + (-b)) + ' = ' + S(c - b), '<b>両辺を ' + S(a) + ' でわる</b>：x = ' + S(c - b) + ' ÷ ' + P(a) + ' = ' + S(x)], p: { k: 'q1', a: a, b: b, c: c } }; }
    if (v === 2) { var a2 = R(2, 9), c2 = R(1, 9); if (a2 === c2) return null; var b2 = R(-12, 12); if (!b2) return null; var d2 = (a2 - c2) * x + b2;
      return { q: term(a2, true, true) + term(b2, false) + ' = ' + term(c2, true, true) + (d2 ? term(d2, false) : '') + '　x は？', a: String(x), steps: ['<b>x の項を左、数を右に移項</b>（符号を変える）。', cx(a2) + ' − ' + cx(c2) + ' = ' + S(d2) + ' ' + (b2 >= 0 ? '− ' + b2 : '+ ' + (-b2)), cx(a2 - c2) + ' = ' + S(d2 - b2)].concat(a2 - c2 === 1 ? [] : ['x = ' + S(d2 - b2) + ' ÷ ' + P(a2 - c2) + ' = ' + S(x)]).concat(a2 - c2 === 1 ? ['x = ' + S(x)] : []), p: { k: 'q2', a: a2, b: b2, c: c2, d: d2 } }; }
    var k = R(2, 5), m = R(-6, 6); if (!m) return null; var r = k * (x + m);
    return { q: k + '(x ' + (m > 0 ? '+ ' + m : '− ' + (-m)) + ') = ' + S(r) + '　x は？', a: String(x), steps: ['<b>かっこをはずす</b>：' + k + 'x ' + (k * m > 0 ? '+ ' + k * m : '− ' + (-k * m)) + ' = ' + S(r), '移項：' + k + 'x = ' + S(r) + ' ' + (k * m > 0 ? '− ' + k * m : '+ ' + (-k * m)) + ' = ' + S(r - k * m), 'x = ' + S(r - k * m) + ' ÷ ' + k + ' = ' + S(x)], p: { k: 'q3', k2: k, m: m, r: r } };
  } };
  G.prop_jr = { name: '比例・反比例（中1）', grade: '中1', type: 'num', gen: function () {
    var a = R(-6, 6), x1 = R(-5, 5), x2 = R(-6, 6); if (!a || !x1 || !x2 || x1 === x2) return null;
    if (Math.random() < 0.5) return { q: 'y は x に比例し、x = ' + S(x1) + ' のとき y = ' + S(a * x1) + ' です。比例定数は？', a: String(a), steps: ['比例の式は <b>y = ax</b>（a が比例定数）。', S(a * x1) + ' = a × ' + P(x1), 'a = ' + S(a * x1) + ' ÷ ' + P(x1) + ' = ' + S(a)], p: { k: 'pa', x1: x1, y1: a * x1 } };
    var c = a * x1 * x2; // 反比例 y = c/x、x1 と x2 どちらでもわり切れる
    return { q: 'y は x に反比例し、x = ' + S(x1) + ' のとき y = ' + S(c / x1) + ' です。x = ' + S(x2) + ' のとき y は？', a: String(c / x2), steps: ['反比例の式は <b>y = a/x</b>（xy = a）。', 'a = ' + P(x1) + ' × ' + P(c / x1) + ' = ' + S(c), 'y = ' + S(c) + ' ÷ ' + P(x2) + ' = ' + S(c / x2)], p: { k: 'ia', x1: x1, y1: c / x1, x2: x2 } };
  } };

  var GROUPS = [
    { name: '小学校', subj: 'math', ids: ['frac_add', 'frac_mul', 'frac_div', 'dec_mul', 'dec_div', 'lcm_gcd', 'avg', 'percent', 'area', 'circle', 'volume', 'speed', 'ratio', 'moji', 'prop', 'case_'] },
    { name: '中1', subj: 'math', ids: ['seifu_add', 'seifu_mul', 'seifu_pow', 'moji_calc', 'eq1', 'prop_jr'] }
  ];
  // 教材の項目名 → 問題の種類
  var MAP = [
    [/分数のかけ算とわり算|分数のかけ算|分数のわり算/, ['frac_mul', 'frac_div']],
    [/分数の大きさとたし算|分数のたし算|分数のひき算|いろいろな分数/, ['frac_add']],
    [/小数のかけ算とわり算|小数のかけ算|小数のわり算/, ['dec_mul', 'dec_div']],
    [/百分率|割合/, ['percent']],
    [/速さ/, ['speed']],
    [/比とその利用|比の値|比を/, ['ratio']],
    [/円周|円の面積/, ['circle']],
    [/四角形と三角形の面積|三角形の面積|面積の表し方/, ['area']],
    [/体積/, ['volume']],
    [/倍数|約数/, ['lcm_gcd']],
    [/文字式の計算|式の計算/, ['moji_calc']],
    [/文字を使った式|文字と式/, ['moji']],
    [/方程式/, ['eq1']],
    [/反対語/, ['jp_anto']],
    [/正負|正の数|負の数/, ['seifu_add', 'seifu_mul', 'seifu_pow']],
    [/比例と反比例|比例|反比例/, ['prop']],
    [/平均|データの調べ方/, ['avg']],
    [/場合の数/, ['case_']]
  ];
  function skillsFor(title) {
    for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(title)) {
      var ids = MAP[i][1];
      if (ids[0] === 'prop' && /中1|中学|数学/.test(title)) return ['prop_jr'];
      return ids;
    }
    return [];
  }

  // ヒント（考え方）：答えは書かない。この問題の数を使って「最初に何をするか」だけ
  function hint(p) {
    var v = p.p || {}, k = p.id + ':' + v.k, mx, mn;
    switch (k) {
      case 'frac_add:add': case 'frac_add:sub': return '分母が ' + v.b + ' と ' + v.d + ' でちがうから、このままでは' + (v.k === 'add' ? 'たせない' : 'ひけない') + '。<b>まず通分</b>：' + v.b + ' と ' + v.d + ' の<b>最小公倍数</b>を分母にしよう。';
      case 'frac_mul:mul': return '<b>分子は分子どうし、分母は分母どうし</b>をかける。かける前に、分子と分母で約分できる組がないか見ると楽だよ。';
      case 'frac_div:div': return 'わる数 ' + F(v.c, v.d) + ' を<b>ひっくり返して ' + F(v.d, v.c) + '</b> にすると、かけ算になるよ。';
      case 'dec_mul:dmul': return '小数点はいったん無視して、<b>整数どうしのかけ算</b>をしよう。最後に、2つの数の小数点より右のけた数を合わせた分だけ、小数点をつける。';
      case 'dec_div:ddiv': return 'わる数が小数だとわりにくい。<b>わる数とわられる数を両方10倍</b>しても答えは同じ。整数のわり算にしよう。';
      case 'lcm_gcd:lcm': mx = Math.max(v.a, v.b); mn = Math.min(v.a, v.b); return '最小公倍数は「どちらでもわり切れる、いちばん小さい数」。' + mx + ' の倍数（' + mx + ' × 1、× 2、× 3…）を順に見て、' + mn + ' でもわり切れるものをさがそう。';
      case 'lcm_gcd:gcd': mx = Math.max(v.a, v.b); mn = Math.min(v.a, v.b); return '最大公約数は「どちらもわり切れる、いちばん大きい数」。' + mn + ' の約数を大きいほうからためして、' + mx + ' もわり切れるかしらべよう。';
      case 'avg:avg': return '<b>平均 = 合計 ÷ 個数</b>。まず全部たして、数がいくつあるか数えよう。';
      case 'percent:p1': return '<b>くらべる量 = もとにする量 × 割合</b>。' + v.pc + '% を小数になおす（100でわる）ところから。';
      case 'percent:p2': return '<b>割合 = くらべる量 ÷ もとにする量</b>。もとにする量は「全体」の ' + v.all + '人。出た割合を100倍すると%になる。';
      case 'percent:p3': return '「ある数」が<b>もとにする量</b>。<b>もとにする量 = くらべる量 ÷ 割合</b>。' + v.pc + '% を小数にしてからわろう。';
      case 'area:a1': return '<b>三角形の面積 = 底辺 × 高さ ÷ 2</b>。最後の「÷2」をわすれやすいよ。';
      case 'area:a2': return '<b>平行四辺形の面積 = 底辺 × 高さ</b>。高さは、底辺に<b>垂直</b>な長さ（点線）だよ。';
      case 'area:a3': return '<b>台形の面積 = (上底 + 下底) × 高さ ÷ 2</b>。まず上底と下底をたそう。';
      case 'circle:c1': return '<b>円の面積 = 半径 × 半径 × 3.14</b>。先に 半径×半径 を計算してから 3.14 をかけると楽。';
      case 'circle:c2': return '<b>円周 = 直径 × 3.14</b>。この問題は直径が書いてあるので、そのまま使えるよ。';
      case 'volume:v1': return '<b>直方体の体積 = たて × 横 × 高さ</b>。3つの数をかけよう。';
      case 'volume:v2': return '<b>円柱の体積 = 底面積 × 高さ</b>。底面は円なので、まず 半径 × 半径 × 3.14 で底面積を出そう。';
      case 'speed:s1': return '<b>道のり = 速さ × 時間</b>。';
      case 'speed:s2': return '<b>速さ = 道のり ÷ 時間</b>。';
      case 'speed:s3': return '<b>時間 = 道のり ÷ 速さ</b>。';
      case 'ratio:r1': return '比は、<b>両方を同じ数でわっても変わらない</b>。' + v.x + ' と ' + v.y + ' の両方をわり切れる、いちばん大きい数（最大公約数）をさがそう。';
      case 'ratio:r2': return '左がわの数どうし（' + v.a + ' と ' + v.c + '）をくらべて、<b>何倍になったか</b>を考えよう。右がわも同じだけ倍になる。';
      case 'moji:m1': return 'x のところに ' + v.x + ' を入れて計算。<b>かけ算を先に</b>してから、たし算。';
      case 'moji:m2': return 'ことばのとおり式にしよう：<b>x × 本数 + 消しゴム = 合計</b>。まず合計から消しゴムの分をひこう。';
      case 'prop:pr': return '比例は <b>y = きまった数 × x</b>。まず、きまった数（y ÷ x）を出そう。';
      case 'prop:inv': return '反比例は <b>x × y = きまった数</b>。まず、きまった数を出そう。';
      case 'case_:perm': return '1番目にならべるのは何通り？ 2番目は残りの人から…と考えて、<b>順にかけ算</b>しよう。';
      case 'case_:p2': return '先に代表を選ぶと、副代表は<b>残りの人</b>から選ぶ。それぞれ何通りかをかけよう。';
      case 'case_:c2': return '1チームが何試合するか考えよう。でも「AとB」と「BとA」は<b>同じ試合</b>。2回数えていないかに注意。';
      case 'seifu_add:add': return '符号が<b>同じ</b>なら、絶対値（−をとった数）をたして同じ符号。<b>ちがう</b>なら、大きいほうから小さいほうをひいて、絶対値が大きいほうの符号。';
      case 'seifu_add:sub': return '<b>ひき算は、ひく数の符号を変えてたし算</b>にしよう。' + P(v.b) + ' をひく → ' + P(-v.b) + ' をたす。';
      case 'seifu_mul:mul': case 'seifu_mul:div': return '<b>先に符号を決めよう</b>：符号が同じなら＋、ちがえば−。そのあと、−をとった数どうしで計算。';
      case 'seifu_pow:negsq': case 'seifu_pow:sq': return '<b>かっこがあるか、ないか</b>をよく見よう。(−' + v.a + ')² は (−' + v.a + ')×(−' + v.a + ')、−' + v.a + '² は ' + v.a + '×' + v.a + ' に − がつくだけ。';
      case 'seifu_pow:mix': return '<b>かけ算が先</b>、ひき算はあと。' + P(v.y) + ' × ' + v.z + ' から計算しよう。';
      case 'seifu_pow:pw': return '計算の順番は <b>累乗（²）→ かけ算 → たし算</b>。まず (−' + v.b + ')² から。';
      case 'moji_calc:e1': return '<b>x の項どうし</b>をまとめよう。数だけの項はそのまま残る。';
      case 'moji_calc:e2': return '<b>分配法則</b>：かっこの中の<b>両方</b>に ' + S(v.k2) + ' をかける。符号に気をつけて。';
      case 'moji_calc:e3': return '<b>−( ) をはずすと、中の符号が全部変わる</b>。2つ目のかっこの中の＋と−を入れかえてから、まとめよう。';
      case 'eq1:q1': return 'ゴールは「x = 数」。数の項を右へ<b>移項</b>（符号が変わる）してから、両辺を x の前の数でわろう。';
      case 'eq1:q2': return '<b>x の項は左へ、数は右へ</b>移項しよう（移すと符号が変わる）。';
      case 'eq1:q3': return 'まず<b>かっこをはずそう</b>（' + v.k2 + ' をかっこの中の両方にかける）。両辺を ' + v.k2 + ' でわってもOK。';
      case 'prop_jr:pa': return '比例の式は <b>y = ax</b>。a = y ÷ x で出せる。符号に注意。';
      case 'prop_jr:ia': return '反比例の式は <b>xy = a</b>。まず x × y で a を出そう。';
    }
    return '公式を思い出して、問題の数を当てはめてみよう。';
  }

  // 4択の「この問題だけのヒント」：解説から答えをかくして使う。使えないときは答えの最初の字だけ教える
  var EN_HEAD = [['How old', '何さい'], ['How much', 'いくら'], ['How many', 'いくつ'], ['How was', 'どうだった'], ['How are', '元気？'], ["How's", 'どう'], ['What time', '何時'], ['What day', '何曜日'], ['What sport', '何のスポーツ'], ['What subject', '何の教科'], ["What's", '何'], ['What', '何'], ['Where', 'どこ'], ['When', 'いつ'], ['Who', 'だれ'], ['Can you', '〜できる？'], ['Do you', '〜する？'], ['I want to', '〜したい'], ['I went', '行った（過去）'], ['I enjoyed', '楽しんだ（過去）'], ['Turn', '曲がる'], ['Thank', 'ありがとう'], ['Nice', 'はじめまして'], ['Here', 'はい・ここ'], ["You're", 'あなたは'], ['I am', 'わたしは'], ['We have', 'わたしたちには〜がある'], ['Pardon', 'もう一度']];
  function stripT(t) { return String(t || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function firstHint(p) {
    var a = String(p.a), ascii = /^[\x20-\x7E]+$/.test(a);
    if (ascii) return '答えは <b>' + a.charAt(0) + '</b> で始まる' + (/\s/.test(a) ? '' : '、<b>' + a.length + '文字</b>の') + 'ことば。';
    return '答えの<b>最初の字</b>は「' + a.charAt(0) + '」。';
  }
  function choiceHint(p) {
    var hq = window.HINTQ && (window.HINTQ[stripT(p.q)] || window.HINTQ[stripT(p.q).replace(/[\s　]+/g, '')]); if (hq) return hq; // v156：スペース入りの問題文（英語など）も、手で書いたヒントを使う
    var qs0 = stripT(p.q), asc = /^[\x20-\x7E]+$/.test(String(p.a));
    if (/述語は/.test(qs0)) return '述語は「どうする・どんなだ・何だ」にあたる言葉。<b>文の終わりの方</b>から見てみよう。';
    if (/主語は/.test(qs0)) return '先に述語（文の終わりの方）を見つけて、「<b>だれが（何が）</b>〜？」と聞いてみよう。';
    if (/を英語で言うと/.test(qs0) && asc) { var w = String(p.a); return 'つづりのヒント：<span class="en">' + w.split('').map(function (c, i) { return c === ' ' ? '&nbsp;&nbsp;' : (i === 0 || i % 3 === 2) ? c : '＿'; }).join(' ') + '</span>（' + w.replace(/\s/g, '').length + '文字）'; }
    if (/の意味は/.test(qs0) && /<span class="en">/.test(p.q)) return '🔊 で音を聞いてみよう。カタカナ語に似ていることもあるよ。わからなければ、ちがうと思うものから消していこう。';
    if (p.say) {
      var t = stripT(p.q), w = p.say;
      if (/つづり/.test(t)) return '全部で <b>' + w.replace(/\s/g, '').length + '文字</b>' + (/\s/.test(w) ? '（2語）' : '') + '。🐢 ゆっくりで、<b>最初の音</b>をよく聞こう。';
      if (/意味/.test(t)) return '聞こえた単語は <b>' + w.charAt(0) + '</b> で始まる' + (/\s/.test(w) ? '2語' : ' ' + w.length + '文字') + 'のことば。つづりを思いうかべてみよう。';
      for (var i = 0; i < EN_HEAD.length; i++) if (w.indexOf(EN_HEAD[i][0]) === 0) return '最初の言葉は <b>' + EN_HEAD[i][0] + '</b>（＝' + EN_HEAD[i][1] + '）。そこに合うものをえらぼう。';
      return '最初の言葉は <b>' + w.split(' ')[0] + '</b>。🐢 ゆっくりでもう一度聞こう。';
    }
    var a = String(p.a), ex = stripT(p.steps && p.steps[0]).replace(/\s*→\s*文章の色と線の所が答えの根きょ。?/, ''), m = ex; // 色と線は答えたあとに出るので、ヒントでは言わない
    var vs = [a, a.replace(/[。．.!?！？]+$/, ''), a.replace(/^「|」$/g, '')].filter(function (v, i, A) { return v && A.indexOf(v) === i; }).sort(function (x, y) { return y.length - x.length; });
    if (!/^[\x20-\x7E]+$/.test(a) && a.length >= 4 && /[ぁ-ゖ]$/.test(a)) vs.push(a.slice(0, -1), a.slice(0, -2)); if (a.length >= 6) vs.push(a.slice(0, -3)); // おっしゃった → おっしゃ（る）もかくす
    if (['jp_doukun', 'jp_kaki', 'jp_kaki2'].indexOf(p.id) >= 0) a.split('').forEach(function (c) { if (/[一-龥]/.test(c) && vs.indexOf(c) < 0) vs.push(c); }); // 漢字1字ずつもかくす（時計・計算 の「計」）
    vs.sort(function (x, y) { return y.length - x.length; });
    vs.forEach(function (v) {
      if (/^[\x20-\x7E]+$/.test(v)) m = m.replace(new RegExp('(^|[^A-Za-z])' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', 'g'), '$1＿＿');
      else m = m.split(v).join('＿＿');
    });
    var core = m.replace(/＿＿/g, '').replace(/[\s。、・（）()「」→＝=.,!?！？:：]/g, ''), qs = stripT(p.q);
    var wrongIn = (p.choices || []).some(function (c) { return c !== a && c.length >= 2 && m.indexOf(c) >= 0; });
    if (core.length >= 8 && qs.indexOf(core) < 0 && !leaks(p, m)) return m + (wrongIn ? '' : '');
    var fc = String(p.a).charAt(0); if (!(p.choices || []).some(function (c) { return c !== p.a && c.charAt(0) === fc; })) return null; // 最初の字だけで答えが決まるなら出さない（単元のヒントだけ）
    return firstHint(p);
  }
  var MEANING_IDS = ['jp_doukun', 'jp_kaki', 'jp_kaki2', 'jp_yomi', 'jp_yomi2', 'jp_anto'];
  function leaks(p, h) { // 答えの一部（2字以上）がヒントにあり、ほかの選択肢にはない → 答えがわかってしまう
    var a = String(p.a), parts = a.split(/[\s・、。→（）()「」,.!?]+/).filter(function (x) { return x.length >= 2; });
    var hc = h.replace(/＿＿/g, ''), wrongs = (p.choices || []).filter(function (c) { return c !== a; });
    if (MEANING_IDS.indexOf(p.id) < 0 && wrongs.filter(function (c) { return c.length >= 2 && hc.indexOf(c) >= 0; }).length >= 2) return true; // ほかの答えが並んでいる＝消去法で答えがわかる
    function sc(c) { var q = stripT(p.q), ch = c.replace(/[\sぁ-ゖ。、・（）()「」→＝=.,!?！？ー〜]/g, '').split('').filter(function (x) { return q.indexOf(x) < 0; }); if (ch.length < 2) ch = c.replace(/[\s。、・（）()「」→＝=.,!?！？]/g, '').split('').filter(function (x) { return q.indexOf(x) < 0; }); if (!ch.length) return 0; return ch.filter(function (x) { return hc.indexOf(x) >= 0; }).length / ch.length; }
    var sa = sc(a), sw = Math.max.apply(null, wrongs.map(sc).concat([0]));
    if (sa >= 0.5 && sa - sw >= 0.25) return true; // 言いかえで答えがわかる
    return parts.some(function (x) { return h.indexOf(x) >= 0 && stripT(p.q).indexOf(x) < 0 && !(p.choices || []).some(function (c) { return c !== a && c.indexOf(x) >= 0; }); });
  }
  function D_allow() { return !!(window.Drill && window.Drill.allow); }
  function make(id) { // 1問つくる（条件に合わないときは作り直す）
    for (var i = 0; i < (D_allow() ? 3000 : 200); i++) {
      var p = G[id].gen(); if (!p) continue; if (D_allow() && !window.Drill.allow(id, p)) continue; // 授業で教えた分だけ出す
      p.id = id; p.type = p.type || G[id].type; p.hint = p.hint || hint(p); if (p.type === 'choice' && !p.hintQ) p.hintQ = choiceHint(p); return p;
    }
    throw new Error('make failed ' + id);
  }
  function set(ids, n) { // n問のセット（同じ問題文はさける）
    var out = [], seen = {};
    ids.forEach(function (id) { if (G[id] && G[id].reset) G[id].reset(); }); // 長文：新しい文章の問1から
    for (var i = 0; out.length < n && i < 200; i++) {
      var p = make(ids[out.length % ids.length]);
      if (seen[p.q]) continue; seen[p.q] = 1; out.push(p);
    }
    return out;
  }
  function similar(p) { // 同じ種類（同じ形）で数字だけちがう問題
    for (var i = 0; i < 400; i++) { var x = make(p.id); if (x.p.k === p.p.k && x.q !== p.q) return x; }
    for (var j = 0; j < 50; j++) { var y = make(p.id); if (y.q !== p.q) return y; }
    return make(p.id);
  }
  // 答え合わせ（約分していない分数は「おしい」）
  function norm(s) { return String(s).replace(/\s/g, '').replace(/[−ー－]/g, '-').replace(/＋/g, '+').replace(/：/g, ':').replace(/[ｘ×X]/g, 'x').replace(/^\+/, ''); }
  function check(p, input) { var r = check0(p, input); if (!r.ok && !r.msg && p.type !== 'choice') { try { r.msg = diagnose(p, input); } catch (e) { r.msg = ''; } } return r; }
  function check0(p, input) {
    if (p.type === 'choice') return { ok: String(input) === p.a, msg: '' };
    var s = norm(input); if (!s) return { ok: false, msg: '' };
    var a = norm(p.a);
    if (p.type === 'frac') {
      var m = s.match(/^(-?\d+)(?:\/(\d+))?$/); if (!m) return { ok: false, msg: '' };
      var n = Number(m[1]), d = m[2] ? Number(m[2]) : 1; if (!d) return { ok: false, msg: '' };
      var am = a.match(/^(-?\d+)(?:\/(\d+))?$/), an = Number(am[1]), ad = am[2] ? Number(am[2]) : 1;
      if (n * ad !== an * d) return { ok: false, msg: '' };
      if (gcd(n, d) !== 1) return { ok: false, msg: 'おしい！ 約分できるよ' };
      return { ok: true };
    }
    if (p.type === 'ratio') {
      var r = s.match(/^(\d+):(\d+)$/); if (!r) return { ok: false, msg: '' };
      if (s === a) return { ok: true };
      var ar = a.split(':'); if (Number(r[1]) * Number(ar[1]) === Number(r[2]) * Number(ar[0])) return { ok: false, msg: 'おしい！ もっと簡単にできるよ' };
      return { ok: false, msg: '' };
    }
    if (p.type === 'expr') return { ok: s === a, msg: '' };
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, msg: '' };
    return { ok: Number(s) === Number(a), msg: '' };
  }

  // まちがえた答えから「よくあるミス」を見つける（その計算ミスの数とぴったり同じときだけ言う）
  function qv(str) { // 文字 → [分子, 分母]（整数・小数・分数）
    var t = norm(str), m;
    if ((m = t.match(/^(-?\d+)\/(\d+)$/))) return Number(m[2]) ? [Number(m[1]), Number(m[2])] : null;
    if ((m = t.match(/^(-?)(\d+)(?:\.(\d+))?$/))) { var dd = Math.pow(10, (m[3] || '').length); return [(m[1] ? -1 : 1) * Number(m[2] + (m[3] || '')), dd]; }
    return null;
  }
  function same(x, n, d) { return x && x[0] * (d || 1) === n * x[1]; } // x が n/d と同じ数か
  function diagnose(p, input) {
    var v = p.p || {}, k = p.id + ':' + v.k, x = qv(input), A = qv(p.a), r;
    if (p.dg && x && A) for (var di = 0; di < p.dg.length; di++) { var w0 = qv(String(p.dg[di][0])); if (w0 && same(x, w0[0], w0[1]) && !same(A, w0[0], w0[1])) return p.dg[di][1]; } // 問題ごとの「よくあるミス」
    if (!x || !A) {
      if (p.type === 'expr' && v.k === 'e3' && norm(input) === norm(lin(v.a - v.c, v.b + v.d)) && v.d) return 'もしかして：−( ) の中の<b>数の符号</b>も変えた？ ' + S(v.d) + ' → ' + S(-v.d);
      if (p.type === 'expr' && v.k === 'e2' && norm(input) === norm(lin(v.k2 * v.p, v.q))) return 'もしかして：かっこの中の<b>うしろの数</b>にもかけた？ 両方にかけよう';
      return '';
    }
    function is(n, d) { return same(x, n, d) && !same(A, n, d); }
    switch (k) {
      case 'frac_add:add': if (is(v.a + v.c, v.b + v.d)) return 'もしかして：<b>分母どうしもたした</b>？ 分母がちがう時は、まず通分しよう'; break;
      case 'frac_add:sub': if (v.b !== v.d && is(v.a - v.c, v.b - v.d)) return 'もしかして：<b>分母どうしもひいた</b>？ 分母がちがう時は、まず通分しよう'; break;
      case 'frac_mul:mul': if (is(v.a * v.d, v.b * v.c)) return 'もしかして：わり算のやり方（ひっくり返す）をした？ かけ算は<b>そのまま</b>分子×分子、分母×分母'; break;
      case 'frac_div:div': if (is(v.a * v.c, v.b * v.d)) return 'もしかして：<b>ひっくり返すのをわすれた</b>？ わる数を逆数にしてかけよう';
        if (is(v.b * v.c, v.a * v.d)) return 'もしかして：<b>前の分数</b>をひっくり返した？ ひっくり返すのは ÷ のうしろだけ'; break;
      case 'dec_mul:dmul': for (r = 0; r <= 4; r++) if (r !== v.px + v.py && is(v.x * v.y, Math.pow(10, r))) return 'もしかして：<b>小数点の位置</b>がずれた？ 2つの数の、小数点より右のけた数を合計しよう'; break;
      case 'dec_div:ddiv': var q0 = v.x / v.y; if (is(q0 * 10, 1) || is(q0, 10) || is(q0 * 100, 1)) return 'もしかして：小数点の位置？ わる数とわられる数を<b>両方</b>10倍しよう'; break;
      case 'percent:p1': if (is(v.base * v.pc, 1)) return 'もしかして：%をそのままかけた？ ' + v.pc + '% は <b>' + dec(v.pc, 2) + '</b>（100でわる）'; break;
      case 'percent:p2': if (is(v.part, v.all)) return 'それは<b>割合</b>（小数）。%にするには<b>100倍</b>しよう'; break;
      case 'percent:p3': if (is(v.cmp * v.pc, 100)) return 'もしかして：かけ算をした？ もとにする量 ＝ くらべる量 <b>÷</b> 割合'; break;
      case 'speed:s1': if (is(v.sp, v.h)) return 'もしかして：わり算をした？ 道のり ＝ 速さ <b>×</b> 時間'; break;
      case 'speed:s2': if (is(v.dist * v.h, 1)) return 'もしかして：かけ算をした？ 速さ ＝ 道のり <b>÷</b> 時間'; break;
      case 'speed:s3': if (is(v.dist * v.sp, 1)) return 'もしかして：かけ算をした？ 時間 ＝ 道のり <b>÷</b> 速さ'; if (is(v.sp, v.dist)) return 'もしかして：わる順番が逆？ 時間 ＝ <b>道のり ÷ 速さ</b>'; break;
      case 'ratio:r2': if (is(v.b + v.c - v.a, 1)) return 'もしかして：<b>たし算</b>で考えた？ 比は<b>かけ算</b>（何倍か）で考えよう'; break;
      case 'area:a1': if (is(v.b * v.h, 1)) return 'もしかして：<b>÷2 をわすれた</b>？ 三角形は 底辺×高さ÷2'; break;
      case 'area:a2': if (is(v.b * v.h, 2)) return 'もしかして：÷2 した？ 平行四辺形は 底辺×高さ（<b>÷2 しない</b>）'; break;
      case 'area:a3': if (is((v.u + v.l) * v.h, 1)) return 'もしかして：<b>÷2 をわすれた</b>？ 台形は (上底＋下底)×高さ÷2'; break;
      case 'circle:c1': if (is(v.r * 2 * 314, 100)) return 'それは<b>円周</b>の長さ。面積は 半径×半径×3.14'; if (is(v.r * v.r, 1)) return 'もしかして：<b>3.14 をかけわすれた</b>？'; if (is(4 * v.r * v.r * 314, 100)) return 'もしかして：直径を使った？ 面積は<b>半径</b>×半径×3.14'; break;
      case 'circle:c2': if (is(v.d * 314, 200)) return 'もしかして：半径を使った？ 円周は<b>直径</b>×3.14'; if (is(v.d * 2 * 314, 100)) return 'もしかして：直径をさらに2倍した？ 円周は 直径×3.14'; if (is(v.d * v.d * 314, 400)) return 'それは<b>面積</b>の計算。円周は 直径×3.14'; break;
      case 'volume:v2': if (is(v.r * v.r * v.h, 1)) return 'もしかして：<b>3.14 をかけわすれた</b>？ 底面は円'; if (is(4 * v.r * v.r * v.h * 314, 100)) return 'もしかして：直径を使った？ 底面積は<b>半径</b>×半径×3.14'; break;
      case 'lcm_gcd:lcm': if (is(v.a * v.b, 1)) return v.a + '×' + v.b + ' も公倍数だけど、<b>もっと小さい</b>公倍数があるよ'; if (is(gcd(v.a, v.b), 1)) return 'それは<b>最大公約数</b>。聞かれているのは最小公倍数'; break;
      case 'lcm_gcd:gcd': if (is(lcm(v.a, v.b), 1)) return 'それは<b>最小公倍数</b>。聞かれているのは最大公約数'; break;
      case 'avg:avg': var sm = v.arr.reduce(function (a, b) { return a + b; }, 0); if (is(sm, 1)) return 'それは<b>合計</b>。平均は 合計 ÷ 個数（' + v.arr.length + '）'; break;
      case 'moji:m1': if (is(v.a * (v.x + v.b), 1)) return 'もしかして：たし算を先にした？ <b>かけ算が先</b>'; break;
      case 'moji:m2': if (is(v.tot + v.b, v.a)) return 'もしかして：消しゴムの分を<b>たした</b>？ 合計から<b>ひこう</b>'; if (is(v.tot, v.a)) return 'もしかして：先に消しゴムの分（' + v.b + '円）を<b>ひく</b>のをわすれた？'; break;
      case 'prop:pr': if (is(v.y1 * v.x1, v.x2)) return 'それは<b>反比例</b>の計算。比例は y ＝ きまった数 × x'; break;
      case 'prop:inv': if (is(v.y1 * v.x2, v.x1)) return 'それは<b>比例</b>の計算。反比例は x × y ＝ きまった数'; break;
      case 'case_:c2': if (is(v.n * (v.n - 1), 1)) return 'もしかして：A対B と B対A を<b>2回数えた</b>？ 2でわろう'; break;
      case 'case_:p2': if (is(v.n * (v.n - 1), 2)) return '代表と副代表は<b>ちがう役</b>。2でわらなくていいよ'; break;
      case 'seifu_add:sub': if (is(v.a + v.b, 1)) return 'もしかして：たし算にした？ ひく数の<b>符号を変えて</b>からたそう'; break;
      case 'seifu_pow:mix': if (is((v.x - v.y) * v.z, 1)) return 'もしかして：ひき算を先にした？ <b>かけ算が先</b>'; break;
      case 'eq1:q1': if (is(v.c + v.b, v.a)) return 'もしかして：移項で<b>符号を変えわすれた</b>？'; break;
      case 'prop_jr:pa': if (is(v.x1, v.y1)) return 'もしかして：x ÷ y にした？ 比例定数 a ＝ <b>y ÷ x</b>'; break;
    }
    if (/^seifu_|^eq1|^prop_jr/.test(p.id) && A[0] !== 0 && same(x, -A[0], A[1])) return 'おしい！ <b>符号（＋−）が逆</b>だよ。符号のきまりを確かめよう';
    return '';
  }
  // 教科の問題（4択）を追加する口：bank.js から使う
  function addSkill(id, def) { G[id] = def; }
  window.Drill = { diagnose: diagnose, addSkill: addSkill, R: R, pick: pick, G: G, GROUPS: GROUPS, skillsFor: skillsFor, make: make, set: set, similar: similar, check: check, name: function (id) { return G[id] ? G[id].name : id; }, _lin: lin };
})();
