// つまずき探し：4択の単元（国語・英語・理科・社会）。新しい事実は書かない。
// 使うのは、すでに出典を確かめた問題の解説（p.steps）・問題ごとのヒント（p.hintQ、答えが出ないことを hintqcheck で確認）・ことばじてん（glossarycheck で確認）だけ。
(function () {
  'use strict';
  var S = window.Stuck; if (!S) return;
  var U = S.U, eq = S.eq;
  function plain(x) { return String(x == null ? '' : x).replace(/<[^>]+>/g, '').replace(/\s/g, ''); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // 問題文の中の、ことばじてんにあることば（意味・例に答えや選択肢が出るものと、「〜の意味は？」と聞いていることばは出さない）
  function words(v) {
    var GL = window.Glossary; if (!GL) return [];
    var qt = plain(v._q), cs = [v._a].concat(v._ch || []).map(plain).filter(function (x) { return x.length >= 1; }), out = [];
    GL.T.forEach(function (t) {
      var w = t[0]; if (w.length < 2 || (GL.NOLINK || []).indexOf(w) >= 0) return; var i = qt.indexOf(w); if (i < 0) return;
      var after = qt.slice(i + w.length, i + w.length + 8); if (/^[」）]?(の意味|とは|って|はどういう|はどんな|は何)/.test(after)) return;
      var g = GL.get(w), txt = plain(g.m) + '|' + plain(g.ex) + '|' + plain(g.y);
      if (cs.some(function (c) { return txt.indexOf(c) >= 0 || (c.length >= 2 && c.indexOf(w) >= 0); })) return;
      out.push(g);
    });
    return out.filter(function (g) { return !out.some(function (h) { return h !== g && h.w.length > g.w.length && h.w.indexOf(g.w) >= 0; }); }).slice(0, 3);
  }
  function idx(v) { return (v._ch || []).map(plain).indexOf(plain(v._a)); }
  // 単元ごとの止まり所（stuck_jp.js などが S.addChoice で足す）。make のときに、共通の3つの前に入れる
  var EXTRA = {};
  S.addChoice = function (id, fn) { EXTRA[id] = fn; };
  // 同じ単元の、ほかの問題（出典を確かめずみの問題そのもの）
  // v92：理科・社会は1つの単元にいろいろな話（振り子と電磁石など）が入っているので、同じ話の問題（問題文の2字の言葉が2つ以上同じ）だけを使う。なければ null（→ 同じ問題でたしかめる）
  function bi(t) { t = plain(t).replace(/[、。？！「」（）・\s0-9０-９]/g, ''); var o = {}; for (var i = 0; i + 1 < t.length; i++) { var w = t.substr(i, 2); if (!/^[ぁ-ん]+$/.test(w)) o[w] = 1; } return o; }
  function near(v, p) { var a = bi(v._q), b = bi(p.q), n = 0; for (var w in a) if (b[w]) n++; return n; }
  function other(v) { var D = window.Drill, p = null, i = 0; if (!D || !v._id) return null;
    var G = D.G[v._id] || {}; if (/^(sci|soc)$/.test(G.subj || '')) { var best = null, bs = 1, seen = {}; for (var k = 0; k < 60; k++) { var c; try { c = D.make(v._id); } catch (e) { c = null; } if (!c || c.type !== 'choice' || plain(c.q) === plain(v._q) || seen[c.q]) continue; seen[c.q] = 1; var sc = near(v, c); if (sc > bs) { bs = sc; best = c; } } p = best; if (!p) return null; }
    else do { try { p = D.make(v._id); } catch (e) { p = null; } } while (p && plain(p.q) === plain(v._q) && ++i < 30); if (!p || p.type !== 'choice' || String(p.q).indexOf('class="passage"') >= 0) return null; return { q: p.q, o: p.choices.slice(), a: p.choices.map(plain).indexOf(plain(p.a)), why: (p.steps || []).join('<br>'), chk: [] }; }
  function same(v) { return { q: v._qs || v._q, o: v._ch.slice(), a: Math.max(0, idx(v)), why: (v._st || []).join('<br>'), chk: [] }; }
  // 決まった4択（ことばじてんなどの確かめずみの文から作る）
  function quiz(q, right, wrongs, why) { return { q: q, o: [right].concat(wrongs), a: 0, why: why, chk: [] }; }
  S.ch = { plain: plain, other: other, same: same, quiz: quiz, eq: eq, shuf: shuf };
  function make(id) {
    var ex = EXTRA[id] ? EXTRA[id]() : { pts: [], probe: [] };
    ex.pts.forEach(function (pt) { if (!pt.test) pt.test = function (v) { return other(v) || same(v); }; });
    return { choice: true, probe: (ex.probe || []).concat(['word']), pts: ex.pts.concat([
      { k: 'word', cat: 'mean', lab: '問題の文に、意味がわからないことばがある', keep: true, when: function (v) { return words(v).length > 0; },
        teach: function (v) { return words(v).map(function (g) { return { fig: eq('<ruby>' + g.w + '<rt>' + g.y + '</rt></ruby>'), say: g.m + (g.ex ? '<br><span class="small">例：' + g.ex + '</span>' : ''), chk: g.chk ? [g.chk] : [] }; }); },
        test: function (v) {
          var ws = words(v), g = ws[0], GL = window.Glossary;
          if (!g) return { q: plain(v._q), o: v._ch.slice(), a: Math.max(0, idx(v)), why: (v._st || []).join('<br>'), chk: [] };
          var others = shuf(GL.T.filter(function (t) { return t[0] !== g.w && plain(t[2]) !== plain(g.m); })).slice(0, 2).map(function (t) { return t[2]; });
          return { q: '「' + g.w + '」の意味は？', o: [g.m].concat(others), a: 0, why: g.w + '（' + g.y + '）＝ ' + g.m, chk: [] };
        } },
      { k: 'how', cat: 'first', lab: '何を聞かれているのか、どうえらべばいいかわからない', keep: true, noTest: true,
        teach: function (v) {
          var s = [{ fig: '<div class="st-qbox">' + (v._qs || v._q) + '</div>', say: '問題を<b>もう一度、ゆっくり</b>読もう。「？」の前に、<b>何を答えるのか</b>が書いてある' + (v._qs && v._qs !== v._q ? '。答えの手がかりは、上の「文章を見る」の本文の中にある' : ''), chk: [] }];
          if (v._hq) s.push({ fig: eq('手がかり'), say: v._hq, chk: [] });
          s.push({ fig: eq('✕　✕　✕　○'), say: '4つの答えを1つずつ見て、<b>ちがう</b>と言えるものから消していこう。のこった1つが答え', chk: [] });
          return s;
        },
        test: function (v) { return { q: v._qs || v._q, o: v._ch.slice(), a: Math.max(0, idx(v)), why: (v._st || []).join('<br>'), chk: [] }; } },
      { k: 'know', cat: 'know', lab: '答えを知らない・わすれた', keep: true, noTest: true,
        teach: function (v) {
          var s = [];
          if (v._hq) s.push({ fig: eq('思い出すヒント'), say: v._hq + '<br><span class="small">これで思い出せたら、さっきの問題にもどろう。まだなら「つぎ」</span>', chk: [] });
          s.push({ fig: eq('答え：' + v._a), say: (v._st || []).join('<br>') + '<br><span class="small">声に出して1回読んだら、さっきの問題を自分でえらぼう。あした、もう一度たしかめるよ</span>', chk: [] });
          return s;
        },
        test: function (v) { return { q: v._qs || v._q, o: v._ch.slice(), a: Math.max(0, idx(v)), why: (v._st || []).join('<br>'), chk: [] }; } }
    ]) };
  }
  var has0 = S.has;
  S.has = function (id, p) {
    if (has0(id)) return true;
    if (p && p.type === 'choice' && p.choices && p.choices.length >= 2 && window.Drill && window.Drill.G && window.Drill.G[id]) { U[id] = make(id); return true; }
    return false;
  };
  S.words = words;
})();
