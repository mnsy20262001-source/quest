// つまずき探し：理科・社会（小学校）。「なぜそうなるか」は、問題の解説にある出典の文（学習指導要領解説・気象庁・文化庁など）の中だけで考える。
// 新しい事実は書かない。出典の文の答えの所をかくして「文から見つける」形にする。てこの計算は数を chk（Python）で検算する。
(function () {
  'use strict';
  var S = window.Stuck; if (!S || !S.addChoice) return;
  var C = S.ch, plain = C.plain, add = S.addChoice;
  function T(fig, say) { return { fig: fig, say: say, chk: [] }; }
  function box(h, sm) { return '<div class="st-qbox' + (sm ? ' st-sm' : '') + '">' + h + '</div>'; }
  function norm(x) { return plain(x).replace(/[、，,・。．\s]/g, ''); }
  // 答えの「部分」：かっこの中・外、・で区切ったもの
  function parts(a) {
    a = String(a).replace(/<[^>]+>/g, '');
    var out = [], inner = /（([^）]+)）/.exec(a); if (inner) out.push(inner[1]);
    var outer = a.replace(/（[^）]*）/g, ''); out.push(outer);
    outer = outer.replace(/など$/, ''); out.push(outer);
    outer.replace(/([一-龯ァ-ヶー])と([一-龯ァ-ヶ])/g, '$1\u0001$2').split(/[・、\u0001]/).forEach(function (x) { x = x.replace(/など$/, ''); if (x.length >= 2 || (x.length === 1 && outer.length <= 2)) out.push(x); });
    if (a.length === 1) out.push(a);
    return out.filter(function (x, i) { return x && out.indexOf(x) === i; }).sort(function (x, y) { return y.length - x.length; });
  }
  // 解説から「…」の引用（出典の文）を取り出して、答えの所を □ でかくす
  function masked(v) {
    var st = (v._st || []).join(' ').replace(/<[^>]+>/g, ''), qs = st.match(/「[^「」]*(「[^」]*」[^「」]*)*」/g);
    if (!qs) return null;
    var src = (/）\s*$/.test(st) ? (st.match(/（[^（）]*）\s*$/) || [''])[0] : '') || ((/^([^：「]{2,20})：/.exec(st) || [])[1] ? '（' + /^([^：「]{2,20})：/.exec(st)[1] + '）' : '');
    var q = qs.join(' '), ps = parts(v._a), hit = false;
    ps.forEach(function (x) { if (x.length && q.indexOf(x) >= 0) { hit = true; q = q.split(x).join('<b class="st-hl">［　？　］</b>'); } });
    if (!hit) return null;
    // かくしたあとに答えが残っていないか（読点などを消して比べる）
    var rest = norm(q.replace(/<[^>]+>/g, ''));
    if (ps.some(function (x) { return x.length >= 2 && rest.indexOf(norm(x)) >= 0; })) return null;
    if (q.replace(/<[^>]+>/g, '').replace(/［　？　］/g, '').replace(/[「」\s]/g, '').length < 12) return null;
    return { q: q, src: src };
  }
  var why = { k: 's_src', cat: 'first', lab: '<b>なぜ</b>そうなるのか・どこにそう書いてあるのか、わからない', noTest: true, keep: true,
    when: function (v) { return !!masked(v); },
    teach: function (v) { var m = masked(v); return [
      T(box(m.q + '<br><span class="small">' + m.src + '</span>', 1), 'これは<b>資料（出典）の文</b>。答えの所を ［？］ でかくしたよ'),
      T(eq2('［？］の前と後ろを読む'), '［？］の<b>前と後ろ</b>のことばから、何が入るかを考えよう。' + (/ので|ため|から/.test(m.q.replace(/<[^>]+>/g, '')) ? '「〜ので」「〜ため」「〜から」があれば、そこが<b>理由</b>' : '')),
      T(eq2('4つの答えを ［？］ に入れてみる'), '4つの答えを1つずつ ［？］ に入れて読んで、<b>文の意味が通るもの</b>をえらぼう')]; } };
  function eq2(x) { return C.eq(x); }

  // 時代の順番（文化庁「文化遺産データベース」の時代の一覧。4つのまとまりは授業と同じアプリの分け方）
  var ERA_G = [['大昔', ['縄文時代', '弥生時代', '古墳時代']], ['天皇・貴族', ['飛鳥時代', '奈良時代', '平安時代']], ['武士', ['鎌倉時代', '（南北朝）', '室町時代', '安土桃山時代', '江戸時代']], ['近代', ['明治時代', '大正時代', '昭和時代']]];
  var era = { k: 's_era', cat: 'mean', lab: '時代の<b>順番</b>が、頭の中でならばない',
    teach: function (v) { var on = {}; (v._ch || []).forEach(function (c) { on[plain(c)] = 1; }); var qe = /「?([^「」]+時代)」?の次/.exec(String(v._q).replace(/<[^>]+>/g, '')); if (qe) on[qe[1]] = 1;
      return [T(box(ERA_G.map(function (g) { return '<b>' + g[0] + '</b>：' + g[1].map(function (e) { return on[e] ? '<b class="st-hl">' + e + '</b>' : e; }).join(' → '); }).join('<br>'), 1), '古い順。4つの<b>まとまり</b>で覚えると、ならべやすい（順番は文化庁「文化遺産データベース」の時代の一覧。まとまりはアプリの分け方）'),
        T(C.eq('色のついた時代は、どのまとまり？'), 'まず、問題に出てくる時代が<b>どのまとまり</b>に入るかを見よう。前のまとまりほど古い')]; } };

  var SCI = ['sci_3', 'sci_3b', 'sci_4', 'sci_4b', 'sci_5', 'sci_5b', 'sci_6b', 'sci_6c', 'sci_life', 'sci_matter', 'sci_earth', 'sci_season', 'sci_rain'];
  var SOC = ['soc_town', 'soc_land', 'soc_ind', 'soc_world', 'soc_politics', 'soc_history', 'soc_more', 'soc_cap', 'soc_pref'];
  SCI.concat(SOC).forEach(function (id) { add(id, function () { return { probe: [], pts: [why] }; }); });
  add('soc_era', function () { return { probe: [], pts: [era] }; });

  // ===== てこのつり合い（計算、小6）=====
  // きまり：学習指導要領解説 理科編「左側の（力点にかかるおもりの重さ）×（支点から力点までの距離）＝右側の（力点にかかるおもりの重さ）×（支点から力点までの距離）」
  if (!S.U || !S.eq) return;
  var U = S.U, R = S.R, eq = S.eq;
  var SRC = '解説：「左側の（力点にかかるおもりの重さ）×（支点から力点までの距離）＝右側の（力点にかかるおもりの重さ）×（支点から力点までの距離）」（小学校学習指導要領解説 理科編）';
  function TT(fg, say, chk) { return { fig: eq(fg), say: say, chk: chk || [] }; }
  function bar(w1, d1, w2, d2) { // 左右のうで（目もり）とおもり
    var cell = function (w, d, side) { return '<div style="text-align:center"><div style="font-size:13px">' + (side === 'L' ? '左' : '右') + '：目もり <b>' + d + '</b></div><div style="font-size:20px;color:#a50044"><b>' + w + '</b></div></div>'; };
    return '<div style="display:flex;justify-content:space-around;align-items:end;border-bottom:4px solid #1b2a4a;padding-bottom:4px">' + cell(w1 + ' g', d1, 'L') + '<div style="font-size:22px">▲</div>' + cell(w2, d2, 'R') + '</div>';
  }
  U.sci_lever = { probe: ['rule', 'first'], pts: [
    { k: 'rule', cat: 'mean', lab: 'てこが<b>つり合うきまり</b>がわからない',
      teach: function () { return [
        TT('重さ × 目もり（支点からのきょり）', 'てこを<b>かたむける働き</b>は「おもりの重さ × 支点からのきょり」', []),
        { fig: eq('左の 重さ×目もり ＝ 右の 重さ×目もり'), say: '左と右で<b>同じ</b>になると、水平につり合う<br><span class="src-s">' + SRC + '</span>', chk: [] },
        TT('10 × 6 ＝ 60　　20 × 3 ＝ 60', '例：左 10g を目もり6、右 20g を目もり3 → どちらも 60 だから<b>つり合う</b>', ['10*6==60', '20*3==60'])]; },
      test: function () { var d1 = R(2, 6), w1 = 10 * R(1, 6), d2 = R(1, 6); while (d2 === d1) d2 = R(1, 6); var w2 = w1 * d1 / d2; var ok = Number.isInteger(w2); if (!ok) { w2 = w1; d2 = d1; }
        var tilt = R(0, 1); var W2 = tilt ? w2 + 10 : w2;
        return { q: '左：' + w1 + 'g を目もり' + d1 + '、右：' + W2 + 'g を目もり' + d2 + '。てこはどうなる？', o: ['水平につり合う', '左にかたむく', '右にかたむく'], a: tilt ? 2 : 0,
          why: '左 ' + w1 + '×' + d1 + '＝' + w1 * d1 + '、右 ' + W2 + '×' + d2 + '＝' + W2 * d2 + '。' + (tilt ? '右のほうが大きいので<b>右にかたむく</b>' : '同じなので<b>つり合う</b>'),
          chk: [w1 + '*' + d1 + '==' + (w1 * d1), W2 + '*' + d2 + '==' + (W2 * d2), tilt ? (W2 * d2 + '>' + w1 * d1) : (W2 * d2 + '==' + w1 * d1)] }; } },
    { k: 'first', cat: 'first', lab: '<b>何から</b>計算すればいいかわからない',
      teach: function (v) { var L = v.w1 * v.d1, x = L / v.d2; return [
        { fig: bar(v.w1, v.d1, '□ g', v.d2), say: 'わかっているのは、左の重さと目もり、右の目もり。わからないのは<b>右の重さ □</b>', chk: [] },
        TT('左：' + v.w1 + ' × ' + v.d1 + ' ＝ ' + L, 'まず、ぜんぶわかっている<b>左</b>の「重さ × 目もり」を計算', [v.w1 + '*' + v.d1 + '==' + L]),
        TT('右：□ × ' + v.d2 + ' ＝ ' + L, '右も同じ ' + L + ' になればつり合う', []),
        TT('□ ＝ ' + L + ' ÷ ' + v.d2 + ' ＝ ？', '□ をもとめるには<b>わり算</b>。さいごの計算は自分でやってみよう', [L + '/' + v.d2 + '==' + x, x + '==F(\'' + v._a + '\')'])]; },
      test: function () { var d1, d2, w1; do { d1 = R(2, 6); d2 = R(1, 6); w1 = 10 * R(1, 6); } while ((w1 * d1) % d2 !== 0 || d1 === d2); var L = w1 * d1;
        return { q: '左：' + w1 + 'g を目もり' + d1 + '。右の目もり' + d2 + 'に □g。最初に計算するのは？', o: [w1 + ' × ' + d1, w1 + ' ÷ ' + d2, w1 + ' × ' + d2], a: 0,
          why: 'まず左の「重さ×目もり」：' + w1 + '×' + d1 + '＝' + L + '。それから ' + L + '÷' + d2 + '＝' + L / d2, chk: [w1 + '*' + d1 + '==' + L, L + '/' + d2 + '==' + L / d2] }; } }
  ] };
})();
