// つまずき探し：算数の単元（stuck.js の続き）。数はすべて chk（Python）で検算する：app-check/stuckcheck.js
(function () {
  'use strict';
  var S = window.Stuck; if (!S) return;
  var U = S.U, F = S.F, Fr = S.Fr, P = S.P, strip = S.strip, fig = S.fig, eq = S.eq, gcd = S.gcd, BLUE = S.COL.BLUE, RED = S.COL.RED, INK = S.COL.INK;
  var X = ' × ', D = ' ÷ ', E = ' ＝ ', PL = ' ＋ ', MI = ' − ';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  // 整数 n を 10^p でわった小数の文字（誤差なし）
  function ds(n, p) { var neg = n < 0, s = String(Math.abs(n)); if (!p) return (neg ? '-' : '') + s; while (s.length <= p) s = '0' + s; var r = s.slice(0, s.length - p) + '.' + s.slice(s.length - p); r = r.replace(/0+$/, '').replace(/\.$/, ''); return (neg ? '-' : '') + r; }
  function Q(s) { return "F('" + s + "')"; } // 検算で小数を分数として扱う
  function coprime(lo, hi, xmin, xmax) { for (;;) { var y = R(lo, hi), x = R(xmin, Math.min(xmax, y - 1)); if (x >= 1 && gcd(x, y) === 1) return [x, y]; } }
  // 面積図（cols×rows、col(c, r) が色）
  function grid(cols, rows, col) { var W = 240, H = 120, cw = W / cols, rh = H / rows, h = '<svg viewBox="-4 -4 ' + (W + 8) + ' ' + (H + 8) + '" class="lv-grid">'; for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var k = col(c, r); h += '<rect x="' + (c * cw).toFixed(1) + '" y="' + (r * rh).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + (k || '#fff') + '" stroke="' + INK + '" stroke-width="' + (cols > 12 ? 1 : 2) + '"' + (k ? ' class="lv-pop"' : '') + '/>'; } return h + '</svg>'; }
  // ぼうグラフ（平均のならし）：vals、line=平均の線
  function bars(vals, line) { var mx = Math.max.apply(null, vals.concat([line || 0])), W = 280, H = 110, bw = W / vals.length, h = '<svg viewBox="0 0 300 130" class="lv-grid">'; vals.forEach(function (v, i) { var bh = H * v / mx; h += '<rect x="' + (12 + i * bw + 6).toFixed(1) + '" y="' + (115 - bh).toFixed(1) + '" width="' + (bw - 12).toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + BLUE + '" class="lv-pop"/><text x="' + (12 + i * bw + bw / 2).toFixed(1) + '" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="' + INK + '">' + v + '</text>'; }); if (line) h += '<line x1="8" x2="292" y1="' + (115 - H * line / mx).toFixed(1) + '" y2="' + (115 - H * line / mx).toFixed(1) + '" stroke="' + RED + '" stroke-width="3" stroke-dasharray="6 4"/>'; return h + '</svg>'; }
  // 約分・答えの箱（分数の単元で共通）：res(v) が [分子, 分母]
  function redPt(res, back) {
    return { k: 'red', cat: 'mid', lab: '約分のしかたがわからない', back: back || 'frac_basic',
      teach: function (v) {
        var r = res(v), n = r[0], dd = r[1], g = gcd(n, dd);
        var s = [{ fig: eq(F(6, 8) + E + F(3, 4)), say: '<b>約分</b>＝分子と分母を<b>同じ数でわって</b>小さくすること。' + F(6, 8) + ' は 2 でわって ' + F(3, 4), chk: ['F(6,8)==F(3,4)'] }];
        if (g > 1) s.push({ fig: eq(F(n, dd) + E + '<span class="fr"><b>' + n + '÷' + g + '</b><b>' + dd + '÷' + g + '</b></span>' + E + Fr(n, dd)), say: 'この問題の ' + F(n, dd) + ' は、分子も分母も <b>' + g + '</b> でわれる', chk: [P(n, dd) + '==' + P(n / g, dd / g), 'gcd(' + n / g + ',' + dd / g + ')==1'] });
        else s.push({ fig: eq(F(n, dd)), say: 'この問題の ' + F(n, dd) + ' は、分子と分母を両方われる数がない（1 だけ）→ <b>約分しなくていい</b>', chk: ['gcd(' + n + ',' + dd + ')==1'] });
        return s;
      },
      test: function () { var f = coprime(3, 7, 1, 5), x = f[0], y = f[1], m = R(2, 6); return { q: F(x * m, y * m) + ' を約分すると？', o: [F(x, y), F(x, y * m), F(x * m, y)], a: 0, why: x * m + ' と ' + y * m + ' は両方 ' + m + ' でわれる → <b>' + F(x, y) + '</b>（分子と分母の<b>両方</b>をわる）', chk: [P(x * m, y * m) + '==' + P(x, y), 'gcd(' + x + ',' + y + ')==1', P(x, y * m) + '!=' + P(x, y), P(x * m, y) + '!=' + P(x, y)] }; } };
  }
  S.redPt = redPt; S.ds = ds; S.Q = Q; S.grid = grid; S.bars = bars; S.R = R; S.coprime = coprime;

  // ===== 分数のたし算・ひき算（a/b ± c/d）=====
  function fa(v) { var L = lcm(v.b, v.d), A = v.a * L / v.b, C = v.c * L / v.d, add = v.k === 'add'; return { L: L, A: A, C: C, n: add ? A + C : A - C, op: add ? PL : MI, add: add }; }
  U.frac_add = {
    pts: [
      { k: 'tsu', cat: 'mean', lab: '「通分」って何をすること？', back: 'frac_basic',
        teach: function () {
          return [
            { fig: fig(strip(2, 1, function (i) { return i < 1 ? BLUE : null; }), F(1, 2)) + fig(strip(6, 1, function (i) { return i < 3 ? BLUE : null; }), F(3, 6)), say: F(1, 2) + ' と ' + F(3, 6) + ' は<b>同じ大きさ</b>（区切り方がちがうだけ）', chk: ['F(1,2)==F(3,6)'] },
            { fig: eq(F(1, 2) + E + '<span class="fr"><b>1×3</b><b>2×3</b></span>' + E + F(3, 6)), say: '分子と分母に<b>同じ数</b>をかけても、大きさは変わらない', chk: ['F(1*3,2*3)==F(1,2)'] },
            { fig: eq(F(1, 2) + '　' + F(1, 3) + ' <span class="st-ar">→</span> ' + F(3, 6) + '　' + F(2, 6)), say: 'これを使って<b>分母を同じにする</b>ことが<b>通分</b>', chk: ['F(1,3)==F(2,6)'] }
          ];
        },
        test: function () { var f = coprime(3, 6, 1, 4), x = f[0], y = f[1], m = R(2, 4), Y = y * m; return { q: F(x, y) + ' を、分母が ' + Y + ' の分数にすると？', o: [F(x * m, Y), F(x, Y), F(x + Y - y, Y)], a: 0, why: '分母を ' + m + '倍したら、分子も <b>' + m + '倍</b> → ' + F(x * m, Y), chk: [P(x * m, Y) + '==' + P(x, y), P(x, Y) + '!=' + P(x, y), P(x + Y - y, Y) + '!=' + P(x, y)] }; } },
      { k: 'why', cat: 'first', lab: 'なぜ分母をそろえないと、たせないの？',
        teach: function (v) {
          var f = fa(v);
          return [
            { fig: fig(strip(v.b, 1, function (i) { return i < 1 ? BLUE : null; }), '1こ ＝ ' + F(1, v.b)) + fig(strip(v.d, 1, function (i) { return i < 1 ? RED : null; }), '1こ ＝ ' + F(1, v.d)), say: F(1, v.b) + ' と ' + F(1, v.d) + ' は、<b>1こ分の大きさがちがう</b>', chk: [P(1, v.b) + '!=' + P(1, v.d)] },
            { fig: eq('3円 ＋ 2ドル ＝ 5 ？'), say: '大きさのちがう物は、そのまま数をたせない（円とドルみたいに）', chk: [] },
            { fig: fig(strip(f.L, 1, function (i) { return i < f.A ? BLUE : null; }), F(v.a, v.b) + E + F(f.A, f.L)) + fig(strip(f.L, 1, function (i) { return i < f.C ? RED : null; }), F(v.c, v.d) + E + F(f.C, f.L)), say: '両方を <b>' + F(1, f.L) + '</b> の大きさに区切りなおすと、同じ1こで数えられる', chk: [P(v.a, v.b) + '==' + P(f.A, f.L), P(v.c, v.d) + '==' + P(f.C, f.L)] }
          ];
        },
        test: function () { return { q: F(1, 2) + PL + F(1, 3) + ' を「分子どうし・分母どうし」たして ' + F(2, 5) + ' にするのは、正しい？', o: ['正しくない（' + F(1, 2) + ' より小さくなってしまう）', '正しい', 'どちらでもいい'], a: 0, why: F(2, 5) + ' は ' + F(1, 2) + ' より<b>小さい</b>。たしたのに小さくなるのはおかしい。正しくは ' + F(3, 6) + PL + F(2, 6) + E + F(5, 6), chk: ['F(2,5)<F(1,2)', 'F(1,2)+F(1,3)==F(5,6)'] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          var f = fa(v), s = [
            { fig: eq(F(v.a, v.b) + f.op + F(v.c, v.d)), say: '① 分母の ' + v.b + ' と ' + v.d + ' をそろえる。そろえる数は <b>' + f.L + '</b>（両方でわれる、いちばん小さい数）', chk: [f.L + '%' + v.b + '==0', f.L + '%' + v.d + '==0'] },
            { fig: eq(F(f.A, f.L) + f.op + F(f.C, f.L)), say: '② 分母を ' + f.L + ' にする（分子にも同じ数をかける）', chk: [P(v.a, v.b) + '==' + P(f.A, f.L), P(v.c, v.d) + '==' + P(f.C, f.L)] },
            { fig: eq(F(f.n, f.L)), say: '③ <b>分子だけ</b> ' + (f.add ? 'たす' : 'ひく') + '：' + f.A + (f.add ? '＋' : '−') + f.C + '＝' + f.n + '（分母はそのまま）', chk: [P(v.a, v.b) + (f.add ? '+' : '-') + P(v.c, v.d) + '==' + P(f.n, f.L)] }
          ];
          if (gcd(f.n, f.L) > 1) s.push({ fig: eq(F(f.n, f.L) + E + Fr(f.n, f.L)), say: '④ 約分できるので約分する', chk: [P(f.n, f.L) + '==' + P(f.n / gcd(f.n, f.L), f.L / gcd(f.n, f.L))] });
          return s;
        },
        test: function () { var f = coprime(5, 9, 1, 3), n = f[1], x = R(1, n - 2), y = R(1, n - 1 - x); return { q: F(x, n) + PL + F(y, n) + ' ＝ ？（分母は同じ）', o: [Fr(x + y, n), F(x + y, n + n), String(x + y)], a: 0, why: '分母が同じなら<b>分子だけ</b>たす：' + x + '＋' + y + '＝' + (x + y) + ' → ' + Fr(x + y, n) + '（分母はたさない）', chk: [P(x, n) + '+' + P(y, n) + '==' + P(x + y, n), P(x + y, 2 * n) + '!=' + P(x + y, n), (x + y) + '!=' + P(x + y, n)] }; } },
      { k: 'lcm', cat: 'mid', lab: '分母を何にそろえればいいかわからない', back: 'lcm_gcd',
        teach: function (v) {
          var big = Math.max(v.b, v.d), sm = Math.min(v.b, v.d), f = fa(v), ms = []; for (var m = big; m <= f.L; m += big) ms.push(m);
          return [
            { fig: eq(v.b + ' と ' + v.d), say: '両方の分母で<b>わり切れる数</b>にそろえる（<b>公倍数</b>）', chk: [] },
            { fig: eq(ms.map(function (m) { return m === f.L ? '<b style="color:#A50044">' + m + '</b>' : m; }).join('、')), say: '大きい方の ' + big + ' の倍数を順に書いて、' + sm + ' でわり切れる最初の数 → <b>' + f.L + '</b>', chk: [f.L + '==lcm(' + v.b + ',' + v.d + ')'] }
          ];
        },
        test: function () { for (;;) { var a = R(2, 6) * 2, b = R(2, 6) * 3, L = lcm(a, b); if (a === b || L === a * b || L === Math.max(a, b) || L > 60) continue; return { q: a + ' と ' + b + ' の分数を通分するとき、いちばん小さい共通の分母は？', o: [String(L), String(a * b), String(Math.max(a, b))], a: 0, why: Math.max(a, b) + ' の倍数で、' + Math.min(a, b) + ' でもわり切れる最初の数 → <b>' + L + '</b>（' + a * b + ' でもできるが、数が大きくなる）', chk: [L + '==lcm(' + a + ',' + b + ')', L + '<' + a * b] }; } } },
      redPt(function (v) { var f = fa(v); return [f.n, f.L]; })
    ],
    probe: ['tsu', 'first', 'lcm', 'red'],
    alt: function (v) { // 分母どうしが「1以外でわれる」なら：分母をかけて通分。そうでないなら：帯の図でマスを数える
      if (gcd(v.b, v.d) === 1 && v.b * v.d <= 40) { var f = fa(v), cnt = f.add ? function (i) { return i < f.A ? BLUE : i < f.A + f.C ? RED : null; } : function (i) { return i < f.n ? BLUE : i < f.A ? '#c9c9c9' : null; };
        return [
          { fig: fig(strip(f.L, 1, function () { return null; }), '1 を ' + f.L + 'マスに'), say: '別の見方：1 を <b>' + f.L + 'マス</b>の帯にする（' + v.b + 'でも' + v.d + 'でも区切れる数）', chk: [f.L + '%' + v.b + '==0', f.L + '%' + v.d + '==0'] },
          { fig: fig(strip(f.L, 1, function (i) { return i < f.A ? BLUE : null; }), F(v.a, v.b) + ' ＝ ' + f.A + 'マス'), say: F(v.a, v.b) + ' は ' + f.L + 'マスのうち <b>' + f.A + 'マス</b>', chk: [P(v.a, v.b) + '==' + P(f.A, f.L)] },
          { fig: fig(strip(f.L, 1, cnt), f.add ? f.A + ' ＋ ' + f.C + ' ＝ ' + f.n + 'マス' : f.A + ' − ' + f.C + ' ＝ ' + f.n + 'マス'), say: F(v.c, v.d) + ' は <b>' + f.C + 'マス</b>。' + (f.add ? 'くっつけると' : 'とりのぞくと') + ' ' + f.n + 'マス → ' + F(f.n, f.L), chk: [P(v.c, v.d) + '==' + P(f.C, f.L), P(v.a, v.b) + (f.add ? '+' : '-') + P(v.c, v.d) + '==' + P(f.n, f.L)] }
        ]; }
      var add = v.k === 'add', L = v.b * v.d, A = v.a * v.d, C = v.c * v.b, n = add ? A + C : A - C, op = add ? PL : MI;
      return [
        { fig: eq(F(v.a, v.b) + op + F(v.c, v.d)), say: '別のやり方：分母どうしを<b>かけた数</b>（' + v.b + '×' + v.d + '＝' + L + '）にそろえてもいい', chk: [L + '%' + v.b + '==0', L + '%' + v.d + '==0'] },
        { fig: eq(F(A, L) + op + F(C, L) + E + F(n, L)), say: 'たすきにかける：' + v.a + '×' + v.d + '＝' + A + '、' + v.c + '×' + v.b + '＝' + C, chk: [P(v.a, v.b) + '==' + P(A, L), P(v.c, v.d) + '==' + P(C, L), P(v.a, v.b) + (add ? '+' : '-') + P(v.c, v.d) + '==' + P(n, L)] },
        { fig: eq(F(n, L) + E + Fr(n, L)), say: gcd(n, L) > 1 ? '数が大きくなるぶん、最後に<b>約分</b>する' : 'これ以上は約分できない', chk: [P(n, L) + '==' + P(n / gcd(n, L), L / gcd(n, L))] }
      ];
    }
  };

  // ===== 分数のかけ算（a/b × c/d）=====
  U.frac_mul = {
    pts: [
      { k: 'mean', cat: 'mean', lab: '「分数 × 分数」って、何をする計算？',
        teach: function () {
          return [
            { fig: eq('6' + X + '3' + E + '18'), say: '× 3 は「<b>3つ分</b>」。6 が 3つ分で 18', chk: ['6*3==18'] },
            { fig: fig(grid(2, 1, function (c) { return c < 1 ? BLUE : null; }), F(1, 2)), say: '× ' + F(1, 3) + ' は「<b>' + F(1, 3) + ' つ分</b>」＝ 3つに分けた1つ分', chk: [] },
            { fig: fig(grid(2, 3, function (c, r) { return c < 1 && r < 1 ? RED : c < 1 ? BLUE : null; }), F(1, 2) + ' の ' + F(1, 3)), say: F(1, 2) + X + F(1, 3) + ' は、' + F(1, 2) + ' をさらに3つに分けた1つ → 6マス中1マス ＝ ' + F(1, 6), chk: ['F(1,2)*F(1,3)==F(1,6)'] }
          ];
        },
        test: function () { var x = R(4, 9) * 2; return { q: x + X + F(1, 2) + ' は？（' + x + ' の半分）', o: [String(x / 2), String(x * 2), String(x + 2)], a: 0, why: X + F(1, 2) + ' は「半分」。' + x + ' の半分は <b>' + x / 2 + '</b>（かけたのに小さくなる！）', chk: [x + '*F(1,2)==' + x / 2] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          var n = v.a * v.c, dd = v.b * v.d, s = [
            { fig: eq(F(v.a, v.b) + X + F(v.c, v.d)), say: 'かけ算は<b>通分しなくていい</b>（たし算とちがう）', chk: [] },
            { fig: eq('<span class="fr"><b>' + v.a + '×' + v.c + '</b><b>' + v.b + '×' + v.d + '</b></span>' + E + F(n, dd)), say: '<b>分子どうし</b>（' + v.a + '×' + v.c + '＝' + n + '）、<b>分母どうし</b>（' + v.b + '×' + v.d + '＝' + dd + '）をかける', chk: [P(v.a, v.b) + '*' + P(v.c, v.d) + '==' + P(n, dd)] }
          ];
          if (gcd(n, dd) > 1) s.push({ fig: eq(F(n, dd) + E + Fr(n, dd)), say: '約分できるので約分する', chk: [P(n, dd) + '==' + P(n / gcd(n, dd), dd / gcd(n, dd))] });
          return s;
        },
        test: function () { for (;;) { var a = R(1, 4), b = R(a + 1, 7), c = R(1, 6), d = R(c + 1, 9); if (gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(a * c, b * d) > 1 || b === d) continue; var L = lcm(b, d), w = (a * L / b) * (c * L / d); if ((a * c) / (b * d) === w / L || (a + c) / (b + d) === (a * c) / (b * d)) continue;
          return { q: F(a, b) + X + F(c, d) + ' ＝ ？', o: [F(a * c, b * d), F(a + c, b + d), F(w, L)], a: 0, why: '分子 ' + a + '×' + c + '、分母 ' + b + '×' + d + ' → <b>' + F(a * c, b * d) + '</b>（通分はいらない）', chk: [P(a, b) + '*' + P(c, d) + '==' + P(a * c, b * d), P(a + c, b + d) + '!=' + P(a * c, b * d), P(w, L) + '!=' + P(a * c, b * d)] }; } } },
      { k: 'why', cat: 'first', lab: 'なぜ分子どうし・分母どうしをかけるの？',
        teach: function (v) {
          var a = v.a, b = v.b, c = v.c, d = v.d, ok = a <= b && c <= d;
          if (!ok) { a = 2; b = 3; c = 1; d = 2; }
          var s = [];
          if (!ok) s.push({ fig: eq(F(v.a, v.b) + X + F(v.c, v.d)), say: 'この問題は図にしにくいので、' + F(2, 3) + X + F(1, 2) + ' で考えよう（しくみは同じ）', chk: [] });
          s.push({ fig: fig(grid(b, d, function (cc) { return cc < a ? BLUE : null; }), F(a, b)), say: '1 を たて' + b + '列 × ' + d + 'だん に分ける。' + a + '列で ' + F(a, b), chk: [] });
          s.push({ fig: fig(grid(b, d, function (cc, r) { return cc < a && r < c ? RED : cc < a ? BLUE : null; }), F(a, b) + ' の ' + F(c, d)), say: 'その ' + F(c, d) + '（' + d + 'だんのうち ' + c + 'だん）が赤', chk: [] });
          s.push({ fig: eq('<span class="fr"><b>' + a + '×' + c + '</b><b>' + b + '×' + d + '</b></span>' + E + F(a * c, b * d)), say: '赤は ' + a + '×' + c + '＝<b>' + a * c + 'マス</b>、全部で ' + b + '×' + d + '＝<b>' + b * d + 'マス</b>。だから分子どうし・分母どうし', chk: [P(a, b) + '*' + P(c, d) + '==' + P(a * c, b * d)] });
          return s;
        },
        test: function () { var a, b, c, d; for (;;) { a = R(1, 3); b = R(a + 1, 5); c = R(1, 2); d = R(c + 1, 4); var t = a * c / (b * d); if (a * c / (b + d) !== t && (a + c) / (b * d) !== t) break; } return { fig: fig(grid(b, d, function (cc, r) { return cc < a && r < c ? RED : cc < a ? BLUE : null; }), ''), q: '図の赤は、全体の何分の何？（' + F(a, b) + X + F(c, d) + '）', o: [F(a * c, b * d), F(a * c, b + d), F(a + c, b * d)], a: 0, why: '赤 ' + a + '×' + c + '＝' + a * c + 'マス、全部 ' + b + '×' + d + '＝' + b * d + 'マス → <b>' + F(a * c, b * d) + '</b>', chk: [P(a, b) + '*' + P(c, d) + '==' + P(a * c, b * d), P(a * c, b + d) + '!=' + P(a * c, b * d), P(a + c, b * d) + '!=' + P(a * c, b * d)] }; } },
      { k: 'cancel', cat: 'mid', lab: 'かける前に約分する（とちゅうで約分）がわからない',
        teach: function () {
          return [
            { fig: eq(F(4, 9) + X + F(3, 8)), say: '分子と分母を<b>ななめ</b>に見て、同じ数でわれる所をさがす', chk: [] },
            { fig: eq('<span class="fr"><b>4×3</b><b>9×8</b></span>：4と8 は 4 で、3と9 は 3 でわれる'), say: '分子の 4 と分母の 8 を 4 でわって 1 と 2。分子の 3 と分母の 9 を 3 でわって 1 と 3', chk: ['4%4==0 and 8%4==0', '3%3==0 and 9%3==0'] },
            { fig: eq('<span class="fr"><b>1×1</b><b>3×2</b></span>' + E + F(1, 6)), say: '数が小さいまま計算できる。答えは同じ ' + F(1, 6), chk: ['F(4,9)*F(3,8)==F(1,6)', 'F(12,72)==F(1,6)'] }
          ];
        },
        test: function () { return { q: F(5, 6) + X + F(3, 10) + ' を、かける前に約分すると？', o: [F(1, 2) + X + F(1, 2), F(5, 3) + X + F(3, 5), F(5, 6) + X + F(1, 10)], a: 0, why: '<b>分子と分母</b>の組で約分：5 と 10 を 5 で、3 と 6 を 3 でわる → ' + F(1, 2) + X + F(1, 2) + E + '<b>' + F(1, 4) + '</b>（分母どうしでわったり、1つだけ消したりはしない）', chk: ['F(5,6)*F(3,10)==F(1,2)*F(1,2)', 'F(5,3)*F(3,5)!=F(1,4)', 'F(5,6)*F(1,10)!=F(1,4)'] }; } },
      redPt(function (v) { return [v.a * v.c, v.b * v.d]; })
    ],
    probe: ['mean', 'first', 'red'],
    alt: function (v) { // × c/d は「c 倍して d でわる」
      var ac = v.a * v.c, bd = v.b * v.d;
      return [
        { fig: eq(X + F(v.c, v.d) + E + X + v.c + ' して ' + D + v.d), say: '別の見方：' + X + F(v.c, v.d) + ' は「<b>' + v.c + ' 倍して、' + v.d + ' でわる</b>」こと', chk: [P(v.c, v.d) + '==F(' + v.c + ')/' + v.d] },
        { fig: eq(F(v.a, v.b) + X + v.c + E + F(ac, v.b)), say: '分数 × 整数は<b>分子にかける</b>：' + v.a + '×' + v.c + '＝' + ac, chk: [P(v.a, v.b) + '*' + v.c + '==' + P(ac, v.b)] },
        { fig: eq(F(ac, v.b) + D + v.d + E + F(ac, bd)), say: '分数 ÷ 整数は<b>分母にかける</b>：' + v.b + '×' + v.d + '＝' + bd, chk: [P(ac, v.b) + '/' + v.d + '==' + P(ac, bd)] },
        { fig: eq(F(ac, bd) + E + Fr(ac, bd)), say: 'だから分子どうし・分母どうしをかけるのと同じ', chk: [P(v.a, v.b) + '*' + P(v.c, v.d) + '==' + P(ac, bd)] }
      ];
    }
  };

  // ===== 小数のかけ算（x/10 × y/10^py）=====
  U.dec_mul = {
    pts: [
      { k: 'mean', cat: 'mean', lab: '1 より小さい数をかけると、どうなるの？',
        teach: function () {
          return [
            { fig: fig(grid(10, 10, function (c, r) { return c < 3 && r < 4 ? RED : null; }), '100マスで 1'), say: '1マスは 0.01。横 0.3（3マス）× たて 0.4（4マス）＝ <b>12マス ＝ 0.12</b>', chk: ["F('0.3')*F('0.4')==F('0.12')"] },
            { fig: eq('2' + X + '0.5' + E + '1'), say: '0.5 は「半分」。1 より小さい数をかけると、答えは<b>もとより小さくなる</b>', chk: ["2*F('0.5')==1"] }
          ];
        },
        test: function () { var a = R(12, 49), b = R(2, 9); return { q: ds(a, 1) + X + ds(b, 1) + ' の答えは、' + ds(a, 1) + ' より？', o: ['小さい', '大きい', '同じ'], a: 0, why: ds(b, 1) + ' は 1 より小さい。1 より小さい数をかけると、<b>もとより小さくなる</b>（' + ds(a * b, 2) + '）', chk: [Q(ds(a, 1)) + '*' + Q(ds(b, 1)) + '<' + Q(ds(a, 1)), Q(ds(a, 1)) + '*' + Q(ds(b, 1)) + '==' + Q(ds(a * b, 2))] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          var pl = v.px + v.py, pr = v.x * v.y;
          return [
            { fig: eq(ds(v.x, v.px) + X + ds(v.y, v.py) + ' <span class="st-ar">→</span> ' + v.x + X + v.y), say: '① 小数点を<b>ないもの</b>として、整数でかける', chk: [] },
            { fig: eq(v.x + X + v.y + E + pr), say: '② ' + v.x + '×' + v.y + '＝<b>' + pr + '</b>', chk: [v.x + '*' + v.y + '==' + pr] },
            { fig: eq('小数点の下：' + v.px + 'けた ＋ ' + v.py + 'けた ＝ <b>' + pl + 'けた</b>'), say: '③ 2つの数の、小数点より右のけた数をたす', chk: [] },
            { fig: eq(pr + ' <span class="st-ar">→</span> ' + ds(pr, pl)), say: '④ 右から ' + pl + 'けたの所に小数点をうつ → <b>' + ds(pr, pl) + '</b>', chk: [Q(ds(v.x, v.px)) + '*' + Q(ds(v.y, v.py)) + '==' + Q(ds(pr, pl))] }
          ];
        },
        test: function () { for (;;) { var a = R(11, 49), b = R(2, 9); if (a % 10 === 0) continue; var p = a * b; return { q: ds(a, 1) + X + ds(b, 1) + ' ＝ ？', o: [ds(p, 2), ds(p, 1), ds(p, 3)], a: 0, why: a + '×' + b + '＝' + p + '。小数点の下は 1けた＋1けた＝<b>2けた</b> → ' + ds(p, 2), chk: [Q(ds(a, 1)) + '*' + Q(ds(b, 1)) + '==' + Q(ds(p, 2))] }; } } },
      { k: 'why', cat: 'first', lab: 'なぜ、けた数をたすの？',
        teach: function (v) {
          var pl = v.px + v.py, pr = v.x * v.y, p10 = Math.pow(10, pl);
          return [
            { fig: eq(ds(v.x, v.px) + E + v.x + D + '10'), say: ds(v.x, v.px) + ' は ' + v.x + ' を <b>10 でわった</b>数', chk: [Q(ds(v.x, v.px)) + '==F(' + v.x + ',10)'] },
            { fig: eq(v.py ? ds(v.y, v.py) + E + v.y + D + '10' : v.y + ' は整数'), say: v.py ? ds(v.y, v.py) + ' も ' + v.y + ' を <b>10 でわった</b>数' : v.y + ' は整数（わっていない）', chk: [Q(ds(v.y, v.py)) + '==F(' + v.y + ',' + Math.pow(10, v.py) + ')'] },
            { fig: eq(v.x + X + v.y + D + p10 + E + ds(pr, pl)), say: '整数でかけたあと、まとめて <b>' + p10 + '</b> でわる → 小数点が ' + pl + 'けた左へ', chk: [Q(ds(v.x, v.px)) + '*' + Q(ds(v.y, v.py)) + '==F(' + pr + ',' + p10 + ')'] }
          ];
        },
        test: function () { return { q: '1.2 × 0.3 で、整数の 12 × 3 ＝ 36 のあと、何でわる？', o: ['100', '10', '1000'], a: 0, why: '1.2 は 12÷10、0.3 は 3÷10。だから 36 を 10×10＝<b>100</b> でわる → 0.36', chk: ["F('1.2')*F('0.3')==F(36,100)"] }; } },
      { k: 'point', cat: 'mid', lab: '小数点をうつ場所がわからない',
        teach: function () {
          return [
            { fig: eq('36 <span class="st-ar">→</span> 0.36'), say: '答えの<b>右はしから</b>、けた数の分だけ左へ数える（2けたなら 3 と 6 の前）', chk: [] },
            { fig: eq('0.3' + X + '0.2' + E + '0.06'), say: '3×2＝6。2けた必要なのに1けたしかない → 前に <b>0</b> をつけて 0.06', chk: ["F('0.3')*F('0.2')==F('0.06')"] },
            { fig: eq('0.5' + X + '0.4' + E + '0.20' + E + '0.2'), say: '5×4＝20 → 0.20。<b>最後の 0</b> は消していい → 0.2', chk: ["F('0.5')*F('0.4')==F('0.2')"] }
          ];
        },
        test: function () { for (;;) { var n = R(12, 99), k = R(2, 3); if (n % 10 === 0) continue; return { q: '整数で計算したら ' + n + '。小数点の下は合わせて ' + k + 'けた。答えは？', o: [ds(n, k), ds(n, k - 1), ds(n, k + 1)], a: 0, why: '右から ' + k + 'けた数えて小数点 → <b>' + ds(n, k) + '</b>（足りないけたは 0 をつける）', chk: [Q(ds(n, k)) + '==F(' + n + ',' + Math.pow(10, k) + ')'] }; } } }
    ],
    probe: ['mean', 'first', 'point'],
    alt: function (v) { // 片方だけ整数にして、あとでわる
      var pr = v.x * v.y, pl = v.px + v.py, a1 = v.x * v.y;
      return [
        { fig: eq(ds(v.x, v.px) + X + ds(v.y, v.py)), say: '別の見方：まず ' + ds(v.x, v.px) + ' を <b>10倍</b>して ' + v.x + ' にする（答えも10倍になる）', chk: [Q(ds(v.x, v.px)) + '*10==' + v.x] },
        { fig: eq(v.x + X + ds(v.y, v.py) + E + ds(a1, v.py)), say: (v.py ? '整数 × 小数：' : '整数 × 整数：') + v.x + ' × ' + ds(v.y, v.py) + ' ＝ ' + ds(a1, v.py), chk: [v.x + '*' + Q(ds(v.y, v.py)) + '==' + Q(ds(a1, v.py))] },
        { fig: eq(ds(a1, v.py) + D + '10' + E + ds(pr, pl)), say: '10倍した分を<b>10でわって</b>もどす → ' + ds(pr, pl), chk: [Q(ds(a1, v.py)) + '/10==' + Q(ds(pr, pl)), Q(ds(v.x, v.px)) + '*' + Q(ds(v.y, v.py)) + '==' + Q(ds(pr, pl))] }
      ];
    }
  };

  // ===== 小数のわり算（x/10 ÷ y/10 = q）=====
  U.dec_div = {
    pts: [
      { k: 'mean', cat: 'mean', lab: '「÷ 小数」って、何をする計算？',
        teach: function () {
          return [
            { fig: fig(strip(2, 3, function (i) { return i % 2 ? RED : BLUE; }), '3 L を 0.5 L ずつ'), say: '3 ÷ 0.5 は「3 の中に 0.5 が<b>いくつ入るか</b>」→ <b>6こ</b>', chk: ["3/F('0.5')==6"] },
            { fig: eq('3' + D + '0.5' + E + '6'), say: '1 より小さい数でわると、答えは<b>わられる数より大きく</b>なる', chk: ["3/F('0.5')>3"] }
          ];
        },
        test: function () { var N = R(2, 6); return { fig: fig(strip(2, N, function (i) { return i % 2 ? RED : BLUE; }), ''), q: N + ' ÷ 0.5 は「' + N + ' の中に 0.5 がいくつ入るか」。いくつ？', o: [String(2 * N), ds(N * 5, 1), ds(N * 10 + 5, 1)], a: 0, why: '1 の中に 0.5 は 2こ。' + N + ' なら <b>' + 2 * N + 'こ</b>', chk: [N + "/F('0.5')==" + 2 * N] }; } },
      { k: 'why', cat: 'first', lab: 'なぜ、両方を10倍していいの？',
        teach: function (v) {
          var q = v.x / v.y;
          return [
            { fig: eq('6' + D + '2' + E + '3　　60' + D + '20' + E + '3'), say: 'わられる数とわる数に<b>同じ数をかけても</b>、答えは変わらない', chk: ['6/2==3', '60/20==3'] },
            { fig: eq(ds(v.x, 1) + D + ds(v.y, 1) + E + v.x + D + v.y), say: 'だから両方を<b>10倍</b>して、わる数を整数にしていい', chk: [Q(ds(v.x, 1)) + '/' + Q(ds(v.y, 1)) + '==F(' + v.x + ',' + v.y + ')'] },
            { fig: eq(v.x + D + v.y + E + q), say: '整数のわり算なら、いつもの計算でとける → <b>' + q + '</b>', chk: [v.x + '/' + v.y + '==' + q] }
          ];
        },
        test: function () { for (;;) { var q = R(2, 9), y = R(11, 19), x = q * y; return { q: ds(x, 1) + D + ds(y, 1) + ' と<b>同じ答え</b>になる式は？', o: [x + D + y, x + D + ds(y, 1), ds(x, 1) + D + y], a: 0, why: '<b>両方</b>を10倍する → ' + x + D + y + '（片方だけ10倍すると答えが変わる）', chk: [Q(ds(x, 1)) + '/' + Q(ds(y, 1)) + '==F(' + x + ',' + y + ')', 'F(' + x + ')/' + Q(ds(y, 1)) + '!=F(' + x + ',' + y + ')'] }; } } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          var q = v.x / v.y;
          return [
            { fig: eq(ds(v.x, 1) + D + '<u>' + ds(v.y, 1) + '</u>'), say: '① <b>わる数</b>（÷ のうしろ）を見る。小数なので整数にしたい', chk: [] },
            { fig: eq(ds(v.y, 1) + X + '10' + E + v.y + '　' + ds(v.x, 1) + X + '10' + E + v.x), say: '② わる数も、わられる数も<b>10倍</b>', chk: [Q(ds(v.y, 1)) + '*10==' + v.y, Q(ds(v.x, 1)) + '*10==' + v.x] },
            { fig: eq(v.x + D + v.y + E + q), say: '③ 整数のわり算 → <b>' + q + '</b>（たしかめ：' + v.y + '×' + q + '＝' + v.x + '）', chk: [v.y + '*' + q + '==' + v.x] }
          ];
        },
        test: function () { var y = R(11, 19), q = R(2, 9), x = q * y; return { q: ds(x, 1) + D + ds(y, 1) + ' で、まず何をする？', o: ['両方を10倍して ' + x + D + y + ' にする', 'わる数だけ10倍して ' + ds(x, 1) + D + y + ' にする', '小数点を消して答えを10でわる'], a: 0, why: 'わる数を整数にするため、<b>両方</b>を同じだけ（10倍）', chk: [Q(ds(x, 1)) + '/' + Q(ds(y, 1)) + '==F(' + x + ',' + y + ')'] }; } },
      { k: 'intdiv', cat: 'mid', lab: '整数にしたあとの、わり算ができない', back: 'big_calc',
        teach: function (v) {
          var q = v.x / v.y, t = Math.floor(q / 10) * 10, s = [{ fig: eq(v.x + D + v.y), say: 'わる数 ' + v.y + ' が、' + v.x + ' の中に<b>いくつ入るか</b>を考える', chk: [] }];
          if (t) s.push({ fig: eq(v.y + X + t + E + v.y * t + '（' + v.x + ' から ひくと ' + (v.x - v.y * t) + '）'), say: 'まず大きく ' + t + 'こ分。のこり ' + (v.x - v.y * t), chk: [v.y + '*' + t + '==' + v.y * t] });
          s.push({ fig: eq(v.y + X + q + E + v.x), say: (t ? 'のこりの中に ' + (q - t) + 'こ。合わせて ' : '') + '<b>' + q + '</b>こ（かけ算でたしかめ）', chk: [v.y + '*' + q + '==' + v.x] });
          return s;
        },
        test: function () { var y = R(3, 9), q = R(12, 19), x = y * q; return { q: x + D + y + ' ＝ ？', o: [String(q), String(q + 1), String(q - 1)], a: 0, why: y + '×' + q + '＝' + x + ' だから <b>' + q + '</b>', chk: [x + '/' + y + '==' + q] }; } }
    ],
    probe: ['mean', 'why', 'intdiv'],
    alt: function (v) { // 0.1 がいくつ分
      var q = v.x / v.y;
      return [
        { fig: eq(ds(v.x, 1) + ' は 0.1 が <b>' + v.x + 'こ</b>'), say: '別の見方：0.1 を1こと数える', chk: [Q(ds(v.x, 1)) + "==F('0.1')*" + v.x] },
        { fig: eq(ds(v.y, 1) + ' は 0.1 が <b>' + v.y + 'こ</b>'), say: 'わる数も、0.1 が何こか数える', chk: [Q(ds(v.y, 1)) + "==F('0.1')*" + v.y] },
        { fig: eq(v.x + 'こ ÷ ' + v.y + 'こ' + E + q), say: '0.1 が ' + v.x + 'こ の中に、' + v.y + 'こ のかたまりは <b>' + q + '</b>こ', chk: [Q(ds(v.x, 1)) + '/' + Q(ds(v.y, 1)) + '==' + q] }
      ];
    }
  };
})();
