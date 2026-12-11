// 学力エンジン：答えの記録から、単元ごとの「理解度」を計算し、目標までの道筋とつぎの1手を決める（すべて端末の中だけ）
(function () {
  var D = window.Drill; if (!D) return;
  var DAY = 86400000;
  // つまずきの根っこ（この単元の前にできていてほしい単元）
  var PRE = {
    calc_order: ['big_calc'], dec_mul: ['dec_add'], dec_div: ['dec_mul'], frac_basic: ['div_rem'], lcm_gcd: ['div_rem'],
    frac_add: ['frac_basic', 'lcm_gcd'], frac_mul: ['frac_basic'], frac_div: ['frac_mul'], frac_dec: ['frac_basic', 'dec_add'],
    per_unit: ['dec_div'], percent: ['dec_mul'], graph_pct: ['percent'], speed: ['per_unit'], avg: ['dec_div'], data_rep: ['avg'],
    ratio: ['lcm_gcd'], ratio_use: ['ratio'], scale: ['ratio', 'unit_conv'], circle: ['dec_mul'], area_circle2: ['circle'], volume: ['area'],
    prop: ['per_unit'], moji: ['calc_order'], seifu_mul: ['seifu_add'], seifu_pow: ['seifu_mul'], moji_calc: ['moji', 'seifu_mul'], eq1: ['moji_calc'], prop_jr: ['prop', 'seifu_mul'],
    en_be: ['en_word'], en_do: ['en_be'], en_3sg: ['en_do'], en_past: ['en_3sg'], en_plural: ['en_word'], en_wh: ['en_phrase'],
    jp_read2: ['jp_read'], jp_long: ['jp_read2'], jp_kaki: ['jp_yomi'], jp_kaki2: ['jp_yomi2']
  };
  // 中学でとくに大事な単元（重み）
  var IMP = { frac_add: 1.5, frac_mul: 1.5, frac_div: 1.5, dec_mul: 1.3, dec_div: 1.3, percent: 1.5, ratio: 1.5, speed: 1.3, per_unit: 1.3, moji: 1.5, prop: 1.3, calc_order: 1.3, seifu_add: 1.5, seifu_mul: 1.5, eq1: 1.5, moji_calc: 1.5, en_be: 1.5, en_do: 1.5, en_3sg: 1.3, en_word: 1.3, jp_read: 1.3, jp_read2: 1.3, jp_long: 1.3 };
  var SUBJ = { math: '算数・数学', jp: '国語', en: '英語', sci: '理科', soc: '社会' };
  function grade(id) { var s = (D.G[id] && D.G[id].grade) || '', m = /(小|中)(\d)/.exec(s); return m ? (m[1] === '中' ? 6 : 0) + Number(m[2]) : 6; }
  function gradeName(g) { return g <= 6 ? '小' + g : '中' + (g - 6); }
  function units(subj) { var out = []; D.GROUPS.forEach(function (g) { if ((g.subj || 'math') === subj) g.ids.forEach(function (id) { if (D.G[id] && out.indexOf(id) < 0) out.push(id); }); }); return out; }
  function subjOf(id) { return (D.G[id] && D.G[id].subj) || 'math'; }
  function dnum(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }

  // 1問の記録（最初の答えだけ。ヒントを見て正解は 0.6 として数える）
  function record(S, id, ok, o) {
    o = o || {}; if (!D.G[id]) return;
    S.mlog = S.mlog || {}; var L = S.mlog[id] || [];
    L.push({ d: o.date, v: ok ? (o.hint ? 0.6 : 1) : 0, k: o.kind || 'p' });
    S.mlog[id] = L.slice(-30);
  }
  // 記録 → 理解度（0〜100）。新しい答えほど重く、長く練習しないと少しずつ下がる（忘れる）
  function obs(S, id) {
    var L = ((S.mlog || {})[id] || []).slice();
    if (!L.length) { var st = (S.drill || {})[id]; if (st && st.last && st.last.length) st.last.slice(-3).forEach(function (sc) { var v = Math.max(0, Math.min(5, sc)) / 5; L.push({ d: st.date, v: v, k: 'p' }, { d: st.date, v: v, k: 'p' }); }); }
    return L;
  }
  function mastery(S, id, today) {
    var L = obs(S, id); if (!L.length) return { m: null, conf: 0, n: 0, last: null };
    var sw = 0, sv = 0;
    for (var i = L.length - 1, a = 0; i >= 0; i--, a++) { var w = Math.pow(0.8, a); sw += w; sv += w * L[i].v; }
    var p = (sv + 0.5) / (sw + 1), last = L[L.length - 1].d, days = last && today ? Math.max(0, Math.round((dnum(today) - dnum(last)) / DAY)) : 0;
    if (p > 0.5) p = 0.5 + (p - 0.5) * Math.max(0.6, 1 - days / 200);
    return { m: Math.round(p * 100), conf: Math.min(1, sw / 4), n: L.length, last: last, days: days };
  }
  // 教科のまとめ：点数（はかった単元の平均）・はかった割合・学年レベル
  function subject(S, subj, today) {
    var ids = units(subj), sw = 0, sm = 0, meas = 0, by = {};
    ids.forEach(function (id) { var x = mastery(S, id, today), w = IMP[id] || 1, g = grade(id); by[id] = x; if (x.m !== null) { meas++; sw += w; sm += w * x.m; } });
    var level = 0, next = null;
    for (var g = 3; g <= 7; g++) {
      var set = ids.filter(function (id) { return grade(id) <= g; }); if (!set.length) continue;
      var ms = set.filter(function (id) { return by[id].m !== null; }), avg = ms.length ? ms.reduce(function (s, id) { return s + by[id].m; }, 0) / ms.length : 0;
      if (ms.length / set.length >= 0.5 && avg >= 75) level = g; else { next = { g: g, avg: Math.round(avg), cov: Math.round(ms.length / set.length * 100) }; break; }
    }
    return { subj: subj, name: SUBJ[subj], ids: ids, by: by, score: meas ? Math.round(sm / sw) : null, cov: ids.length ? Math.round(meas / ids.length * 100) : 0, level: level, levelName: level ? gradeName(level) + 'レベル' : 'これから', next: next };
  }

  // ===== 目標 =====
  // 偏差値 → アプリの単元で必要な理解度の目安（はかれるのは小学校〜中1の土台）
  function reqFromHensachi(h) { return h >= 75 ? 95 : h >= 70 ? 92 : h >= 65 ? 88 : h >= 60 ? 85 : h >= 55 ? 80 : h >= 50 ? 75 : 70; }
  var ALL5 = ['math', 'jp', 'en', 'sci', 'soc'];
  var T80 = { type: 'teiki', target: 80, name: '中学の定期テストで全教科80点以上', subjects: ALL5, date: '2027-05-20' };
  var T90 = { type: 'teiki', target: 90, name: '中学の定期テストで全教科90点以上', subjects: ALL5, date: '2027-05-20' };
  // 遠い目標は「近い関門」に分ける。数字で判定するのは、いちばん近い関門だけ
  var PRESETS = {
    teiki80: { name: '中学の定期テストで全教科80点以上', ms: [T80], note: '中1の最初の中間テスト（5月ごろ）がめやす。小学校の内容は85以上、中1の内容は80以上を目標にします。' },
    keio: { name: '慶應義塾高等学校', ms: [T90, { type: 'school', name: '慶應義塾高校の入試', hensachi: 76, subjects: ['en', 'math', 'jp'], date: '2030-02-10' }], note: '一般入試は英語・数学・国語（偏差値の目安76）。面接などの最新情報は、学校の入試要項で必ず確認してください。', src: 'https://www.hs.keio.ac.jp/' },
    todai: { name: '東京大学', ms: [T90, { type: 'school', name: '偏差値70以上の高校', hensachi: 70, subjects: ALL5, date: '2030-02-10' }, { type: 'far', name: '東京大学の入試（共通テスト＋2次試験、5教科）', subjects: ALL5, date: '2033-02-25' }], note: '東大は5教科すべてが必要。今は「中学の定期テストで9割」をめざし、小学校〜中1の土台をほぼ完ぺきにする段階です。' },
    harvard: { name: 'ハーバード大学', ms: [T90, { type: 'far', name: '英検などで英語力を証明（中学のうちに準2級〜2級）', subjects: ['en'], date: '2030-03-31' }, { type: 'far', name: 'ハーバード大学の出願（英語力・成績・エッセイ・課外活動・推薦状）', subjects: ALL5, date: '2033-01-01' }], focus: { en: 5 }, note: 'ハーバードは点数だけで決まらず、エッセイ・課外活動・推薦状も大きい。アプリは「英語」と「基礎学力」を担当します。英語の目標を高めにしています。' }
  };
  function goalOf(S) { var g = S.goal; if (!g) return null; if (g.preset && PRESETS[g.preset]) return PRESETS[g.preset]; return g.custom || null; }
  function current(goal, today) { if (!goal) return null; var ms = goal.ms || []; for (var i = 0; i < ms.length; i++) if (!today || ms[i].date >= today) return ms[i]; return ms[ms.length - 1]; }
  function reqFor(goal, id, today) {
    var s = subjOf(id), g = grade(id), m = current(goal, today), f = (goal && goal.focus && goal.focus[s]) || 0, r;
    if (!m) r = 80;
    else if (m.type === 'teiki') r = m.target >= 90 ? (g <= 6 ? 92 : 90) : (g <= 6 ? 85 : 80);
    else if (m.type === 'school') r = (m.subjects || []).indexOf(s) >= 0 ? reqFromHensachi(m.hensachi || 60) : 70;
    else r = 92;
    return Math.min(98, r + f);
  }
  function goalSubjects(goal, today) { var m = current(goal, today); return m && m.subjects ? m.subjects : ALL5; }
  // 目標とくらべる：教科ごとに「今」と「必要」と「達成率」
  function compare(S, goal, today) {
    return ['math', 'jp', 'en', 'sci', 'soc'].map(function (subj) {
      var sm = subject(S, subj, today), req = 0, ach = 0, n = 0, gaps = [];
      sm.ids.forEach(function (id) {
        var r = reqFor(goal, id, today), x = sm.by[id]; req += r; n++;
        ach += x.m === null ? 0 : Math.min(1, x.m / r);
        if (x.m === null || x.m < r) gaps.push({ id: id, req: r, m: x.m, g: grade(id) });
      });
      return { subj: subj, name: SUBJ[subj], core: goalSubjects(goal, today).indexOf(subj) >= 0, now: sm.score, cov: sm.cov, req: n ? Math.round(req / n) : 0, pct: n ? Math.round(ach / n * 100) : 0, level: sm.levelName, gaps: gaps };
    });
  }
  // 道筋：やる順番（根っこ→学年の低い順→差が大きい順）。回数の見積もり：はかっていない=しんだん1回、差12点ごとに練習1回
  function route(S, goal, today) {
    var list = [], seen = {};
    compare(S, goal, today).forEach(function (c) { var cm = current(goal, today); if (!c.core && cm && cm.type === 'school') return; c.gaps.forEach(function (g) { list.push(g); seen[g.id] = 1; }); });
    function depth(id, k) { k = k || 0; if (k > 8) return 0; return (PRE[id] || []).reduce(function (s, p) { return Math.max(s, 1 + depth(p, k + 1)); }, 0); }
    list.forEach(function (g) { g.sessions = g.m === null ? 1 : Math.max(1, Math.ceil((g.req - g.m) / 12)); g.depth = depth(g.id); g.w = IMP[g.id] || 1; g.name = D.name(g.id); g.subj = subjOf(g.id); });
    list.sort(function (a, b) { return ((a.m === null) - (b.m === null)) || (a.g - b.g) || (a.depth - b.depth) || ((b.req - (b.m || 0)) * b.w - (a.req - (a.m || 0)) * a.w); });
    var total = list.reduce(function (s, g) { return s + g.sessions; }, 0);
    var cm2 = current(goal, today), days = cm2 && cm2.date && today ? Math.max(1, Math.round((dnum(cm2.date) - dnum(today)) / DAY)) : null;
    return { steps: list, total: total, days: days, perWeek: days ? Math.ceil(total / (days / 7)) : null };
  }
  // つぎの1手：目標に足りない単元のうち、根っこ（前の単元）ができていなければ根っこから
  function next(S, goal, today, subj) {
    var r = route(S, goal, today).steps.filter(function (g) { return !subj || g.subj === subj; });
    if (!r.length) { // 目標の単元はクリア → ひさしぶりの単元を復習
      var all = []; goalSubjects(goal, today).forEach(function (s) { if (!subj || s === subj) all = all.concat(units(s)); });
      all = all.map(function (id) { return { id: id, x: mastery(S, id, today) }; }).filter(function (o) { return o.x.m !== null; }).sort(function (a, b) { return b.x.days - a.x.days; });
      return all.length ? { id: all[0].id, why: 'ひさしぶりの復習' } : null;
    }
    var top = r[0];
    for (var k = 0; k < 4; k++) {
      var weakPre = (PRE[top.id] || []).filter(function (p) { var x = mastery(S, p, today); return x.m === null || x.m < 60; })[0];
      if (!weakPre) break; top = { id: weakPre, root: true };
    }
    var x = mastery(S, top.id, today);
    var rq = reqFor(goal, top.id, today);
    return { id: top.id, why: top.root ? 'つまずきの根っこから' : x.m === null ? 'まだはかっていない単元' : x.m >= rq - 15 ? '目標まであと少し' : 'にがてをつぶそう' };
  }
  // 学力しんだん：まだはかっていない単元を、学年の低い順に1問ずつ（1回10問）
  function diagIds(S, subj, today, n) {
    var ids = units(subj).filter(function (id) { return mastery(S, id, today).m === null; });
    ids.sort(function (a, b) { return grade(a) - grade(b); });
    if (ids.length < (n || 10)) { // はかった単元も、自信のない所からまぜる
      var more = units(subj).filter(function (id) { return ids.indexOf(id) < 0; }).map(function (id) { return { id: id, x: mastery(S, id, today) }; }).sort(function (a, b) { return a.x.conf - b.x.conf || a.x.m - b.x.m; }).map(function (o) { return o.id; });
      ids = ids.concat(more);
    }
    return ids.slice(0, n || 10);
  }
  window.Brain = { record: record, mastery: mastery, subject: subject, compare: compare, route: route, next: next, diagIds: diagIds, reqFor: reqFor, reqFromHensachi: reqFromHensachi, PRESETS: PRESETS, goalOf: goalOf, current: current, PRE: PRE, grade: grade, gradeName: gradeName, units: units, SUBJ: SUBJ };
})();
