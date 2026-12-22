// 授業2.0（ためし）：コーチとの会話 → 予想してタップ → ポイント → まとめ → 「わかった？」
// 事実は出典を確かめたものだけ（出典は各スライドに表示）。数の主張は chk で検算する。
(function () {
  'use strict';
  var L = window.Lessons && window.Lessons.L; if (!L) return;
  function F(n, d) { return '<span class="fr"><b>' + n + '</b><b>' + d + '</b></span>'; }
  // 世界の中の日本：練習に出る7つを全部、授業で教える（all:true）。事実は出典を確かめたものだけ
  L.soc_world = { goal: '世界の中の日本', v2: true, light: true, all: true, slides: [
    { t: 'chat', lines: [['coach', 'W杯みたいに、世界の国は<b>競争もするけど、協力もしている</b>んだ。'], ['me', 'どうやって協力するの？'], ['coach', '今日は、練習に出る<b>7つ</b>を全部覚えよう。1つずつ予想してみて！']] },
    { t: 'guess', h: '1 / 7　子どもを守る', q: '子どもの命や健康を守る活動をしている国際連合の機関は？', o: ['ユニセフ', 'ユネスコ', 'WHO'], a: 0, why: '<b>ユニセフ</b>（国連児童基金）は、世界中の子どもたちの命と健やかな成長を守るために活動する国連機関。', src: '日本ユニセフ協会' },
    { t: 'big', h: '2 / 7　教育・科学・文化', icon: '📚🔬🏯', b: '<b>ユネスコ</b> ＝ 教育・科学・文化', sub: '<b>世界遺産条約</b>は1972年にユネスコで採択された（決められた）。', src: '文部科学省（日本ユネスコ国内委員会）、文化庁' },
    { t: 'guess', h: '3 / 7　世界の目標', q: 'SDGs（持続可能な開発目標）は、何年までの目標？', o: ['2030年', '2050年', '2100年'], a: 0, why: '2015年に国連で決まった、<b>2030年</b>までの目標。', src: '外務省' },
    { t: 'guess', h: '4 / 7　世界の目標', q: 'SDGs の目標はいくつ？', o: ['17', '10', '8'], a: 0, why: 'SDGs は <b>17</b> の目標。合言葉は「誰一人取り残さない」。', src: '外務省' },
    { t: 'big', h: '5 / 7　政府のお金の援助', icon: '🏛️💴🌏', b: '<b>ODA</b>（政府開発援助）', sub: '政府などが、開発途上地域の開発のために出す公的なお金。<br>まぎらわしい <b>NGO</b> は「非政府組織」＝政府ではない団体。', src: '外務省' },
    { t: 'guess', h: '6 / 7　人が行って協力する', q: '技術や知識をもつ人が開発途上国へ行って協力する、日本の活動は？', o: ['青年海外協力隊', '自衛隊', '気象庁'], a: 0, why: 'JICA（国際協力機構）が行う <b>JICA海外協力隊</b>。その1つが<b>青年海外協力隊</b>。', src: 'JICA' },
    { t: 'guess', h: '7 / 7　日系人', q: '日本からうつり住んだ人の子孫（日系人）が、海外でいちばん多く住む国は？', o: ['ブラジル', 'アメリカ', 'カナダ'], a: 0, why: '<b>ブラジル</b>には約270万人の日系人がいて、海外で最大の日系社会。', src: '外務省（ブラジル基礎データ）' },
    { t: 'sum', h: 'これで練習の7問は全部OK', items: ['<b>ユニセフ</b> ＝ 子どもを守る', '<b>ユネスコ</b> ＝ 教育・科学・文化（世界遺産条約）', '<b>SDGs</b> ＝ 2030年までの<b>17</b>の目標', '<b>ODA</b> ＝ 政府のお金の援助（NGO は政府ではない団体）', '<b>青年海外協力隊</b> ＝ 人が行って協力（JICA）', '<b>ブラジル</b> ＝ 日系人が海外でいちばん多い'] },
    { t: 'ok' }
  ] };
  // ピザの図（n等分、fills[i]=色）。o.cut=切れ目をアニメで引く、o.pop=色が出てくる切れの番号
  var BLUE = '#2f6fd6', RED = '#e0457b', DOUGH = '#fff1cf', CRUST = '#d9a44e';
  function pt(a) { var r = a * Math.PI / 180; return (50 + 44 * Math.cos(r)).toFixed(2) + ',' + (50 + 44 * Math.sin(r)).toFixed(2); }
  function pizza(n, fills, o) {
    o = o || {}; var h = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="' + CRUST + '"/><circle cx="50" cy="50" r="44" fill="' + DOUGH + '"/>';
    for (var i = 0; i < n; i++) { var c = fills[i]; if (!c) continue; var a0 = -90 + 360 * i / n, a1 = a0 + 360 / n; var pth = n === 1 ? '<circle cx="50" cy="50" r="44" fill="' + c + '"' : '<path d="M50,50 L' + pt(a0) + ' A44,44 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + pt(a1) + ' Z" fill="' + c + '"'; h += pth + ((o.pop || []).indexOf(i) >= 0 ? ' class="lv-pop"' : '') + '/>'; }
    if (n > 1) for (var j = 0; j < n; j++) h += '<line x1="50" y1="50" x2="' + pt(-90 + 360 * j / n).split(',')[0] + '" y2="' + pt(-90 + 360 * j / n).split(',')[1] + '" stroke="#5a3d12" stroke-width="2"' + (o.cut ? ' class="lv-cut"' : '') + '/>';
    return h + '</svg>';
  }
  function fig(svg, cap) { return '<figure class="lv-in">' + svg + '<figcaption>' + (cap || '') + '</figcaption></figure>'; }
  function fl(c, k) { var a = []; for (var i = 0; i < k; i++) a.push(c); return a; }
  var PLUS = '<span class="lv-op">＋</span>', MINUS = '<span class="lv-op">−</span>', EQ = '<span class="lv-op">＝</span>';
  // 試合の時間の帯（90分をn等分）。fills[i]=色、o.cut=区切りをアニメで引く、o.pop=色が出てくる区切り
  var PITCH = '#e8f3e2', LINE = '#1b1f2a';
  function bar(n, fills, o) {
    o = o || {}; var w = 288, x0 = 6, h = '<svg viewBox="0 0 300 50" class="lv-bar"><rect x="' + x0 + '" y="6" width="' + w + '" height="36" rx="4" fill="' + PITCH + '" stroke="' + LINE + '" stroke-width="2"/>';
    for (var i = 0; i < n; i++) { if (!fills[i]) continue; h += '<rect x="' + (x0 + w * i / n + 1).toFixed(1) + '" y="7" width="' + (w / n - 2).toFixed(1) + '" height="34" fill="' + fills[i] + '"' + ((o.pop || []).indexOf(i) >= 0 ? ' class="lv-pop"' : '') + '/>'; }
    for (var j = 1; j < n; j++) { var x = (x0 + w * j / n).toFixed(1); h += '<line x1="' + x + '" y1="6" x2="' + x + '" y2="42" stroke="' + LINE + '" stroke-width="2"' + (o.cut ? ' class="lv-cut"' : '') + '/>'; }
    return h + '</svg>';
  }
  function row(svg, cap) { return '<figure class="lv-in lv-row">' + svg + '<figcaption>' + cap + '</figcaption></figure>'; }
  L.frac_add = { goal: '分数のたし算・ひき算', light: true, v2: true, slides: [
    { t: 'scene', h: '試合の時間で考えよう', steps: [
      { fig: row(bar(1, []), '90分'), say: '試合はぜんぶで<b>90分</b>' },
      { fig: row(bar(2, [BLUE]), F(1, 2) + '（45分）') + row(bar(3, [RED]), F(1, 3) + '（30分）'), say: '試合の ' + F(1, 2) + ' と ' + F(1, 3) + ' 出たら、合わせて？' },
      { fig: row(bar(5, [BLUE, BLUE]), F(2, 5) + '？（36分）') + row(bar(2, [BLUE]), F(1, 2) + '（45分）'), say: '上と下をたして ' + F(2, 5) + '？ → <b>36分。45分より短い！</b>' }
    ], chk: ['90*F(1,2)==45', '90*F(1,3)==30', '90*F(2,5)==36', 'F(2,5)<F(1,2)'] },
    { t: 'scene', h: '15分ずつに区切る', steps: [
      { fig: row(bar(2, [BLUE]), F(1, 2) + '（45分）') + row(bar(3, [RED]), F(1, 3) + '（30分）'), say: '区切りの<b>長さがちがう</b>から、まだたせない' },
      { fig: row(bar(6, fl(BLUE, 3), { cut: true }), F(3, 6) + '（15分×3）') + row(bar(3, [RED]), F(1, 3) + '（30分）'), say: '15分ずつ<b>6つ</b>に区切ると ' + F(1, 2) + ' ＝ ' + F(3, 6) },
      { fig: row(bar(6, fl(BLUE, 3)), F(3, 6) + '（15分×3）') + row(bar(6, fl(RED, 2), { cut: true }), F(2, 6) + '（15分×2）'), say: F(1, 3) + ' も<b>6つ</b>に区切ると ' + F(2, 6) },
      { fig: row(bar(6, [BLUE, BLUE, BLUE, RED, RED], { pop: [3, 4] }), F(5, 6) + '（75分）'), say: '同じ長さだから<b>数えるだけ</b>：3＋2＝5 → ' + F(5, 6) }
    ], chk: ['90/6==15', 'F(1,2)==F(3,6)', 'F(1,3)==F(2,6)', 'F(3,6)+F(2,6)==F(5,6)', '90*F(5,6)==75', '45+30==75'] },
    { t: 'sum', h: 'やり方は3つだけ', items: ['① 分母をそろえる（<b>通分</b>）', '② <b>分子だけ</b>たす・ひく', '③ <b>約分</b>できたらする'] },
    { t: 'guess', h: '自分でやってみよう', fig: row(bar(6, [BLUE]), F(1, 6) + '（15分）') + row(bar(2, [RED]), F(1, 2) + '（45分）'), q: F(1, 6) + ' ＋ ' + F(1, 2) + ' ＝ ？', o: [F(2, 3), F(2, 8), F(1, 3)], a: 0, why: F(1, 2) + ' ＝ ' + F(3, 6) + '。' + F(1, 6) + ' ＋ ' + F(3, 6) + ' ＝ ' + F(4, 6) + '、<b>約分</b>して <b>' + F(2, 3) + '</b>（60分）', chk: ['F(1,6)+F(1,2)==F(2,3)', 'F(1,2)==F(3,6)', 'F(4,6)==F(2,3)', '90*F(2,3)==60', 'F(2,8)!=F(2,3)', 'F(1,3)!=F(2,3)'] },
    { t: 'scene', h: 'ひき算も同じ', steps: [
      { fig: row(bar(6, fl(BLUE, 5)), F(5, 6) + '（75分）') + row(bar(2, [RED]), F(1, 2) + '（45分）'), say: F(5, 6) + ' − ' + F(1, 2) + ' ＝ ？' },
      { fig: row(bar(6, fl(BLUE, 5)), F(5, 6) + '（75分）') + row(bar(6, fl(RED, 3), { cut: true }), F(3, 6) + '（45分）'), say: F(1, 2) + ' を6つに区切ると ' + F(3, 6) },
      { fig: row(bar(6, fl(BLUE, 2), { pop: [0, 1] }), F(2, 6) + '（30分）'), say: '5−3＝2 → ' + F(2, 6) },
      { fig: row(bar(6, fl(BLUE, 2)), F(2, 6)) + row(bar(3, [BLUE], { pop: [0] }), F(1, 3)), say: '<b>約分</b>すると ' + F(1, 3) + '（どちらも30分！）' }
    ], chk: ['F(1,2)==F(3,6)', 'F(5,6)-F(3,6)==F(2,6)', 'F(2,6)==F(1,3)', 'F(5,6)-F(1,2)==F(1,3)', '90*F(1,3)==30', '75-45==30'] },
    { t: 'ok' }
  ] };
  // ===== 算数：図が主役の授業（Mayer・IES の原則：図と1行のことば、お手本→自分で1問）=====
  var GOLD = '#e8b400', GRN = '#1e9b54', INK = '#1b1f2a', PAPER = '#fff';
  function grid(cols, rows, color, o) { // 面積図：color(c, r) が色（なければ白）
    o = o || {}; var W = 240, H = 120, cw = W / cols, rh = H / rows, h = '<svg viewBox="-4 -4 ' + (W + 8) + ' ' + (H + 8) + '" class="lv-grid">';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var col = color(c, r); h += '<rect x="' + (c * cw).toFixed(1) + '" y="' + (r * rh).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + (col || PAPER) + '" stroke="' + INK + '" stroke-width="2"' + (o.pop && col === o.pop ? ' class="lv-pop"' : '') + '/>'; }
    return h + '</svg>';
  }
  function balls(n, k, col) { // ボールの図：n こ中 k こに色
    var per = 10, h = '<svg viewBox="0 0 250 ' + (Math.ceil(n / per) * 25 + 2) + '" class="lv-grid">';
    for (var i = 0; i < n; i++) { var x = 13 + (i % per) * 24.5, y = 13 + Math.floor(i / per) * 25; h += '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + (i < k ? col : PAPER) + '" stroke="' + INK + '" stroke-width="2"' + (i < k ? ' class="lv-pop"' : '') + '/>'; }
    return h + '</svg>';
  }
  function nline(from, to, a, b) { // 数直線：a から b へ矢印
    var W = 300, pad = 16, st = (W - pad * 2) / (to - from), X = function (v) { return (pad + (v - from) * st).toFixed(1); }, h = '<svg viewBox="0 0 300 70" class="lv-grid"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="' + RED + '"/></marker></defs>';
    h += '<line x1="' + pad + '" y1="44" x2="' + (W - pad) + '" y2="44" stroke="' + INK + '" stroke-width="2"/>';
    for (var v = from; v <= to; v++) h += '<line x1="' + X(v) + '" y1="38" x2="' + X(v) + '" y2="50" stroke="' + INK + '" stroke-width="' + (v === 0 ? 3 : 1.5) + '"/><text x="' + X(v) + '" y="66" text-anchor="middle" font-size="13" font-weight="' + (v === a || v === b ? 800 : 400) + '" fill="' + (v === b ? RED : INK) + '">' + (v < 0 ? '−' + (-v) : v) + '</text>';
    if (a != null) h += '<circle cx="' + X(a) + '" cy="44" r="6" fill="' + BLUE + '"/>';
    if (b != null) h += '<path d="M' + X(a) + ',30 Q' + ((Number(X(a)) + Number(X(b))) / 2).toFixed(1) + ',4 ' + X(b) + ',30" fill="none" stroke="' + RED + '" stroke-width="3" marker-end="url(#ah)" class="lv-cut" style="stroke-dasharray:400;stroke-dashoffset:400"/>';
    return h + '</svg>';
  }
  function road(segs, lab, total) { // 道のり：1時間ごとの区切り
    var W = 280, h = '<svg viewBox="0 0 300 64" class="lv-grid"><rect x="10" y="20" width="' + W + '" height="18" rx="9" fill="#d8d2c2"/>';
    for (var i = 0; i < segs; i++) { var x = 10 + W * i / segs; h += '<rect x="' + (x + 2).toFixed(1) + '" y="22" width="' + (W / segs - 4).toFixed(1) + '" height="14" rx="7" fill="' + BLUE + '" class="lv-pop" style="animation-delay:' + (0.3 + i * 0.35) + 's"/><text x="' + (x + W / segs / 2).toFixed(1) + '" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="' + INK + '">' + lab + '</text>'; }
    return h + '<text x="150" y="58" text-anchor="middle" font-size="13" font-weight="800" fill="' + RED + '">' + (total || '') + '</text></svg>';
  }
  function box(svg, cap) { return '<figure class="lv-in lv-row">' + svg + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>'; }

  L.frac_mul = { goal: '分数 × 分数', light: true, slides: [
    { t: 'scene', h: '面積図で見よう', steps: [
      { fig: box(grid(3, 2, function () { return null; }), '板チョコ1枚（3列×2だん＝6マス）'), say: '1 を<b>3列×2だん</b>に分けておく' },
      { fig: box(grid(3, 2, function (c) { return c < 2 ? BLUE : null; }), F(2, 3)), say: 'たて3列のうち2列 → ' + F(2, 3) },
      { fig: box(grid(3, 2, function (c, r) { return c < 2 && r < 1 ? RED : c < 2 ? BLUE : null; }, { pop: RED }), F(2, 3) + ' の ' + F(1, 2)), say: 'その<b>半分</b>（上の1だん）→ 6マス中<b>2マス</b>' },
      { fig: box(grid(3, 2, function (c, r) { return c < 2 && r < 1 ? RED : null; }), F(2, 6) + ' ＝ ' + F(1, 3)), say: '分子 2×1＝<b>2</b>、分母 3×2＝<b>6</b> → ' + F(2, 6) + ' ＝ ' + F(1, 3) }
    ], chk: ['F(2,3)*F(1,2)==F(2,6)', 'F(2,6)==F(1,3)', '2*1==2', '3*2==6'] },
    { t: 'sum', h: 'きまりは1つだけ', items: ['<b>分子×分子</b>、<b>分母×分母</b>', '通分は<b>いらない</b>（たし算とちがう）', 'かける前に<b>約分</b>すると楽'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(grid(4, 2, function (c, r) { return c < 3 && r < 1 ? RED : c < 3 ? BLUE : null; })), q: F(3, 4) + ' × ' + F(1, 2) + ' ＝ ？', o: [F(3, 8), F(4, 6), F(3, 6)], a: 0, why: '分子 3×1＝3、分母 4×2＝8 → <b>' + F(3, 8) + '</b>（図の赤も8マス中3マス）', chk: ['F(3,4)*F(1,2)==F(3,8)', 'F(4,6)!=F(3,8)', 'F(3,6)!=F(3,8)'] },
    { t: 'ok' }
  ] };
  L.frac_div = { goal: '分数 ÷ 分数', light: true, slides: [
    { t: 'scene', h: '何こ入るか数えよう', steps: [
      { fig: box(bar(8, fl(BLUE, 6)), F(3, 4) + ' L のスポドリ'), say: F(3, 4) + ' L を、' + F(1, 8) + ' L ずつコップに分ける' },
      { fig: box(bar(8, fl(BLUE, 6), { cut: true }), F(3, 4) + ' ＝ ' + F(6, 8)), say: F(1, 8) + ' で区切ると、' + F(6, 8) },
      { fig: box(bar(8, [BLUE, RED, BLUE, RED, BLUE, RED], { pop: [1, 3, 5] }), F(1, 8) + ' が <b>6こ</b>'), say: F(3, 4) + ' ÷ ' + F(1, 8) + ' ＝ <b>6</b>（6人分）' },
      { fig: box(bar(8, fl(BLUE, 6)), F(3, 4) + ' × ' + F(8, 1) + ' ＝ 6'), say: 'わる数を<b>ひっくり返してかける</b>と、同じ <b>6</b>！' }
    ], chk: ['F(3,4)==F(6,8)', 'F(3,4)/F(1,8)==6', 'F(3,4)*8==6'] },
    { t: 'sum', h: 'きまり', items: ['÷ の<b>うしろ</b>をひっくり返す（逆数）', '× にして計算', '約分できたらする'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(bar(6, fl(BLUE, 4)), F(2, 3) + ' ＝ ' + F(4, 6)), q: F(2, 3) + ' ÷ ' + F(1, 6) + ' ＝ ？', o: ['4', F(1, 9), F(2, 18)], a: 0, why: F(2, 3) + ' × ' + F(6, 1) + ' ＝ ' + F(12, 3) + ' ＝ <b>4</b>（図でも ' + F(1, 6) + ' が4こ）', chk: ['F(2,3)/F(1,6)==4', 'F(2,3)*6==F(12,3)', 'F(1,9)!=4', 'F(2,18)!=4'] },
    { t: 'ok' }
  ] };
  L.percent = { goal: '割合・百分率（％）', light: true, slides: [
    { t: 'scene', h: 'シュート成功率', steps: [
      { fig: box(balls(20, 15, GRN), '20本中 15本 成功'), say: '全体（<b>もとにする量</b>）＝20本、成功（<b>くらべる量</b>）＝15本' },
      { fig: box(balls(20, 15, GRN), '15 ÷ 20 ＝ 0.75'), say: '割合 ＝ くらべる量 <b>÷</b> もとにする量 ＝ 0.75' },
      { fig: box(balls(20, 15, GRN), '0.75 ＝ <b>75%</b>'), say: '100倍すると % → <b>75%</b>（100本なら75本入るペース）' }
    ], chk: ["F(15,20)==F('0.75')", "F('0.75')*100==75"] },
    { t: 'scene', h: '30%オフのスパイク', steps: [
      { fig: box(bar(10, []), '8000円'), say: '8000円の 30%オフ。まず10こに区切る（1こ＝10%＝800円）' },
      { fig: box(bar(10, fl(RED, 3), { pop: [0, 1, 2] }), '30% ＝ 800×3 ＝ 2400円'), say: '安くなる分：8000 × 0.3 ＝ <b>2400円</b>' },
      { fig: box(bar(10, [null, null, null, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE]), 'のこり70% ＝ 5600円'), say: '8000 − 2400 ＝ <b>5600円</b>' }
    ], chk: ['8000/10==800', "8000*F('0.3')==2400", '800*3==2400', '8000-2400==5600', "8000*F('0.7')==5600"] },
    { t: 'sum', h: 'これだけ', items: ['割合 ＝ <b>くらべる量 ÷ もとにする量</b>', '% は割合の<b>100倍</b>（0.3 ＝ 30%）', '計算に使うときは % を<b>100でわってから</b>'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(bar(4, [RED]), '600円を4つに区切ると'), q: '600円の 25% は？', o: ['150円', '24円', '450円'], a: 0, why: '25% ＝ 0.25。600 × 0.25 ＝ <b>150円</b>（図の1こ分）', chk: ["600*F('0.25')==150", '600/4==150', '600-150==450'] },
    { t: 'ok' }
  ] };
  L.speed = { goal: '速さ', light: true, slides: [
    { t: 'scene', h: '速さってなに？', steps: [
      { fig: box(road(1, '40km'), '1時間'), say: '<b>時速40km</b> ＝ <b>1時間</b>に40km進む速さ' },
      { fig: box(road(3, '40km', '40 × 3 ＝ 120km'), '3時間'), say: '3時間なら 40km が<b>3つ分</b> → 道のり ＝ 速さ <b>×</b> 時間' },
      { fig: box(road(3, '4km', '12km の中に 4km が3つ'), '時速4km で 12km'), say: '何時間？ → 12 の中に 4 がいくつ → 12 <b>÷</b> 4 ＝ 3時間' }
    ], chk: ['40*3==120', '12/4==3'] },
    { t: 'sum', h: '3つの式', items: ['道のり ＝ 速さ <b>×</b> 時間', '時間 ＝ 道のり <b>÷</b> 速さ', '速さ ＝ 道のり <b>÷</b> 時間', '単位（時速・分速、km・m）は先にそろえる'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(road(5, '80m', '？m'), '5分'), q: '分速80m で 5分 走ると、何m？', o: ['400m', '16m', '85m'], a: 0, why: '80m が5つ分。80 × 5 ＝ <b>400m</b>', chk: ['80*5==400', '80/5==16', '80+5==85'] },
    { t: 'ok' }
  ] };
  L.seifu_add = { goal: '正負の数のたし算・ひき算', light: true, slides: [
    { t: 'scene', h: '数直線で動こう', steps: [
      { fig: box(nline(-5, 5, -3, null), '−3 からスタート'), say: '気温 −3℃（0より3小さい）' },
      { fig: box(nline(-5, 5, -3, 2), '(−3) ＋ (＋5) ＝ ＋2'), say: '＋5 は<b>右へ5</b> → <b>＋2</b>' },
      { fig: box(nline(-5, 5, 1, -3), '(＋1) ＋ (−4) ＝ −3'), say: '−4 は<b>左へ4</b> → <b>−3</b>' }
    ], chk: ['-3+5==2', '1+(-4)==-3'] },
    { t: 'scene', h: 'ひき算は「向きを反対に」', steps: [
      { fig: box(nline(-1, 7, 2, null), '(＋2) − (−4)'), say: 'ひき算は、ひく数の<b>符号を変えて</b>たし算にする' },
      { fig: box(nline(-1, 7, 2, 6), '(＋2) ＋ (＋4) ＝ ＋6'), say: '−(−4) → ＋(＋4)。右へ4 → <b>＋6</b>' }
    ], chk: ['2-(-4)==2+4', '2+4==6'] },
    { t: 'sum', h: 'これだけ', items: ['＋ をたす → <b>右へ</b>', '− をたす → <b>左へ</b>', 'ひき算は<b>符号を変えて</b>たし算に'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(nline(-7, 3, -6, null), '−6 からスタート'), q: '(−6) ＋ (＋2) ＝ ？', o: ['−4', '−8', '＋4'], a: 0, why: '−6 から<b>右へ2</b> → <b>−4</b>', chk: ['-6+2==-4', '-6-2==-8'] },
    { t: 'ok' }
  ] };

  L.calc_law = { goal: '計算のきまり（分配法則）', light: true, slides: [
    { t: 'scene', h: 'マスの数で見よう', steps: [
      { fig: box(grid(13, 6, function () { return null; }), 'たて6、横13 のマス'), say: '6 × 13 ＝ ？（マスはいくつ？）' },
      { fig: box(grid(13, 6, function (c) { return c < 10 ? BLUE : null; }), '6 × 10 ＝ 60'), say: '横13を <b>10</b> と <b>3</b> に分ける。青は 6 × 10 ＝ <b>60</b>' },
      { fig: box(grid(13, 6, function (c) { return c < 10 ? BLUE : RED; }, { pop: RED }), '6 × 3 ＝ 18'), say: '赤は 6 × 3 ＝ <b>18</b>' },
      { fig: box(grid(13, 6, function (c) { return c < 10 ? BLUE : RED; }), '60 ＋ 18 ＝ 78'), say: '6 × (10 ＋ 3) ＝ 6 × 10 ＋ 6 × 3 ＝ <b>78</b>' }
    ], chk: ['6*13==78', '6*10==60', '6*3==18', '6*(10+3)==6*10+6*3', '60+18==78'] },
    { t: 'sum', h: 'きまり', items: ['a × (b ＋ c) ＝ a × b ＋ a × c（かっこの<b>1つずつ</b>にかける）', 'かける順番はかえてもいい：25 × 7 × 4 ＝ 25 × 4 × 7', '98 × 7 ＝ (100 − 2) × 7 ＝ 700 − 14'], chk: ['25*7*4==25*4*7', '98*7==700-14', '(100-2)*7==98*7'] },
    { t: 'big', h: '中1でそのまま使う', icon: '⚽➡️🏫', b: '3 × (x ＋ 2) ＝ 3 × x ＋ 3 × 2', sub: '中1の文字式も、このきまりで計算する。今のうちに慣れておこう。', chk: ['3*2==6'] },
    { t: 'guess', h: '自分でやってみよう', q: '99 × 6 を (100 − 1) × 6 と考えると？', o: ['594', '599', '600'], a: 0, why: '100 × 6 ＝ 600、1 × 6 ＝ 6。600 − 6 ＝ <b>594</b>（599 は 1 にも 6 をかけるのをわすれた答え）', chk: ['99*6==594', '600-6==594', '600-1==599'] },
    { t: 'ok' }
  ] };

  // 四角形・平行・合同・正多角形：図が主役。性質は小学校学習指導要領（算数 第4学年・第5学年の図形）
  function qsv(body) { return '<svg viewBox="0 0 300 170" style="width:100%;max-width:340px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  function qpl(pts, col) { return '<polygon points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '" fill="' + (col || 'rgba(47,111,214,.12)') + '" stroke="#1d2b4f" stroke-width="3" stroke-linejoin="round"/>'; }
  function qln(a, b, c, d, col, w) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + (col || '#1d2b4f') + '" stroke-width="' + (w || 3) + '"/>'; }
  function qtx(x, y, t, col) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="17" font-weight="700" fill="' + (col || '#1d2b4f') + '">' + t + '</text>'; }
  var QP = [[45, 140], [195, 140], [253, 40], [103, 40]]; // 下の左の角がちょうど60°（横のずれ 100 ÷ tan60° ≒ 58）
  L.quad = { goal: '四角形・平行・合同・正多角形', light: true, slides: [
    { t: 'scene', h: '平行四辺形を見よう', steps: [
      { fig: box(qsv(qpl(QP) + qln(45, 140, 195, 140, BLUE, 6) + qln(103, 40, 253, 40, BLUE, 6)), '青の2本は平行'), say: '<b>平行</b>＝どこまでのばしても交わらない2本の直線。平行四辺形は、向かい合う辺が<b>2組とも平行</b>。' },
      { fig: box(qsv(qpl(QP) + qln(45, 140, 195, 140, BLUE, 6) + qln(103, 40, 253, 40, BLUE, 6) + qtx(125, 162, '8cm', BLUE) + qtx(175, 32, '8cm', BLUE)), '向かい合う辺は同じ長さ'), say: '向かい合う辺の<b>長さは等しい</b>。' },
      { fig: box(qsv(qpl(QP) + qtx(72, 130, '60°', RED) + qtx(226, 56, '60°', RED) + qtx(185, 130, '120°', BLUE) + qtx(115, 58, '120°', BLUE)), '向かい合う角は同じ'), say: '向かい合う<b>角も等しい</b>。となり合う角をたすと <b>180°</b>（60° ＋ 120°）。' }
    ], chk: ['60+120==180'] },
    { t: 'scene', h: '平行な線と角', steps: [
      { fig: box(qsv(qln(20, 50, 280, 50) + qln(20, 120, 280, 120) + qln(123, 10, 177, 160, RED) + qtx(160, 70, '70°', RED) + qtx(186, 140, '70°', RED)), '同じ位置の角は等しい'), say: '平行な2本の直線に1本の直線が交わると、<b>同じ位置の角は等しい</b>。サッカーのピッチのラインも平行だよ。' },
      { fig: box(qsv(qln(60, 140, 240, 140) + qln(150, 20, 150, 140) + '<polyline points="150,125 165,125 165,140" fill="none" stroke="' + RED + '" stroke-width="3"/>' + qtx(190, 120, '90°', RED)), '垂直＝90°で交わる'), say: '2本の直線が <b>90°</b> で交わるとき、<b>垂直</b>という。' }
    ], chk: [] },
    { t: 'scene', h: '合同と正多角形', steps: [
      { fig: box(qsv(qpl([[20, 140], [130, 140], [60, 40]]) + qpl([[170, 140], [280, 140], [210, 40]]) + qtx(75, 160, '5cm', BLUE) + qtx(225, 160, '5cm', BLUE)), 'ぴったり重なる＝合同'), say: '<b>合同</b>＝ぴったり重なる形。<b>対応する辺の長さ、角の大きさは等しい</b>。' },
      { fig: box(qsv(qpl([[150, 20], [210.6, 55], [210.6, 125], [150, 160], [89.4, 125], [89.4, 55]]) + '<circle cx="150" cy="90" r="4" fill="' + RED + '"/>' + qln(150, 90, 150, 20, RED, 2) + qln(150, 90, 210.6, 55, RED, 2) + qtx(166, 62, '60°', RED)), '正六角形：360° ÷ 6 ＝ 60°'), say: '<b>正多角形</b>＝辺の長さも角の大きさも全部等しい形。円の中心のまわり 360° を等しく分けるとかける。' }
    ], chk: ['360/6==60'] },
    { t: 'sum', h: 'まとめ', items: ['平行四辺形：向かい合う辺と角が等しい。となりの角の和は 180°', 'ひし形：4つの辺が全部等しい', '合同：対応する辺・角が等しい。正多角形：辺も角も全部等しい'], chk: [] },
    { t: 'guess', h: '自分でやってみよう', q: '平行四辺形の1つの角が 70°。となりの角は？', o: ['110°', '70°', '290°'], a: 0, why: 'となり合う角の和は 180°。180 − 70 ＝ <b>110°</b>（70° は向かい合う角）', chk: ['180-70==110'] },
    { t: 'ok' }
  ] };

  L.en_be = { goal: 'be動詞（am・is・are）', v2: true, slides: [
    { t: 'chat', lines: [['coach', '英語の「〜です」は <b>am・is・are</b> の3兄弟。'], ['me', 'どうやって使い分けるの？'], ['coach', '<b>だれが（主語）</b>で決まる。3問、予想してみよう！']] },
    { t: 'guess', q: '<span class="en">I ( ) Ken.</span>（ぼくはケンです）', o: ['am', 'is', 'are'], a: 0, why: '<b>I</b> のときだけ <b>am</b>。<span class="en">I am Ken.</span>' },
    { t: 'guess', q: '<span class="en">Ken ( ) my friend.</span>（ケンはぼくの友だちです）', o: ['am', 'is', 'are'], a: 1, why: 'I と you 以外の<b>1人・1つ</b>は <b>is</b>。<span class="en">Ken is my friend.</span>' },
    { t: 'guess', q: '<span class="en">We ( ) a team.</span>（ぼくたちはチームです）', o: ['am', 'is', 'are'], a: 2, why: '<b>you</b> と <b>2人以上</b>は <b>are</b>。<span class="en">We are a team.</span>' },
    { t: 'sum', items: ['<b>I</b> → am', '<b>you</b>・<b>2人以上</b> → are', 'それ以外の<b>1人・1つ</b>（he, she, Ken, this…）→ is'] },
    { t: 'ok' }
  ] };
})();
