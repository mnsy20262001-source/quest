// 学力エンジン：答えの記録から、単元ごとの「理解度」を計算し、目標までの道筋とつぎの1手を決める（すべて端末の中だけ）
(function () {
  var D = window.Drill; if (!D) return;
  var DAY = 86400000;
  function ORD(id) { return window.ORDER_IDX ? window.ORDER_IDX(id) : 0; }
  // つまずきの根っこ（この単元の問題で、じっさいに使う前の単元だけ。v78：計算の順番←筆算 などの関係のうすいものは外した）
  var PRE = {
    calc_law: ['calc_order'], quad: ['angle'], mitsumori: ['round', 'area'], buai: ['percent'], en_ing: ['en_word'], jp_fact: ['jp_read'], dec_mul: ['dec_add'], dec_div: ['dec_mul'], frac_basic: ['div_rem', 'lcm_gcd'], lcm_gcd: ['div_rem'],
    frac_add: ['frac_basic', 'lcm_gcd'], frac_mul: ['frac_basic'], frac_div: ['frac_mul'], frac_dec: ['frac_basic', 'dec_add'],
    per_unit: ['dec_div'], percent: ['dec_mul'], graph_pct: ['percent'], speed: ['per_unit'], avg: ['dec_div'], data_rep: ['avg'],
    ratio: ['lcm_gcd'], ratio_use: ['ratio'], scale: ['ratio', 'unit_conv'], circle: ['dec_mul'], area_circle2: ['circle'], volume: ['area', 'circle'],
    prop: ['per_unit'], moji: ['calc_order'], seifu_mul: ['seifu_add'], seifu_pow: ['seifu_mul'], moji_calc: ['moji', 'seifu_mul', 'calc_law'], eq1: ['moji_calc'], prop_jr: ['prop', 'seifu_mul'],
    en_be: ['en_word'], en_word3: ['en_word'], en_word4: ['en_word3'], en_word5: ['en_word4'], jp_yomi3: ['jp_yomi2'], jp_yomi4: ['jp_yomi3'], jp_imi: ['jp_yomi3'], en_do: ['en_be'], en_3sg: ['en_do'], en_past: ['en_3sg'], en_plural: ['en_word'], en_wh: ['en_phrase'],
    sci_spring: ['prop'], sci_sound: ['speed'], sci_density: ['dec_div'], sci_conc: ['percent'], sci_quake: ['speed'], soc_time: ['div_rem'], soc_chusei: ['soc_era', 'soc_history'], sci_bunrui: ['sci_life'], en_prog: ['en_be', 'en_3sg'], en_can: ['en_3sg'], en_imp: ['en_be'], en_pron: ['en_be'], j_prime: ['lcm_gcd'], j_value: ['moji', 'seifu_pow'], j_eqw: ['eq1'], j_sector: ['circle', 'area_circle2'], j_solid3: ['volume', 'circle'], j_data: ['data_rep', 'dec_div'],
    jp_read2: ['jp_read'], jp_long: ['jp_read2'], jp_kaki: ['jp_yomi'], jp_kaki2: ['jp_yomi2']
  };
  // 中学でとくに大事な単元（重み）
  var IMP = { frac_add: 1.5, frac_mul: 1.5, frac_div: 1.5, dec_mul: 1.3, dec_div: 1.3, percent: 1.5, ratio: 1.5, speed: 1.3, per_unit: 1.3, moji: 1.5, prop: 1.3, calc_order: 1.3, seifu_add: 1.5, seifu_mul: 1.5, eq1: 1.5, moji_calc: 1.5, en_be: 1.5, en_do: 1.5, en_3sg: 1.3, en_word: 1.3, jp_read: 1.3, jp_read2: 1.3, jp_long: 1.3 };
  var SUBJ = { math: '算数・数学', jp: '国語', en: '英語', sci: '理科', soc: '社会' };
  function grade(id) { var s = (D.G[id] && D.G[id].grade) || '', m = /(小|中)(\d)/.exec(s); return m ? (m[1] === '中' ? 6 : 0) + Number(m[2]) : 6; }
  function gradeName(g) { return g <= 6 ? '小' + g : '中' + (g - 6); }
  // まだ習っていない学年の単元は数えない・出さない（アプリのルール。app.js が setLimit で決める）
  var LIM = null;
  function setLimit(f) { LIM = f; }
  function units(subj) { var out = []; D.GROUPS.forEach(function (g) { if ((g.subj || 'math') === subj) g.ids.forEach(function (id) { if (D.G[id] && out.indexOf(id) < 0 && (!LIM || LIM(id))) out.push(id); }); }); return out; }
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
    var L = obs(S, id).filter(function (x) { return !today || !x.d || x.d <= today; }); // その日までの答えだけ
    if (!L.length) return { m: null, conf: 0, n: 0, last: null };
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
  // 根拠のない数字は使わない。必要ラインは「パパが決める数字」（既定80）。期限は中学入学（いま小6）。
  // 学校は、公式の資料で確かめた事実だけを出典つきで出す。合否や必要な理解度は判定しない。
  var ALL5 = ['math', 'jp', 'en', 'sci', 'soc'];
  var CHECKED = '2026年12月11日に確認';
  var SCHOOLS = {
    keio: { name: '慶應義塾高等学校', subjects: ['jp', 'en', 'math'], facts: ['一般入試の学科試験は 国語・英語・数学（それぞれ100点満点）。', '「学科試験，出願書類などを総合的に評価し，選考します。」と書かれている。', 'この募集要項には、偏差値や合格に必要な点数は書かれていない。'], src: [{ url: 'https://www.hs.keio.ac.jp/files/2025/9/26/2026_g_manual.pdf', label: '慶應義塾高等学校 2026年度 一般入試 募集要項' }] },
    todai: { name: '東京大学', subjects: null, facts: ['一般選抜は「大学入学共通テスト」と「第2次学力試験」、それと調査書で選ぶ。', '志願者が多い科類では、共通テストの成績で第1段階選抜がある。', '合格者の最高点・最低点・平均点は、入学者募集要項の別紙で公表されている。'], src: [{ url: 'https://www.u-tokyo.ac.jp/ja/admissions/undergraduate/e01_02_01.html', label: '東京大学 一般選抜（公式）' }] },
    harvard: { name: 'ハーバード大学', subjects: null, facts: ['テストの点数に「この点以上なら合格」という線はない（公式：testing cutoffs なし）。', '出願には、SATかACTの点数、2人の先生の推薦状、学校の成績と報告書、5つの短い作文（各150語まで）などが必要。', '出願書類はすべて委員会が読み、テストは「たくさんある判断材料の1つ」とされている。'], src: [{ url: 'https://college.harvard.edu/resources/faq/do-i-need-minimum-required-sat-or-act-score', label: 'Harvard College FAQ（最低点について）' }, { url: 'https://college.harvard.edu/admissions/apply/first-year-applicants/application-requirements', label: 'Harvard College 出願に必要なもの' }] }
  };
  var LINES = [70, 80, 90];
  // 学年：父の情報「2026年度に小6」。4月で1つ上がる（学校の年度）
  function fyOf(today) { var y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)); return m >= 4 ? y : y - 1; }
  function gradeNow(S, today) { var b = S.gradeBase || { fy: 2026, g: 6 }; return b.g + (fyOf(today) - b.fy); }
  // 本物のテスト（パパが入れた模試の偏差値）だけを使うくらべ
  function real(S) {
    var L = (S.moshi || []).filter(function (x) { return x.dev || (x.sdev && Object.keys(x.sdev).length); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var last = L[L.length - 1] || null, weak = null;
    if (last && last.sdev) { var ks = Object.keys(last.sdev).filter(function (k) { return typeof last.sdev[k] === 'number'; }); if (ks.length >= 2) { ks.sort(function (a, b) { return last.sdev[a] - last.sdev[b]; }); if (last.sdev[ks[0]] < last.sdev[ks[ks.length - 1]]) weak = ks[0]; } }
    var t = S.goal && S.goal.target && S.goal.target.dev ? S.goal.target : null;
    return { list: L, last: last, weak: weak, target: t, gap: t && last && last.dev ? Math.round((t.dev - last.dev) * 10) / 10 : null };
  }
  function goalOf(S, today) {
    var g = S.goal || {}, line = LINES.indexOf(g.line) >= 0 ? g.line : 80, sc = null;
    if (g.school && SCHOOLS[g.school]) sc = SCHOOLS[g.school];
    else if (g.custom && g.custom.name) sc = { name: g.custom.name, subjects: g.custom.subjects && g.custom.subjects.length ? g.custom.subjects : null, facts: [], custom: true };
    var t = today || new Date().toISOString().slice(0, 10), gn = gradeNow(S, t), fy = fyOf(t), rw = real(S).weak;
    var date = gn >= 9 ? (fy + 1) + '-03-31' : (fy + 1) + '-04-01', dateName = gn >= 9 ? '中3の終わり' : gradeName(gn + 1) + 'になる日';
    var mg = S.mode === 'junior' ? gn + 1 : Math.min(gn, 9); // 小学生モードは今の学年まで（先取りは入れない）
    return { line: line, grade: gn, maxGrade: mg, date: date, dateName: dateName, name: gradeName(mg) + 'までの全単元で 理解度' + line + '以上', subjects: sc && sc.subjects ? sc.subjects : ALL5, school: sc, schoolKey: g.school || (sc ? 'custom' : ''), weak: rw };
  }
  function current(goal) { return goal; }
  function reqFor(goal, id) { return goal && goal.line ? goal.line : 80; }
  function goalSubjects(goal) { return goal && goal.subjects ? goal.subjects : ALL5; }
  // 目標とくらべる：教科ごとに「今」と「必要」と「達成率」
  function compare(S, goal, today) {
    return ['math', 'jp', 'en', 'sci', 'soc'].map(function (subj) {
      var sm = subject(S, subj, today), req = 0, ach = 0, n = 0, gaps = [];
      sm.ids.forEach(function (id) {
        if (goal && goal.maxGrade && grade(id) > goal.maxGrade) return;
        var r = reqFor(goal, id, today), x = sm.by[id]; req += r; n++;
        ach += x.m !== null && x.m >= r ? 1 : 0;
        if (x.m === null || x.m < r) gaps.push({ id: id, req: r, m: x.m, g: grade(id) });
      });
      return { subj: subj, name: SUBJ[subj], core: goalSubjects(goal, today).indexOf(subj) >= 0, now: sm.score, cov: sm.cov, req: n ? Math.round(req / n) : 0, pct: n ? Math.round(ach / n * 100) : 0, reached: ach, total: n, gaps: gaps };
    });
  }
  // 道筋：やる順番（根っこ→学年の低い順→差が大きい順）。回数の見積もり：はかっていない=しんだん1回、差12点ごとに練習1回
  function route(S, goal, today) {
    var list = [], seen = {};
    compare(S, goal, today).forEach(function (c) { c.gaps.forEach(function (g) { g.core = c.core; list.push(g); seen[g.id] = 1; }); });
    function depth(id, k) { k = k || 0; if (k > 8) return 0; return (PRE[id] || []).reduce(function (s, p) { return Math.max(s, 1 + depth(p, k + 1)); }, 0); }
    list.forEach(function (g) { g.depth = depth(g.id); g.w = IMP[g.id] || 1; g.name = D.name(g.id); g.subj = subjOf(g.id); });
    list.forEach(function (g) { g.rw = goal && goal.weak === g.subj; });
    list.forEach(function (g) { g.ord = ORD(g.id); });
    // v206：学ぶ順番（order.js）どおり。入試の教科・本物の模試でいちばん低い教科が先、そのあとは順番の早い単元から
    list.sort(function (a, b) { return ((b.core ? 1 : 0) - (a.core ? 1 : 0)) || ((b.rw ? 1 : 0) - (a.rw ? 1 : 0)) || (a.ord - b.ord) || (a.g - b.g) || (a.depth - b.depth); });
    var days = goal && goal.date && today ? Math.max(0, Math.round((dnum(goal.date) - dnum(today)) / DAY)) : null;
    return { steps: list, days: days };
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
      var weakPre = (PRE[top.id] || []).filter(function (p) { if (LIM && !LIM(p)) return false; var x = mastery(S, p, today); return x.m === null || x.m < 60; })[0];
      if (!weakPre) break; top = { id: weakPre, root: true };
    }
    var x = mastery(S, top.id, today);
    var rq = reqFor(goal, top.id, today);
    return { id: top.id, why: top.root ? 'つまずきの根っこから' : x.m === null ? 'まだやったことがない単元' : x.m >= rq - 15 ? '目標まであと少し' : 'にがてをつぶそう' };
  }
  // 学力しんだん：まだはかっていない単元を、学年の低い順に1問ずつ（1回10問）
  function diagIds(S, subj, today, n) {
    var ids = units(subj).filter(function (id) { return mastery(S, id, today).m === null; });
    ids.sort(function (a, b) { return ORD(a) - ORD(b) || grade(a) - grade(b); });
    if (ids.length < (n || 10)) { // はかった単元も、自信のない所からまぜる
      var more = units(subj).filter(function (id) { return ids.indexOf(id) < 0; }).map(function (id) { return { id: id, x: mastery(S, id, today) }; }).sort(function (a, b) { return a.x.conf - b.x.conf || a.x.m - b.x.m; }).map(function (o) { return o.id; });
      ids = ids.concat(more);
    }
    return ids.slice(0, n || 10);
  }
  window.Brain = { setLimit: setLimit, record: record, mastery: mastery, subject: subject, compare: compare, route: route, next: next, diagIds: diagIds, reqFor: reqFor, SCHOOLS: SCHOOLS, LINES: LINES, CHECKED: CHECKED, real: real, gradeNow: gradeNow, goalOf: goalOf, current: current, PRE: PRE, ORD: ORD, grade: grade, gradeName: gradeName, units: units, SUBJ: SUBJ };
})();
