// つまずき探し：問題で止まった子が「どこがわからないか」を見つけ、そこだけ教え直してから、自分で解き、似た問題で確かめる。
// 単元ごとに「止まる所」(pts) を書いておく。教える文の数は、その問題の数を使い、chk（Python の式）で検算する（app-check/stuckcheck.js）。
// pts[i] = { k, cat: 'mean'|'first'|'mid', lab: 子どもの言葉, teach(v): [{fig, say, chk}], test(v): {q, o, a, why, chk}, back: 前の単元 }
// alt(v) = 別の教え方（たしかめでまちがえたとき）。probe = 「どこがわからないかわからない」ときに聞く順番（pts の k）
(function () {
  'use strict';
  var BLUE = '#2f6fd6', RED = '#e0457b', INK = '#1b1f2a', PAPER = '#fff', PITCH = '#e8f3e2';
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function coprime(lo, hi, xmin, xmax) { for (;;) { var y = R(lo, hi), x = R(xmin, Math.min(xmax, y - 1)); if (x >= 1 && gcd(x, y) === 1) return [x, y]; } } // x/y（x<y、約分ずみ）
  function F(n, d) { if (d === 1 || d == null) return '<b class="st-n">' + n + '</b>'; return '<span class="fr"><b>' + n + '</b><b>' + d + '</b></span>'; }
  function Fr(n, d) { var g = gcd(n, d); return F(n / g, d / g); } // 約分して表示
  function P(n, d) { return 'F(' + n + ',' + d + ')'; } // 検算の式
  // 分数の帯：1 を d こに分けたものを wholes 本ならべる。col(i) が i 番目の色（i は 0 から）
  function strip(d, wholes, col, lab) {
    var W = 288, x0 = 6, h = '<svg viewBox="0 0 300 ' + (wholes > 1 ? 66 : 50) + '" class="lv-bar">', ww = W / wholes;
    for (var w = 0; w < wholes; w++) {
      var X = x0 + ww * w; h += '<rect x="' + (X + 1).toFixed(1) + '" y="6" width="' + (ww - 2).toFixed(1) + '" height="36" rx="3" fill="' + PITCH + '" stroke="' + INK + '" stroke-width="2.5"/>';
      for (var j = 0; j < d; j++) { var i = w * d + j, c = col(i); var cx = X + 1 + (ww - 2) * j / d, cw = (ww - 2) / d; if (c) h += '<rect x="' + (cx + 1).toFixed(1) + '" y="7" width="' + (cw - 2).toFixed(1) + '" height="34" fill="' + c + '" class="lv-pop" style="animation-delay:' + (0.04 * i).toFixed(2) + 's"/>'; if (j) h += '<line x1="' + cx.toFixed(1) + '" y1="6" x2="' + cx.toFixed(1) + '" y2="42" stroke="' + INK + '" stroke-width="1.5"/>'; }
      if (wholes > 1) h += '<text x="' + (X + ww / 2).toFixed(1) + '" y="60" text-anchor="middle" font-size="13" font-weight="700" fill="' + INK + '">' + (lab ? lab(w) : '1') + '</text>';
    }
    return h + '</svg>';
  }
  function fig(svg, cap) { return '<figure class="lv-in lv-row">' + svg + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>'; }
  function eq(html) { var n = String(html).replace(/<span class="fr"><b>(\d+)<\/b><b>(\d+)<\/b><\/span>/g, '$1').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').split('\n').reduce(function (m, l) { return Math.max(m, l.length); }, 0); return '<figure class="lv-in lv-row"><div class="st-eq' + (n > 24 ? ' st-eq-xs' : n > 14 ? ' st-eq-s' : '') + '">' + html + '</div></figure>'; }
  function alt2(i) { return i % 2 ? RED : BLUE; }
  var X = ' × ', D = ' ÷ ', E = ' ＝ ';
  var U = {};

  // ===== 分数 ÷ 分数（a/b ÷ c/d）=====
  U.frac_div = {
    pts: [
      { k: 'mean', cat: 'mean', lab: '「分数でわる」って、何をする計算なの？',
        teach: function (v) {
          return [
            { fig: fig(strip(6, 1, function (i) { return Math.floor(i / 2) % 2 ? RED : BLUE; }), '6 の中に 2 が <b>3こ</b>'), say: '6 ÷ 2 は「6 の中に 2 が<b>いくつ入るか</b>」。答えは 3', chk: ['6/2==3'] },
            { fig: fig(strip(v.d, 1, alt2), '1 の中に ' + F(1, v.d) + ' が <b>' + v.d + 'こ</b>'), say: '分数でも同じ。1 ÷ ' + F(1, v.d) + ' は「1 の中に ' + F(1, v.d) + ' がいくつ？」→ <b>' + v.d + '</b>', chk: ['F(1)/' + P(1, v.d) + '==' + v.d] },
            { fig: eq(F(v.a, v.b) + D + F(v.c, v.d)), say: 'この問題は「' + F(v.a, v.b) + ' の中に ' + F(v.c, v.d) + ' が<b>いくつ入るか</b>」を聞いている', chk: [] }
          ];
        },
        test: function () { var N = R(2, 3), k = R(3, 5); return { fig: fig(strip(k, N, alt2), ''), q: N + ' ÷ ' + F(1, k) + ' は「' + N + ' の中に ' + F(1, k) + ' がいくつ入るか」。いくつ？', o: [String(N * k), F(N, k), String(N + k)], a: 0, why: '1 の中に ' + F(1, k) + ' が ' + k + 'こ。' + N + ' なら ' + k + ' × ' + N + ' ＝ <b>' + N * k + 'こ</b>', chk: ['F(' + N + ')/' + P(1, k) + '==' + N * k, P(N, k) + '!=' + N * k, N + k + '!=' + N * k] }; } },
      { k: 'rec', cat: 'mean', lab: '「逆数」「ひっくり返す」がわからない', back: 'frac_basic',
        teach: function (v) {
          return [
            { fig: eq(F(v.c, v.d) + ' <span class="st-ar">→</span> ' + F(v.d, v.c)), say: '<b>逆数</b>＝分子と分母を<b>入れかえた数</b>。' + F(v.c, v.d) + ' の逆数は ' + F(v.d, v.c), chk: [P(v.c, v.d) + '*' + P(v.d, v.c) + '==1'] },
            { fig: eq(F(v.c, v.d) + X + F(v.d, v.c) + E + '1'), say: 'もとの数と逆数をかけると、いつも <b>1</b> になる', chk: [P(v.c, v.d) + '*' + P(v.d, v.c) + '==1'] },
            { fig: eq('3' + E + F(3, 1) + ' <span class="st-ar">→</span> ' + F(1, 3)), say: '整数は分母が 1 の分数と考える。3 の逆数は ' + F(1, 3), chk: ['F(3,1)*F(1,3)==1'] }
          ];
        },
        test: function () { var f = coprime(3, 9, 2, 5), x = f[0], y = f[1]; return { q: F(x, y) + ' の逆数は？', o: [F(y, x), F(x, y), '1'], a: 0, why: '分子と分母を入れかえて <b>' + F(y, x) + '</b>。' + F(x, y) + X + F(y, x) + E + '1', chk: [P(x, y) + '*' + P(y, x) + '==1', P(x, y) + '!=1'] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          return [
            { fig: eq(F(v.a, v.b) + D + '<u>' + F(v.c, v.d) + '</u>'), say: '見るのは <b>÷ のうしろ</b>（わる数）の ' + F(v.c, v.d) + ' だけ', chk: [] },
            { fig: eq(F(v.c, v.d) + ' <span class="st-ar">→</span> ' + F(v.d, v.c)), say: 'わる数を<b>ひっくり返す</b>（逆数にする）', chk: [P(v.c, v.d) + '*' + P(v.d, v.c) + '==1'] },
            { fig: eq(F(v.a, v.b) + X + F(v.d, v.c)), say: '÷ を <b>×</b> にかえる。前の ' + F(v.a, v.b) + ' はそのまま', chk: [P(v.a, v.b) + '/' + P(v.c, v.d) + '==' + P(v.a, v.b) + '*' + P(v.d, v.c)] }
          ];
        },
        test: function (v) { return { q: F(v.a, v.b) + D + F(v.c, v.d) + ' を、かけ算になおすと？', o: [F(v.a, v.b) + X + F(v.d, v.c), F(v.a, v.b) + X + F(v.c, v.d), F(v.b, v.a) + X + F(v.c, v.d)], a: 0, why: 'わる数 ' + F(v.c, v.d) + ' だけをひっくり返して、÷ を × に。前の数は<b>そのまま</b>', chk: [P(v.a, v.b) + '/' + P(v.c, v.d) + '==' + P(v.a, v.b) + '*' + P(v.d, v.c)] }; } },
      { k: 'why', cat: 'first', lab: 'なぜ「ひっくり返してかける」の？',
        teach: function (v) {
          var W = Math.ceil(v.c / v.d), red = function (i) { return i < v.c ? RED : null; };
          return [
            { fig: fig(strip(v.d, 1, function () { return BLUE; }), '1 の中に ' + F(1, v.d) + ' が ' + v.d + 'こ'), say: '1 を ' + v.d + 'こに分けた1こが ' + F(1, v.d) + '。1 の中に <b>' + v.d + 'こ</b>', chk: ['F(1)/' + P(1, v.d) + '==' + v.d] },
            { fig: fig(strip(v.d, W, red), F(v.c, v.d) + ' ＝ ' + F(1, v.d) + ' が ' + v.c + 'こ'), say: 'わる数 ' + F(v.c, v.d) + ' は、' + F(1, v.d) + ' が <b>' + v.c + 'こ</b>のかたまり', chk: [P(v.c, v.d) + '==' + v.c + '*' + P(1, v.d)] },
            { fig: eq('1' + D + F(v.c, v.d) + E + v.d + D + v.c + E + F(v.d, v.c)), say: '1 の中の ' + v.d + 'こ を、' + v.c + 'こ ずつのかたまりにすると <b>' + F(v.d, v.c) + ' こ分</b>', chk: ['F(1)/' + P(v.c, v.d) + '==' + P(v.d, v.c), 'F(' + v.d + ')/' + v.c + '==' + P(v.d, v.c)] },
            { fig: eq('1' + D + F(v.c, v.d) + E + '1' + X + F(v.d, v.c)), say: 'つまり「' + F(v.c, v.d) + ' でわる」は「<b>' + F(v.d, v.c) + ' をかける</b>」と同じ！', chk: ['F(1)/' + P(v.c, v.d) + '==F(1)*' + P(v.d, v.c)] },
            { fig: eq(F(v.a, v.b) + D + F(v.c, v.d) + E + F(v.a, v.b) + X + F(v.d, v.c)), say: '1 のかわりに ' + F(v.a, v.b) + ' でも同じ。だから<b>ひっくり返してかける</b>', chk: [P(v.a, v.b) + '/' + P(v.c, v.d) + '==' + P(v.a, v.b) + '*' + P(v.d, v.c)] }
          ];
        },
        test: function () { var f = coprime(5, 9, 2, 3), x = f[0], y = f[1]; return { fig: fig(strip(y, 1, function (i) { return Math.floor(i / x) % 2 ? BLUE : RED; }), ''), q: '1 ÷ ' + F(x, y) + ' は？（1 の中に ' + F(x, y) + ' がいくつ？）', o: [F(y, x), F(x, y), String(y)], a: 0, why: '1 の中に ' + F(1, y) + ' が ' + y + 'こ。' + x + 'こずつなら ' + y + ' ÷ ' + x + ' ＝ <b>' + F(y, x) + 'こ</b>', chk: ['F(1)/' + P(x, y) + '==' + P(y, x), P(x, y) + '!=' + P(y, x), y + '!=' + P(y, x)] }; } },
      { k: 'mul', cat: 'mid', lab: 'ひっくり返したあとの、かけ算ができない', back: 'frac_mul',
        teach: function (v) {
          var n = v.a * v.d, dd = v.b * v.c;
          return [
            { fig: eq(F(v.a, v.b) + X + F(v.d, v.c)), say: '分数 × 分数は、<b>分子どうし</b>・<b>分母どうし</b>をかける', chk: [] },
            { fig: eq('<span class="fr"><b>' + v.a + '×' + v.d + '</b><b>' + v.b + '×' + v.c + '</b></span>' + E + F(n, dd)), say: '分子 ' + v.a + '×' + v.d + '＝<b>' + n + '</b>、分母 ' + v.b + '×' + v.c + '＝<b>' + dd + '</b>', chk: [P(v.a, v.b) + '*' + P(v.d, v.c) + '==' + P(n, dd)] }
          ];
        },
        test: function () {
          for (;;) { var a = R(1, 4), b = R(a + 1, 7), c = R(1, 6), d = R(c + 1, 9); if (gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(a * c, b * d) > 1) continue; var ok = (a * c) / (b * d), w1 = (a + c) / (b + d), w2 = (a * d) / (b * c); if (w1 === ok || w2 === ok || w1 === w2) continue;
            return { q: F(a, b) + X + F(c, d) + ' ＝ ？', o: [F(a * c, b * d), F(a + c, b + d), F(a * d, b * c)], a: 0, why: '分子 ' + a + '×' + c + '＝' + a * c + '、分母 ' + b + '×' + d + '＝' + b * d + ' → <b>' + F(a * c, b * d) + '</b>（たしたり、ななめにかけたりしない）', chk: [P(a, b) + '*' + P(c, d) + '==' + P(a * c, b * d), P(a + c, b + d) + '!=' + P(a * c, b * d), P(a * d, b * c) + '!=' + P(a * c, b * d)] }; }
        } },
      { k: 'red', cat: 'mid', lab: '約分のしかたがわからない', back: 'frac_basic',
        teach: function (v) {
          var n = v.a * v.d, dd = v.b * v.c, g = gcd(n, dd);
          var s = [{ fig: eq(F(6, 8) + E + F(3, 4)), say: '<b>約分</b>＝分子と分母を<b>同じ数でわって</b>小さくすること。' + F(6, 8) + ' は 2 でわって ' + F(3, 4), chk: ['F(6,8)==F(3,4)'] }];
          if (g > 1) s.push({ fig: eq(F(n, dd) + E + '<span class="fr"><b>' + n + '÷' + g + '</b><b>' + dd + '÷' + g + '</b></span>' + E + Fr(n, dd)), say: 'この問題の ' + F(n, dd) + ' は、分子も分母も <b>' + g + '</b> でわれる', chk: [P(n, dd) + '==' + P(n / g, dd / g), 'gcd(' + n / g + ',' + dd / g + ')==1'] });
          else s.push({ fig: eq(F(n, dd)), say: 'この問題の ' + F(n, dd) + ' は、分子と分母を両方われる数がない（1 だけ）→ <b>約分しなくていい</b>', chk: ['gcd(' + n + ',' + dd + ')==1'] });
          return s;
        },
        test: function () { var f = coprime(3, 7, 1, 5), x = f[0], y = f[1], m = R(2, 6); return { q: F(x * m, y * m) + ' を約分すると？', o: [F(x, y), F(x, y * m), F(x * m, y)], a: 0, why: x * m + ' と ' + y * m + ' は両方 ' + m + ' でわれる → <b>' + F(x, y) + '</b>（分子と分母の<b>両方</b>をわる）', chk: [P(x * m, y * m) + '==' + P(x, y), 'gcd(' + x + ',' + y + ')==1', P(x, y * m) + '!=' + P(x, y), P(x * m, y) + '!=' + P(x, y)] }; } },
      { k: 'box', cat: 'mid', lab: '答えの入れ方（箱）がわからない',
        teach: function (v) {
          var n = v.a * v.d, dd = v.b * v.c, g = gcd(n, dd), rn = n / g, rd = dd / g;
          var s = [{ fig: eq('<span class="st-bx">分子</span><br>―――<br><span class="st-bx">分母</span>'), say: '答えの<b>上の箱に分子</b>、<b>下の箱に分母</b>を入れる', chk: [] }];
          if (rd === 1) s.push({ fig: eq('<span class="st-bx">整数</span>'), say: '答えがわり切れて整数になったら、<b>整数の箱</b>に入れる', chk: [] });
          else if (rn > rd) s.push({ fig: eq(F(rn, rd) + E + Math.floor(rn / rd) + F(rn % rd, rd)), say: '1 より大きい答えは、' + F(rn, rd) + ' のままでも、整数の箱を使って ' + Math.floor(rn / rd) + 'と' + F(rn % rd, rd) + ' でもいい', chk: [P(rn, rd) + '==' + Math.floor(rn / rd) + '+' + P(rn % rd, rd)] });
          return s;
        },
        test: function () { for (;;) { var d = R(2, 6), n = R(d + 1, 4 * d), w = Math.floor(n / d), r = n % d; if (!r || r === w) continue; return { q: F(n, d) + ' を整数の箱も使って書くと？', o: [w + 'と' + F(r, d), r + 'と' + F(w, d), w + 'と' + F(n, d)], a: 0, why: n + ' ÷ ' + d + ' ＝ ' + w + ' あまり ' + r + ' → <b>' + w + 'と' + F(r, d) + '</b>', chk: [P(n, d) + '==' + w + '+' + P(r, d), r + '<' + d] }; } } }
    ],
    probe: ['rec', 'first', 'mul', 'red'],
    alt: function (v) {
      var L = lcm(v.b, v.d), A = v.a * L / v.b, C = v.c * L / v.d, s = [];
      if (v.b === v.d) s.push({ fig: eq(F(v.a, v.b) + D + F(v.c, v.d)), say: '別の見方：<b>分母がそろっている</b>ときを考えよう', chk: [] });
      else s.push({ fig: eq(F(v.a, v.b) + E + F(A, L) + '　' + F(v.c, v.d) + E + F(C, L)), say: '別の見方：まず<b>分母をそろえる</b>（通分）', chk: [P(v.a, v.b) + '==' + P(A, L), P(v.c, v.d) + '==' + P(C, L)] });
      var big = Math.max(Math.ceil(A / L), Math.ceil(C / L));
      if (L <= 24 && big <= 3) s.push({ fig: fig(strip(L, Math.ceil(A / L), function (i) { return i < A ? BLUE : null; }), F(1, L) + ' が ' + A + 'こ') + fig(strip(L, Math.ceil(C / L), function (i) { return i < C ? RED : null; }), F(1, L) + ' が ' + C + 'こ'), say: F(1, L) + ' が <b>' + A + 'こ</b>の中に、' + C + 'こ のかたまりがいくつ？', chk: [] });
      else s.push({ fig: eq(F(A, L) + D + F(C, L)), say: F(1, L) + ' が <b>' + A + 'こ</b>の中に、' + C + 'こ のかたまりがいくつ？', chk: [] });
      s.push({ fig: eq(A + D + C + E + Fr(A, C)), say: '分母が同じなら、<b>分子どうしをわる</b>だけ → ' + Fr(A, C), chk: [P(v.a, v.b) + '/' + P(v.c, v.d) + '==' + P(A, C)] });
      s.push({ fig: eq(F(v.a, v.b) + X + F(v.d, v.c) + E + Fr(A, C)), say: 'ひっくり返してかけた答えと<b>同じ</b>になる！', chk: [P(v.a, v.b) + '*' + P(v.d, v.c) + '==' + P(A, C)] });
      return s;
    }
  };

  // 単元を持っているか
  function has(id) { return !!U[id]; }
  window.Stuck = { U: U, has: has, gcd: gcd, F: F, Fr: Fr, P: P, strip: strip, fig: fig, eq: eq, alt2: alt2, COL: { BLUE: BLUE, RED: RED, INK: INK } };
})();
