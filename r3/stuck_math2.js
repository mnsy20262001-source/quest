// つまずき探し：算数の単元その2（倍数と約数・平均・割合・面積・円・体積・速さ・比・文字と式・比例・場合の数）
// 数はすべて chk（Python）で検算する：app-check/stuckcheck.js
(function () {
  'use strict';
  var S = window.Stuck; if (!S || !S.ds) return;
  var U = S.U, F = S.F, Fr = S.Fr, P = S.P, strip = S.strip, fig = S.fig, eq = S.eq, gcd = S.gcd, ds = S.ds, Q = S.Q, grid = S.grid, bars = S.bars, R = S.R, BLUE = S.COL.BLUE, RED = S.COL.RED;
  var X = ' × ', D = ' ÷ ', E = ' ＝ ', PL = ' ＋ ', MI = ' − ';
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function divs(n) { var r = []; for (var i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; }
  function mults(n, upto) { var r = []; for (var m = n; m <= upto; m += n) r.push(m); return r; }
  function hl(list, set) { return list.map(function (x) { return set.indexOf(x) >= 0 ? '<b style="color:#A50044">' + x + '</b>' : x; }).join('、'); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ===== 倍数と約数（最小公倍数・最大公約数）=====
  U.lcm_gcd = {
    pts: [
      { k: 'bai', cat: 'mean', lab: '「倍数」ってなに？',
        teach: function () { return [
          { fig: eq('4' + X + '1, 4' + X + '2, 4' + X + '3 …'), say: '<b>4 の倍数</b>＝4 に 1, 2, 3 …をかけた数', chk: [] },
          { fig: eq('4、8、12、16 …'), say: '4 ずつふえていく数。<b>いくらでも</b>ある', chk: ['all(x%4==0 for x in [4,8,12,16])'] }
        ]; },
        test: function () { var n = R(3, 9), k = R(3, 7); while (k % n === 0) k++; return { q: n + ' の倍数はどれ？', o: [String(n * k), String(n * k + 1), String(n + k)], a: 0, why: n + X + k + E + '<b>' + n * k + '</b>。' + n + ' でわり切れる数が ' + n + ' の倍数', chk: [(n * k) + '%' + n + '==0', (n * k + 1) + '%' + n + '!=0', (n + k) + '%' + n + '!=0'] }; } },
      { k: 'yaku', cat: 'mean', lab: '「約数」ってなに？',
        teach: function () { return [
          { fig: eq('12' + D + '1, 2, 3, 4, 6, 12'), say: '<b>12 の約数</b>＝12 を<b>わり切れる</b>数', chk: ['all(12%x==0 for x in [1,2,3,4,6,12])'] },
          { fig: eq('12' + D + '5' + E + '2 あまり 2'), say: '5 はわり切れないので約数ではない。約数は<b>かぎられた数</b>だけ', chk: ['12%5==2'] }
        ]; },
        test: function () { for (;;) { var n = pick([12, 18, 20, 24, 30, 36]), ds0 = divs(n).filter(function (x) { return x > 1 && x < n; }), d = pick(ds0), w1 = d + 1, w2 = n + d; if (n % w1 === 0) continue; return { q: n + ' の約数はどれ？', o: [String(d), String(w1), String(w2)], a: 0, why: n + D + d + E + (n / d) + '（わり切れる）→ <b>' + d + '</b>', chk: [n + '%' + d + '==0', n + '%' + w1 + '!=0', n + '%' + w2 + '!=0'] }; } } },
      { k: 'kou', cat: 'mean', lab: '「公」「最小」「最大」の意味がわからない',
        teach: function (v) {
          var a = v.a, b = v.b;
          if (v.k === 'lcm') { var L = lcm(a, b), up = L * 2, A = mults(a, up), B = mults(b, up), C = A.filter(function (x) { return B.indexOf(x) >= 0; });
            return [
              { fig: eq(a + '：' + hl(A, C) + '<br>' + b + '：' + hl(B, C)), say: '<b>公倍数</b>＝' + a + ' にも ' + b + ' にも<b>共通</b>の倍数（赤）', chk: C.map(function (x) { return x + '%' + a + '==0 and ' + x + '%' + b + '==0'; }) },
              { fig: eq('<b style="color:#A50044">' + L + '</b>'), say: 'その中で<b>いちばん小さい</b>のが<b>最小</b>公倍数 → ' + L, chk: [L + '==lcm(' + a + ',' + b + ')'] }
            ]; }
          var g = gcd(a, b), DA = divs(a), DB = divs(b), CC = DA.filter(function (x) { return DB.indexOf(x) >= 0; });
          return [
            { fig: eq(a + '：' + hl(DA, CC) + '<br>' + b + '：' + hl(DB, CC)), say: '<b>公約数</b>＝' + a + ' も ' + b + ' もわり切れる<b>共通</b>の約数（赤）', chk: CC.map(function (x) { return a + '%' + x + '==0 and ' + b + '%' + x + '==0'; }) },
            { fig: eq('<b style="color:#A50044">' + g + '</b>'), say: 'その中で<b>いちばん大きい</b>のが<b>最大</b>公約数 → ' + g, chk: [g + '==gcd(' + a + ',' + b + ')'] }
          ];
        },
        test: function () { return { q: '「最大公約数」の「公」は、どういう意味？', o: ['両方に共通の', '公園の', 'いちばん大きい'], a: 0, why: '「公」は<b>両方に共通</b>という意味。「最大」がいちばん大きい', chk: [] }; } },
      { k: 'first', cat: 'first', lab: 'さがし方の順番を、最初から教えて',
        teach: function (v) {
          var a = v.a, b = v.b, big = Math.max(a, b), sm = Math.min(a, b);
          if (v.k === 'lcm') { var L = lcm(a, b), M = mults(big, L);
            return [
              { fig: eq(big + ' の倍数：' + hl(M, [L])), say: '① <b>大きい方</b>の ' + big + ' の倍数を、小さい順に書く', chk: [] },
              { fig: eq(M.map(function (m) { return m % sm ? m + '：' + sm + ' でわれない' : '<b style="color:#A50044">' + m + '：' + sm + ' でわり切れる ○</b>'; }).join('<br>')), say: '② ' + sm + ' でわり切れるか、1つずつためす。最初の○が答え → <b>' + L + '</b>', chk: [L + '==lcm(' + a + ',' + b + ')'] }
            ]; }
          var g = gcd(a, b), Ds = divs(sm).reverse().filter(function (x) { return x >= g; });
          return [
            { fig: eq(sm + ' の約数（大きい順）：' + divs(sm).reverse().join('、')), say: '① <b>小さい方</b>の ' + sm + ' の約数を、大きい順に書く', chk: [] },
            { fig: eq(Ds.map(function (x) { return big % x ? x + '：' + big + ' をわれない' : '<b style="color:#A50044">' + x + '：' + big + ' もわり切れる ○</b>'; }).join('<br>')), say: '② ' + big + ' もわり切れるか、大きい方からためす。最初の○が答え → <b>' + g + '</b>', chk: [g + '==gcd(' + a + ',' + b + ')'] }
          ];
        },
        test: function () { for (;;) { var a = R(2, 6) * 2, b = R(2, 5) * 3, L = lcm(a, b); if (a === b || L === a * b || L > 60 || L === Math.max(a, b)) continue; return { q: a + ' と ' + b + ' の最小公倍数は？', o: [String(L), String(a * b), String(gcd(a, b))], a: 0, why: Math.max(a, b) + ' の倍数で、' + Math.min(a, b) + ' でもわり切れる最初の数 → <b>' + L + '</b>（' + a * b + ' はかけただけ、' + gcd(a, b) + ' は最大公約数）', chk: [L + '==lcm(' + a + ',' + b + ')', a * b + '!=' + L, gcd(a, b) + '!=' + L] }; } } }
    ],
    probe: ['bai', 'yaku', 'kou', 'first']
  };

  // ===== 平均 =====
  U.avg = {
    pts: [
      { k: 'what', cat: 'mean', lab: '「平均」ってなに？',
        teach: function (v) {
          // v82：問題の数で平らにすると答えが出てしまうので、別の数の「れい」で見せる
          var s0 = v.arr.reduce(function (x, y) { return x + y; }, 0), m0 = s0 / v.arr.length;
          var arr = m0 === 6 ? [3, 7, 2, 8] : [4, 8, 3, 9], s = arr.reduce(function (x, y) { return x + y; }, 0), m = s / arr.length;
          return [
            { fig: fig(bars(arr), arr.join('、')), say: 'でこぼこの数を…', chk: [] },
            { fig: fig(bars(arr, m), '平らにすると ' + m), say: '多い所から少ない所へ分けて、<b>みんな同じ</b>にした数が<b>平均</b> → ' + m, chk: [s + '==' + m + '*' + arr.length] }
          ];
        },
        test: function () { var a = R(2, 9), d = R(1, 4); if (a === d) a++; return { fig: fig(bars([a, a + 2 * d]), ''), q: a + ' と ' + (a + 2 * d) + ' を平らにならすと？', o: [String(a + d), String(2 * a + 2 * d), String(2 * d)], a: 0, why: (a + 2 * d) + ' から ' + d + ' を ' + a + ' にあげると、どちらも <b>' + (a + d) + '</b>', chk: ['(' + a + '+' + (a + 2 * d) + ')/2==' + (a + d)] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          var arr = v.arr, s = arr.reduce(function (x, y) { return x + y; }, 0), n = arr.length;
          return [
            { fig: eq(arr.join(PL) + E + s), say: '① ぜんぶ<b>たす</b>（合計）→ ' + s, chk: ['sum([' + arr.join(',') + '])==' + s] },
            { fig: eq('こ数：' + n + 'こ'), say: '② 数が<b>何こ</b>あるか数える → ' + n + 'こ', chk: ['len([' + arr.join(',') + '])==' + n] },
            { fig: eq(s + D + n + E + s / n), say: '③ <b>合計 ÷ こ数</b> → ' + s / n, chk: [s + '/' + n + '==' + s / n] }
          ];
        },
        test: function () { for (;;) { var n = 3, arr = [R(2, 12), R(2, 12), R(2, 12)], s = arr[0] + arr[1] + arr[2]; if (s % n) continue; return { q: arr.join('、') + ' の平均は？', o: [String(s / n), String(s), String(s - n)], a: 0, why: '合計 ' + s + ' ÷ こ数 3 ＝ <b>' + s / n + '</b>（' + s + ' は合計のまま）', chk: [s + '/3==' + s / n] }; } } },
      { k: 'count', cat: 'mid', lab: '0 があるときの、こ数がわからない',
        teach: function () { return [
          { fig: fig(bars([6, 0, 3]), '6、0、3'), say: '0 点の日も「1回」やった日。<b>こ数に入れる</b>', chk: [] },
          { fig: eq('(6 ＋ 0 ＋ 3)' + D + '3' + E + '3'), say: '合計 9 を <b>3</b> でわる（2 でわると まちがい）', chk: ['(6+0+3)/3==3', '(6+0+3)/2!=3'] }
        ]; },
        test: function () { for (;;) { var a = R(2, 9), b = R(2, 9), s = a + b; if (s % 3 || s % 2) continue; return { q: a + '、0、' + b + ' の平均は？', o: [String(s / 3), String(s / 2), String(s)], a: 0, why: '0 もこ数に入れて 3こ。' + s + ' ÷ 3 ＝ <b>' + s / 3 + '</b>', chk: ['(' + a + '+0+' + b + ')/3==' + s / 3, s / 2 + '!=' + s / 3] }; } } }
    ],
    probe: ['what', 'first', 'count'],
    alt: function (v) { // 仮の平均（いちばん小さい数より、いくつ多いか）
      var arr = v.arr, mn = Math.min.apply(null, arr), df = arr.map(function (x) { return x - mn; }), sd = df.reduce(function (x, y) { return x + y; }, 0), n = arr.length, m = mn + sd / n;
      return [
        { fig: eq(arr.join('、')), say: '別の見方：いちばん小さい <b>' + mn + '</b> を「もと」にする', chk: [] },
        { fig: eq(df.join('、')), say: 'それぞれ ' + mn + ' より<b>いくつ多いか</b>：' + df.join('、'), chk: [] },
        { fig: eq(sd + D + n + E + sd / n), say: '多い分だけ平均する：' + sd + ' ÷ ' + n + ' ＝ ' + sd / n, chk: [sd + '/' + n + '==F(' + sd + ',' + n + ')'] },
        { fig: eq(mn + PL + sd / n + E + m), say: 'もとの ' + mn + ' にたす → <b>' + m + '</b>（合計 ÷ こ数 と同じ）', chk: ['sum([' + arr.join(',') + '])/' + n + '==' + m] }
      ];
    }
  };

  // ===== 割合・百分率 =====
  function pinfo(v) { // もとにする量・くらべる量・割合
    if (v.k === 'p1') return { moto: v.base + '円', kura: '？', wari: v.pc + '%', ask: 'くらべる量', f: 'くらべる量 ＝ もとにする量 × 割合', ex: v.base + X + ds(v.pc, 2) + E + v.base * v.pc / 100, chk: [v.base + '*' + Q(ds(v.pc, 2)) + '==' + v.base * v.pc / 100] };
    if (v.k === 'p2') return { moto: v.all + '人', kura: v.part + '人', wari: '？', ask: '割合', f: '割合 ＝ くらべる量 ÷ もとにする量', ex: v.part + D + v.all + E + ds(v.part * 100 / v.all, 2) + ' → ' + v.part * 100 / v.all + '%', chk: ['F(' + v.part + ',' + v.all + ')==' + Q(ds(v.part * 100 / v.all, 2))] };
    var base = v.cmp * 100 / v.pc; return { moto: '？（ある数）', kura: String(v.cmp), wari: v.pc + '%', ask: 'もとにする量', f: 'もとにする量 ＝ くらべる量 ÷ 割合', ex: v.cmp + D + ds(v.pc, 2) + E + base, chk: [v.cmp + '/' + Q(ds(v.pc, 2)) + '==' + base] };
  }
  U.percent = {
    pts: [
      { k: 'pct', cat: 'mean', lab: '「%（パーセント）」ってなに？',
        teach: function () { return [
          { fig: fig(grid(10, 10, function (c, r) { return r * 10 + c < 30 ? RED : null; }), '100マス中 30マス'), say: '<b>%</b>＝全体を <b>100</b> としたとき、いくつ分か。30% は 100 のうち 30', chk: [] },
          { fig: eq('30%' + E + '0.3　　1%' + E + '0.01'), say: '計算に使うときは <b>100 でわって</b>小数にする', chk: ["F(30,100)==F('0.3')", "F(1,100)==F('0.01')"] }
        ]; },
        test: function () { var p = pick([5, 15, 25, 35, 45, 60, 75, 80]); return { q: p + '% を小数で表すと？', o: [ds(p, 2), String(p), ds(p, 1)], a: 0, why: p + ' ÷ 100 ＝ <b>' + ds(p, 2) + '</b>', chk: ['F(' + p + ',100)==' + Q(ds(p, 2))] }; } },
      { k: 'moto', cat: 'mean', lab: '「もとにする量」「くらべる量」がわからない',
        teach: function (v) { var I = pinfo(v); return [
          { fig: eq('もとにする量 ＝ <b>全体</b>（100% にあたる）'), say: '「<b>〜の</b> ○%」「<b>〜のうち</b>」の「〜」が、もとにする量', chk: [] },
          { fig: eq('くらべる量 ＝ その<b>一部</b>'), say: 'もとにする量とくらべている数が、くらべる量', chk: [] },
          { fig: eq('もと：' + I.moto + '　くらべる：' + I.kura + '　割合：' + I.wari), say: 'この問題では、わからないのは <b>' + I.ask + '</b>', chk: [] }
        ]; },
        test: function () { for (;;) { var all = pick([20, 25, 40, 50, 200, 300]), part = R(2, all - 1); if (part * 100 % all) continue; return { q: all + '人のうち ' + part + '人 がサッカー好き。<b>もとにする量</b>は？', o: [all + '人', part + '人', part * 100 / all + '%'], a: 0, why: '「' + all + '人<b>のうち</b>」→ 全体の <b>' + all + '人</b> がもとにする量', chk: [] }; } } },
      { k: 'first', cat: 'first', lab: 'どの式を使えばいいかわからない',
        teach: function (v) { var I = pinfo(v); return [
          { fig: eq('くらべる量 ＝ もとにする量 × 割合'), say: 'もとになる式は<b>1つだけ</b>。「もと × 割合 ＝ くらべる」', chk: [] },
          { fig: eq(I.f), say: 'わからないのが <b>' + I.ask + '</b> なので、この形にする', chk: [] },
          { fig: eq(I.ex), say: '% は 100 でわってから使う', chk: I.chk }
        ]; },
        test: function () { return { q: '「400円の 20%」を求める式は？', o: ['400 × 0.2', '400 ÷ 0.2', '400 × 20'], a: 0, why: 'くらべる量 ＝ もとにする量 × 割合 → 400 × <b>0.2</b> ＝ 80', chk: ["400*F('0.2')==80"] }; } }
    ],
    probe: ['pct', 'moto', 'first'],
    alt: function (v) { // 1% あたりで考える
      if (v.k === 'p1') { var one = v.base / 100; return [
        { fig: eq('1%' + E + v.base + D + '100' + E + ds(v.base, 2)), say: '別の見方：まず <b>1%</b> がいくつか（100こに分けた1こ）', chk: [v.base + '/100==' + Q(ds(v.base, 2))] },
        { fig: eq(v.pc + '%' + E + ds(v.base, 2) + X + v.pc + E + v.base * v.pc / 100), say: v.pc + '% はその <b>' + v.pc + 'こ分</b>', chk: [Q(ds(v.base, 2)) + '*' + v.pc + '==' + v.base * v.pc / 100] }
      ]; }
      if (v.k === 'p3') { var o3 = v.cmp / v.pc; return [
        { fig: eq(v.pc + '%' + E + v.cmp), say: '別の見方：' + v.pc + '% が ' + v.cmp + ' なら、<b>1%</b> は ' + v.cmp + ' ÷ ' + v.pc, chk: [] },
        { fig: eq('1%' + E + Fr(v.cmp, v.pc)), say: '1% ＝ ' + Fr(v.cmp, v.pc), chk: ['F(' + v.cmp + ',' + v.pc + ')==F(' + v.cmp + ')/' + v.pc] },
        { fig: eq('100%' + E + Fr(v.cmp, v.pc) + X + '100' + E + v.cmp * 100 / v.pc), say: 'もとにする量は <b>100%</b> → 100こ分 ＝ ' + v.cmp * 100 / v.pc, chk: ['F(' + v.cmp + ',' + v.pc + ')*100==' + v.cmp * 100 / v.pc] }
      ]; }
      var per = 100 / v.all; return [
        { fig: eq(v.all + '人' + E + '100%'), say: '別の見方：全体の ' + v.all + '人 を <b>100%</b> とする', chk: [] },
        { fig: eq('1人' + E + '100' + D + v.all + E + Fr(100, v.all) + '%'), say: '<b>1人</b>は 100 ÷ ' + v.all + ' ％ 分', chk: ['F(100,' + v.all + ')==F(100)/' + v.all] },
        { fig: eq(v.part + '人' + E + Fr(100, v.all) + X + v.part + E + v.part * 100 / v.all + '%'), say: v.part + '人 なら その ' + v.part + 'こ分', chk: ['F(100,' + v.all + ')*' + v.part + '==' + v.part * 100 / v.all] }
      ];
    }
  };

  // ===== 三角形・四角形の面積 =====
  U.area = {
    pts: [
      { k: 'h', cat: 'mean', lab: '「高さ」がどこかわからない',
        teach: function () { return [
          { fig: eq('高さ ＝ 底辺に<b>垂直</b>（直角）な長さ'), say: '底辺から、まっすぐ上（直角）に測った長さが<b>高さ</b>', chk: [] },
          { fig: eq('ななめの辺 ≠ 高さ'), say: '平行四辺形や三角形の<b>ななめの辺の長さ</b>は、高さではない', chk: [] }
        ]; },
        test: function () { return { q: '平行四辺形の「高さ」はどれ？', o: ['底辺に垂直な長さ', 'ななめの辺の長さ', '底辺の長さ'], a: 0, why: '高さは、底辺と<b>直角</b>になる向きに測った長さ', chk: [] }; } },
      { k: 'first', cat: 'first', lab: 'どの公式を使えばいいかわからない',
        teach: function (v) {
          if (v.k === 'a1') return [{ fig: eq('三角形 ＝ 底辺 × 高さ ÷ 2'), say: '三角形は「<b>÷ 2</b>」がつく', chk: [] }, { fig: eq(v.b + X + v.h + D + '2' + E + v.b * v.h / 2), say: '底辺 ' + v.b + '、高さ ' + v.h + ' を入れる', chk: [v.b + '*' + v.h + '/2==' + v.b * v.h / 2] }];
          if (v.k === 'a2') return [{ fig: eq('平行四辺形 ＝ 底辺 × 高さ'), say: '平行四辺形は <b>÷ 2 なし</b>', chk: [] }, { fig: eq(v.b + X + v.h + E + v.b * v.h), say: '底辺 ' + v.b + '、高さ ' + v.h + ' を入れる', chk: [v.b + '*' + v.h + '==' + v.b * v.h] }];
          return [{ fig: eq('台形 ＝ (上底 ＋ 下底) × 高さ ÷ 2'), say: '台形は<b>上と下をたしてから</b>かける', chk: [] }, { fig: eq('(' + v.u + PL + v.l + ')' + X + v.h + D + '2' + E + (v.u + v.l) * v.h / 2), say: 'かっこの中（' + v.u + '＋' + v.l + '＝' + (v.u + v.l) + '）を先に', chk: ['(' + v.u + '+' + v.l + ')*' + v.h + '/2==' + (v.u + v.l) * v.h / 2] }];
        },
        test: function () { var b, h; do { b = R(3, 12) * 2; h = R(3, 9); } while (b * h / 2 === b + h); return { q: '底辺 ' + b + 'cm、高さ ' + h + 'cm の<b>三角形</b>の面積は？', o: [String(b * h / 2), String(b * h), String(b + h)], a: 0, why: b + ' × ' + h + ' ÷ 2 ＝ <b>' + b * h / 2 + '</b>cm²（' + b * h + ' は ÷2 わすれ）', chk: [b + '*' + h + '/2==' + b * h / 2] }; } },
      { k: 'why', cat: 'first', lab: 'なぜ ÷ 2 するの？',
        teach: function (v) {
          if (v.k === 'a3') return [
            { fig: eq('台形 ＋ さかさの台形 ＝ 平行四辺形'), say: '同じ台形を<b>さかさにしてくっつける</b>と、平行四辺形になる', chk: [] },
            { fig: eq('底辺 ＝ ' + v.u + PL + v.l + E + (v.u + v.l)), say: 'その底辺は <b>上底 ＋ 下底</b>', chk: [] },
            { fig: eq((v.u + v.l) + X + v.h + D + '2' + E + (v.u + v.l) * v.h / 2), say: '平行四辺形の<b>半分</b>が台形1つ → ÷ 2', chk: ['(' + v.u + '+' + v.l + ')*' + v.h + '/2==' + (v.u + v.l) * v.h / 2] }];
          return [
            { fig: eq('三角形 ＋ 同じ三角形 ＝ 平行四辺形'), say: '同じ三角形を2つくっつけると、<b>平行四辺形</b>になる', chk: [] },
            { fig: eq('平行四辺形 ＝ 底辺 × 高さ'), say: '平行四辺形は、はしを切って動かすと<b>長方形</b>になる', chk: [] },
            { fig: eq('三角形 ＝ 底辺 × 高さ ÷ 2'), say: '三角形はその<b>半分</b>だから ÷ 2', chk: [] }];
        },
        test: function () { return { q: '三角形の面積で ÷ 2 するのはなぜ？', o: ['同じ三角形2つで平行四辺形になるから', '三角形は角が3つだから', '高さが半分だから'], a: 0, why: '2つで平行四辺形 → 三角形1つはその<b>半分</b>', chk: [] }; } }
    ],
    probe: ['h', 'first', 'why'],
    alt: function (v) {
      if (v.k === 'a3') return [
        { fig: eq('台形を、対角線で<b>三角形2つ</b>に分ける'), say: '別の見方：台形を<b>三角形2つ</b>に分ける', chk: [] },
        { fig: eq(v.u + X + v.h + D + '2' + E + ds(v.u * v.h * 5, 1)), say: '上の三角形：底辺 ' + v.u + '、高さ ' + v.h, chk: [v.u + '*' + v.h + '/2==' + Q(ds(v.u * v.h * 5, 1))] },
        { fig: eq(v.l + X + v.h + D + '2' + E + ds(v.l * v.h * 5, 1)), say: '下の三角形：底辺 ' + v.l + '、高さ ' + v.h, chk: [v.l + '*' + v.h + '/2==' + Q(ds(v.l * v.h * 5, 1))] },
        { fig: eq(ds(v.u * v.h * 5, 1) + PL + ds(v.l * v.h * 5, 1) + E + (v.u + v.l) * v.h / 2), say: 'たすと <b>' + (v.u + v.l) * v.h / 2 + '</b>（公式と同じ）', chk: [v.u + '*' + v.h + '/2+' + v.l + '*' + v.h + '/2==' + (v.u + v.l) * v.h / 2] }];
      if (v.k === 'a1') return [
        { fig: eq('たて ' + v.h + ' × 横 ' + v.b + ' の長方形'), say: '別の見方：三角形を<b>長方形の中</b>に入れてみる', chk: [] },
        { fig: eq(v.b + X + v.h + E + v.b * v.h), say: '長方形の面積は ' + v.b * v.h, chk: [v.b + '*' + v.h + '==' + v.b * v.h] },
        { fig: eq(v.b * v.h + D + '2' + E + v.b * v.h / 2), say: '三角形は、その長方形の<b>ちょうど半分</b> → ' + v.b * v.h / 2, chk: [v.b * v.h + '/2==' + v.b * v.h / 2] }];
      return [
        { fig: eq('はしの三角形を切って、反対へ動かす'), say: '別の見方：平行四辺形のはしを切って動かすと<b>長方形</b>', chk: [] },
        { fig: eq('たて ' + v.h + ' × 横 ' + v.b + E + v.b * v.h), say: '長方形のたては<b>高さ</b>、横は<b>底辺</b> → ' + v.b * v.h, chk: [v.b + '*' + v.h + '==' + v.b * v.h] }];
    }
  };

  // ===== 円周・円の面積 =====
  U.circle = {
    pts: [
      { k: 'rd', cat: 'mean', lab: '「半径」と「直径」がわからない',
        teach: function () { return [
          { fig: eq('半径 ＝ まん中から円まで'), say: '<b>半径</b>：円のまん中（中心）から、まわりまでの長さ', chk: [] },
          { fig: eq('直径 ＝ 半径 × 2'), say: '<b>直径</b>：まん中を通って、はしからはしまで。半径の<b>2倍</b>', chk: [] }
        ]; },
        test: function () { var d = R(3, 12) * 2; return { q: '直径 ' + d + 'cm の円の、半径は？', o: [d / 2 + 'cm', d * 2 + 'cm', d + 'cm'], a: 0, why: '半径 ＝ 直径 ÷ 2 ＝ <b>' + d / 2 + 'cm</b>', chk: [d + '/2==' + d / 2] }; } },
      { k: 'pi', cat: 'mean', lab: '「円周率（3.14）」ってなに？',
        teach: function () { return [
          { fig: eq('円周 ÷ 直径 ＝ 約 3.14'), say: 'どんな大きさの円でも、まわり（円周）は直径の<b>約 3.14 倍</b>', chk: [] },
          { fig: eq('直径 10cm → 円周 ＝ 10 × 3.14 ＝ 31.4cm'), say: 'この 3.14 を<b>円周率</b>という', chk: ["10*F('3.14')==F('31.4')"] }
        ]; },
        test: function () { var d = R(2, 9) * 10; return { q: '直径 ' + d + 'cm の円の円周は？', o: [ds(d * 314, 2) + 'cm', d * 2 + 'cm', ds(d * 157, 2) + 'cm'], a: 0, why: '円周 ＝ 直径 × 3.14 ＝ <b>' + ds(d * 314, 2) + '</b>cm', chk: [d + "*F('3.14')==" + Q(ds(d * 314, 2))] }; } },
      { k: 'first', cat: 'first', lab: 'どの公式を使えばいいかわからない',
        teach: function (v) {
          if (v.k === 'c2') return [{ fig: eq('円周 ＝ 直径 × 3.14'), say: '「円周」は<b>まわりの長さ</b>', chk: [] }, { fig: eq(v.d + X + '3.14' + E + ds(v.d * 314, 2)), say: '直径 ' + v.d + ' をかける', chk: [v.d + "*F('3.14')==" + Q(ds(v.d * 314, 2))] }];
          return [{ fig: eq('面積 ＝ 半径 × 半径 × 3.14'), say: '「面積」は<b>中の広さ</b>。半径を2回かける', chk: [] }, { fig: eq(v.r + X + v.r + X + '3.14' + E + v.r * v.r + X + '3.14' + E + ds(v.r * v.r * 314, 2)), say: '半径 ' + v.r + ' を入れる', chk: [v.r + '*' + v.r + "*F('3.14')==" + Q(ds(v.r * v.r * 314, 2))] }];
        },
        test: function () { var r = R(3, 9); return { q: '半径 ' + r + 'cm の円の<b>面積</b>は？', o: [ds(r * r * 314, 2), ds(r * 2 * 314, 2), ds(r * 314, 2)], a: 0, why: r + ' × ' + r + ' × 3.14 ＝ <b>' + ds(r * r * 314, 2) + '</b>cm²（' + ds(r * 2 * 314, 2) + ' は円周）', chk: [r + '*' + r + "*F('3.14')==" + Q(ds(r * r * 314, 2))] }; } },
      { k: 'mul', cat: 'mid', lab: '× 3.14 の計算ができない', back: 'dec_mul',
        teach: function (v) {
          var n = v.k === 'c2' ? v.d : v.r * v.r;
          return [
            { fig: eq('3.14 ＝ 3 ＋ 0.14'), say: '3.14 を <b>3 と 0.14</b> に分けると計算しやすい', chk: ["F('3.14')==3+F('0.14')"] },
            { fig: eq(n + X + '3' + E + n * 3 + '　' + n + X + '0.14' + E + ds(n * 14, 2)), say: 'べつべつにかける', chk: [n + '*3==' + n * 3, n + "*F('0.14')==" + Q(ds(n * 14, 2))] },
            { fig: eq(n * 3 + PL + ds(n * 14, 2) + E + ds(n * 314, 2)), say: 'たして <b>' + ds(n * 314, 2) + '</b>', chk: [n + "*F('3.14')==" + Q(ds(n * 314, 2))] }
          ];
        },
        test: function () { var n = R(2, 9); return { q: n + ' × 3.14 ＝ ？', o: [ds(n * 314, 2), ds(n * 314, 1), ds(n * 3 + 14, 0)], a: 0, why: n + '×3＝' + n * 3 + '、' + n + '×0.14＝' + ds(n * 14, 2) + ' → <b>' + ds(n * 314, 2) + '</b>', chk: [n + "*F('3.14')==" + Q(ds(n * 314, 2))] }; } }
    ],
    probe: ['rd', 'pi', 'first', 'mul'],
    alt: function (v) {
      if (v.k === 'c2') { var r = v.d / 2; return [
        { fig: eq('直径 ' + v.d + E + '半径 ' + r + X + '2'), say: '別の見方：半径で考えてもいい', chk: [v.d + '==' + r + '*2'] },
        { fig: eq(r + X + '2' + X + '3.14' + E + ds(r * 2 * 314, 2)), say: '円周 ＝ 半径 × 2 × 3.14 → ' + ds(r * 2 * 314, 2), chk: [r + "*2*F('3.14')==" + Q(ds(v.d * 314, 2))] }]; }
      return [
        { fig: eq('円を細かく切って、たがいちがいにならべる'), say: '別の見方：円をピザのように細かく切って、上下たがいちがいにならべると…', chk: [] },
        { fig: eq('ほぼ長方形：たて ＝ 半径、横 ＝ 円周の半分'), say: '<b>長方形</b>に近づく。横は円周の半分 ＝ 半径 × 3.14', chk: [] },
        { fig: eq(v.r + X + '(' + v.r + X + '3.14)' + E + ds(v.r * v.r * 314, 2)), say: 'たて × 横 ＝ 半径 × 半径 × 3.14 → ' + ds(v.r * v.r * 314, 2), chk: [v.r + '*(' + v.r + "*F('3.14'))==" + Q(ds(v.r * v.r * 314, 2))] }];
    }
  };

  // ===== 体積 =====
  U.volume = {
    pts: [
      { k: 'cm3', cat: 'mean', lab: '「体積」「cm³」ってなに？',
        teach: function () { return [
          { fig: eq('1cm³ ＝ 1辺 1cm のサイコロ'), say: '<b>体積</b>＝ものの大きさ（かさ）。1辺1cmの立方体が<b>何こ入るか</b>', chk: [] },
          { fig: fig(grid(3, 2, function () { return BLUE; }), 'たて2 × 横3 ＝ 6こ'), say: 'たて2こ・横3こ をしきつめると 1だんで 6こ ＝ 6cm³', chk: ['2*3==6'] }
        ]; },
        test: function () { var a, b, c; do { a = R(2, 4); b = R(2, 5); c = R(2, 3); } while (a * b === a + b + c); return { q: 'たて' + a + 'cm 横' + b + 'cm 高さ' + c + 'cm の箱に、1cm³ のサイコロは何こ入る？', o: [String(a * b * c), String(a * b), String(a + b + c)], a: 0, why: '1だんに ' + a + '×' + b + '＝' + a * b + 'こ、それが ' + c + 'だん → <b>' + a * b * c + 'こ</b>', chk: [a + '*' + b + '*' + c + '==' + a * b * c] }; } },
      { k: 'first', cat: 'first', lab: 'どの公式を使えばいいかわからない',
        teach: function (v) {
          if (v.k === 'v1') return [{ fig: eq('直方体 ＝ たて × 横 × 高さ'), say: '3つの長さを<b>ぜんぶかける</b>', chk: [] }, { fig: eq(v.a + X + v.b + X + v.c + E + v.a * v.b * v.c), say: 'たて ' + v.a + '、横 ' + v.b + '、高さ ' + v.c, chk: [v.a + '*' + v.b + '*' + v.c + '==' + v.a * v.b * v.c] }];
          var B = v.r * v.r * 314; return [{ fig: eq('円柱 ＝ 底面積 × 高さ'), say: '柱の形は「<b>底の面積 × 高さ</b>」', chk: [] }, { fig: eq('底面積 ＝ ' + v.r + X + v.r + X + '3.14' + E + ds(B, 2)), say: '底は円：半径 × 半径 × 3.14', chk: [v.r + '*' + v.r + "*F('3.14')==" + Q(ds(B, 2))] }, { fig: eq(ds(B, 2) + X + v.h + E + ds(B * v.h, 2)), say: '高さ ' + v.h + ' をかける', chk: [Q(ds(B, 2)) + '*' + v.h + '==' + Q(ds(B * v.h, 2))] }];
        },
        test: function () { var B = R(3, 20), h = R(2, 9); return { q: '底面積 ' + B + 'cm²、高さ ' + h + 'cm の柱（角柱）の体積は？', o: [String(B * h), String(B + h), String(B * h * 2)], a: 0, why: '底面積 × 高さ ＝ ' + B + ' × ' + h + ' ＝ <b>' + B * h + '</b>cm³', chk: [B + '*' + h + '==' + B * h] }; } },
      { k: 'why', cat: 'first', lab: 'なぜ、かけ算で体積が出るの？',
        teach: function (v) {
          var a = v.k === 'v1' ? v.a : 3, b = v.k === 'v1' ? v.b : 4, c = v.k === 'v1' ? v.c : 2;
          return [
            { fig: fig(grid(Math.min(b, 12), Math.min(a, 12), function () { return BLUE; }), '1だん：' + a + ' × ' + b + ' ＝ ' + a * b + 'こ'), say: '1だん目に 1cm³ が <b>たて × 横</b> こ ならぶ', chk: [a + '*' + b + '==' + a * b] },
            { fig: eq(a * b + 'こ × ' + c + 'だん ＝ ' + a * b * c + 'こ'), say: 'それを<b>高さの分</b>だけ積む → かけ算', chk: [a * b + '*' + c + '==' + a * b * c] },
            { fig: eq('たて × 横 ＝ <b>底面積</b>'), say: '「たて × 横」は底の面積。だから柱はどれも <b>底面積 × 高さ</b>', chk: [] }
          ];
        },
        test: function () { return { q: 'たて×横 が 1だん分のサイコロの数。高さ 5cm なら？', o: ['それを 5だん積むので × 5', '5 をたす', '5 でわる'], a: 0, why: '高さの分だけ<b>積む</b> → × 高さ', chk: [] }; } },
      { k: 'base', cat: 'mid', lab: '円柱の「底面積」が出せない', back: 'circle',
        teach: function (v) { var r = v.k === 'v2' ? v.r : 3; return [
          { fig: eq('円柱の底 ＝ 円'), say: '円柱の底（底面）は<b>円</b>', chk: [] },
          { fig: eq(r + X + r + X + '3.14' + E + ds(r * r * 314, 2)), say: '円の面積 ＝ 半径 × 半径 × 3.14', chk: [r + '*' + r + "*F('3.14')==" + Q(ds(r * r * 314, 2))] }
        ]; },
        test: function () { var r = R(3, 6); return { q: '半径 ' + r + 'cm の円柱の、底面積は？', o: [ds(r * r * 314, 2), ds(r * 2 * 314, 2), String(r * r)], a: 0, why: r + '×' + r + '×3.14 ＝ <b>' + ds(r * r * 314, 2) + '</b>cm²', chk: [r + '*' + r + "*F('3.14')==" + Q(ds(r * r * 314, 2))] }; } }
    ],
    probe: ['cm3', 'first', 'base']
  };

  // ===== 速さ =====
  function sinfo(v) {
    if (v.k === 's1') return { ask: '道のり', f: '道のり ＝ 速さ × 時間', ex: v.sp + X + v.h + E + v.sp * v.h, chk: [v.sp + '*' + v.h + '==' + v.sp * v.h] };
    if (v.k === 's2') return { ask: '速さ', f: '速さ ＝ 道のり ÷ 時間', ex: v.dist + D + v.h + E + v.dist / v.h, chk: [v.dist + '/' + v.h + '==' + v.dist / v.h] };
    return { ask: '時間', f: '時間 ＝ 道のり ÷ 速さ', ex: v.dist + D + v.sp + E + v.dist / v.sp, chk: [v.dist + '/' + v.sp + '==' + v.dist / v.sp] };
  }
  U.speed = {
    pts: [
      { k: 'mean', cat: 'mean', lab: '「時速○km」って、どういう意味？',
        teach: function () { return [
          { fig: eq('時速 40km ＝ <b>1時間</b>に 40km'), say: '<b>時速</b>＝1時間に進む道のり。<b>分速</b>は1分、<b>秒速</b>は1秒', chk: [] },
          { fig: eq('40km ＋ 40km ＋ 40km ＝ 120km'), say: '3時間なら 40km が<b>3つ分</b>', chk: ['40*3==120'] }
        ]; },
        test: function () { var s = pick([30, 40, 50, 60, 80]); return { q: '時速 ' + s + 'km で 2時間 進むと？', o: [s * 2 + 'km', s + 'km', s / 2 + 'km'], a: 0, why: '1時間に ' + s + 'km。2時間で <b>' + s * 2 + 'km</b>', chk: [s + '*2==' + s * 2] }; } },
      { k: 'first', cat: 'first', lab: 'どの式を使えばいいかわからない',
        teach: function (v) { var I = sinfo(v); return [
          { fig: eq('道のり ＝ 速さ × 時間'), say: 'もとになる式は<b>1つだけ</b>：速さ × 時間 ＝ 道のり', chk: [] },
          { fig: eq(I.f), say: 'この問題でわからないのは <b>' + I.ask + '</b>。だからこの形', chk: [] },
          { fig: eq(I.ex), say: '数を入れて計算', chk: I.chk }
        ]; },
        test: function () { var s = pick([4, 5, 12, 40, 60]), h = R(2, 5); return { q: s * h + 'km を 時速' + s + 'km で進む。<b>時間</b>を出す式は？', o: [s * h + ' ÷ ' + s, s * h + ' × ' + s, s + ' ÷ ' + s * h], a: 0, why: '時間 ＝ 道のり ÷ 速さ → ' + s * h + ' ÷ ' + s + ' ＝ <b>' + h + '時間</b>', chk: [s * h + '/' + s + '==' + h] }; } },
      { k: 'why', cat: 'first', lab: 'なぜ「÷」で速さや時間が出るの？',
        teach: function (v) {
          if (v.k === 's3') return [
            { fig: eq(v.dist + 'km の中に、' + v.sp + 'km（1時間分）が いくつ？'), say: '時速 ' + v.sp + 'km ＝ 1時間で ' + v.sp + 'km。' + v.dist + 'km の中に<b>1時間分がいくつ入るか</b>', chk: [] },
            { fig: eq(v.dist + D + v.sp + E + v.dist / v.sp), say: '「いくつ入るか」は <b>わり算</b> → ' + v.dist / v.sp + '時間', chk: [v.dist + '/' + v.sp + '==' + v.dist / v.sp] }];
          if (v.k === 's2') return [
            { fig: eq(v.dist + 'km を ' + v.h + '時間で'), say: '速さ ＝ <b>1時間あたり</b>に何km 進むか', chk: [] },
            { fig: eq(v.dist + D + v.h + E + v.dist / v.h), say: v.h + 'つに<b>同じだけ分ける</b> → わり算 → 時速 ' + v.dist / v.h + 'km', chk: [v.dist + '/' + v.h + '==' + v.dist / v.h] }];
          return [
            { fig: eq('時速 ' + v.sp + 'km で ' + v.h + '時間'), say: '1時間に ' + v.sp + 'km が、' + v.h + '時間分', chk: [] },
            { fig: eq(v.sp + X + v.h + E + v.sp * v.h), say: '<b>いくつ分</b>はかけ算', chk: [v.sp + '*' + v.h + '==' + v.sp * v.h] }];
        },
        test: function () { var s = pick([4, 5, 12, 40]), h = R(2, 5); return { q: s * h + 'km の中に、1時間分の ' + s + 'km はいくつ入る？', o: [h + 'つ', s * h * s + 'つ', s * h + s + 'つ'], a: 0, why: s * h + ' ÷ ' + s + ' ＝ <b>' + h + '</b>。これが<b>時間</b>', chk: [s * h + '/' + s + '==' + h] }; } },
      { k: 'unit', cat: 'mid', lab: '単位（時速・分速、km・m）がまざってわからない', back: 'unit_conv',
        teach: function () { return [
          { fig: eq('1時間 ＝ 60分　1km ＝ 1000m'), say: '計算の前に、<b>単位をそろえる</b>', chk: [] },
          { fig: eq('時速 60km ＝ 分速 1km ＝ 分速 1000m'), say: '1時間（60分）で 60km → 1分で 1km', chk: ['60/60==1', '1*1000==1000'] }
        ]; },
        test: function () { var s = pick([60, 120, 180, 240]); return { q: '時速 ' + s + 'km は、分速 何km？', o: [s / 60 + 'km', s * 60 + 'km', s + 'km'], a: 0, why: '1時間 ＝ 60分。' + s + ' ÷ 60 ＝ <b>' + s / 60 + 'km</b>', chk: [s + '/60==' + s / 60] }; } }
    ],
    probe: ['mean', 'first', 'why'],
    alt: function (v) { // 表で考える
      var sp = v.k === 's2' ? v.dist / v.h : v.sp, rows = [];
      for (var i = 1; i <= 6; i++) rows.push(i + '時間 → ' + sp * i + 'km');
      var tgt = v.k === 's1' ? v.h : v.k === 's2' ? v.h : v.dist / v.sp;
      return [
        { fig: eq('1時間 → ' + sp + 'km'), say: '別の見方：<b>表</b>をつくる。1時間で ' + sp + 'km', chk: v.k === 's2' ? [v.dist + '/' + v.h + '==' + sp] : [] },
        { fig: eq(rows.slice(0, Math.max(tgt, 3)).join('<br>')), say: '1時間ふえるごとに ' + sp + 'km ふえる', chk: [sp + '*' + tgt + '==' + sp * tgt] },
        { fig: eq('<b>' + tgt + '時間 → ' + sp * tgt + 'km</b>'), say: v.k === 's1' ? '答えは <b>' + sp * tgt + 'km</b>' : v.k === 's2' ? sp * tgt + 'km になるのは ' + tgt + '時間 → 時速 <b>' + sp + 'km</b>' : sp * tgt + 'km になるのは <b>' + tgt + '時間</b>', chk: [sp * tgt + '==' + (v.k === 's1' ? v.sp * v.h : v.dist)] }
      ];
    }
  };

  // ===== 比 =====
  U.ratio = {
    pts: [
      { k: 'mean', cat: 'mean', lab: '「比（○：○）」ってなに？',
        teach: function () { return [
          { fig: eq('粉 2 さじ ： 水 3 カップ'), say: '<b>比</b>＝2つの量を「何こ分と何こ分」でくらべたもの', chk: [] },
          { fig: eq('2 : 3 ＝ 4 : 6 ＝ 6 : 9'), say: '両方を<b>同じ数倍</b>しても、味（わりあい）は同じ → <b>等しい比</b>', chk: ['F(2,3)==F(4,6)', 'F(4,6)==F(6,9)'] }
        ]; },
        test: function () { var a = R(1, 4), b = R(a + 1, 7), k = R(2, 4); if (gcd(a, b) > 1) { a = 1; } return { q: a + ' : ' + b + ' と<b>等しい比</b>は？', o: [a * k + ' : ' + b * k, (a + k) + ' : ' + (b + k), a * k + ' : ' + b], a: 0, why: '両方を ' + k + '倍 → <b>' + a * k + ' : ' + b * k + '</b>（同じ数を<b>たす</b>のはだめ）', chk: ['F(' + a + ',' + b + ')==F(' + a * k + ',' + b * k + ')', 'F(' + (a + k) + ',' + (b + k) + ')!=F(' + a + ',' + b + ')'] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          if (v.k === 'r1') { var g = gcd(v.x, v.y); return [
            { fig: eq(v.x + ' : ' + v.y), say: '① 両方を<b>わり切れる数</b>をさがす（いちばん大きいのが最大公約数）', chk: [] },
            { fig: eq(v.x + ' と ' + v.y + ' → <b>' + g + '</b> でわれる'), say: '② ' + v.x + ' と ' + v.y + ' の最大公約数は ' + g, chk: ['gcd(' + v.x + ',' + v.y + ')==' + g] },
            { fig: eq(v.x + '÷' + g + ' : ' + v.y + '÷' + g + E + v.x / g + ' : ' + v.y / g), say: '③ 両方を ' + g + ' でわる → <b>' + v.x / g + ' : ' + v.y / g + '</b>', chk: ['F(' + v.x + ',' + v.y + ')==F(' + v.x / g + ',' + v.y / g + ')', 'gcd(' + v.x / g + ',' + v.y / g + ')==1'] }]; }
          var k = v.c / v.a; return [
            { fig: eq(v.a + ' : ' + v.b + E + v.c + ' : x'), say: '① <b>わかっている同士</b>（' + v.a + ' と ' + v.c + '）を見る', chk: [] },
            { fig: eq(v.a + ' <span class="st-ar">→×' + k + '→</span> ' + v.c), say: '② ' + v.a + ' が ' + v.c + ' になったのは <b>' + k + '倍</b>', chk: [v.a + '*' + k + '==' + v.c] },
            { fig: eq('x ＝ ' + v.b + X + k + E + v.b * k), say: '③ もう一方も同じ ' + k + '倍 → <b>' + v.b * k + '</b>', chk: ['F(' + v.a + ',' + v.b + ')==F(' + v.c + ',' + v.b * k + ')'] }];
        },
        test: function () { var a = R(2, 5), b = R(2, 9), k = R(2, 5); if (a === b) b = a + 1; return { q: a + ' : ' + b + ' ＝ ' + a * k + ' : x のとき、x は？', o: [String(b * k), String(b + a * k - a), String(a * k)], a: 0, why: a + ' → ' + a * k + ' は ' + k + '倍。x ＝ ' + b + ' × ' + k + ' ＝ <b>' + b * k + '</b>', chk: ['F(' + a + ',' + b + ')==F(' + a * k + ',' + b * k + ')', (b + a * k - a) + '!=' + b * k] }; } },
      { k: 'gcd', cat: 'mid', lab: '両方をわる数（最大公約数）が見つからない', back: 'lcm_gcd',
        teach: function () { return [
          { fig: eq('18 : 24'), say: 'まず <b>2</b> や <b>3</b> など小さい数でわれるか、ためしてもいい', chk: [] },
          { fig: eq('18 : 24 → 9 : 12 → 3 : 4'), say: '2 でわって 9:12、さらに 3 でわって 3:4。<b>もうわれなくなるまで</b>くり返す', chk: ['F(18,24)==F(3,4)', 'gcd(3,4)==1'] }
        ]; },
        test: function () { var a = R(1, 5), b = R(a + 1, 8), k = pick([3, 4, 6, 8, 9]); if (gcd(a, b) > 1) { a = 1; } return { q: a * k + ' : ' + b * k + ' をいちばん簡単な比にすると？', o: [a + ' : ' + b, a * 2 + ' : ' + b * 2, a + ' : ' + b * k], a: 0, why: '両方を ' + k + ' でわる → <b>' + a + ' : ' + b + '</b>', chk: ['F(' + a * k + ',' + b * k + ')==F(' + a + ',' + b + ')', 'gcd(' + a + ',' + b + ')==1'] }; } }
    ],
    probe: ['mean', 'first', 'gcd']
  };

  // ===== 文字と式 =====
  U.moji = {
    pts: [
      { k: 'x', cat: 'mean', lab: '「x」ってなに？',
        teach: function () { return [
          { fig: eq('1本 x 円 → 3本で 3 × x 円'), say: '<b>x</b>＝まだわからない数や、いろいろ変わる数の<b>代わりの文字</b>', chk: [] },
          { fig: eq('x ＝ 40 なら　3 × 40 ＝ 120'), say: 'x の所に数を<b>入れる</b>と計算できる', chk: ['3*40==120'] }
        ]; },
        test: function () { var a = R(2, 9), x = R(3, 9); return { q: 'x ＝ ' + x + ' のとき、' + a + ' × x は？', o: [String(a * x), String(a) + String(x), String(a + x)], a: 0, why: 'x の所に ' + x + ' を入れて ' + a + ' × ' + x + ' ＝ <b>' + a * x + '</b>（ならべて書くのではない）', chk: [a + '*' + x + '==' + a * x] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          if (v.k === 'm1') return [
            { fig: eq(v.a + ' × <b>x</b> ＋ ' + v.b), say: '① x の所に <b>' + v.x + '</b> を入れる', chk: [] },
            { fig: eq(v.a + X + v.x + PL + v.b), say: '② × を先に：' + v.a + '×' + v.x + '＝' + v.a * v.x, chk: [v.a + '*' + v.x + '==' + v.a * v.x] },
            { fig: eq(v.a * v.x + PL + v.b + E + (v.a * v.x + v.b)), say: '③ たして <b>' + (v.a * v.x + v.b) + '</b>', chk: [v.a + '*' + v.x + '+' + v.b + '==' + (v.a * v.x + v.b)] }];
          var x = (v.tot - v.b) / v.a; return [
            { fig: eq(v.a + ' × x ＋ ' + v.b + E + v.tot), say: '① 文のとおりに式にする（' + v.a + '本で ' + v.a + '×x、消しゴム ' + v.b + '円）', chk: [] },
            { fig: eq(v.a + ' × x' + E + v.tot + MI + v.b + E + (v.tot - v.b)), say: '② 消しゴムの ' + v.b + '円 を<b>ひく</b> → えんぴつだけで ' + (v.tot - v.b) + '円', chk: [v.tot + '-' + v.b + '==' + (v.tot - v.b)] },
            { fig: eq('x' + E + (v.tot - v.b) + D + v.a + E + x), say: '③ ' + v.a + '本で ' + (v.tot - v.b) + '円 → 1本は <b>' + x + '円</b>', chk: [v.a + '*' + x + '+' + v.b + '==' + v.tot] }];
        },
        test: function () { var a = R(2, 6), b = R(5, 30), x = R(2, 12), t = a * x + b; return { q: a + ' × x ＋ ' + b + ' ＝ ' + t + ' のとき、x は？', o: [String(x), String(t - b), String(t + b)], a: 0, why: '先に ' + b + ' をひく：' + (t - b) + '。それを ' + a + ' でわる → <b>' + x + '</b>', chk: [a + '*' + x + '+' + b + '==' + t] }; } },
      { k: 'rev', cat: 'mid', lab: 'x を見つけるとき、どこから戻ればいいかわからない',
        teach: function () { return [
          { fig: eq('x → (×3) → (＋50) → 170'), say: '式は「x に 3 をかけて、50 をたしたら 170」', chk: ['40*3+50==170'] },
          { fig: eq('170 → (−50) → 120 → (÷3) → 40'), say: '<b>最後にしたことから</b>、反対の計算でもどる。＋の反対は −、×の反対は ÷', chk: ['(170-50)/3==40'] }
        ]; },
        test: function () { var a = R(2, 6), b = R(5, 30), x = R(2, 12), t = a * x + b; return { q: a + ' × x ＋ ' + b + ' ＝ ' + t + '。まず何をする？', o: [t + ' から ' + b + ' をひく', t + ' を ' + a + ' でわる', t + ' に ' + b + ' をたす'], a: 0, why: '最後にしたのは「＋' + b + '」。だから最初に <b>' + b + ' をひく</b>', chk: [] }; } }
    ],
    probe: ['x', 'first', 'rev'],
    alt: function (v) { // x に数を入れてためす（表）
      if (v.k === 'm1') return [
        { fig: eq(v.a + ' × x ＝ ' + v.a + 'こ分の x'), say: '別の見方：' + v.a + ' × x は、x が <b>' + v.a + 'こ</b>', chk: [] },
        { fig: eq(Array(v.a + 1).join(v.x + ' ').trim().split(' ').join(PL) + E + v.a * v.x), say: v.x + ' を ' + v.a + 'こ たす → ' + v.a * v.x, chk: [v.x + '*' + v.a + '==' + v.a * v.x] },
        { fig: eq(v.a * v.x + PL + v.b + E + (v.a * v.x + v.b)), say: 'そこに ' + v.b + ' をたして <b>' + (v.a * v.x + v.b) + '</b>', chk: [v.a * v.x + '+' + v.b + '==' + (v.a * v.x + v.b)] }];
      var x = (v.tot - v.b) / v.a, rows = []; for (var t = Math.max(1, x - 2); t <= x; t++) rows.push('x＝' + t + ' → ' + v.a + '×' + t + '＋' + v.b + '＝' + (v.a * t + v.b) + (t === x ? ' ○' : ''));
      return [
        { fig: eq(v.a + ' × x ＋ ' + v.b + E + v.tot), say: '別の見方：x に数を<b>入れてためす</b>', chk: [] },
        { fig: eq(rows.join('<br>')), say: v.tot + ' になる x をさがす', chk: [v.a + '*' + x + '+' + v.b + '==' + v.tot] },
        { fig: eq('x ＝ <b>' + x + '</b>'), say: 'ぴったり ' + v.tot + ' になるのは x ＝ ' + x, chk: [] }];
    }
  };

  // ===== 比例と反比例 =====
  U.prop = {
    pts: [
      { k: 'hirei', cat: 'mean', lab: '「比例」ってなに？',
        teach: function () { return [
          { fig: eq('x：1, 2, 3<br>y：3, 6, 9'), say: 'x が 2倍・3倍 になると、y も <b>2倍・3倍</b> → <b>比例</b>', chk: ['3*2==6', '3*3==9'] },
          { fig: eq('y ÷ x ＝ 3（いつも同じ）'), say: 'y ÷ x が<b>いつも同じ数</b>。式は y ＝ 3 × x', chk: ['6/2==3', '9/3==3'] }
        ]; },
        test: function () { var k = R(2, 6); return { q: 'y は x に比例。x：1, 2, 3 のとき y：' + k + ', ' + 2 * k + ', ？', o: [String(3 * k), String(2 * k + 1), String(2 * k)], a: 0, why: 'x が 3倍 → y も 3倍：' + k + ' × 3 ＝ <b>' + 3 * k + '</b>', chk: [k + '*3==' + 3 * k] }; } },
      { k: 'hanpi', cat: 'mean', lab: '「反比例」ってなに？',
        teach: function () { return [
          { fig: eq('x：1, 2, 3<br>y：12, 6, 4'), say: 'x が 2倍・3倍 になると、y は <b>半分・3分の1</b> → <b>反比例</b>', chk: ['12/2==6', '12/3==4'] },
          { fig: eq('x × y ＝ 12（いつも同じ）'), say: 'x × y が<b>いつも同じ数</b>', chk: ['1*12==12', '2*6==12', '3*4==12'] }
        ]; },
        test: function () { var c = pick([12, 18, 24, 36]); return { q: 'y は x に反比例。x ＝ 1 のとき y ＝ ' + c + '。x ＝ 2 のとき y は？', o: [String(c / 2), String(c * 2), String(c + 2)], a: 0, why: 'x が 2倍 → y は<b>半分</b>：' + c + ' ÷ 2 ＝ <b>' + c / 2 + '</b>', chk: [c + '/2==' + c / 2, '2*' + c / 2 + '==' + c] }; } },
      { k: 'first', cat: 'first', lab: 'やり方の順番を、最初から教えて',
        teach: function (v) {
          if (v.k === 'pr') return [
            { fig: eq('y ÷ x ＝ ' + v.y1 + ' ÷ ' + v.x1 + E + v.k2), say: '① 比例は y ÷ x が同じ。<b>きまった数</b>を出す → ' + v.k2, chk: [v.y1 + '/' + v.x1 + '==' + v.k2] },
            { fig: eq('y ＝ ' + v.k2 + ' × x'), say: '② 式にする', chk: [] },
            { fig: eq('y ＝ ' + v.k2 + X + v.x2 + E + v.k2 * v.x2), say: '③ x ＝ ' + v.x2 + ' を入れる → <b>' + v.k2 * v.x2 + '</b>', chk: [v.k2 + '*' + v.x2 + '==' + v.k2 * v.x2] }];
          var c = v.x1 * v.y1; return [
            { fig: eq('x × y ＝ ' + v.x1 + ' × ' + v.y1 + E + c), say: '① 反比例は x × y が同じ。<b>きまった数</b>を出す → ' + c, chk: [v.x1 + '*' + v.y1 + '==' + c] },
            { fig: eq(v.x2 + ' × y ＝ ' + c), say: '② x ＝ ' + v.x2 + ' でも、かけて ' + c, chk: [] },
            { fig: eq('y ＝ ' + c + D + v.x2 + E + c / v.x2), say: '③ ' + c + ' ÷ ' + v.x2 + ' ＝ <b>' + c / v.x2 + '</b>', chk: [v.x2 + '*' + c / v.x2 + '==' + c] }];
        },
        test: function () { var k = R(2, 9), x1 = R(2, 5), x2 = R(6, 10); return { q: 'y は x に比例。x ＝ ' + x1 + ' のとき y ＝ ' + k * x1 + '。きまった数（y ÷ x）は？', o: [String(k), String(k * x1 * x1), String(k * x1 + x1)], a: 0, why: k * x1 + ' ÷ ' + x1 + ' ＝ <b>' + k + '</b>', chk: [k * x1 + '/' + x1 + '==' + k] }; } }
    ],
    probe: ['hirei', 'hanpi', 'first'],
    alt: function (v) { // 何倍になったかで考える
      if (v.k === 'pr') return [
        { fig: eq('x：' + v.x1 + ' → ' + v.x2), say: '別の見方：x が<b>何倍</b>になったか', chk: [] },
        { fig: eq(v.x2 + D + v.x1 + E + Fr(v.x2, v.x1) + '倍'), say: 'x は ' + Fr(v.x2, v.x1) + '倍', chk: ['F(' + v.x2 + ',' + v.x1 + ')==F(' + v.x2 + ')/' + v.x1] },
        { fig: eq(v.y1 + X + Fr(v.x2, v.x1) + E + v.k2 * v.x2), say: '比例なので y も同じ倍 → <b>' + v.k2 * v.x2 + '</b>', chk: [v.y1 + '*F(' + v.x2 + ',' + v.x1 + ')==' + v.k2 * v.x2] }];
      var c = v.x1 * v.y1; return [
        { fig: eq('x：' + v.x1 + ' → ' + v.x2), say: '別の見方：x が<b>何倍</b>になったか', chk: [] },
        { fig: eq(v.x2 + D + v.x1 + E + Fr(v.x2, v.x1) + '倍'), say: 'x は ' + Fr(v.x2, v.x1) + '倍', chk: ['F(' + v.x2 + ',' + v.x1 + ')==F(' + v.x2 + ')/' + v.x1] },
        { fig: eq(v.y1 + X + Fr(v.x1, v.x2) + E + c / v.x2), say: '反比例なので y は<b>逆数</b>倍（' + Fr(v.x1, v.x2) + '倍）→ <b>' + c / v.x2 + '</b>', chk: [v.y1 + '*F(' + v.x1 + ',' + v.x2 + ')==' + c / v.x2] }];
    }
  };

  // ===== 場合の数 =====
  U.case_ = {
    pts: [
      { k: 'order', cat: 'mean', lab: '「順番が関係ある・ない」ってどういうこと？',
        teach: function () { return [
          { fig: eq('代表 A・副代表 B　≠　代表 B・副代表 A'), say: '役がちがうと<b>別のもの</b> → 順番が<b>関係ある</b>', chk: [] },
          { fig: eq('A と B の試合 ＝ B と A の試合'), say: '同じ組み合わせなら<b>同じもの</b> → 順番が<b>関係ない</b>（同じものを2回数えないように ÷2）', chk: [] }
        ]; },
        test: function () { return { q: '4人から「そうじ当番を2人」選ぶ。A・B と B・A は？', o: ['同じ（順番は関係ない）', 'ちがう（順番が関係ある）', 'わからない'], a: 0, why: '当番の2人に役のちがいはない → <b>同じ</b>', chk: [] }; } },
      { k: 'tree', cat: 'first', lab: '何から数えればいいかわからない（樹形図）',
        teach: function () { return [
          { fig: eq('1番目：A　B　C'), say: '① まず<b>1番目</b>をぜんぶ書く', chk: [] },
          { fig: eq('A ─ B ─ C<br>A ─ C ─ B'), say: '② 1番目が A のとき、のこりを<b>枝</b>のようにつなぐ（2通り）', chk: [] },
          { fig: eq('A：2通り　B：2通り　C：2通り → 6通り'), say: '③ B・C から始まる時も同じ。<b>もれなく、重ならず</b>数えられる', chk: ['3*2==6', 'len(list(permutations("ABC")))==6'] }
        ]; },
        test: function () { return { q: 'A・B・C の3人が1列にならぶ。A が1番目のならび方は何通り？', o: ['2通り', '3通り', '6通り'], a: 0, why: 'A のあと B→C か C→B の <b>2通り</b>（全部では 6通り）', chk: ['len([p for p in permutations("ABC") if p[0]=="A"])==2'] }; } },
      { k: 'mul', cat: 'mid', lab: '枝の数をかけ算で出すのがわからない',
        teach: function () { return [
          { fig: eq('1番目 3通り → 2番目 のこり 2通り → 3番目 1通り'), say: '1番目の<b>どの枝からも</b>、同じ数の枝が出る', chk: [] },
          { fig: eq('3 × 2 × 1 ＝ 6'), say: 'だから<b>かけ算</b>で出せる', chk: ['3*2*1==6'] }
        ]; },
        test: function () { var n = R(4, 6); return { q: n + '人から代表と副代表を1人ずつ選ぶ。何通り？', o: [String(n * (n - 1)), String(n + n - 1), String(n * (n - 1) / 2)], a: 0, why: '代表 ' + n + '通り × 副代表 のこり ' + (n - 1) + '通り ＝ <b>' + n * (n - 1) + '</b>（役がちがうので ÷2 しない）', chk: ['len(list(permutations(range(' + n + '),2)))==' + n * (n - 1)] }; } },
      { k: 'div2', cat: 'mid', lab: 'なぜ ÷ 2 するのかわからない',
        teach: function () { return [
          { fig: eq('4チーム：4 × 3 ＝ 12'), say: 'かけ算で数えると、A対B と B対A を<b>両方</b>数えてしまう', chk: ['4*3==12'] },
          { fig: eq('12 ÷ 2 ＝ 6試合'), say: '同じ試合を<b>2回ずつ</b>数えたので ÷ 2', chk: ['len(list(combinations(range(4),2)))==6'] }
        ]; },
        test: function () { var n = R(4, 7); return { q: n + 'チームが、どのチームとも1回ずつ試合。何試合？', o: [String(n * (n - 1) / 2), String(n * (n - 1)), String(n * (n - 1) / 2 + n)], a: 0, why: n + ' × ' + (n - 1) + ' ＝ ' + n * (n - 1) + '、同じ試合を2回数えたので ÷ 2 → <b>' + n * (n - 1) / 2 + '</b>', chk: ['len(list(combinations(range(' + n + '),2)))==' + n * (n - 1) / 2] }; } }
    ],
    probe: ['order', 'tree', 'mul', 'div2']
  };
})();
