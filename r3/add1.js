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
  var g = D.GROUPS.filter(function (x) { return x.subj === 'math'; })[0];
  if (g && g.ids.indexOf('calc_law') < 0) g.ids.splice(g.ids.indexOf('calc_order') + 1, 0, 'calc_law');
  if (g && g.ids.indexOf('quad') < 0) g.ids.splice(g.ids.indexOf('angle') + 1, 0, 'quad');
})();
