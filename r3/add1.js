// 追加1：指導要領との照らし合わせで足りなかった単元（2026-12）。答えは app-check/add1verify.py（問題文だけを読む別の解き方）で照合する。
(function () {
  'use strict';
  var D = window.Drill; if (!D) return; var R = D.R, pick = D.pick;
  function add(id, name, grade, type, gen) { D.addSkill(id, { name: name, grade: grade, type: type, gen: gen }); }
  // 計算のきまり（小4：計算に関して成り立つ性質）。中1の文字式 3(x＋2) の土台
  add('calc_law', '計算のきまり（分配法則・くふうした計算）', '小4', 'num', function () {
    var v = pick([1, 2, 3, 4, 5]), a, b, c, ans;
    if (v === 1) { a = R(3, 9); b = pick([10, 20, 30, 100]); c = R(2, 9);
      return { q: a + ' × (' + b + ' ＋ ' + c + ') ＝ ' + a + ' × ' + b + ' ＋ ' + a + ' × □。□に入る数は？', a: String(c), hint: 'かっこの中の<b>1つずつ</b>に ' + a + ' をかける。', steps: [a + ' を、' + b + ' にも ' + c + ' にもかける', '□ ＝ ' + c], dg: [[a * c, 'もしかして：□の中まで計算した？ 入るのはかける前の数']], p: { k: 'L1' } }; }
    if (v === 2) { b = pick([1, 2, 3]); a = 100 - b; c = R(3, 9); ans = a * c;
      return { q: a + ' × ' + c + ' を (100 − ' + b + ') × ' + c + ' と考えて計算しよう。' + a + ' × ' + c + ' ＝ ?', a: String(ans), hint: '100 × ' + c + ' から、' + b + ' × ' + c + ' をひく。', steps: ['100 × ' + c + ' ＝ ' + (100 * c), b + ' × ' + c + ' ＝ ' + (b * c), (100 * c) + ' − ' + (b * c) + ' ＝ ' + ans], dg: [[100 * c - b, 'もしかして：' + b + ' にも ' + c + ' をかけるのをわすれた？']], p: { k: 'L2' } }; }
    if (v === 3) { var pr = pick([[25, 4], [4, 25], [5, 20], [2, 50], [125, 8]]); a = pr[0]; b = pr[1]; c = R(11, 49); ans = a * b * c;
      return { q: a + ' × ' + c + ' × ' + b + ' ＝ ?（かける順番をかえると楽）', a: String(ans), hint: a + ' × ' + b + ' を先に計算すると、きりのいい数になる。', steps: ['順番をかえる：' + a + ' × ' + b + ' × ' + c, a + ' × ' + b + ' ＝ ' + (a * b), (a * b) + ' × ' + c + ' ＝ ' + ans], p: { k: 'L3' } }; }
    if (v === 4) { a = R(11, 39); b = R(2, 8); c = 10 - b; ans = a * 10;
      return { q: a + ' × ' + b + ' ＋ ' + a + ' × ' + c + ' ＝ ?（' + a + ' × (' + b + ' ＋ ' + c + ') と考えよう）', a: String(ans), hint: '同じ ' + a + ' をまとめると ' + a + ' × (' + b + ' ＋ ' + c + ')。', steps: [a + ' をまとめる：' + a + ' × (' + b + ' ＋ ' + c + ')', b + ' ＋ ' + c + ' ＝ 10', a + ' × 10 ＝ ' + ans], p: { k: 'L4' } }; }
    b = R(1, 9); a = 100 + b; c = R(11, 39); ans = a * c;
    return { q: a + ' × ' + c + ' を (100 ＋ ' + b + ') × ' + c + ' と考えて計算しよう。' + a + ' × ' + c + ' ＝ ?', a: String(ans), hint: '100 × ' + c + ' と ' + b + ' × ' + c + ' をたす。', steps: ['100 × ' + c + ' ＝ ' + (100 * c), b + ' × ' + c + ' ＝ ' + (b * c), (100 * c) + ' ＋ ' + (b * c) + ' ＝ ' + ans], dg: [[100 * c + b, 'もしかして：' + b + ' にも ' + c + ' をかけるのをわすれた？']], p: { k: 'L5' } };
  });

  // 四角形・平行と垂直・合同・正多角形（小4・小5）。答えは app-check/add1verify.py（問題文だけを読む別の解き方）で照合する
  var SV = function (body) { return '<svg class="fig" viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; };
  var TX = function (x, y, t, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + (c || '#FFD84D') + '" font-size="16">' + t + '</text>'; };
  var PL = function (pts) { return '<polygon points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '" fill="rgba(74,144,226,.18)" stroke="#F4EDD8" stroke-width="3" stroke-linejoin="round"/>'; };
  var LN = function (a, b, c, d, col) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + (col || '#F4EDD8') + '" stroke-width="3"/>'; };
  var PARA = [[50, 150], [200, 150], [250, 50], [100, 50]];
  add('quad', '四角形・平行と垂直・合同・正多角形', '小4〜小5', 'num', function () {
    var v = pick([1, 2, 3, 4, 5, 6, 7, 8]), a, b, c;
    if (v === 1) { a = R(50, 85);
      return { fig: SV(PL(PARA) + TX(72, 140, a + '°') + TX(180, 140, 'ア', '#7FB2FF')), q: '平行四辺形の1つの角が ' + a + '° です。となりの角アは何度？', a: String(180 - a), unit: '°',
        hint: '平行四辺形の<b>となり合う2つの角をたすと 180°</b>。', steps: ['平行四辺形は、となり合う角の和が 180°', '180 − ' + a + ' = ' + (180 - a) + '（°）'], p: { k: 'q1' } }; }
    if (v === 2) { a = R(95, 130);
      return { fig: SV(PL(PARA) + TX(195, 140, a + '°') + TX(115, 68, 'ア', '#7FB2FF')), q: '平行四辺形の1つの角が ' + a + '° です。向かい合う角アは何度？', a: String(a), unit: '°',
        hint: '平行四辺形の<b>向かい合う角は等しい</b>。', steps: ['平行四辺形は、向かい合う角の大きさが等しい', 'ア ＝ ' + a + '°'], p: { k: 'q2' } }; }
    if (v === 3) { a = R(3, 15); b = R(3, 15); if (a === b) return null;
      return { fig: SV(PL(PARA) + TX(125, 172, a + 'cm') + TX(242, 105, b + 'cm')), q: 'となり合う2つの辺が ' + a + 'cm と ' + b + 'cm の平行四辺形があります。まわりの長さは何cm？', a: String(2 * (a + b)), unit: 'cm',
        hint: '平行四辺形の<b>向かい合う辺の長さは等しい</b>。同じ長さの辺が2本ずつある。', steps: ['向かい合う辺は等しいので、' + a + 'cm が2本、' + b + 'cm が2本', '(' + a + ' ＋ ' + b + ') × 2 ＝ ' + (2 * (a + b)) + '（cm）'], p: { k: 'q3' } }; }
    if (v === 4) { a = R(3, 25);
      return { fig: SV(PL([[150, 20], [240, 95], [150, 170], [60, 95]]) + TX(212, 52, a + 'cm')), q: '1つの辺が ' + a + 'cm のひし形があります。まわりの長さは何cm？', a: String(4 * a), unit: 'cm',
        hint: 'ひし形は<b>4つの辺の長さがみんな等しい</b>。', steps: ['ひし形は4つの辺が全部等しい', a + ' × 4 ＝ ' + (4 * a) + '（cm）'], p: { k: 'q4' } }; }
    if (v === 5) { a = R(40, 140); if (a === 90) return null;
      return { fig: SV(LN(20, 60, 280, 60) + LN(20, 140, 280, 140) + LN(90, 20, 210, 180, '#7FB2FF') + TX(150, 52, a + '°') + TX(210, 132, 'ア', '#7FB2FF')),
        q: '2本の平行な直線に、1本の直線が交わっています。上の交わる所の角が ' + a + '° のとき、下の交わる所の、同じ位置の角アは何度？', a: String(a), unit: '°',
        hint: '<b>平行な直線は、ほかの直線と等しい角度で交わる</b>。', steps: ['平行な2本の直線は、ほかの直線と同じ角度で交わる', 'ア ＝ ' + a + '°'], p: { k: 'q5' } }; }
    if (v === 6) { a = R(3, 12); b = R(3, 12); c = R(Math.abs(a - b) + 1, a + b - 1); var w = pick([0, 1, 2]), names = ['DE', 'EF', 'FD'], vals = [a, b, c];
      return { fig: SV(PL([[20, 150], [130, 150], [60, 50]]) + PL([[170, 150], [280, 150], [210, 50]]) + TX(20, 172, 'A') + TX(130, 172, 'B') + TX(60, 40, 'C') + TX(170, 172, 'D') + TX(280, 172, 'E') + TX(210, 40, 'F')),
        q: '三角形ABCと三角形DEFは合同です（AとD、BとE、CとFが対応）。AB＝' + a + 'cm、BC＝' + b + 'cm、CA＝' + c + 'cm のとき、' + names[w] + ' は何cm？', a: String(vals[w]), unit: 'cm',
        hint: '<b>合同な図形は、対応する辺の長さが等しい</b>。' + names[w] + ' に対応する辺はどれかな？', steps: ['対応する辺：AB と DE、BC と EF、CA と FD', names[w] + ' ＝ ' + ['AB', 'BC', 'CA'][w] + ' ＝ ' + vals[w] + 'cm'], p: { k: 'q6' } }; }
    if (v === 7) { var n = pick([3, 4, 5, 6, 8, 9, 10, 12]);
      return { q: '円の中心のまわりの角（360°）を等しく分けて、正' + n + '角形をかきます。中心の角を何度ずつに分ければいい？', a: String(360 / n), unit: '°',
        hint: '正' + n + '角形は、中心から見て<b>' + n + 'この同じ三角形</b>に分けられる。', steps: ['中心のまわりは 360°', '360 ÷ ' + n + ' ＝ ' + (360 / n) + '（°）'], p: { k: 'q7' } }; }
    var m = pick([3, 4, 5, 6, 8]), s2 = R(2, 15);
    return { q: '1つの辺が ' + s2 + 'cm の正' + m + '角形のまわりの長さは何cm？', a: String(m * s2), unit: 'cm',
      hint: '<b>正多角形は辺の長さがみんな等しい</b>。辺は ' + m + ' 本。', steps: ['正' + m + '角形は ' + m + ' 本の辺が全部等しい', s2 + ' × ' + m + ' ＝ ' + (m * s2) + '（cm）'], p: { k: 'q8' } };
  });

  // 足りなかった算数（偶数と奇数・億と兆・見積り・およその面積・歩合・折れ線グラフ・場合の数）。答えは app-check/miscverify.py で照合
  function r10(x, u) { return Math.round(x / u) * u; } // 四捨五入（u の位まで）
  function top1(x) { var u = Math.pow(10, String(x).length - 1); return Math.round(x / u) * u; }
  add('even_odd', '偶数と奇数', '小5', 'num', function () {
    var v = pick([1, 2, 3, 4]), n, a, b, c;
    if (v === 1) { n = R(10, 60); c = Math.floor(n / 2);
      return { q: '1から ' + n + ' までの整数のうち、偶数はいくつ？', a: String(c), unit: 'こ', hint: '<b>偶数＝2でわり切れる整数</b>（2・4・6…）。' + n + ' ÷ 2 を考えよう。', steps: ['偶数は 2, 4, 6, … と2つごとに1こ', n + ' ÷ 2 ＝ ' + (n / 2 === c ? c : (n / 2).toFixed(1) + ' → ' + c) + '（こ）'], p: { k: 'e1' } }; }
    if (v === 2) { n = R(10, 60); c = Math.ceil(n / 2);
      return { q: '1から ' + n + ' までの整数のうち、奇数はいくつ？', a: String(c), unit: 'こ', hint: '<b>奇数＝2でわり切れない整数</b>（1・3・5…）。偶数の数を考えてから、全部の数からひこう。', steps: ['偶数は ' + Math.floor(n / 2) + 'こ', n + ' − ' + Math.floor(n / 2) + ' ＝ ' + c + '（こ）'], p: { k: 'e2' } }; }
    if (v === 3) { a = R(11, 40); b = a + R(8, 30); c = Math.floor(b / 2) - Math.floor((a - 1) / 2);
      return { q: a + ' から ' + b + ' までの整数のうち、偶数はいくつ？', a: String(c), unit: 'こ', hint: '1から ' + b + ' までの偶数の数から、1から ' + (a - 1) + ' までの偶数の数をひこう。', steps: ['1〜' + b + ' の偶数：' + Math.floor(b / 2) + 'こ', '1〜' + (a - 1) + ' の偶数：' + Math.floor((a - 1) / 2) + 'こ', Math.floor(b / 2) + ' − ' + Math.floor((a - 1) / 2) + ' ＝ ' + c + '（こ）'], p: { k: 'e3' } }; }
    n = R(20, 99); c = n % 2 === 0 ? n + 2 : n + 1;
    return { q: n + ' より大きい偶数のうち、いちばん小さい数は？', a: String(c), unit: '', hint: '偶数は<b>一の位が 0・2・4・6・8</b> の整数。', steps: [n + ' は' + (n % 2 ? '奇数' : '偶数') + '。次の偶数は ' + c], p: { k: 'e4' } };
  });
  add('oku_cho', '大きな数（億・兆）', '小4', 'num', function () {
    var v = pick([1, 2, 3, 4, 5]), a, b;
    if (v === 1) { a = pick([1, 2, 3, 5]); return { q: a + '億の10倍は何億？', a: String(a * 10), unit: '億', hint: '10倍すると、位が1つ上がる。', steps: [a + '億 × 10 ＝ ' + (a * 10) + '億'], p: { k: 'o1' } }; }
    if (v === 2) { a = R(1, 9); return { q: a + '兆は1億の何倍？', a: String(a * 10000), unit: '倍', hint: '<b>1兆＝1億の10000倍</b>（一万倍）。', steps: ['1兆 ＝ 1億 × 10000', a + '兆 ＝ 1億 × ' + (a * 10000)], p: { k: 'o2' } }; }
    if (v === 3) { a = R(12, 480); b = R(12, 480); return { q: a + '億 ＋ ' + b + '億 ＝ 何億？', a: String(a + b), unit: '億', hint: '「億」をそろえて、数だけたそう。', steps: [a + ' ＋ ' + b + ' ＝ ' + (a + b) + '（億）'], p: { k: 'o3' } }; }
    if (v === 4) { a = R(1, 9); var z = pick([8, 12]); return { q: a + (z === 8 ? '億' : '兆') + 'を数字だけで書くと、0は何こならぶ？', a: String(z), unit: 'こ', hint: '<b>1億＝100000000</b>（0が8こ）、<b>1兆＝1000000000000</b>（0が12こ）。', steps: [(z === 8 ? '1億' : '1兆') + 'は 0 が ' + z + 'こ', a + (z === 8 ? '億' : '兆') + ' ＝ ' + a + '0'.repeat(z)], p: { k: 'o4' } }; }
    a = R(2, 9); return { q: a + '兆は1000億の何倍？', a: String(a * 10), unit: '倍', hint: '1兆 ＝ 1000億 × 10。', steps: ['1兆 ＝ 1000億 × 10', a + '兆 ＝ 1000億 × ' + (a * 10)], p: { k: 'o5' } };
  });
  add('mitsumori', '見積り・およその面積', '小4〜小5', 'num', function () {
    var v = pick([1, 2, 3, 4]), a, b, x, y;
    if (v === 1) { a = R(120, 980); b = R(120, 980); x = r10(a, 100); y = r10(b, 100);
      return { q: a + ' ＋ ' + b + ' を、それぞれ四捨五入で百の位までの概数にしてから計算すると？（見積り）', a: String(x + y), unit: '', hint: '十の位を見て四捨五入：0〜4はすてる、5〜9は上げる。', steps: [a + ' → ' + x + '、' + b + ' → ' + y, x + ' ＋ ' + y + ' ＝ ' + (x + y)], p: { k: 'm1' } }; }
    if (v === 2) { a = R(12, 98); b = R(110, 980); x = top1(a); y = top1(b);
      return { q: a + ' × ' + b + ' を、それぞれ四捨五入で上から1けたの概数にしてから計算すると？（見積り）', a: String(x * y), unit: '', hint: '上から2けた目を見て四捨五入しよう。', steps: [a + ' → ' + x + '、' + b + ' → ' + y, x + ' × ' + y + ' ＝ ' + (x * y)], p: { k: 'm2' } }; }
    if (v === 3) { a = R(2, 9) * 10; b = R(2, 9) * 10;
      return { q: '形がほぼ長方形の池があります。たて約 ' + a + 'm、横約 ' + b + 'm の長方形とみると、およその面積は何m²？', a: String(a * b), unit: 'm²', hint: '長方形の面積 ＝ たて × 横。', steps: [a + ' × ' + b + ' ＝ ' + (a * b) + '（m²）'], p: { k: 'm3' } }; }
    a = R(2, 9) * 10; b = R(2, 9) * 10;
    return { q: '形がほぼ三角形の畑があります。底辺約 ' + a + 'm、高さ約 ' + b + 'm の三角形とみると、およその面積は何m²？', a: String(a * b / 2), unit: 'm²', hint: '三角形の面積 ＝ 底辺 × 高さ ÷ 2。', steps: [a + ' × ' + b + ' ÷ 2 ＝ ' + (a * b / 2) + '（m²）'], p: { k: 'm4' } };
  });
  add('buai', '歩合（割・分）', '小5', 'num', function () {
    var v = pick([1, 2, 3, 4]), a, b, p;
    if (v === 1) { a = R(1, 9); return { q: a + '割は何%？', a: String(a * 10), unit: '%', hint: '<b>1割 ＝ 10% ＝ 0.1</b>。', steps: ['1割 ＝ 10%', a + '割 ＝ ' + (a * 10) + '%'], p: { k: 'b1' } }; }
    if (v === 2) { a = R(1, 9); b = R(1, 9); return { q: a + '割' + b + '分は何%？', a: String(a * 10 + b), unit: '%', hint: '<b>1割 ＝ 10%、1分 ＝ 1%</b>。', steps: [a + '割 ＝ ' + (a * 10) + '%、' + b + '分 ＝ ' + b + '%', (a * 10) + ' ＋ ' + b + ' ＝ ' + (a * 10 + b) + '%'], p: { k: 'b2' } }; }
    if (v === 3) { p = R(5, 40) * 100; a = pick([1, 2, 3]); return { q: '定価 ' + p + '円の品物を ' + a + '割引きで買います。代金は何円？', a: String(p * (10 - a) / 10), unit: '円', hint: a + '割引き ＝ 定価の (10 − ' + a + ') 割をはらう。', steps: [a + '割引き → 定価の ' + (10 - a) + '割（' + ((10 - a) / 10) + '）をはらう', p + ' × ' + ((10 - a) / 10) + ' ＝ ' + (p * (10 - a) / 10) + '（円）'], p: { k: 'b3' } }; }
    a = R(1, 9); return { q: '0.' + a + ' を歩合で表すと何割？', a: String(a), unit: '割', hint: '<b>0.1 ＝ 1割</b>。', steps: ['0.1 ＝ 1割', '0.' + a + ' ＝ ' + a + '割'], p: { k: 'b4' } };
  });
  function lgFig(ms, ts) { // 折れ線グラフ（値は点の上に書く）
    var x0 = 40, w = 240 / (ms.length - 1), lo = Math.min.apply(null, ts) - 2, hi = Math.max.apply(null, ts) + 2, Y = function (t) { return 150 - (t - lo) / (hi - lo) * 120; }, b = '';
    b += '<line x1="30" y1="155" x2="290" y2="155" stroke="#F4EDD8" stroke-width="2"/>';
    b += '<polyline points="' + ts.map(function (t, i) { return (x0 + i * w) + ',' + Y(t); }).join(' ') + '" fill="none" stroke="#7FB2FF" stroke-width="3"/>';
    ts.forEach(function (t, i) { b += '<circle cx="' + (x0 + i * w) + '" cy="' + Y(t) + '" r="4" fill="#FFD84D"/>' + '<text x="' + (x0 + i * w) + '" y="' + (Y(t) - 9) + '" text-anchor="middle" fill="#FFD84D" font-size="13">' + t + 'cm</text>' + '<text x="' + (x0 + i * w) + '" y="174" text-anchor="middle" fill="#F4EDD8" font-size="13">' + ms[i] + '週目</text>'; });
    return '<svg class="fig" viewBox="0 0 300 185" xmlns="http://www.w3.org/2000/svg">' + b + '</svg>';
  }
  add('line_graph', '折れ線グラフ', '小4', 'num', function () {
    var ms = [1, 2, 3, 4, 5], ts = [R(2, 10)]; // ヒマワリの高さ（週ごと）
    for (var i = 1; i < 5; i++) ts.push(ts[i - 1] + R(1, 7));
    var d = ts.slice(1).map(function (t, i) { return t - ts[i]; }), mx = Math.max.apply(null, d);
    if (d.filter(function (x) { return x === mx; }).length > 1) return null;
    var k = d.indexOf(mx), v = pick([1, 2]), tb = ms.map(function (m, i) { return m + '週目 ' + ts[i] + 'cm'; }).join('、');
    if (v === 1) { var j = R(0, 3);
      return { tall: true, fig: lgFig(ms, ts), q: 'ヒマワリの高さの折れ線グラフ（' + tb + '）。' + ms[j] + '週目から' + ms[j + 1] + '週目で何cmのびた？', a: String(d[j]), unit: 'cm', hint: '2つの点の高さの<b>ちがい</b>（ひき算）。', steps: [ts[j + 1] + ' − ' + ts[j] + ' ＝ ' + d[j] + '（cm）'], p: { k: 'g1' } }; }
    return { tall: true, fig: lgFig(ms, ts), q: 'ヒマワリの高さの折れ線グラフ（' + tb + '）。のび方がいちばん大きいのは、何週目から次の週の間？ はじめの週を答えよう。', a: String(ms[k]), unit: '週目', hint: '折れ線グラフは、<b>線のかたむきが急なほど</b>変わり方が大きい。', steps: ['のびた長さ：' + d.map(function (x, i) { return ms[i] + '→' + ms[i + 1] + '週目 ' + x + 'cm'; }).join('、'), 'いちばん大きいのは ' + ms[k] + '週目から' + ms[k + 1] + '週目（' + mx + 'cm）'], p: { k: 'g2' } };
  });
  // 場合の数に、問題の形を足す（コイン・2人の組・カードの数）
  var oldCase = D.G.case_ && D.G.case_.gen;
  if (oldCase) D.G.case_.gen = function () {
    var v = pick([0, 0, 1, 2, 3]), n;
    if (v === 0) return oldCase();
    if (v === 1) { n = R(2, 4); return { q: 'コインを ' + n + '回投げます。表と裏の出方は全部で何通り？', a: String(Math.pow(2, n)), unit: '通り', hint: '1回ごとに<b>表か裏の2通り</b>。', steps: ['1回目2通り × 2回目2通り …', '2 を ' + n + '回かけて ' + Math.pow(2, n) + ' 通り'], p: { k: 'c4' } }; }
    if (v === 2) { n = R(4, 7); return { q: n + '人の中から、そうじ当番を2人選びます（2人の順番は関係ない）。選び方は何通り？', a: String(n * (n - 1) / 2), unit: '通り', hint: '順番をつけたときの数を出して、同じ組が2回ずつ数えられているので 2 でわる。', steps: ['順番をつけると ' + n + ' × ' + (n - 1) + ' ＝ ' + (n * (n - 1)) + '通り', 'AとB、BとAは同じ組なので ÷ 2 → ' + (n * (n - 1) / 2) + '通り'], p: { k: 'c5' } }; }
    n = pick([3, 4]); var cnt = n === 3 ? 6 : 24;
    return { q: '1から' + n + 'までの数字のカードが1まいずつあります。' + (n === 3 ? '3まいならべて3けた' : '3まいを選んでならべて3けた') + 'の数をつくります。何通りできる？', a: String(cnt), unit: '通り', hint: '百の位 → 十の位 → 一の位の順に、使えるカードの数を考えよう。', steps: ['百の位 ' + n + '通り、十の位 ' + (n - 1) + '通り、一の位 ' + (n - 2) + '通り', n + ' × ' + (n - 1) + ' × ' + (n - 2) + ' ＝ ' + cnt + '（通り）'], p: { k: 'c6' } };
  };

  // ものの位置の表し方（小4）・度数分布（小6）。答えは app-check/miscverify.py で照合
  function posFig(pts) { // 方眼（1目もり＝1）。点の名前を書く
    var b = '', u = 30, o = 30, i;
    for (i = 0; i <= 8; i++) b += '<line x1="' + (o + i * u) + '" y1="' + (o) + '" x2="' + (o + i * u) + '" y2="' + (o + 5 * u) + '" stroke="#3A4A7A" stroke-width="1"/>';
    for (i = 0; i <= 5; i++) b += '<line x1="' + o + '" y1="' + (o + i * u) + '" x2="' + (o + 8 * u) + '" y2="' + (o + i * u) + '" stroke="#3A4A7A" stroke-width="1"/>';
    for (i = 0; i <= 8; i++) b += '<text x="' + (o + i * u) + '" y="' + (o + 5 * u + 18) + '" text-anchor="middle" fill="#F4EDD8" font-size="13">' + i + '</text>';
    for (i = 0; i <= 5; i++) b += '<text x="' + (o - 12) + '" y="' + (o + (5 - i) * u + 5) + '" text-anchor="middle" fill="#F4EDD8" font-size="13">' + i + '</text>';
    pts.forEach(function (p) { var x = o + p[1] * u, y = o + (5 - p[2]) * u; b += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#FFD84D"/><text x="' + (x + 9) + '" y="' + (y - 7) + '" fill="#FFD84D" font-size="15" font-weight="700">' + p[0] + '</text>'; });
    b += '<circle cx="' + o + '" cy="' + (o + 5 * u) + '" r="4" fill="#7FB2FF"/>';
    return '<svg class="fig" viewBox="0 0 300 215" xmlns="http://www.w3.org/2000/svg">' + b + '</svg>';
  }
  add('position', 'ものの位置の表し方', '小4', 'num', function () {
    var names = ['ア', 'イ', 'ウ'], pts = [], used = {};
    while (pts.length < 3) { var x = R(1, 8), y = R(1, 5); if (used[x + ',' + y]) continue; used[x + ',' + y] = 1; pts.push([names[pts.length], x, y]); }
    var k = R(0, 2), p = pts[k], v = pick([1, 2, 3]), fig = posFig(pts), base = '方眼の左下（青い点）をもとにして、位置を（横○、たて○）で表します。';
    if (v === 1) return { tall: true, exact: true, fig: fig, q: base + '点' + p[0] + 'の位置は（横 □、たて ' + p[2] + '）。□は？', a: String(p[1]), unit: '', hint: 'もとの点から<b>横（右）へ何目もり</b>かを数えよう。', steps: ['点' + p[0] + 'は、もとの点から右へ ' + p[1] + '目もり、上へ ' + p[2] + '目もり', '（横 ' + p[1] + '、たて ' + p[2] + '）'], p: { k: 'p1' } };
    if (v === 2) return { tall: true, exact: true, fig: fig, q: base + '点' + p[0] + 'の位置は（横 ' + p[1] + '、たて □）。□は？', a: String(p[2]), unit: '', hint: 'もとの点から<b>たて（上）へ何目もり</b>かを数えよう。', steps: ['点' + p[0] + 'は、もとの点から右へ ' + p[1] + '目もり、上へ ' + p[2] + '目もり', '（横 ' + p[1] + '、たて ' + p[2] + '）'], p: { k: 'p2' } };
    var q = pts[(k + 1) % 3], dx = Math.abs(p[1] - q[1]);
    if (dx === 0) return null;
    return { tall: true, exact: true, fig: fig, q: base + '点' + p[0] + '（横 ' + p[1] + '、たて ' + p[2] + '）と点' + q[0] + '（横 ' + q[1] + '、たて ' + q[2] + '）は、横に何目もりはなれている？', a: String(dx), unit: '目もり', hint: '横の数どうしの<b>ちがい</b>（大きい方 − 小さい方）。', steps: ['横の数は ' + p[1] + ' と ' + q[1], Math.max(p[1], q[1]) + ' − ' + Math.min(p[1], q[1]) + ' ＝ ' + dx], p: { k: 'p3' } };
  });
  add('dosu', '度数分布の表', '小6', 'num', function () {
    var n = pick([10, 12, 15]), arr = [], i; for (i = 0; i < n; i++) arr.push(R(1, 29));
    var w = 5, lo = 0, v = pick([1, 2, 3]), c = Math.floor(R(0, 5)) * w, cnt = arr.filter(function (x) { return x >= c && x < c + w; }).length;
    if (v === 1) return { q: n + '人のリフティングの回数：' + arr.join('、') + '。' + c + '回以上' + (c + w) + '回未満の人は何人？', a: String(cnt), unit: '人', hint: '<b>' + c + '回以上</b>は ' + c + ' をふくむ、<b>' + (c + w) + '回未満</b>は ' + (c + w) + ' をふくまない。', steps: ['あてはまる数：' + (arr.filter(function (x) { return x >= c && x < c + w; }).join('、') || 'なし'), '全部で ' + cnt + '人'], p: { k: 'd1' } };
    if (v === 2) { var t = pick([10, 15, 20]), m = arr.filter(function (x) { return x >= t; }).length;
      return { q: n + '人のリフティングの回数：' + arr.join('、') + '。' + t + '回以上の人は何人？', a: String(m), unit: '人', hint: t + ' と同じ数も「以上」にふくまれる。', steps: ['あてはまる数：' + (arr.filter(function (x) { return x >= t; }).join('、') || 'なし'), '全部で ' + m + '人'], p: { k: 'd2' } }; }
    var cs = [0, 5, 10, 15, 20, 25].map(function (a) { return arr.filter(function (x) { return x >= a && x < a + 5; }).length; }), mx = Math.max.apply(null, cs);
    if (cs.filter(function (x) { return x === mx; }).length > 1) return null;
    var k = cs.indexOf(mx);
    return { q: n + '人のリフティングの回数：' + arr.join('、') + '。0回以上5回未満、5回以上10回未満…と5回ずつの区間に分けると、人数がいちばん多いのは何回以上の区間？', a: String(k * 5), unit: '回以上', hint: '区間ごとに人数を数えて、表にしよう。', steps: ['区間ごとの人数：' + cs.map(function (x, i) { return (i * 5) + '〜' + (i * 5 + 5) + '回未満 ' + x + '人'; }).join('、'), 'いちばん多いのは ' + (k * 5) + '回以上' + (k * 5 + 5) + '回未満（' + mx + '人）'], p: { k: 'd3' } };
  });
  var g = D.GROUPS.filter(function (x) { return x.subj === 'math'; })[0];
  if (g && g.ids.indexOf('calc_law') < 0) g.ids.splice(g.ids.indexOf('calc_order') + 1, 0, 'calc_law');
  if (g && g.ids.indexOf('quad') < 0) g.ids.splice(g.ids.indexOf('angle') + 1, 0, 'quad');
  [['oku_cho', 'big_calc'], ['mitsumori', 'round'], ['line_graph', 'graph_pct'], ['even_odd', 'lcm_gcd'], ['buai', 'percent'], ['position', 'line_graph'], ['dosu', 'data_rep']].forEach(function (x) { if (g && g.ids.indexOf(x[0]) < 0) { var at = g.ids.indexOf(x[1]); g.ids.splice(at < 0 ? g.ids.length : at + 1, 0, x[0]); } });
})();
