// 授業2.0（ためし）：コーチとの会話 → 予想してタップ → ポイント → まとめ → 「わかった？」
// 事実は出典を確かめたものだけ（出典は各スライドに表示）。数の主張は chk で検算する。
(function () {
  'use strict';
  var L = window.Lessons && window.Lessons.L; if (!L) return;
  function F(n, d) { return '<span class="fr"><b>' + n + '</b><b>' + d + '</b></span>'; }
  L.soc_world = { goal: '世界の中の日本', v2: true, slides: [
    { t: 'chat', lines: [['coach', 'サッカーのW杯みたいに、世界の国どうしは<b>競争もするけど、協力もしている</b>んだ。'], ['me', '協力って、どうやって？'], ['coach', '世界の子どもを守ったり、みんなで目標を決めたりする「チーム」があるんだ。今日はその3つを覚えよう。']] },
    { t: 'guess', q: '世界中の子どもの命と成長を守るために活動している国連の機関は？', o: ['ユニセフ', 'ユネスコ', 'SDGs'], a: 0, why: '<b>ユニセフ</b>（国連児童基金）は「世界中の子どもたちの命と健やかな成長を守るために活動する国連機関」。', src: '日本ユニセフ協会' },
    { t: 'big', icon: '📚🔬🎭', b: 'ユネスコ ＝ <b>教育・科学・文化</b>で平和をつくる', sub: '正式な名前は「国際連合教育科学文化機関」。名前の中に、3つの分野が入っているよ。', src: '文部科学省（日本ユネスコ国内委員会）' },
    { t: 'guess', q: 'SDGs（持続可能な開発目標）は、何年までの目標？', o: ['2030年', '2050年', '2100年'], a: 0, why: '2015年9月の国連サミットで決まった、<b>2030年まで</b>の<b>17</b>の目標。合言葉は「<b>誰一人取り残さない</b>」。', src: '外務省' },
    { t: 'sum', items: ['<b>ユニセフ</b> ＝ 子どもを守る', '<b>ユネスコ</b> ＝ 教育・科学・文化', '<b>SDGs</b> ＝ 2030年までの17の目標'] },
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
  L.frac_add = { goal: '分数のたし算・ひき算', light: true, v2: true, slides: [
    { t: 'scene', h: 'ピザで考えよう', steps: [
      { fig: fig(pizza(2, [BLUE]), F(1, 2)) + PLUS + fig(pizza(3, [RED]), F(1, 3)), say: F(1, 2) + '枚 ＋ ' + F(1, 3) + '枚 ＝ ？' },
      { fig: fig(pizza(5, fl(BLUE, 2)), F(2, 5) + '？') + '<span class="lv-x">✕</span>' + fig(pizza(2, [BLUE]), F(1, 2)), say: '上と下をたして ' + F(2, 5) + '？ … <b>' + F(1, 2) + 'より小さい！</b>' }
    ], chk: ['F(2,5)<F(1,2)'] },
    { t: 'scene', h: '切り方をそろえる', steps: [
      { fig: fig(pizza(2, [BLUE]), F(1, 2)) + PLUS + fig(pizza(3, [RED]), F(1, 3)), say: '1切れの<b>大きさがちがう</b>から、まだたせない' },
      { fig: fig(pizza(6, fl(BLUE, 3), { cut: true }), F(3, 6)) + PLUS + fig(pizza(3, [RED]), F(1, 3)), say: F(1, 2) + ' を<b>6つ</b>に切ると ' + F(3, 6) },
      { fig: fig(pizza(6, fl(BLUE, 3)), F(3, 6)) + PLUS + fig(pizza(6, fl(RED, 2), { cut: true }), F(2, 6)), say: F(1, 3) + ' を<b>6つ</b>に切ると ' + F(2, 6) },
      { fig: fig(pizza(6, [BLUE, BLUE, BLUE, RED, RED], { pop: [3, 4] }), F(5, 6)), say: '同じ大きさだから、<b>数えるだけ</b>：3＋2＝5 → ' + F(5, 6) + '枚' }
    ], chk: ['F(1,2)==F(3,6)', 'F(1,3)==F(2,6)', 'F(3,6)+F(2,6)==F(5,6)', 'F(1,2)+F(1,3)==F(5,6)'] },
    { t: 'sum', h: 'やり方は3つだけ', items: ['① 分母をそろえる（<b>通分</b>）', '② <b>分子だけ</b>たす・ひく', '③ <b>約分</b>できたらする'] },
    { t: 'guess', h: '自分でやってみよう', fig: fig(pizza(4, [BLUE]), F(1, 4)) + PLUS + fig(pizza(2, [RED]), F(1, 2)), q: F(1, 4) + ' ＋ ' + F(1, 2) + ' ＝ ？', o: [F(3, 4), F(2, 6), F(2, 4)], a: 0, why: F(1, 2) + ' を4つに切ると ' + F(2, 4) + '。' + F(1, 4) + ' ＋ ' + F(2, 4) + ' ＝ <b>' + F(3, 4) + '</b>', chk: ['F(1,4)+F(1,2)==F(3,4)', 'F(1,2)==F(2,4)', 'F(2,6)!=F(3,4)', 'F(2,4)!=F(3,4)'] },
    { t: 'scene', h: 'ひき算も同じ', steps: [
      { fig: fig(pizza(6, fl(BLUE, 5)), F(5, 6)) + MINUS + fig(pizza(2, [RED]), F(1, 2)), say: F(5, 6) + ' − ' + F(1, 2) + ' ＝ ？' },
      { fig: fig(pizza(6, fl(BLUE, 5)), F(5, 6)) + MINUS + fig(pizza(6, fl(RED, 3), { cut: true }), F(3, 6)), say: F(1, 2) + ' を6つに切ると ' + F(3, 6) },
      { fig: fig(pizza(6, fl(BLUE, 2), { pop: [0, 1] }), F(2, 6)), say: '5−3＝2 → ' + F(2, 6) },
      { fig: fig(pizza(6, fl(BLUE, 2)), F(2, 6)) + EQ + fig(pizza(3, [BLUE], { pop: [0] }), F(1, 3)), say: '<b>約分</b>すると ' + F(1, 3) + '（同じ量！）' }
    ], chk: ['F(1,2)==F(3,6)', 'F(5,6)-F(3,6)==F(2,6)', 'F(2,6)==F(1,3)', 'F(5,6)-F(1,2)==F(1,3)'] },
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
