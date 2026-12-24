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
  // v82：「いくつ分」を色の塗り分けではなく、はなれた入れ物（ボトル）で見せる。1つずつ数えられるように、下に「1本目」などと書く
  function bottles(k, per, labs, amt, o) {
    o = o || {}; var cup = !!o.cup, still = !!o.still, fs = o.fs || 15, W = 300, gap = cup ? 8 : 14, bw = o.bw || (W - 12 - gap * (k - 1)) / k, x0 = o.bw ? (W - k * bw - gap * (k - 1)) / 2 : 6, top = cup ? 8 : 22, bh = cup ? 40 : 46, h = '<svg viewBox="0 0 300 ' + (o.vh || 112) + '" class="lv-bar">';
    for (var i = 0; i < k; i++) {
      var x = x0 + i * (bw + gap), nx = x + bw / 2 - 10;
      h += '<g' + (still ? '' : ' class="lv-pop" style="animation-delay:' + (0.3 + i * (cup ? 0.3 : 0.45)) + 's"') + '>';
      if (cup) h += '<path d="M' + x.toFixed(1) + ' ' + top + ' L' + (x + bw).toFixed(1) + ' ' + top + ' L' + (x + bw - 4).toFixed(1) + ' ' + (top + bh) + ' L' + (x + 4).toFixed(1) + ' ' + (top + bh) + ' Z" fill="#fff" stroke="' + LINE + '" stroke-width="2.5"/>' +
        '<path d="M' + (x + 3).toFixed(1) + ' ' + (top + 12) + ' L' + (x + bw - 3).toFixed(1) + ' ' + (top + 12) + ' L' + (x + bw - 6).toFixed(1) + ' ' + (top + bh - 3) + ' L' + (x + 6).toFixed(1) + ' ' + (top + bh - 3) + ' Z" fill="' + BLUE + '"/>';
      if (cup) for (var jj = 1; jj < per; jj++) { var lx = (x + 3 + (bw - 6) * jj / per).toFixed(1); h += '<line x1="' + lx + '" y1="' + (top + 12) + '" x2="' + lx + '" y2="' + (top + bh - 3) + '" stroke="#fff" stroke-width="2"/>'; }
      if (!cup) {
        h += '<rect x="' + nx.toFixed(1) + '" y="6" width="20" height="' + (top - 4) + '" rx="3" fill="#fff" stroke="' + LINE + '" stroke-width="2"/>';
        h += '<rect x="' + x.toFixed(1) + '" y="' + top + '" width="' + bw.toFixed(1) + '" height="' + bh + '" rx="8" fill="#fff" stroke="' + LINE + '" stroke-width="2.5"/>';
        for (var j = 0; j < per; j++) { var cw = (bw - 8) / per; h += '<rect x="' + (x + 4 + j * cw + 1).toFixed(1) + '" y="' + (top + 4) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (bh - 8) + '" fill="' + BLUE + '"/>'; }
      }
      h += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (top + bh + 18) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + LINE + '">' + labs[i] + '</text>';
      if (amt) h += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (top + bh + 36) + '" text-anchor="middle" font-size="' + (o.afs || 14) + '" fill="#A50044" font-weight="700">' + amt + '</text>';
      h += '</g>';
    }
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
  // 分数 ÷ 分数：分数のわり算を全く知らない子が1枚ずつ読めるように。1つの画面で言うことは1つ、図と文の数を同じに。問いかけたら次の画面で必ず答える
  function N(x) { return '<span class="nw">' + x + '</span>'; }
  function C(x) { return '<div class="st-eq">' + x + '</div>'; }
  // v85：分数 ÷ 分数を、最初の「もんだい」1つの話として組み直した（父「これは何の話」「何をしようとしているのか」）。
  // もんだいは答えが出るまでどの画面にも上に出す。線を細かくする前に理由を言う。コップを1こずつ数えてから式にする。
  // 各ステップの help：「ここがわからない」で、見出しをえらばせず、①いまの話の言い直し ②見ればわかる小さな質問（まちがえたら、もっとやさしい質問 easy）へ。
  function F2txt(a, b) { return a + '/' + b + ' L'; }
  function qban(t, n) { return '<div class="lv-q"><b>もんだい' + (n ? ' ' + n : '') + '</b>' + t + '</div>'; }
  var FDQ = 'ジュースが ' + N(F(3, 4) + ' L') + ' あります。' + N(F(1, 8) + ' L 入るコップ') + 'に分けると、' + N('コップは何こ？');
  var FDQ2 = 'ジュース ' + N(F(3, 4) + ' L') + ' を、' + N(F(3, 8) + ' L 入る大きなコップ') + 'に分けると、' + N('コップは何こ？');
  var CUP6 = ['1こ目', '2こ目', '3こ目', '4こ目', '5こ目', '6こ目'];
  function hq(q, o, a, ok, easy) { return { q: q, o: o, a: a, ok: ok, easy: easy }; }
  L.frac_div = { goal: '分数 ÷ 分数', light: true, noStuck: true, slides: [
    { t: 'scene', h: 'きょうの もんだい', steps: [
      { fig: qban(FDQ) + box(bar(4, fl(BLUE, 3)), 'ジュース ' + F(3, 4) + ' L'), say: 'ジュースが ' + N(F(3, 4) + ' L') + ' ある。' + N('1 L を 4つに分けた') + ' ' + N('3つ分') + ' だよ',
        help: { re: 'ジュースを コップに分けたら、コップが いくつになるかを 考える話だよ。まずは ジュースの図を見よう', qs: [
          hq('図の 青い所は、何マス ある？', ['3マス', '4マス', '1マス'], 0, 'そう、3マス。1 L を 4つに分けたうちの 3つ分だから ' + F(3, 4) + ' L', hq('青い四角を、1つずつ 指でさして数えよう。いくつ？', ['3', '2', '4'], 0, '3こ だね'))] } },
      { fig: qban(FDQ) + box(bar(8, [BLUE]), '1 L を 8つに分けた 1つ分 ＝ ' + F(1, 8) + ' L') + box(bottles(1, 1, ['コップ1こ'], '', { cup: true, still: true, bw: 56, fs: 13, vh: 72 })), say: 'コップ1こに入るのは ' + N(F(1, 8) + ' L') + '。上の図の ' + N('青い1マス分') + ' だよ',
        help: { re: 'コップ1こに、どれだけ入るかの話。下の図は 1 L の大きさで、青い所が コップ1こ分', qs: [
          hq('この図の 1 L は、いくつに 分かれている？', ['8つ', '4つ', '1つ'], 0, '8つ。そのうち 1つ分（青）が ' + F(1, 8) + ' L。これが コップ1こ分', hq('線で区切られた四角を、左から数えよう。いくつ？', ['8', '6', '4'], 0, '8こ だね'))] } },
      { fig: qban(FDQ) + box(bar(4, fl(BLUE, 3)), 'ジュースの 1マス') + box(bar(8, [BLUE]), 'コップ1こ分の 1マス'), say: 'ジュースの1マスは、' + N('コップの1マス 2つ分') + '。大きさがちがうので、このままでは ' + N('コップいくつ分か') + ' 数えられない',
        help: { re: '上の図（ジュース）と下の図（コップ1こ分）の、1マスの大きさを くらべる話', qs: [
          hq('上の1マスと 下の1マス、同じ大きさ？', ['ちがう（上の方が大きい）', '同じ'], 0, 'ちがうね。上の1マスは、下の1マス 2つ分の大きさ。だから このままでは数えにくい')] } },
      { fig: qban(FDQ) + box(bar(8, fl(BLUE, 6), { cut: true }), '区切ったあと：1マス ＝ ' + F(1, 8) + ' L'), say: 'だから、ジュースの1マスを ' + N('半分に区切って') + '、コップと同じ大きさ（' + F(1, 8) + ' L）に そろえよう',
        help: { re: 'コップいくつ分か 数えるために、ジュースのマスを コップ1こ分の大きさに そろえた話', qs: [
          hq('区切ったあと、青いマスは いくつ？', ['6マス', '3マス', '8マス'], 0, '6マス。1マスが コップ1こ分（' + F(1, 8) + ' L）だよ', hq('青いマスを 左から1つずつ 数えよう。いくつ？', ['6', '5', '8'], 0, '6こ だね'))] } },
      { fig: qban(FDQ) + box(bar(8, fl(BLUE, 6))) + box(bottles(6, 1, CUP6, '', { cup: true, fs: 12 }), '1マスずつ コップに入れる'), say: '1マス（' + F(1, 8) + ' L）ずつ コップに入れる。' + N('1こ目、2こ目、…') + ' ' + N('6こ目'),
        help: { re: '青い1マスを、コップ1こに入れていく話。マスとコップは 同じ数になるよ', qs: [
          hq('コップは ぜんぶで 何こ？', ['6こ', '8こ', '3こ'], 0, '6こ。青いマスが 6つだから、コップも 6こ', hq('コップの下の「〜こ目」を見よう。いちばん右は 何こ目？', ['6こ目', '8こ目', '3こ目'], 0, '6こ目。だから 6こ'))] } },
      { fig: qban(FDQ) + box(bottles(6, 1, CUP6, '', { cup: true, still: true, fs: 12 })) + box(C('答え：コップは 6こ')), say: N('もんだいの答え') + 'は ' + N('コップ 6こ') }
    ], chk: ['F(3,4)==F(6,8)', 'F(1,8)*2==F(1,4)', 'F(6,8)/F(1,8)==6'] },
    { t: 'scene', h: 'これを 式にすると', steps: [
      { fig: qban(FDQ) + box(bar(8, fl(BLUE, 6)), 'ジュース ' + F(3, 4) + ' L') + box(bottles(6, 1, CUP6, '', { cup: true, still: true, fs: 12 }), 'コップ1こ ＝ ' + F(1, 8) + ' L'), say: 'いま やったのは、「' + N(F(3, 4) + ' L の中に') + ' ' + N(F(1, 8) + ' L が') + ' ' + N('いくつ分あるか') + '」を 数えること',
        help: { re: 'さっき コップを6こ数えたことを、ことばで言い直している話', qs: [
          hq('コップ1こに 入るのは 何 L？', [F(1, 8) + ' L', F(3, 4) + ' L', '6 L'], 0, F(1, 8) + ' L。' + F(3, 4) + ' L の中に ' + F(1, 8) + ' L が いくつ分あるかを 数えたんだね')] } },
      { fig: qban(FDQ) + box(bottles(6, 1, CUP6, '', { cup: true, still: true, fs: 12 })) + box(C(F(3, 4) + ' ÷ ' + F(1, 8) + ' ＝ 6')), say: N('「〜の中に 〜が いくつ分？」') + 'は ' + N('わり算') + 'で書ける。だから ' + N(F(3, 4) + ' ÷ ' + F(1, 8) + ' ＝ 6') + '。6 は ' + N('コップの数'),
        help: { re: 'さっき数えた「コップ6こ」を、わり算の式で書いた話', qs: [
          hq('この式の 6 は、何の数？', ['コップの数', 'ジュースの量', 'マスの大きさ'], 0, 'コップの数。「' + F(3, 4) + ' L の中に ' + F(1, 8) + ' L が 6こ分」だよ', hq('式の上にある 図は、何の図？', ['コップ6こ', 'ジュース1 L', 'ボトル3本'], 0, 'コップ6この図。この 6 が 式の答えの 6 だよ'))] } }
    ], chk: ['F(3,4)/F(1,8)==6'] },
    { t: 'scene', h: '図をかかずに 計算で出す', steps: [
      { fig: qban(FDQ) + box(bar(8, fl(BLUE, 8)), '1 L なら コップ 8こ'), say: '数が大きいと、図をかいて数えるのは大変。そこで 計算で出す。まず ' + N('1 L なら コップ何こ？') + ' 1 L は 8マスだから ' + N('コップ 8こ'),
        help: { re: '図をかかずに答えを出すために、まず「1 L なら コップ何こか」を考えている話', qs: [
          hq('1 L の図は 何マス？', ['8マス', '6マス', '4マス'], 0, '8マス。1マスが コップ1こだから、1 L なら コップ 8こ')] } },
      { fig: qban(FDQ) + box(bar(8, fl(BLUE, 6)), 'ジュースは 1 L の ' + F(3, 4)) + box(C('8 × ' + F(3, 4) + ' ＝ 6')), say: 'ジュースは 1 L の ' + N(F(3, 4)) + '。だから コップも ' + N('8こ の ' + F(3, 4)) + ' → ' + N('8 × ' + F(3, 4) + ' ＝ 6') + '。数えた6こと同じ',
        help: { re: '1 L なら 8こ。ジュースは 1 L より少ない（' + F(3, 4) + ' L）から、8こ の ' + F(3, 4) + ' を出す話', qs: [
          hq('8こ を 4つに分けると、1つ分は 何こ？', ['2こ', '4こ', '8こ'], 0, '2こ。その 3つ分で 6こ。これが 8 × ' + F(3, 4) + ' ＝ 6', hq('8こ のあめを、4人で同じ数ずつ分けると、1人 何こ？', ['2こ', '4こ', '12こ'], 0, '2こ だね（8 ÷ 4 ＝ 2）'))] } },
      { fig: qban(FDQ) + box(C(F(3, 4) + ' ÷ ' + F(1, 8) + '　＝　' + F(3, 4) + ' × 8')), say: N('÷ ' + F(1, 8)) + ' は ' + N('× 8') + ' と同じ答え。' + N('8（＝' + F(8, 1) + '）') + 'は ' + N(F(1, 8) + ' を ひっくり返した数'),
        help: { re: 'わり算の答え（6）と、かけ算 ' + F(3, 4) + ' × 8 の答え（6）が 同じ、という話', qs: [
          hq(F(1, 8) + ' の 上と下を 入れかえると？', [F(8, 1) + '（＝8）', F(1, 8), F(1, 1)], 0, F(8, 1) + '、つまり 8。だから ÷ ' + F(1, 8) + ' は × 8 にできる')] } }
    ], chk: ['F(1)/F(1,8)==8', '8*F(3,4)==6', 'F(3,4)/F(1,8)==F(3,4)*8', 'F(8,1)==8'] },
    { t: 'scene', h: '大きなコップでも 同じ', steps: [
      { fig: qban(FDQ2, 2) + box(bar(8, fl(BLUE, 6)), 'ジュース ' + F(3, 4) + ' L ＝ 6マス'), say: 'こんどの コップは ' + N(F(3, 8) + ' L') + '。' + N('1 L を 8つに分けた') + ' ' + N('3マス分') + ' 入る',
        help: { re: '同じジュースを、こんどは大きなコップ（3マス分 入る）に分ける話', qs: [
          hq(F(3, 8) + ' L は、1 L を 8つに分けた 何マス分？', ['3マス', '8マス', '1マス'], 0, '3マス分。分子の 3 が マスの数だよ')] } },
      { fig: qban(FDQ2, 2) + box(bar(8, fl(BLUE, 6))) + box(bottles(2, 3, ['1こ目', '2こ目'], F2txt(3, 8), { cup: true, bw: 110 }), '3マスずつ コップに入れる'), say: '6マスを ' + N('3マスずつ') + ' 入れると、' + N('1こ目、2こ目') + ' → ' + N('コップは 2こ'),
        help: { re: '6マスのジュースを、3マス入るコップに 入れていく話', qs: [
          hq('コップは 何こ？', ['2こ', '3こ', '6こ'], 0, '2こ。6マスの中に 3マスが 2つ分', hq('6こ のあめを 3こずつ ふくろに入れると、ふくろは いくつ？', ['2つ', '3つ', '18こ'], 0, '2つ（6 ÷ 3 ＝ 2）'))] } },
      { fig: qban(FDQ2, 2) + box(C(F(3, 4) + ' ÷ ' + F(3, 8) + '　＝　' + F(3, 4) + ' × ' + F(8, 3)) + C('＝　' + F('3 × 8', '4 × 3') + '　＝　' + F(24, 12) + '　＝　2')), say: '計算でも、' + N(F(3, 8) + ' を ひっくり返した') + ' ' + N(F(8, 3) + ' を かける') + ' と ' + N('2') + '。数えた答えと同じ',
        help: { re: '数えた答え（2こ）と、ひっくり返してかけた答えが 同じになる、という話', qs: [
          hq(F(3, 8) + ' の 上と下を 入れかえると？', [F(8, 3), F(3, 8), F(3, 3)], 0, F(8, 3) + '。だから ÷ ' + F(3, 8) + ' は × ' + F(8, 3) + ' にできる')] } }
    ], chk: ['F(3,8)*2==F(3,4)', 'F(3,4)/F(3,8)==2', 'F(3,4)*F(8,3)==2', 'F(24,12)==2'] },
    { t: 'sum', h: 'きまり', items: ['÷ の<b>うしろ</b>（わる数）を ひっくり返す（<b>逆数</b>）', '÷ を <b>×</b> にする（前の数は そのまま）', '約分できたら する'] },
    { t: 'guess', h: '自分でやってみよう 1', q: F(3, 5) + ' ÷ ' + F(2, 7) + ' を、かけ算になおすと？', o: [F(3, 5) + ' × ' + F(7, 2), F(5, 3) + ' × ' + F(2, 7), F(3, 5) + ' × ' + F(2, 7)], a: 0, why: 'ひっくり返すのは <b>÷ のうしろ</b>の ' + F(2, 7) + ' だけ → ' + F(7, 2) + '。前の ' + F(3, 5) + ' はそのまま', chk: ['F(3,5)/F(2,7)==F(3,5)*F(7,2)', 'F(5,3)*F(2,7)!=F(3,5)/F(2,7)'] },
    { t: 'guess', h: '自分でやってみよう 2', q: F(3, 4) + ' ÷ ' + F(9, 10) + ' ＝ ？', o: [F(5, 6), F(27, 40), F(6, 5)], a: 0, why: F(3, 4) + ' × ' + F(10, 9) + ' ＝ ' + F(30, 36) + '、約分して <b>' + F(5, 6) + '</b>（' + F(27, 40) + ' は ひっくり返しわすれ、' + F(6, 5) + ' は前の数を ひっくり返した答え）', chk: ['F(3,4)/F(9,10)==F(5,6)', 'F(3,4)*F(10,9)==F(30,36)', 'F(3,4)*F(9,10)==F(27,40)', 'F(4,3)*F(9,10)==F(6,5)', 'F(6,5)!=F(5,6)'] },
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


  // ===== 中1につながる単元の図の授業（v52）。数字はすべて chk で確かめる =====
  function tiles(rows) { // 文字式のタイル：rows = [[種類, こ数, 色?], …]（'x' は長いタイル、'1' は小さい四角）
    var x = 8, y = 10, h = '';
    rows.forEach(function (r) {
      for (var i = 0; i < r[1]; i++) {
        var neg = r[0].charAt(0) === '-', isX = r[0].indexOf('x') >= 0, w = isX ? 34 : 18, hh = isX ? 34 : 18, col = r[2] || (neg ? RED : (isX ? BLUE : GOLD));
        if (x + w > 292) { x = 8; y += 42; }
        h += '<rect x="' + x + '" y="' + (y + (isX ? 0 : 16)) + '" width="' + w + '" height="' + hh + '" rx="4" fill="' + col + '" stroke="' + INK + '" stroke-width="2"/>';
        h += '<text x="' + (x + w / 2) + '" y="' + (y + (isX ? 23 : 30)) + '" text-anchor="middle" font-size="' + (isX ? 17 : 12) + '" font-weight="800" fill="#fff">' + (r[3] || (isX ? (neg ? '−x' : 'x') : (neg ? '−1' : '1'))) + '</text>';
        x += w + 5;
      }
      x += 14;
    });
    return '<svg viewBox="0 0 300 ' + (y + 46) + '" class="lv-grid">' + h + '</svg>';
  }
  function tbl(xs, ys, nameX, nameY, mark) { // 表：mark=[i, j, 文字] で i 列→j 列に矢印
    var cw = 240 / xs.length, h = '<svg viewBox="0 0 300 ' + (mark ? 118 : 80) + '" class="lv-grid">';
    [[nameX, xs, 10], [nameY, ys, 44]].forEach(function (r) {
      h += '<rect x="2" y="' + r[2] + '" width="56" height="32" fill="#e9eefb" stroke="' + INK + '" stroke-width="2"/><text x="30" y="' + (r[2] + 22) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">' + r[0] + '</text>';
      r[1].forEach(function (v, i) { h += '<rect x="' + (58 + i * cw) + '" y="' + r[2] + '" width="' + cw + '" height="32" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="2"/><text x="' + (58 + i * cw + cw / 2) + '" y="' + (r[2] + 22) + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + INK + '">' + v + '</text>'; });
    });
    if (mark) { var a = 58 + mark[0] * cw + cw / 2, b = 58 + mark[1] * cw + cw / 2;
      h += '<path d="M' + a + ',80 Q' + ((a + b) / 2) + ',112 ' + b + ',80" fill="none" stroke="' + RED + '" stroke-width="3"/><text x="' + ((a + b) / 2) + '" y="112" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">' + mark[2] + '</text>'; }
    return h + '</svg>';
  }
  function bal(left, right, tilt) { // てんびん：left/right は tiles と同じ形の配列（左右がつり合う）
    var pan = function (cx, rows) { // 下から積む（はみ出したら上の段へ）
      var x = cx - 68, base = 78, lineH = 0, h = '';
      rows.forEach(function (r) { for (var i = 0; i < r[1]; i++) { var isX = r[0] === 'x', w = isX ? 22 : 11, hh = isX ? 22 : 11;
        if (x + w > cx + 70) { x = cx - 68; base -= lineH + 2; lineH = 0; }
        h += '<rect x="' + x + '" y="' + (base - hh) + '" width="' + w + '" height="' + hh + '" rx="2" fill="' + (isX ? BLUE : GOLD) + '" stroke="' + INK + '" stroke-width="1.2"/>' + (isX ? '<text x="' + (x + 11) + '" y="' + (base - 6) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">x</text>' : '');
        x += w + 2; lineH = Math.max(lineH, hh); } x += 5; });
      return h; };
    var h = '<svg viewBox="0 0 300 120" class="lv-grid"><polygon points="150,84 136,116 164,116" fill="' + INK + '"/><line x1="4" y1="82" x2="296" y2="82" stroke="' + INK + '" stroke-width="4"/>';
    h += '<rect x="6" y="78" width="138" height="6" fill="' + CRUST + '"/><rect x="156" y="78" width="138" height="6" fill="' + CRUST + '"/>';
    return h + pan(76, left) + pan(226, right) + '</svg>';
  }
  function col(lines, hi) { // 数の並び（パターンを見る）
    var h = '<svg viewBox="0 0 300 ' + (lines.length * 26 + 8) + '" class="lv-grid">';
    lines.forEach(function (t, i) { // 長い行は 290 におさまるようにちぢめる（はみ出して切れないように）
      var w = 0; String(t).replace(/<[^>]*>/g, '').split('').forEach(function (ch) { w += ch.charCodeAt(0) > 0x2000 ? 18 : 10.5; });
      h += '<text x="150" y="' + (24 + i * 26) + '" text-anchor="middle" font-size="18" font-weight="' + (i === hi ? 800 : 500) + '" fill="' + (i === hi ? RED : INK) + '"' + (w > 290 ? ' textLength="290" lengthAdjust="spacingAndGlyphs"' : '') + '>' + t + '</text>'; });
    return h + '</svg>';
  }

  L.moji = { goal: '文字と式（x を使う）', light: true, slides: [
    { t: 'scene', h: 'わからない数を x にする', steps: [
      { fig: box(tiles([['x', 3]]), 'x 円のスパイクひも 3本'), say: '1本の値だんがわからない → <b>x 円</b>とおく。3本で <b>3 × x</b> 円' },
      { fig: box(tiles([['x', 3], ['1', 5, null, '10']]), '3 × x ＋ 50'), say: '50円のシールも買う（小さい四角1こ＝10円、5こで50円）→ <b>3 × x ＋ 50</b> 円' },
      { fig: box(tiles([['x', 3], ['1', 5, null, '10']]), 'x ＝ 40 なら 3 × 40 ＋ 50 ＝ 170'), say: 'x に <b>40</b> を入れると、<b>170円</b>' }
    ], chk: ['3*40+50==170', '5*10==50'] },
    { t: 'scene', h: '反対に、x を見つける', steps: [
      { fig: box(tiles([['x', 3], ['1', 5, null, '10']]), '3 × x ＋ 50 ＝ 170'), say: '代金が 170円 だったら、x はいくつ？' },
      { fig: box(tiles([['x', 3]]), '3 × x ＝ 170 − 50 ＝ 120'), say: 'シールの 50円 を<b>ひく</b> → ひも3本で 120円' },
      { fig: box(tiles([['x', 1]]), 'x ＝ 120 ÷ 3 ＝ 40'), say: '3本で120円 → 1本は <b>40円</b>' }
    ], chk: ['170-50==120', '120//3==40', '3*40+50==170'] },
    { t: 'sum', h: 'これだけ', items: ['わからない数は <b>x</b> とおいて式にする', 'x の値がわかれば、<b>入れて</b>計算', '式の答えがわかれば、<b>逆にたどって</b> x を見つける'] },
    { t: 'guess', h: '自分でやってみよう', q: 'x ＝ 12 のとき、3 × x ＋ 11 は？', o: ['47', '26', '36'], a: 0, why: '3 × 12 ＝ 36、36 ＋ 11 ＝ <b>47</b>（36 はたすのをわすれた答え）', chk: ['3*12+11==47', '3*12==36', '3+12+11==26'] },
    { t: 'ok' }
  ] };
  L.prop = { goal: '比例と反比例', light: true, slides: [
    { t: 'scene', h: '比例：いっしょにふえる', steps: [
      { fig: box(tbl([1, 2, 3, 4], [3, 6, 9, 12], 'x 本', 'y 点')), say: 'シュート1本で3点のゲーム。x 本決めると y 点' },
      { fig: box(tbl([1, 2, 3, 4], [3, 6, 9, 12], 'x 本', 'y 点', [1, 3, '×2'])), say: 'x が<b>2倍</b>になると、y も<b>2倍</b> → これが<b>比例</b>' },
      { fig: box(tbl([1, 2, 3, 4], [3, 6, 9, 12], 'x 本', 'y 点')), say: 'いつも y ＝ <b>3 × x</b>（y ÷ x はいつも 3）' }
    ], chk: ['[3*x for x in [1,2,3,4]]==[3,6,9,12]', '12==6*2', 'all(y//x==3 for x,y in zip([1,2,3,4],[3,6,9,12]))'] },
    { t: 'scene', h: '反比例：一方がふえると一方がへる', steps: [
      { fig: box(tbl([1, 2, 3, 4], [12, 6, 4, 3], 'x 人', 'y こ')), say: 'ボール12こを x 人で同じ数ずつ分けると、1人 y こ' },
      { fig: box(tbl([1, 2, 3, 4], [12, 6, 4, 3], 'x 人', 'y こ', [0, 1, '÷2'])), say: 'x が<b>2倍</b>になると、y は<b>半分</b> → これが<b>反比例</b>' },
      { fig: box(tbl([1, 2, 3, 4], [12, 6, 4, 3], 'x 人', 'y こ')), say: 'いつも x × y ＝ <b>12</b>' }
    ], chk: ['[12//x for x in [1,2,3,4]]==[12,6,4,3]', 'all(x*y==12 for x,y in zip([1,2,3,4],[12,6,4,3]))'] },
    { t: 'sum', h: 'これだけ', items: ['<b>比例</b>：y ÷ x がいつも同じ（y ＝ きまった数 × x）', '<b>反比例</b>：x × y がいつも同じ', 'わからないときは、<b>表</b>をかいて 2倍・3倍 の変わり方を見る'] },
    { t: 'guess', h: '自分でやってみよう', q: 'y は x に比例。x ＝ 3 のとき y ＝ 6。x ＝ 5 のとき y は？', o: ['10', '8', '15'], a: 0, why: 'y ÷ x ＝ 6 ÷ 3 ＝ 2 → y ＝ 2 × x。2 × 5 ＝ <b>10</b>', chk: ['6//3==2', '2*5==10'] },
    { t: 'ok' }
  ] };
  L.ratio = { goal: '比', light: true, slides: [
    { t: 'scene', h: '比は「何こ分と何こ分」', steps: [
      { fig: box(bar(10, [RED, RED, RED, RED, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE]), '赤 4 : 青 6'), say: 'スポドリの粉 4 さじ と 水 6 カップ → <b>4 : 6</b>' },
      { fig: box(bar(5, [RED, RED, BLUE, BLUE, BLUE]), '2 : 3'), say: '両方を <b>2 でわる</b> → <b>2 : 3</b>（こさは同じ）' },
      { fig: box(bar(15, [RED, RED, RED, RED, RED, RED, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE]), '2 : 3 ＝ 6 : 9'), say: '両方を <b>3倍</b>しても同じ比 → <b>6 : 9</b>' }
    ], chk: ['F(4,6)==F(2,3)', 'F(2,3)==F(6,9)', '4//2==2 and 6//2==3', '2*3==6 and 3*3==9'] },
    { t: 'scene', h: 'いちばん簡単な比', steps: [
      { fig: box(col(['12 : 18', '12 と 18 の最大公約数は 6'], 1)), say: 'いちばん簡単な比にするには、両方を<b>最大公約数</b>でわる' },
      { fig: box(col(['12 ÷ 6 : 18 ÷ 6', '＝ 2 : 3'], 1)), say: '→ <b>2 : 3</b>（もう同じ数でわれない）' }
    ], chk: ['gcd(12,18)==6', '12//6==2 and 18//6==3', 'gcd(2,3)==1'] },
    { t: 'scene', h: 'x を見つける', steps: [
      { fig: box(bar(5, [RED, RED, BLUE, BLUE, BLUE]), '2 : 3'), say: '2 : 3 ＝ 8 : x。x はいくつ？' },
      { fig: box(col(['2 → 8 は 4倍', 'x ＝ 3 × 4 ＝ 12'], 1)), say: '2 が 8 になったのは <b>4倍</b>。3 も 4倍して x ＝ <b>12</b>' },
      { fig: box(col(['8 : 12 を 4 でわると', '2 : 3'], 1)), say: 'たしかめ：8 : 12 は 2 : 3 と同じ比' }
    ], chk: ['8//2==4', '3*4==12', 'F(8,12)==F(2,3)'] },
    { t: 'sum', h: 'これだけ', items: ['両方に<b>同じ数</b>をかけても、わっても、比は同じ', 'いちばん簡単な比：<b>最大公約数</b>でわる', 'a : b ＝ c : x は、a が c に<b>何倍</b>になったかを見る'] },
    { t: 'guess', h: '自分でやってみよう', q: '7 : 3 ＝ 35 : x のとき、x は？', o: ['15', '31', '105'], a: 0, why: '7 → 35 は <b>5倍</b>。3 × 5 ＝ <b>15</b>', chk: ['35//7==5', '3*5==15', 'F(7,3)==F(35,15)'] },
    { t: 'ok' }
  ] };
  L.seifu_mul = { goal: '正負の数のかけ算・わり算', light: true, slides: [
    { t: 'scene', h: 'ならびを見ると、きまりが見える', steps: [
      { fig: box(col(['3 × 2 ＝ 6', '3 × 1 ＝ 3', '3 × 0 ＝ 0'], -1)), say: 'かける数が1へるごとに、答えは <b>3 へる</b>' },
      { fig: box(col(['3 × 2 ＝ 6', '3 × 1 ＝ 3', '3 × 0 ＝ 0', '3 × (−1) ＝ −3'], 3)), say: 'そのまま続けると 3 × (−1) ＝ <b>−3</b>（＋と− は −）' },
      { fig: box(col(['(−3) × 1 ＝ −3', '(−3) × 0 ＝ 0', '(−3) × (−1) ＝ ＋3'], 2)), say: '(−3) をかけると、答えは 3 ずつ<b>ふえる</b> → (−3) × (−1) ＝ <b>＋3</b>' }
    ], chk: ['3*2==6 and 3*1==3 and 3*0==0', '3*(-1)==-3', '(-3)*1==-3 and (-3)*0==0', '(-3)*(-1)==3'] },
    { t: 'sum', h: '符号のきまり', items: ['<b>同じ符号</b>どうし → ＋（(−) × (−) ＝ ＋）', '<b>ちがう符号</b>どうし → −', 'わり算も同じきまり：(−12) ÷ (−3) ＝ ＋4'], chk: ['(-12)//(-3)==4'] },
    { t: 'guess', h: '自分でやってみよう', q: '(−9) × (＋6) ＝ ？', o: ['−54', '＋54', '−15'], a: 0, why: 'ちがう符号 → <b>−</b>。9 × 6 ＝ 54 → <b>−54</b>', chk: ['(-9)*6==-54', '9*6==54', '-9-6==-15'] },
    { t: 'ok' }
  ] };
  L.moji_calc = { goal: '文字式の計算', light: true, slides: [
    { t: 'scene', h: 'タイルでまとめよう', steps: [
      { fig: box(tiles([['x', 2], ['x', 4, GRN], ['-1', 5]]), '2x ＋ 4x − 5'), say: 'x のタイル（青と緑）と、−1 のタイル（赤）' },
      { fig: box(tiles([['x', 6], ['-1', 5]]), '6x − 5'), say: '<b>x どうし</b>だけまとめる → 2x ＋ 4x ＝ <b>6x</b>。−5 はそのまま' }
    ], chk: ['2+4==6'] },
    { t: 'scene', h: 'かっこは、中の全部にかける', steps: [
      { fig: box(tiles([['-x', 3], ['1', 7]]), '(−3x ＋ 7) が 1組'), say: '4(−3x ＋ 7) は、これが <b>4組</b>' },
      { fig: box(tiles([['-x', 12], ['1', 28]]), '−12x ＋ 28'), say: '−3x × 4 ＝ <b>−12x</b>、7 × 4 ＝ <b>28</b>（分配法則と同じ）' }
    ], chk: ['-3*4==-12', '7*4==28'] },
    { t: 'sum', h: 'これだけ', items: ['<b>x の項どうし</b>、<b>数の項どうし</b>をまとめる', 'かっこの前の数は、かっこの<b>中の全部</b>にかける', '−( ) をはずすと、中の<b>符号が全部かわる</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '(3x − 7) − (9x − 1) ＝ ？', o: ['−6x − 6', '−6x − 8', '12x − 8'], a: 0, why: '−( ) で符号が変わる → 3x − 7 − 9x ＋ 1 ＝ <b>−6x − 6</b>（−8 は −1 の符号を変えわすれた答え）', chk: ['3-9==-6', '-7+1==-6', '-7-1==-8'] },
    { t: 'ok' }
  ] };
  L.eq1 = { goal: '1次方程式', light: true, slides: [
    { t: 'scene', h: 'てんびんでつり合いを見る', steps: [
      { fig: box(bal([['x', 3], ['1', 4]], [['1', 19]]), '3x ＋ 4 ＝ 19'), say: '左と右がつり合っている（＝ はつり合いのしるし）' },
      { fig: box(bal([['x', 3]], [['1', 15]]), '3x ＝ 15'), say: '<b>両方から 4 をとる</b> → まだつり合う' },
      { fig: box(bal([['x', 1]], [['1', 5]]), 'x ＝ 5'), say: '<b>両方を 3 でわる</b> → x ＝ <b>5</b>' }
    ], chk: ['3*5+4==19', '19-4==15', '15//3==5'] },
    { t: 'sum', h: 'これだけ', items: ['両方に<b>同じこと</b>をしても、つり合いはくずれない', '数の項を右へ（移項すると符号が変わる）', 'x の前の数で<b>両方をわる</b>', '最後に、もとの式に入れて<b>たしかめる</b>'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(bal([['x', 9], ['1', 6]], [['x', 5], ['1', 26]])), q: '9x ＋ 6 ＝ 5x ＋ 26 の x は？', o: ['5', '8', '4'], a: 0, why: '両方から 5x と 6 をとる → 4x ＝ 20 → x ＝ <b>5</b>（たしかめ：9×5＋6 ＝ 51、5×5＋26 ＝ 51）', chk: ['9*5+6==5*5+26', '26-6==20', '9-5==4', '20//4==5'] },
    { t: 'ok' }
  ] };


  // ===== 2回目（v53）：累乗・中1の比例・小数・倍数と約数・分数のきほん =====
  function mline(max, ns) { // 倍数の点：ns = [[数, 色, 行], …]。同じ所にある点は2行とも色
    var W = 280, X = function (v) { return 10 + v / max * W; }, h = '<svg viewBox="0 0 300 96" class="lv-grid">';
    ns.forEach(function (r) { var y = 18 + r[2] * 34; h += '<line x1="10" y1="' + y + '" x2="290" y2="' + y + '" stroke="' + INK + '" stroke-width="1.5"/><text x="2" y="' + (y - 8) + '" font-size="11" font-weight="800" fill="' + r[1] + '">' + r[0] + 'の倍数</text>';
      for (var v = r[0]; v <= max; v += r[0]) h += '<circle cx="' + X(v) + '" cy="' + y + '" r="6" fill="' + r[1] + '"/><text x="' + X(v) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + INK + '">' + v + '</text>'; });
    return h + '</svg>';
  }
  L.seifu_pow = { goal: '累乗と計算の順番', light: true, slides: [
    { t: 'scene', h: '累乗は「同じ数を何回かけるか」', steps: [
      { fig: box(grid(3, 3, function () { return BLUE; }), '3² ＝ 3 × 3 ＝ 9'), say: '3² は <b>3 を2回かける</b>（たて3 × 横3 のマス）' },
      { fig: box(col(['(−2)² ＝ (−2) × (−2) ＝ ＋4'], 0)), say: 'かっこがあると、<b>−2 ごと</b>2回かける → ＋4' },
      { fig: box(col(['(−2)² ＝ ＋4', '−2² ＝ −(2 × 2) ＝ −4'], 1)), say: 'かっこがないと、2乗するのは<b>2だけ</b> → −4' }
    ], chk: ['3**2==9', '(-2)**2==4', '-2**2==-4'] },
    { t: 'sum', h: '計算の順番', items: ['① <b>累乗</b>（² や ³）', '② <b>かけ算・わり算</b>', '③ <b>たし算・ひき算</b>（かっこがあれば、かっこの中が先）'] },
    { t: 'guess', h: '自分でやってみよう', q: '6 − (−2) × 2 ＝ ？', o: ['10', '16', '2'], a: 0, why: 'かけ算が先：(−2) × 2 ＝ −4。6 − (−4) ＝ <b>10</b>（16 は左から順に計算した答え）', chk: ['6-(-2)*2==10', '(6-(-2))*2==16', '6-4==2'] },
    { t: 'ok' }
  ] };
  L.prop_jr = { goal: '比例・反比例（中1）', light: true, slides: [
    { t: 'scene', h: '負の数でも同じきまり', steps: [
      { fig: box(tbl([-2, -1, 0, 1, 2], [-6, -3, 0, 3, 6], 'x', 'y')), say: 'y ＝ 3x の表。x が負の数でも、y ÷ x はいつも <b>3</b>' },
      { fig: box(tbl([-2, -1, 0, 1, 2], [-6, -3, 0, 3, 6], 'x', 'y')), say: 'この 3 を<b>比例定数</b>という（y ＝ ax の a）' },
      { fig: box(tbl([-3, -2, -1, 1, 2, 3], [-4, -6, -12, 12, 6, 4], 'x', 'y')), say: '反比例 y ＝ 12 ÷ x。x × y はいつも <b>12</b>（これも比例定数）' }
    ], chk: ['[3*x for x in [-2,-1,0,1,2]]==[-6,-3,0,3,6]', 'all(F(12,x)==y for x,y in zip([-3,-2,-1,1,2,3],[-4,-6,-12,12,6,4]))'] },
    { t: 'sum', h: 'これだけ', items: ['比例：<b>y ＝ ax</b>、a ＝ y ÷ x', '反比例：<b>y ＝ a ÷ x</b>、a ＝ x × y', 'x と y を1組入れれば、a がわかる'] },
    { t: 'guess', h: '自分でやってみよう', q: 'y は x に比例。x ＝ −3 のとき y ＝ −15。比例定数は？', o: ['5', '−5', '45'], a: 0, why: 'a ＝ y ÷ x ＝ (−15) ÷ (−3) ＝ <b>5</b>（同じ符号でわると＋）', chk: ['F(-15,-3)==5', '(-15)*(-3)==45'] },
    { t: 'ok' }
  ] };
  L.dec_mul = { goal: '小数のかけ算', light: true, slides: [
    { t: 'scene', h: '100マスで見よう', steps: [
      { fig: box(grid(10, 10, function () { return null; }), '全体の 1 を100マスに分ける'), say: '1マスは <b>0.01</b>（100マスで 1）' },
      { fig: box(grid(10, 10, function (c, r) { return c < 3 && r < 4 ? RED : null; }, { pop: RED }), '0.3 × 0.4'), say: '横 0.3（3マス）× たて 0.4（4マス）＝ <b>12マス</b>' },
      { fig: box(grid(10, 10, function (c, r) { return c < 3 && r < 4 ? RED : null; }), '12マス ＝ 0.12'), say: '3 × 4 ＝ 12 を、小数点の下 <b>1けた＋1けた＝2けた</b> にして <b>0.12</b>' }
    ], chk: ["F('0.3')*F('0.4')==F('0.12')", '3*4==12'] },
    { t: 'sum', h: 'これだけ', items: ['小数点を<b>ないもの</b>として整数でかける', 'かける2つの数の<b>小数点の下のけた数</b>をたす', 'そのけた数だけ、右から小数点をうつ'] },
    { t: 'guess', h: '自分でやってみよう', q: '1.2 × 0.3 ＝ ？', o: ['0.36', '3.6', '0.036'], a: 0, why: '12 × 3 ＝ 36。小数点の下は 1けた＋1けた＝2けた → <b>0.36</b>', chk: ["F('1.2')*F('0.3')==F('0.36')", '12*3==36'] },
    { t: 'ok' }
  ] };
  L.dec_div = { goal: '小数のわり算', light: true, slides: [
    { t: 'scene', h: '何こ分あるか数えよう', steps: [
      { fig: box(bar(6, fl(BLUE, 6)), '3 L のスポドリ'), say: '3 L を <b>0.5 L</b> ずつボトルに分けると、何本？' },
      { fig: box(bar(6, [BLUE, RED, BLUE, RED, BLUE, RED], { pop: [1, 3, 5] }), '0.5 L が 6こ'), say: '3 ÷ 0.5 ＝ <b>6本</b>（わる数が1より小さいと、答えは大きくなる）' },
      { fig: box(col(['3 ÷ 0.5', '↓ 両方 × 10', '30 ÷ 5 ＝ 6'], 2)), say: 'わる数を<b>整数にする</b>：両方を10倍しても答えは同じ' }
    ], chk: ["3/F('0.5')==6", '30/5==6'] },
    { t: 'sum', h: 'これだけ', items: ['わる数が整数になるように、<b>両方を同じだけ</b>10倍・100倍する', '整数のわり算と同じように計算', 'わる数が1より小さいと、答えは<b>わられる数より大きい</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '11 ÷ 0.5 ＝ ？', o: ['22', '5.5', '2.2'], a: 0, why: '両方10倍 → 110 ÷ 5 ＝ <b>22</b>（0.5 が 22こ で 11）', chk: ["11/F('0.5')==22", '110/5==22'] },
    { t: 'ok' }
  ] };
  L.lcm_gcd = { goal: '倍数と約数（最小公倍数・最大公約数）', light: true, slides: [
    { t: 'scene', h: '最小公倍数：いっしょにそろう所', steps: [
      { fig: box(mline(24, [[4, BLUE, 0]])), say: '4分ごとに出るバス：4, 8, 12, 16 …（<b>4の倍数</b>）' },
      { fig: box(mline(24, [[4, BLUE, 0], [6, RED, 1]])), say: '6分ごとに出るバスも：6, 12, 18, 24 …' },
      { fig: box(mline(24, [[4, BLUE, 0], [6, RED, 1]])), say: '同時に出るのは 12分後と24分後。いちばん小さい <b>12</b> が<b>最小公倍数</b>' }
    ], chk: ['lcm(4,6)==12', '24%4==0 and 24%6==0'] },
    { t: 'scene', h: '最大公約数：どちらもわり切れる数', steps: [
      { fig: box(col(['12 の約数：1, 2, 3, 4, 6, 12', '18 の約数：1, 2, 3, 6, 9, 18'], -1)), say: 'わり切れる数（<b>約数</b>）をならべる' },
      { fig: box(col(['12 の約数：1, 2, 3, 4, 6, 12', '18 の約数：1, 2, 3, 6, 9, 18', '共通：1, 2, 3, 6'], 2)), say: '両方にある数のうち、いちばん大きい <b>6</b> が<b>最大公約数</b>' }
    ], chk: ['[d for d in range(1,13) if 12%d==0]==[1,2,3,4,6,12]', '[d for d in range(1,19) if 18%d==0]==[1,2,3,6,9,18]', 'gcd(12,18)==6'] },
    { t: 'sum', h: 'これだけ', items: ['<b>最小公倍数</b>：大きい方の数の倍数を順に見て、もう一方でもわり切れる最初の数', '<b>最大公約数</b>：両方の約数で、いちばん大きい数', '分数の<b>通分</b>は最小公倍数、<b>約分</b>は最大公約数を使う'] },
    { t: 'guess', h: '自分でやってみよう', q: '10 と 8 の最小公倍数は？', o: ['40', '80', '2'], a: 0, why: '10 の倍数 10, 20, 30, <b>40</b> … 8 でわり切れる最初は 40（80 はかけただけ、2 は最大公約数）', chk: ['lcm(10,8)==40', '10*8==80', 'gcd(10,8)==2'] },
    { t: 'ok' }
  ] };
  L.frac_basic = { goal: '分数のきほん（約分・通分・帯分数）', light: true, slides: [
    { t: 'scene', h: '同じ大きさの分数', steps: [
      { fig: box(bar(2, [BLUE]), F(1, 2)), say: 'テープを2つに分けた1つ分 ＝ ' + F(1, 2) },
      { fig: box(bar(4, [BLUE, BLUE], { cut: true }), F(2, 4) + ' ＝ ' + F(1, 2)), say: '4つに分けると2つ分。大きさは<b>同じ</b>' },
      { fig: box(bar(4, [BLUE, BLUE]), F(2, 4) + ' → ' + F(1, 2)), say: '分子と分母を<b>同じ数（2）でわる</b>のが<b>約分</b>' }
    ], chk: ['F(1,2)==F(2,4)', '2//2==1 and 4//2==2'] },
    { t: 'scene', h: '帯分数を仮分数に', steps: [
      { fig: box(bar(6, fl(BLUE, 6)), '1 ＝ ' + F(6, 6)), say: '2と' + F(5, 6) + '。まず 1 は ' + F(6, 6) },
      { fig: box(bar(6, fl(BLUE, 5)), F(5, 6)), say: '2 は ' + F(12, 6) + '、それに ' + F(5, 6) + ' をたす' },
      { fig: box(col(['2 × 6 ＋ 5 ＝ 17'], 0)), say: '→ <b>' + F(17, 6) + '</b>（分母 × 整数 ＋ 分子）' }
    ], chk: ['2+F(5,6)==F(17,6)', '2*6+5==17', 'F(12,6)==2'] },
    { t: 'sum', h: 'これだけ', items: ['<b>約分</b>：分子と分母を同じ数でわる（最大公約数でわると1回で終わる）', '<b>通分</b>：分母を最小公倍数にそろえる', '<b>帯分数 → 仮分数</b>：分母 × 整数 ＋ 分子'] },
    { t: 'guess', h: '自分でやってみよう', q: '2 と ' + F(3, 4) + ' を仮分数にすると？', o: [F(11, 4), F(5, 4), F(9, 4)], a: 0, why: '4 × 2 ＋ 3 ＝ 11 → <b>' + F(11, 4) + '</b>', chk: ['2+F(3,4)==F(11,4)', '4*2+3==11'] },
    { t: 'ok' }
  ] };


  // ===== 3回目（v54）：平均・面積・円・体積・計算の順番・あまりのあるわり算 =====
  function bars(vals, level, max) { // ぼうグラフ：level があれば平らにした線
    max = max || Math.max.apply(null, vals); var w = 240 / vals.length, h = '<svg viewBox="0 0 300 150" class="lv-grid"><line x1="20" y1="130" x2="290" y2="130" stroke="' + INK + '" stroke-width="2"/>', Y = function (v) { return 130 - v / max * 110; };
    vals.forEach(function (v, i) { var x = 30 + i * w; h += '<rect x="' + (x + 6) + '" y="' + Y(v) + '" width="' + (w - 12) + '" height="' + (130 - Y(v)) + '" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="2"/><text x="' + (x + w / 2) + '" y="' + (Y(v) - 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + INK + '">' + v + '</text>'; });
    if (level != null) h += '<line x1="24" y1="' + Y(level) + '" x2="288" y2="' + Y(level) + '" stroke="' + RED + '" stroke-width="3" stroke-dasharray="7 5" class="lv-pop"/><text x="288" y="16" text-anchor="end" font-size="14" font-weight="800" fill="' + RED + '">- - 平らにすると ' + level + '</text>';
    return h + '</svg>';
  }
  function shp(pts, extra, lab) { // 図形：pts の多角形＋ラベル
    var h = '<svg viewBox="0 0 300 150" class="lv-grid"><polygon points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '" fill="rgba(47,111,214,.18)" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' + (extra || '');
    (lab || []).forEach(function (l) { h += '<text x="' + l[0] + '" y="' + l[1] + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + (l[3] || INK) + '">' + l[2] + '</text>'; });
    return h + '</svg>';
  }
  function dash(a, b, c, d, cl) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + (cl || RED) + '" stroke-width="3" stroke-dasharray="6 4"/>'; }
  function grp(n, k) { // n こを k こずつのまとまりに（あまりは灰色）
    var h = '<svg viewBox="0 0 300 ' + (Math.ceil(n / 10) * 26 + 6) + '" class="lv-grid">', cols = [BLUE, GRN, GOLD, RED, '#8a5cd6', '#2fb3b3'], full = Math.floor(n / k) * k;
    for (var i = 0; i < n; i++) { var x = 16 + (i % 10) * 27, y = 15 + Math.floor(i / 10) * 26; h += '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + (i < full ? cols[Math.floor(i / k) % cols.length] : '#c9c9c9') + '" stroke="' + INK + '" stroke-width="2"/>'; }
    return h + '</svg>';
  }
  L.avg = { goal: '平均', light: true, slides: [
    { t: 'scene', h: '平均は「平らにならす」', steps: [
      { fig: box(bars([14, 6, 5, 7], null, 16)), say: '4試合のシュート数：14、6、5、7' },
      { fig: box(bars([14, 6, 5, 7], 8, 16)), say: '多い所から少ない所へ分けて<b>平らにすると 8</b>' },
      { fig: box(col(['14 ＋ 6 ＋ 5 ＋ 7 ＝ 32', '32 ÷ 4 ＝ 8'], 1)), say: '計算では、<b>合計 ÷ こ数</b>' }
    ], chk: ['14+6+5+7==32', '32/4==8'] },
    { t: 'sum', h: 'これだけ', items: ['平均 ＝ <b>合計 ÷ こ数</b>', '合計 ＝ 平均 × こ数（逆にも使える）', '0 の日も<b>こ数に入れる</b>'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(bars([9, 3, 6], null, 10)), q: '9、3、6 の平均は？', o: ['6', '18', '9'], a: 0, why: '9 ＋ 3 ＋ 6 ＝ 18、18 ÷ 3 ＝ <b>6</b>（18 は合計のまま）', chk: ['(9+3+6)/3==6', '9+3+6==18'] },
    { t: 'ok' }
  ] };
  L.area = { goal: '面積（三角形・平行四辺形・台形）', light: true, slides: [
    { t: 'scene', h: '長方形にして考える', steps: [
      { fig: box(shp([[60, 120], [200, 120], [250, 50], [110, 50]], dash(110, 50, 110, 120), [[130, 142, '底辺 4cm'], [90, 90, '高さ', RED]])), say: '平行四辺形：底辺と<b>高さ</b>（底辺に垂直な長さ）' },
      { fig: box(shp([[110, 120], [250, 120], [250, 50], [110, 50]], '<polygon points="200,120 250,120 250,50" fill="rgba(224,69,123,.35)" stroke="' + RED + '" stroke-width="2"/>', [[180, 142, '底辺 4cm'], [90, 90, '高さ 2cm', RED]])), say: '左の三角を右へ動かすと<b>長方形</b> → 4 × 2 ＝ 8cm²' },
      { fig: box(shp([[60, 120], [200, 120], [250, 50], [110, 50]], '<line x1="60" y1="120" x2="250" y2="50" stroke="' + RED + '" stroke-width="3"/><polygon points="60,120 200,120 250,50" fill="rgba(224,69,123,.35)"/>', [[130, 142, '底辺 4cm']])), say: '三角形は平行四辺形の<b>半分</b> → 4 × 2 ÷ 2 ＝ <b>4cm²</b>' }
    ], chk: ['4*2==8', '4*2/2==4'] },
    { t: 'scene', h: '台形も平行四辺形にする', steps: [
      { fig: box(shp([[70, 120], [230, 120], [198, 55], [102, 55]], dash(102, 55, 102, 120), [[150, 46, '上底 3cm'], [150, 142, '下底 5cm'], [80, 92, '高さ 2cm', RED]])), say: '台形：上の辺が<b>上底</b>、下の辺が<b>下底</b>' },
      { fig: box(shp([[10, 120], [110, 120], [90, 60], [30, 60]], '<polygon points="110,120 170,120 190,60 90,60" fill="rgba(224,69,123,.3)" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M10,132 L10,138 L170,138 L170,132" fill="none" stroke="' + RED + '" stroke-width="2"/>', [[90, 150, '3 ＋ 5 ＝ 8cm', RED]])), say: '同じ台形を<b>さかさ</b>にしてならべると平行四辺形。底辺は 上底 ＋ 下底' },
      { fig: box(col(['平行四辺形 (3 ＋ 5) × 2 ＝ 16', '台形は半分：16 ÷ 2 ＝ 8cm²'], 1)), say: '台形1つ分は<b>半分</b> → ' + N('(上底 ＋ 下底) × 高さ ÷ 2') }
    ], chk: ['3+5==8', '(3+5)*2==16', '16/2==8', '110-10==100 and 90-30==60 and 170-10==160'] },
    { t: 'sum', h: '公式', items: ['平行四辺形 ＝ 底辺 × 高さ', '三角形 ＝ 底辺 × 高さ <b>÷ 2</b>', '台形 ＝ (上底 ＋ 下底) × 高さ <b>÷ 2</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '上底5cm、下底7cm、高さ2cm の台形の面積は？', o: ['12cm²', '24cm²', '70cm²'], a: 0, why: '(5 ＋ 7) × 2 ÷ 2 ＝ <b>12cm²</b>（24 は ÷2 をわすれた答え）', chk: ['(5+7)*2/2==12', '(5+7)*2==24'] },
    { t: 'ok' }
  ] };
  function circ8() { // 円を8つに切る（上半分は青、下半分は赤）
    var cx = 150, cy = 72, r = 60, h = '<svg viewBox="0 0 300 150" class="lv-grid">';
    for (var i = 0; i < 8; i++) { var a0 = Math.PI * i / 4, a1 = Math.PI * (i + 1) / 4, P = function (a) { return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy - r * Math.sin(a)).toFixed(1); };
      h += '<path d="M' + cx + ',' + cy + ' L' + P(a0) + ' A' + r + ',' + r + ' 0 0,0 ' + P(a1) + ' Z" fill="' + (i < 4 ? '#cfe0fb' : '#f9d2df') + '" stroke="' + INK + '" stroke-width="2"/>'; }
    return h + '</svg>';
  }
  function rearr8() { // 8つを たがいちがいにならべる
    var w = 46, x0 = 50, yt = 40, yb = 100, h = '<svg viewBox="0 0 300 150" class="lv-grid">';
    for (var i = 0; i < 4; i++) { var x = x0 + i * w;
      h += '<path d="M' + x + ',' + yb + ' Q' + (x + w / 2) + ',' + (yb + 9) + ' ' + (x + w) + ',' + yb + ' L' + (x + w / 2) + ',' + yt + ' Z" fill="#f9d2df" stroke="' + INK + '" stroke-width="2"/>';
      h += '<path d="M' + (x + w / 2) + ',' + yt + ' Q' + (x + w) + ',' + (yt - 9) + ' ' + (x + 3 * w / 2) + ',' + yt + ' L' + (x + w) + ',' + yb + ' Z" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/>'; }
    h += '<path d="M' + x0 + ',122 L' + x0 + ',128 L' + (x0 + 4 * w) + ',128 L' + (x0 + 4 * w) + ',122" fill="none" stroke="' + RED + '" stroke-width="2"/><text x="' + (x0 + 2 * w) + '" y="145" text-anchor="middle" font-size="13" font-weight="800" fill="' + RED + '">横 ＝ 円周の半分</text>';
    h += '<line x1="' + (x0 - 10) + '" y1="' + yt + '" x2="' + (x0 - 10) + '" y2="' + yb + '" stroke="' + BLUE + '" stroke-width="3"/><text x="' + (x0 - 16) + '" y="' + ((yt + yb) / 2 + 5) + '" text-anchor="end" font-size="13" font-weight="800" fill="' + BLUE + '">たて ＝ 半径</text>';
    return h + '</svg>';
  }
  L.circle = { goal: '円（円周・面積）', light: true, slides: [
    { t: 'scene', h: '半径・直径', steps: [
      { fig: box('<svg viewBox="0 0 300 150" class="lv-grid"><circle cx="150" cy="75" r="62" fill="rgba(47,111,214,.15)" stroke="' + INK + '" stroke-width="3"/><circle cx="150" cy="75" r="4" fill="' + INK + '"/><line x1="150" y1="75" x2="212" y2="75" stroke="' + RED + '" stroke-width="3"/><text x="181" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">半径</text></svg>'), say: 'まん中から円までが<b>半径</b>' },
      { fig: box('<svg viewBox="0 0 300 150" class="lv-grid"><circle cx="150" cy="75" r="62" fill="rgba(47,111,214,.15)" stroke="' + INK + '" stroke-width="3"/><line x1="88" y1="75" x2="212" y2="75" stroke="' + RED + '" stroke-width="3"/><text x="150" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">直径 ＝ 半径 × 2</text></svg>'), say: 'はしからはしまで（まん中を通る）が<b>直径</b>' }
    ], chk: ['62*2==124'] },
    { t: 'scene', h: '円周：直径の 約3.14倍', steps: [
      { fig: box(col(['直径 1m の円 → 円周は 約 3.14m', '直径 2m の円 → 円周は 約 6.28m'], -1)), say: 'どんな大きさの円でも、円周は直径の<b>約 3.14倍</b>。この 3.14 を<b>円周率</b>という' },
      { fig: box(col(['直径 10cm', '円周 ＝ 10 × 3.14 ＝ 31.4cm'], 1)), say: '円周 ＝ <b>直径 × 3.14</b>' }
    ], chk: ["2*F('3.14')==F('6.28')", "10*F('3.14')==F('31.4')"] },
    { t: 'scene', h: '円の面積：切ってならべる', steps: [
      { fig: box(circ8()), say: '円を、ピザのように8つに切る' },
      { fig: box(rearr8()), say: 'たがいちがいにならべると、ほぼ<b>長方形</b>（細かく切るほど長方形に近づく）' },
      { fig: box(col(['たて × 横', '＝ 半径 × (直径 × 3.14 ÷ 2)', '＝ 半径 × 半径 × 3.14'], 2)), say: '直径 ÷ 2 は半径。だから 円の面積 ＝ <b>半径 × 半径 × 3.14</b>' },
      { fig: box(col(['半径 5cm', '5 × 5 × 3.14 ＝ 78.5cm²'], 1)), say: '半径 5cm なら <b>78.5cm²</b>' }
    ], chk: ["5*5*F('3.14')==F('78.5')", "5*(10*F('3.14')/2)==5*5*F('3.14')"] },
    { t: 'sum', h: 'これだけ', items: ['円周 ＝ <b>直径</b> × 3.14', '面積 ＝ <b>半径 × 半径</b> × 3.14', '直径が書いてあったら、面積では<b>半分にしてから</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '直径 6cm の円の面積は？', o: ['28.26cm²', '113.04cm²', '18.84cm²'], a: 0, why: '半径は 3cm。3 × 3 × 3.14 ＝ <b>28.26cm²</b>（113.04 は直径のままかけた答え、18.84 は円周）', chk: ["3*3*F('3.14')==F('28.26')", "6*6*F('3.14')==F('113.04')", "6*F('3.14')==F('18.84')"] },
    { t: 'ok' }
  ] };
  L.volume = { goal: '体積（直方体・角柱・円柱）', light: true, slides: [
    { t: 'scene', h: '1cm³ のブロックを数える', steps: [
      { fig: box(grid(4, 3, function () { return BLUE; }), '1だん目：たて3 × 横4 ＝ 12こ'), say: '1辺1cmの立方体（<b>1cm³</b>）をしきつめる' },
      { fig: box(col(['1だん 12こ', '× 2だん（高さ 2cm）', '＝ 24こ ＝ 24cm³'], 2)), say: 'それを<b>高さの分</b>だけ積む' },
      { fig: box(col(['たて × 横 × 高さ', '3 × 4 × 2 ＝ 24cm³'], 1)), say: 'まとめると、直方体は <b>たて × 横 × 高さ</b>' }
    ], chk: ['3*4==12', '12*2==24', '3*4*2==24'] },
    { t: 'scene', h: '円柱も「底面 × 高さ」', steps: [
      { fig: box(cyl1()), say: '円柱は、底面の円を<b>高さの分</b>だけ積んだ形（コインを積むように）' },
      { fig: box(col(['底面は半径 2cm の円', '2 × 2 × 3.14 ＝ 12.56cm²'], 1)), say: 'まず<b>底面積</b>（円の面積 ＝ 半径 × 半径 × 3.14）' },
      { fig: box(col(['高さ 10cm', '12.56 × 10 ＝ 125.6cm³'], 1)), say: '底面積 × 高さ → <b>125.6cm³</b>' }
    ], chk: ["2*2*F('3.14')==F('12.56')", "F('12.56')*10==F('125.6')"] },
    { t: 'sum', h: 'これだけ', items: ['直方体 ＝ たて × 横 × 高さ', '角柱・円柱 ＝ <b>底面積 × 高さ</b>', '円柱の底面積 ＝ 半径 × 半径 × 3.14'] },
    { t: 'guess', h: '自分でやってみよう', q: '底面の半径 5cm、高さ 5cm の円柱の体積は？', o: ['392.5cm³', '78.5cm³', '157cm³'], a: 0, why: '底面積 5 × 5 × 3.14 ＝ 78.5、× 高さ 5 ＝ <b>392.5cm³</b>（78.5 は底面積だけ）', chk: ["5*5*F('3.14')==F('78.5')", "F('78.5')*5==F('392.5')", "10*F('3.14')*5==157"] },
    { t: 'ok' }
  ] };
  L.calc_order = { goal: '計算の順番', light: true, slides: [
    { t: 'scene', h: '順番をまちがえると答えが変わる', steps: [
      { fig: box(col(['5 ＋ 2 × 6'], -1)), say: '左から？ それとも × から？' },
      { fig: box(col(['5 ＋ 2 × 6', '＝ 5 ＋ 12'], 1)), say: '<b>× と ÷ が先</b>：2 × 6 ＝ 12' },
      { fig: box(col(['5 ＋ 2 × 6', '＝ 5 ＋ 12', '＝ 17'], 2)), say: 'それから ＋：<b>17</b>（左から計算すると 42 になってしまう）' }
    ], chk: ['5+2*6==17', '(5+2)*6==42'] },
    { t: 'sum', h: '順番', items: ['① <b>かっこ</b>の中', '② <b>× と ÷</b>', '③ <b>＋ と −</b>（同じなかまは左から）'] },
    { t: 'guess', h: '自分でやってみよう', q: '20 − 12 ÷ 4 ＝ ？', o: ['17', '2', '8'], a: 0, why: '÷ が先：12 ÷ 4 ＝ 3。20 − 3 ＝ <b>17</b>（2 は左から計算した答え）', chk: ['20-12/4==17', '(20-12)/4==2', '20-12==8'] },
    { t: 'ok' }
  ] };
  L.div_rem = { goal: 'あまりのあるわり算', light: true, slides: [
    { t: 'scene', h: 'まとまりを作ろう', steps: [
      { fig: box(grp(14, 14)), say: 'ボールが14こ。4こずつふくろに入れる' },
      { fig: box(grp(14, 4)), say: '4こずつのまとまりが <b>3つ</b>、灰色が <b>2こ</b> あまる' },
      { fig: box(col(['14 ÷ 4 ＝ 3 あまり 2', 'たしかめ：4 × 3 ＋ 2 ＝ 14'], 1)), say: 'あまりは、わる数（4）より<b>小さい</b>' }
    ], chk: ['14//4==3 and 14%4==2', '4*3+2==14'] },
    { t: 'scene', h: 'あまりをどうする？', steps: [
      { fig: box(grp(14, 4)), say: '「4こ入りのふくろは、いくつできる？」→ <b>3ふくろ</b>（灰色の2こでは4こ入りにならない）' },
      { fig: box(grp(14, 4)), say: '「ボールを<b>全部</b>ふくろに入れるには、ふくろは何まい？」' },
      { fig: box(col(['3 ＋ 1 ＝ 4まい'], 0)), say: 'あまりの2こにも、ふくろが1まいいる → <b>4まい</b>' }
    ], chk: ['14//4==3', '14//4+1==4'] },
    { t: 'sum', h: '答え方に注意', items: ['「いくつできる？」→ あまりは数えない', '「<b>全部</b>入れるには？」→ あまりの分も1つたす（<b>＋1</b>）', 'たしかめ：わる数 × 答え ＋ あまり ＝ わられる数'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(grp(23, 5)), q: '23人が5人ずつ車に乗る。全員が乗るには何台？', o: ['5台', '4台', '3台'], a: 0, why: '23 ÷ 5 ＝ 4 あまり 3。あまった3人にも車が1台いる → 4 ＋ 1 ＝ <b>5台</b>', chk: ['23//5==4 and 23%5==3', '4+1==5'] },
    { t: 'ok' }
  ] };


  // ===== 4回目（v55）：がい数・小数のたし算ひき算・単位・角・分数と小数・単位量あたり =====
  function nl2(lo, hi, v, labs) { // 数直線：lo〜hi に v の点（どちらに近いか）
    var X = function (t) { return 20 + (t - lo) / (hi - lo) * 260; }, h = '<svg viewBox="0 0 300 80" class="lv-grid"><line x1="20" y1="40" x2="280" y2="40" stroke="' + INK + '" stroke-width="2"/>';
    [lo, (lo + hi) / 2, hi].forEach(function (t, i) { h += '<line x1="' + X(t) + '" y1="' + (i === 1 ? 32 : 28) + '" x2="' + X(t) + '" y2="' + (i === 1 ? 48 : 52) + '" stroke="' + INK + '" stroke-width="' + (i === 1 ? 1.5 : 3) + '"/><text x="' + X(t) + '" y="70" text-anchor="middle" font-size="13" font-weight="' + (i === 1 ? 400 : 800) + '" fill="' + INK + '">' + labs[i] + '</text>'; });
    return h + '<circle cx="' + X(v) + '" cy="40" r="7" fill="' + RED + '" class="lv-pop"/><text x="' + X(v) + '" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">' + labs[3] + '</text></svg>';
  }
  function vcalc(lines, hi) { // 筆算（右そろえ、等幅）
    var h = '<svg viewBox="0 0 300 ' + (lines.length * 30 + 10) + '" class="lv-grid">';
    lines.forEach(function (t, i) { if (t === '-') { h += '<line x1="100" y1="' + (i * 30 + 14) + '" x2="210" y2="' + (i * 30 + 14) + '" stroke="' + INK + '" stroke-width="2"/>'; return; } h += '<text x="200" y="' + (24 + i * 30) + '" text-anchor="end" font-family="Num, monospace" font-size="22" font-weight="' + (i === hi ? 800 : 600) + '" fill="' + (i === hi ? RED : INK) + '" xml:space="preserve">' + t + '</text>'; });
    return h + '</svg>';
  }
  L.round = { goal: 'がい数・四捨五入', light: true, slides: [
    { t: 'scene', h: 'どちらに近い？', steps: [
      { fig: box(nl2(38000, 39000, 38472, ['38000', '38500', '39000', '38472'])), say: '38472人を「約何千人」で言うなら、38000 と 39000 のどちらに近い？' },
      { fig: box(nl2(38000, 39000, 38472, ['38000', '38500', '39000', '38472'])), say: 'まん中の 38500 より左 → <b>38000</b> に近い' },
      { fig: box(col(['3 8 4 7 2', '千の位まで → 百の位の 4 を見る', '4 は切りすて → 38000'], 2)), say: '計算では：<b>1つ下の位</b>が 0〜4 なら切りすて、5〜9 なら切り上げ' }
    ], chk: ['38472<38500', 'round(38472,-3)==38000', '(38472//100)%10==4'] },
    { t: 'sum', h: 'これだけ', items: ['「○の位まで」→ <b>1つ下の位</b>を見る', '0・1・2・3・4 → 切りすて、5・6・7・8・9 → 切り上げ', '「上から2けた」→ <b>上から3けた目</b>を見る'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(nl2(6800, 6900, 6851, ['6800', '6850', '6900', '6851'])), q: '6851 を百の位までのがい数にすると？', o: ['6900', '6800', '6850'], a: 0, why: '十の位は 5 → 切り上げ → <b>6900</b>（図でも 6850 より右）', chk: ['(6851//10)%10==5', '6851>6850'] },
    { t: 'ok' }
  ] };
  L.dec_add = { goal: '小数のたし算・ひき算', light: true, slides: [
    { t: 'scene', h: '小数点をそろえる', steps: [
      { fig: box(vcalc(['2.5', '+ 0.75'], -1)), say: '2.5 L と 0.75 L のドリンクを合わせると？' },
      { fig: box(vcalc(['2.50', '+ 0.75'], 0)), say: '2.5 を <b>2.50</b> と考えて、<b>小数点の位置をそろえる</b>' },
      { fig: box(vcalc(['2.50', '+ 0.75', '-', '3.25'], 3)), say: '整数と同じように計算 → <b>3.25</b>' }
    ], chk: ["F('2.5')+F('0.75')==F('3.25')", "F('2.5')==F('2.50')"] },
    { t: 'sum', h: 'これだけ', items: ['<b>小数点</b>でそろえる（右はしでそろえない）', 'けたが足りない所は <b>0</b> があると考える', '答えの小数点も、上と同じ位置にうつ'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(vcalc(['4.00', '− 1.36'], 0)), q: '4 − 1.36 ＝ ？', o: ['2.64', '3.36', '1.32'], a: 0, why: '4 を 4.00 と考えて 4.00 − 1.36 ＝ <b>2.64</b>', chk: ["4-F('1.36')==F('2.64')"] },
    { t: 'ok' }
  ] };
  L.unit_conv = { goal: '単位の換算', light: true, slides: [
    { t: 'scene', h: '単位のはしご', steps: [
      { fig: box(col(['1 km ＝ 1000 m', '1 m ＝ 100 cm', '1 cm ＝ 10 mm'], -1)), say: '長さ：大きい単位から小さい単位へは<b>かける</b>' },
      { fig: box(col(['1 kg ＝ 1000 g', '1 t ＝ 1000 kg', '1 L ＝ 1000 mL', '1 cm³ ＝ 1 mL'], -1)), say: '重さ・かさも同じ考え方' },
      { fig: box(col(['1 m² ＝ 100 cm × 100 cm', '＝ 10000 cm²'], 1)), say: '面積は<b>たて・横の両方</b>が変わる → 100 × 100 ＝ 10000倍' }
    ], chk: ['100*100==10000'] },
    { t: 'sum', h: 'これだけ', items: ['大きい単位 → 小さい単位：<b>かける</b>（数が大きくなる）', '小さい単位 → 大きい単位：<b>わる</b>（数が小さくなる）', '面積は 2回、体積は 3回 かける（1 m³ ＝ 1000000 cm³）'], chk: ['100**3==1000000'] },
    { t: 'guess', h: '自分でやってみよう', q: '2.09 t は何 kg？', o: ['2090 kg', '20.9 kg', '209 kg'], a: 0, why: '1 t ＝ 1000 kg。2.09 × 1000 ＝ <b>2090 kg</b>', chk: ["F('2.09')*1000==2090"] },
    { t: 'ok' }
  ] };
  function angW(cx, cy, r, a0, a1, c) { // 角のおうぎ（a0→a1 度、反時計回り）
    var P = function (a) { a = a * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy - r * Math.sin(a)).toFixed(1); };
    return '<path d="M' + cx + ',' + cy + ' L' + P(a0) + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ',0 ' + P(a1) + ' Z" fill="' + c + '" fill-opacity="0.8" stroke="' + INK + '" stroke-width="1.5"/>';
  }
  function angT(lay) { // 三角形の3つの角（lay＝一直線にならべた図）
    var A = [40, 130], B = [260, 130], C = [120, 25], d = function (p, q) { return Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI; };
    var aA = d(A, C), aB = 180 - d(B, C), cA = d(C, A) + 360, cB = d(C, B) + 360, aC = cB - cA, G = '#2e9d5b';
    var T = function (x, y, t) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">' + t + '</text>'; };
    if (!lay) return '<svg viewBox="0 0 300 150" class="lv-grid"><polygon points="40,130 260,130 120,25" fill="#f3f0e6" stroke="' + INK + '" stroke-width="3"/>'
      + angW(A[0], A[1], 30, 0, aA, BLUE) + angW(B[0], B[1], 30, 180 - aB, 180, RED) + angW(C[0], C[1], 24, cA, cB, G)
      + T(85, 124, 'ア') + T(220, 124, 'イ') + T(122, 70, 'ウ') + '</svg>';
    var M = function (a) { a = a * Math.PI / 180; return [(150 + 72 * Math.cos(a)).toFixed(0), (118 - 72 * Math.sin(a) + 5).toFixed(0)]; }, m1 = M(aB / 2), m2 = M(aB + aC / 2), m3 = M(aB + aC + aA / 2);
    return '<svg viewBox="0 0 300 150" class="lv-grid"><line x1="20" y1="118" x2="280" y2="118" stroke="' + INK + '" stroke-width="3"/>'
      + angW(150, 118, 58, 0, aB, RED) + angW(150, 118, 58, aB, aB + aC, G) + angW(150, 118, 58, aB + aC, 180, BLUE)
      + T(m1[0], m1[1], 'イ') + T(m2[0], m2[1], 'ウ') + T(m3[0], m3[1], 'ア') + '<text x="150" y="144" text-anchor="middle" font-size="13" font-weight="800" fill="' + RED + '">ぴったり一直線（180°）</text></svg>';
  }
  function poly5() { // 五角形を1つの頂点からの対角線で三角形3つに
    var P = []; for (var i = 0; i < 5; i++) { var a = (90 - 72 * i) * Math.PI / 180; P.push([(150 + 66 * Math.cos(a)).toFixed(1), (78 - 66 * Math.sin(a)).toFixed(1)]); }
    return '<svg viewBox="0 0 300 150" class="lv-grid"><polygon points="' + P.map(function (q) { return q.join(','); }).join(' ') + '" fill="rgba(47,111,214,.18)" stroke="' + INK + '" stroke-width="3"/>'
      + dash(P[0][0], P[0][1], P[2][0], P[2][1]) + dash(P[0][0], P[0][1], P[3][0], P[3][1]) + '</svg>';
  }
  L.angle = { goal: '角度（三角形・四角形・多角形）', light: true, slides: [
    { t: 'scene', h: '一直線は 180°', steps: [
      { fig: box('<svg viewBox="0 0 300 130" class="lv-grid"><line x1="20" y1="100" x2="280" y2="100" stroke="' + INK + '" stroke-width="3"/><line x1="150" y1="100" x2="230" y2="30" stroke="' + INK + '" stroke-width="3"/>' + angW(150, 100, 34, 0, 41.2, RED) + angW(150, 100, 26, 41.2, 180, BLUE) + '<text x="108" y="84" text-anchor="middle" font-size="15" font-weight="800" fill="' + BLUE + '">130°</text><text x="205" y="94" text-anchor="middle" font-size="15" font-weight="800" fill="' + RED + '">？</text></svg>'), say: 'まっすぐな線（一直線）の角は <b>180°</b>' },
      { fig: box(col(['180 − 130 ＝ 50°'], 0)), say: '1つが 130° なら、のこりは 180 − 130 ＝ <b>50°</b>' }
    ], chk: ['180-130==50', 'abs(__import__("math").degrees(__import__("math").atan2(70,80))-41.2)<0.1'] },
    { t: 'scene', h: '三角形の3つの角', steps: [
      { fig: box(angT(false)), say: '三角形の3つの角 ア・イ・ウ を、紙なら切りとって…' },
      { fig: box(angT(true)), say: '1か所にあつめてならべると、ぴったり<b>一直線</b> → 3つの角の和は <b>180°</b>' },
      { fig: box(col(['2つの角が 70° と 40° なら', 'のこり ＝ 180 − 70 − 40 ＝ 70°'], 1)), say: '2つの角がわかれば、のこりの角は 180 からひく' }
    ], chk: ['180-70-40==70'] },
    { t: 'scene', h: '四角形・多角形の角の和', steps: [
      { fig: box(shp([[40, 130], [260, 130], [230, 30], [70, 40]], '<line x1="40" y1="130" x2="230" y2="30" stroke="' + RED + '" stroke-width="3" stroke-dasharray="6 4"/>')), say: '四角形は、対角線で三角形 <b>2つ</b> に分けられる → 180 × 2 ＝ <b>360°</b>' },
      { fig: box(poly5()), say: '五角形は、1つの頂点から線をひくと三角形 <b>3つ</b> → 180 × 3 ＝ <b>540°</b>' },
      { fig: box(col(['○角形 → 三角形は (○ − 2) こ', '角の和 ＝ 180 × (○ − 2)'], 1)), say: '三角形の数は、いつも<b>頂点の数 − 2</b>' }
    ], chk: ['180*2==360', '180*3==540', '180*(4-2)==360 and 180*(5-2)==540'] },
    { t: 'scene', h: '正多角形の1つの角', steps: [
      { fig: box(col(['正六角形の角の和', '180 × (6 − 2) ＝ 720°'], 1)), say: '<b>正多角形</b>は、角が全部同じ大きさ。まず角の和を出す' },
      { fig: box(col(['6つの角は同じ大きさ', '720 ÷ 6 ＝ 120°'], 1)), say: '1つの角 ＝ 角の和 ÷ 角の数 → <b>120°</b>' }
    ], chk: ['180*(6-2)==720', '720/6==120'] },
    { t: 'sum', h: 'これだけ', items: ['一直線 ＝ 180°、三角形の角の和 ＝ 180°', '○角形の角の和 ＝ 180 × (○ − 2)（四角形は 360°）', '正○角形の1つの角 ＝ 角の和 ÷ ○'] },
    { t: 'guess', h: '自分でやってみよう', q: '三角形の2つの角が 60° と 55°。のこりの角は？', o: ['65°', '115°', '125°'], a: 0, why: '180 − 60 − 55 ＝ <b>65°</b>（115 は 2つをたしただけ）', chk: ['180-60-55==65', '60+55==115'] },
    { t: 'ok' }
  ] };
  L.frac_dec = { goal: '分数と小数', light: true, slides: [
    { t: 'scene', h: '同じ大きさを2つの言い方で', steps: [
      { fig: box(bar(10, fl(BLUE, 3)), '0.3 ＝ ' + F(3, 10)), say: '1 を10こに分けた3こ分 ＝ <b>0.3</b> ＝ ' + F(3, 10) },
      { fig: box(bar(4, fl(BLUE, 3)), F(3, 4)), say: F(3, 4) + ' を小数にするには？' },
      { fig: box(col(['3 ÷ 4 ＝ 0.75'], 0)), say: '<b>分子 ÷ 分母</b> → ' + F(3, 4) + ' ＝ <b>0.75</b>' }
    ], chk: ["F('0.3')==F(3,10)", "F(3,4)==F('0.75')"] },
    { t: 'sum', h: 'これだけ', items: ['分数 → 小数：<b>分子 ÷ 分母</b>', '小数 → 分数：0.1 ＝ ' + F(1, 10) + '、0.01 ＝ ' + F(1, 100) + ' を使って、約分する', '例：0.25 ＝ ' + F(25, 100) + ' ＝ ' + F(1, 4)], chk: ["F('0.25')==F(25,100)==F(1,4)"] },
    { t: 'guess', h: '自分でやってみよう', fig: box(bar(20, fl(BLUE, 17))), q: F(17, 20) + ' を小数にすると？', o: ['0.85', '1.7', '0.17'], a: 0, why: '17 ÷ 20 ＝ <b>0.85</b>', chk: ["F(17,20)==F('0.85')"] },
    { t: 'ok' }
  ] };
  L.per_unit = { goal: '単位量あたりの大きさ（人口密度など）', light: true, slides: [
    { t: 'scene', h: '「1あたり」を出す', steps: [
      { fig: box(bar(6, fl(BLUE, 6)), '6m で 1800円'), say: 'リボン 6m で 1800円。1m あたりは？' },
      { fig: box(bar(6, [RED, BLUE, BLUE, BLUE, BLUE, BLUE], { pop: [0] }), '1m 分'), say: '6つに分けた1つ分：1800 ÷ 6 ＝ <b>300円</b>' },
      { fig: box(col(['1m あたり 300円', '12m なら 300 × 12 ＝ 3600円'], 1)), say: '1あたりがわかれば、何m分でも<b>かけ算</b>で出せる' }
    ], chk: ['1800/6==300', '300*12==3600'] },
    { t: 'scene', h: '「いくつ分」を出す', steps: [
      { fig: box(col(['1L で 14km 走る車', '210km 走るには何L？'], -1)), say: '210km の中に、14km が<b>いくつ分</b>ある？' },
      { fig: box(col(['210 ÷ 14 ＝ 15', '15L'], 1)), say: '210 ÷ 14 ＝ <b>15L</b>' }
    ], chk: ['210/14==15'] },
    { t: 'scene', h: '人口密度：こみぐあいをくらべる', steps: [
      { fig: box(col(['A町：20km² に 3000人', 'B町：30km² に 3600人'], -1)), say: 'どちらがこんでいる？ 広さがちがうので、人数だけではくらべられない' },
      { fig: box(col(['A：3000 ÷ 20 ＝ 150人', 'B：3600 ÷ 30 ＝ 120人'], -1)), say: '<b>1km² あたり</b>の人数にそろえる。これが<b>人口密度</b>（人数 ÷ 面積）' },
      { fig: box(col(['150人 ＞ 120人'], 0)), say: 'A町のほうが1km² に多くすんでいる → <b>A町</b>のほうがこんでいる' }
    ], chk: ['3000/20==150', '3600/30==120', '150>120'] },
    { t: 'sum', h: 'これだけ', items: ['1あたり ＝ 全体 ÷ いくつ分、全体 ＝ 1あたり × いくつ分', 'いくつ分 ＝ 全体 ÷ 1あたり', '<b>人口密度</b> ＝ 人数 ÷ 面積（km²）'] },
    { t: 'guess', h: '自分でやってみよう', q: '面積 28km² の町に 7840人。人口密度は？', o: ['280人', '219520人', '7812人'], a: 0, why: '7840 ÷ 28 ＝ <b>280人</b>（1km² あたり）', chk: ['7840/28==280', '7840*28==219520', '7840-28==7812'] },
    { t: 'ok' }
  ] };


  // ===== 5回目（v56）：中1の残り（素数・式の値・方程式の文章題・おうぎ形・立体・データ） =====
  function ftree(rows) { // 素因数分解の木：rows = [[左の素数, 右の数], …]
    var h = '<svg viewBox="0 0 300 ' + (rows.length * 34 + 30) + '" class="lv-grid">', x = 150, y = 22;
    h += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="18" font-weight="800" fill="' + INK + '">' + rows[0][2] + '</text>';
    rows.forEach(function (r, i) { var y2 = y + 34, xl = x - 34, xr = x + 34;
      h += '<line x1="' + x + '" y1="' + (y + 5) + '" x2="' + xl + '" y2="' + (y2 - 14) + '" stroke="' + INK + '" stroke-width="2"/><line x1="' + x + '" y1="' + (y + 5) + '" x2="' + xr + '" y2="' + (y2 - 14) + '" stroke="' + INK + '" stroke-width="2"/>';
      h += '<circle cx="' + xl + '" cy="' + (y2 - 6) + '" r="13" fill="' + GOLD + '"/><text x="' + xl + '" y="' + y2 + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + INK + '">' + r[0] + '</text>';
      h += (i === rows.length - 1 ? '<circle cx="' + xr + '" cy="' + (y2 - 6) + '" r="13" fill="' + GOLD + '"/>' : '') + '<text x="' + xr + '" y="' + y2 + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + INK + '">' + r[1] + '</text>';
      x = xr; y = y2; });
    return h + '</svg>';
  }
  function tape(segs, total) { // テープ図：segs = [[はば, ことば, 色], …]
    var x = 10, h = '<svg viewBox="0 0 300 76" class="lv-grid">';
    segs.forEach(function (s) { h += '<rect x="' + x + '" y="10" width="' + s[0] + '" height="34" fill="' + (s[2] || BLUE) + '" stroke="' + INK + '" stroke-width="2"/><text x="' + (x + s[0] / 2) + '" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">' + s[1] + '</text>'; x += s[0]; });
    if (total) h += '<path d="M10,52 L10,58 L' + x + ',58 L' + x + ',52" fill="none" stroke="' + RED + '" stroke-width="2"/><text x="' + ((10 + x) / 2) + '" y="73" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">' + total + '</text>';
    return h + '</svg>';
  }
  function sector(deg, lab) { // おうぎ形（円の中に色）
    var r = 60, cx = 150, cy = 72, a = deg * Math.PI / 180, x2 = cx + r * Math.cos(-a), y2 = cy + r * Math.sin(-a);
    return '<svg viewBox="0 0 300 150" class="lv-grid"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f3f0e6" stroke="' + INK + '" stroke-width="2" stroke-dasharray="5 4"/><path d="M' + cx + ',' + cy + ' L' + (cx + r) + ',' + cy + ' A' + r + ',' + r + ' 0 ' + (deg > 180 ? 1 : 0) + ',0 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' Z" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="3"/><text x="' + (cx + 24) + '" y="' + (cy - 6) + '" font-size="13" font-weight="800" fill="#fff">' + deg + '°</text><text x="150" y="146" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">' + (lab || '') + '</text></svg>';
  }
  function cylcone() { // 同じ底面・同じ高さの円柱と円錐
    return '<svg viewBox="0 0 300 150" class="lv-grid"><ellipse cx="80" cy="30" rx="45" ry="12" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/><path d="M35,30 L35,120 A45,12 0 0,0 125,120 L125,30" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/><text x="80" y="80" text-anchor="middle" font-size="14" font-weight="800" fill="' + INK + '">円柱</text>'
      + '<path d="M220,30 L175,120 A45,12 0 0,0 265,120 Z" fill="#f9d2df" stroke="' + INK + '" stroke-width="2"/><text x="220" y="100" text-anchor="middle" font-size="14" font-weight="800" fill="' + INK + '">円錐</text><text x="150" y="146" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">円錐の体積 ＝ 円柱の 1/3</text></svg>';
  }
  L.j_prime = { goal: '素数と素因数分解', light: true, slides: [
    { t: 'scene', h: '素数の木をつくろう', steps: [
      { fig: box(ftree([[2, 30, 60]])), say: '60 を小さい<b>素数</b>（2, 3, 5, 7 …）でわっていく：60 ＝ 2 × 30' },
      { fig: box(ftree([[2, 30, 60], [2, 15]])), say: '30 ＝ 2 × 15' },
      { fig: box(ftree([[2, 30, 60], [2, 15], [3, 5]])), say: '15 ＝ 3 × 5。5 は素数なのでおしまい → 60 ＝ <b>2² × 3 × 5</b>' }
    ], chk: ['60==2*30', '30==2*15', '15==3*5', '2**2*3*5==60'] },
    { t: 'sum', h: 'これだけ', items: ['<b>素数</b>：約数が 1 とその数の<b>2こだけ</b>（1 は素数ではない）', '素因数分解：小さい素数で、わり切れるかぎりわる', '同じ素数は ² や ³ でまとめる'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(ftree([[2, 36, 72], [2, 18], [2, 9], [3, 3]])), q: '72 を素因数分解すると？', o: ['2³ × 3²', '2² × 3³', '8 × 9'], a: 0, why: '2 が3回、3 が2回 → <b>2³ × 3²</b>（8 × 9 は素数のかけ算ではない）', chk: ['2**3*3**2==72', '2**2*3**3==108'] },
    { t: 'ok' }
  ] };
  L.j_value = { goal: '式の値（文字に数を入れる）', light: true, slides: [
    { t: 'scene', h: 'x の所に数を入れる', steps: [
      { fig: box(col(['2x ＋ 7', '↓ x ＝ −3'], -1)), say: '2x は 2 × x のこと' },
      { fig: box(col(['2 × (−3) ＋ 7'], 0)), say: '負の数は<b>（ ）をつけて</b>入れる' },
      { fig: box(col(['2 × (−3) ＋ 7', '＝ −6 ＋ 7', '＝ 1'], 2)), say: 'かけ算が先 → <b>1</b>' }
    ], chk: ['2*(-3)+7==1', '2*(-3)==-6'] },
    { t: 'scene', h: 'x² と −x² のちがい', steps: [
      { fig: box(col(['x ＝ −4 のとき', 'x² ＝ (−4) × (−4) ＝ 16'], 1)), say: 'x² は <b>x ごと</b> 2回かける' },
      { fig: box(col(['x ＝ −4 のとき', '−x² ＝ −(16) ＝ −16'], 1)), say: '−x² は、x² を出してから <b>− をつける</b>' }
    ], chk: ['(-4)**2==16', '-((-4)**2)==-16'] },
    { t: 'sum', h: 'これだけ', items: ['負の数は<b>（ ）をつけて</b>入れる', 'x² ＝ x × x、−x² ＝ −(x × x)', '入れたあとは、計算の順番どおり'] },
    { t: 'guess', h: '自分でやってみよう', q: 'x ＝ −3 のとき、−2x − 6 の値は？', o: ['0', '−12', '12'], a: 0, why: '−2 × (−3) − 6 ＝ 6 − 6 ＝ <b>0</b>', chk: ['-2*(-3)-6==0', '-2*3-6==-12'] },
    { t: 'ok' }
  ] };
  L.j_eqw = { goal: '方程式の文章題', light: true, slides: [
    { t: 'scene', h: 'テープ図で「＝」を見つける', steps: [
      { fig: box(tape([[40, '120'], [40, '120'], [40, '120'], [40, '120'], [40, '120'], [40, '120'], [40, '150', GOLD]], '870円')), say: '1こ120円のパンを何こかと、150円の牛乳で 870円' },
      { fig: box(tape([[240, '120 × x'], [40, '150', GOLD]], '870円')), say: 'パンを <b>x こ</b>とすると、120x ＋ 150 ＝ 870' },
      { fig: box(col(['120x ＝ 870 − 150 ＝ 720', 'x ＝ 720 ÷ 120 ＝ 6'], 1)), say: 'とくと <b>x ＝ 6</b>（たしかめ：120 × 6 ＋ 150 ＝ 870）' }
    ], chk: ['120*6+150==870', '870-150==720', '720//120==6'] },
    { t: 'sum', h: '手順', items: ['① 何を <b>x</b> にするか決める', '② <b>同じもの</b>を2通りに表して ＝ でつなぐ', '③ とく → ④ <b>聞かれているもの</b>を答えて、たしかめる'] },
    { t: 'guess', h: '自分でやってみよう', q: '1人3こずつ配ると4こあまり、1人5こずつ配ると6こたりない。人数は？', o: ['5人', '10人', '19人'], a: 0, why: 'あめの数を2通りに：3x ＋ 4 ＝ 5x − 6 → 2x ＝ 10 → <b>5人</b>（19 はあめの数）', chk: ['3*5+4==5*5-6', '3*5+4==19', '4+6==10'] },
    { t: 'ok' }
  ] };
  L.j_sector = { goal: 'おうぎ形の弧の長さと面積', light: true, slides: [
    { t: 'scene', h: '円の「何分の1」？', steps: [
      { fig: box(sector(60, '60° は 360° の 1/6')), say: 'ピザの1切れ。中心角 60° は、円全体（360°）の <b>1/6</b>' },
      { fig: box(col(['円の面積 ＝ π × 6² ＝ 36π', 'おうぎ形 ＝ 36π × 1/6 ＝ 6π'], 1)), say: '半径 6cm なら、面積は 円の 1/6 → <b>6π cm²</b>' },
      { fig: box(col(['円周 ＝ 2π × 6 ＝ 12π', '弧 ＝ 12π × 1/6 ＝ 2π'], 1)), say: '弧の長さも 円周の 1/6 → <b>2π cm</b>' }
    ], chk: ['F(60,360)==F(1,6)', '36*F(1,6)==6', '12*F(1,6)==2'] },
    { t: 'sum', h: 'これだけ', items: ['中学では円周率を <b>π</b> で表す', '弧の長さ ＝ 2πr × 中心角/360', '面積 ＝ πr² × 中心角/360（<b>長さか広さか</b>を先に見る）'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sector(90, '90° は 1/4')), q: '半径 4cm、中心角 90° のおうぎ形の面積は？', o: ['4π cm²', '2π cm²', '16π cm²'], a: 0, why: 'π × 4² × 1/4 ＝ <b>4π cm²</b>（2π は弧の長さ、16π は円全体）', chk: ['16*F(90,360)==4', '8*F(1,4)==2'] },
    { t: 'ok' }
  ] };
  L.j_solid3 = { goal: '立体の表面積と体積', light: true, slides: [
    { t: 'scene', h: '柱と錐', steps: [
      { fig: box(cylcone()), say: '底面と高さが同じなら、<b>錐の体積は柱の 1/3</b>' },
      { fig: box(col(['円柱：π × 3² × 5 ＝ 45π', '円錐：45π × 1/3 ＝ 15π'], 1)), say: '半径 3cm・高さ 5cm なら、円柱 45π cm³、円錐 <b>15π cm³</b>' }
    ], chk: ['3*3*5==45', '45*F(1,3)==15'] },
    { t: 'sum', h: '公式', items: ['柱体 ＝ 底面積 × 高さ', '錐体 ＝ 底面積 × 高さ × <b>1/3</b>', '球：体積 ＝ 4/3 πr³、表面積 ＝ 4πr²'] },
    { t: 'guess', h: '自分でやってみよう', q: '半径 3cm の球の体積は？', o: ['36π cm³', '12π cm³', '108π cm³'], a: 0, why: '4/3 × π × 3³ ＝ 4/3 × 27π ＝ <b>36π cm³</b>', chk: ['F(4,3)*27==36', '4*27==108'] },
    { t: 'ok' }
  ] };
  L.j_data = { goal: 'データの分布', light: true, slides: [
    { t: 'scene', h: 'ヒストグラムで見る', steps: [
      { fig: box(bars([3, 5, 8, 4], null, 9)), say: '階級ごとの人数（度数）：3、5、8、4 人（合計 20人）' },
      { fig: box(col(['3つ目の階級の相対度数', '8 ÷ 20 ＝ 0.4'], 1)), say: '<b>相対度数</b> ＝ その階級の度数 ÷ 合計（人数がちがうクラスでもくらべられる）' },
      { fig: box(col(['3つ目までの累積度数', '3 ＋ 5 ＋ 8 ＝ 16'], 1)), say: '<b>累積度数</b> ＝ はじめからその階級までの合計' }
    ], chk: ['3+5+8+4==20', "F(8,20)==F('0.4')", '3+5+8==16'] },
    { t: 'sum', h: 'ことば', items: ['<b>範囲</b> ＝ 最大値 − 最小値', '<b>相対度数</b> ＝ 度数 ÷ 合計（全部たすと 1）', '<b>累積度数</b> ＝ 小さい階級からの合計'] },
    { t: 'guess', h: '自分でやってみよう', q: '20人のクラスで、ある階級の度数が 2人。相対度数は？', o: ['0.1', '10', '0.2'], a: 0, why: '2 ÷ 20 ＝ <b>0.1</b>（相対度数は 1 より大きくならない）', chk: ["F(2,20)==F('0.1')", '20/2==10'] },
    { t: 'ok' }
  ] };


  // ===== 6回目（v57）：大きな数の計算・時間・グラフ・立体・データの見方・縮図 =====
  var FS = '\u2007'; // 数字1こ分の空白（筆算のずれ）
  function cylnet() { // 円柱の展開図
    return '<svg viewBox="0 0 300 160" class="lv-grid"><rect x="60" y="45" width="200" height="70" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/><circle cx="110" cy="24" r="20" fill="#f9d2df" stroke="' + INK + '" stroke-width="2"/><circle cx="110" cy="136" r="20" fill="#f9d2df" stroke="' + INK + '" stroke-width="2"/>'
      + '<line x1="60" y1="122" x2="260" y2="122" stroke="' + RED + '" stroke-width="0"/><text x="200" y="85" text-anchor="middle" font-size="13" font-weight="800" fill="' + RED + '">横 ＝ 底面の円周</text><text x="40" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="' + INK + '">高さ</text></svg>';
  }
  L.big_calc = { goal: '大きな数の計算（筆算）', light: true, slides: [
    { t: 'scene', h: 'たし算・ひき算の筆算', steps: [
      { fig: box(vcalc(['4785', '+' + FS + '3976', '-', '8761'], 3)), say: '<b>位をそろえて</b>、一の位から計算。10 をこえたら、次の位に <b>1 くり上げる</b>' },
      { fig: box(vcalc(['8000', '−' + FS + '2357', '-', '5643'], 3)), say: 'ひけないときは、上の位から <b>1 くり下げる</b>（0 のときは、もっと上の位から）' }
    ], chk: ['4785+3976==8761', '8000-2357==5643'] },
    { t: 'scene', h: 'かけ算の筆算', steps: [
      { fig: box(vcalc(['254', '×' + FS + '37'], -1)), say: '254 × 37。37 を <b>7</b> と <b>30</b> に分けて考える' },
      { fig: box(vcalc(['254', '×' + FS + '37', '-', '1778'], 3)), say: '254 × 7 ＝ <b>1778</b>' },
      { fig: box(vcalc(['254', '×' + FS + '37', '-', '1778', '762' + FS], 4)), say: '254 × 3 ＝ 762 を、<b>1けた左にずらして</b>書く（30 をかけたから）' },
      { fig: box(vcalc(['254', '×' + FS + '37', '-', '1778', '762' + FS, '-', '9398'], 6)), say: 'たして <b>9398</b>' }
    ], chk: ['254*7==1778', '254*3==762', '1778+7620==9398', '254*37==9398'] },
    { t: 'scene', h: 'わり算の筆算（2けたでわる）', steps: [
      { fig: box(col(['4370 ÷ 46'], -1)), say: 'わる数 46 を <b>50</b> くらいとみて、答えの見当をつける' },
      { fig: box(col(['437 の中に 46 は？', '46 × 9 ＝ 414', '437 − 414 ＝ 23'], 1)), say: '上の3けた 437 に 46 は <b>9こ</b>（46 × 10 ＝ 460 は大きすぎ）' },
      { fig: box(col(['23 の右に 0 をおろす → 230', '46 × 5 ＝ 230'], 1)), say: '0 をおろして 230。46 が <b>5こ</b>で、ちょうど 0' },
      { fig: box(col(['答え 95', 'たしかめ：46 × 95 ＝ 4370'], 0)), say: '答えは <b>95</b>。かけ算でたしかめる' }
    ], chk: ['46*9==414 and 46*10==460', '437-414==23', '46*5==230', '4370//46==95 and 4370%46==0', '46*95==4370'] },
    { t: 'sum', h: 'これだけ', items: ['くり上がり・くり下がりを小さく書いておく', 'かける数の十の位の分は、1けた左にずらす', 'わり算は、わる数を何十とみて見当 → かけて、ひいて、おろす'] },
    { t: 'guess', h: '自分でやってみよう', q: '3312 ÷ 46 ＝ ？', o: ['72', '702', '62'], a: 0, why: '331 に 46 は 7こ（46 × 7 ＝ 322）、331 − 322 ＝ 9。2 をおろして 92 に 46 は 2こ → <b>72</b>（46 × 72 ＝ 3312）', chk: ['46*7==322 and 331-322==9', '92//46==2 and 92%46==0', '46*72==3312'] },
    { t: 'ok' }
  ] };
  L.time_calc = { goal: '時間の計算', light: true, slides: [
    { t: 'scene', h: 'ちょうどの時こくで区切る', steps: [
      { fig: box(tape([[110, '8:42 → 9:00', BLUE], [90, '9:00 → 9:15', GRN]])), say: '8時42分に家を出て、9時15分に着いた。何分？' },
      { fig: box(tape([[110, '18分', BLUE], [90, '15分', GRN]], '33分')), say: '9時で区切る：<b>18分 ＋ 15分 ＝ 33分</b>' }
    ], chk: ['60-42==18', '18+15==33'] },
    { t: 'scene', h: '1分は 60秒', steps: [
      { fig: box(tape([[100, '60秒', BLUE], [100, '60秒', BLUE], [50, '18秒', GRN]], '2分18秒')), say: '2分18秒は何秒？ 1分は <b>60秒</b>（100秒ではない）' },
      { fig: box(col(['60 × 2 ＝ 120秒', '120 ＋ 18 ＝ 138秒'], 1)), say: '60秒が2つ分と、18秒 → <b>138秒</b>' }
    ], chk: ['60*2==120', '120+18==138'] },
    { t: 'scene', h: '反対に：60 でわる', steps: [
      { fig: box(tape([[80, '60秒', BLUE], [80, '60秒', BLUE], [80, '60秒', BLUE]], '180秒')), say: '180秒は何分？ 60秒が<b>いくつ分</b>かを見る' },
      { fig: box(col(['180 ÷ 60 ＝ 3', '180秒 ＝ 3分'], 1)), say: '180 ÷ 60 ＝ <b>3分</b>' },
      { fig: box(tape([[160, '60分', BLUE], [80, '30分', GRN]], '90分')), say: '90分は何時間？ 60分が1つと、その半分' },
      { fig: box(col(['90 ÷ 60 ＝ 1.5', '90分 ＝ 1.5時間'], 1)), say: '90 ÷ 60 ＝ <b>1.5時間</b>（1時間30分のこと）' }
    ], chk: ['180//60==3 and 180%60==0', "F(90,60)==F('1.5')"] },
    { t: 'sum', h: 'これだけ', items: ['<b>1時間 ＝ 60分、1分 ＝ 60秒</b>（10や100ではない）', '分 → 秒は × 60、秒 → 分は ÷ 60（時間と分も同じ）', 'かかった時間は、<b>ちょうどの時こく</b>で区切って考える'] },
    { t: 'guess', h: '自分でやってみよう', q: '9分18秒は何秒？', o: ['558秒', '918秒', '198秒'], a: 0, why: '60 × 9 ＋ 18 ＝ <b>558秒</b>（918 は 1分を100秒にしたまちがい）', chk: ['60*9+18==558'] },
    { t: 'ok' }
  ] };
  L.graph_pct = { goal: '帯グラフ・円グラフ', light: true, slides: [
    { t: 'scene', h: '帯グラフ：全体を 100% として見る', steps: [
      { fig: box(bar(10, fl(GRN, 4)), '帯グラフ：1こ ＝ 10%'), say: '300人のアンケート。サッカーが好き 40% → 10こ中 4こ分' },
      { fig: box(col(['40% ＝ 0.4', '300 × 0.4 ＝ 120人'], 1)), say: '人数 ＝ 全体 × 割合 → <b>120人</b>' },
      { fig: box(col(['120 ÷ 300 ＝ 0.4', '0.4 ＝ 40%'], 1)), say: '反対に、人数から % を出すとき：人数 ÷ 全体 → <b>40%</b>' }
    ], chk: ["300*F('0.4')==120", "F(120,300)==F('0.4')"] },
    { t: 'scene', h: '円グラフ：円全体の 360° が 100%', steps: [
      { fig: box(sector(90, '25% の部分')), say: '円グラフは、円の中心のまわり 360° が全体（100%）' },
      { fig: box(sector(90, '360 × 0.25 ＝ 90°')), say: '25% ＝ 0.25。<b>中心角</b>（円のまん中の角）＝ 360 × 0.25 ＝ <b>90°</b>' },
      { fig: box(sector(216, '216 ÷ 360 ＝ 0.6 ＝ 60%')), say: '反対に、中心角から % を出すとき：216 ÷ 360 → <b>60%</b>' }
    ], chk: ["360*F('0.25')==90", "F(216,360)==F('0.6')"] },
    { t: 'sum', h: 'これだけ', items: ['帯グラフ：人数 ＝ 全体 × 割合、割合 ＝ 人数 ÷ 全体', '円グラフ：中心角 ＝ 360 × 割合、割合 ＝ 中心角 ÷ 360', '割合を 100倍すると %（0.4 ＝ 40%）'] },
    { t: 'guess', h: '自分でやってみよう', q: '円グラフで全体の 35% の部分の中心角は？', o: ['126°', '35°', '100°'], a: 0, why: '35% ＝ 0.35。360 × 0.35 ＝ <b>126°</b>', chk: ["360*F('0.35')==126"] },
    { t: 'ok' }
  ] };
  function prism3(lab) { // 三角柱（よこにねかせた形：前とうしろの底面が三角形、側面は長方形）
    var D = function (d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="5 4"/>'; };
    return '<svg viewBox="0 0 300 150" class="lv-grid">' + D('M60,120 L150,95') + D('M150,95 L230,95') + D('M150,95 L190,25')
      + '<path d="M100,50 L190,25 L230,95 L140,120 Z" fill="#e9e4d4" fill-opacity="0.45" stroke="' + INK + '" stroke-width="2"/>'
      + '<path d="M60,120 L140,120 L100,50 Z" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/>'
      + '<text x="100" y="108" text-anchor="middle" font-size="12" font-weight="800" fill="' + BLUE + '">底面</text><text x="250" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="' + BLUE + '">うしろも底面</text><text x="172" y="80" text-anchor="middle" font-size="13" font-weight="800" fill="' + INK + '">側面</text>'
      + (lab ? '<text x="150" y="144" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">' + lab + '</text>' : '') + '</svg>';
  }
  function cyl1() { // 円柱だけ
    return '<svg viewBox="0 0 300 140" class="lv-grid"><ellipse cx="150" cy="26" rx="50" ry="13" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/><path d="M100,26 L100,112 A50,13 0 0,0 200,112 L200,26" fill="#cfe0fb" stroke="' + INK + '" stroke-width="2"/><text x="150" y="76" text-anchor="middle" font-size="14" font-weight="800" fill="' + INK + '">円柱</text></svg>';
  }
  L.solid = { goal: '角柱と円柱（展開図・面の数）', light: true, slides: [
    { t: 'scene', h: '三角柱を見よう', steps: [
      { fig: box(prism3()), say: '向かい合う2つの<b>底面</b>は三角形（点線は見えない所）。まわりの<b>側面</b>は長方形' },
      { fig: box(prism3('底面 2 ＋ 側面 3 ＝ 5')), say: '面の数：底面2つ ＋ 側面3つ（三角形の辺の数）＝ <b>5</b>' },
      { fig: box(prism3('3 ＋ 3 ＋ 3 ＝ 9')), say: '辺の数：三角形の辺 3本 ＋ 3本、2つをつなぐ辺 3本 ＝ <b>9</b>' },
      { fig: box(prism3('3 ＋ 3 ＝ 6')), say: '頂点（かど）の数：三角形のかど 3こ ＋ 3こ ＝ <b>6</b>' }
    ], chk: ['2+3==5', '3+3+3==9', '3+3==6'] },
    { t: 'scene', h: '四角柱でも同じ数え方', steps: [
      { fig: box(col(['面：2 ＋ 4 ＝ 6', '辺：4 ＋ 4 ＋ 4 ＝ 12', '頂点：4 ＋ 4 ＝ 8'], -1)), say: '底面が四角形なら、4 を使って数える。<b>立方体・直方体</b>も四角柱のなかま' }
    ], chk: ['2+4==6', '4+4+4==12', '4+4==8'] },
    { t: 'scene', h: '円柱をひらくと', steps: [
      { fig: box(cyl1()), say: '円柱を、紙のようにひらいてみる' },
      { fig: box(cylnet()), say: '上下の<b>円</b>2まいと、側面の<b>長方形</b>1まい' },
      { fig: box(col(['半径 3cm なら', '横 ＝ 3 × 2 × 3.14 ＝ 18.84cm'], 1)), say: '長方形の横は、底面の<b>円周</b>と同じ長さ（円周 ＝ 直径 × 3.14）' }
    ], chk: ["3*2*F('3.14')==F('18.84')"] },
    { t: 'scene', h: '体積', steps: [
      { fig: box(col(['底面積 12cm²、高さ 5cm', '12 × 5 ＝ 60cm³'], 1)), say: '角柱・円柱は、底面と同じ形を高さの分だけ積んだ形。体積 ＝ <b>底面積 × 高さ</b>' }
    ], chk: ['12*5==60'] },
    { t: 'sum', h: 'これだけ', items: ['○角柱：面 ○＋2、辺 ○×3、頂点 ○×2', '円柱の展開図：側面の長方形の横 ＝ 底面の円周', '角柱・円柱の体積 ＝ 底面積 × 高さ'] },
    { t: 'guess', h: '自分でやってみよう', q: '六角柱の面の数は？', o: ['8', '6', '12'], a: 0, why: '底面 2つ ＋ 側面 6つ ＝ <b>8</b>（12 は頂点の数）', chk: ['2+6==8', '6*2==12'] },
    { t: 'ok' }
  ] };
  L.data_rep = { goal: 'データの見方（中央値・最頻値）', light: true, slides: [
    { t: 'scene', h: '中央値：ならべてまん中', steps: [
      { fig: box(col(['6, 4, 0, 4, 5'], -1)), say: '5試合の得点。<b>まん中</b>の値を見つけたい' },
      { fig: box(col(['6, 4, 0, 4, 5', '↓ 小さい順', '0, 4, 4, 5, 6'], 2)), say: 'まず<b>小さい順</b>にならべかえる' },
      { fig: box(col(['0, 4, [4], 5, 6', '中央値 ＝ 4'], 1)), say: '5こなので、まん中は3番目。この 4 が<b>中央値</b>' }
    ], chk: ['sorted([6,4,0,4,5])==[0,4,4,5,6]', 'sorted([6,4,0,4,5])[2]==4'] },
    { t: 'scene', h: '中央値：こ数が偶数のとき', steps: [
      { fig: box(col(['3, 8, 5, 6', '↓ 小さい順', '3, 5, 6, 8'], 2)), say: '4人の回数。小さい順にならべると、まん中が<b>2つ</b>（5 と 6）' },
      { fig: box(col(['(5 ＋ 6) ÷ 2 ＝ 5.5', '中央値 ＝ 5.5'], 1)), say: 'まん中2つの<b>平均</b>が中央値 → <b>5.5</b>' }
    ], chk: ['sorted([3,8,5,6])==[3,5,6,8]', "F(5+6,2)==F('5.5')"] },
    { t: 'scene', h: '最頻値：いちばん多く出てくる値', steps: [
      { fig: box(col(['0, 4, 4, 5, 6'], -1)), say: 'さっきの5試合の得点。いちばん多く出てくる値は？' },
      { fig: box(col(['0, 4, 4, 5, 6', '4 が 2回、ほかは 1回'], 1)), say: '4 が2回でいちばん多い → <b>最頻値</b>は 4' }
    ], chk: ['[0,4,4,5,6].count(4)==2', 'all([0,4,4,5,6].count(x)==1 for x in [0,5,6])'] },
    { t: 'sum', h: 'ことば', items: ['<b>中央値</b>：小さい順にならべたまん中（2つなら、その平均）', '<b>最頻値</b>：いちばん多く出てくる値'] },
    { t: 'guess', h: '自分でやってみよう', q: '6、1、8、9、6、9、6 の最頻値は？', o: ['6', '9', '7'], a: 0, why: '6 が3回、9 が2回 → いちばん多い <b>6</b>', chk: ['[6,1,8,9,6,9,6].count(6)==3', '[6,1,8,9,6,9,6].count(9)==2'] },
    { t: 'ok' }
  ] };
  L.scale = { goal: '拡大図・縮図・縮尺', light: true, slides: [
    { t: 'scene', h: '拡大図と縮図', steps: [
      { fig: box('<svg viewBox="0 0 300 120" class="lv-grid"><rect x="20" y="60" width="40" height="30" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="2"/><text x="40" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="' + INK + '">もと</text><rect x="130" y="10" width="120" height="90" fill="' + GRN + '" stroke="' + INK + '" stroke-width="2"/><text x="190" y="60" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">3倍の拡大図</text></svg>'), say: 'すべての辺を<b>同じ倍率</b>でのばした図が<b>拡大図</b>（角の大きさは同じ）' },
      { fig: box(col(['もとの辺 4cm', '3倍の拡大図 → 4 × 3 ＝ 12cm', '1/2 の縮図 → 4 ÷ 2 ＝ 2cm'], -1)), say: 'ちぢめた図は<b>縮図</b>。1/2 の縮図なら、辺はみんな半分' }
    ], chk: ['40*3==120 and 30*3==90', '4*3==12', '4/2==2'] },
    { t: 'scene', h: '縮尺：地図から本当の長さ', steps: [
      { fig: box(col(['縮尺 1：1000', '地図の 1cm → 本当は 1000cm'], 1)), say: '地図は縮図。<b>縮尺</b>＝本当の長さを何分の1にしたか' },
      { fig: box(col(['地図で 11cm', '11 × 1000 ＝ 11000cm'], 1)), say: '本当の長さ ＝ 地図の長さ × 1000' },
      { fig: box(col(['100cm ＝ 1m', '11000cm ＝ 110m'], 1)), say: 'cm を m にするには <b>÷ 100</b> → <b>110m</b>' }
    ], chk: ['11*1000==11000', '11000//100==110'] },
    { t: 'scene', h: '反対に：本当の長さから地図', steps: [
      { fig: box(col(['1km ＝ 1000m ＝ 100000cm'], 0)), say: 'まず<b>単位を cm にそろえる</b>：1km は 100000cm' },
      { fig: box(col(['2km ＝ 200000cm', '縮尺 1：10000 → 200000 ÷ 10000 ＝ 20cm'], 1)), say: '縮尺の数でわる → 地図では <b>20cm</b>' }
    ], chk: ['1000*100==100000', '2*100000==200000', '200000//10000==20'] },
    { t: 'sum', h: 'これだけ', items: ['拡大図・縮図：辺はすべて同じ倍率、角は同じ', '地図 → 本当：× 縮尺の数、本当 → 地図：÷ 縮尺の数', '単位をそろえる（1m ＝ 100cm、1km ＝ 100000cm）'] },
    { t: 'guess', h: '自分でやってみよう', q: '実際のきょり 5km は、縮尺 1：50000 の地図では何cm？', o: ['10cm', '1cm', '100cm'], a: 0, why: '5km ＝ 500000cm。500000 ÷ 50000 ＝ <b>10cm</b>', chk: ['5*1000*100==500000', '500000//50000==10'] },
    { t: 'ok' }
  ] };


  // ===== 7回目（v58）：対称・いろいろな面積・比の利用・場合の数・v50/51 の新単元 =====
  function tree3() { // 樹形図（A・B・C のならべ方）
    var L1 = ['A', 'B', 'C'], h = '<svg viewBox="0 0 300 150" class="lv-grid">';
    L1.forEach(function (a, i) { var y = 25 + i * 50, rest = L1.filter(function (x) { return x !== a; });
      h += '<text x="30" y="' + (y + 5) + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + BLUE + '">' + a + '</text>';
      rest.forEach(function (b, j) { var y2 = y - 12 + j * 24, c = rest.filter(function (x) { return x !== b; })[0];
        h += '<line x1="40" y1="' + y + '" x2="110" y2="' + y2 + '" stroke="' + INK + '" stroke-width="1.5"/><text x="120" y="' + (y2 + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + INK + '">' + b + '</text><line x1="130" y1="' + y2 + '" x2="190" y2="' + y2 + '" stroke="' + INK + '" stroke-width="1.5"/><text x="200" y="' + (y2 + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + INK + '">' + c + '</text><text x="255" y="' + (y2 + 5) + '" text-anchor="middle" font-size="12" fill="' + RED + '">' + a + b + c + '</text>'; }); });
    return h + '</svg>';
  }
  L.symmetry = { goal: '線対称・点対称', light: true, slides: [
    { t: 'scene', h: '線対称：折ると重なる', steps: [
      { fig: box(shp([[90, 130], [210, 130], [150, 25]], dash(150, 15, 150, 140), [[150, 148, '対称の軸', RED]])), say: '<b>線対称</b>：1本の線（<b>対称の軸</b>）で<b>折る</b>と、ぴったり重なる' },
      { fig: box(shp([[90, 130], [210, 130], [150, 25]], dash(150, 15, 150, 140), [[150, 18, 'A'], [80, 140, 'B'], [222, 140, 'C'], [105, 80, '5cm', BLUE], [196, 80, '5cm', BLUE]])), say: '折ると 辺AB と 辺AC が重なる。重なる辺（<b>対応する辺</b>）は同じ長さ' }
    ], chk: [] },
    { t: 'scene', h: '対称の軸は何本？', steps: [
      { fig: box(shp([[100, 25], [200, 25], [200, 125], [100, 125]], dash(150, 15, 150, 135) + dash(90, 75, 210, 75) + dash(95, 20, 205, 130) + dash(205, 20, 95, 130))), say: '正方形は、たて・よこ・ななめ2本で <b>4本</b>' },
      { fig: box(shp([[70, 40], [230, 40], [230, 110], [70, 110]], dash(150, 30, 150, 120) + dash(60, 75, 240, 75))), say: '長方形は <b>2本</b>（ななめに折ると、はみ出して重ならない）' },
      { fig: box(shp([[150, 12], [225, 75], [150, 138], [75, 75]], dash(150, 5, 150, 145) + dash(65, 75, 235, 75))), say: 'ひし形は、対角線で折って <b>2本</b>' },
      { fig: box(col(['正三角形 3本、正方形 4本', '正五角形 5本、正六角形 6本'], -1)), say: '<b>正多角形</b>の軸の数は、<b>辺の数と同じ</b>' }
    ], chk: ['3==3 and 4==4'] },
    { t: 'scene', h: '点対称：180° 回すと重なる', steps: [
      { fig: box(shp([[60, 120], [200, 120], [240, 40], [100, 40]], '<circle cx="150" cy="80" r="5" fill="' + RED + '"/>', [[150, 100, 'O', RED]])), say: '<b>点対称</b>：1つの点（<b>対称の中心 O</b>）のまわりに <b>180° 回す</b>と重なる' },
      { fig: box(shp([[60, 120], [200, 120], [240, 40], [100, 40]], '<circle cx="150" cy="80" r="5" fill="' + RED + '"/>', [[150, 100, 'O', RED]])), say: '平行四辺形は点対称。でも、どこで折っても重ならないので<b>線対称ではない</b>（軸は 0本）' },
      { fig: box(shp([[60, 120], [200, 120], [240, 40], [100, 40]], '<line x1="60" y1="120" x2="240" y2="40" stroke="' + RED + '" stroke-width="3"/><circle cx="150" cy="80" r="5" fill="' + RED + '"/>', [[48, 138, 'A', RED], [252, 36, 'B', RED], [150, 104, 'O', RED]])), say: '回して重なる点（<b>対応する点</b>）A と B を結ぶと、線は <b>O を通る</b>。OA と OB は同じ長さ' },
      { fig: box(col(['OA ＝ 9cm なら OB も 9cm', 'AB ＝ 9 × 2 ＝ 18cm'], 1)), say: 'だから AB は OA の <b>2倍</b>' }
    ], chk: ['(60+240)/2==150 and (120+40)/2==80', '9*2==18'] },
    { t: 'sum', h: 'これだけ', items: ['線対称：折って重なる。対応する辺・角は等しい', '軸の数：正方形 4、長方形 2、ひし形 2、正○角形 ○本、平行四辺形 0', '点対称：180° 回して重なる。対応する点を結ぶ線は O を通る'] },
    { t: 'guess', h: '自分でやってみよう', q: '正八角形の対称の軸は何本？', o: ['8本', '4本', '16本'], a: 0, why: '正多角形の軸の数は辺の数と同じ → <b>8本</b>', chk: ['8==8'] },
    { t: 'ok' }
  ] };
  L.area_circle2 = { goal: 'いろいろな面積（半円・円の一部）', light: true, slides: [
    { t: 'scene', h: '円の何分の1？', steps: [
      { fig: box(sector(180, '半円 ＝ 円の 1/2')), say: '半径 10cm の<b>半円</b> → 円の面積の<b>半分</b>' },
      { fig: box(col(['10 × 10 × 3.14 ＝ 314', '314 ÷ 2 ＝ 157cm²'], 1)), say: '円全体を出してから ÷ 2 → <b>157cm²</b>' },
      { fig: box(sector(90, '中心角 90° ＝ 円の 1/4')), say: '中心角 90° なら円の <b>4分の1</b>：314 ÷ 4 ＝ <b>78.5cm²</b>' }
    ], chk: ["10*10*F('3.14')==314", '314/2==157', "F(314,4)==F('78.5')", 'F(90,360)==F(1,4)'] },
    { t: 'scene', h: '半円のまわりの長さ', steps: [
      { fig: box('<svg viewBox="0 0 300 140" class="lv-grid"><path d="M90,105 A60,60 0 0,1 210,105" fill="rgba(47,111,214,.15)" stroke="' + RED + '" stroke-width="5"/><line x1="90" y1="105" x2="210" y2="105" stroke="' + BLUE + '" stroke-width="5"/><text x="150" y="35" text-anchor="middle" font-size="14" font-weight="800" fill="' + RED + '">曲がった所</text><text x="150" y="128" text-anchor="middle" font-size="14" font-weight="800" fill="' + BLUE + '">まっすぐな所（直径）</text></svg>'), say: 'まわり ＝ <b>曲がった所</b>（円周の半分）＋ <b>まっすぐな所</b>（直径）' },
      { fig: box(col(['直径 10cm なら', '曲がった所：10 × 3.14 ÷ 2 ＝ 15.7', '15.7 ＋ 10 ＝ 25.7cm'], 2)), say: 'まっすぐな所を<b>たしわすれない</b> → <b>25.7cm</b>' }
    ], chk: ["10*F('3.14')/2==F('15.7')", "F('15.7')+10==F('25.7')"] },
    { t: 'scene', h: '色のついた部分の面積', steps: [
      { fig: box('<svg viewBox="0 0 300 140" class="lv-grid"><rect x="95" y="15" width="110" height="110" fill="#f9d2df" stroke="' + INK + '" stroke-width="3"/><circle cx="150" cy="70" r="55" fill="#f3f0e6" stroke="' + INK + '" stroke-width="3"/><line x1="95" y1="70" x2="205" y2="70" stroke="' + BLUE + '" stroke-width="2" stroke-dasharray="5 4"/><text x="150" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="' + BLUE + '">直径 ＝ 1辺</text></svg>'), say: '正方形にぴったり入る円。<b>円の外側</b>（色の所）の面積は？ 円の直径は、正方形の1辺と同じ' },
      { fig: box(col(['1辺 10cm の正方形：10 × 10 ＝ 100', '円（半径 5cm）：5 × 5 × 3.14 ＝ 78.5', '100 − 78.5 ＝ 21.5cm²'], 2)), say: '<b>大きい形 − 小さい形</b> → <b>21.5cm²</b>' }
    ], chk: ['10*10==100', "5*5*F('3.14')==F('78.5')", "100-F('78.5')==F('21.5')"] },
    { t: 'sum', h: 'これだけ', items: ['半円 ＝ 円 ÷ 2、4分の1の円 ＝ 円 ÷ 4', '半円のまわり ＝ 円周 ÷ 2 ＋ 直径', '色のついた部分 ＝ 大きい形 − 小さい形'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sector(180, '直径 4cm')), q: '直径 4cm の半円のまわりの長さは？', o: ['10.28cm', '6.28cm', '12.56cm'], a: 0, why: '円周 4 × 3.14 ＝ 12.56、÷ 2 ＝ 6.28、＋ 直径 4 ＝ <b>10.28cm</b>（6.28 は直径をたしわすれ）', chk: ["4*F('3.14')==F('12.56')", "F('12.56')/2==F('6.28')", "F('6.28')+4==F('10.28')"] },
    { t: 'ok' }
  ] };
  L.ratio_use = { goal: '比の利用（比で分ける）', light: true, slides: [
    { t: 'scene', h: '全体を「何こ分」に分ける', steps: [
      { fig: box(bar(4, [RED, BLUE, BLUE, BLUE]), 'A 1 : B 3'), say: '640円を A と B で 1 : 3 に分ける。全体は 1 ＋ 3 ＝ <b>4こ分</b>' },
      { fig: box(bar(4, [RED, BLUE, BLUE, BLUE], { pop: [0] }), '1こ分 ＝ 640 ÷ 4 ＝ 160円'), say: '1こ分 ＝ 640 ÷ 4 ＝ <b>160円</b>' },
      { fig: box(col(['A ＝ 160 × 1 ＝ 160円', 'B ＝ 160 × 3 ＝ 480円'], -1)), say: 'たしかめ：160 ＋ 480 ＝ 640' }
    ], chk: ['640//4==160', '160*3==480', '160+480==640'] },
    { t: 'sum', h: 'これだけ', items: ['比の数をたして「全体は何こ分」', '1こ分 ＝ 全体 ÷ こ数', 'ほしい方の比の数をかける'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(bar(5, [RED, RED, BLUE, BLUE, BLUE]), '2 : 3'), q: '50こを 2 : 3 に分けると、多い方は何こ？', o: ['30こ', '20こ', '25こ'], a: 0, why: '全体 5こ分、1こ分 ＝ 10。多い方 ＝ 10 × 3 ＝ <b>30こ</b>', chk: ['50//5==10', '10*3==30', '10*2==20'] },
    { t: 'ok' }
  ] };
  function k4() { // 4チームの総当たり（線1本＝1試合）
    var P = { A: [80, 28], B: [220, 28], C: [220, 118], D: [80, 118] }, K = ['A', 'B', 'C', 'D'], h = '<svg viewBox="0 0 300 150" class="lv-grid">';
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) h += '<line x1="' + P[K[i]][0] + '" y1="' + P[K[i]][1] + '" x2="' + P[K[j]][0] + '" y2="' + P[K[j]][1] + '" stroke="' + RED + '" stroke-width="3"/>';
    K.forEach(function (k) { h += '<circle cx="' + P[k][0] + '" cy="' + P[k][1] + '" r="14" fill="' + BLUE + '"/><text x="' + P[k][0] + '" y="' + (P[k][1] + 6) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">' + k + '</text>'; });
    return h + '<text x="150" y="146" text-anchor="middle" font-size="13" font-weight="800" fill="' + RED + '">線 6本 ＝ 6試合</text></svg>';
  }
  L.case_ = { goal: '場合の数', light: true, slides: [
    { t: 'scene', h: 'ならび方：樹形図でもれなく数える', steps: [
      { fig: box(tree3()), say: 'A・B・C の3人が1列にならぶ。1番目を決めて、枝分かれさせる（<b>樹形図</b>）' },
      { fig: box(col(['1番目 3通り', '2番目 のこり 2通り', '3番目 のこり 1通り'], -1)), say: '1番目は3人のだれか。2番目はのこりの2人、3番目はのこりの1人' },
      { fig: box(col(['3 × 2 × 1 ＝ 6通り'], 0)), say: '枝の数は<b>かけ算</b>で出せる → <b>6通り</b>' }
    ], chk: ['3*2*1==6'] },
    { t: 'scene', h: '代表と副代表（順番がある）', steps: [
      { fig: box(col(['4人（A・B・C・D）から', '代表 4通り × 副代表 のこり 3通り', '＝ 12通り'], 2)), say: '代表を決めたら、副代表はのこりの3人から → 4 × 3 ＝ <b>12通り</b>' }
    ], chk: ['4*3==12'] },
    { t: 'scene', h: '試合の数（順番がない）', steps: [
      { fig: box(col(['A対B と B対A は', '同じ1試合'], 1)), say: '試合は、どちらが先でも<b>同じ試合</b>' },
      { fig: box(col(['4チーム：4 × 3 ＝ 12', '同じ試合を2回ずつ数えている', '12 ÷ 2 ＝ 6試合'], 2)), say: 'ならべ方と同じに数えると、1試合を<b>2回</b>数えてしまう → <b>÷ 2</b>' },
      { fig: box(k4()), say: '図にすると、線は <b>6本</b>。6試合で合っている' }
    ], chk: ['4*3==12', '12//2==6', 'len([(i,j) for i in range(4) for j in range(i+1,4)])==6'] },
    { t: 'sum', h: 'これだけ', items: ['ならび方：のこりの数をかけていく（3人なら 3 × 2 × 1）', '代表と副代表：順番があるので、かけるだけ', '試合（順番がない）：かけてから <b>÷ 2</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '5チームが、どのチームとも1回ずつ試合。全部で何試合？', o: ['10試合', '20試合', '25試合'], a: 0, why: '5 × 4 ＝ 20、A対B と B対A は同じ試合なので ÷ 2 → <b>10試合</b>', chk: ['5*4==20', '5*4//2==10', 'len([(i,j) for i in range(5) for j in range(i+1,5)])==10'] },
    { t: 'ok' }
  ] };
  L.even_odd = { goal: '偶数と奇数', light: true, slides: [
    { t: 'scene', h: '2人ずつペアにすると？', steps: [
      { fig: box(grp(10, 2)), say: '10人：2人ずつペアにすると、<b>あまりなし</b> → 10 は<b>偶数</b>' },
      { fig: box(grp(11, 2)), say: '11人：1人<b>あまる</b> → 11 は<b>奇数</b>' },
      { fig: box(col(['一の位が 0・2・4・6・8 → 偶数', '一の位が 1・3・5・7・9 → 奇数'], -1)), say: '見分け方は<b>一の位</b>だけ見ればいい' }
    ], chk: ['10%2==0', '11%2==1'] },
    { t: 'sum', h: 'これだけ', items: ['<b>偶数</b>：2でわり切れる整数（0 も偶数）', '<b>奇数</b>：2でわり切れない整数', '「〜から〜まで」は両はしもふくめて数える'], chk: ['0%2==0'] },
    { t: 'guess', h: '自分でやってみよう', q: '20 から 30 までの整数のうち、偶数はいくつ？', o: ['6こ', '5こ', '11こ'], a: 0, why: '20, 22, 24, 26, 28, 30 → <b>6こ</b>（両はしも入る）', chk: ['len([x for x in range(20,31) if x%2==0])==6'] },
    { t: 'ok' }
  ] };
  L.oku_cho = { goal: '大きな数（億・兆）', light: true, slides: [
    { t: 'scene', h: '4けたごとに名前が変わる', steps: [
      { fig: box(col(['1 0000', '万'], -1)), say: '1万 ＝ 10000（0が4こ）' },
      { fig: box(col(['1 0000 0000', '億'], -1)), say: '1億 ＝ 1万 × 1万（0が<b>8こ</b>）' },
      { fig: box(col(['1 0000 0000 0000', '兆'], -1)), say: '1兆 ＝ 1億 × 1万（0が<b>12こ</b>）' }
    ], chk: ['10**4*10**4==10**8', '10**8*10**4==10**12'] },
    { t: 'sum', h: 'これだけ', items: ['一・十・百・千 → <b>万</b> → <b>億</b> → <b>兆</b>（4けたごと）', '1兆 ＝ 1億の 10000倍', '10倍すると位が1つ上がる'] },
    { t: 'guess', h: '自分でやってみよう', q: '3兆は1億の何倍？', o: ['30000倍', '3000倍', '300倍'], a: 0, why: '1兆 ＝ 1億 × 10000 → 3兆 ＝ 1億 × <b>30000</b>', chk: ['3*10**12//10**8==30000'] },
    { t: 'ok' }
  ] };
  L.mitsumori = { goal: '見積り・およその面積', light: true, slides: [
    { t: 'scene', h: '百の位までのがい数にしてから計算', steps: [
      { fig: box(nl2(400, 500, 438, ['400', '450', '500', '438'])), say: '438 を<b>百の位まで</b>のがい数に：400 と 500 のどちらに近い？ → <b>400</b>' },
      { fig: box(nl2(200, 300, 271, ['200', '250', '300', '271'])), say: '271 → <b>300</b>（250 より右）' },
      { fig: box(col(['438 ＋ 271 は、だいたい', '400 ＋ 300 ＝ 700'], 1)), say: '先にがい数にすると、暗算でもすぐ出せる' }
    ], chk: ['round(438,-2)==400', 'round(271,-2)==300', '400+300==700'] },
    { t: 'scene', h: '上から1けたのがい数', steps: [
      { fig: box(col(['48 → 上から2けた目の 8 を四捨五入', '→ 50'], 1)), say: '<b>上から1けた</b>のがい数：上から<b>2けた目</b>を四捨五入する' },
      { fig: box(col(['312 → 上から2けた目の 1 を四捨五入', '→ 300'], 1)), say: '312 は 2けた目が 1 なので切りすて → <b>300</b>' },
      { fig: box(col(['48 × 312 は、だいたい', '50 × 300 ＝ 15000'], 1)), say: 'だいたい <b>15000</b>（きちんと計算すると 14976）' }
    ], chk: ['round(48,-1)==50', 'round(312,-2)==300', '50*300==15000', '48*312==14976'] },
    { t: 'scene', h: 'およその面積', steps: [
      { fig: box(shp([[50, 120], [250, 125], [155, 25]], dash(155, 25, 155, 122), [[150, 145, '底辺 約60m'], [118, 92, '高さ 約40m', RED]])), say: 'ほぼ三角形の畑 → <b>三角形とみる</b>：60 × 40 ÷ 2 ＝ およそ <b>1200m²</b>' },
      { fig: box(col(['ほぼ長方形の池：たて 約40m、横 約50m', '40 × 50 ＝ およそ 2000m²'], 1)), say: 'ほぼ長方形なら<b>長方形とみる</b>。公式はふつうの面積と同じ' }
    ], chk: ['60*40//2==1200', '40*50==2000'] },
    { t: 'sum', h: 'これだけ', items: ['見積り：それぞれを先にがい数にしてから計算', '上から1けた：上から2けた目を四捨五入', 'およその面積：長方形・三角形とみて、ふつうの公式で'] },
    { t: 'guess', h: '自分でやってみよう', q: '62 × 487 を上から1けたのがい数で見積もると？', o: ['30000', '24000', '30194'], a: 0, why: '62 → 60、487 → 500、60 × 500 ＝ <b>30000</b>（30194 はきちんと計算した答え。24000 は 487 を 400 にしたまちがい）', chk: ['round(62,-1)==60', 'round(487,-2)==500', '60*500==30000', '62*487==30194', '60*400==24000'] },
    { t: 'ok' }
  ] };
  L.buai = { goal: '歩合（割・分）', light: true, slides: [
    { t: 'scene', h: '10本中3本 ＝ 3割', steps: [
      { fig: box(balls(10, 3, GRN), '10本中 3本 成功'), say: 'シュート10本中3本 → 割合 0.3 ＝ <b>3割</b>' },
      { fig: box(col(['1割 ＝ 0.1 ＝ 10%', '1分 ＝ 0.01 ＝ 1%'], -1)), say: '<b>割</b>は 0.1、<b>分</b>は 0.01' },
      { fig: box(bar(10, [null, null, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE]), '2割引き → 8割をはらう'), say: '2000円の 2割引き → 2000 × 0.8 ＝ <b>1600円</b>' }
    ], chk: ["F(3,10)==F('0.3')", "2000*F('0.8')==1600"] },
    { t: 'sum', h: 'これだけ', items: ['1割 ＝ 0.1 ＝ 10%、1分 ＝ 0.01 ＝ 1%', '3割5分 ＝ 35%', '○割引き → (10 − ○) 割をはらう'], chk: ['3*10+5==35'] },
    { t: 'guess', h: '自分でやってみよう', q: '定価 3000円 の 3割引きは何円？', o: ['2100円', '900円', '2970円'], a: 0, why: '7割をはらう：3000 × 0.7 ＝ <b>2100円</b>（900円は安くなる分）', chk: ["3000*F('0.7')==2100", "3000*F('0.3')==900"] },
    { t: 'ok' }
  ] };


  function lgL(ts, mark) { // 折れ線グラフ（明るい授業用）
    var w = 60, lo = Math.min.apply(null, ts) - 2, hi = Math.max.apply(null, ts) + 2, Y = function (t) { return 120 - (t - lo) / (hi - lo) * 95; }, b = '<svg viewBox="0 0 300 150" class="lv-grid"><line x1="20" y1="125" x2="290" y2="125" stroke="' + INK + '" stroke-width="2"/>';
    b += '<polyline points="' + ts.map(function (t, i) { return (40 + i * w) + ',' + Y(t); }).join(' ') + '" fill="none" stroke="' + BLUE + '" stroke-width="3"/>';
    if (mark != null) b += '<line x1="' + (40 + mark * w) + '" y1="' + Y(ts[mark]) + '" x2="' + (40 + (mark + 1) * w) + '" y2="' + Y(ts[mark + 1]) + '" stroke="' + RED + '" stroke-width="6"/>';
    ts.forEach(function (t, i) { b += '<circle cx="' + (40 + i * w) + '" cy="' + Y(t) + '" r="5" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1.5"/><text x="' + (40 + i * w) + '" y="' + (Y(t) - 10) + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + INK + '">' + t + 'cm</text><text x="' + (40 + i * w) + '" y="142" text-anchor="middle" font-size="12" fill="' + INK + '">' + (i + 1) + '週目</text>'; });
    return b + '</svg>';
  }
  function posL(pts) { // 方眼（明るい授業用）
    var u = 28, o = 30, b = '<svg viewBox="0 0 300 180" class="lv-grid">', i;
    for (i = 0; i <= 8; i++) b += '<line x1="' + (o + i * u) + '" y1="10" x2="' + (o + i * u) + '" y2="150" stroke="#b9c3dc" stroke-width="1"/><text x="' + (o + i * u) + '" y="168" text-anchor="middle" font-size="12" fill="' + INK + '">' + i + '</text>';
    for (i = 0; i <= 5; i++) b += '<line x1="' + o + '" y1="' + (150 - i * u) + '" x2="' + (o + 8 * u) + '" y2="' + (150 - i * u) + '" stroke="#b9c3dc" stroke-width="1"/><text x="' + (o - 12) + '" y="' + (154 - i * u) + '" text-anchor="middle" font-size="12" fill="' + INK + '">' + i + '</text>';
    pts.forEach(function (p) { var x = o + p[1] * u, y = 150 - p[2] * u; if (p[3]) b += '<path d="M' + o + ',150 L' + x + ',150 L' + x + ',' + y + '" fill="none" stroke="' + RED + '" stroke-width="3"/>'; b += '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1.5"/><text x="' + (x + 10) + '" y="' + (y - 8) + '" font-size="15" font-weight="800" fill="' + INK + '">' + p[0] + '</text>'; });
    return b + '<circle cx="' + o + '" cy="150" r="5" fill="' + BLUE + '"/></svg>';
  }
  L.line_graph = { goal: '折れ線グラフ', light: true, slides: [
    { t: 'scene', h: '変わり方を見るグラフ', steps: [
      { fig: box(lgL([4, 9, 11, 12])), say: '毎週はかったヒマワリの高さ。点を線でつなぐと<b>変わり方</b>が見える' },
      { fig: box(lgL([4, 9, 11, 12], 0)), say: '1→2週目：9 − 4 ＝ <b>5cm</b>。線のかたむきが<b>いちばん急</b>' },
      { fig: box(lgL([4, 9, 11, 12], 2)), say: '3→4週目：12 − 11 ＝ 1cm。かたむきが<b>ゆるい</b>＝のび方が小さい' }
    ], chk: ['9-4==5', '11-9==2', '12-11==1'] },
    { t: 'sum', h: '読み方', items: ['横じく（週）とたてじく（高さ）を見る', '変わった量 ＝ 点と点の<b>ちがい</b>（ひき算）', '<b>かたむきが急</b>なほど変わり方が大きい（いちばん高い点ではない）'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(lgL([5, 8, 12, 19])), q: '3週目から4週目で何cmのびた？', o: ['7cm', '19cm', '31cm'], a: 0, why: '19 − 12 ＝ <b>7cm</b>', chk: ['19-12==7', '19+12==31'] },
    { t: 'ok' }
  ] };
  L.position = { goal: 'ものの位置の表し方', light: true, slides: [
    { t: 'scene', h: '横に何目もり、たてに何目もり', steps: [
      { fig: box(posL([['ア', 4, 3]])), say: '左下の青い点を<b>もとの点</b>にする' },
      { fig: box(posL([['ア', 4, 3, 1]])), say: '右へ <b>4</b>、上へ <b>3</b> → アの位置は（横 4、たて 3）' },
      { fig: box(col(['空間なら', '（横 ○、たて ○、高さ ○）'], 1)), say: '空間では<b>3つの数</b>で表す' }
    ] },
    { t: 'sum', h: 'これだけ', items: ['もとにする点を決める', '<b>横が先、たてがあと</b>', '空間では 横・たて・高さ の3つ'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(posL([['イ', 2, 5]])), q: 'イの位置は？', o: ['（横 2、たて 5）', '（横 5、たて 2）', '（横 7、たて 0）'], a: 0, why: '右へ2、上へ5 → <b>（横 2、たて 5）</b>（横とたてを逆にしない）' },
    { t: 'ok' }
  ] };
  L.dosu = { goal: '度数分布の表', light: true, slides: [
    { t: 'scene', h: '区間に分けて数える', steps: [
      { fig: box(col(['回数：3, 5, 8, 10, 12'], -1)), say: 'リフティングの回数がバラバラ' },
      { fig: box(nl2(5, 10, 8, ['5', '', '10', '8'])), say: '「5回<b>以上</b>10回<b>未満</b>」：5 は入る、10 は入らない → 5 と 8 の <b>2人</b>' },
      { fig: box(bars([1, 2, 2], null, 3)), say: '0〜5、5〜10、10〜15 回の区間ごとの人数を表やグラフにする' }
    ], chk: ['len([x for x in [3,5,8,10,12] if 5<=x<10])==2', '[len([x for x in [3,5,8,10,12] if a<=x<a+5]) for a in (0,5,10)]==[1,2,2]'] },
    { t: 'sum', h: 'ことば', items: ['<b>以上</b>：その数を<b>ふくむ</b>', '<b>未満</b>：その数を<b>ふくまない</b>', '区間ごとの人数の表 ＝ <b>度数分布表</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '回数 4, 10, 15, 15, 21 で、15回以上は何人？', o: ['3人', '2人', '1人'], a: 0, why: '15, 15, 21 → <b>3人</b>（15 も「以上」に入る）', chk: ['len([x for x in [4,10,15,15,21] if x>=15])==3'] },
    { t: 'ok' }
  ] };


  // ===== 理科・社会の計算の単元も図の授業に（v59）。事実は前の授業（jr3.js・lessons.js）と同じものだけを使う =====
  function lever(l, r) { // てこ：l/r = [目もり, ラベル, 色]
    var cx = 150, u = 20, h = '<svg viewBox="0 0 300 140" class="lv-grid"><polygon points="150,52 138,80 162,80" fill="' + INK + '"/><rect x="25" y="44" width="250" height="8" fill="' + CRUST + '" stroke="' + INK + '" stroke-width="1.5"/>';
    for (var i = -6; i <= 6; i++) h += '<line x1="' + (cx + i * u) + '" y1="44" x2="' + (cx + i * u) + '" y2="' + (i ? 36 : 30) + '" stroke="' + INK + '" stroke-width="1.5"/>' + (i ? '<text x="' + (cx + i * u) + '" y="30" text-anchor="middle" font-size="10" fill="' + INK + '">' + Math.abs(i) + '</text>' : '');
    [[-l[0], l[1], l[2] || BLUE], [r[0], r[1], r[2] || RED]].forEach(function (w) { var x = cx + w[0] * u; h += '<line x1="' + x + '" y1="52" x2="' + x + '" y2="92" stroke="' + INK + '" stroke-width="1.5"/><rect x="' + (x - 18) + '" y="92" width="36" height="26" rx="4" fill="' + w[2] + '" stroke="' + INK + '" stroke-width="2"/><text x="' + x + '" y="110" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">' + w[1] + '</text>'; });
    return h + '</svg>';
  }
  function springs(rows) { // ばね：rows = [[力, のび(cm)], …]、のびを横の長さで
    var h = '<svg viewBox="0 0 300 ' + (rows.length * 40 + 10) + '" class="lv-grid">';
    rows.forEach(function (r, i) { var y = 22 + i * 40, len = 60 + r[1] * 14, pts = '';
      for (var k = 0; k <= 12; k++) pts += (20 + len * k / 12).toFixed(1) + ',' + (y + (k % 2 ? -8 : 8) * (k && k < 12 ? 1 : 0)) + ' ';
      h += '<line x1="12" y1="' + (y - 14) + '" x2="12" y2="' + (y + 14) + '" stroke="' + INK + '" stroke-width="4"/><polyline points="' + pts + '" fill="none" stroke="' + BLUE + '" stroke-width="2.5"/><text x="' + (28 + len) + '" y="' + (y + 5) + '" font-size="13" font-weight="800" fill="' + RED + '">' + r[0] + 'N → のび ' + r[1] + 'cm</text>'; });
    return h + '</svg>';
  }
  function echo(sec) { // こだま：行って帰る
    return '<svg viewBox="0 0 300 110" class="lv-grid"><polygon points="230,95 265,20 300,95" fill="#9cc79a" stroke="' + INK + '" stroke-width="2"/><circle cx="25" cy="60" r="9" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="2"/><line x1="25" y1="69" x2="25" y2="95" stroke="' + INK + '" stroke-width="3"/>'
      + '<path d="M40,50 L235,50" stroke="' + BLUE + '" stroke-width="3" marker-end="url(#ea)"/><path d="M235,72 L40,72" stroke="' + RED + '" stroke-width="3" marker-end="url(#eb)"/><defs><marker id="ea" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="' + BLUE + '"/></marker><marker id="eb" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="' + RED + '"/></marker></defs>'
      + '<text x="135" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="' + BLUE + '">行き</text><text x="135" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="' + RED + '">帰り</text><text x="135" y="107" text-anchor="middle" font-size="12" fill="' + INK + '">' + (sec || '') + '</text></svg>';
  }
  function lon(marks) { // 経度の数直線（西経180〜東経180）：marks = [[経度(東＋・西−), ラベル, 色]]
    var X = function (d) { return 150 + d / 180 * 135; }, h = '<svg viewBox="0 0 300 80" class="lv-grid"><line x1="15" y1="40" x2="285" y2="40" stroke="' + INK + '" stroke-width="2"/>';
    [-180, -90, 0, 90, 180].forEach(function (d) { h += '<line x1="' + X(d) + '" y1="34" x2="' + X(d) + '" y2="46" stroke="' + INK + '" stroke-width="1.5"/><text x="' + X(d) + '" y="60" text-anchor="middle" font-size="10" fill="' + INK + '">' + (d < 0 ? '西経' + (-d) : d > 0 ? '東経' + d : '0度') + '</text>'; });
    marks.forEach(function (m) { h += '<circle cx="' + X(m[0]) + '" cy="40" r="6" fill="' + (m[2] || RED) + '"/><text x="' + X(m[0]) + '" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="' + (m[2] || RED) + '">' + m[1] + '</text>'; });
    return h + '</svg>';
  }
  L.sci_lever = { goal: 'てこのつり合い', light: true, slides: [
    { t: 'scene', h: 'シーソーがつり合うとき', steps: [
      { fig: box(lever([4, '30g'], [3, '?g'])), say: '左：30g を支点から 4目もり。右の 3目もり に何g でつり合う？' },
      { fig: box(col(['左：30 × 4 ＝ 120', '右：□ × 3 ＝ 120'], -1)), say: '<b>おもりの重さ × 支点からのきょり</b>が左右で同じならつり合う' },
      { fig: box(lever([4, '30g'], [3, '40g'])), say: '□ ＝ 120 ÷ 3 ＝ <b>40g</b>' }
    ], chk: ['30*4==120', '120//3==40', '30*4==40*3'] },
    { t: 'sum', h: 'これだけ', items: ['左の（重さ × きょり）＝ 右の（重さ × きょり）', '支点から<b>遠い</b>ほど、軽いおもりでつり合う'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(lever([6, '20g'], [4, '?g'])), q: '左：20g を 6目もり。右の 4目もり に何g？', o: ['30g', '20g', '24g'], a: 0, why: '20 × 6 ＝ 120、120 ÷ 4 ＝ <b>30g</b>', chk: ['20*6==30*4'] },
    { t: 'ok' }
  ] };
  L.sci_spring = { goal: 'ばねののびと力', light: true, slides: [
    { t: 'scene', h: '力が2倍なら、のびも2倍', steps: [
      { fig: box(springs([[1, 2]])), say: '1N の力で 2cm のびるばね' },
      { fig: box(springs([[1, 2], [2, 4], [3, 6]])), say: '2N なら 4cm、3N なら 6cm。のびは力に<b>比例</b>する' }
    ], chk: ['2*2==4', '2*3==6'] },
    { t: 'sum', h: 'これだけ', items: ['<b>ばねののびは、加えた力の大きさに比例</b>（力の単位は N）', '力が何倍か → のびも同じだけ何倍', '比例するのは<b>のび</b>（今の長さ − もとの長さ）'] },
    { t: 'guess', h: '自分でやってみよう', q: '2N で 5cm のびるばねを 6N で引くと？', o: ['15cm', '9cm', '30cm'], a: 0, why: '力が 6 ÷ 2 ＝ 3倍 → のびも 5 × 3 ＝ <b>15cm</b>', chk: ['6//2==3', '5*3==15'] },
    { t: 'ok' }
  ] };
  L.sci_sound = { goal: '音の速さ', light: true, slides: [
    { t: 'scene', h: 'こだまは「行って帰る」', steps: [
      { fig: box(echo('4秒後にこだま')), say: '山に向かって声を出すと、4秒後にこだまが聞こえた（音速 秒速340m）' },
      { fig: box(col(['340 × 4 ＝ 1360m', '（行き ＋ 帰り）'], 0)), say: '<b>きょり ＝ 速さ × 時間</b>。でもこれは<b>往復</b>の長さ' },
      { fig: box(col(['1360 ÷ 2 ＝ 680m'], 0)), say: '山までは半分 → <b>680m</b>' }
    ], chk: ['340*4==1360', '1360//2==680'] },
    { t: 'sum', h: 'これだけ', items: ['きょり ＝ 音の速さ × 時間', 'はね返る音（こだま・海の深さ）は<b>往復 → ÷ 2</b>', '花火やかみなりは片道（÷ 2 しない）'] },
    { t: 'guess', h: '自分でやってみよう', q: '花火が光って 3秒後に音が聞こえた（音速 秒速340m）。花火までは？', o: ['1020m', '510m', '113m'], a: 0, why: '片道なので 340 × 3 ＝ <b>1020m</b>（510 は ÷ 2 してしまった答え）', chk: ['340*3==1020', '1020//2==510'] },
    { t: 'ok' }
  ] };
  L.sci_density = { goal: '物質の密度', light: true, slides: [
    { t: 'scene', h: '1cm³ あたりの重さ', steps: [
      { fig: box(grid(5, 2, function () { return BLUE; }), '体積 10cm³（1マス ＝ 1cm³）、質量 27g'), say: '10cm³ で 27g の物体' },
      { fig: box(grid(5, 2, function (c, r) { return c === 0 && r === 0 ? RED : BLUE; }), '1cm³ あたり 27 ÷ 10 ＝ 2.7g'), say: '1cm³ あたりの質量 ＝ <b>密度</b> → 2.7g/cm³' }
    ], chk: ["F(27,10)==F('2.7')"] },
    { t: 'sum', h: 'これだけ', items: ['<b>密度 ＝ 質量 ÷ 体積</b>（g/cm³ の「/」は ÷）', '質量 ＝ 密度 × 体積', '体積 ＝ 質量 ÷ 密度'] },
    { t: 'guess', h: '自分でやってみよう', q: '体積 4cm³、質量 4.8g の物体の密度は？', o: ['1.2g/cm³', '0.83g/cm³', '19.2g/cm³'], a: 0, why: '4.8 ÷ 4 ＝ <b>1.2g/cm³</b>（体積 ÷ 質量 にしない）', chk: ["F('4.8')/4==F('1.2')", "F('4.8')*4==F('19.2')"] },
    { t: 'ok' }
  ] };
  L.sci_conc = { goal: '水溶液の濃度', light: true, slides: [
    { t: 'scene', h: '全体は「水 ＋ とけている物」', steps: [
      { fig: box(bar(10, [RED, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE]), '食塩 10g ＋ 水 90g'), say: '水 90g に食塩 10g をとかす' },
      { fig: box(bar(10, [RED, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE]), '食塩水 100g'), say: '食塩水の質量は 90 ＋ 10 ＝ <b>100g</b>' },
      { fig: box(col(['10 ÷ 100 × 100 ＝ 10%'], 0)), say: '<b>濃度 ＝ とけている物 ÷ 水溶液全体 × 100</b>' }
    ], chk: ['90+10==100', '10*100//100==10'] },
    { t: 'sum', h: 'これだけ', items: ['濃度(%) ＝ とけている物 ÷ <b>（水 ＋ とけている物）</b> × 100', 'とけている物 ＝ 水溶液 × 濃度', 'わる数は水だけではなく<b>全体</b>'] },
    { t: 'guess', h: '自分でやってみよう', q: '水 160g に食塩 40g をとかすと何%？', o: ['20%', '25%', '40%'], a: 0, why: '全体 200g。40 ÷ 200 × 100 ＝ <b>20%</b>（25% は水だけでわった答え）', chk: ['160+40==200', '40*100//200==20', '40*100//160==25'] },
    { t: 'ok' }
  ] };
  L.sci_quake = { goal: '地震の伝わり方', light: true, slides: [
    { t: 'scene', h: '速い波とおそい波', steps: [
      { fig: box(tape([[180, 'P波（速い）', BLUE]])), say: '初期微動を伝える <b>P波</b> は速い → 先にとどく' },
      { fig: box(tape([[110, 'S波（おそい）', RED]])), say: '主要動を伝える <b>S波</b> はおそい → あとからとどく' },
      { fig: box(col(['120km を 20秒', '120 ÷ 20 ＝ 秒速 6km'], 1)), say: '速さ ＝ <b>きょり ÷ 時間</b>' }
    ], chk: ['120//20==6'] },
    { t: 'sum', h: 'これだけ', items: ['初期微動 → <b>P波</b>（速い）、主要動 → <b>S波</b>（おそい）', '速さ ＝ きょり ÷ 時間、時間 ＝ きょり ÷ 速さ', '震源から遠いほど、初期微動の続く時間が長い'] },
    { t: 'guess', h: '自分でやってみよう', q: 'S波が秒速 4km。震源から 100km の地点には何秒後？', o: ['25秒後', '400秒後', '96秒後'], a: 0, why: '時間 ＝ 100 ÷ 4 ＝ <b>25秒</b>', chk: ['100//4==25', '100*4==400'] },
    { t: 'ok' }
  ] };
  L.soc_time = { goal: '時差', light: true, slides: [
    { t: 'scene', h: '経度15度で1時間', steps: [
      { fig: box(col(['地球は 24時間で 360度 回る', '360 ÷ 24 ＝ 15度'], 1)), say: '<b>経度15度で1時間</b>の時差' },
      { fig: box(lon([[135, '東経135度'], [0, '0度', BLUE]])), say: '日本の標準時は<b>東経135度</b>が基準。0度との差は 135度 → 135 ÷ 15 ＝ <b>9時間</b>' },
      { fig: box(lon([[135, '東経135'], [-75, '西経75', BLUE]])), say: '東経と西経は<b>0度をはさむ</b> → 135 ＋ 75 ＝ 210度 → 14時間' }
    ], chk: ['360//24==15', '135//15==9', '135+75==210', '210//15==14'] },
    { t: 'sum', h: 'これだけ', items: ['経度15度で1時間', '東経どうし・西経どうし → ひき算、東経と西経 → <b>たし算</b>', '東にある地点ほど時刻が進んでいる'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(lon([[135, '東経135'], [-120, '西経120', BLUE]])), q: '東経135度と西経120度の時差は？', o: ['17時間', '1時間', '255時間'], a: 0, why: '135 ＋ 120 ＝ 255度、255 ÷ 15 ＝ <b>17時間</b>', chk: ['135+120==255', '255//15==17', '(135-120)//15==1'] },
    { t: 'ok' }
  ] };


  // ===== 英語の文の形も図の授業に（v60）。きまりは前の授業（lessons.js・jr2.js）と同じものだけ =====
  var ROLE = { s: [BLUE, '#fff', 'だれが'], v: [RED, '#fff', '動詞'], b: [GOLD, INK, 'be動詞'], q: [GRN, '#fff', ''], x: ['#fff', INK, ''] };
  function sent(ws) { // 英文をことばのブロックで：ws = [[語, 役わり, 下の小さい字]]
    return '<div class="lv-sent">' + ws.map(function (w) { var r = ROLE[w[1] || 'x']; var lab = w[2] != null ? w[2] : r[2];
      return '<span class="ch"><b class="en" style="background:' + r[0] + ';color:' + r[1] + '">' + w[0] + '</b><small>' + (lab || '&nbsp;') + '</small></span>'; }).join('') + '</div>';
  }
  function chg(rows) { // 形のかわり方：rows = [[もと, かわった形, かわった所, ひとこと]]
    return '<div class="lv-chg">' + rows.map(function (r) { var i = r[1].length - r[2].length;
      return '<div><span class="en">' + r[0] + '</span><i>→</i><span class="en">' + r[1].slice(0, i) + '<u>' + r[2] + '</u></span><small>' + (r[3] || '') + '</small></div>'; }).join('') + '</div>';
  }
  L.en_3sg = { goal: '三単現の s', light: true, slides: [
    { t: 'scene', h: '主語で動詞がかわる', steps: [
      { fig: box(sent([['I', 's'], ['play', 'v'], ['soccer.']])), say: 'I のときは play のまま' },
      { fig: box(sent([['Ken', 's', '3人称・1人'], ['plays', 'v', 's がつく'], ['soccer.']])), say: '主語が <b>I・you 以外の1人・1つ</b>（3人称・単数）で<b>今</b>のこと → 動詞に <b>s</b>' },
      { fig: box(chg([['go', 'goes', 'es', 'o で終わる'], ['watch', 'watches', 'es', 'ch で終わる'], ['study', 'studies', 'ies', '子音字＋y']])), say: 's・x・ch・sh・o で終わる → <b>es</b>、子音字＋y → <b>ies</b>' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['3人称・単数（he・she・Ken など）＋今 → 動詞に s', 'es・ies になる形もある', '<span class="en">I</span> と <span class="en">you</span> には s はつかない'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sent([['She', 's'], ['( ? )', 'v'], ['English'], ['every day.']])), q: '（study）を正しい形に', o: ['studies', 'study', 'studys'], a: 0, why: 'She は3人称単数。study は子音字＋y なので <b>studies</b>' },
    { t: 'ok' }
  ] };
  L.en_plural = { goal: '名詞の複数形', light: true, slides: [
    { t: 'scene', h: '2つ以上は形がかわる', steps: [
      { fig: box(chg([['dog', 'dogs', 's', 'ふつう']])), say: 'ふつうは <b>s</b> をつける' },
      { fig: box(chg([['dog', 'dogs', 's', 'ふつう'], ['box', 'boxes', 'es', 's・x・ch・sh で終わる'], ['city', 'cities', 'ies', '子音字＋y']])), say: 's・x・ch・sh で終わる → <b>es</b>、子音字＋y → <b>y を i にして es</b>' },
      { fig: box(chg([['boy', 'boys', 's', 'y の前が母音（a・i・u・e・o）']])), say: 'y の前が <b>a・i・u・e・o</b> なら、そのまま s' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['ふつう → s', 's・x・ch・sh で終わる → es', '子音字＋y → ies（母音＋y はそのまま s）'] },
    { t: 'guess', h: '自分でやってみよう', q: '<span class="en">bus</span> の複数形は？', o: ['buses', 'buss', 'busies'], a: 0, why: 's で終わるので <b>es</b> → buses' },
    { t: 'ok' }
  ] };
  L.en_past = { goal: '過去形', light: true, slides: [
    { t: 'scene', h: '「〜した」は動詞の形をかえる', steps: [
      { fig: box(sent([['I', 's'], ['played', 'v', '〜した'], ['soccer'], ['yesterday.', 'q', '目じるし']])), say: '<span class="en">yesterday・last week</span> が目じるし' },
      { fig: box(chg([['play', 'played', 'ed', 'ふつう'], ['like', 'liked', 'd', 'e で終わる'], ['study', 'studied', 'ied', '子音字＋y']])), say: 'ふつう → <b>ed</b>、e で終わる → <b>d</b>、子音字＋y → <b>ied</b>' },
      { fig: box(chg([['go', 'went', 'went', '形がまるごとかわる']])), say: '形がかわる<b>不規則動詞</b>もある。声に出して丸ごと覚える' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['ふつう → ed（e で終わる → d、子音字＋y → ied）', '不規則動詞は丸ごと覚える（go → went）', '不規則動詞に ed はつけない（goed は×）'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sent([['I', 's'], ['( ? )', 'v'], ['to the park'], ['yesterday.', 'q']])), q: '（go）を正しい形に', o: ['went', 'goed', 'goes'], a: 0, why: 'go は不規則動詞。過去形は <b>went</b>' },
    { t: 'ok' }
  ] };
  L.en_prog = { goal: '現在進行形', light: true, slides: [
    { t: 'scene', h: '「今〜しているところ」', steps: [
      { fig: box(sent([['Ken', 's'], ['plays', 'v'], ['soccer.']])), say: 'ケンはサッカーを<b>する</b>' },
      { fig: box(sent([['Ken', 's'], ['is', 'b'], ['playing', 'v', 'ing形'], ['soccer'], ['now.']])), say: '今まさにしている → <b>be動詞 ＋ ing形</b>' },
      { fig: box(chg([['play', 'playing', 'ing', 'ふつう'], ['make', 'making', 'ing', 'e をとる'], ['run', 'running', 'ning', '最後の文字を重ねる']])), say: 'e で終わる → e をとる、短い母音＋子音字 → 最後の文字を重ねる' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['be動詞（am・is・are）＋ ing形', 'ing形だけではダメ。<b>be動詞とセット</b>', 'make → making、run → running'] },
    { t: 'guess', h: '自分でやってみよう', q: '<span class="en">swim</span> の ing形は？', o: ['swimming', 'swiming', 'swimeing'], a: 0, why: '短い母音（i）＋子音字（m）で終わるので m を重ねて <b>swimming</b>' },
    { t: 'ok' }
  ] };
  L.en_can = { goal: '助動詞 can', light: true, slides: [
    { t: 'scene', h: 'できることを言う can', steps: [
      { fig: box(sent([['She', 's'], ['plays', 'v'], ['the piano.']])), say: '彼女はピアノをひく' },
      { fig: box(sent([['She', 's'], ['can', 'q', 'できる'], ['play', 'v', '原形'], ['the piano.']])), say: '<b>can ＋ 動詞の原形</b>。she でも s はつけない' },
      { fig: box(sent([['Can', 'q'], ['she', 's'], ['play', 'v', '原形'], ['the piano?']])), say: '疑問文は Can を前に。否定は <b>can\'t（cannot）＋ 原形</b>' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['can ＋ 原形（主語が he でも s なし）', 'Can ＋ 主語 ＋ 原形 …?', 'can\'t（cannot）＋ 原形'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sent([['He', 's'], ['can', 'q'], ['( ? )', 'v'], ['fast.']])), q: '彼は速く走れる', o: ['run', 'runs', 'running'], a: 0, why: 'can のあとは<b>原形</b>。主語が he でも runs にしない' },
    { t: 'ok' }
  ] };
  L.en_do = { goal: '疑問文（Do・Does・Is・Are）', light: true, slides: [
    { t: 'scene', h: '「〜しますか？」の作り方', steps: [
      { fig: box(sent([['Ken', 's'], ['plays', 'v', '動き'], ['soccer.']])), say: 'play などの<b>動き（一般動詞）</b>がある文' },
      { fig: box(sent([['Does', 'q', '1人なので'], ['Ken', 's'], ['play', 'v', 'もとの形'], ['soccer?']])), say: '前に <b>Does</b>（主語が I・you・2人以上なら Do）。動詞は<b>もとの形</b>にもどす' },
      { fig: box(sent([['Are', 'b'], ['you', 's'], ['hungry?', 'x', 'ようす']])), say: '動きがない（〜です）→ <b>Is / Are</b> を前に' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['動きの言葉がある → Do / Does', '動きがない（〜です）→ Is / Are', 'Does を使ったら動詞はもとの形（Does he plays は×）'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sent([['( ? )', 'q'], ['Ken', 's'], ['play', 'v'], ['soccer?']])), q: '（ ）に入るのは？', o: ['Does', 'Do', 'Is'], a: 0, why: 'play（動き）がある → Do か Does。Ken は1人 → <b>Does</b>' },
    { t: 'ok' }
  ] };
  L.en_imp = { goal: '命令文', light: true, slides: [
    { t: 'scene', h: '動詞から始める', steps: [
      { fig: box(sent([['Run', 'v', '原形から'], ['fast.']])), say: '〜しなさい：<b>主語を言わず、原形で始める</b>' },
      { fig: box(sent([["Don't", 'q', 'してはいけない'], ['run', 'v'], ['here.']])), say: '〜してはいけない：<b>Don\'t ＋ 原形</b>' },
      { fig: box(sent([["Let's", 'q', 'しよう'], ['play', 'v'], ['soccer.']])), say: '〜しよう：<b>Let\'s ＋ 原形</b>' },
      { fig: box(sent([['Be', 'b', 'am・is・are の原形'], ['quiet.', 'x', 'ようす']])), say: '動詞がない文（静かに）は <b>Be</b> で始める' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['原形で始める（主語なし）', 'Don\'t ＋ 原形／Let\'s ＋ 原形', 'am・is・are の原形は <b>be</b>（Are quiet. は×）'] },
    { t: 'guess', h: '自分でやってみよう', q: '「ここで走ってはいけません」（ ）run here.', o: ["Don't", 'Not', "Doesn't"], a: 0, why: '「〜してはいけない」は <b>Don\'t ＋ 原形</b>' },
    { t: 'ok' }
  ] };
  L.en_pron = { goal: '代名詞の形', light: true, slides: [
    { t: 'scene', h: '置く場所で形がかわる', steps: [
      { fig: box(sent([['I', 's', '〜は'], ['like', 'v'], ['him.', 'x', '〜を']])), say: '「彼<b>を</b>」は動詞のうしろ → <b>him</b>' },
      { fig: box(sent([['This', 's'], ['is', 'b'], ['her', 'q', '〜の'], ['pen.']])), say: '「彼女<b>の</b>」＋名詞 → <b>her</b>' },
      { fig: box('<table class="ls-tbl"><tr><th></th><td>〜は</td><td>〜の</td><td>〜を</td><td>〜のもの</td></tr><tr><th>わたし</th><td>I</td><td>my</td><td>me</td><td>mine</td></tr><tr><th>あなた</th><td>you</td><td>your</td><td>you</td><td>yours</td></tr><tr><th>彼</th><td>he</td><td>his</td><td>him</td><td>his</td></tr><tr><th>彼女</th><td>she</td><td>her</td><td>her</td><td>hers</td></tr><tr><th>わたしたち</th><td>we</td><td>our</td><td>us</td><td>ours</td></tr><tr><th>彼ら</th><td>they</td><td>their</td><td>them</td><td>theirs</td></tr></table>'), say: '表で横に読んで覚えよう' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['〜は：I・he・she…', '〜の ＋ 名詞：my・his・her…', '動詞のうしろ（〜を）：me・him・her・us・them'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(sent([['I', 's'], ['like', 'v'], ['( ? )']])), q: 'わたしは彼が好き', o: ['him', 'he', 'his'], a: 0, why: '動詞 like のうしろ → <b>him</b>' },
    { t: 'ok' }
  ] };
  L.en_wh = { goal: '疑問詞', light: true, slides: [
    { t: 'scene', h: '答えを見ると決まる', steps: [
      { fig: box(sent([['I', 's'], ['live', 'v'], ['in Osaka.', 'q', '場所']])), say: '答えが<b>場所</b> → <b>Where</b>（どこ）' },
      { fig: box('<table class="ls-tbl">' + [['What', '何'], ['Where', 'どこ'], ['When', 'いつ'], ['Who', 'だれ'], ['How', 'どう・どうやって'], ['How many', 'いくつ']].map(function (r) { return '<tr><th class="en">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'), say: 'セットで覚えよう' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['答えの文の「何を聞かれたか」を見る', '場所 → Where、時 → When、人 → Who', '数 → How many'] },
    { t: 'guess', h: '自分でやってみよう', q: '<span class="en">( ) do you live? — I live in Osaka.</span>', o: ['Where', 'What', 'When'], a: 0, why: '答えが場所（大阪）なので <b>Where</b>' },
    { t: 'ok' }
  ] };


  // ===== 国語・社会：並び方や組み立てを図で（v61）。事実は前の授業（basics2.js）と同じものだけ =====
  function jsent(ws) { return sent(ws).replace(/ class="en"/g, ''); }
  function chain(rows, hi) { // 時代の並び：rows = [[まとまり, [時代…]]]、hi = 目立たせる時代
    return '<div class="lv-chain">' + rows.map(function (r) { return '<div><small>' + r[0] + '</small><p>' + r[1].map(function (e) { return '<b' + (e === hi ? ' class="hi"' : '') + '>' + e + '</b>'; }).join('<i>→</i>') + '</p></div>'; }).join('') + '</div>';
  }
  function juku(a, b, kind, read) { // 熟語の組み立て：2字を箱で、下に読み方
    return '<div class="lv-juku"><p><b>' + a + '</b><b>' + b + '</b></p><small>' + kind + '</small>' + (read ? '<span>' + read + '</span>' : '') + '</div>';
  }
  var ERA = [['大昔', ['縄文', '弥生', '古墳']], ['天皇・貴族', ['飛鳥', '奈良', '平安']], ['武士', ['鎌倉', '南北朝', '室町', '安土桃山', '江戸']], ['近代', ['明治', '大正', '昭和', '平成', '令和']]];
  L.soc_era = { goal: '時代の順番とできごと', light: true, slides: [
    { t: 'scene', h: '4つのまとまりで覚える', steps: [
      { fig: box(chain(ERA.slice(0, 1))), say: '大昔：<b>縄文 → 弥生 → 古墳</b>' },
      { fig: box(chain(ERA.slice(0, 2))), say: '天皇・貴族の時代：<b>飛鳥 → 奈良 → 平安</b>' },
      { fig: box(chain(ERA.slice(0, 3), '安土桃山')), say: '武士の時代：<b>鎌倉 → 南北朝 → 室町 → 安土桃山 → 江戸</b>（文化庁「文化遺産データベース」の時代の一覧による）' },
      { fig: box(chain(ERA)), say: '近代：<b>明治 → 大正 → 昭和 → 平成 → 令和</b>' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['大昔 → 天皇・貴族 → 武士 → 近代 の4まとまり', '鎌倉と室町の間に<b>南北朝</b>、室町と江戸の間に<b>安土桃山</b>', 'まとまりの名前と、中の順番をセットで'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(chain([ERA[1]], '奈良')), q: '奈良時代の次の時代は？', o: ['平安時代', '飛鳥時代', '鎌倉時代'], a: 0, why: '飛鳥 → 奈良 → <b>平安</b>' },
    { t: 'ok' }
  ] };
  L.jp_gram = { goal: '文の組み立て（主語・述語・修飾語）', light: true, slides: [
    { t: 'scene', h: '文の3つのことば', steps: [
      { fig: box(jsent([['弟は', 's', '主語'], ['走った。', 'v', '述語']])), say: '<b>主語</b>＝だれが・何が、<b>述語</b>＝どうする・どんなだ・何だ' },
      { fig: box(jsent([['弟は', 's', '主語'], ['元気に', 'q', '修飾語'], ['走った。', 'v', '述語']])), say: '<b>修飾語</b>＝ほかの言葉をくわしくする（元気に → 走った）' },
      { fig: box(jsent([['明日', 'x', ''], ['ぼくは', 's', '主語'], ['行く。', 'v', '述語']])), say: '主語がいちばん前とはかぎらない。まず<b>述語</b>を見つけて「だれが？」と聞く' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['主語：だれが・何が', '述語：どうする・どんなだ・何だ（文の最後にあることが多い）', '修飾語：ほかの言葉をくわしくする'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(jsent([['小さな'], ['鳥が'], ['木の'], ['上で'], ['鳴いた。']])), q: 'この文の述語は？', o: ['鳴いた', '鳥が', '小さな'], a: 0, why: '「どうした？」→ <b>鳴いた</b>。述語は文の最後にあることが多い' },
    { t: 'ok' }
  ] };
  L.jp_juku = { goal: '熟語の組み立て', light: true, slides: [
    { t: 'scene', h: 'おもな組み立て5つ', steps: [
      { fig: box(juku('岩', '石', '似た意味')), say: '① 似た意味の漢字（岩石・道路・森林）' },
      { fig: box(juku('強', '弱', '反対の意味')), say: '② 反対の意味の漢字（強弱・勝敗・売買）' },
      { fig: box(juku('青', '空', '上が下をくわしく', '青い → 空')), say: '③ 上が下をくわしくする（青空・深海・急行）' },
      { fig: box(juku('読', '書', '下が「〜を・〜に」', '書を 読む')), say: '④ 下が「〜を・〜に」にあたる（読書・登山）' },
      { fig: box(juku('不', '安', '上が打ち消し')), say: '⑤ 上が下を打ち消す（不安・無料・未完・非常）' }
    ], chk: [] },
    { t: 'sum', h: 'これだけ', items: ['おもな組み立て：似た・反対・上がくわしく・下が「〜を・〜に」・打ち消し', '訓読みにしてつなぐと見分けやすい', '「海水」＝<b>海の</b>水 → 上が下をくわしくする'] },
    { t: 'guess', h: '自分でやってみよう', fig: box(juku('着', '席', '？')), q: '「着席」の組み立ては？', o: ['下が「〜を・〜に」', '似た意味', '上が打ち消し'], a: 0, why: '<b>席に着く</b>。下が「〜に」にあたる' },
    { t: 'ok' }
  ] };

  // 四角形・平行・合同・正多角形：図が主役。性質は小学校学習指導要領（算数 第4学年・第5学年の図形）
  function qsv(body) { return '<svg viewBox="0 0 300 170" style="width:100%;max-width:340px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  function qpl(pts, col) { return '<polygon points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '" fill="' + (col || 'rgba(47,111,214,.12)') + '" stroke="#1d2b4f" stroke-width="3" stroke-linejoin="round"/>'; }
  function qln(a, b, c, d, col, w) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + (col || '#1d2b4f') + '" stroke-width="' + (w || 3) + '"/>'; }
  function qtx(x, y, t, col) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="17" font-weight="700" fill="' + (col || '#1d2b4f') + '">' + t + '</text>'; }
  var QP = [[45, 140], [195, 140], [253, 40], [103, 40]]; // 下の左の角がちょうど60°（横のずれ 100 ÷ tan60° ≒ 58）
  L.quad = { goal: '四角形・平行・合同・正多角形', light: true, slides: [
    { t: 'scene', h: '平行と平行四辺形', steps: [
      { fig: box(qsv(qln(20, 50, 280, 50, BLUE, 5) + qln(20, 120, 280, 120, BLUE, 5)), '青の2本は平行'), say: '<b>平行</b>＝どこまでのばしても交わらない2本の直線' },
      { fig: box(qsv(qpl(QP) + qln(45, 140, 195, 140, BLUE, 6) + qln(103, 40, 253, 40, BLUE, 6) + qln(45, 140, 103, 40, RED, 6) + qln(195, 140, 253, 40, RED, 6)), '青どうし・赤どうしが平行'), say: '向かい合う辺が<b>2組とも平行</b>な四角形が<b>平行四辺形</b>' }
    ], chk: [] },
    { t: 'scene', h: '平行四辺形の辺と角', steps: [
      { fig: box(qsv(qpl(QP) + qtx(120, 162, '8cm', BLUE) + qtx(178, 32, '8cm', BLUE) + qtx(55, 88, '5cm', RED) + qtx(245, 98, '5cm', RED)), '向かい合う辺は同じ長さ'), say: '向かい合う辺の<b>長さは等しい</b>。まわり ＝ (8 ＋ 5) × 2 ＝ <b>26cm</b>' },
      { fig: box(qsv(qpl(QP) + qtx(72, 130, '60°', RED) + qtx(226, 56, '60°', RED) + qtx(185, 130, '120°', BLUE) + qtx(115, 58, '120°', BLUE)), '向かい合う角は同じ'), say: '向かい合う<b>角も等しい</b>（60° と 60°、120° と 120°）' },
      { fig: box(qsv(qpl(QP) + qtx(72, 130, '60°', RED) + qtx(185, 130, '120°', BLUE)), '60° ＋ 120° ＝ 180°'), say: 'となり合う角をたすと <b>180°</b>' }
    ], chk: ['(8+5)*2==26', '60+120==180'] },
    { t: 'scene', h: 'ひし形', steps: [
      { fig: box(qsv(qpl([[150, 15], [235, 85], [150, 155], [65, 85]]) + qtx(95, 42, '6cm', BLUE) + qtx(208, 42, '6cm', BLUE) + qtx(95, 138, '6cm', BLUE) + qtx(208, 138, '6cm', BLUE)), '4つの辺が同じ長さ'), say: '<b>ひし形</b>＝4つの辺が全部同じ長さの四角形。まわり ＝ 6 × 4 ＝ <b>24cm</b>' }
    ], chk: ['6*4==24'] },
    { t: 'scene', h: '平行な線と角', steps: [
      { fig: box(qsv(qln(20, 50, 280, 50) + qln(20, 120, 280, 120) + qln(123, 10, 177, 160, RED) + qtx(160, 70, '70°', RED) + qtx(186, 140, '70°', RED)), '同じ位置の角は等しい'), say: '平行な2本の直線に1本の直線が交わると、<b>同じ位置の角は等しい</b>' },
      { fig: box(qsv(qln(60, 140, 240, 140) + qln(150, 20, 150, 140) + '<polyline points="150,125 165,125 165,140" fill="none" stroke="' + RED + '" stroke-width="3"/>' + qtx(190, 120, '90°', RED)), '垂直＝90°で交わる'), say: '2本の直線が <b>90°</b> で交わるとき、<b>垂直</b>という' }
    ], chk: [] },
    { t: 'scene', h: '合同', steps: [
      { fig: box(qsv(qpl([[20, 140], [130, 140], [60, 40]]) + qpl([[170, 140], [280, 140], [210, 40]]) + qtx(60, 32, 'A', RED) + qtx(14, 160, 'B', RED) + qtx(136, 160, 'C', RED) + qtx(210, 32, 'D', BLUE) + qtx(164, 160, 'E', BLUE) + qtx(286, 160, 'F', BLUE)), 'ぴったり重なる＝合同'), say: '<b>合同</b>＝ぴったり重なる形。重なる頂点どうし（AとD、BとE、CとF）を<b>対応する</b>という' },
      { fig: box(col(['AB ＝ DE', 'BC ＝ EF', 'CA ＝ FD'], -1)), say: '<b>対応する辺</b>は同じ長さ（角も同じ大きさ）' }
    ], chk: [] },
    { t: 'scene', h: '正多角形', steps: [
      { fig: box(qsv(qpl([[150, 20], [210.6, 55], [210.6, 125], [150, 160], [89.4, 125], [89.4, 55]]))), say: '<b>正多角形</b>＝辺の長さも、角の大きさも全部等しい形（これは正六角形）' },
      { fig: box(qsv(qpl([[150, 20], [210.6, 55], [210.6, 125], [150, 160], [89.4, 125], [89.4, 55]]) + '<circle cx="150" cy="90" r="4" fill="' + RED + '"/>' + qln(150, 90, 150, 20, RED, 2) + qln(150, 90, 210.6, 55, RED, 2) + qtx(166, 62, '60°', RED)), '360° ÷ 6 ＝ 60°'), say: '円の中心のまわり 360° を6つに等しく分けてかく：360 ÷ 6 ＝ <b>60°</b> ずつ' },
      { fig: box(col(['1辺 5cm の正六角形', 'まわり ＝ 5 × 6 ＝ 30cm'], 1)), say: '辺が全部同じなので、まわり ＝ 1辺 × 辺の数' }
    ], chk: ['360/6==60', '5*6==30', 'abs(((210.6-150)**2+(55-20)**2)**0.5-70)<0.1'] },
    { t: 'sum', h: 'まとめ', items: ['平行四辺形：向かい合う辺と角が等しい。となりの角の和は 180°', 'ひし形：4つの辺が全部等しい。合同：対応する辺・角が等しい', '正多角形：辺も角も全部等しい（中心の角 ＝ 360 ÷ 辺の数）'], chk: [] },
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

  // 足りなかった算数の授業（数字は lessoncheck の chk で確かめる）

  // v74：初めての子が見て混乱する授業は、直すまで出さない（練習はそのまま始められる）。
  // 理由：練習の問題が、授業の図で見せていない考え方（まとめの1行だけ）を使う／1画面に考えが2つ以上ある など。
  // 直したら、1画面ずつスマホの大きさで通して読み、わかると判断してから、ここから外す。
  [].forEach(function (id) { if (L[id]) L[id].hold = true; });
})();
