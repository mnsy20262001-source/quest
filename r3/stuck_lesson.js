// 算数の授業に、つまずき探しの中身（stuckcheck で検算ずみ）を足す：
// ①「ここで止まりやすい」…その単元で子どもが止まりやすい所の説明（cat mean）を、例の前に1枚
// ②「もう1問、自分で」…最後に、止まりやすい所のたしかめ問題を1問（予想→タップ→なっとくの説明）
(function () {
  'use strict';
  // 2026-12-24：父「わかりにくいものはやめて」。授業に問題なしで差しこむと何の話かわからなくなるので、1画面ずつ見直すまで止める
  var OFF = true; if (OFF) return;
  var S = window.Stuck, LS = window.Lessons, D = window.Drill; if (!S || !S.U || !LS || !LS.L || !D) return;
  function plain(x) { return String(x || '').replace(/<[^>]+>/g, ''); }
  Object.keys(S.U).forEach(function (id) {
    var u = S.U[id], l = LS.L[id]; if (!u || u.choice || !l || !l.light || l._st || l.noStuck) return;
    var p; try { p = D.make(id); } catch (e) { return; } if (!p || !p.p) return;
    var v = {}; for (var x in p.p) v[x] = p.p[x]; v._id = id; v._q = p.q; v._a = p.a;
    var fit = function (pt) { return (!pt.ks || pt.ks.indexOf(p.p.k) >= 0) && (!pt.when || pt.when(v)) && pt.k !== 'now'; };
    var m = u.pts.filter(function (pt) { return pt.cat === 'mean' && fit(pt); })[0];
    var f = u.pts.filter(function (pt) { return pt.cat !== 'mean' && fit(pt); })[0] || m;
    try {
      var add = [], at = l.slides.map(function (s) { return s.t; }).indexOf('sum');
      if (m) { var st = m.teach(v), ck = []; st.forEach(function (s) { (s.chk || []).forEach(function (c) { ck.push(c); }); });
        // 「この問題」と言う説明は、その例の問題を先に見せる（授業には問題がないので、何の話かわからなくなる）
        if (st.some(function (s) { return /この問題|さっきの問題/.test(plain(s.fig + s.say)); })) st.unshift({ fig: '<div class="st-qbox" style="font-size:18px;text-align:center">' + p.q + '</div>', say: 'この問題で考えよう' });
        if (st.length) l.slides.splice(at < 0 ? l.slides.length - 1 : at, 0, { t: 'scene', h: 'ここで止まりやすい：' + plain(m.lab), steps: st.map(function (s) { return { fig: s.fig, say: s.say }; }), chk: ck }); }
      if (f) { var t = f.test(v), okAt = l.slides.map(function (s) { return s.t; }).indexOf('ok');
        if (t && t.o && t.o.length >= 2) l.slides.splice(okAt < 0 ? l.slides.length : okAt, 0, { t: 'guess', h: 'もう1問、自分で', fig: t.fig || '', q: t.q, o: t.o.map(String), a: t.a, why: t.why, chk: t.chk || [] }); }
      l._st = 1;
    } catch (e) { /* 足せないときは、もとの授業のまま */ }
  });
})();
