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
  L.en_be = { goal: 'be動詞（am・is・are）', v2: true, slides: [
    { t: 'chat', lines: [['coach', '英語の「〜です」は <b>am・is・are</b> の3兄弟。'], ['me', 'どうやって使い分けるの？'], ['coach', '<b>だれが（主語）</b>で決まる。3問、予想してみよう！']] },
    { t: 'guess', q: '<span class="en">I ( ) Ken.</span>（ぼくはケンです）', o: ['am', 'is', 'are'], a: 0, why: '<b>I</b> のときだけ <b>am</b>。<span class="en">I am Ken.</span>' },
    { t: 'guess', q: '<span class="en">Ken ( ) my friend.</span>（ケンはぼくの友だちです）', o: ['am', 'is', 'are'], a: 1, why: 'I と you 以外の<b>1人・1つ</b>は <b>is</b>。<span class="en">Ken is my friend.</span>' },
    { t: 'guess', q: '<span class="en">We ( ) a team.</span>（ぼくたちはチームです）', o: ['am', 'is', 'are'], a: 2, why: '<b>you</b> と <b>2人以上</b>は <b>are</b>。<span class="en">We are a team.</span>' },
    { t: 'sum', items: ['<b>I</b> → am', '<b>you</b>・<b>2人以上</b> → are', 'それ以外の<b>1人・1つ</b>（he, she, Ken, this…）→ is'] },
    { t: 'ok' }
  ] };
})();
