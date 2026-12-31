/* クエスト（やること管理アプリ）
 * 記録はすべてこのiPhoneの中（ブラウザの保存領域 localStorage）にだけ保存します。
 * 外のサーバーには何も送りません。
 */
(function () {
  'use strict';

  var KEY = 'quest-app-r3'; // r3は別の保存場所。はじめて開いたときだけ、r2（なければ v1）の記録をコピーする
  var OLD_KEY = 'quest-app-v1';
  var CATS = {
    homework: { label: '宿題', color: '#EDBB00', fg: '#000' },
    task: { label: '課題', color: '#4A90E2', fg: '#000' },
    practice: { label: '練習', color: '#A50044', fg: '#FFF' }
  };
  // 選手カードの能力。やることの種類ごとに、育つ能力が決まっている
  var STATS = {
    smart: { label: 'かしこさ', short: 'SMT', color: '#EDBB00' },
    focus: { label: 'しゅうちゅう', short: 'FOC', color: '#4A90E2' },
    shoot: { label: 'シュート', short: 'SHT', color: '#A50044' },
    stamina: { label: 'スタミナ', short: 'STA', color: '#004D98' },
    tech: { label: 'テクニック', short: 'TEC', color: '#FFFFFF' }
  };
  var CAT_STATS = { homework: ['smart'], task: ['focus', 'smart'], practice: ['shoot', 'stamina', 'tech'] };
  var DOW = ['日', '月', '火', '水', '木', '金', '土'];
  var DEFAULT_CODES = [
    'きょうのキミはチームのエースだ！',
    'ナイスシュート！そのちょうし！',
    'つづけるキミはかっこいい',
    'あしたもいっしょにがんばろう',
    'パパはいつもおうえんしてるぞ',
    'れんしゅうはウソをつかない',
    'キミのボールさばきはいちりゅう',
    'しゅくだいクリアでレベルアップ',
    'ゴールまであといっぽだ！',
    'きょうもよくがんばったな'
  ];

  // ---- ドット絵（12×12）----
  var PAL = { '.': 'transparent', H: '#3B2416', S: '#F2B48C', E: '#111111', W: '#FFFFFF', M: '#8A1F2B', T: '#FF5C7A', C: '#FF8A7A', B: '#A50044', Y: '#FFC531', O: '#C98A00', K: '#000000', G: '#3DDC5A', L: '#7FD4FF' };
  var KID = ['...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.BBBBBBBBBB.', '.SSSSSSSSSS.', '.SSESSSSESS.', '.SSESSSSESS.', '.SSSSSSSSSS.', '.SCSSSSSSCS.', '..SSMMMMSS..', '...SSSSSS...', '....SSSS....'];
  var DADS = [
    ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', '.SSSSSSSSSS.', 'SSWWSSSSWWSS', 'SSEWSSSSWESS', '.SSSSSSSSSS.', '.SCSSSSSSCS.', '.SSMMMMMMSS.', '..SSSTTSSS..', '...SSTTSS...'],
    ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', '.SSSSSSSSSS.', 'SWWWSSSSWWWS', 'SWWESSSSEWWS', '.SSSSSSSSSS.', '.SSSSSSSSSS.', '.SSSSMMSSSS.', '..SSSMMSSS..', '...SSSSSS...'],
    ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', 'SSSSSSSSSSSS', 'SEEESSSSEEES', 'SSSSSSSSSSSS', 'SSSSSSSSSSSS', 'CCCSSSSSSCCC', 'CCCSSMMSSCCC', '.SSSSSSSSSS.', '...SSSSSS...']
  ];
  var DAD_PLAIN = ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', '.SSSSSSSSSS.', '.SSESSSSESS.', '.SSESSSSESS.', '.SSSSSSSSSS.', '.SSSSSSSSSS.', '..SSMMMMSS..', '...SSSSSS...', '....SSSS....'];
  var TROPHY = ['............', '.YYYYYYYYYY.', 'YYYYYYYYYYYY', 'Y.YYYYYYYY.Y', 'Y.YYYYYYYY.Y', '.YYYYYYYYYY.', '..YYYYYYYY..', '....YYYY....', '.....YY.....', '....OOOO....', '...OOOOOO...', '............'];
  var FACE_BG = ['#004D98', '#EDBB00', '#A50044'];
  // PKのキーパー「カベオ」（ドヤ顔と泣き顔）
  var KABEO_SMUG = ['.....GG.....', '....GGGG....', '...SGGGGS...', '..SSSSSSSS..', '.SSSSSSSSSS.', '.SEEESSEEES.', '.SSSSSSSSSS.', '.SCSSSSSSCS.', '.SMMMMMMMMS.', '..SMTTTTMS..', '...SSTTSS...', '....SSSS....'];
  var KABEO_CRY = ['.....GG.....', '....GGGG....', '...SGGGGS...', '..SSSSSSSS..', '.SSSSSSSSSS.', '.SWWSSSSWWS.', '.SEWSSSSWES.', '.LSSSSSSSSL.', '.LSSMMMMSSL.', '.LSMSSSSMSL.', '...SMMMMS...', '....SSSS....'];

  function myFace(mood) { return faceHTML(Sprite.face(S.avatar, mood), Sprite.pal(S.avatar)); }
  function faceHTML(rows, pal) {
    var s = '';
    rows.join('').split('').forEach(function (ch) { s += '<i style="background:' + ((pal && pal[ch]) || PAL[ch] || 'transparent') + '"></i>'; });
    return s;
  }

  // ---- 日付の道具 ----
  function ds(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function todayStr() { return ds(new Date()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ds(d); }
  function mondayOf(s) { var d = parse(s); var w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return ds(d); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- 保存と読み込み ----
  function defaults() {
    return {
      v: 2,
      tasks: [
        { id: uid(), title: '算数ドリル', cat: 'homework', stat: 'smart', mins: 20, repeat: 'daily', days: [], date: '' },
        { id: uid(), title: '漢字ノート 1ページ', cat: 'homework', stat: 'smart', mins: 15, repeat: 'daily', days: [], date: '' },
        { id: uid(), title: 'リフティング 50回', cat: 'practice', stat: 'tech', mins: 10, repeat: 'daily', days: [], date: '' },
        { id: uid(), title: '走り込み 15分', cat: 'practice', stat: 'stamina', mins: 15, repeat: 'days', days: [1, 3, 5], date: '' }
      ],
      days: {},         // { '2026-12-08': { planned: 3, done: { id: {title, cat, stat, mins} } } }
      collection: [],   // [{ date, msg, face }]
      codes: DEFAULT_CODES.slice(),
      achievements: [], // できるようになったこと [{ id, date, text }]
      msgs: [],         // パパからのメッセージ [{ id, date, text, read }]
      rewards: [],      // ごほうび [{ id, level, text }]
      seenLevel: 1,
      name: 'PLAYER 1',
      pin: '',
      sound: true,
      pk: { shots: 0, goals: 0, best: 0 }, // PK戦の通算記録
      lift: { plays: 0, best: 0 },         // リフティングゲームの記録
      drib: { plays: 0, best: 0, goals: 0 }, // ドリブルゲームの記録
      avatar: { style: 0, hair: '#3B2416', skin: '#F2B48C', band: '#A50044', beard: false, boots: '#EDBB00', type: 'dribbler', foot: 'right' }, // 自分のキャラ
      freePlay: true,                      // ためし中：ゲームを何回でも遊べる（パパ用メニューで切りかえ）
      books: [],                           // 教材（目次から登録）：{ id, name, units:[...], days:[曜日], mins }
      tests: [],                           // 定期テスト：{ id, name, date, items:[タイトル], score }（中学から）
      plan: null,                          // 勉強プラン：{ end:'卒業の日', days:[曜日] }
      mode: 'elementary',                  // 小学生モード（勉強プラン）／中学生モード junior（定期テストも使う）
      extraMax: 1,                         // おかわり：全部クリアしたあと前倒しでできる数（0=なし、99=上限なし）
      drill: {}                            // アプリの問題の記録：{ 種類: { n:回数, best:最高, last:[点数...] } }
    };
  }
  function migrate(d) {
    // 1つ前の形（log: { 日付: [id...] }）から引っ越し
    if (d.log && !d.days) {
      d.days = {};
      Object.keys(d.log).forEach(function (date) {
        var done = {};
        (d.log[date] || []).forEach(function (id) {
          var t = (d.tasks || []).filter(function (k) { return k.id === id; })[0];
          done[id] = t ? { title: t.title, cat: t.cat, stat: t.stat || CAT_STATS[t.cat][0], mins: t.mins || 0 } : { title: '', cat: 'task', stat: 'focus', mins: 0 };
        });
        d.days[date] = { planned: (d.log[date] || []).length, done: done };
      });
      delete d.log; delete d.totalClears;
    }
    (d.tasks || []).forEach(function (t) { if (!t.stat) t.stat = CAT_STATS[t.cat] ? CAT_STATS[t.cat][0] : 'focus'; if (t.mins == null) t.mins = 0; });
    return d;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { raw = localStorage.getItem('quest-app-r2') || localStorage.getItem(OLD_KEY); if (raw) localStorage.setItem(KEY, raw); }
      if (!raw) return defaults();
      var d = migrate(JSON.parse(raw));
      var base = defaults();
      Object.keys(base).forEach(function (k) { if (d[k] === undefined) d[k] = base[k]; });
      Object.keys(base.avatar).forEach(function (k) { if (d.avatar[k] === undefined) d.avatar[k] = base.avatar[k]; });
      d.v = 2;
      return d;
    } catch (e) { return defaults(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 容量不足など */ } }
  if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); }

  // ---- 今日のクエスト ----
  function plannedOn(dateStr) {
    var dow = parse(dateStr).getDay();
    return S.tasks.filter(function (k) {
      if (k.repeat === 'daily') return true;
      if (k.repeat === 'days') return k.days.indexOf(dow) >= 0;
      if (k.repeat === 'once') return k.date === dateStr;
      return false;
    });
  }
  // ふくしゅうクエスト：「むずかしい」「できなかった」の次の日・3日後・7日後（そのあとは1週間ごと）に自動で出る。
  // 「バッチリできた！」と答えると、にがてから外れて出なくなる。
  var WHY = {
    imi: { label: '問題の意味がわからなかった', tip: '問題文を声に出して読んでみよう。わからない言葉に線を引こう' },
    yarikata: { label: 'とき方がわからなかった', tip: '教科書の例題をもう一度見てから、ふくしゅうしよう' },
    miss: { label: 'うっかりミスした', tip: '最後に1分だけ見直しタイムをとろう' },
    time: { label: '時間が足りなかった', tip: '少しずつ速くなるよ。前より速くなったらOK' },
    focus: { label: '集中できなかった', tip: '5分だけ集中→少し休けい、をためしてみよう' },
    unknown: { label: 'どこがわからないかわからない', tip: 'それも大事な発見！パパといっしょに1問ずつ見てみよう' }
  };
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  // にがて：さいごが「むずかしい／できなかった」。
  // 確認まち（check）：にがてのあと1回「バッチリ」。1週間後にもう一度出て、またバッチリなら卒業（2回つづけてバッチリ）。
  function weakItems(before) {
    return resultsByTitle(before).map(function (x) {
      var n = x.list.length, last = x.list[n - 1], prev = x.list[n - 2];
      if (!last || last.cat === 'practice') return null; // 練習はふくしゅう対象にしない
      var probs = last.probs;
      if (last.res !== 'good') return { title: x.title, last: last, list: x.list, check: false };
      if (prev && prev.res !== 'good') return { title: x.title, last: last, list: x.list, check: true, prevProbs: prev.probs, prevWhy: prev.why };
      return null;
    }).filter(Boolean);
  }
  function reviewDue(w, date) {
    var d = daysBetween(w.last.date, date);
    if (w.check) return d >= 7 && d % 7 === 0;
    return d === 1 || d === 3 || (d >= 7 && d % 7 === 0);
  }
  function reviewTask(w, id) {
    return { id: id, title: w.title, cat: w.last.cat || 'homework', stat: w.last.stat || 'smart', mins: 10, review: true, check: w.check, why: w.check ? w.prevWhy : w.last.why, probs: w.check ? w.prevProbs : w.last.probs };
  }
  function reviewsOn(date) {
    return weakItems(date).filter(function (w) { return reviewDue(w, date); }).map(function (w) { return reviewTask(w, 'rv-' + w.title); });
  }
  function nextReview(w, today) {
    for (var i = 0; i < 60; i++) { var d = addDays(today, i); if (reviewDue(w, d)) return d; }
    return '';
  }
  // 教材：目次の1項目ずつ、勉強する曜日に順番に出る。休んだ日があっても進みはずれない（終わった数で次が決まる）。
  function bookPos(bk, before) {
    var n = bk.start || 0; // アプリを使う前に終わっていた項目の数
    Object.keys(S.days).forEach(function (d) { if (d >= before) return; var dn = S.days[d].done; Object.keys(dn).forEach(function (id) { if (dn[id].book === bk.id) n++; }); });
    return n;
  }
  // 1周目がおわった教材は、にがて（古い順）を先に出す。にがてがなければ2周目へ。
  function booksOn(date, skip) {
    var dow = parse(date).getDay(), out = [], weak = null;
    skip = skip || [];
    (S.books || []).forEach(function (bk) {
      if (bk.days.length && bk.days.indexOf(dow) < 0) return;
      var i = bookPos(bk, date), len = bk.units.length;
      if (i >= len) {
        weak = weak || weakItems(date);
        var mine = weak.filter(function (w) { return w.title.indexOf(bk.name + '：') === 0 && skip.indexOf(w.title) < 0 && daysBetween(w.last.date, date) >= 2; })
          .sort(function (a, b) { return a.last.date < b.last.date ? -1 : a.last.date > b.last.date ? 1 : 0; });
        if (mine.length) { var t = reviewTask(mine[0], 'bw-' + bk.id + '-' + mine[0].title); t.extra = true; out.push(t); return; }
      }
      var u = i % len;
      out.push({ id: 'bk-' + bk.id + '-' + i, title: bk.name + '：' + bk.units[u], cat: 'homework', stat: 'smart', mins: bk.mins || 0, book: bk.id, unit: u + 1, of: len, round: Math.floor(i / len) + 1 });
    });
    return out;
  }
  // 定期テスト対策：テストの14日前から、範囲の中から1日1つ（3日前からは2つ）を自動で出す。
  // にがて → まだやっていない → 前にやってから時間がたった、の順にえらぶ。
  var TEST_DAYS = 14;
  function testQuestsOn(date, skip) {
    var out = [], hist = {}, lastDone = {};
    resultsByTitle(date).forEach(function (x) { hist[x.title] = x.list[x.list.length - 1]; });
    Object.keys(S.days).sort().forEach(function (d) { if (d >= date) return; var dn = S.days[d].done; Object.keys(dn).forEach(function (id) { if (dn[id].title) lastDone[dn[id].title] = d; }); });
    (S.tests || []).forEach(function (ts) {
      var left = daysBetween(date, ts.date);
      if (left < 1 || left > TEST_DAYS || !ts.items.length) return;
      var from = addDays(ts.date, -TEST_DAYS - 1);
      var ranked = ts.items.filter(function (t) { return skip.indexOf(t) < 0; }).map(function (t, i) {
        var h = hist[t], ld = lastDone[t] || '';
        var pr = h && h.res && h.res !== 'good' ? 0 : (!ld || ld < from ? 1 : 2);
        return { t: t, pr: pr, ld: ld, i: i };
      }).sort(function (a, b) { return a.pr - b.pr || (a.ld < b.ld ? -1 : a.ld > b.ld ? 1 : 0) || a.i - b.i; });
      ranked.slice(0, left <= 3 ? 2 : 1).forEach(function (r) {
        out.push({ id: 'ts-' + ts.id + '-' + r.t, title: r.t, cat: 'homework', stat: 'smart', mins: 15, test: ts.name, left: left, weak: r.pr === 0, fresh: !r.ld });
      });
    });
    return out;
  }
  // ---- 勉強プラン（小学校マスター期間）----
  // パパが写真で送ってくれた2冊の目次。1日1項目ずつ、勉強する曜日に出る。
  var PRESETS = [
    { key: 'math', name: '算数', mins: 20, toc: ["1 たし算とひき算 6-9", "2 かけ算 10-13", "3 わり算 14-17", "4 あまりのあるわり算 18-21", "5 かけ算の筆算 22-25", "6 わり算の筆算 26-29", "7 大きな数の計算 30-33", "8 小数 34-37", "9 小数のしくみ 38-41", "10 小数のかけ算とわり算① 42-45", "11 小数のかけ算とわり算② 46-49", "12 分数 50-53", "13 いろいろな分数 54-57", "14 分数の大きさとたし算・ひき算 58-61", "15 分数のかけ算とわり算 62-65", "1章 やってみよう！ 66-67", "16 がい数の表し方 68-71", "17 計算のしかた 72-75", "18 倍数と約数、偶数と奇数 76-79", "19 □や文字を使った式 80-83", "20 比とその利用 84-87", "2章 やってみよう！ 88-89", "21 円・球・三角形 90-93", "22 角の大きさ・平行・垂直 94-97", "23 面積の表し方 98-101", "24 直方体と立方体の体積 102-105", "25 合同な図形、角 106-109", "26 四角形と三角形の面積 110-113", "27 角柱と円柱 114-117", "28 円周の長さ、円の面積 118-121", "29 対称な図形 122-125", "30 拡大図と縮図 126-129", "31 角柱や円柱の体積 130-133", "3章 やってみよう！ 134-135", "32 時間・単位 136-139", "33 変わり方 140-143", "34 速さ 144-147", "35 比例と反比例 148-151", "4章 やってみよう！ 152-153", "36 表とグラフ 154-157", "37 折れ線グラフ・整理のしかた 158-161", "38 百分率とグラフ 162-165", "39 データの調べ方 166-169", "40 場合の数 170-173", "5章 やってみよう！ 174-175"] },
    { key: 'jp', name: '国語', mins: 15, toc: ["Ⅰ-1 つまり、なに？① 10-11", "Ⅰ-2 つまり、なに？② 12-13", "Ⅰ-3 つまり、なに？③ 14-15", "Ⅰ-4 つまり、なに？④ 16-17", "Ⅰ-5 たとえば、なに？① 18-19", "Ⅰ-6 たとえば、なに？② 20-21", "Ⅰ-7 たとえば、なに？③ 22-23", "Ⅰ-8 仲間はずれをさがそう① 24-25", "Ⅰ-9 仲間はずれをさがそう② 26-27", "Ⅰ-10 たとえて書いてみよう 28-29", "Ⅰ-11 たとえずに書いてみよう① 30-31", "Ⅰ-12 たとえずに書いてみよう② 32-33", "Ⅰ-13 つまり、どういうこと？① 34-35", "Ⅰ-14 つまり、どういうこと？② 36-37", "Ⅰ-15 つまり、どういうこと？③ 38-39", "Ⅰ-16 たとえば、どういうこと？① 40-41", "Ⅰ-17 たとえば、どういうこと？② 42-43", "Ⅰ-18 文章で考えてみよう① 44-45", "Ⅰ-19 文章で考えてみよう② 46-47", "Ⅱ-1 ちがいを考えよう① 50-51", "Ⅱ-2 ちがいを考えよう② 52-53", "Ⅱ-3 反対語を覚えよう① 54-55", "Ⅱ-4 反対語を覚えよう② 56-57", "Ⅱ-5 ちがいを考えよう③ 58-59", "Ⅱ-6 ちがいを考えよう④ 60-61", "Ⅱ-7 ちがいを考えよう⑤ 62-63", "Ⅲ-1 つまり、どうちがう？① 66-67", "Ⅲ-2 つまり、どうちがう？② 68-69", "Ⅲ-3 つまり、どうちがう？③ 70-71", "Ⅲ-4 つまり、どうちがう？④ 72-73", "Ⅲ-5 つまり、どうちがう？⑤ 74-75", "Ⅲ-6 たとえば、どうちがう？① 76-77", "Ⅲ-7 たとえば、どうちがう？② 78-79", "Ⅲ-8 たとえば、どうちがう？③ 80-81", "Ⅲ-9 たとえるなら、どうちがう？ 82-83", "Ⅲ-10 反対語を作ってみよう① 84-85", "Ⅲ-11 反対語を作ってみよう② 86-87", "Ⅲ-12 文章で考えてみよう① 88-89", "Ⅲ-13 文章で考えてみよう② 90-91", "Ⅲ-14 文章で考えてみよう③ 92-93", "Ⅲ-15 文章で考えてみよう④ 94-95", "Ⅳ-1 「だから・なぜなら」の形で書こう① 98-99", "Ⅳ-2 「だから・なぜなら」の形で書こう② 100-101", "Ⅳ-3 「だから・なぜなら」の形で書こう③ 102-103", "Ⅳ-4 理由を組み立てよう① 104-105", "Ⅳ-5 理由を組み立てよう② 106-107", "Ⅳ-6 理由を組み立てよう③ 108-109", "Ⅳ-7 理由を組み立てよう④ 110-111", "Ⅴ-1 総合テスト① 114-115", "Ⅴ-2 総合テスト② 116-117"] }
  ];
  function planBooks() { return S.books || []; } // 登録した教材はぜんぶプランに入る
  function setupPlan() {
    if (!S.plan) S.plan = { end: '2027-03-31', days: [1, 2, 3, 4, 5, 6] };
    PRESETS.forEach(function (pr) {
      if (S.books.some(function (b) { return b.preset === pr.key; })) return;
      var units = parseToc(pr.toc.join('\n'));
      var same = S.books.filter(function (b) { return !b.preset && b.units.length === units.length && b.units[0] === units[0]; })[0];
      if (same) { same.preset = pr.key; same.days = S.plan.days.slice(); return; } // 自分で貼り付けて登録ずみなら、それをそのまま使う（進みも消えない）
      S.books.push({ id: uid(), name: pr.name, units: parseToc(pr.toc.join('\n')), days: S.plan.days.slice(), mins: pr.mins, preset: pr.key });
    });
  }
  function estFinish(bk) { // このペースで1周目がおわる日
    var t = todayStr(), left = bk.units.length - Math.min(bookPos(bk, '9999'), bk.units.length);
    if (!left) return '';
    var doneToday = Object.keys((S.days[t] || { done: {} }).done).some(function (id) { return S.days[t].done[id].book === bk.id; });
    var d = doneToday ? addDays(t, 1) : t;
    for (var i = 0; i < 400; i++) {
      var dw = parse(d).getDay();
      if (!bk.days.length || bk.days.indexOf(dw) >= 0) { left--; if (!left) return d; }
      d = addDays(d, 1);
    }
    return '';
  }
  function md(d) { var x = parse(d); return (x.getMonth() + 1) + '/' + x.getDate(); }

  function todays() {
    var t = todayStr(), rv = reviewsOn(t), bq = booksOn(t, rv.map(function (k) { return k.title; }));
    var tq = testQuestsOn(t, rv.concat(bq).map(function (k) { return k.title; })); // 同じ内容が2回出ないように
    return rv.concat(tq, bq, dailyDrillOn(t, bq), plannedOn(t), extrasOn(t)); // ふくしゅう・テスト対策がいちばん上、おかわりは最後
  }
  // きょうの5問：勉強する日に「算数の5問」と「曜日で変わる1教科の5問」。
  // えらび方：今日の教材の単元 → ドリルでにがてだった種類（古い順）→ まだやっていない種類 → いちばん前にやった種類
  // その日の最初に決めたら、1日の中では変わらない（S.days[日].dq / dq2 に覚える）
  // まだ習っていない学年（例：小6のときの中1）の単元は、小学生モードではどこにも出さない（アプリのルール。4月に学年が上がると自動で出る）
  function gradeOk(id) { if (S.mode === 'junior' || !window.Brain) return true; return Brain.grade(id) <= Brain.gradeNow(S, todayStr()); }
  function okIds(ids) { return ids.filter(gradeOk); }
  if (window.Brain) Brain.setLimit(gradeOk);
  var DAY_SUBJ = { 0: 'en', 1: 'en', 2: 'jp', 3: 'sci', 4: 'en', 5: 'soc', 6: 'jp' }; // 英語は週2、国語は週2、理科・社会は週1
  function subjIds(subj) {
    var out = [];
    Drill.GROUPS.forEach(function (g) { if ((g.subj || 'math') === subj) out = out.concat(g.ids); });
    if (subj === 'math') out = S.mode === 'junior' ? Drill.GROUPS[1].ids.concat(Drill.GROUPS[0].ids) : Drill.GROUPS[0].ids;
    return okIds(out);
  }
  function pickSkills(t, bq, pool) {
    var pick = null, why = '', st = S.drill || {};
    (bq || []).forEach(function (k) { if (pick || k.review) return; var ids = Drill.skillsFor(k.title).filter(function (id) { return pool.indexOf(id) >= 0; }); if (ids.length) { pick = ids; why = 'book'; } });
    if (!pick) {
      var tw = testWeak(), dt = function (id) { return st[id] ? st[id].date : ''; };
      var weak = pool.filter(function (id) { var x = st[id]; return (x && x.last && x.last.length && x.last[x.last.length - 1] <= 3 && x.date < t) || (tw[id] && tw[id] < t && dt(id) < t); })
        .sort(function (a, b) { return dt(a) < dt(b) ? -1 : dt(a) > dt(b) ? 1 : 0; });
      if (weak.length) { pick = [weak[0]]; why = 'weak'; }
    }
    if (!pick) {
      var fresh = pool.filter(function (id) { return !st[id]; });
      if (fresh.length) { pick = [fresh[0]]; why = 'new'; }
      else { pick = [pool.slice().sort(function (a, b) { return st[a].date < st[b].date ? -1 : st[a].date > st[b].date ? 1 : 0; })[0]]; why = 'again'; }
    }
    return { ids: pick, why: why };
  }
  function dailyDrillOn(t, bq) {
    if (!window.Drill || S.dailyDrill === false) return [];
    if (S.plan && S.plan.days.length && S.plan.days.indexOf(parse(t).getDay()) < 0) return [];
    var r = S.days[t], subj = DAY_SUBJ[parse(t).getDay()];
    if (!r || !r.dq || !r.dq2) {
      r = dayRec(t);
      if (!r.dq) r.dq = pickSkills(t, bq, subjIds('math'));
      if (!r.dq2) { r.dq2 = pickSkills(t, bq, subjIds(subj)); r.dq2.subj = subj; }
      save();
    }
    var mk = function (id, d, label) {
      var names = d.ids.map(function (x) { return Drill.name(x); }).join('・');
      return { id: id, title: 'きょうの5問：' + names, cat: 'homework', stat: 'smart', mins: 10, daily: true, ids: d.ids, dqWhy: d.why, dqSubj: label };
    };
    return [mk('dq-' + t, r.dq, '算数'), mk('dq2-' + t, r.dq2, Drill.SUBJ[r.dq2.subj] || '')];
  }
  // おかわり：その日の分を全部クリアしたら、教材の次の項目を前倒しでできる（S.days[日].extras に教材idをためる）
  function extrasOn(date) {
    var r = S.days[date], out = [], cnt = {};
    if (!r || !r.extras) return out;
    r.extras.forEach(function (bid) {
      var bk = (S.books || []).filter(function (b) { return b.id === bid; })[0]; if (!bk) return;
      var base = bookPos(bk, date), dow = parse(date).getDay();
      if (!bk.days.length || bk.days.indexOf(dow) >= 0) base += 1; // 今日の分のつぎから
      var i = base + (cnt[bid] || 0); cnt[bid] = (cnt[bid] || 0) + 1;
      var len = bk.units.length, u = i % len;
      out.push({ id: 'bx-' + bk.id + '-' + i, title: bk.name + '：' + bk.units[u], cat: 'homework', stat: 'smart', mins: bk.mins || 0, book: bk.id, unit: u + 1, of: len, round: Math.floor(i / len) + 1, extra2: true });
    });
    return out;
  }
  function extrasLeft() {
    var r = S.days[todayStr()], used = r && r.extras ? r.extras.length : 0;
    return Math.max(0, (S.extraMax == null ? 1 : S.extraMax) - used);
  }
  function nextUnitTitle(bk) {
    var t = todayStr(), r = S.days[t], n = (r && r.extras ? r.extras.filter(function (x) { return x === bk.id; }).length : 0);
    var i = bookPos(bk, t) + n, dow = parse(t).getDay();
    if (!bk.days.length || bk.days.indexOf(dow) >= 0) i += 1;
    return bk.units[i % bk.units.length];
  }
  function nextTest() {
    var t = todayStr();
    return (S.tests || []).filter(function (x) { var l = daysBetween(t, x.date); return l >= 0 && l <= 30; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
  }
  // 目次の文字（iPhoneの「テキスト認識表示」でコピーしたもの）を項目に分ける
  // ページ番号は読み取って「（p.4-9）」のように次の項目の前のページまでを付ける
  function parseToc(text) {
    var rows = text.split(/\r?\n/).map(function (l) {
      l = l.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[\s　]+/g, ' ').trim();
      var pg = null, pe = null, m = l.match(/\s(?:p\.?\s*)?(\d{1,3})\s*[-~〜～]\s*(\d{1,3})\s*$/i); // 「46-47」のような範囲
      if (m) { pg = Number(m[1]); pe = Number(m[2]); l = l.slice(0, m.index).trim(); }
      else {
        m = l.match(/(?:[.．・…‥\-－ー─―_ ]{2,}|\s)\s*(?:p\.?\s*)?(\d{1,3})\s*$/i);
        if (m) { pg = Number(m[1]); l = l.slice(0, m.index).replace(/[.．・…‥_ ]+$/, '').trim(); }
      }
      return { t: l, p: pg, e: pe };
    }).filter(function (r) { return r.t && !/^(目次|もくじ|contents)$/i.test(r.t) && !/^[\d\s.]+$/.test(r.t); });
    return rows.map(function (r, i) {
      var t = r.t.slice(0, 34);
      if (r.p == null) return t;
      if (r.e != null) return t + '（p.' + r.p + (r.e > r.p ? '-' + r.e : '') + '）';
      var nx = rows.slice(i + 1).filter(function (x) { return x.p != null; })[0];
      var end = nx && nx.p > r.p ? nx.p - 1 : null;
      return t + '（p.' + r.p + (end && end > r.p ? '-' + end : end === r.p ? '' : '〜') + '）';
    });
  }
  function dayRec(date) {
    if (!S.days[date]) S.days[date] = { planned: 0, done: {} };
    return S.days[date];
  }
  function doneIds(date) { return Object.keys((S.days[date] || { done: {} }).done); }
  function notePlanned() {
    var t = todayStr(), n = todays().length, r = dayRec(t);
    if (r.planned !== n) { r.planned = n; save(); }
  }

  // ---- 集計（機能2・3）----
  function allDone() {
    var out = [];
    Object.keys(S.days).forEach(function (date) {
      var dn = S.days[date].done;
      Object.keys(dn).forEach(function (id) { out.push({ date: date, rec: dn[id] }); });
    });
    return out;
  }
  function totals() {
    var list = allDone(), mins = 0, stats = { smart: 0, focus: 0, shoot: 0, stamina: 0, tech: 0 }, cats = { homework: 0, task: 0, practice: 0 };
    list.forEach(function (x) {
      mins += Number(x.rec.mins) || 0;
      if (stats[x.rec.stat] != null) stats[x.rec.stat] += 1;
      if (cats[x.rec.cat] != null) cats[x.rec.cat] += 1;
    });
    return { clears: list.length, mins: mins, stats: stats, cats: cats };
  }
  function activeDays() { return Object.keys(S.days).filter(function (d) { return Object.keys(S.days[d].done).length > 0; }).sort(); }
  function streaks() {
    var act = activeDays(), set = {};
    act.forEach(function (d) { set[d] = 1; });
    var best = 0, run = 0, prev = null;
    act.forEach(function (d) { run = (prev && addDays(prev, 1) === d) ? run + 1 : 1; best = Math.max(best, run); prev = d; });
    var t = todayStr(), cur = 0, start = set[t] ? t : addDays(t, -1);
    while (set[start]) { cur++; start = addDays(start, -1); }
    var last = act.length ? act[act.length - 1] : null;
    var comeback = !!last && !set[t] && last < addDays(t, -1); // 2日以上あいた
    return { current: cur, best: best, days: act.length, last: last, comeback: comeback };
  }
  // レベル：EXP（クエスト1つ=1、特訓=1〜3）で上がる。上のレベルほど少しずつ多く必要（LV1→2は8、1つ上がるごとに+2、最大30）
  function lvNeed(n) { return Math.min(8 + 2 * (n - 1), 30); }
  function lvInfo(xp) { var lv = 1, base = 0; while (xp >= base + lvNeed(lv)) { base += lvNeed(lv); lv++; } return { level: lv, into: xp - base, need: lvNeed(lv) }; }
  function xpAt(level) { var b = 0; for (var n = 1; n < level; n++) b += lvNeed(n); return b; }
  function totalXP() { var x = totals().clears; Object.keys(S.days).forEach(function (d) { x += S.days[d].tk || 0; }); return x; }
  function levelNow() { return lvInfo(totalXP()).level; }
  function xpPerDay() { // めやすのペース：やった日（最近14日）の平均。記録が3日未満なら、今日のクエストの数（最低5）で見積もる
    var t = todayStr(), x = 0, n = 0;
    for (var i = 1; i <= 14; i++) { var r = S.days[addDays(t, -i)]; if (!r) continue; var c = Object.keys(r.done).length + (r.tk || 0); if (c) { x += c; n++; } }
    if (n >= 3) return x / n;
    return Math.max(5, todays().length);
  }
  function nextReward() { var lv = levelNow(); return (S.rewards || []).filter(function (r) { return r.level > lv; }).sort(function (a, b) { return a.level - b.level; })[0]; }
  // ごほうびまでの道のり：次のごほうびは大きなバー、その先は小さく
  function rewardCardHTML(compact) {
    var lv = levelNow(), x = totalXP(), up = (S.rewards || []).filter(function (r) { return r.level > lv; }).sort(function (a, b) { return a.level - b.level; });
    var wait = (S.wishes || []).filter(function (w) { return w.st === 'wait' || w.status === 'wait'; }).length;
    if (!up.length) return compact ? '' : '<button class="rw-card empty" data-act="go-card"><span class="pix">REWARD</span><b>' + (wait ? 'パパの返事まち（' + wait + 'こ）' : 'ほしいものを書いて、パパにおねがいしよう') + '</b><span class="small">「せんしゅ」のページの ほしいものリストから ▶</span></button>';
    var r = up[0], need = xpAt(r.level), pct = Math.min(100, Math.round(x / need * 100)), left = need - x;
    var h = '<button class="rw-card" data-act="go-card"><div class="row"><span class="pix">NEXT REWARD</span><span class="small">LV' + r.level + 'でゲット</span></div>';
    h += '<b class="rw-name">' + esc(r.text) + '</b><div class="rw-bar"><i style="width:' + pct + '%"></i><span>' + pct + '%</span></div>';
    h += '<div class="row"><span class="small">あと <b>' + left + '</b> EXP（いま LV' + lv + '）</span><span class="small">めやす ' + Math.max(1, Math.ceil(left / xpPerDay())) + '日</span></div>';
    if (!compact && up.length > 1) h += '<div class="rw-more">' + up.slice(1, 4).map(function (q) { return '<span>LV' + q.level + ' ' + esc(q.text) + '（' + Math.min(100, Math.round(x / xpAt(q.level) * 100)) + '%）</span>'; }).join('') + '</div>';
    if (!compact && wait) h += '<span class="small">パパの返事まち：' + wait + 'こ</span>';
    return h + '</button>';
  }
  function rewardAt(lv) { return (S.rewards || []).filter(function (r) { return r.level === lv; }); }
  function lvBanner(lv) {
    var h = '<div class="banner lvl">LEVEL UP!! LV' + lv + '</div>';
    rewardAt(lv).forEach(function (r) { h += '<div class="rw-get"><span class="small">ごほうびゲット！ パパに見せよう</span><br><b>' + esc(r.text) + '</b></div>'; });
    return h;
  }
  // 「どうだった？」の答えを、やることの名前ごとにまとめる
  function resultsByTitle(before) {
    var map = {}, order = [];
    Object.keys(S.days).sort().forEach(function (date) {
      if (before && date >= before) return; // before より前の日だけ数える
      var dn = S.days[date].done;
      Object.keys(dn).forEach(function (id) {
        var r = dn[id]; if (!r.res || !r.title || r.daily) return;
        if (!map[r.title]) { map[r.title] = []; order.push(r.title); }
        map[r.title].push({ date: date, res: r.res, why: r.why || '', probs: r.probs || null, cat: r.cat, stat: r.stat, book: r.book });
      });
    });
    return order.map(function (title) {
      var list = map[title], run = 0, masterDate = '';
      list.forEach(function (x) { run = x.res === 'good' ? run + 1 : 0; if (run >= 3 && !masterDate) masterDate = x.date; });
      var last3 = list.slice(-3);
      return { title: title, list: list, master: !!masterDate, masterDate: masterDate, now: last3.length === 3 && last3.every(function (x) { return x.res === 'good'; }) };
    });
  }

  // バッジ
  function badges() {
    var tt = totals(), st = streaks();
    var list = [
      ['FIRST', 'はじめてのクリア', tt.clears >= 1],
      ['3DAYS', '3日つづけた', st.best >= 3],
      ['7DAYS', '7日つづけた', st.best >= 7],
      ['14DAYS', '14日つづけた', st.best >= 14],
      ['30DAYS', '30日つづけた', st.best >= 30],
      ['30', 'クリア30回', tt.clears >= 30],
      ['100', 'クリア100回', tt.clears >= 100],
      ['300', 'クリア300回', tt.clears >= 300],
      ['WIN!', 'はじめてのYOU WIN', S.collection.length >= 1],
      ['BOX10', 'コレクション10こ', S.collection.length >= 10],
      ['PK10', 'PKで10ゴール', S.pk.goals >= 10],
      ['LIFT30', 'リフティング30回', S.lift.best >= 30],
      ['5HR', '合計5時間', tt.mins >= 300]
    ];
    return list.map(function (b) { return { code: b[0], label: b[1], got: b[2] }; });
  }

  // ---- 暗号 ----
  function dayNumber() { var d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); }
  function todaysCode() {
    var list = (S.codes || []).filter(function (c) { return c.trim(); });
    if (!list.length) list = DEFAULT_CODES;
    return list[dayNumber() % list.length].trim();
  }
  function revealOrder(n) {
    var a = [], seed = dayNumber() * 9301 + 49297;
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) { seed = (seed * 9301 + 49297) % 233280; var r = Math.floor(seed / 233280 * (j + 1)); var tmp = a[j]; a[j] = a[r]; a[r] = tmp; }
    return a;
  }

  // ---- 音 ----
  var actx = null;
  function beep(notes) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime;
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.06, t + i * 0.09); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.12);
        o.connect(g); g.connect(actx.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.13);
      });
    } catch (e) { /* 音が出せない環境では何もしない */ }
  }

  // ---- 画面 ----
  var tab = 'quest';
  var screen = document.getElementById('screen');
  var pop = document.getElementById('pop');
  var pinOk = false;

  var BACK_TABS = ['brain', 'dict', 'drillplay', 'games', 'pk', 'lift', 'drib', 'avatar', 'manage', 'pin'];
  // 英語の読み上げ：iPhoneに入っている英語の声（端末の中だけ。外には送らない）
  function sayVoice() { if (!window.speechSynthesis) return null; var all = speechSynthesis.getVoices() || [], vs = all.filter(function (v) { return /^en[-_]US/i.test(v.lang); }); if (!vs.length) vs = all.filter(function (v) { return /^en/i.test(v.lang); }); var pref = ['Samantha', 'Ava', 'Allison', 'Susan', 'Alex', 'Google US English']; for (var i = 0; i < pref.length; i++) for (var j = 0; j < vs.length; j++) if (vs[j].name.indexOf(pref[i]) === 0) return vs[j]; return vs[0] || null; }
  function sayEn(t, slow) { try { if (!window.speechSynthesis || !t) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; var v = sayVoice(); if (v) u.voice = v; u.rate = slow ? 0.6 : 0.9; speechSynthesis.speak(u); } catch (e) {} }
  function enOf(p, judged) { // 問題から読み上げる英語を取り出す（答える前は答えを読まない）
    if (p.say) return p.say;
    if (!Drill.G[p.id] || Drill.G[p.id].subj !== 'en') return '';
    var plain = p.q.replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').trim(), ascii = /^[\x20-\x7E’]+$/;
    var m = /<span class="en">([^<]+)<\/span>/.exec(p.q), blank = /\(\s*\)/, mt = m ? m[1].replace(/&nbsp;/g, ' ') : '';
    if (!judged) return m && !blank.test(mt) ? mt : '';
    if (ascii.test(plain) && blank.test(plain)) return plain.replace(blank, p.a).replace(/\s+/g, ' ');
    if (m && blank.test(mt)) return mt.replace(blank, p.a).replace(/\s+/g, ' ');
    if (ascii.test(p.a)) return p.a;
    return mt;
  }
  function sayBtns(t, big) { return t ? '<div class="say-row' + (big ? ' big' : '') + '"><button class="say-play" data-act="say" data-v="' + esc(t) + '" aria-label="聞く">🔊</button><div class="say-side"><span class="say-lab">' + (big ? 'タップでもう一度聞く' : '英語の音声') + '</span><button class="say-slow" data-act="say-slow" data-v="' + esc(t) + '">🐢 ゆっくり聞く</button></div></div>' : ''; }
  function render() {
    var navOn = tab === 'drillplay' ? (dr && dr.league ? 'match' : 'drill') : (tab === 'games' || tab === 'pk' || tab === 'lift' || tab === 'drib') ? 'quest' : tab === 'box' ? 'card' : tab;
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === navOn); });
    document.body.classList.toggle('focus-mode', tab === 'drillplay');
    var ps0 = document.querySelector('.passage'), psKey = ps0 && ps0.querySelector('.psg-t') ? ps0.querySelector('.psg-t').textContent : '', psX = ps0 ? ps0.scrollLeft : 0;
    renderInner();
    kanjiPoly(screen); // 「6角形」→「六角形」（教科書・指導要領の書き方）
    fitSvgText(screen); // 図の字が 図や箱から はみ出さないよう、その端末の字の大きさで はかって ちぢめる
    if (window.Ruby && !rubySkip()) Ruby.apply(screen); // 小学校で習わない漢字に ふりがな（漢字の読み・書きの単元はつけない）
    glueKinsoku(screen); // 「）」「。」が行の頭に、「（」が行の終わりに来ないよう、となりの言葉とくっつける
    if (tab === 'drillplay' && dr && !dr.lesson && dr.phase === 'q' && dr.probs && dr.probs[dr.i] && dr.probs[dr.i].say && dr.saidK !== dr.i + ':' + dr.probs[dr.i].say) { dr.saidK = dr.i + ':' + dr.probs[dr.i].say; sayEn(dr.probs[dr.i].say); } // リスニングは出たらすぐ1回読む
    var ps1 = document.querySelector('.passage'); // 長文：同じ文章なら読んでいた位置を残し、答えたあとは線を引いた所を見せる
    if (ps1) { var ev = ps1.querySelector('mark.ev'); if (ev) { var r1 = ps1.getBoundingClientRect(), r2 = ev.getBoundingClientRect(); ps1.scrollLeft += (r2.right - r1.right) + 44; } else if (psKey && ps1.querySelector('.psg-t') && ps1.querySelector('.psg-t').textContent === psKey) ps1.scrollLeft = psX; }
    if (BACK_TABS.indexOf(tab) >= 0 && !(tab === 'drillplay' && dr && (dr.memo || (dr.league && dr.phase === 'q')))) {
      var mid = tab === 'drillplay' && dr && dr.phase !== 'end' && (dr.ok.length || dr.i);
      screen.insertAdjacentHTML('afterbegin', '<button class="backbar' + (sure === 'nav' ? ' sure' : '') + '" data-act="nav-back">◀ ' + (sure === 'nav' ? 'もう一度おすと、やめてもどる' : (tab === 'drillplay' && dr && dr.lesson ? '授業をやめる' : 'もどる')) + '</button>');
    }
  }
  // ふりがなをつけない単元：答えが漢字の読み・書き・部首・字の形になる単元（ふりがなが答えを教えてしまうため）
  // 多角形・角柱の名前は漢数字で書く（例：正六角形、五角柱）。正4角形は正方形、正3角形は正三角形。問題を作る所は数字のままなので、画面に出す直前に直す
  var KJN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];
  function kjPoly(t) { return t.replace(/(正)?(\d+)角(形|柱)/g, function (m0, sei, n, k) { n = +n; if (!KJN[n]) return m0; if (sei && k === '形' && n === 4) return '正方形'; return (sei || '') + KJN[n] + '角' + k; }); }
  function kanjiPoly(root) { if (!root) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, a = []; while ((n = w.nextNode())) if (/\d角[形柱]/.test(n.nodeValue)) a.push(n); a.forEach(function (x) { x.nodeValue = kjPoly(x.nodeValue); }); }
  // 図（SVG）の字を、その端末で実際に はかって、図の はば・字が入っている箱の はばに おさまるよう ちぢめる（iPhone は字が少し広いことがある）
  function fitSvgText(root) {
    if (!root || !root.querySelectorAll) return;
    [].forEach.call(root.querySelectorAll('svg'), function (svg) {
      var vb = svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
      var rects = [].filter.call(svg.querySelectorAll('rect'), function (r) { return !r.closest('[transform]') && r.getAttribute('fill') !== 'none'; }).map(function (r) { return { x: +r.getAttribute('x') || 0, y: +r.getAttribute('y') || 0, w: +r.getAttribute('width') || 0, h: +r.getAttribute('height') || 0 }; });
      [].forEach.call(svg.querySelectorAll('text'), function (t) {
        if (t.closest('[transform]') || !(t.textContent || '').trim()) return;
        if (t.dataset.fitW) { t.removeAttribute('textLength'); t.removeAttribute('lengthAdjust'); if (t.dataset.fitW !== 'orig') t.setAttribute('textLength', t.dataset.fitW); }
        else t.dataset.fitW = t.getAttribute('textLength') || 'orig';
        var b; try { b = t.getBBox(); } catch (e) { return; } if (!b || !b.width) return;
        var cx = b.x + b.width / 2, cy = b.y + b.height / 2, L = vb.x + 2, R = vb.x + vb.width - 2;
        var box = rects.filter(function (r) { return r.w > 0 && cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h; }).sort(function (p, q) { return p.w * p.h - q.w * q.h; })[0];
        if (box && box.w < vb.width * 0.9) { L = Math.max(L, box.x + 4); R = Math.min(R, box.x + box.w - 4); }
        var xs = t.getAttribute('x'); if (!xs || /[\s,]/.test(xs.trim())) return; // x が1つの字だけ
        if (t.dataset.fitX) xs = t.dataset.fitX; else t.dataset.fitX = xs;
        var x = +xs, an = t.getAttribute('text-anchor') || 'start', W = R - L, nw = b.width;
        if (nw > W + 0.5) { t.setAttribute('textLength', W.toFixed(1)); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); nw = W; } // 入りきらない → ちぢめる
        var x0 = an === 'middle' ? x - nw / 2 : an === 'end' ? x - nw : x, dx = 0; // はしから出る → 内側へ ずらす
        if (x0 < L) dx = L - x0; else if (x0 + nw > R) dx = R - (x0 + nw);
        t.setAttribute('x', (x + dx).toFixed(1));
      });
      var y0 = vb.y, y1 = vb.y + vb.height; // 字が 図の上や下から 出るときは、図の高さを のばす
      [].forEach.call(svg.querySelectorAll('text'), function (t) { if (t.closest('[transform]')) return; var b; try { b = t.getBBox(); } catch (e) { return; } if (!b || !b.height) return; y0 = Math.min(y0, b.y - 2); y1 = Math.max(y1, b.y + b.height + 2); });
      if (y0 < vb.y - 0.5 || y1 > vb.y + vb.height + 0.5) svg.setAttribute('viewBox', vb.x + ' ' + y0.toFixed(1) + ' ' + vb.width + ' ' + (y1 - y0).toFixed(1));
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitSvgText(document.getElementById('screen')); });
  function glueKinsoku(root) {
    if (!root) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { var v = n.nodeValue; if (/^[）」』)】、。，．！？]/.test(v) && n.previousSibling && n.previousSibling.tagName === 'WBR') n.parentNode.removeChild(n.previousSibling); if (/^[）」』)】、。，．！？]/.test(v) && n.previousSibling && n.previousSibling.nodeType === 1 && n.previousSibling.tagName !== 'BR') list.push([n, 'c']); else if (/[（「『(【]$/.test(v) && n.nextSibling && n.nextSibling.nodeType === 1 && n.nextSibling.tagName !== 'BR') list.push([n, 'o']); }
    function edge(el, last) { // el の中の いちばん はし（last=true は うしろ）の字、または ふりがな（ruby）
      for (var c = el; c && c.nodeType === 1 && c.tagName !== 'RUBY';) { var k = last ? c.lastChild : c.firstChild; while (k && k.nodeType === 3 && !k.nodeValue) k = last ? k.previousSibling : k.nextSibling; if (!k) return null; if (k.nodeType === 3) return k; c = k; }
      return c;
    }
    list.forEach(function (x) {
      var t = x[0], par = t.parentNode; if (!par || par.closest && par.closest('svg')) return;
      var c = x[1] === 'c', re = c ? /^[）」』)】、。，．！？]+/ : /[（「『(【]+$/, m = re.exec(t.nodeValue); if (!m) return; m = m[0];
      var sib = c ? t.previousSibling : t.nextSibling, e = edge(sib, c); if (!e) return;
      if (e.nodeType === 3) e.nodeValue = c ? e.nodeValue + m : m + e.nodeValue; // 字の となりに うつす（いっしょに 改行される）
      else { var g = document.createElement('span'); g.className = 'rbw'; e.parentNode.insertBefore(g, e); if (c) { g.appendChild(e); g.appendChild(document.createTextNode(m)); } else { g.appendChild(document.createTextNode(m)); g.appendChild(e); } }
      t.nodeValue = c ? t.nodeValue.slice(m.length) : t.nodeValue.slice(0, -m.length);
    });
  }
  var RUBY_SKIP = ['jp_yomi', 'jp_yomi2', 'jp_yomi3', 'jp_yomi4', 'jp_kaki', 'jp_kaki2', 'jp_doukun', 'jp_bushu', 'jp_yoji', 'jp_juku', 'jp_imi', 'jp_okuri'];
  function rubySkip() { if (tab !== 'drillplay' || !dr) return false; var u = dr.lesson ? dr.lesson.id : ((dr.cur || (dr.probs && dr.probs[dr.i]) || {}).id); return !!(u && RUBY_SKIP.indexOf(u) >= 0); }
  function renderInner() {
    if (tab === 'quest') { notePlanned(); screen.innerHTML = questHTML(); }
    else if (tab === 'record') screen.innerHTML = recordHTML();
    else if (tab === 'card') screen.innerHTML = cardHTML() + skillCardsHTML() + boxHTML();
    else if (tab === 'box') screen.innerHTML = boxHTML();
    else if (tab === 'pin') screen.innerHTML = pinHTML();
    else if (tab === 'manage') screen.innerHTML = manageHTML();
    else if (tab === 'pk') { screen.innerHTML = pkHTML(); mountPK(); }
    else if (tab === 'games') screen.innerHTML = gamesHTML();
    else if (tab === 'avatar') { screen.innerHTML = avatarHTML(); mountAvatar(); }
    else if (tab === 'lift') { screen.innerHTML = liftHTML(); mountLift(); }
    else if (tab === 'drib') { screen.innerHTML = dribHTML(); mountDrib(); }
    else if (tab === 'drill') screen.innerHTML = drillMenuHTML();
    else if (tab === 'dict') screen.innerHTML = dictHTML();
    else if (tab === 'brain') screen.innerHTML = brainHTML();
    else if (tab === 'match') screen.innerHTML = matchTabHTML();
    else if (tab === 'drillplay') { screen.innerHTML = srcSmall(drillHTML()); mountScratch(); setTimeout(boxIntoView, 0); }
    if (tab !== 'drillplay') memoFab();
    var dock = screen.querySelector('.dr-dock'); screen.style.paddingBottom = dock ? (dock.offsetHeight + 16 + (memoCtx() ? 58 : 0)) + 'px' : ''; // v86：計算メモのボタンの分も空けて、「ここがわからない」がかくれないように
    if (tab === 'drillplay') memoFab();
  }

  function hudHTML() {
    var tt = totals(), level = levelNow(), li = lvInfo(totalXP()), xp = Math.floor(li.into / li.need * 10), d = new Date();
    var h = '<header class="hud"><button class="face face-btn" data-act="avatar" aria-label="キャラをかえる">' + myFace() + '</button>';
    h += '<div class="hud-main"><div class="row"><span class="pix" style="font-size:11px;color:var(--yellow)">' + esc(S.name || 'PLAYER 1') + '</span>';
    h += '<span class="pix" style="font-size:11px;color:var(--green)">LV ' + String(level).padStart(2, '0') + '</span></div><div class="xp">';
    for (var i = 0; i < 10; i++) h += '<i class="' + (i < xp ? 'on' : '') + '"></i>';
    h += '</div><div class="row"><span class="small">' + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + DOW[d.getDay()] + '）</span>';
    h += '<span><button class="gear" data-act="sound" aria-label="音のオンオフ">' + (S.sound ? '音 ON' : '音 OFF') + '</button> <button class="gear gear-ico" data-act="manage" aria-label="設定（パパ用）"><svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M7 0h2v2h2v1h1v-1h2v2h-1v1h1v2h2v2h-2v2h-1v1h1v2h-2v-1h-1v1H9v2H7v-2H5v-1H4v1H2v-2h1v-1H2V9H0V7h2V5h1V4H2V2h2v1h1V2h2zM6 6v4h4V6z"/></svg></button></span></div></div></header>';
    return h;
  }

  function questHTML() {
    var list = todays(), done = doneIds(todayStr());
    var doneCount = list.filter(function (k) { return done.indexOf(k.id) >= 0; }).length;
    var h = hudHTML();
    h += coachHTML(list, done, doneCount);
    h += rewardCardHTML(false);
    var nt = S.mode === 'junior' ? nextTest() : null;
    if (nt) {
      var ntl = daysBetween(todayStr(), nt.date);
      h += '<div class="test-count"><span class="pix">TEST</span><span>' + esc(nt.name) + (ntl === 0 ? '　<b>今日だ！がんばれ！</b>' : 'まで　あと<b>' + ntl + '</b>日') + '</span></div>';
    }
    h += '<div class="step-h"><span class="step-n">1</span><span class="step-t">今日のメニュー<span class="pix">TEAM</span></span><span class="step-c">' + (list.length && doneCount === list.length ? '<b class="ok">CLEAR</b>' : 'あと<b>' + (list.length - doneCount) + '</b>') + '</span></div>';
    if (list.length) h += '<div class="menu-bar"><i style="width:' + Math.round(doneCount / list.length * 100) + '%"></i></div>';
    if (!list.length) {
      h += '<div class="empty">今日のクエストはまだないよ。<br>パパに登録してもらおう</div>';
    } else {
      h += '<div class="quests">';
      list.forEach(function (k) {
        var isDone = done.indexOf(k.id) >= 0, c = CATS[k.cat] || CATS.task, s = STATS[k.stat] || STATS.focus;
        h += '<button class="quest' + (isDone ? ' done' : '') + (k.review ? ' review' : '') + (k.test ? ' testq' : '') + '" data-act="toggle" data-id="' + k.id + '" style="--qc:' + (k.daily ? (SUBJ_COLOR[k.dqSubj] || c.color) : k.review ? '#FFFFFF' : k.cat === 'practice' ? '#FF4F8B' : c.color) + '"';
        h += ' aria-label="' + esc(k.title) + (isDone ? '（クリア済み）' : '（タップでクリア）') + '">';
        h += '<span class="tag' + (k.review || k.test ? ' rv' : '') + '" style="color:' + (isDone ? 'var(--muted)' : (k.review ? '#000' : k.daily ? (SUBJ_COLOR[k.dqSubj] || c.color) : k.test ? '#A50044' : (k.cat === 'practice' ? '#FF6FA5' : c.color))) + '">' + (k.review ? (k.check ? 'チェック' : 'ふくしゅう') : k.daily ? esc(k.dqSubj) : k.test ? 'テスト' : k.extra2 ? 'おかわり' : c.label) + '</span>';
        h += '<span class="name">' + esc(k.daily ? k.title.replace(/^きょうの5問[：:]\s*/, '') : k.title) + '<span class="sub">' + (k.review ? (window.Drill && Drill.skillsFor(k.title).length ? 'アプリの問題5問でふくしゅう' + (k.check ? '（4問正解で卒業チェック合格）' : '') : k.check ? 'できたか1週間後のチェック！バッチリで卒業' : (probsText(k.probs) ? probsText(k.probs) + ' をもう一度' : 'まえにむずかしかった所をもう一度')) + (k.why && WHY[k.why] ? '（' + WHY[k.why].label + '）' : '') : k.daily ? (k.dqSubj === '算数' ? '算数の5問　' : k.dqSubj + 'の5問　') + ({ book: '今日の本と同じ単元', weak: 'まえにむずかしかった種類', 'new': 'はじめての種類', again: 'ひさしぶりの種類' })[k.dqWhy] + (k.done ? '' : '') : k.test ? esc(k.test) + 'まであと' + k.left + '日' + (k.weak ? '・にがてを先に' : k.fresh ? '・まだやっていない所' : '・はんいのふくしゅう') : k.book ? s.label + ' +1　' + (k.round > 1 ? k.round + '周目 ' : '') + k.unit + '/' + k.of : s.label + ' +1' + (k.mins ? '　' + k.mins + '分' : '')) + '</span></span>';
        h += '<span class="end' + (isDone ? ' on' : '') + '">' + (isDone ? '✓' : (k.daily || (k.review && window.Drill && Drill.skillsFor(k.title).length) ? '▶' : '')) + '</span></button>';
      });
      h += '</div>';
    }
    var msg = Array.from(todaysCode());
    var showN = list.length ? Math.round(msg.length * doneCount / list.length) : 0;
    var order = revealOrder(msg.length).slice(0, showN);
    var fakes = '#%&@$*+=?!', blocks = ['#EDBB00', '#4A90E2', '#A50044', '#EDBB00', '#004D98'];
    h += '<section class="code"><div class="row"><span class="pix" style="font-size:12px;color:var(--yellow)">CHEAT CODE</span>';
    h += '<span class="pix" style="font-size:9px;color:var(--green)">' + (msg.length ? Math.round(showN / msg.length * 100) : 0) + '%</span></div>';
    h += '<div class="code-chars" aria-label="パパからの暗号">';
    msg.forEach(function (ch, idx) {
      if (order.indexOf(idx) >= 0) h += '<span class="open">' + esc(ch) + '</span>';
      else h += '<span class="hide" style="background:' + blocks[idx % blocks.length] + '">' + fakes[(idx * 7) % fakes.length] + '</span>';
    });
    h += '</div><span class="small" style="color:#9FD9AE">パパからの暗号。クエストをクリアすると少しずつ読める</span></section>';
    if (list.length && doneCount === list.length && (S.books || []).length && extrasLeft() > 0) {
      h += '<section class="extra"><div class="row"><span class="pix" style="font-size:11px;color:var(--gold)">BONUS STAGE</span><span class="small">おかわり あと' + (S.extraMax >= 99 ? '∞' : extrasLeft()) + 'こ</span></div>';
      h += '<p class="small" style="margin:4px 0 8px">今日の分はぜんぶクリア！ もっとやりたいなら、つぎの項目を先にやれるよ</p>';
      S.books.forEach(function (bk) { h += '<button class="btn sub" data-act="extra" data-v="' + bk.id + '">' + esc(bk.name) + '：' + esc(nextUnitTitle(bk)) + '</button>'; });
      h += '</section>';
    }
    var kl = kicksLeft(), ll = liftsLeft(), any = kl || ll;
    h += '<div class="step-h"><span class="step-n">2</span><span class="step-t">特訓<span class="pix">TRAINING</span></span></div><button class="pkbar drillbar" data-act="go-drill"><span class="dr-go">特訓する（自主練）▶</span><span class="small">' + ((S.days[todayStr()] || {}).tk ? '今日 +' + S.days[todayStr()].tk + ' EXP' : 'やるほどレベルアップ') + '</span></button>';
    var lgm = lg('math'), lgOk = LSUBJ.some(function (x) { return lgPool(x[0]).length; });
    h += '<div class="step-h"><span class="step-n">3</span><span class="step-t">試合<span class="pix">MATCH</span></span></div><button class="pkbar drillbar" data-act="go-match"><span class="dr-go">試合で力だめし ▶</span><span class="small">' + (lgOk ? '勝つと +3 EXP・算数は' + LDIVS[lgm.div] + ' ' + lgRank('math') + '位' : '特訓を1回やると出られる') + '</span></button>';
    h += '<div class="step-h"><span class="step-n">4</span><span class="step-t">ごほうびタイム<span class="pix">NIGHT</span></span></div>';
    h += '<button class="pkbar' + (any ? ' ready' : '') + '" data-act="games"><span class="pix" style="font-size:12px">NIGHT GAME</span>';
    h += '<span class="small">' + (any ? (S.freePlay ? 'ためし中：何回でも遊べる' : 'PK ' + kl + '本・リフティング ' + ll + '回・ドリブル ' + dribsLeft() + '回') : (doneIds(todayStr()).length ? '今日はあそびおわった' : 'クエストをクリアするとあそべる')) + '</span></button>';
    h += '<button class="pkbar libbar" data-act="library"><span class="lib-go">📚 図書室<span class="pix">LIBRARY</span></span><span class="small">朔空とパパゴリラの物語を読む</span></button>';
    h += infoStrips();
    return h;
  }

  // 図書室：本だな（../books/）をアプリの中で開く。読んだ所は本だな側に保存される
  function openLibrary() {
    if (document.getElementById('library')) return;
    var w = document.createElement('div'); w.id = 'library';
    w.innerHTML = '<div class="lib-top"><button class="btn sub" data-lib="close">◀ ホームへもどる</button><span class="pix">LIBRARY</span></div><iframe src="../books/" title="図書室"></iframe>';
    document.body.appendChild(w);
    w.querySelector('[data-lib="close"]').onclick = function () { w.remove(); };
  }

  // マスタープランとごほうびを1行ずつの細い帯に
  function infoStrips() {
    var h = '';
    if (S.plan && planBooks().length && S.mode !== 'junior') {
      var pl = daysBetween(todayStr(), S.plan.end);
      h += '<div class="strip"><span class="pix" style="color:var(--gold)">PLAN</span><span>小学校マスターまで あと<b>' + Math.max(0, pl) + '</b>日<span class="strip-sub">' + planBooks().map(function (bk) {
        return esc(bk.name.slice(0, 8)) + ' ' + Math.min(bookPos(bk, '9999'), bk.units.length) + '/' + bk.units.length; }).join('　') + '</span></span></div>';
    }
    return h;
  }

  var SUBJ_COLOR = { '算数': '#5AA9E6', '国語': '#FF6B6B', '英語': '#EDBB00', '理科': '#4CD07D', '社会': '#C08CFF' };
  var COACH = ['............', '...CCCCCC...', '..CCCCCCCC..', '..CCCYYCCC..', '.VVVVVVVVVV.', '..SSSSSSSS..', '..SESSSSES..', '..SSSSSSSS..', '..SSMSSMSS..', '...SSMMSS...', '....SSSS.WW.', '..RRRRRRRWW.'];
  var COACH_PAL = { C: '#004D98', Y: '#EDBB00', V: '#002B5C', S: '#F1C9A0', E: '#000', M: '#7A2E1F', W: '#C8C8C8', R: '#A50044' };
  // 相棒（コーチ）が「次にやること」を一言で案内する
  function coachHTML(list, done, doneCount) {
    var st = streaks(), t = todayStr(), tk = (S.days[t] || {}).tk || 0, next = null, msg, sub = '';
    list.forEach(function (k) { if (!next && done.indexOf(k.id) < 0) next = k; });
    if (!list.length) msg = '今日のメニューはないよ。特訓でレベル上げしよう！';
    else if (next) {
      var nm = next.daily ? (next.dqSubj === '算数' ? '算数の5問' : 'きょうの5問（' + next.dqSubj + '）') : next.title;
      if (!doneCount && st.comeback) msg = 'おかえり！ まずは「' + esc(nm) + '」から、また始めよう';
      else if (next.review) msg = 'まずは「' + esc(nm) + '」のふくしゅう！ にがてを今日つぶそう';
      else if (next.daily) msg = (doneCount ? 'つぎは' : 'まずは') + esc(nm) + (next.dqSubj === '算数' ? '。まちがえても大丈夫、いっしょにとこう！' : '。5問だけ、いこう！');
      else msg = (doneCount ? 'いいね！ つぎは' : 'まずは') + '「' + esc(nm) + '」。終わったらタップ！';
      sub = doneCount ? 'メニュー あと' + (list.length - doneCount) + 'つ' : (st.current >= 2 ? st.current + '日つづけてるよ！' : '');
    } else if (!tk) { msg = 'メニュー完了、ナイス！ 特訓でレベル上げしてから NIGHT GAME だ'; if (jtDue().length) sub = '今月の実力テスト（' + JT_NAME[jtDue()[0]] + '）がまだだよ。特訓のページから'; }
    else msg = '完ぺきな1日！ NIGHT GAME で遊ぼう';
    var qnr = nextReward(), sdue = window.Stuck ? stDueToday() : null;
    if (sdue) { msg = 'まずは、きのう止まった所を1問だけ確かめよう（' + esc(Drill.name(sdue.u)) + '）'; sub = esc(sdue.lab); }
    else if (qnr && xpAt(qnr.level) - totalXP() <= 5) sub = 'ごほうびまで あと' + (xpAt(qnr.level) - totalXP()) + ' EXP！';
    var go = sdue ? 'recheck' : next ? next.id : !list.length || !tk ? 'drill' : 'games';
    return '<button class="coach" data-act="coach" data-v="' + go + '"><div class="face coach-face" role="img" aria-label="相棒コーチ">' + faceHTML(COACH, COACH_PAL) + '</div><div class="bubble"><span class="pix">COACH</span><b>' + msg + '</b>' + (sub ? '<span class="bsub">' + esc(sub) + '</span>' : '') + '<span class="go">GO ▶</span></div></button>';
  }


  // ---- サッカーゲーム：ナイトPK ----
  // 0〜1の「うまさ」。クリアを重ねるほど1に近づく（上がり方はだんだんゆっくり）
  function skill(n) { return 1 - Math.exp(-n / 30); }
  function pkSkills() {
    var s = JSON.parse(JSON.stringify(totals().stats)), lgS = S.lgStat || { n: 0, w: 0 }, tkN = 0;
    Object.keys(S.days).forEach(function (d) { tkN += S.days[d].tkN || 0; });
    s.focus += tkN * 0.5; s.tech += lgS.n * 0.5; s.shoot += lgS.w; // 特訓・試合でも能力が育つ
    var r = { shoot: skill(s.shoot), tech: skill(s.tech), focus: skill(s.focus), stamina: skill(s.stamina) };
    var bonus = { dribbler: 'tech', striker: 'shoot', winger: 'focus' }[(S.avatar || {}).type]; // タイプのとくい
    if (bonus) r[bonus] = Math.min(1, r[bonus] + 0.12);
    return r;
  }
  function kicksMax() {
    var n = doneIds(todayStr()).length; if (!n) return 0;
    return n * 2 + Math.floor(pkSkills().stamina * 3); // 1クリア＝2本、スタミナでおまけ
  }
  function kicksLeft() { if (S.freePlay) return 99; var r = S.days[todayStr()]; return Math.max(0, kicksMax() - ((r && r.kicks) || 0)); }
  function shown(n) { return S.freePlay ? '∞' : n; } // ためし中は「∞」と表示
  var pkGame = null, pkTrick = 'normal';
  var KABEO = {
    save: ['ハッハッハ！そんなシュート、あくびが出るぜ〜', 'オレ様は鉄壁のカベオ！10年早いわ！', 'ねぇねぇ、今どんな気持ち？どんな気持ち〜？', 'ZZZ…あ、ごめん。寝てても止められたわ', 'もっと練習してから出直してきな〜！', 'おしりで止めてもよかったな〜♪', 'カベオ様の前では、ボールもおじぎするのさ', 'そのシュート、スローモーションかと思ったぜ！', 'パパにも見せてやりたいぜ、オレ様の神セーブ！', 'クエストさぼってない？シュートがへなちょこだぞ〜'],
    catch: ['ふわっと来ると思ったぜ〜！お見通しだ！', 'はい、キャッチ〜。かわいいシュートだね〜', 'オレ様は動かない。なぜなら最強だから！'],
    over: ['どこけってんだ〜？宇宙か？', 'ボールが星になったぞ〜！ナイス流れ星！', 'あーあ、ボール取りに行くのオマエな！'],
    wide: ['え、ゴールここだよ？見えてる〜？', 'オレ様にビビってはずしたな？'],
    post: ['ポストくん、ナイスセーブ！オレ様の相棒だぜ', 'あぶね〜…じゃなくて、計算どおりだ！'],
    goal: ['ば、ばかな…！今のはたまたまだ！たまたま！', 'うわーん！ママー！', 'ちょ、ちょっと油断しただけだし！', 'なかなかやるな…でも次は止める！絶対！', 'い、今のはゴールじゃない！…ゴールです…']
  };
  var PK_MSG = { goal: ['GOOOL!', 'ゴール！'], save: ['SAVE', 'シュート力を育てると、止められにくくなるよ'], catch: ['CATCH', 'よまれてキャッチされた'], over: ['OVER', 'ふかしちゃった。パワーは金色で止めよう'], wide: ['MISS', 'わくの外。もう少し内側へ'], post: ['POST!', 'ポストに当たった！おしい'] };
  function pkHTML() {
    var lv = levelNow(), sk = pkSkills(), r = S.days[todayStr()] || {}, kl = kicksLeft();
    var h = '<h1 class="title-banner pk-title">NIGHT PK</h1>';
    h += '<div class="pk-hud"><span>のこり <b class="pix" id="pk-left">' + shown(kl) + '</b> 本</span><span>今日 <b class="pix" id="pk-today">' + (r.pkGoals || 0) + '</b> ゴール</span></div>';
    h += '<div class="pk-stage" data-act="pk-tap"><canvas id="pk-cv" width="180" height="220" aria-label="PK戦"></canvas><div id="pk-msg" class="pk-msg" hidden></div></div>';
    h += '<button class="btn pk-tap" data-act="pk-tap" id="pk-btn"' + (kl ? '' : ' disabled') + '>' + (kl ? 'けりにいく！' : 'また明日') + '</button>';
    h += '<p class="note" id="pk-help" style="text-align:center">' + (kl ? '1回目のタップでねらう場所（上下左右に動くよ）、2回目でパワー。金色で止めると強いシュート。最初は金色まで届きにくいけど、シュート力が育つと届くようになるよ（行きすぎの赤はふかし）' : (doneIds(todayStr()).length ? '今日の分はけりおわったよ。また明日クエストをクリアしてけろう！' : 'クエストを1つクリアすると2本けれるよ')) + '</p>';
    h += '<section class="panel"><h2>わざ</h2><div class="tricks">';
    var sig = Sprite.typeOf(S.avatar).sig;
    PKGame.TRICKS.forEach(function (t) {
      var need = t.id === sig ? Math.ceil(t.lv / 2) : t.lv, ok = S.freePlay || lv >= need; // ためし中は全部使える // タイプの得意技は早くおぼえる
      h += '<button class="trick' + (pkTrick === t.id ? ' on' : '') + '"' + (ok ? ' data-act="pk-trick" data-v="' + t.id + '"' : ' disabled') + '><span>' + (ok ? t.name : '？？？') + '</span><span class="small">' + (ok ? t.tip : 'LV' + need + 'でおぼえる') + (t.id === sig ? '（とくい技）' : '') + '</span></button>';
    });
    h += '</div></section>';
    h += '<section class="panel"><h2>能力のききめ</h2>';
    [['shoot', 'パワーが高くまで届く・シュートが速くなる'], ['tech', 'ねらいがゆっくり動く'], ['focus', 'パワーがゆっくり動く'], ['stamina', 'けれる本数が増える']].forEach(function (a) {
      h += '<div class="pstat"><span class="pix lab">' + STATS[a[0]].short + '</span><span class="jp small">' + a[1] + '</span><span class="meter"><i style="width:' + Math.round(sk[a[0]] * 100) + '%;background:' + STATS[a[0]].color + '"></i></span></div>';
    });
    h += '<p class="note">クエストをこなすほど能力が育って、PKがうまくなるよ。通算 ' + S.pk.goals + ' ゴール／' + S.pk.shots + ' 本。1日のさいこう ' + S.pk.best + ' ゴール。</p></section>';
    h += '<button class="btn sub" data-act="games">もどる</button>';
    return h;
  }
  function mountPK() {
    var cv = document.getElementById('pk-cv');
    pkGame = PKGame(cv, { av: S.avatar, kickFoot: S.avatar.foot, num: Sprite.typeOf(S.avatar).num, skills: pkSkills(), level: levelNow(), beep: beep, onResult: pkResult });
  }
  function pkSetBtn(text, enabled) { var b = document.getElementById('pk-btn'); if (b) { b.textContent = text; b.disabled = !enabled; } }
  function pkTap() {
    if (!pkGame) return;
    var ph = pkGame.phase();
    if (ph === 'idle' || ph === 'result') {
      if (!kicksLeft()) return;
      document.getElementById('pk-msg').hidden = true;
      pkGame.kick(pkTrick); pkSetBtn('ここをねらう！', true);
      document.querySelectorAll('.trick').forEach(function (b) { b.classList.add('lock'); });
      return;
    }
    var next = pkGame.tap();
    if (next === 'power') pkSetBtn('シュート！', true);
    if (next === 'fly') pkSetBtn('…', false);
  }
  function pkResult(res) {
    var t = todayStr(), r = dayRec(t), goal = res === 'goal';
    r.kicks = (r.kicks || 0) + 1;
    if (goal) r.pkGoals = (r.pkGoals || 0) + 1;
    S.pk.shots++; if (goal) S.pk.goals++;
    S.pk.best = Math.max(S.pk.best, r.pkGoals || 0);
    save();
    var m = document.getElementById('pk-msg');
    var lines = KABEO[res], line = lines[Math.floor(Math.random() * lines.length)];
    m.innerHTML = '<span class="pix big">' + PK_MSG[res][0] + '</span><div class="kabeo"><div class="face kabeo-face" role="img" aria-label="キーパーのカベオ">' + faceHTML(goal ? KABEO_CRY : KABEO_SMUG) + '</div><p><b>カベオ</b>「' + line + '」</p></div>' + (goal ? '' : '<span class="small">' + PK_MSG[res][1] + '</span>');
    m.className = 'pk-msg ' + (goal ? 'goal' : 'miss'); m.hidden = false;
    if (!goal) setTimeout(function () { beep([784, 659, 784, 659, 523]); }, 450); // カベオの笑い声
    document.getElementById('pk-left').textContent = shown(kicksLeft());
    document.getElementById('pk-today').textContent = r.pkGoals || 0;
    document.querySelectorAll('.trick').forEach(function (b) { b.classList.remove('lock'); });
    var left = kicksLeft();
    setTimeout(function () {
      pkSetBtn(left ? 'つぎをける！' : 'また明日', !!left);
      if (!left) document.getElementById('pk-help').textContent = '今日の分はおわり！ 今日は ' + (r.pkGoals || 0) + ' ゴール。また明日！';
    }, 700);
  }


  // ---- サッカーゲーム：ゲームのえらび画面とリフティング ----
  function liftsMax() { var n = doneIds(todayStr()).length; return n ? n + Math.floor(pkSkills().stamina * 2) : 0; }
  function liftsLeft() { if (S.freePlay) return 99; var r = S.days[todayStr()]; return Math.max(0, liftsMax() - ((r && r.lifts) || 0)); }
  function gamesHTML() {
    var kl = kicksLeft(), ll = liftsLeft(), r = S.days[todayStr()] || {};
    var h = '<h1 class="title-banner pk-title">NIGHT GAME</h1>';
    h += '<p class="note" style="text-align:center">特訓と試合で育てた選手であそぶ、1日の終わりのごほうびタイム。クエストをクリアした分だけあそべるよ。<br>特訓→しゅうちゅう、試合→テクニック、試合の勝ち→シュートが育つ！</p>';
    h += '<button class="game-card' + (kl ? ' ready' : '') + '" data-act="pk"><span class="pix gc-title">PK</span><span>キーパーと1対1。ねらって、けりこめ！</span><span class="small">のこり ' + shown(kl) + '本・通算 ' + S.pk.goals + 'ゴール</span></button>';
    h += '<button class="game-card' + (ll ? ' ready' : '') + '" data-act="lift"><span class="pix gc-title">LIFTING</span><span>ボールを落とさず、何回つづけられるか！</span><span class="small">のこり ' + shown(ll) + '回・自己ベスト ' + S.lift.best + '回' + (r.liftBest ? '・今日 ' + r.liftBest + '回' : '') + '</span></button>';
    var dl = dribsLeft();
    h += '<button class="game-card' + (dl ? ' ready' : '') + '" data-act="drib"><span class="pix gc-title">DRIBBLE</span><span>前から来るディフェンダーを技でぬいて、ゴールをきめろ！</span><span class="small">のこり ' + shown(dl) + '回・自己ベスト ' + S.drib.best + '点</span></button>';
    h += '<button class="btn sub" data-act="back">もどる</button>';
    return h;
  }
  // ---- ドリブル ----
  var dribGame = null;
  function dribsLeft() { if (S.freePlay) return 99; var r = S.days[todayStr()]; return Math.max(0, liftsMax() - ((r && r.dribs) || 0)); }
  function dribHTML() {
    var dl = dribsLeft(), lv = levelNow(), sk = pkSkills();
    var h = '<div class="pk-hud"><span class="pix" style="color:var(--gold)">DRIBBLE</span><span>のこり <b class="pix" id="db-left">' + shown(dl) + '</b> 回</span><span>ベスト <b class="pix" id="db-best">' + S.drib.best + '</b></span></div>';
    h += '<div class="pk-stage db-stage"><canvas id="db-cv" width="180" height="200" aria-label="ドリブル"></canvas><div id="db-msg" class="pk-msg" hidden></div>';
    h += '<button class="db-side left" data-act="db-tap" data-v="-1" aria-label="左へ"></button><button class="db-side right" data-act="db-tap" data-v="1" aria-label="右へ"></button>';
    h += '</div>';
    h += '<button class="btn pk-tap" data-act="db-start" id="db-btn"' + (dl ? '' : ' disabled') + '>' + (dl ? 'スタート！' : 'また明日') + '</button>';
    h += '<p class="note" style="text-align:center">画面の左をタップ＝左へ、右をタップ＝右へ。前から来る相手のいない所へよけよう。「！」が出た相手は、こっちへ寄ってくる。3人ぬくと技が使える→画面を上にスワイプすると、エラシコなどの技で相手をぬいてボーナス。5人ぬくとシュートチャンス（左か右をタップ）。</p>';
    h += '<section class="panel"><h2>わざ</h2><div class="tricks">';
    DribbleGame.MOVES.forEach(function (m) {
      var ok = S.freePlay || lv >= m.lv;
      h += '<div class="trick' + (ok ? '' : ' off') + '"><span>' + (ok ? m.name : '？？？') + '</span><span class="small">' + (ok ? 'ボーナス +' + m.bonus : 'LV' + m.lv + 'でおぼえる') + '</span></div>';
    });
    h += '</div></section>';
    h += '<section class="panel"><h2>能力のききめ</h2>';
    [['focus', '相手がゆっくり来る'], ['shoot', 'キーパーに読まれにくい'], ['stamina', 'あそべる回数が増える']].forEach(function (a) {
      h += '<div class="pstat"><span class="pix lab">' + STATS[a[0]].short + '</span><span class="jp small">' + a[1] + '</span><span class="meter"><i style="width:' + Math.round(sk[a[0]] * 100) + '%;background:' + STATS[a[0]].color + '"></i></span></div>';
    });
    h += '</section><button class="btn sub" data-act="games">もどる</button>';
    return h;
  }
  function mountDrib() {
    dribGame = DribbleGame(document.getElementById('db-cv'), { av: S.avatar, num: Sprite.typeOf(S.avatar).num, getBest: function () { return S.drib.best; }, skills: pkSkills(), level: S.freePlay ? 99 : levelNow(), beep: beep, onEnd: dribEnd });
  }
  function dribStart() {
    if (!dribGame || dribGame.phase() === 'play' || !dribsLeft()) return;
    var r = dayRec(todayStr()); r.dribs = (r.dribs || 0) + 1; S.drib.plays++; save();
    document.getElementById('db-left').textContent = shown(dribsLeft());
    document.getElementById('db-msg').hidden = true;
    var b = document.getElementById('db-btn'); b.textContent = 'プレー中…'; b.disabled = true;
    dribGame.start();
  }
  function dribEnd(total, n, goals) {
    var r = dayRec(todayStr()), rec = total > S.drib.best;
    r.dribBest = Math.max(r.dribBest || 0, total);
    if (rec) S.drib.best = total;
    S.drib.goals += goals || 0;
    save();
    var m = document.getElementById('db-msg'); if (!m) return;
    m.innerHTML = '<span class="pix big">' + total + '</span><span>' + n + '人ぬいた' + (goals ? '・' + goals + 'ゴール' : '') + (rec ? '<br>自己ベスト更新！' : '') + '</span>';
    m.className = 'pk-msg ' + (rec ? 'goal' : 'miss'); m.hidden = false;
    document.getElementById('db-best').textContent = S.drib.best;
    var left = dribsLeft();
    setTimeout(function () { var b = document.getElementById('db-btn'); if (b) { b.textContent = left ? 'もう1回！' : 'また明日'; b.disabled = !left; } }, 700);
  }
  var liftGame = null;
  function liftHTML() {
    var ll = liftsLeft(), lv = levelNow(), sk = pkSkills(), r = S.days[todayStr()] || {};
    var h = '<h1 class="title-banner pk-title">LIFTING</h1>';
    h += '<div class="pk-hud"><span>のこり <b class="pix" id="lf-left">' + shown(ll) + '</b> 回</span><span>ベスト <b class="pix" id="lf-best">' + S.lift.best + '</b></span></div>';
    h += '<div class="pk-stage lift-stage"><canvas id="lf-cv" width="180" height="220" aria-label="リフティング"></canvas><div id="lf-msg" class="pk-msg" hidden></div>';
    h += '<button class="lf-side left" data-act="lf-tap" data-v="-1" aria-label="左でける"></button><button class="lf-side right" data-act="lf-tap" data-v="1" aria-label="右でける"></button></div>';
    if (S.freePlay) { // ためし中：技をすぐ出せるボタン（画面のすぐ下）
      var SHORT = ['キック', 'もも', 'ヘディング', 'ヒール', 'アラウンド'];
      h += '<div class="lf-moves">';
      LiftGame.MOVES.forEach(function (m, i) { h += '<button class="chip" data-act="lf-move" data-v="' + i + '" style="border-color:' + m.col + '">' + SHORT[i] + '</button>'; });
      h += '</div>';
    }
    h += '<button class="btn pk-tap" data-act="lf-start" id="lf-btn"' + (ll ? '' : ' disabled') + '>' + (ll ? 'スタート！' : 'また明日') + '</button>';
    h += '<p class="note" style="text-align:center">画面のどこでもタップ！ 白い輪がボールにぴったり重なった時が PERFECT。PERFECT 5回連続で FEVER（8回ボーナス）。15回ごとのゴールデンボールは PERFECT で +5。落としたらおわり。</p>';
    h += '<section class="panel"><h2>わざ（回数の節目で出るよ）</h2>' + (S.freePlay ? '<p class="note">ためし中は、技をおすと次のタッチでその技が出るよ。</p>' : '') + '<div class="tricks">';
    LiftGame.MOVES.forEach(function (m, i) {
      var ok = S.freePlay || lv >= m.lv;
      var sub = ok ? m.at + '回目で出る（ボーナス +' + m.bonus + '）' + (S.freePlay ? '。ためし中：おすと次のタッチで出る' : '') : 'LV' + m.lv + 'でおぼえる';
      h += '<' + (S.freePlay ? 'button data-act="lf-move" data-v="' + i + '"' : 'div') + ' class="trick' + (ok ? '' : ' off') + '"><span>' + (ok ? m.name : '？？？') + '</span><span class="small">' + sub + '</span></' + (S.freePlay ? 'button' : 'div') + '>';
    });
    h += '</div></section>';
    h += '<section class="panel"><h2>能力のききめ</h2>';
    [['tech', 'けれる範囲が広くなる'], ['focus', 'ボールがゆっくり落ちる'], ['stamina', 'あそべる回数が増える']].forEach(function (a) {
      h += '<div class="pstat"><span class="pix lab">' + STATS[a[0]].short + '</span><span class="jp small">' + a[1] + '</span><span class="meter"><i style="width:' + Math.round(sk[a[0]] * 100) + '%;background:' + STATS[a[0]].color + '"></i></span></div>';
    });
    h += '</section><button class="btn sub" data-act="games">もどる</button>';
    return h;
  }
  function mountLift() {
    liftGame = LiftGame(document.getElementById('lf-cv'), { av: S.avatar, num: Sprite.typeOf(S.avatar).num, getBest: function () { return S.lift.best; }, skills: pkSkills(), level: S.freePlay ? 99 : levelNow(), beep: beep, onEnd: liftEnd });
  }
  function liftStart() {
    if (!liftGame || liftGame.phase() === 'play' || !liftsLeft()) return;
    var r = dayRec(todayStr()); r.lifts = (r.lifts || 0) + 1; S.lift.plays++; save();
    document.getElementById('lf-left').textContent = shown(liftsLeft());
    document.getElementById('lf-msg').hidden = true;
    var b = document.getElementById('lf-btn'); b.textContent = 'プレー中…'; b.disabled = true;
    liftGame.start();
  }
  function liftEnd(total) {
    var r = dayRec(todayStr()), rec = total > S.lift.best;
    r.liftBest = Math.max(r.liftBest || 0, total);
    if (rec) S.lift.best = total;
    save();
    var m = document.getElementById('lf-msg'); if (!m) return;
    m.innerHTML = '<span class="pix big">' + total + '</span><span>' + (rec ? '自己ベスト更新！' : '回つづいた！') + '</span>';
    m.className = 'pk-msg ' + (rec ? 'goal' : 'miss'); m.hidden = false;
    document.getElementById('lf-best').textContent = S.lift.best;
    var left = liftsLeft();
    setTimeout(function () { var b = document.getElementById('lf-btn'); if (b) { b.textContent = left ? 'もう1回！' : 'また明日'; b.disabled = !left; } }, 600);
  }


  // ---- キャラ設定（ゲームのキャラメイク画面ふう） ----
  var avFrom = 'card';
  var AV_ROWS = [
    { k: 'type', label: 'タイプ', list: function () { return Sprite.TYPES.map(function (t) { return t.id; }); }, show: function (v) { var t = Sprite.typeOf({ type: v }); return t.name + ' #' + t.num; } },
    { k: 'foot', label: '利き足', list: function () { return ['right', 'left']; }, show: function (v) { return v === 'left' ? '左足' : '右足'; } },
    { k: 'style', label: 'かみがた', list: function () { return Sprite.STYLES.map(function (n, i) { return i; }); }, show: function (v) { return Sprite.STYLES[v]; } },
    { k: 'hair', label: 'かみの色', list: function () { return Sprite.HAIRS; }, color: true },
    { k: 'skin', label: 'はだの色', list: function () { return Sprite.SKINS; }, color: true },
    { k: 'boots', label: 'スパイク', list: function () { return Sprite.BOOTS; }, color: true },
    { k: 'beard', label: 'ひげ', list: function () { return [false, true]; }, show: function (v) { return v ? 'あり' : 'なし'; } },
    { k: 'band', label: 'ヘアバンド', list: function () { return Sprite.BANDS; }, color: true, none: 'なし' }
  ];
  function avatarHTML() {
    var av = S.avatar, ty = Sprite.typeOf(av);
    var h = '<h1 class="title-banner pk-title">CHARACTER</h1>';
    h += '<div class="av-stage"><canvas id="av-cv" width="180" height="110" aria-label="キャラのプレビュー"></canvas></div>';
    h += '<p class="note" style="text-align:center">' + ty.name + '：' + ty.tip + '</p>';
    h += '<div class="av-rows">';
    AV_ROWS.forEach(function (r) {
      var v = av[r.k], val;
      if (r.color) val = v ? '<i class="sw" style="background:' + v + '"></i>' : r.none;
      else val = r.show(v);
      h += '<div class="av-row"><span class="av-lab">' + r.label + '</span>';
      h += '<button class="av-arrow" data-act="av-step" data-k="' + r.k + '" data-v="-1" aria-label="' + r.label + 'をもどす">◀</button>';
      h += '<span class="av-val">' + val + '</span>';
      h += '<button class="av-arrow" data-act="av-step" data-k="' + r.k + '" data-v="1" aria-label="' + r.label + 'をすすめる">▶</button></div>';
    });
    h += '</div><p class="note" style="text-align:center">タイプを変えると、見た目もそのタイプのおすすめになるよ。そのあと好きに変えてOK。</p>';
    h += '<button class="btn pk-tap" data-act="av-done">けってい！</button>';
    return h;
  }
  function avStep(k, d) {
    var row = AV_ROWS.filter(function (r) { return r.k === k; })[0]; if (!row) return;
    var list = row.list(), i = list.indexOf(S.avatar[k]); if (i < 0) i = 0;
    var nv = list[(i + d + list.length) % list.length];
    if (k === 'type') { var ty = Sprite.typeOf({ type: nv }); S.avatar.type = nv; Object.keys(ty.look).forEach(function (k2) { S.avatar[k2] = ty.look[k2]; }); }
    else S.avatar[k] = nv;
    save(); beep([660]);
  }
  function mountAvatar() {
    var cv = document.getElementById('av-cv'), ctx = cv.getContext('2d'), t0 = performance.now();
    ctx.imageSmoothingEnabled = false;
    (function loop() {
      if (!cv.isConnected) return;
      var t = (performance.now() - t0) / 1000, av = S.avatar, num = Sprite.typeOf(av).num;
      ctx.clearRect(0, 0, 180, 110);
      // ステージ（スポットライト）
      ctx.fillStyle = '#0A1230'; ctx.fillRect(0, 0, 180, 110);
      for (var i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(165,0,68,0.25)' : 'rgba(0,77,152,0.3)'; ctx.fillRect(i * 30, 0, 30, 110); }
      ctx.fillStyle = 'rgba(237,187,0,0.12)'; ctx.beginPath(); ctx.ellipse(62, 100, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1F7A3A'; ctx.fillRect(0, 100, 180, 10);
      // 正面（3倍）：ボールをちょんちょん
      var up = Math.abs(Math.sin(t * 3.2)), kick = up < 0.25;
      ctx.save(); ctx.translate(62, 101); ctx.scale(3, 3);
      Sprite.player(ctx, { x: 0, foot: 0, av: av, pose: kick ? 'kick' : 'stand', side: 1, mood: Math.sin(t * 0.7) > 0.85 ? 'cheer' : '' });
      ctx.restore();
      Sprite.ball(ctx, 76, 95 - up * 40, 5, t * 6);
      // うしろ姿（2倍）：背番号
      ctx.save(); ctx.translate(140, 101); ctx.scale(2, 2);
      Sprite.player(ctx, { x: 0, foot: 0, av: av, view: 'back', pose: 'stand', num: num });
      ctx.restore();
      requestAnimationFrame(loop);
    })();
  }

  // ---- 機能2：きろく ----
  var calMonth = null;
  function recordHTML() {
    var tt = totals(), st = streaks(), t = todayStr();
    var h = brainCardHTML() + '<div class="stats3">';
    h += '<div class="stat"><span class="pix big" style="color:var(--gold)">' + st.current + '</span><span>つづけた日数</span><span class="small">さいこう ' + st.best + '日</span></div>';
    h += '<div class="stat"><span class="pix big" style="color:#FF6FA5">' + tt.clears + '</span><span>合計クリア</span><span class="small">' + st.days + '日やった</span></div>';
    h += '<div class="stat"><span class="pix big" style="color:#7FB8FF">' + (Math.floor(tt.mins / 60)) + '<small>h</small>' + (tt.mins % 60) + '<small>m</small></span><span>合計時間</span><span class="small">目安の時間</span></div>';
    h += '</div>';
    if (st.comeback) h += '<p class="note">少し休んだ日があってもだいじょうぶ。合計の記録は消えないよ。また始めよう！</p>';

    // 7日グラフ（スタジアムの電光掲示板ふう）
    var cols = [], max = 0, week = 0;
    for (var i = 6; i >= 0; i--) {
      var d = addDays(t, -i), r0 = S.days[d], recs = r0 ? Object.keys(r0.done).map(function (id) { return r0.done[id]; }) : [];
      recs.sort(function (a, b) { return ['homework', 'task', 'practice'].indexOf(a.cat) - ['homework', 'task', 'practice'].indexOf(b.cat); });
      cols.push({ d: d, recs: recs }); max = Math.max(max, recs.length); week += recs.length;
    }
    var rows = Math.min(10, Math.max(5, max));
    var best = cols.reduce(function (a, c) { return c.recs.length > a.recs.length ? c : a; }, cols[0]);
    h += '<section class="led"><div class="row"><span class="pix" style="font-size:10px;color:var(--gold)">LAST 7 DAYS</span><span class="pix led-total">' + String(week).padStart(2, '0') + '</span></div>';
    h += '<div class="led-grid">';
    cols.forEach(function (c, ci) {
      var isBest = best.recs.length > 0 && c === best;
      h += '<div class="led-col' + (c.d === t ? ' today' : '') + '"><span class="pix led-top">' + (isBest ? 'MVP' : (c.recs.length || '')) + '</span>';
      for (var rr = rows - 1; rr >= 0; rr--) {
        var rec = c.recs[rr];
        h += '<i class="led-dot' + (rec ? ' on' : '') + '" style="' + (rec ? 'background:' + (CATS[rec.cat] || CATS.task).color + ';animation-delay:' + (ci * 60 + (rows - rr) * 25) + 'ms' : '') + '"></i>';
      }
      h += '<span class="small led-day">' + DOW[parse(c.d).getDay()] + '</span></div>';
    });
    h += '</div><div class="led-key small"><i style="background:#EDBB00"></i>宿題 <i style="background:#4A90E2"></i>課題 <i style="background:#A50044"></i>練習</div></section>';

    h += '</div></section>';

    // カレンダー
    var base = calMonth ? parse(calMonth + '-01') : parse(t.slice(0, 7) + '-01');
    var y = base.getFullYear(), mo = base.getMonth();
    var first = new Date(y, mo, 1), daysIn = new Date(y, mo + 1, 0).getDate();
    h += '<section class="panel"><div class="row"><button class="chip" data-act="cal" data-v="-1" aria-label="前の月">◀</button><h2>' + y + '年' + (mo + 1) + '月</h2><button class="chip" data-act="cal" data-v="1" aria-label="次の月">▶</button></div>';
    h += '<div class="cal">';
    DOW.forEach(function (w) { h += '<span class="dow small">' + w + '</span>'; });
    for (var b0 = 0; b0 < first.getDay(); b0++) h += '<span></span>';
    for (var day = 1; day <= daysIn; day++) {
      var key = ds(new Date(y, mo, day)), r = S.days[key], n2 = r ? Object.keys(r.done).length : 0, pl = r ? Math.max(r.planned, n2) : 0;
      var cls = n2 === 0 ? '' : (pl && n2 >= pl ? 'full' : 'part');
      h += '<span class="cell ' + cls + (key === t ? ' today' : '') + '">' + day + '</span>';
    }
    h += '</div><p class="note"><i class="key full"></i>ぜんぶクリア　<i class="key part"></i>いくつかクリア</p></section>';

    // 種類ごと
    h += '<section class="panel"><h2>しゅるいべつ</h2>';
    Object.keys(CATS).forEach(function (c) {
      h += '<div class="row"><span>' + CATS[c].label + '</span><span class="pix" style="font-size:11px;color:' + CATS[c].color + '">' + tt.cats[c] + '回</span></div>';
    });
    h += '</section>';

    var habH = h; h = '';
    // できるようになったこと（クリアのあとの「どうだった？」から自動でたまる）
    var rb = resultsByTitle();
    var masters = rb.filter(function (x) { return x.master; });
    h += '<section class="panel"><h2>できるようになったこと</h2>';
    if (!masters.length && !S.achievements.length) h += '<p class="note">クリアのあとに「バッチリできた！」を3回つづけると、ここにのるよ。</p>';
    masters.forEach(function (x) {
      h += '<div class="item"><span class="pix" style="font-size:9px;color:var(--gold)">' + esc(x.masterDate.slice(5).replace('-', '/')) + '</span><span class="name">' + esc(x.title) + '</span><span class="pix master">MASTER</span></div>';
    });
    S.achievements.forEach(function (a) {
      h += '<div class="item"><span class="pix" style="font-size:9px;color:var(--gold)">' + esc(a.date.slice(5).replace('-', '/')) + '</span><span class="name">' + esc(a.text) + '</span></div>';
    });
    h += '</section>';
    if (rb.length) {
      h += '<section class="panel"><h2>どうだった？の記録</h2><p class="note">右ほど新しい。<i class="key" style="background:var(--gold)"></i>バッチリ <i class="key" style="background:#4A90E2"></i>むずかしい <i class="key" style="background:#A50044"></i>できなかった</p>';
      rb.forEach(function (x) {
        h += '<div class="item"><span class="name">' + esc(x.title) + '</span><span class="res-dots">';
        x.list.slice(-8).forEach(function (r) { h += '<i class="r-' + r.res + '"></i>'; });
        h += '</span></div>';
      });
      h += '</section>';
      var scored = (S.tests || []).filter(function (x) { return x.score != null; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (scored.length) {
        h += '<section class="panel"><h2>テストの記録</h2>';
        scored.forEach(function (x) { h += '<div class="why-bar"><span class="small">' + x.date.slice(5).replace('-', '/') + ' ' + esc(x.name) + '</span><span class="meter"><i style="width:' + x.score + '%;background:' + (x.score >= 80 ? 'var(--gold)' : '#4A90E2') + '"></i></span><span class="pix" style="font-size:10px">' + x.score + '</span></div>'; });
        h += '</section>';
      }
      var weak = weakItems(), today = todayStr();
      if (weak.length) {
        h += '<section class="panel"><h2>にがてリスト</h2><p class="note">ここにのったものは、ふくしゅうクエストで自動でもう一度出てくるよ（次の日・3日後・7日後・そのあと毎週）。バッチリになったら1週間後にもう一度チェック。2回つづけてバッチリで卒業！</p>';
        weak.forEach(function (x) {
          var nx = nextReview(x, today), wy = x.check ? x.prevWhy : x.last.why, why = wy && WHY[wy] ? WHY[wy].label : '';
          h += '<div class="weak"><div class="row"><span class="name">' + esc(x.title) + '</span><span class="small">' + (x.check ? 'あと1回で卒業' : x.last.res === 'ng' ? 'できなかった' : 'むずかしい') + '</span></div>';
          h += '<span class="small">' + (probsText(x.check ? x.prevProbs : x.last.probs) ? probsText(x.check ? x.prevProbs : x.last.probs) + '　' : '') + (why ? 'つまずき：' + why + '　' : '') + (nx ? 'つぎのふくしゅう：' + (nx === today ? '今日' : nx.slice(5).replace('-', '/')) : '') + '</span></div>';
        });
        h += '</section>';
      }
    }

    h += '</section>';
    var stuH = studyStatsHTML() + leaguesSummaryHTML() + testRecordHTML() + h;
    var head = '<header class="pg-head"><h1>きろく</h1></header><div class="seg"><button class="' + (recTab === 'study' ? 'on' : '') + '" data-act="rec-tab" data-v="study">勉強</button><button class="' + (recTab === 'habit' ? 'on' : '') + '" data-act="rec-tab" data-v="habit">つづけた記録</button></div>';
    return head + (recTab === 'study' ? stuH : habH);
  }

  var recTab = 'study';
  // 勉強のまとめ：教科ごとの★と、解いた問題数・正解率
  function studyStatsHTML() {
    var q = 0, ok = 0, n = 0, wk = 0; Object.keys(S.days).forEach(function (d) { var r = S.days[d]; q += r.drillQ || 0; ok += r.drillOk || 0; n += r.tkN || 0; });
    var t = todayStr(); for (var i = 0; i < 7; i++) { var r7 = S.days[addDays(t, -i)]; if (r7) wk += r7.drillQ || 0; }
    var h = '<div class="stats3"><div class="stat"><span class="pix big" style="color:var(--gold)">' + q + '</span><span>といた問題</span><span class="small">この7日 ' + wk + '問</span></div>';
    h += '<div class="stat"><span class="pix big" style="color:var(--green)">' + (q ? Math.round(ok / q * 100) : 0) + '<small>%</small></span><span>正解率</span><span class="small">1回目と2回目</span></div>';
    h += '<div class="stat"><span class="pix big" style="color:#7FB8FF">' + n + '</span><span>特訓</span><span class="small">回</span></div></div>';
    h += '<section class="panel"><h2>教科ごとの力</h2><p class="small" style="margin:0 0 8px">★＝その種類の5問でとれた最高点。全部★5を目指そう</p>';
    var dst = S.drill || {};
    [['math', '算数'], ['jp', '国語'], ['en', '英語'], ['sci', '理科'], ['soc', '社会']].forEach(function (x) {
      var ids = []; Drill.GROUPS.forEach(function (g) { if ((g.subj || 'math') === x[0] && (g.name !== '中1' || S.mode === 'junior')) ids = ids.concat(okIds(g.ids)); });
      var stars = 0, max = ids.length * 5, done = 0; ids.forEach(function (id) { if (dst[id]) { stars += dst[id].best; done++; } });
      h += '<div class="subj-row" style="--sc:' + SUBJ_COLOR[x[1]] + '"><span class="sj">' + x[1] + '</span><span class="sbar"><i style="width:' + Math.round(stars / max * 100) + '%"></i></span><span class="small">★' + stars + '/' + max + '</span></div>';
    });
    return h + '</section>';
  }
  // ---- テストの記録（アプリの実力テスト＋本物の模試） ----
  var ms = null; // 模試の入力中のデータ
  var MS_NAMES = ['全国統一小学生テスト', '全国統一中学生テスト', '学校のテスト', 'その他'];
  var MS_SUBJ = ['math', 'jp', 'en', 'sci', 'soc'];
  function bars(list, max, color) { // 電光掲示板ふうの棒（古い→新しい）
    var h = '<div class="tbars">';
    list.forEach(function (x) { h += '<span class="tbar"><b style="color:' + color + '">' + x.v + '</b><i style="height:' + Math.max(4, Math.round(x.v / max * 64)) + 'px;background:' + color + '"></i><span>' + x.l + '</span></span>'; });
    return h + '</div>';
  }
  function testRecordHTML() {
    var h = '<section class="panel"><div class="row"><h2>実力テストの記録</h2><span class="pix" style="font-size:9px;color:var(--muted)">VS 前回の自分</span></div>';
    var any = false;
    Object.keys(JT).forEach(function (k) {
      var l = jtList(k).slice(-6); if (!l.length) return; any = true;
      var df = l.length > 1 ? l[l.length - 1].score - l[l.length - 2].score : null;
      h += '<div class="tb-sub"><div class="row"><span style="color:' + SUBJ_COLOR[JT_NAME[k]] + '">' + JT_NAME[k] + '</span><span class="small">' + (df === null ? '' : df > 0 ? '<b style="color:var(--green)">+' + df + '点 UP</b>' : df === 0 ? 'キープ' : df + '点') + '</span></div>' + bars(l.map(function (x) { return { v: x.score, l: Number(x.date.slice(5, 7)) + '月' }; }), 100, SUBJ_COLOR[JT_NAME[k]]) + '</div>';
    });
    if (!any) h += '<p class="small">特訓のページの「実力テスト」を受けると、ここに点数がならぶよ（月に1回）</p>';
    h += '</section>';
    return h + moshiHTML(false);
  }
  function moshiHTML(forPapa) {
    var h = '<section class="panel"' + (forPapa ? ' id="pm-moshi"' : '') + '><div class="row"><h2>模試・テストの結果</h2><span class="pix" style="font-size:9px;color:var(--muted)">REAL TEST</span></div>';
    var L = (S.moshi || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var dv = L.filter(function (x) { return x.dev; });
    if (dv.length) h += '<p class="small">偏差値（総合）</p>' + bars(dv.slice(-6).map(function (x) { return { v: x.dev, l: x.date.slice(2, 7).replace('-', '/') }; }), 80, 'var(--gold)');
    L.slice().reverse().forEach(function (x) {
      var sc = MS_SUBJ.filter(function (k) { return x.sc && x.sc[k] !== undefined && x.sc[k] !== ''; }).map(function (k) { return JT_NAME[k] + ' ' + x.sc[k]; }).join('・');
      h += '<div class="ms-item"><div class="row"><b>' + esc(x.name) + '</b><span class="small">' + x.date.replace(/-/g, '/') + '</span></div>';
      var sd = MS_SUBJ.filter(function (k) { return x.sdev && typeof x.sdev[k] === 'number'; }).map(function (k) { return JT_NAME[k] + ' ' + x.sdev[k]; }).join('・');
      h += '<span class="small">' + [sc, x.dev ? '偏差値 ' + x.dev : '', sd ? '（教科の偏差値 ' + sd + '）' : '', (forPapa || S.showRank) && x.rank ? x.rank + '位' + (x.of ? ' / ' + x.of + '人' : '') : ''].filter(Boolean).join('　') + '</span>';
      if (x.wrong && x.wrong.length) h += '<span class="small" style="color:#FF6B6B">にがて → 特訓へ：' + x.wrong.map(function (id) { return esc(Drill.name(id)); }).join('・') + '</span>';
      if (forPapa) h += '<button class="ms-del' + (sure === x.id ? ' sure' : '') + '" data-act="ms-del" data-id="' + x.id + '">' + (sure === x.id ? 'ほんとに消す？' : '消す') + '</button></div>';
    });
    if (!L.length && !forPapa) h += '<p class="small">本物の模試の結果は、パパが入れるとここに出るよ</p>';
    if (!forPapa) return h + '</section>';
    h += '<label class="field small"><span><input type="checkbox" data-act="ms-rank"' + (S.showRank ? ' checked' : '') + '> 順位を子供の画面にも出す</span></label>';
    h += '<div class="ms-target"><p class="small" style="margin-top:4px">目標の偏差値（パパ用・出典が必要）</p><div class="field"><input id="g-dev" inputmode="decimal" placeholder="偏差値（例 65）" value="' + (S.goal && S.goal.target ? S.goal.target.dev : '') + '"></div><div class="field"><input id="g-src" placeholder="出典（例：○○模試 2026年度 合格判定資料）" value="' + esc(S.goal && S.goal.target ? S.goal.target.src : '') + '"></div><button class="btn sub" data-act="goal-target">目標の偏差値を記録</button></div>';
    if (!ms) h += '<button class="btn sub" data-act="ms-new">＋ 結果を記録する</button>';
    else {
      h += '<div class="ms-form"><label>テスト<select id="ms-name">' + MS_NAMES.map(function (n) { return '<option' + (ms.name === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>';
      h += '<label>受けた日<input type="date" id="ms-date" value="' + ms.date + '"></label><div class="ms-sc">';
      MS_SUBJ.forEach(function (k) { h += '<label>' + JT_NAME[k] + '<input type="number" inputmode="numeric" id="ms-' + k + '" value="' + (ms.sc[k] === undefined ? '' : ms.sc[k]) + '" placeholder="点"></label>'; });
      h += '</div><p class="small">教科ごとの偏差値（結果の紙にあれば）</p><div class="ms-sc">';
      MS_SUBJ.forEach(function (k) { h += '<label>' + JT_NAME[k] + '<input type="number" inputmode="decimal" id="ms-d-' + k + '" value="' + (ms.sdev && ms.sdev[k] !== undefined ? ms.sdev[k] : '') + '" placeholder="偏差値"></label>'; });
      h += '</div><div class="ms-sc"><label>偏差値<input type="number" inputmode="decimal" id="ms-dev" value="' + (ms.dev || '') + '" placeholder="総合"></label><label>順位<input type="number" inputmode="numeric" id="ms-rank" value="' + (ms.rank || '') + '" placeholder="位"></label><label>人数<input type="number" inputmode="numeric" id="ms-of" value="' + (ms.of || '') + '" placeholder="人"></label></div>';
      h += '<p class="small">まちがえた問題の分野をえらぶと、特訓ときょうの5問に「にがて」として出るよ（いくつでも）</p>';
      Drill.GROUPS.forEach(function (g) {
        if (g.name === '中1' && S.mode !== 'junior') return;
        h += '<p class="small" style="margin:8px 0 4px">' + (g.subj === 'math' ? '算数' : g.name) + '</p><div class="chips">';
        okIds(g.ids).forEach(function (id) { h += '<button class="chip' + (ms.wrong.indexOf(id) >= 0 ? ' on' : '') + '" data-act="ms-w" data-v="' + id + '">' + esc(Drill.name(id)) + '</button>'; });
        h += '</div>';
      });
      h += '<button class="btn" data-act="ms-save">記録する</button><button class="btn sub" data-act="ms-cancel">やめる</button></div>';
    }
    return h + '</section>';
  }
  function msCapture() {
    if (!ms) return;
    ms.name = val('ms-name') || ms.name; ms.date = val('ms-date') || ms.date;
    MS_SUBJ.forEach(function (k) { var x = val('ms-' + k); if (x === '') delete ms.sc[k]; else ms.sc[k] = Number(x); });
    ms.sdev = ms.sdev || {}; MS_SUBJ.forEach(function (k) { var x = val('ms-d-' + k); if (x === '' || isNaN(Number(x))) delete ms.sdev[k]; else ms.sdev[k] = Number(x); });
    ms.dev = val('ms-dev') ? Number(val('ms-dev')) : ''; ms.rank = val('ms-rank') ? Number(val('ms-rank')) : ''; ms.of = val('ms-of') ? Number(val('ms-of')) : '';
  }

  // ---- 機能3：選手カード ----
  function cardHTML() {
    var tt = totals(), level = levelNow(), st = streaks();
    var maxStat = Math.max(10, Math.max.apply(null, Object.keys(tt.stats).map(function (k) { return tt.stats[k]; })));
    var h = '<div class="pcard"><div class="pcard-top"><div><span class="pix ovr">' + level + '</span><span class="pix" style="font-size:9px;display:block">LEVEL</span></div>';
    h += '<div class="face big" role="img" aria-label="プレイヤー">' + myFace() + '</div></div>';
    h += '<div class="pcard-name pix">' + esc(S.name || 'PLAYER 1') + '</div>';
    h += '<div class="xp" style="margin:0 12px">';
    var cli = lvInfo(totalXP());
    for (var i = 0; i < 10; i++) h += '<i class="' + (i < Math.floor(cli.into / cli.need * 10) ? 'on' : '') + '"></i>';
    h += '</div><span class="small" style="text-align:center;color:#000">つぎのレベルまで あと ' + (cli.need - cli.into) + ' EXP</span>';
    h += '<div class="pstats">';
    Object.keys(STATS).forEach(function (k) {
      var v = tt.stats[k];
      h += '<div class="pstat"><span class="pix lab">' + STATS[k].short + '</span><span class="jp">' + STATS[k].label + '</span><span class="meter"><i style="width:' + Math.round(v / maxStat * 100) + '%;background:' + STATS[k].color + '"></i></span><span class="pix val">' + v + '</span></div>';
    });
    h += '</div></div>';

    h += '<button class="btn" data-act="avatar">キャラをかえる</button>';

    // ごほうび（トロフィー）
    h += '<section class="panel"><h2>ごほうび・トロフィー</h2>';
    var rw = S.rewards.slice().sort(function (a, b) { return a.level - b.level; });
    if (!rw.length) h += '<p class="note">パパがごほうびを決めると、ここに出るよ。</p>';
    rw.forEach(function (r) {
      var got = level >= r.level;
      h += '<div class="reward' + (got ? ' got' : '') + '"><div class="face tiny">' + faceHTML(got ? TROPHY : TROPHY.map(function (row) { return row.replace(/[YO]/g, '.'); })) + '</div>';
      h += '<div class="name"><span class="pix" style="font-size:9px;color:' + (got ? 'var(--yellow)' : 'var(--muted)') + '">LV ' + r.level + '</span><br>' + esc(r.text) + '</div>';
      h += '<span class="small">' + (got ? 'たっせい！' : 'あと' + Math.max(0, xpAt(r.level) - totalXP()) + 'EXP') + '</span></div>';
    });
    h += '</section>';

    // ほしいものリスト：子供が書く → パパがOKしてレベルを決める
    h += '<section class="panel"><h2>ほしいものリスト</h2>';
    h += '<p class="note">ほしいものを書いてパパにおねがいしよう。パパがOKすると、そのレベルのごほうびになるよ。いいものほど、高いレベルになるかも。</p>';
    h += '<div class="addrow"><input id="f-wish" maxlength="30" placeholder="れい：新しいサッカーボール"></div><button class="btn sub" data-act="wish-add">パパにおねがいする</button>';
    (S.wishes || []).forEach(function (w) {
      var stt = w.st === 'ok' ? 'OK！ LV' + w.lv + 'でゲット' : w.st === 'no' ? '今回はなし' : 'パパのへんじまち';
      h += '<div class="item"><span class="name">' + esc(w.text) + '<br><span class="small" style="color:' + (w.st === 'ok' ? 'var(--green)' : w.st === 'no' ? 'var(--muted)' : 'var(--gold)') + '">' + stt + '</span></span>';
      if (w.st !== 'ok') h += '<button class="del' + (sure === w.id ? ' sure' : '') + '" data-act="wish-del" data-id="' + w.id + '">' + (sure === w.id ? 'ほんとに消す' : '消す') + '</button>';
      h += '</div>';
    });
    h += '</section>';

    // バッジ
    var bs = badges();
    h += '<section class="panel"><h2>バッジ（' + bs.filter(function (b) { return b.got; }).length + '/' + bs.length + '）</h2><div class="badges">';
    bs.forEach(function (b) {
      h += '<div class="badge' + (b.got ? ' got' : '') + '"><span class="pix">' + (b.got ? b.code : '???') + '</span><span class="small">' + b.label + '</span></div>';
    });
    h += '</div></section>';
    return h;
  }

  function boxHTML() {
    var h = '<h1 class="title-banner" style="background:var(--grana)">COLLECTION BOX</h1>';
    h += '<div class="row"><span style="font-size:14px">解いた暗号とパパの変顔</span><span class="pix" style="font-size:11px;color:var(--yellow)">' + String(S.collection.length).padStart(2, '0') + '</span></div>';
    h += '<div class="grid3">';
    var items = S.collection.slice().reverse();
    var slots = Math.max(9, Math.ceil((items.length + 3) / 3) * 3);
    for (var i = 0; i < slots; i++) {
      var it = items[i];
      if (it) {
        var bg = FACE_BG[it.face % 3];
        h += '<div class="tile" style="background:' + bg + '"><div class="pic"><div class="face" role="img" aria-label="パパの変顔">' + faceHTML(DADS[it.face % 3]) + '</div></div>';
        h += '<div class="cap"><span class="pix" style="color:' + bg + '">' + esc(it.date.slice(5).replace('-', '/')) + '</span><span>' + esc(it.msg) + '</span></div></div>';
      } else h += '<div class="tile lock">???</div>';
    }
    h += '</div>';
    if (!items.length) h += '<p class="note">その日のクエストを全部クリアすると、暗号とパパの変顔がここにたまっていくよ。</p>';
    if (S.msgs.length) {
      h += '<section class="panel"><h2>パパからのメッセージ</h2>';
      S.msgs.slice().reverse().forEach(function (m) {
        h += '<div class="item"><span class="pix" style="font-size:9px;color:var(--salmon)">' + esc(m.date.slice(5).replace('-', '/')) + '</span><span class="name">' + esc(m.text) + '</span></div>';
      });
      h += '</section>';
    }
    return h;
  }

  // ---- 機能4：パパ用 ----
  var pinBuf = '', rwDone = '';
  function pinHTML() {
    var h = '<h1 class="title-banner" style="background:var(--gold);color:#000;text-shadow:none">PAPA ONLY</h1>';
    h += '<p style="text-align:center">パパ用の番号（4けた）を入れてね</p>';
    h += '<div class="pin-dots">';
    for (var i = 0; i < 4; i++) h += '<i class="' + (i < pinBuf.length ? 'on' : '') + '"></i>';
    h += '</div><div class="keypad">';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'].forEach(function (k) { h += '<button class="btn sub" data-act="pin" data-v="' + k + '">' + k + '</button>'; });
    h += '</div><button class="btn sub" data-act="back">もどる</button>';
    return h;
  }

  var form = { title: '', cat: 'homework', stat: 'smart', mins: '', repeat: 'daily', days: [] };
  var bform = { name: '', toc: '', units: [], days: [], mins: '' };
  var tform = { name: '', date: '', books: {}, other: '' };
  var sure = '';
  function manageHTML() {
    var tt = totals(), st = streaks(), pr = S.days[todayStr()] || {};
    var h = '<h1 class="title-banner" style="background:var(--gold);color:#000;text-shadow:none">PAPA MENU</h1>';
    h += '<div class="mode-sw"><span class="small">モード</span>';
    [['elementary', '小学生モード'], ['junior', '中学生モード']].forEach(function (m) { h += '<button class="chip' + (S.mode === m[0] ? ' on' : '') + '" data-act="mode" data-v="' + m[0] + '">' + m[1] + '</button>'; });
    h += '<p class="small" style="margin:4px 0 0">' + (S.mode === 'junior' ? '中学生：毎日の教材＋定期テスト対策（テストの日と範囲を登録）' : '小学生：卒業までに小学校の勉強をマスターする（教材を毎日・にがてを定期ふくしゅう）') + '</p></div>';
    h += '<div class="jump chips">';
[['pm-plan', '勉強プラン'], ['pm-moshi', '模試の結果'], ['pm-report', 'つまずき'], ['pm-msg', 'メッセージ'], ['pm-tasks', 'やることを追加'], ['pm-books', '教材を追加'], ['pm-reward', 'ごほうび']].concat(S.mode === 'junior' ? [['pm-tests', '定期テスト']] : []).forEach(function (j) { h += '<button class="chip" data-act="jump" data-v="' + j[0] + '">' + j[1] + '</button>'; });
    h += '</div>';

    // 勉強プラン
    h += '<section class="panel" id="pm-plan"><h2>' + (S.mode === 'junior' ? '勉強プラン（毎日の教材）' : '勉強プラン（小学校マスター期間）') + '</h2>';
    if (!S.plan) {
      h += '<p class="note">いまは、中学でつまずかないように小学校の勉強をマスターする期間です。写真で送ってもらった<b>算数</b>（これでわかる 小学算数・45項目）と<b>国語</b>（ふくしま式 ベーシック・50項目）を、毎日のクエストにします。1日に算数1項目・国語1項目ずつ、ページ付きで順番に出ます。</p>';
      h += '<button class="btn" data-act="plan-set">この2冊でプランを作る</button>';
    } else {
      var pl2 = daysBetween(todayStr(), S.plan.end), goal1 = addDays(S.plan.end, -31);
      var elem = S.mode !== 'junior';
      if (elem) h += '<div class="row"><span>期間</span><span>' + md(todayStr()) + ' 〜 ' + md(S.plan.end) + '（あと' + Math.max(0, pl2) + '日）</span></div>';
      if (elem) h += '<p class="note">すすめ方：① 1周目を' + md(goal1) + 'ごろまでにおわらせる → ② のこりの期間は、にがて（×や？がついた問題）のふくしゅうで卒業させる → ③ 4月から中学（定期テスト対策）。</p>';
      planBooks().forEach(function (bk) {
        var ps = Math.min(bookPos(bk, '9999'), bk.units.length), ef = estFinish(bk);
        h += '<div class="plan-row"><span>' + esc(bk.name) + '</span><span class="meter"><i style="width:' + Math.round(ps / bk.units.length * 100) + '%;background:var(--gold)"></i></span><span class="pix" style="font-size:9px">' + ps + '/' + bk.units.length + '</span></div>';
        h += '<p class="small" style="margin:0 0 8px">' + (ps >= bk.units.length ? '1周目おわり！ にがて ' + weakItems().filter(function (w) { return w.title.indexOf(bk.name + '：') === 0; }).length + 'こ をふくしゅう中→そのあと2周目' : 'つぎ：' + esc(bk.units[ps]) + '<br>このペースだと1周目は ' + (ef ? md(ef) : '-') + ' におわる' + (!elem ? '' : ef && ef > goal1 ? '（めやすより少しおそい）' : '（めやすに間に合う）')) + '</p>';
        h += '<label class="field small">アプリを使う前に終わっていた所<select data-bstart="' + bk.id + '"><option value="0">まだやっていない（はじめから）</option>';
        bk.units.forEach(function (u, ui) { h += '<option value="' + (ui + 1) + '"' + ((bk.start || 0) === ui + 1 ? ' selected' : '') + '>' + esc(u) + ' まで</option>'; });
        h += '</select></label>';
      });
      h += '<button class="btn sub" data-act="jump" data-v="pm-books">参考書がふえたら：教材を追加</button>';
      h += '<p class="note"><b>にがての定期ふくしゅう</b>：「むずかしい」「できなかった」の項目は、次の日・3日後・7日後・そのあとは毎週出ます。バッチリになったら1週間後にもう一度チェックして、2回つづけてバッチリで卒業です。1周目がおわった教材は、にがてを先に出してから2周目に入ります。</p>';
      h += '<div class="field">おかわり（全部クリアしたあと、前倒しでできる数）<div class="chips">';
      [[0, 'なし'], [1, '1つ'], [2, '2つ'], [99, '上限なし']].forEach(function (o) { h += '<button class="chip' + ((S.extraMax == null ? 1 : S.extraMax) === o[0] ? ' on' : '') + '" data-act="extra-max" data-v="' + o[0] + '">' + o[1] + '</button>'; });
      h += '</div></div>';
      h += '<div class="field">きょうの5問（勉強する日に、アプリの問題5問をクエストに出す）<div class="chips">';
      [[true, '出す'], [false, '出さない']].forEach(function (o) { h += '<button class="chip' + ((S.dailyDrill !== false) === o[0] ? ' on' : '') + '" data-act="daily-drill" data-v="' + (o[0] ? 1 : 0) + '">' + o[1] + '</button>'; });
      h += '</div></div>';
      h += '<div class="field">勉強する曜日<div class="chips">';
      DOW.forEach(function (w, i) { h += '<button class="chip' + (S.plan.days.indexOf(i) >= 0 ? ' on' : '') + '" data-act="plan-dow" data-v="' + i + '">' + w + '</button>'; });
      h += '</div></div>';
      var samples = S.tasks.filter(function (k) { return k.title === '算数ドリル' || k.title === '漢字ノート 1ページ'; });
      if (samples.length) h += '<p class="note">最初から入っていた見本のやること（' + samples.map(function (k) { return esc(k.title); }).join('・') + '）が、プランと重なっています。</p><button class="btn sub" data-act="plan-clean">見本のやることを消す</button>';
    }
    h += '</section>';

    // 確認
    h += '<section class="panel"><h2>がんばりの確認</h2>';
    h += '<div class="row"><span>今日</span><span>' + doneIds(todayStr()).length + ' / ' + todays().length + ' クリア</span></div>';
    h += '<div class="row"><span>つづけた日数</span><span>' + st.current + '日（さいこう ' + st.best + '日）</span></div>';
    h += '<div class="row"><span>合計クリア / 合計時間</span><span>' + tt.clears + '回 / ' + Math.floor(tt.mins / 60) + '時間' + (tt.mins % 60) + '分</span></div>';
    h += '<div class="row"><span>リフティング（ゲーム）</span><span>今日 ' + (pr.liftBest || 0) + '回 / ベスト ' + S.lift.best + '回</span></div>';
    h += '<div class="row"><span>今日のPK</span><span>' + (pr.pkGoals || 0) + 'ゴール / ' + (pr.kicks || 0) + '本</span></div>';
    var wq = 0, wo = 0, wk0 = addDays(todayStr(), -6);
    Object.keys(S.days).forEach(function (d) { if (d >= wk0) { wq += S.days[d].drillQ || 0; wo += S.days[d].drillOk || 0; } });
    h += '<div class="row"><span>アプリの問題（この7日）</span><span>' + wo + ' / ' + wq + ' 問正解' + (wq ? '（' + Math.round(wo / wq * 100) + '%）' : '') + '</span></div>';
    h += '<div class="row"><span>レベル</span><span>' + levelNow() + '</span></div></section>';

    // つまずきレポート（スマホの中のデータだけで集計）
    var weakP = weakItems(), whyCount = {}, since = addDays(todayStr(), -30);
    Object.keys(S.days).forEach(function (d) { if (d < since) return; var dn = S.days[d].done; Object.keys(dn).forEach(function (id) { var w = dn[id].why; if (w) whyCount[w] = (whyCount[w] || 0) + 1; }); });
    h += moshiHTML(true);
    h += '<section class="panel" id="pm-report"><h2>つまずきレポート</h2>';
    var sdA = Object.keys(S.stuckDue || {}).map(function (x) { return S.stuckDue[x]; }).sort(function (a, b) { return (b.stop || '') < (a.stop || '') ? -1 : 1; });
    if (sdA.length) {
      h += '<p class="small" style="color:var(--gold)">ここで止まっています（自分で選んだ・質問で見つかった「わからない所」）</p>';
      sdA.forEach(function (x) { h += '<div class="row"><span>' + esc(Drill.name(x.u)) + '：' + esc(x.lab) + '</span><span class="small">' + x.since.slice(5).replace('-', '/') + 'から・' + x.n + '回' + (x.stop ? '・<b style="color:#ff8a8a">区切った</b>' : '') + '</span></div>'; });
      h += '<p class="note">アプリは翌日の最初に、この所を1問だけ確かめ直します。合格すると消えます。「区切った」は、説明と別の教え方でも今日はわからなかった所です。</p>';
    }
    var lk = Object.keys(S.lookups || {}).sort(function (a, b) { return S.lookups[b].n - S.lookups[a].n; }).slice(0, 10);
    if (lk.length) h += '<p class="small">よく調べたことば（ことばじてん）</p><p>' + lk.map(function (w) { return esc(w) + '<span class="small">×' + S.lookups[w].n + '</span>'; }).join('　') + '</p><p class="note">何度も調べていることばは、意味があいまいなまま使っているかも。いっしょに例文を作ってみる方法があります。</p>';
    if (!weakP.length && !Object.keys(whyCount).length && !sdA.length) h += '<p class="note">まだデータがありません。クリアのあとに「むずかしい」「できなかった」と答えると、ここにたまります。</p>';
    if (weakP.length) {
      h += '<p class="small">いまのにがて</p>';
      weakP.forEach(function (x) { h += '<div class="row"><span>' + esc(x.title) + '</span><span class="small">' + (x.check ? 'あと1回で卒業' : x.last.why && WHY[x.last.why] ? WHY[x.last.why].label : '理由は未回答') + '</span></div>'; });
    }
    var wk = Object.keys(whyCount).sort(function (a, b) { return whyCount[b] - whyCount[a]; });
    if (wk.length) {
      var mx = whyCount[wk[0]];
      h += '<p class="small">この30日のつまずきの理由</p>';
      wk.forEach(function (k) { h += '<div class="why-bar"><span class="small">' + WHY[k].label + '</span><span class="meter"><i style="width:' + Math.round(whyCount[k] / mx * 100) + '%;background:var(--gold)"></i></span><span class="pix" style="font-size:10px">' + whyCount[k] + '</span></div>'; });
      h += '<p class="note">パパへのヒント（アプリからの提案です）：いちばん多い「' + WHY[wk[0]].label + '」は、' + { imi: '読む力（問題文の理解）のつまずきかも。いっしょに問題文を読んで、何を聞かれているか言ってもらう方法があります。', yarikata: 'とき方の理解のつまずき。例題をいっしょに1問やってから、似た問題を1人でやってもらう方法があります。', miss: '理解はできているかも。最後に1分見直す方法があります。', time: '量やペースの問題かも。時間を測って「前より速い」をほめる方法があります。', focus: '環境や体調の問題かも。短く区切る、スマホを離すなどをためしてみてください。', unknown: '「わからない所がわからない」状態。1問ずついっしょに解いて、止まった所を見つける方法があります。' }[wk[0]] + '</p>';
    }
    h += '</section>';

    // ほめるメッセージ
    h += '<section class="panel" id="pm-msg"><h2>ほめるメッセージを送る</h2>';
    h += '<p class="note">次に息子さんがアプリを開いたとき、PAPA.EXEの窓で表示されます。</p>';
    h += '<label class="field"><textarea id="f-msg" rows="3" maxlength="120" placeholder="れい：きょうの練習、見てたぞ！ナイスシュート！"></textarea></label>';
    h += '<button class="btn" data-act="msg">メッセージを送る</button>';
    var unread = S.msgs.filter(function (x) { return !x.read; }).length;
    if (unread) h += '<p class="note">まだ読まれていないメッセージ：' + unread + '件</p>';
    h += '</section>';

    // 定期テスト（中学生モードのときだけ）
    if (S.mode === 'junior') {
    h += '<section class="panel" id="pm-tests"><h2>定期テストを登録</h2>';
    h += '<p class="note">テストの日と範囲を入れると、クエスト画面にカウントダウンが出ます。テストの' + TEST_DAYS + '日前から、範囲の中から1日1つ（3日前からは2つ）、にがてを優先して「テスト」クエストが自動で出ます。</p>';
    h += '<label class="field">テストの名前<input id="f-tname" maxlength="20" placeholder="れい：2学期 期末テスト 算数" value="' + esc(tform.name) + '"></label>';
    h += '<label class="field">テストの日<input id="f-tdate" type="date" value="' + esc(tform.date) + '"></label>';
    if ((S.books || []).length) {
      h += '<div class="field">範囲（教材からえらぶ）';
      S.books.forEach(function (bk) {
        var tb = tform.books[bk.id] || { on: false, from: 0, to: bk.units.length - 1 };
        h += '<div class="tb"><button class="chip' + (tb.on ? ' on' : '') + '" data-act="tb-on" data-v="' + bk.id + '">' + esc(bk.name) + '</button>';
        if (tb.on) {
          ['from', 'to'].forEach(function (w) {
            h += '<select data-tb="' + bk.id + '" data-w="' + w + '">';
            bk.units.forEach(function (u, i) { h += '<option value="' + i + '"' + (tb[w] === i ? ' selected' : '') + '>' + esc(u) + '</option>'; });
            h += '</select>' + (w === 'from' ? '<span class="small">から</span>' : '<span class="small">まで</span>');
          });
        }
        h += '</div>';
      });
      h += '</div>';
    }
    h += '<label class="field">そのほかの範囲（1行に1つ。れい：教科書 p.20-27）<textarea id="f-tother" rows="3">' + esc(tform.other) + '</textarea></label>';
    h += '<button class="btn" data-act="ts-add">このテストを登録</button>';
    (S.tests || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (ts) {
      var l = daysBetween(todayStr(), ts.date);
      h += '<div class="item"><span class="name">' + esc(ts.name) + '<br><span class="small">' + ts.date.slice(5).replace('-', '/') + (l > 0 ? '（あと' + l + '日）' : l === 0 ? '（今日）' : '') + '　範囲 ' + ts.items.length + 'こ</span>';
      if (l <= 0) h += '<span class="addrow"><input data-score="' + ts.id + '" inputmode="numeric" maxlength="3" placeholder="点数" value="' + (ts.score == null ? '' : ts.score) + '" style="width:80px"><span class="small">点</span></span>';
      h += '</span><button class="del' + (sure === ts.id ? ' sure' : '') + '" data-act="ts-del" data-id="' + ts.id + '">' + (sure === ts.id ? 'ほんとに消す' : '消す') + '</button></div>';
    });
    h += '</section>';
    }

    // 教材（目次から）
    h += '<section class="panel" id="pm-books"><h2>教材を追加（参考書がふえたら）</h2>';
    h += '<p class="note">ドリルや参考書の目次を、1項目ずつ順番にクエストにします。休んだ日があっても、つぎの項目から続きます。<br><b>目次の文字の取り方（iPhone）</b>：カメラで目次を写す → 右下の［文字］マーク → 「すべてを選択」→「コピー」→ 下に貼り付け。写真は外に送りません。</p>';
    h += '<label class="field">教材の名前<input id="f-bname" maxlength="20" placeholder="れい：算数ドリル" value="' + esc(bform.name) + '"></label>';
    h += '<label class="field">目次の文字<textarea id="f-btoc" rows="5" placeholder="1 分数のかけ算 …… 4&#10;2 分数のわり算 …… 10">' + esc(bform.toc) + '</textarea></label>';
    h += '<button class="btn" data-act="bk-read">項目に分ける</button>';
    if (bform.units.length) {
      h += '<p class="small">' + bform.units.length + '項目（いらない行は×で消す）</p><div class="bk-units">';
      bform.units.forEach(function (u, i) { h += '<div class="row"><span>' + esc(u) + '</span><button class="bk-x" data-act="bk-rm" data-v="' + i + '">×</button></div>'; });
      h += '</div><div class="field">勉強する曜日（えらばないとプランと同じ）<div class="chips">';
      DOW.forEach(function (w, i) { h += '<button class="chip' + (bform.days.indexOf(i) >= 0 ? ' on' : '') + '" data-act="bk-dow" data-v="' + i + '">' + w + '</button>'; });
      h += '</div></div><label class="field">1回の目安（分）<input id="f-bmins" inputmode="numeric" maxlength="3" placeholder="れい：20" value="' + esc(bform.mins) + '"></label>';
      h += '<button class="btn" data-act="bk-add">この教材を登録</button>';
    }
    (S.books || []).forEach(function (bk) {
      var pos = Math.min(bookPos(bk, '9999'), bk.units.length);
      h += '<div class="item"><span class="name">' + esc(bk.name) + '<br><span class="small">' + pos + '/' + bk.units.length + ' 項目おわり　' + (bk.days.length ? bk.days.map(function (i) { return DOW[i]; }).join('・') : '毎日') + (pos < bk.units.length ? '　つぎ：' + esc(bk.units[pos]) : '　ぜんぶクリア！') + '</span></span>';
      h += '<button class="del' + (sure === bk.id ? ' sure' : '') + '" data-act="bk-del" data-id="' + bk.id + '">' + (sure === bk.id ? 'ほんとに消す' : '消す') + '</button></div>';
    });
    h += '</section>';

    // やること追加
    h += '<section class="panel" id="pm-tasks"><h2>やることを追加</h2>';
    h += '<label class="field">なにをする？<input id="f-title" maxlength="30" placeholder="れい：算数ドリル p.24" value="' + esc(form.title) + '"></label>';
    h += '<div class="field">しゅるい<div class="chips">';
    Object.keys(CATS).forEach(function (c) { h += '<button class="chip' + (form.cat === c ? ' on' : '') + '" data-act="cat" data-v="' + c + '">' + CATS[c].label + '</button>'; });
    h += '</div></div><div class="field">育つ能力<div class="chips">';
    CAT_STATS[form.cat].forEach(function (s) { h += '<button class="chip' + (form.stat === s ? ' on' : '') + '" data-act="stat" data-v="' + s + '">' + STATS[s].label + '</button>'; });
    h += '</div></div>';
    h += '<label class="field">目安の時間（分・なくてもOK）<input id="f-mins" inputmode="numeric" maxlength="3" placeholder="れい：15" value="' + esc(form.mins) + '"></label>';
    h += '<div class="field">いつやる？<div class="chips">';
    [['daily', '毎日'], ['days', '曜日をえらぶ'], ['once', '今日だけ']].forEach(function (r) { h += '<button class="chip' + (form.repeat === r[0] ? ' on' : '') + '" data-act="rep" data-v="' + r[0] + '">' + r[1] + '</button>'; });
    h += '</div>';
    if (form.repeat === 'days') {
      h += '<div class="chips">';
      DOW.forEach(function (w, i) { h += '<button class="chip' + (form.days.indexOf(i) >= 0 ? ' on' : '') + '" data-act="dow" data-v="' + i + '">' + w + '</button>'; });
      h += '</div>';
    }
    h += '</div><button class="btn" data-act="add">追加する</button></section>';

    h += '<section class="panel"><h2>登録しているやること（' + S.tasks.length + '）</h2>';
    if (!S.tasks.length) h += '<p class="note">まだありません。</p>';
    S.tasks.forEach(function (k) {
      var when = k.repeat === 'daily' ? '毎日' : k.repeat === 'once' ? k.date.slice(5).replace('-', '/') + 'だけ' : k.days.map(function (i) { return DOW[i]; }).join('・');
      h += '<div class="item"><span class="name">' + esc(k.title) + '<br><span class="small">' + (CATS[k.cat] || CATS.task).label + '・' + (STATS[k.stat] || STATS.focus).label + '　' + when + (k.mins ? '　' + k.mins + '分' : '') + '</span></span>';
      h += '<button class="del' + (sure === k.id ? ' sure' : '') + '" data-act="del" data-id="' + k.id + '">' + (sure === k.id ? 'ほんとに消す' : '消す') + '</button></div>';
    });
    h += '<p class="note">消しても、これまでのクリアの記録は消えません。</p></section>';

    // ごほうび
    h += '<section class="panel" id="pm-reward"><h2>ごほうびの設定</h2>';
    h += '<p class="note">レベルが上がったときのごほうびを決めます。息子さんの「せんしゅ」画面にトロフィーとして出ます。</p>';
    var wx = totalXP(), wl = levelNow(), wp = xpPerDay();
    h += '<p class="note">いまLV' + wl + '（' + wx + ' EXP）。1日 約' + (Math.round(wp * 10) / 10) + ' EXP。めやす：';
    [2, 5, 10, 20].forEach(function (k, i) { var tl = wl + k, need = xpAt(tl) - wx; h += (i ? '、' : '') + 'LV' + tl + ' ≈ ' + Math.max(1, Math.ceil(need / wp)) + '日'; });
    h += '<br>レベルは上に行くほど必要なEXPがふえます（LV1→2は8、1つごとに+2、最大30）。高いもの・大きなものほど高いレベルにすると、特訓をたくさんがんばる目標になります。</p>';
    var wwait = (S.wishes || []).filter(function (w) { return w.st === 'wait'; });
    if (wwait.length) {
      h += '<p style="color:var(--gold)">おねがいが来ています</p>';
      wwait.forEach(function (w) {
        h += '<div class="item" style="flex-wrap:wrap"><span class="name">' + esc(w.text) + '</span><input id="wl-' + w.id + '" inputmode="numeric" maxlength="6" placeholder="LV 数字" style="width:84px">';
        h += '<button class="chip on" data-act="wish-ok" data-id="' + w.id + '">OK</button><button class="chip" data-act="wish-no" data-id="' + w.id + '">今回はなし</button></div>';
      });
    }
    h += '<div class="addrow"><input id="f-rlv" inputmode="numeric" maxlength="6" placeholder="LV 数字" style="width:84px"><input id="f-rtx" maxlength="40" placeholder="れい：スパイクを見に行く"></div>';
    h += '<button class="btn" data-act="rw-add">ごほうびを追加</button>';
    if (rwDone) { h += '<p style="color:#5ee07a;margin:6px 0;font-size:15px">' + esc(rwDone) + '</p>'; rwDone = ''; }
    S.rewards.slice().sort(function (a, b) { return a.level - b.level; }).forEach(function (r) {
      h += '<div class="item"><span class="pix" style="font-size:9px;color:var(--yellow)">LV' + r.level + '</span><span class="name">' + esc(r.text) + '</span>';
      h += '<button class="del' + (sure === r.id ? ' sure' : '') + '" data-act="rw-del" data-id="' + r.id + '">' + (sure === r.id ? 'ほんとに消す' : '消す') + '</button></div>';
    });
    h += '</section>';

    h += '<section class="panel"><h2>パパからの暗号（1行に1つ）</h2>';
    h += '<p class="note">日替わりで1つずつ出ます。ほめ言葉や、ちょっとした合言葉がおすすめ。</p>';
    h += '<label class="field"><textarea id="f-codes" rows="6">' + esc((S.codes || []).join('\n')) + '</textarea></label>';
    h += '<button class="btn" data-act="codes">暗号を保存</button></section>';

    h += '<section class="panel"><h2>その他</h2>';
    h += '<label class="field">選手の名前（ローマ字がかっこいい）<input id="f-name" maxlength="12" value="' + esc(S.name || '') + '"></label>';
    h += '<button class="btn sub" data-act="name">名前を保存</button>';
    h += '<label class="field">パパ用の番号（4けた。空にするとカギなし）<input id="f-pin" inputmode="numeric" maxlength="4" value="' + esc(S.pin || '') + '"></label>';
    h += '<button class="btn sub" data-act="setpin">番号を保存</button>';
    h += '<button class="btn sub" data-act="sound">クリア音：' + (S.sound ? 'ON' : 'OFF') + '</button>';
    h += '<p class="note">この r2 は、はじめて開いた時に今までの版の記録をコピーして使っています。今までの版で続けた分をもう一度持ってくるときは、下のボタン（r2 の記録は今までの版の記録に置きかわります）。</p>';
    h += '<button class="btn sub' + (sure === 'r2copy' ? ' sure' : '') + '" data-act="r2copy">' + (sure === 'r2copy' ? 'もう一度おすとコピーする' : '今までの版の記録をもう一度コピー') + '</button>';
    h += '<button class="btn sub" data-act="free">ゲーム：' + (S.freePlay ? '何回でも遊べる（ためし中）' : 'クリアした分だけ') + '</button>';
    h += '<p class="note">記録はこのiPhoneの中だけに保存されます。インターネットには送りません。<br>Safariの「履歴とWebサイトデータを消去」をすると記録も消えるので注意してください。</p></section>';
    h += '<button class="btn sub" data-act="back">もどる</button>';
    return h;
  }

  // ---- ポップアップ ----
  var popFace = 0;
  function openPop(h, notes) { pop.innerHTML = h; pop.hidden = false; if (notes) beep(notes); }
  var asking = null; // 「どうだった？」を聞いているクエスト { date, id }
  function showPop(isWin, left, levelUp, task) {
    popFace = (popFace + 1) % 3;
    var h = isWin ? '<div class="banner win">VICTORIA!!</div>' : '<div class="banner bonus">GOOOL!</div>';
    h += '<div class="win98"><div class="bar"><i></i><i></i><i></i><b>PAPA.EXE</b></div><div class="body">';
    h += '<div class="face" style="background:' + FACE_BG[popFace] + '" role="img" aria-label="パパの変顔">' + faceHTML(DADS[popFace]) + '</div>';
    h += '<span style="font-size:17px">' + (isWin ? '暗号ぜんぶ解けた！<br>コレクションに入ったよ' : '暗号が少し解けた！<br>あと ' + left + ' クエスト') + '</span>';
    if (task) {
      asking = task;
      h += '</div></div><div class="ask"><p>「' + esc(task.title) + '」<br>どうだった？</p>';
      h += '<button data-res="good" class="res good">バッチリできた！</button><button data-res="hard" class="res hard">ちょっとむずかしい</button><button data-res="ng" class="res ng">できなかった</button>';
      h += '<button data-res="skip" class="res-skip">あとで</button></div>';
    } else h += '<span class="okbtn">[ OK ]</span></div></div>';
    if (levelUp) h += lvBanner(levelUp);
    openPop(h, levelUp ? [523, 659, 784, 1047, 1319, 1568] : isWin ? [523, 659, 784, 1047, 784, 1047] : [660, 880, 1320]);
  }
  function showMessage(m) {
    var h = '<div class="banner bonus" style="background:var(--gold);color:#000;text-shadow:none;font-size:18px">MESSAGE</div>';
    h += '<div class="win98"><div class="bar"><i></i><i></i><i></i><b>PAPA.EXE</b></div><div class="body">';
    h += '<div class="face" style="background:#004D98;animation:none" role="img" aria-label="パパ">' + faceHTML(DAD_PLAIN) + '</div>';
    h += '<span style="font-size:17px;line-height:1.5">' + esc(m.text) + '</span><span class="small" style="color:#6B6455">パパより</span>';
    h += '<span class="okbtn">[ OK ]</span></div></div>';
    openPop(h, [784, 988, 1175]);
  }
  var RES_MSG = { good: 'ナイス！<br>できたリストに記録したよ', hard: 'むずかしいのに<br>がんばった！', ng: 'だいじょうぶ！<br>にがてリストに入れて<br>いっしょにやっつけよう' };
  function closePop() { asking = null; pop.hidden = true; pop.innerHTML = ''; setTimeout(checkMessages, 200); }
  pop.addEventListener('click', function (e) {
    if (!asking) { closePop(); return; }
    var b = e.target.closest('[data-res]'); if (!b) return; // 聞いている間はボタンでだけ閉じる
    var res = b.dataset.res, rec = S.days[asking.date] && S.days[asking.date].done[asking.id];
    if (res === 'skip' || !rec) { closePop(); return; }
    var box = pop.querySelector('.ask');
    if (res.indexOf('why-') === 0) { // 「どこがむずかしかった？」の答え
      var w = res.slice(4); rec.why = w; save(); render(); beep([523, 659]);
      box.innerHTML = '<p class="res-msg res-hard">' + WHY[w].tip + '</p><p class="small">ふくしゅうクエストで、もう一度チャレンジしよう</p>';
      asking = null;
      setTimeout(function () { if (!asking && pop.querySelector('.res-msg')) closePop(); }, 2200);
      return;
    }
    if (res === 'pbm-x' || res === 'pbm-q') { // 「まちがえた」「わからなかった」どちらを付けるか
      pbMode = res === 'pbm-x' ? 'x' : '?';
      box.querySelectorAll('.pbm').forEach(function (c) { c.classList.toggle('on', c.dataset.res === res); });
      return;
    }
    if (res.indexOf('pb-') === 0) { // まちがえた／わからない問題の番号
      if (res === 'pb-next') { askWhy(box, rec.res); return; }
      var n = res.slice(3), st = (rec.probs || {})[n];
      rec.probs = rec.probs || {};
      if (st === pbMode) delete rec.probs[n]; else rec.probs[n] = pbMode;
      save(); beep([880]);
      b.className = 'pb' + (rec.probs[n] ? ' pb-' + (rec.probs[n] === 'x' ? 'x' : 'q') : '');
      b.textContent = n + (rec.probs[n] === 'x' ? '×' : rec.probs[n] === '?' ? '？' : '');
      return;
    }
    rec.res = res; save(); render();
    beep(res === 'good' ? [784, 1047] : [523, 659]);
    if (res !== 'good' && (rec.book || rec.test || (rec.review && /p\.\d/.test(rec.title)))) { // ページのある教材は、問題の番号を聞く
      pbMode = 'x';
      var wv = pop.querySelector('.win98'); if (wv) wv.style.display = 'none'; // 画面に入るように、パパの顔はかくす
      var hp = '<p style="margin:0 0 4px">本の中で、できなかった<br>問題の番号はどれ？</p><p class="small" style="margin:0 0 6px">ここで覚えておくと、ふくしゅうの日に「問題3×」のように、その問題だけ出るよ</p>';
      hp += '<div class="pbm-row"><button data-res="pbm-x" class="pbm on">× まちがえた</button><button data-res="pbm-q" class="pbm">？ わからなかった</button></div>';
      hp += '<p class="small" style="margin:4px 0">↑ をえらんでから、番号をタップ（もう一度タップで消える）</p><div class="pbs">';
      for (var pi = 1; pi <= 20; pi++) hp += '<button data-res="pb-' + pi + '" class="pb">' + pi + '</button>';
      hp += '</div><button data-res="pb-next" class="res hard">これでOK</button><button data-res="pb-next" class="res-skip">番号はおぼえていない・とばす</button>';
      box.innerHTML = hp;
      return;
    }
    if (res !== 'good' && rec.cat !== 'practice') { askWhy(box, res); return; }
    box.innerHTML = '<p class="res-msg res-' + res + '">' + RES_MSG[res] + '</p>';
    asking = null;
    setTimeout(function () { if (!asking && pop.querySelector('.res-msg')) closePop(); }, 1100);
  });
  var pbMode = 'x';
  function askWhy(box, res) { // 勉強は、どこでつまずいたかを聞く
    {
      var h2 = '<p>' + (res === 'ng' ? 'だいじょうぶ！' : 'がんばったね！') + '<br>どこがむずかしかった？</p>';
      Object.keys(WHY).forEach(function (k2) { h2 += '<button data-res="why-' + k2 + '" class="res why">' + WHY[k2].label + '</button>'; });
      h2 += '<button data-res="skip" class="res-skip">あとで</button>';
      box.innerHTML = h2;
    }
  }
  function probsText(pr) {
    if (!pr) return '';
    var ks = Object.keys(pr).sort(function (a, b) { return a - b; });
    return ks.length ? '問題 ' + ks.map(function (k) { return k + (pr[k] === 'x' ? '×' : '？'); }).join(' ') : '';
  }
  function checkMessages() {
    if (tab !== 'quest' || !pop.hidden) return;
    var m = S.msgs.filter(function (x) { return !x.read; })[0];
    if (!m) return;
    m.read = true; save();
    showMessage(m);
  }

  // ---- 操作 ----
  function toggle(id, opts) {
    var t = todayStr(), r = dayRec(t);
    var before = levelNow();
    if (r.done[id]) { delete r.done[id]; save(); render(); return; }
    var k = todays().filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    // ふくしゅうで、アプリが問題を作れる単元なら、まずアプリの問題を解く
    if (!opts && k.review && window.Drill && Drill.skillsFor(k.title).length) { startDrill(Drill.skillsFor(k.title), k); return; }
    if (!opts && k.daily) { if (k.dqSubj === '算数') startMatch(k.ids[0], k); else startDrill(k.ids, k); return; }
    r.done[id] = { title: k.title, cat: k.cat, stat: k.stat, mins: Number(k.mins) || 0 };
    if (opts) { r.done[id].res = opts.res; r.done[id].drill = opts.score; }
    if (k.review) r.done[id].review = true;
    if (k.daily) r.done[id].daily = true;
    if (k.test) r.done[id].test = true;
    if (k.book && !k.review) r.done[id].book = k.book; // ふくしゅうは教材の進みに数えない
    var list = todays();
    r.planned = list.length;
    var n = list.filter(function (x) { return r.done[x.id]; }).length;
    var win = n === list.length;
    if (win && !S.collection.some(function (c) { return c.date === t; })) S.collection.push({ date: t, msg: todaysCode(), face: (popFace + 1) % 3 });
    var after = levelNow(), lv = 0;
    if (after > before && after > (S.seenLevel || 1)) { lv = after; S.seenLevel = after; }
    save(); render();
    showPop(win, list.length - n, lv, opts ? null : { date: t, id: id, title: k.title, cat: k.cat });
  }

  // ---- アプリが作る問題（drill.js）----
  var dr = null; // { ids, probs, i, input, ok:[], phase:'q'|'judge'|'end', steps, hint, task }
  var DR_N = 5;
  window.__drill = function () { return dr; }; // 動作確認用
  function startDrill(ids, task, ext) {
    dr = { ids: ids, probs: Drill.set(ids, DR_N), i: 0, input: '', fr: { w: '', n: '', d: '', f: 'n' }, strokes: [], ok: [], phase: 'q', steps: 0, hint: false, msg: '', task: task || null, cur: null, retry: 0, last: false, my: '', rev: 0, revOk: 0, ext: !!ext };
    if (ids.length === 1 && !task && !ext && (!lessonSeen(ids[0]) || reteach(ids[0]))) { var again = lessonSeen(ids[0]); openLesson(ids[0], true); if (again && dr.lesson) dr.lesson.again = true; }
    else if (ids.length === 1 && !ext && factUnit(ids[0]) && !(Lessons.L[ids[0]] || {}).all && nextChunk(ids[0])) openLesson(ids[0], true, true); // 前回のつづき：新しい内容を教えてから練習
    goTab('drillplay');
  }
  // ===== r3：算数の「試合」 =====
  // 考え方：①最初は必ずできる問題（ウォームアップ）②はじめての種類はコーチのお手本→いっしょに→自分で
  // ③まちがいで点はとられない ④まちがい→いっしょに→リベンジ成功が一番のごほうび（成長ゴール）⑤最後は勝って終わる
  var USE = { // その種類が「どこで使えるか」
    frac_add: 'ピザやケーキを分けた量を合わせるとき。料理の分量（1/2カップ＋1/3カップ）', frac_mul: '材料の「2/3の量の、さらに半分」を出すとき',
    frac_div: '3/4 L のスポーツドリンクを 1/8 L ずつ分けると何人分？ を出すとき', dec_mul: '1本 1.5 L のドリンクを4本買うと何Lか。お店の値段の計算',
    dec_div: '2.4 m のテープを 0.3 m ずつ切ると何本とれるか', lcm_gcd: '同じ人数のチームに分ける（約数）。2つの練習が同じ日になるのは何日後？（倍数）',
    avg: '1試合あたりの平均得点。テストの平均点', percent: 'シュート成功率、ボールの「30%オフ」セール',
    area: '部屋やグラウンドの広さ。人工芝が何m²いるか', circle: 'センターサークルのまわりの長さや広さ', volume: '水そうやクーラーボックスにどれだけ入るか',
    speed: '試合会場まで何分かかるか。ダッシュの速さ', ratio: '味を変えずに量をふやす（スポーツドリンクの粉と水）。地図の縮尺',
    moji: 'わからない数を x にして式を作る。中学の「方程式」の入口', prop: '同じ速さなら時間と道のりは比例。人数がふえると1人の時間はへる（反比例）',
    case_: 'PK戦のけるじゅんばんは何通り？ フォーメーションの組み方', seifu_add: '得失点差、気温のプラス・マイナス', seifu_mul: 'マイナスをかけたり、わったりするときのきまり',
    seifu_pow: '大きな数や面積の計算（中1）', moji_calc: '式をまとめて計算を楽にする（中1）', eq1: 'わからない数を式で求める（中1の方程式）', prop_jr: 'グラフで変化を読む（中1の比例）'
  };
  var CPU = ['サンダーFC', 'ブルーオーシャンズ', 'レッドファルコン', 'グリーンリーフSC', 'ゴールデンイーグルス', 'シルバーウルフ', 'ミッドナイトスターズ'];
  var DIVS = ['小学校リーグ', 'U-13リーグ', 'U-14リーグ', 'U-15リーグ', 'ナショナルリーグ'];
  function mathPool() { var ids = []; Drill.GROUPS.forEach(function (g) { if ((g.subj || 'math') === 'math' && (g.name !== '中1' || S.mode === 'junior')) ids = ids.concat(okIds(g.ids)); }); return ids; }
  function warmIds(not) { // ウォームアップ：とくいな種類（最高4問以上）→ かんたんな種類
    var dst = S.drill || {}, good = mathPool().filter(function (id) { return not.indexOf(id) < 0 && dst[id] && dst[id].best >= 4; });
    var easy = ['area', 'volume', 'avg', 'speed', 'dec_mul', 'case_'].filter(function (id) { return not.indexOf(id) < 0; });
    return shuf(good).concat(shuf(easy));
  }
  function league() {
    var L = S.league || (S.league = { div: 0, season: 1, played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, cpu: {}, titles: [] });
    CPU.forEach(function (n) { if (L.cpu[n] === undefined) L.cpu[n] = 0; });
    return L;
  }
  function table() {
    var L = league(), rows = CPU.map(function (n) { return { n: n, p: L.cpu[n] }; });
    rows.push({ n: 'きみのチーム', p: L.w * 3 + L.d, me: true });
    rows.sort(function (a, b) { return b.p - a.p || (a.me ? -1 : b.me ? 1 : 0); });
    return rows;
  }
  function myRank() { var t = table(); for (var i = 0; i < t.length; i++) if (t[i].me) return i + 1; return 8; }
  function startMatch(target, task, ext, re) {
    var dst = S.drill || {}, st = dst[target], fresh = !st, weak = st && st.last && st.last.length && st.last[st.last.length - 1] <= 3;
    var w = warmIds([target]), kinds, ids;
    if (ext || re) { kinds = ['solo', 'solo', 'solo', 'solo', 'solo']; ids = [target, target, target, target, target]; }
    // 5問とも、えらんだ単元の問題（ほかの単元のウォームアップは出さない：父の指示 12-11）
    else if (fresh) { kinds = ['demo', 'guided', 'solo', 'solo', 'solo']; ids = [target, target, target, target, target]; }
    else if (weak) { kinds = ['guided', 'solo', 'solo', 'solo', 'solo']; ids = [target, target, target, target, target]; }
    else { kinds = ['solo', 'solo', 'solo', 'solo', 'solo']; ids = [target, target, target, target, target]; }
    var probs = [], seen = {};
    ids.forEach(function (id) { var q; for (var i = 0; i < 30; i++) { q = Drill.make(id); if (!seen[q.q]) break; } seen[q.q] = 1; probs.push(q); });
    var opp = '', oppAt = []; // 特訓（自主練）なので相手はいない
    dr = { mode: 'match', ids: [target], target: target, kinds: kinds, probs: probs, i: 0, input: '', fr: { w: '', n: '', d: '', f: 'n' }, strokes: [], ok: [], phase: 'pre', steps: 0, hint: false, msg: '', task: task || null, cur: null, retry: 0, last: false, my: '', rev: 0, revOk: 0, growth: 0, opp: opp, oppAt: oppAt, fresh: fresh, ext: !!ext };
    if (re) dr.recheck = re;
    if ((!lessonSeen(target) || reteach(target)) && !ext && !re) { var again2 = lessonSeen(target); openLesson(target, true); if (again2 && dr.lesson) dr.lesson.again = true; }
    goTab('drillplay');
  }
  function goals() { return dr.ok.filter(function (x) { return x === true; }).length; }
  function oppGoals() { return dr.oppAt.filter(function (j) { return j < dr.i || (j === dr.i && dr.phase === 'end'); }).length; }
  function matchBegin(i) { // i問目をはじめる（お手本・いっしょには、とき方から始まる）
    var k = dr.kinds[i];
    if (k === 'demo' || k === 'guided') { dr.phase = 'judge'; dr.last = false; dr.my = ''; dr.guide = { k: 0, inp: '', miss: 0, done: [], demo: k === 'demo', assist: k === 'guided' }; }
    else dr.phase = 'q';
    if (dr.recheck && i === 0 && window.Stuck && dr.recheck.prob) { var pr = dr.recheck.prob, np = { id: dr.recheck.u, q: pr.q, a: pr.a, choices: pr.choices, steps: pr.steps, hintQ: pr.hintQ, type: pr.type || 'choice', p: { k: 'b', a: pr.a } }; if (pr.say) np.say = pr.say; if (pr.qa) np.qa = pr.qa; dr.probs[0] = np; dr.cur = null; }
    if (dr.recheck && i === 0 && window.Stuck) { var rp = dr.cur || dr.probs[0]; if (stOk(rp) && stPt(rp, dr.recheck.k)) dr.st = { v: 'test', k: dr.recheck.k, re: true, i: 0, pi: 0 }; else dr.stuckUsed = true; dr.recheck = null; }
  }
  function preHTML() {
    if (dr.league) return leaguePreHTML();
    var use = USE[dr.target] || '';
    var h = '<section class="kickoff"><p class="pix ko-t">' + (dr.ext ? 'EXTRA TIME' : 'TRAINING') + '</p><p class="small">算数の特訓（自主練）</p>';
    h += '<div class="ko-theme"><span class="small">きょうのテーマ</span><b>' + esc(Drill.name(dr.target)) + '</b>' + (use ? '<span class="ko-use">こんな時に使える：' + esc(use) + '</span>' : '') + '</div>';
    if (dr.ext) h += '<ul class="ko-rules"><li><b>延長戦</b>：同じ単元をもう5問。ヒントも授業も使えるよ</li></ul></section>';
    else h += '<ul class="ko-rules"><li>5問とも「' + esc(Drill.name(dr.target)) + '」の問題</li>' + (dr.fresh ? '<li>はじめての種類は、コーチがお手本を見せるよ</li>' : '') + '<li>まちがえても大丈夫。いっしょにといてリベンジすれば<b>成長ゴール</b>！</li></ul></section>';
    var hasL = window.Lessons && Lessons.has(dr.target);
    if (hasL && !dr.ext) { // 2回目からは「授業を見る」か「すぐ練習」をえらぶ
      h += '<p class="note" style="text-align:center;margin:10px 0 4px">どうする？</p>';
      return h + '<div class="dr-dock"><div class="ls-choose"><button class="btn big sub" data-act="ls-open" data-v="' + dr.target + '">📖 授業を見る</button><button class="btn big" data-act="m-kick">練習スタート ▶</button></div></div>';
    }
    if (hasL) h += '<button class="ls-open-btn" data-act="ls-open" data-v="' + dr.target + '">📖 授業（MTG）をもう一度見る</button>';
    return h + '<div class="dr-dock"><button class="btn big" data-act="m-kick">' + (dr.ext ? '延長戦スタート ▶' : '特訓スタート ▶') + '</button></div>';
  }
  function scoreHTML() {
    var mins = ['15', '30', '45', '60', '75'];
    if (dr.league) return leagueHeadHTML();
    var h = '<div class="scoreb"><span class="sb-me">ゴール <b class="pix">' + goals() + '</b></span><span class="sb-min pix">TRAINING</span><span class="sb-op">' + (dr.i + 1) + ' / ' + dr.probs.length + '</span></div>';
    if (false) h = '<div class="scoreb"><span class="sb-me">きみ <b class="pix">' + goals() + '</b></span><span class="sb-min pix">' + (mins[dr.i] || '90') + "'</span><span class=\"sb-op\"><b class=\"pix\">" + oppGoals() + '</b> ' + esc(dr.opp.slice(0, 6)) + '</span></div>';
    var lab = { warm: 'ウォームアップ', demo: 'コーチのお手本', guided: 'いっしょにとこう', solo: '自分でシュート' }[dr.kinds[dr.i]];
    return h + '<div class="row"><span class="small">' + lab + '・' + esc(Drill.name((dr.cur || dr.probs[dr.i]).id)) + (dr.retry ? '　<b style="color:var(--gold)">リベンジ</b>' : '') + '</span><span class="dr-dots">' + dr.probs.map(function (x, j) { return '<i class="' + (j < dr.ok.length ? (dr.ok[j] === true ? 'ok' : dr.ok[j] === 'demo' ? 'demo' : 'ng') : j === dr.i ? 'now' : '') + '"></i>'; }).join('') + '</span></div>';
  }
  function matchDone() {
    var g = goals(), t = todayStr(), r = dayRec(t), before = levelNow();
    // EXP：特訓 +1、成長ゴール1つ +1（2まで）、はじめての種類 +1、4問以上 +1（下で）
    dr.gain = { base: 1, win: 0, growth: Math.min(2, dr.growth), fresh: dr.fresh ? 1 : 0 };
    var gx = dr.gain.base + dr.gain.growth + dr.gain.fresh;
    if (!dr.task) { r.tk = (r.tk || 0) + gx; r.tkN = (r.tkN || 0) + 1; }
    r.drillQ = (r.drillQ || 0) + dr.probs.length; r.drillOk = (r.drillOk || 0) + g;
    // テーマの種類の記録（5点満点に直す）
    var tq = 0, tok = 0; dr.kinds.forEach(function (k, j) { if (dr.probs[j].id === dr.target && k !== 'demo') { tq++; if (dr.ok[j] === true) tok++; } });
    S.drill = S.drill || {};
    var st = S.drill[dr.target] || { n: 0, best: 0, last: [] }, sc5 = tq ? Math.round(tok / tq * 5) : 0;
    st.n++; st.best = Math.max(st.best, sc5); st.last = st.last.concat([sc5]).slice(-10); st.date = t; S.drill[dr.target] = st;
    dr.sc5 = sc5;
    if (sc5 >= 4) { dr.gain.win = 1; if (!dr.task) r.tk += 1; }
    // 技カード：2回続けて4点以上でゲット
    S.cards = S.cards || {};
    if (!S.cards[dr.target] && st.last.length >= 2 && st.last[st.last.length - 1] >= 4 && st.last[st.last.length - 2] >= 4) { S.cards[dr.target] = t; dr.newCard = dr.target; }
    var after = levelNow();
    if (after > before && after > (S.seenLevel || 1)) { S.seenLevel = after; dr.lvUp = after; }
    save();
  }

  // ===== 試合（教科ごとのリーグ戦）=====
  // コイントス → 攻撃と守備。1問＝5分（90分＝18問）。
  // 攻撃：正解でドリブル・パスが成功して前へ。最後はシュート（正解でゴール）。まちがえるとボールをとられる。
  // 守備：正解でボールをうばう。まちがえると相手が前へ。最後はキーパーのセーブ（まちがえると失点）。
  var LDIVS = ['地区リーグ', '全国リーグ', 'チャンピオンズカップ', 'ワールドカップ'];
  var LTEAMS = [
    ['サンダーFC', 'ブルーオーシャンズ', 'レッドファルコン', 'グリーンリーフSC', 'ゴールデンイーグルス', 'シルバーウルフ', 'ミッドナイトスターズ'],
    ['北海ブリザード', '東京ライトニング', 'なにわフェニックス', '九州ボルケーノ', 'みちのくサムライ', 'しずおかオレンジ', 'ひろしまアロー'],
    ['ノルド・ユナイテッド', 'ミラノ・ステラ', 'リスボン・マリナーズ', 'ロンドン・クラウンズ', 'パリ・ルミエール', 'ミュンヘン・アイゼン', 'アムステル・オランジェ'],
    ['ブラジル', 'アルゼンチン', 'フランス', 'スペイン', 'ドイツ', 'イングランド', 'ポルトガル']
  ];
  var CUP_TEAMS = ['オールスターズ', 'ドリームイレブン', 'レジェンズ', 'ギャラクシー'];
  var MY_N = [3, 4, 5, 6];  // ゴールまでのプレー数（シュートをふくむ）。上の大会ほど長い
  var OPP_N = [5, 4, 4, 3]; // 相手がシュートまでに進む数。上の大会ほど短い（強い）
  var LSUBJ = [['math', '算数'], ['jp', '国語'], ['en', '英語'], ['sci', '理科'], ['soc', '社会']];
  var LNAME = { math: '算数', jp: '国語', en: '英語', sci: '理科', soc: '社会', all: '全教科' };
  var LQ = [12, 18, 24, 30]; // 試合の問題数（上の大会ほど長い）
  var LGAMES = 7; // 1シーズン＝7チームと1回ずつ
  var mtSubj = 'math';
  function lg(subj) {
    S.leagues = S.leagues || {};
    if (!S.leagues[subj]) S.leagues[subj] = { div: 0, season: 1, played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, cpu: {}, met: [], titles: [] };
    var L = S.leagues[subj]; L.met = L.met || [];
    LTEAMS[L.div].forEach(function (n) { if (L.cpu[n] === undefined) L.cpu[n] = 0; });
    return L;
  }
  function meName(L) { return L && L.div === 3 ? 'ニッポン（きみ）' : 'きみのチーム'; }
  function lgTable(subj) {
    var L = lg(subj), rows = LTEAMS[L.div].map(function (n) { return { n: n, p: L.cpu[n] || 0 }; });
    rows.push({ n: meName(L), p: L.w * 3 + L.d, me: true });
    rows.sort(function (a, b) { return b.p - a.p || (a.me ? -1 : b.me ? 1 : 0); });
    return rows;
  }
  function lgRank(subj) { var t = lgTable(subj); for (var i = 0; i < t.length; i++) if (t[i].me) return i + 1; return 8; }
  function lgPool(subj) { // 特訓でやったことがある種類だけが試合に出る
    var dst = S.drill || {}, mp = mathPool();
    return Object.keys(dst).filter(function (id) { var sj = Drill.G[id] && (Drill.G[id].subj || 'math'); return sj && gradeOk(id) && (subj === 'all' || sj === subj) && dst[id].n >= 1 && (sj !== 'math' || mp.indexOf(id) >= 0); });
  }
  function isWeekend() { var d = new Date().getDay(); return d === 0 || d === 6; }
  function cupPlayed() { return ((S.days[todayStr()] || {}).cup || 0) > 0; }
  function startLeague(subj) {
    var pool = lgPool(subj); if (!pool.length) return;
    var dst = S.drill, cup = subj === 'all';
    var shootIds = pool.slice().sort(function (a, b) { return (dst[a].date || '') < (dst[b].date || '') ? 1 : -1; }).slice(0, cup ? 6 : 3); // シュート＝最近特訓した種類
    var L = cup ? null : lg(subj), div = cup ? Math.max.apply(null, LSUBJ.map(function (x) { return lg(x[0]).div; })) : L.div;
    var opp;
    if (cup) opp = shuf(CUP_TEAMS)[0];
    else { var left = LTEAMS[L.div].filter(function (n) { return L.met.indexOf(n) < 0; }); opp = shuf(left.length ? left : LTEAMS[L.div])[0]; }
    dr = { mode: 'match', league: subj, cup: cup, div: div, myN: MY_N[div], oN: OPP_N[div], total: cup ? 30 : LQ[div], pool: pool, shootIds: shootIds, ids: pool, kinds: [], probs: [], i: -1, input: '', fr: { w: '', n: '', d: '', f: 'n' }, strokes: [], ok: [], hist: [], phase: 'pre', steps: 0, hint: false, msg: '', task: null, cur: null, retry: 0, last: false, my: '', rev: 0, revOk: 0, growth: 0,
      opp: opp, oppG: 0, me: 0, poss: 'me', step: 0, ostep: 0, q: 0, streak: 0, toss: null, first: 'me', anim: null, flash: '', oppAt: [] };
    goTab('drillplay');
  }
  function lgRole() { return dr.poss === 'me' ? (dr.step >= dr.myN - 1 ? 'shoot' : 'attack') : (dr.ostep >= dr.oN - 1 ? 'save' : 'defend'); }
  function roleName() {
    var r = lgRole();
    if (r === 'shoot') return 'シュート！';
    if (r === 'save') return 'キーパー セーブ！';
    if (r === 'attack') return (dr.step % 2 ? 'パス' : 'ドリブル');
    return (dr.ostep % 2 ? 'パスカット' : 'タックル');
  }
  function lgNext(prev) { // つぎの問題（シュートは最近特訓した種類から）
    var r = lgRole(), ids = (r === 'shoot' || r === 'save') ? dr.shootIds : dr.pool, seen = {}, p;
    if (dr.cup && dr.q < dr.total / 2) { var f = ids.filter(function (id) { var s = Drill.G[id].subj || 'math'; return s === 'math' || s === 'jp'; }); if (f.length) ids = f; } // 全教科カップ：前半は算数・国語
    else if (dr.cup) { var f2 = ids.filter(function (id) { var s = Drill.G[id].subj || 'math'; return s !== 'math' && s !== 'jp'; }); if (f2.length) ids = f2; }
    var id = ids[Math.floor(Math.random() * ids.length)];
    dr.probs.slice(-8).forEach(function (x) { seen[x.q] = 1; });
    for (var i = 0; i < 20; i++) { p = Drill.make(id); if (!seen[p.q]) break; }
    dr.probs.push(p); dr.i = dr.probs.length - 1; dr.cur = null;
    dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.strokes = []; dr.tries = 0; dr.qT = Date.now();
  }
  function lgToss(pick) {
    var res = Math.random() < 0.5 ? 'omote' : 'ura', win = pick === res;
    dr.toss = { pick: pick, res: res, win: win, t: Date.now() }; dr.first = win ? 'me' : 'opp';
    beep(win ? [784, 1047] : [523, 440]);
  }
  function lgKick() { dr.phase = 'q'; dr.poss = dr.first; dr.step = 0; dr.ostep = 0; lgNext(); dr.anim = { k: 'kick', t: Date.now() }; beep([880, 880, 1320]); lgLoop(); }
  function myX(k) { return 25 + 125 * k / (dr.myN - 1); }
  function opX(k) { return 155 - 125 * k / (dr.oN - 1); }
  function lgAnswer(ok, p) {
    if (dr.q >= dr.total) return;
    var role = lgRole(), now = Date.now(), A = null, isPass = (role === 'attack' && dr.step % 2 === 1) || (role === 'defend' && dr.ostep % 2 === 1);
    dr.hist.push({ id: p.id, ok: ok, role: role, sec: (now - dr.qT) / 1000 });
    if (window.Brain) { Brain.record(S, p.id, ok, { date: todayStr(), kind: 'p' }); save(); }
    dr.q++; dr.streak = ok ? dr.streak + 1 : 0;
    if (role === 'attack') {
      if (ok) { A = { k: 'adv', from: myX(dr.step), to: myX(dr.step + 1), name: dr.step % 2 ? 'ナイスパス！' : 'ドリブル突破！' }; dr.step++; }
      else { A = { k: 'lost', at: myX(dr.step), name: dr.step % 2 ? 'パスカットされた！' : '止められた！' }; dr.poss = 'opp'; dr.ostep = Math.max(0, Math.min(dr.oN - 3, Math.round((155 - myX(dr.step)) / (125 / (dr.oN - 1))))); }
    } else if (role === 'shoot') {
      if (ok) { dr.me++; A = { k: 'goal', from: myX(dr.step), name: 'GOAL!!' }; beep([523, 659, 784, 1047, 1319]); }
      else A = { k: 'miss', from: myX(dr.step), post: Math.random() < 0.5, name: '' };
      if (!ok) A.name = A.post ? 'ポスト！ おしい！' : 'キーパーに止められた！';
      dr.poss = 'opp'; dr.ostep = 0;
    } else if (role === 'defend') {
      if (ok) { A = { k: 'steal', at: opX(dr.ostep), name: dr.ostep % 2 ? 'パスカット成功！' : 'ボールをうばった！' }; dr.poss = 'me'; dr.step = Math.max(0, Math.min(dr.myN - 2, Math.round((opX(dr.ostep) - 25) / (125 / (dr.myN - 1))))); }
      else { A = { k: 'oadv', from: opX(dr.ostep), to: opX(dr.ostep + 1), name: dr.ostep % 2 ? 'パスを通された…' : 'ぬかれた…' }; dr.ostep++; }
    } else { // save
      if (ok) { A = { k: 'save', from: opX(dr.ostep), name: 'ナイスセーブ！' }; }
      else { dr.oppG++; A = { k: 'ogoal', from: opX(dr.ostep), name: '失点…' }; }
      dr.poss = 'me'; dr.step = 0;
    }
    A.ok = ok; A.t = now; dr.anim = A;
    upShow(role, ok, p, A.name, isPass);
    if (ok && role !== 'shoot') beep([784, 1047]); else if (!ok) beep(role === 'save' ? [330, 262] : [440, 392]);
    dr.flash = ''; // 答えはアップ演出の中で見せる（画面には残さない）
    if (dr.q === dr.total / 2) { dr.poss = dr.first === 'me' ? 'opp' : 'me'; dr.step = 0; dr.ostep = 0; dr.half = now; } // ハーフタイム：後半は相手ボールから
    if (dr.q >= dr.total) { dr.endAt = now; render(); setTimeout(function () { upHide(); lgEnd(); }, ok ? 2000 : 3000); return; }
    lgNext(); render(); screen.scrollTop = 0;
  }
  function lgEnd() {
    if (!dr || !dr.league || dr.phase === 'end') return;
    dr.phase = 'end'; leagueDone(); beep([523, 659, 784, 1047, 1319]);
    if (tab === 'drillplay') { render(); screen.scrollTop = 0; }
    if (dr.lvUp) { var mlv = dr.lvUp; dr.lvUp = 0; setTimeout(function () { openPop(lvBanner(mlv) + '<div class="win98"><div class="body"><span style="font-size:17px">試合でレベルアップ！</span><span class="okbtn">[ OK ]</span></div></div>', [523, 659, 784, 1047, 1319, 1568]); }, 600); }
  }
  // 上の小さなピッチ（左がきみのゴール、右が相手のゴール）
  var LW = 180, LH = 46;
  function lgLoop() {
    var cv = document.getElementById('lg-cv');
    if (!dr || !dr.league || dr.phase === 'end') return;
    if (cv) lgDraw(cv.getContext('2d'));
    requestAnimationFrame(lgLoop);
  }
  function lgDraw(c) {
    c.imageSmoothingEnabled = false;
    var t = Date.now(), a = dr.anim, p = a ? Math.min(1, (t - a.t) / 800) : 1, run = a && p < 1;
    for (var x = 0; x < LW; x += 12) { c.fillStyle = (x / 12) % 2 ? '#1F7A3A' : '#24883F'; c.fillRect(x, 0, 12, LH); }
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(90, 0, 1, LH); c.fillRect(150, 4, 1, 32); c.fillRect(150, 4, 30, 1); c.fillRect(150, 35, 30, 1); c.fillRect(30, 4, 1, 32); c.fillRect(0, 4, 30, 1); c.fillRect(0, 35, 30, 1);
    c.fillStyle = '#FFF'; c.fillRect(172, 12, 2, 18); c.fillRect(172, 12, 8, 1); c.fillRect(172, 29, 8, 1); c.fillRect(6, 12, 2, 18); c.fillRect(0, 12, 8, 1); c.fillRect(0, 29, 8, 1);
    var BL = ['#004D98', '#A50044'], OP = ['#FFFFFF', '#222222'], GK = ['#EDBB00', '#111111'], OGK = ['#33E1FF', '#111111'];
    var holder, hx, bx, by = 28, other, ox2, fall = false;
    // ふだんの位置
    if (dr.poss === 'me') { holder = BL; hx = myX(dr.step); other = OP; ox2 = Math.min(160, hx + 18); }
    else { holder = OP; hx = opX(dr.ostep); other = BL; ox2 = Math.max(20, hx - 18); }
    bx = dr.poss === 'me' ? hx + 5 : hx - 5;
    if (run) { // アニメ
      var k = a.k;
      if (k === 'adv') { holder = BL; hx = a.from + (a.to - a.from) * p; bx = hx + 5; other = OP; ox2 = a.from + 18; fall = true; }
      if (k === 'oadv') { holder = OP; hx = a.from + (a.to - a.from) * p; bx = hx - 5; other = BL; ox2 = a.from - 18; fall = true; }
      if (k === 'lost') { holder = BL; hx = a.at; other = OP; ox2 = a.at + 14; bx = hx + 5 + p * 12; }
      if (k === 'steal') { holder = OP; hx = a.at; other = BL; ox2 = a.at - 14; bx = hx - 5 - p * 12; }
      if (k === 'goal') { holder = BL; hx = a.from; other = GK; ox2 = 166; bx = a.from + 5 + (176 - a.from - 5) * p; by = 28 - 6 * p; }
      if (k === 'miss') { holder = BL; hx = a.from; other = GK; ox2 = 166; bx = a.from + 5 + (a.post ? (p < 0.6 ? p / 0.6 * (167 - a.from) : (167 - a.from) - (p - 0.6) * 60) : (p < 0.7 ? p / 0.7 * (161 - a.from) : 161 - a.from)); by = a.post ? 28 - p * 14 : 28 - 6 * Math.min(1, p / 0.7); }
      if (k === 'save') { holder = OP; hx = a.from; other = OGK; ox2 = 14; bx = a.from - 5 - (p < 0.7 ? p / 0.7 * (a.from - 24) : a.from - 24); by = 28 - 6 * Math.min(1, p / 0.7); }
      if (k === 'ogoal') { holder = OP; hx = a.from; other = OGK; ox2 = 14; bx = a.from - 5 - (a.from - 9) * p; by = 28 - 6 * p; }
    } else if (dr.poss === 'me' && lgRole() === 'shoot') { other = GK; ox2 = 166; }
    else if (dr.poss === 'opp' && lgRole() === 'save') { other = OGK; ox2 = 14; }
    mini(c, ox2, 33, other[0], other[1], fall && p > 0.3);
    mini(c, hx, 33, holder[0], holder[1]);
    Sprite.ball(c, bx, by, 3, t / 80);
    // 下の帯：攻撃 or 守備と、いまのプレー
    c.font = '8px Dot, sans-serif';
    var lab = (dr.poss === 'me' ? '攻撃 ' : '守備 ') + roleName(), w0 = c.measureText(lab).width + 6;
    c.fillStyle = dr.poss === 'me' ? '#EDBB00' : '#4A90E2'; c.fillRect(2, 36, w0, 10); c.fillStyle = '#000'; c.fillText(lab, 5, 44);
    var n = dr.poss === 'me' ? dr.myN : dr.oN, st = dr.poss === 'me' ? dr.step : dr.ostep;
    for (var j = 0; j < n; j++) { c.fillStyle = j < st ? (dr.poss === 'me' ? '#2E9E5B' : '#FF6B6B') : j === st ? '#FFF' : 'rgba(0,0,0,0.5)'; c.fillRect(w0 + 6 + j * 7, 39, 5, 5); }
    // 文字
    var txt = '', col = '#FFF';
    if (a && t - a.t < 1400) {
      if (a.k === 'kick') txt = dr.first === 'me' ? 'KICK OFF! きみのボール' : 'KICK OFF! 相手のボール';
      else { txt = a.name; col = a.ok ? (a.k === 'goal' ? '#EDBB00' : '#9FD9AE') : (a.k === 'ogoal' ? '#FF5050' : '#FF8080'); }
    }
    if (dr.half && t - dr.half < 1800 && !(a && t - a.t < 900)) { txt = 'HALF TIME → 後半'; col = '#FFF'; }
    if (txt) { c.textAlign = 'center'; c.font = '10px Dot, sans-serif'; var w = c.measureText(txt).width + 10; c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(90 - w / 2, 1, w, 13); c.fillStyle = col; c.fillText(txt, 90, 11); c.textAlign = 'left'; }
    if (a && a.k === 'goal' && t - a.t < 500) { c.fillStyle = 'rgba(237,187,0,' + (0.35 - (t - a.t) / 1500) + ')'; c.fillRect(0, 0, LW, LH); }
  }
  function mini(c, x, y, c1, c2, fall) { // 小さな選手（たて15ドット）
    x = Math.round(x); y = Math.round(y);
    if (fall) { c.fillStyle = '#111'; c.fillRect(x - 6, y - 4, 13, 4); c.fillStyle = c1; c.fillRect(x - 5, y - 3, 8, 2); c.fillStyle = '#E0A070'; c.fillRect(x + 3, y - 3, 3, 2); return; }
    c.fillStyle = '#111'; c.fillRect(x - 3, y - 15, 7, 15);
    c.fillStyle = '#E0A070'; c.fillRect(x - 2, y - 14, 5, 4);
    c.fillStyle = '#3B2416'; c.fillRect(x - 2, y - 14, 5, 1);
    c.fillStyle = c1; c.fillRect(x - 2, y - 10, 5, 5); c.fillStyle = c2; c.fillRect(x, y - 10, 1, 5);
    c.fillStyle = '#0A1230'; c.fillRect(x - 2, y - 5, 5, 2);
    c.fillStyle = '#E0A070'; c.fillRect(x - 2, y - 3, 1, 3); c.fillRect(x + 2, y - 3, 1, 3);
  }

  // ===== 答えたあとのアップ演出：プレーが始まって → 成功（正解）か失敗（不正解）=====
  var UP_W = 180, UP_H = 170, upState = null;
  function upShow(role, ok, p, name, isPass) {
    var el = document.getElementById('lg-up');
    if (!el) { el = document.createElement('div'); el.id = 'lg-up'; el.innerHTML = '<canvas width="' + UP_W + '" height="' + UP_H + '"></canvas><p class="up-ans"></p><p class="small up-skip">タップでつぎへ</p>'; document.body.appendChild(el); el.addEventListener('click', upHide); }
    el.querySelector('.up-ans').innerHTML = ok ? '' : '答え <b>' + esc(String(p.a)) + '</b>' + (p.unit ? ' ' + esc(p.unit) : '');
    el.hidden = false;
    upState = { role: role, pass: !!isPass, ok: ok, name: name, t0: Date.now(), post: Math.random() < 0.5, dur: ok ? 1900 : 2900 };
    clearTimeout(upState.tm); upState.tm = setTimeout(upHide, upState.dur);
    requestAnimationFrame(upLoop);
  }
  function upHide() { var el = document.getElementById('lg-up'); if (el) el.hidden = true; if (upState) clearTimeout(upState.tm); upState = null; }
  function upLoop() {
    if (!upState) return;
    var el = document.getElementById('lg-up'); if (!el || el.hidden) return;
    upDraw(el.querySelector('canvas').getContext('2d'), (Date.now() - upState.t0) / 1000);
    requestAnimationFrame(upLoop);
  }
  function upDraw(c, t) {
    var s = upState, ok = s.ok, role = s.role, A = 0.85; // A秒までがプレー、そのあと結果
    c.imageSmoothingEnabled = false;
    var scr = Math.min(t, A) * 90;
    for (var y = -12; y < UP_H + 12; y += 12) { var yy = y + (scr % 24); c.fillStyle = (Math.floor((y + 12) / 12) % 2) ? '#1F7A3A' : '#24883F'; c.fillRect(0, yy, UP_W, 12); }
    var me = S.avatar, num = Sprite.typeOf(me).num, opAv = { style: 5, hair: '#222222', skin: '#E0A070', band: '', beard: false };
    var OPK = ['#FFFFFF', '#222222'], GKK = ['#EDBB00', '#111111'];
    function P(x, y, sc, o) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(sc, sc); o.x = 0; o.foot = 0; Sprite.player(c, o); c.restore(); }
    function goal(y) { c.fillStyle = '#FFF'; c.fillRect(50, y, 80, 3); c.fillRect(50, y, 3, 22); c.fillRect(127, y, 3, 22); c.fillStyle = 'rgba(255,255,255,0.3)'; for (var i = 0; i < 9; i++) c.fillRect(54 + i * 8, y + 3, 1, 18); }
    var run = Math.floor(t * 9) % 2 ? 'run0' : 'run1', q = Math.max(0, Math.min(1, (t - A) / 0.5)), bx, by;
    if (s.pass) {
      // パス：下の選手から上の味方へ。間に相手が1人（パスカットをねらう）
      var mine = role === 'attack', pk = mine ? null : OPK, tk = mine ? null : OPK; // 攻撃＝きみのチーム、守備＝相手チームのパス
      var passer = { av: mine ? me : opAv, kit: pk, pose: t < A * 0.5 ? run : 'kick', view: mine ? 'back' : 'back', num: mine ? num : 7, side: 1, mood: 'focus' };
      var mate = { av: mine ? { style: 0, hair: '#1E1610', skin: '#E0A070', band: '', beard: false, boots: '#FFFFFF' } : opAv, kit: tk, pose: 'stand', view: 'back', num: 9, mood: 'focus' };
      var cutter = { av: mine ? opAv : me, kit: mine ? OPK : null, pose: run, view: 'front', num: num, mood: 'focus' };
      var f3 = Math.max(0, Math.min(1, (t - A * 0.5) / (A * 0.9))), bx0 = 80, by0 = 150, mx2 = 120, my2 = 44, cx3 = 104, cy3 = 96;
      var intercept = (mine && !ok) || (!mine && ok);
      if (intercept) { cutter.pose = f3 > 0.55 ? 'kick' : run; if (t > A + 0.2) { cutter.pose = mine ? 'cheer' : 'cheer'; cutter.mood = 'cheer'; if (!mine) cutter.view = 'front'; } }
      else if (t > A + 0.2) { mate.pose = 'cheer'; mate.mood = 'cheer'; mate.view = mine ? 'front' : 'back'; cutter.pose = 'sad'; cutter.mood = 'sad'; }
      P(mx2, my2 + 20, 1.3, mate);
      P(cx3 + (intercept ? 0 : -6 * f3), cy3 + 20, 1.6, cutter);
      P(bx0, 172, 1.8, passer);
      if (f3 <= 0) { bx = bx0 + 6; by = by0; }
      else if (intercept) { var g3 = Math.min(1, f3 / 0.55); bx = bx0 + 6 + (cx3 - bx0 - 6) * g3; by = by0 + (cy3 + 14 - by0) * g3; }
      else { bx = bx0 + 6 + (mx2 + 6 - bx0 - 6) * f3; by = by0 + (my2 + 16 - by0) * f3 - Math.sin(f3 * Math.PI) * 10; }
      Sprite.ball(c, bx, by, 5 - 2 * f3, t * 14);
      // パスのコース（点線）
      if (t < A * 0.5) { c.fillStyle = 'rgba(255,255,255,0.5)'; for (var d3 = 0.1; d3 < 0.95; d3 += 0.1) c.fillRect(Math.round(bx0 + 6 + (mx2 - bx0) * d3), Math.round(by0 + (my2 + 16 - by0) * d3), 2, 2); }
    } else if (role === 'attack' || role === 'defend') {
      // きみ（下・うしろ向き）と相手（上・こっち向き）
      var meHas = role === 'attack';
      var dy = 40 + Math.min(t, A) / A * 50; // 相手が近づく
      var mx = 90, ox = 90, mPose = run, oPose = run, oFall = false;
      if (t > A) {
        if (role === 'attack' && ok) { mx = 90 + 40 * q; oPose = 'sad'; oFall = true; }
        if (role === 'attack' && !ok) { oPose = 'keep'; mPose = 'sad'; }
        if (role === 'defend' && ok) { mPose = 'kick'; oPose = 'sad'; }
        if (role === 'defend' && !ok) { ox = 90 - 45 * q; mPose = 'sad'; }
      }
      P(ox, dy + (t > A && !ok && role === 'defend' ? 40 * q : 0), 1.6, { av: opAv, kit: OPK, pose: oFall ? 'sad' : oPose, mood: oFall ? 'sad' : 'focus' });
      P(mx, 160, 2, { av: me, pose: mPose, view: mPose === 'sad' ? 'front' : 'back', num: num, side: 1, mood: mPose === 'sad' ? 'sad' : 'focus' });
      // ボール
      if (t <= A) { bx = meHas ? mx + 6 : ox - 6; by = meHas ? 150 : dy - 4; }
      else if (role === 'attack') { bx = ok ? mx + 6 : 90 + 4; by = ok ? 150 - 20 * q : 150 - (150 - (dy - 4)) * q; }
      else { bx = ok ? 90 + 6 : ox - 6; by = ok ? (dy - 4) + (150 - dy + 4) * q : dy - 4 + 40 * q; }
      Sprite.ball(c, bx, by, 5, t * 12);
    } else if (role === 'shoot') {
      goal(14);
      var kx = 90; // キーパー：成功ならボールと反対にとぶ、失敗ならボールの方へ
      if (t > A) kx = 90 + (ok ? (s.post ? 30 : -30) : (s.post ? 0 : 0)) * q;
      P(kx, 46, 1.4, { av: opAv, kit: GKK, hands: '#FFFFFF', pose: 'keep', mood: t > A && ok ? 'sad' : 'focus' });
      var kickT = Math.min(1, t / A);
      P(90, 160, 2, { av: me, pose: t < A * 0.6 ? run : t < A ? 'kick' : (ok ? 'cheer' : 'sad'), view: t > A + 0.2 ? 'front' : 'back', num: num, side: 1, mood: t > A ? (ok ? 'cheer' : 'sad') : 'focus' });
      var sx0 = 96, sy0 = 150, tx = ok ? (s.post ? 62 : 118) : (s.post ? 128 : 90), ty = ok ? 24 : (s.post ? 22 : 40);
      if (t < A * 0.6) { bx = sx0; by = sy0; }
      else { var f = Math.min(1, (t - A * 0.6) / (A * 0.7)); bx = sx0 + (tx - sx0) * f; by = sy0 + (ty - sy0) * f; if (!ok && s.post && f >= 1) { bx = tx + 20 * q; by = ty + 30 * q; } }
      Sprite.ball(c, bx, by, 5 - 2 * Math.min(1, Math.max(0, (t - A * 0.6) / A)), t * 14);
    } else { // save：きみはキーパー（下）、相手が上からシュート
      goal(UP_H - 26);
      P(90, 40, 1.6, { av: opAv, kit: OPK, pose: t < A * 0.6 ? run : 'kick', mood: t > A && ok ? 'sad' : 'focus' });
      var gx = 90 + (t > A ? (ok ? 0 : -30 * q) : 0);
      P(gx, UP_H - 8, 2, { av: me, kit: GKK, hands: '#FFFFFF', pose: t > A && ok ? 'cheer' : 'keep', view: 'front', mood: t > A ? (ok ? 'cheer' : 'sad') : 'focus' });
      var f2 = Math.max(0, Math.min(1, (t - A * 0.6) / (A * 0.7)));
      bx = 92 + (ok ? 0 : 28) * f2; by = 44 + ((ok ? UP_H - 50 : UP_H - 12) - 44) * f2;
      Sprite.ball(c, bx, by, 3 + 2 * f2, t * 14);
    }
    // 結果の文字
    if (t > A + 0.15) {
      var txt = s.name, col = ok ? '#EDBB00' : '#FF6B6B';
      c.font = '14px Dot, sans-serif'; c.textAlign = 'center';
      var w = c.measureText(txt).width + 16; c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(90 - w / 2, UP_H / 2 - 16, w, 24);
      c.fillStyle = col; c.fillText(txt, 90, UP_H / 2 + 2); c.textAlign = 'left';
      if (ok && (role === 'shoot')) { c.fillStyle = 'rgba(237,187,0,' + Math.max(0, 0.3 - (t - A) * 0.4) + ')'; c.fillRect(0, 0, UP_W, UP_H); }
    } else if (t < 0.5) {
      var lab = { attack: 'こうげき！', shoot: 'シュート！', defend: 'しゅび！', save: 'セーブ！' }[role];
      c.font = '10px Pix, monospace'; c.fillStyle = '#FFF'; c.textAlign = 'center'; c.fillText(lab, 90, 14); c.textAlign = 'left';
    }
  }
  function leagueHeadHTML() {
    var min = Math.min(90, Math.round(dr.q * 90 / dr.total));
    var h = '<div class="scoreb lg-sb"><button class="lg-quit' + (sure === 'nav' ? ' sure' : '') + '" data-act="nav-back">' + (sure === 'nav' ? 'もう1回<br>おすと終了' : 'やめる') + '</button><span class="sb-me">きみ <b class="pix">' + dr.me + '</b></span><span class="sb-min pix">' + min + "'</span><span class=\"sb-op\"><b class=\"pix\">" + dr.oppG + '</b> ' + esc(dr.opp.slice(0, 6)) + '</span></div>';
    h += '<div class="lg-wrap"><canvas id="lg-cv" class="lg-cv" width="' + LW + '" height="' + LH + '"></canvas><button class="lg-memo" data-act="memo">✎ 計算メモ' + (dr.strokes.length ? '＊' : '') + '</button></div>';
    if (dr.flash) h += '<p class="lg-flash">✕ ' + dr.flash + '</p>';
    return h;
  }
  function leaguePreHTML() {
    var L = dr.cup ? null : lg(dr.league), stars = '';
    for (var i = 0; i < 4; i++) stars += i <= dr.div ? '★' : '☆';
    var h = '<section class="kickoff"><p class="pix ko-t">' + (dr.cup ? 'ALL-STAR CUP' : 'MATCH DAY') + '</p><p class="small">' + (dr.cup ? '週末の全教科カップ（前半：算数・国語／後半：英語・理科・社会）' : LNAME[dr.league] + '・' + LDIVS[L.div] + '・第' + (L.played + 1) + '節（全' + LGAMES + '節）') + '</p>';
    h += '<div class="ko-vs"><span>' + esc(meName(L)) + '</span><b class="pix">VS</b><span>' + esc(dr.opp) + '</span></div>';
    h += '<p class="small" style="text-align:center;margin:4px 0">相手の強さ <span style="color:var(--gold)">' + stars + '</span>　' + dr.total + '問（1問＝' + (90 / dr.total) + '分）</p>';
    if (!dr.toss) h += '<ul class="ko-rules"><li><b>攻撃</b>：正解でドリブル・パス成功。' + dr.myN + 'つ目がシュート。正解でゴール！</li><li><b>守備</b>：正解でボールをうばう。キーパーのセーブをまちがえると失点</li><li>まちがえた時は答えが出るよ。勝つと +' + (dr.cup ? 5 : 3) + ' EXP</li></ul>';
    if (!dr.toss) {
      h += '<p style="text-align:center;margin:10px 0 0">コイントス！ 当たったら先攻（きみのボール）</p></section>';
      return h + '<div class="dr-dock"><div class="dr-act" style="grid-template-columns:1fr 1fr"><button class="btn big" data-act="l-coin" data-v="omote">表</button><button class="btn big" data-act="l-coin" data-v="ura">裏</button></div></div>';
    }
    var tz = dr.toss;
    h += '<div class="coin ' + tz.res + '"><b class="pix">' + (tz.res === 'omote' ? '表' : '裏') + '</b></div><p style="text-align:center;font-size:18px">' + (tz.win ? '当たり！ きみのボールでキックオフ' : 'はずれ…相手ボールから。守備でうばおう！') + '</p></section>';
    return h + '<div class="dr-dock"><button class="btn big" data-act="m-kick">キックオフ ▶</button></div>';
  }
  function leagueDone() {
    var subj = dr.league, g = dr.me, og = dr.oppG, t = todayStr(), r = dayRec(t), before = levelNow();
    var res = g > og ? 'w' : g === og ? 'd' : 'l', nAns = dr.hist.length, nOk = dr.hist.filter(function (x) { return x.ok; }).length;
    dr.result = res; dr.nAns = nAns; dr.nOk = nOk; dr.season = null;
    dr.gain = { base: 1, win: res === 'w' ? (dr.cup ? 4 : 2) : 0, perfect: nAns >= 6 && nOk === nAns ? 1 : 0, promo: 0 };
    if (dr.cup) {
      r.cup = (r.cup || 0) + 1; S.cup = S.cup || { n: 0, w: 0 }; S.cup.n++; if (res === 'w') S.cup.w++;
    } else {
      var L = lg(subj);
      L.played++; L[res]++; L.gf += g; L.ga += og; L.met.push(dr.opp);
      LTEAMS[L.div].forEach(function (n) {
        if (n === dr.opp) { L.cpu[n] += res === 'l' ? 3 : res === 'd' ? 1 : 0; return; }
        var x = Math.random(); L.cpu[n] += x < 0.4 ? 3 : x < 0.65 ? 1 : 0;
      });
      if (L.played >= LGAMES) {
        var rk = lgRank(subj), d0 = L.div; dr.season = { rank: rk, div: LDIVS[d0], up: '', champ: false };
        if (rk <= 2) {
          L.titles.push({ season: L.season, div: LDIVS[d0], rank: rk });
          if (d0 < LDIVS.length - 1) { L.div++; dr.season.up = LDIVS[L.div]; dr.gain.promo = 5; }
          else if (rk === 1) { dr.season.champ = true; dr.gain.promo = 5; }
        }
        L.season++; L.played = 0; L.w = L.d = L.l = L.gf = L.ga = 0; L.cpu = {}; L.met = [];
        lg(subj);
      }
    }
    // まちがえた種類 → 特訓の「にがて」へ（特訓で4問以上できたら消える）
    S.drill = S.drill || {}; dr.wrongIds = [];
    dr.hist.forEach(function (x) { if (!x.ok && S.drill[x.id] && dr.wrongIds.indexOf(x.id) < 0) { dr.wrongIds.push(x.id); S.drill[x.id].last = S.drill[x.id].last.concat([3]).slice(-10); } });
    S.lgStat = S.lgStat || { n: 0, w: 0, gf: 0 }; S.lgStat.n++; if (res === 'w') S.lgStat.w++; S.lgStat.gf += g;
    var gx = dr.gain.base + dr.gain.win + dr.gain.perfect + dr.gain.promo;
    r.tk = (r.tk || 0) + gx; r.lgN = (r.lgN || 0) + 1;
    r.drillQ = (r.drillQ || 0) + nAns; r.drillOk = (r.drillOk || 0) + nOk;
    var after = levelNow();
    if (after > before && after > (S.seenLevel || 1)) { S.seenLevel = after; dr.lvUp = after; }
    save();
  }
  function lgTableHTML(subj, short) {
    var h = '';
    lgTable(subj).forEach(function (row, j) { if (!short || j < 3 || row.me) h += '<div class="mt-row' + (row.me ? ' me' : '') + '"><span>' + (j + 1) + (j < 2 ? '↑' : '') + '</span><span>' + esc(row.n) + '</span><b>' + row.p + '</b></div>'; });
    return h;
  }
  function leagueEndHTML() {
    var res = dr.result, subj = dr.league;
    var h = '<section class="res match-res"><p class="pix res-title">' + (res === 'w' ? 'YOU WIN!' : res === 'd' ? 'DRAW' : 'LOSE…') + '</p>';
    h += '<div class="ft"><span>きみ</span><b class="pix">' + dr.me + ' - ' + dr.oppG + '</b><span>' + esc(dr.opp) + '</span></div>';
    h += '<p class="small" style="text-align:center">' + dr.nAns + '問中 ' + dr.nOk + '問正解</p>';
    h += '<p class="res-msg">' + (res === 'w' ? 'ナイスゲーム！ 特訓の成果が出た！' : res === 'd' ? 'おしい！ あと1点だった' : 'まけた…でも、どこでまちがえたかわかった。特訓すれば勝てる！') + '</p>';
    var gx = dr.gain.base + dr.gain.win + dr.gain.perfect + dr.gain.promo, gli = lvInfo(totalXP());
    h += '<div class="res-exp"><span class="pix">+' + gx + ' EXP</span><span class="small">試合 +1' + (dr.gain.win ? '・勝ち +' + dr.gain.win : '') + (dr.gain.perfect ? '・ノーミス +1' : '') + (dr.gain.promo ? '・' + (dr.season.champ ? '優勝' : '昇格') + ' +5' : '') + '</span><div class="xpbar"><i style="width:' + Math.round(gli.into / gli.need * 100) + '%"></i></div></div>';
    if (dr.season) h += '<div class="card-get"><span class="pix">' + (dr.season.champ ? 'CHAMPION!' : dr.season.up ? 'PROMOTED!' : 'SEASON END') + '</span><b>' + esc(dr.season.div) + ' ' + dr.season.rank + '位</b><span class="small">' + (dr.season.champ ? 'ワールドカップ優勝！ 世界一！' : dr.season.up ? 'つぎは「' + esc(dr.season.up) + '」に挑戦！' : '2位以内で上の大会へ。つぎのシーズンもがんばろう') + '</span></div>';
    else if (!dr.cup) { var L = lg(subj); h += '<div class="mini-table"><p class="small">' + LNAME[subj] + '・' + LDIVS[L.div] + '　' + L.played + '/' + LGAMES + '試合（2位以内で上の大会へ）</p>' + lgTableHTML(subj, true) + '</div>'; }
    if (dr.wrongIds.length) h += '<p class="small" style="text-align:center">まちがえた種類：' + dr.wrongIds.map(function (id) { return esc(Drill.name(id)); }).join('、') + '（特訓の「にがて」に入れたよ）</p>';
    h += '</section><div class="dr-dock">';
    var again = dr.cup ? '' : '<button class="btn sub" data-act="l-start" data-v="' + subj + '">もう1試合</button>';
    if (dr.wrongIds.length) h += '<button class="btn big" data-act="dr-start" data-v="' + dr.wrongIds[0] + '">まちがえた所を特訓 ▶</button><div class="dr-act" style="margin-top:8px">' + again + '<button class="btn sub" data-act="go-match">試合メニュー</button></div>';
    else h += (dr.cup ? '<button class="btn big" data-act="go-match">試合メニュー ▶</button>' : '<button class="btn big" data-act="l-start" data-v="' + subj + '">もう1試合 ▶</button><div class="dr-act" style="margin-top:8px"><button class="btn sub" data-act="go-drill">特訓へ</button><button class="btn sub" data-act="go-match">試合メニュー</button></div>');
    return h + '</div>';
  }
  function matchTabHTML() {
    var li = lvInfo(totalXP());
    var h = '<header class="pg-head"><h1>試合</h1><span class="lv-chip pix">LV ' + li.level + '</span></header>';
    h += rewardCardHTML(true);
    h += '<ul class="note" style="margin:6px 0 10px;padding-left:1.2em"><li>特訓でやった種類の問題が出る<b>力だめし</b></li><li>正解ならプレー成功、まちがいなら失敗（速さは関係なし）</li><li>勝つと +3 EXP。7試合で2位以内なら上の大会へ</li></ul>';
    // 週末の全教科カップ
    var allPool = lgPool('all');
    if (isWeekend()) h += '<section class="panel cup-card"><div class="row"><h2>ALL-STAR CUP</h2><span class="small">週末だけ</span></div><p class="small" style="margin:0 0 8px">全教科30問の長い試合。前半は算数・国語、後半は英語・理科・社会。勝つと +5 EXP！</p>' + (cupPlayed() ? '<p style="color:var(--green)">今日はもう出場したよ。また来週！</p>' : allPool.length ? '<button class="btn big" data-act="l-start" data-v="all">全教科カップに出る ▶</button>' : '<p>特訓を1回やると出られるよ</p>') + '</section>';
    else h += '<p class="small" style="margin:0 0 10px;color:var(--muted)">土日は「全教科カップ」（30問・勝つと +5 EXP）があるよ</p>';
    h += '<div class="subj-tabs sticky">';
    LSUBJ.forEach(function (x) { var L = lg(x[0]); h += '<button class="subj-tab' + (mtSubj === x[0] ? ' on' : '') + '" data-act="mt-subj" data-v="' + x[0] + '" style="--sc:' + SUBJ_COLOR[x[1]] + '">' + x[1] + '<br><span style="font-size:10px">' + ['地区', '全国', 'CC', 'W杯'][L.div] + '</span></button>'; });
    h += '</div>';
    var subj = mtSubj, L = lg(subj), pool = lgPool(subj);
    h += '<section class="panel lg-card"><div class="lg-ladder">';
    LDIVS.forEach(function (d, i) { h += '<span class="' + (i === L.div ? 'on' : i < L.div ? 'done' : '') + '">' + d + '</span>'; });
    h += '</div><div class="row"><h2>' + LNAME[subj] + '・' + LDIVS[L.div] + '</h2><span class="small">第' + L.season + 'シーズン ' + L.played + '/' + LGAMES + '</span></div>';
    if (pool.length) h += '<button class="btn big" data-act="l-start" data-v="' + subj + '">' + LNAME[subj] + 'の試合 ▶</button><p class="small" style="margin:6px 0">特訓でやった ' + pool.length + ' 種類から出るよ。' + LQ[L.div] + '問・ゴールまで ' + MY_N[L.div] + 'プレー</p>';
    else h += '<p style="margin:8px 0">まだ試合に出られない。<b>特訓で' + LNAME[subj] + 'を1回やる</b>と出られるよ！</p><button class="btn" data-act="go-drill" data-v="' + subj + '">' + LNAME[subj] + 'の特訓へ ▶</button>';
    h += lgTableHTML(subj, false);
    h += '<p class="small" style="margin:6px 0 0">' + L.w + '勝 ' + L.d + '分 ' + L.l + '敗　得点 ' + L.gf + '　失点 ' + L.ga + '</p>';
    if (L.titles.length) h += '<p class="small" style="color:var(--gold)">' + L.titles.map(function (x) { return '第' + x.season + 'シーズン ' + x.div + ' ' + x.rank + '位'; }).join('<br>') + '</p>';
    h += '</section>';
    h += jtMenuHTML();
    return h;
  }
  function leaguesSummaryHTML() {
    var h = '<section class="panel"><h2>試合（リーグ）</h2>';
    LSUBJ.forEach(function (x) { var L = lg(x[0]); h += '<div class="row"><span>' + x[1] + '</span><span class="small">' + LDIVS[L.div] + '・' + lgRank(x[0]) + '位（' + L.w + '勝' + L.d + '分' + L.l + '敗）' + (L.titles.length ? '・タイトル' + L.titles.length : '') + '</span></div>'; });
    if (S.cup && S.cup.n) h += '<div class="row"><span>全教科カップ</span><span class="small">' + S.cup.n + '試合 ' + S.cup.w + '勝</span></div>';
    return h + '</section>';
  }
  function skillCardsHTML() {
    var C = S.cards || {}, ids = mathPool(), n = ids.filter(function (id) { return C[id]; }).length;
    var h = '<section class="panel"><div class="row"><h2>技カード（算数）</h2><span class="pix" style="font-size:10px;color:var(--gold)">' + n + '/' + ids.length + '</span></div><p class="small" style="margin:0 0 8px">特訓で2回つづけて4問以上できると、その種類のカードがもらえる。できるようになった証拠！</p><div class="cards-grid">';
    ids.forEach(function (id) {
      if (C[id]) h += '<div class="scard on"><b>' + esc(Drill.name(id)) + '</b><span>' + esc(USE[id] || '') + '</span></div>';
      else h += '<div class="scard"><b>' + esc(Drill.name(id)) + '</b><span class="pix">LOCKED</span></div>';
    });
    return h + '</div></section>';
  }
  function leagueHTML() {
    var L = league(), h = '<section class="panel"><div class="row"><h2>' + DIVS[L.div] + '</h2><span class="small">第' + L.season + 'シーズン ' + L.played + '/10試合</span></div>';
    h += '<p class="small" style="margin:0 0 6px">算数の試合で勝つと勝ち点3、引き分けで1。10試合で2位以内なら上のリーグへ昇格！（相手はアプリの中のチームです）</p>';
    table().forEach(function (row, j) { h += '<div class="mt-row' + (row.me ? ' me' : '') + '"><span>' + (j + 1) + '</span><span>' + esc(row.n) + '</span><b>' + row.p + '</b></div>'; });
    h += '<p class="small" style="margin:6px 0 0">' + L.w + '勝 ' + L.d + '分 ' + L.l + '敗　得点 ' + L.gf + '</p>';
    if (L.titles.length) h += '<p class="small" style="color:var(--gold)">' + L.titles.map(function (x) { return '第' + x.season + 'シーズン ' + x.div + ' ' + x.rank + '位'; }).join('<br>') + '</p>';
    return h + '</section>';
  }
  function matchEndHTML() {
    if (dr.league) return leagueEndHTML();
    var g = goals();
    var h = '<section class="res match-res"><p class="pix res-title">' + (dr.sc5 >= 4 ? 'GREAT TRAINING!' : 'NICE TRAINING') + '</p>';
    h += '<div class="ft"><span>ゴール</span><b class="pix">' + g + ' / ' + dr.probs.length + '</b><span></span></div>';
    if (dr.growth) h += '<p class="growth">成長ゴール ×' + dr.growth + '<br><span class="small">まちがえた問題を、自分でとけるようになった！ これがいちばんすごいこと</span></p>';
    h += '<p class="res-msg">' + esc(Drill.name(dr.target)) + '：' + (dr.sc5 >= 4 ? 'もうバッチリ！' : dr.sc5 >= 2 ? 'わかってきた！ あと1試合でもっと強くなる' : 'お手本といっしょで、やり方はつかめたはず') + '</p>';
    if (dr.newCard) h += '<div class="card-get"><span class="pix">NEW CARD!</span><b>' + esc(Drill.name(dr.newCard)) + '</b><span class="small">' + esc(USE[dr.newCard] || '') + '</span></div>';
    var gx = dr.gain.base + dr.gain.win + dr.gain.growth + dr.gain.fresh, gli = lvInfo(totalXP());
    if (!dr.task) h += '<div class="res-exp"><span class="pix">+' + gx + ' EXP</span><span class="small">特訓 +1' + (dr.gain.win ? '・4問以上 +1' : '') + (dr.gain.growth ? '・成長ゴール +' + dr.gain.growth : '') + (dr.gain.fresh ? '・はじめての種類 +1' : '') + '</span><div class="xpbar"><i style="width:' + Math.round(gli.into / gli.need * 100) + '%"></i></div></div>';
    if (!dr.task) h += '<p class="small" style="text-align:center;color:var(--gold)">うまくなったら「試合」で力だめし！ 勝つと +3 EXP</p>';
    h += '</section><div class="dr-dock">';
    if (dr.task) h += '<button class="btn big" data-act="dr-finish">クエストクリア！</button>';
    else h += '<button class="btn big ext-btn" data-act="m-ext">延長戦：同じ単元をもう5問 ▶</button><div class="dr-act" style="margin-top:8px;grid-template-columns:1fr 1fr 1fr"><button class="btn sub" data-act="l-start" data-v="math">試合に出る</button><button class="btn sub" data-act="m-again">ほかの単元</button><button class="btn sub" data-act="drill">メニュー</button></div>';
    return h + '</div>';
  }

  function drillKeys(type) { // 5列：1〜5 / 6〜0 / 記号
    var d = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    if (type === 'frac') return d.concat(['分母へ▼', '', '', '', '⌫']);
    if (type === 'ratio') return d.concat([':', '', '', '', '⌫']);
    if (type === 'expr') return d.concat(['x', '+', '−', '', '⌫']);
    return d.concat(['−', '.', '', '', '⌫']);
  }
  // ===== つまずき探し（stuck.js）：どこで止まったかを選ぶ → そこだけ教える → 自分でとく → 似た問題でたしかめ =====
  var ST_CAT = { mean: '問題の意味（ことば・記号）がわからない', first: '最初に何をすればいいかわからない', mid: 'とちゅうでわからなくなった', know: '答えを知らない・わすれた' };
  function stOk(p) { return window.Stuck && p && Stuck.has(p.id, p) && !dr.league && dr.mode !== 'test' && p.p; }
  function stPt(p, k) { return Stuck.U[p.id].pts.filter(function (x) { return x.k === k; })[0]; }
  // その問題の形（p.p.k）に合う止まり所だけ（ks がない所はどの形にも出す）
  // 教えるときに使う数：問題ごとの数（p.p）に、問題文 _q と答え _a をそえる（決まった数しか持たない単元は、問題文から数を読む）
  // 長文の問題は、本文（.passage）をのぞいた問いだけ（本文は「文章を見る」で開く）
  function stPsg(q) { var m = /<div class="passage">[\s\S]*<\/div>/.exec(String(q)); if (!m) return ''; var d = document.createElement('div'); d.innerHTML = q; var ps = d.querySelector('.passage'); return ps ? ps.outerHTML : ''; }
  function stStrip(q) { if (String(q).indexOf('class="passage"') < 0) return q; var d = document.createElement('div'); d.innerHTML = q; var ps = d.querySelector('.passage'); if (ps) ps.remove(); var nt = d.querySelector('.psg-note'); if (nt) nt.remove(); return d.innerHTML; }
  function stV(p) { var v = {}; for (var x in p.p) v[x] = p.p[x]; v._id = p.id; v._say = p.say; v._q = p.q; v._qs = stStrip(p.q); v._a = p.a; v._ch = p.choices; v._st = p.steps; v._hq = p.hintQ; return v; }
  function stPts(p) { var kk = p.p && p.p.k; var V = stV(p); return Stuck.U[p.id].pts.filter(function (x) { return (!x.ks || x.ks.indexOf(kk) >= 0) && (!x.when || x.when(V)); }); }
  function stProbe(p) { var ok = stPts(p).map(function (x) { return x.k; }); return Stuck.U[p.id].probe.filter(function (k) { return ok.indexOf(k) >= 0; }); }
  function stLog(p, k, res) { S.stuckLog = S.stuckLog || []; S.stuckLog.push({ d: todayStr(), u: p.id, k: k, r: res }); if (S.stuckLog.length > 300) S.stuckLog = S.stuckLog.slice(-300); save(); }
  function stTest(p, pt) { var st = dr.st; if (!st.tq || st.tqk !== pt.k + ':' + st.pi) { st.tq = pt.test(stV(p)); st.tqk = pt.k + ':' + st.pi; st.ord = shuf(st.tq.o.map(function (_, j) { return j; })); st.ans = null; } return st.tq; }
  function stTestHTML(p, pt, mode) {
    var st = dr.st, t = stTest(p, pt), h = (t.fig ? '<div class="lv-fig">' + t.fig + '</div>' : '') + '<div class="ls-exq">' + t.q + '</div><div class="ls-opts">';
    st.ord.forEach(function (j) { var R2 = st.ans != null && j === t.a, mine = st.ans === j; h += '<button class="ls-opt' + (R2 ? ' right' : mine ? ' wrong' : '') + '" data-act="st-pick" data-v="' + j + '"' + (st.ans != null ? ' disabled' : '') + '>' + (R2 ? '○ ' : mine ? '× ' : '') + t.o[j] + '</button>'; });
    h += '</div>';
    if (st.ans != null) h += '<div class="lc-reveal"><b>' + (st.ans === t.a ? 'せいかい！' : st.v === 'probe' ? 'ここがつまずきポイントだね' : 'おしい！ もう一度、説明を見てみよう') + '</b><p>' + t.why + '</p></div>';
    return h;
  }
  // v82：つまずき探しの説明が、問題とちがう数の「れい」を使っているときは、そう書く（同じ問題の話だと思って混乱しないように）
  function stOtherNums(p, sp) {
    var nums = function (t) { return (String(t || '').replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) || []); };
    var have = {}; nums(p.q).concat(nums(p.a)).forEach(function (x) { have[x] = 1; });
    var all = []; sp.forEach(function (x) { all = all.concat(nums(x.fig + ' ' + x.say)); }); // その説明のページ全部で見る
    var big = all.filter(function (x) { return Number(x) >= 3; });
    return big.length > 0 && !big.some(function (x) { return have[x]; }); // 問題の数が1つも出てこない＝別の数のれい
  }
  function stuckHTML(p) {
    var st = dr.st, U = Stuck.U[p.id], h = '<section class="panel dr-q st-panel"><p class="small st-prob">この問題：<span>' + stStrip(p.q) + '</span></p>' + (stPsg(p.q) ? '<details class="st-psg"><summary>📖 文章を見る</summary>' + stPsg(p.q) + '</details>' : '') + '<div class="ls-card lv st-card">', dock = '';
    if (st.v === 'pick') {
      // v85：わからないことがわからない子のために、「いっしょに探す」をいちばん上に大きく出す（父「的外れな見出ししかなく何を見ればいいかわからない」）
      var hasPb = stProbe(p).length > 0;
      if (hasPb) h += '<p class="ls-h">どこがわからないか、いっしょに探そう</p><button class="st-opt st-probe st-probe-top" data-act="st-probe">🔍 小さな質問に答えて、いっしょに探す<span>どこがわからないか、わからなくても大丈夫</span></button><p class="st-cat" style="margin-top:14px">自分で わかる人は、ここから えらんでもいいよ</p>';
      else h += '<p class="ls-h">どこで止まった？</p><p class="small" style="text-align:center">近いものをタップしてね。わからなくても大丈夫。</p>';
      ['mean', 'first', 'mid', 'know'].forEach(function (c) {
        var ps = stPts(p).filter(function (x) { return x.cat === c; }); if (!ps.length && (c !== 'mid' || U.choice)) return;
        h += '<p class="st-cat">' + ST_CAT[c] + '</p>';
        ps.forEach(function (x) { h += '<button class="st-opt" data-act="st-pt" data-v="' + x.k + '">' + x.lab + '</button>'; });
        if (c === 'mid') h += '<button class="st-opt" data-act="st-guide">1行ずつ、いっしょにとく</button>';
      });
      dock = '<button class="btn sub" data-act="st-close">' + (st.mk ? 'お手本にもどる' : '問題にもどる') + '</button>';
    } else if (st.v === 'teach' || st.v === 'alt') {
      if (p.fig && st.v === 'teach' && st.k === 'now') h += '<div class="memo-fig st-pfig">' + p.fig + '</div>';
      var steps = st.v === 'alt' ? U.alt(stV(p)) : stPt(p, st.k).teach(stV(p)), n = Math.min(st.i, steps.length - 1), sp = steps[n];
      h += '<p class="ls-h">' + (st.v === 'alt' ? '別の教え方で見てみよう' : stPt(p, st.k).lab) + '</p><p class="small" style="text-align:center">' + (n + 1) + ' / ' + steps.length + '</p>';
      if (st.k !== 'now' && p.type !== 'choice' && stOtherNums(p, steps)) h += '<p class="st-ex">※ ここは、問題とはちがう数の<b>れい</b>で説明するよ</p>';
      h += '<div class="lv-fig" data-k="' + n + '">' + sp.fig + '</div><p class="lv-say">' + GL(sp.say) + '</p>';
      if (n + 1 < steps.length) dock = '<button class="btn big" data-act="st-step">つぎ ▼</button>';
      else if (st.v === 'alt') dock = '<button class="btn big" data-act="st-confirm">もう1問、自分でたしかめ ▶</button>';
      else if (stPt(p, st.k).noTest) dock = '<button class="btn big" data-act="st-back">さっきの問題を、自分でえらぶ ▶</button>';
      else dock = '<button class="btn big" data-act="st-totest">わかったか、1問でたしかめ ▶</button>';
      dock += '<div class="dr-act" style="margin-top:8px' + (n > 0 ? '' : ';grid-template-columns:1fr') + '">' + (n > 0 ? '<button class="btn sub" data-act="st-prev">◀ もどる</button>' : '') + '<button class="btn sub" data-act="st-lost">🤔 この説明もわからない</button></div>';
    } else if (st.v === 'lost') {
      var ptL = st.k && stPt(p, st.k), wsL = helpWords(st.txt || '', p.type === 'choice' ? p.choices : null);
      h += '<p class="ls-h">だいじょうぶ。べつの道で行こう</p><p class="small" style="text-align:center">近いものをタップしてね。</p>';
      if (wsL.length) h += '<p class="st-cat">説明の中のことばがわからない</p>' + helpWordBtns(wsL);
      h += '<p class="st-cat">もう一度</p><button class="st-opt" data-act="st-restart">はじめから、1つずつゆっくり見る</button>';
      if (U.alt && st.from !== 'alt') h += '<button class="st-opt" data-act="st-alt">別の教え方で見てみる</button>';
      h += '<p class="st-cat">ちがう所で止まっているかも</p><button class="st-opt" data-act="st-repick">止まった所を、えらびなおす</button>';
      if (stProbe(p).length) h += '<button class="st-opt st-probe" data-act="st-probe">小さな質問に答えて、いっしょに探す 🔍</button>';
      var bk = (ptL && ptL.back) || helpPre(p.id)[0]; if (bk && Drill.G[bk] && window.Lessons && Lessons.has(bk)) h += '<p class="st-cat">前に習ったことが、あやしい</p><button class="st-opt" data-act="ls-open" data-v="' + bk + '">「' + esc(Drill.G[bk].name) + '」（' + esc(Drill.G[bk].grade || '') + '）の授業を見る</button>';
      dock = '<button class="btn sub" data-act="st-close">問題にもどる</button>';
    } else if (st.v === 'test') {
      var pt = stPt(p, st.k), t = stTest(p, pt);
      h += (st.re ? '<p class="st-note" style="color:#004D98">きのう止まった所を、1問だけ確かめよう</p>' : '') + '<p class="ls-h">たしかめ：' + pt.lab + '</p>' + stTestHTML(p, pt);
      if (st.ans == null) dock = '<button class="btn big" disabled>↑ 答えをえらんでね</button>';
      else if (st.ans === t.a) dock = '<button class="btn big" data-act="st-back">' + (st.mk ? 'お手本のつづきにもどる ▶' : 'さっきの問題を、自分でとく ▶') + '</button>';
      else if ((st.tf || 0) >= 2) { dock = '<button class="btn big" data-act="st-stop">今日はここで区切る</button>'; if (pt.back && Drill.G[pt.back]) dock += '<button class="btn sub st-wide" data-act="ls-open" data-v="' + pt.back + '">「' + esc(Drill.G[pt.back].name) + '」の授業にもどる</button>'; }
      else { dock = '<button class="btn big" data-act="st-pt" data-v="' + pt.k + '">もう一度、説明を見る</button>'; if (pt.back && Drill.G[pt.back]) dock += '<button class="btn sub st-wide" data-act="ls-open" data-v="' + pt.back + '">「' + esc(Drill.G[pt.back].name) + '」（' + esc(Drill.G[pt.back].grade || '') + '）の授業にもどる</button>'; }
    } else if (st.v === 'stop') {
      h += '<div class="lc-big"><div class="lc-icon">🤝</div><p class="lc-key">よくがんばった！ 今日はここで区切ろう</p><p class="lc-sub">わからない所が見つかったのは、前に進んだしるし。ここは<b>あした、もう一度いっしょに</b>やろう。パパにも「ここで止まっている」と伝えておくね。</p></div>';
      dock = '<button class="btn big" data-act="st-next">つぎの問題へ ▶</button><button class="btn sub st-wide" data-act="st-guide">答えまで1行ずつ見る</button>';
    } else if (st.v === 'probe') {
      var ks = stProbe(p), k = ks[st.pi], pt2 = stPt(p, k), t2 = stTest(p, pt2);
      h += '<p class="ls-h">いっしょに探そう（' + (st.pi + 1) + ' / ' + ks.length + '）</p>' + stTestHTML(p, pt2);
      if (st.ans == null) dock = '<button class="btn big" disabled>↑ 答えをえらんでね</button>';
      else if (st.ans === t2.a) dock = st.pi + 1 < ks.length ? '<button class="btn big" data-act="st-pnext">つぎの質問 ▶</button>' : '';
      else dock = '<button class="btn big" data-act="st-pt" data-v="' + k + '">見つけた！ 「' + pt2.lab.replace(/<[^>]+>/g, '') + '」を教えて ▶</button>';
      if (st.ans === t2.a && st.pi + 1 >= ks.length) { h += '<div class="lc-big"><div class="lc-icon">⚽</div><p class="lc-key">きまりは、ぜんぶわかってる！</p><p class="lc-sub">止まったのは「とちゅう」かもしれない。1行ずつ、いっしょにとこう。</p></div>'; dock = '<button class="btn big" data-act="st-guide">1行ずつ、いっしょにとく ▶</button>'; if (U.choice) { h = h.replace('止まったのは「とちゅう」かもしれない。1行ずつ、いっしょにとこう。', 'ことばは わかっているね。「答えを知らない・わすれた」か「どうえらべばいいか」を見てみよう。'); dock = '<button class="btn big" data-act="st-open">えらぶ画面にもどる ▶</button>'; } }
    }
    return h + '</div></section><div class="dr-dock">' + dock + '</div>';
  }
  // 2問つづけてまちがえたら、次の問題のはじめに声をかける（「まだ考える」で消える）
  function stRun() { var o = dr.ok, n = o.length; return !dr.waitRun && dr.i === n && n >= 2 && o[n - 1] === false && o[n - 2] === false; }
  // 手が止まったら声をかける：最後にさわってから 60 秒（「まだ考える」を押したら次は 120 秒）。メモに書いている間はさわっている扱い
  var ST_IDLE = 60000, ST_IDLE2 = 120000;
  document.addEventListener('pointerdown', function () { if (dr) dr.lastAct = Date.now(); }, true);
  setInterval(function () {
    if (tab !== 'drillplay' || !dr || dr.lesson || dr.st || dr.phase !== 'q' || dr.nudge || dr.memo || dr.confirm || document.hidden) return;
    var p = dr.cur || dr.probs[dr.i]; if (!stOk(p)) return;
    var k = dr.i + ':' + (dr.retry || 0); if (dr.nudgeK !== k) { dr.nudgeK = k; dr.lastAct = Date.now(); dr.idleMs = ST_IDLE; return; }
    if (Date.now() - (dr.lastAct || Date.now()) > (dr.idleMs || ST_IDLE)) { dr.nudge = true; render(); }
  }, 5000);
  // 翌日の最初に確かめ直す所（S.stuckDue）。教えた点は「あした確かめる」に入り、確かめで合格したら消える
  function stDueAdd(p, k, stop) {
    S.stuckDue = S.stuckDue || {}; var key = p.id + ':' + k, pt = Stuck.U[p.id] && stPt(p, k), it = S.stuckDue[key] || { u: p.id, k: k, since: todayStr(), n: 0 };
    it.lab = pt ? pt.lab.replace(/<[^>]+>/g, '') : (k === 'confirm' ? '似た問題を自分でとく所' : k); it.n++; it.due = addDays(todayStr(), 1); if (pt && pt.keep) it.prob = { q: p.q, a: p.a, choices: p.choices, steps: p.steps, hintQ: p.hintQ, type: p.type, say: p.say, qa: p.qa }; else delete it.prob; if (stop) it.stop = todayStr(); S.stuckDue[key] = it; save();
  }
  function stDueToday() { var t = todayStr(), d = S.stuckDue || {}; return Object.keys(d).map(function (x) { return d[x]; }).filter(function (x) { return x.due <= t && (Stuck.U[x.u] || x.prob) && Drill.G[x.u]; }).sort(function (a, b) { return a.since < b.since ? -1 : 1; })[0] || null; }
  function startRecheck() { var it = stDueToday(); if (!it) return; dr = null; startMatch(it.u, null, true, it); }
  function U0alt(p) { return Stuck.U[p.id].alt ? Stuck.U[p.id].alt(stV(p)) : []; }
  function stAct(act, v) {
    var p = dr.cur || dr.probs[dr.i], st = dr.st;
    if (act === 'st-open') { if (!stOk(p)) return; dr.nudge = false; dr.waitRun = true; if (dr.phase === 'q') dr.hint = true; dr.st = { v: 'pick', i: 0, pi: 0, mk: dr.phase === 'judge' && dr.mode === 'match' && /demo|guided/.test(dr.kinds[dr.i]) && !dr.retry }; }
    else if (act === 'st-confirm' || act === 'st-alt' || act === 'st-wait' || act === 'st-stop') { if (!stOk(p)) return; }
    else if (!st) return;
    if (act === 'st-close') dr.st = null;
    else if (act === 'st-wait') { dr.nudge = false; dr.waitRun = true; dr.lastAct = Date.now(); dr.idleMs = ST_IDLE2; }
    else if (act === 'st-stop') { dr.st = { v: 'stop' }; stDueAdd(p, st && st.k || 'confirm', true); stLog(p, st && st.k || 'confirm', 'stop'); }
    else if (act === 'st-pt') { st.v = 'teach'; st.k = v; st.i = 0; st.tq = null; stLog(p, v, 'pick'); stDueAdd(p, v); }
    else if (act === 'st-step') st.i++;
    else if (act === 'st-lost') { var stp0 = st.v === 'alt' ? U0alt(p) : stPt(p, st.k).teach(stV(p)); st.txt = stp0.map(function (x) { return x.fig + ' ' + x.say; }).join(' '); st.from = st.v; st.v = 'lost'; stLog(p, st.k || 'alt', 'lost'); }
    else if (act === 'st-restart') { st.v = st.from === 'alt' ? 'alt' : 'teach'; st.i = 0; }
    else if (act === 'st-repick') { st.v = 'pick'; st.i = 0; st.pi = 0; }
    else if (act === 'st-prev') st.i = Math.max(0, st.i - 1);
    else if (act === 'st-totest') { st.v = 'test'; st.tq = null; }
    else if (act === 'st-pick') { if (st.ans != null) return; st.ans = Number(v); var t = st.tq; beep(st.ans === t.a ? [784, 1047] : [523, 494]); if (st.v === 'test') { stLog(p, st.k, st.ans === t.a ? 'ok' : 'ng'); if (st.ans !== t.a) st.tf = (st.tf || 0) + 1; else if (st.re && S.stuckDue) { delete S.stuckDue[p.id + ':' + st.k]; save(); } } else if (st.ans !== t.a) stLog(p, dr.st && stProbe(p)[st.pi], 'found'); }
    else if (act === 'st-probe') { st.v = 'probe'; st.pi = 0; st.tq = null; }
    else if (act === 'st-pnext') { st.pi++; st.tq = null; }
    else if (act === 'st-back' && st.mk) dr.st = null; // お手本・いっしょに の途中から来たときは、その続きにもどる
    else if (act === 'st-back') { // 教えたあと、さっきの問題を自分でとく
      dr.st = null; dr.stuckUsed = true;
      if (dr.phase === 'judge') { dr.retry++; dr.tries = 0; dr.guide = null; }
      dr.phase = 'q'; dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.hint = false; dr.hint2 = false; dr.diag = ''; dr.elim = null; dr.msg = '';
    }
    else if (act === 'st-confirm') { // たしかめ：似た問題をヒントなしで
      dr.st = null; dr.cur = Drill.similar(p); dr.retry++; dr.confirm = (dr.confirm || 0) + 1; dr.tries = 0; dr.guide = null;
      dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.strokes = []; dr.hint = false; dr.hint2 = false; dr.diag = ''; dr.elim = null; dr.msg = ''; dr.phase = 'q';
    }
    else if (act === 'st-alt') dr.st = { v: 'alt', i: 0, pi: 0 };
    screen.scrollTop = 0; render();
  }
  function drillHTML() {
    if (!dr) return drillMenuHTML();
    if (dr.lesson) return lessonHTML();
    var h = '';
    if (dr.phase === 'end' && dr.mode === 'test') return jtEndHTML();
    if (dr.mode === 'match' && dr.phase === 'pre') return preHTML();
    if (dr.mode === 'match' && dr.phase === 'end') return matchEndHTML();
    if (dr.phase === 'end') {
      var sc = dr.ok.filter(Boolean).length, stars = '';
      for (var si = 0; si < dr.probs.length; si++) stars += '<i class="' + (si < sc ? 'on' : '') + '" style="animation-delay:' + (si * 0.15) + 's"></i>';
      h = '<section class="res">';
      h += '<p class="pix res-title">' + (sc === dr.probs.length ? 'PERFECT!' : sc >= 4 ? 'GREAT!' : sc >= 2 ? 'NICE TRY' : 'KEEP GOING') + '</p>';
      h += '<div class="res-stars">' + stars + '</div><p class="res-sc"><b>' + sc + '</b> / ' + dr.probs.length + ' 問せいかい</p>';
      h += '<p class="res-msg">' + (sc >= 4 ? 'このたんげんはバッチリ！' : sc >= 2 ? 'いっしょにといた所は、もうわかってるはず！' : 'だいじょうぶ。やった分だけ力になってるよ') + '</p>';
      if (dr.rev) h += '<p class="small" style="text-align:center">リベンジ ' + dr.revOk + ' / ' + dr.rev + ' 問せいかい' + (dr.revOk ? '（自分でとけた！）' : '') + '</p>';
      if (dr.gain) {
        var gt = dr.gain.base + dr.gain.weak + dr.gain.good, gli = lvInfo(totalXP()), nr = nextReward();
        h += '<div class="res-exp"><span class="pix">+' + gt + ' EXP</span><div class="xpbar"><i style="width:' + Math.round(gli.into / gli.need * 100) + '%"></i></div><span class="small">LV' + gli.level + '　つぎまで あと ' + (gli.need - gli.into) + ' EXP' + (nr ? '　・ごほうびまで ' + (xpAt(nr.level) - totalXP()) : '') + '</span></div>';
      }
      h += '</section><div class="dr-dock">';
      if (dr.task) h += '<button class="btn big" data-act="dr-finish">クエストクリア！</button>';
      else h += '<button class="btn big" data-act="dr-omakase">つぎの特訓（おまかせ）▶</button><div class="dr-act" style="margin-top:8px"><button class="btn sub" data-act="drill">メニュー</button><button class="btn sub" data-act="dr-ext">延長戦：もう5問</button></div>';
      return h + '</div>';
    }
    var p = dr.cur || dr.probs[dr.i];
    if (dr.memo && dr.phase === 'q') { // 計算メモ専用の画面：問題と大きなメモだけ
      return '<div class="memo-screen"><div class="memo-q">' + p.q + '</div>' + (p.fig ? '<div class="memo-fig">' + p.fig + '</div>' : '') +
        '<div class="memo-pad"><canvas id="scratch" aria-label="計算メモ"></canvas></div>' +
        '<div class="memo-bar"><button class="btn sub" data-act="sc-undo">1つもどす</button><button class="btn sub" data-act="sc-clear">ぜんぶ消す</button><button class="btn" data-act="memo">答えを入れる ▶</button></div></div>';
    }
    if (dr.st && window.Stuck) return stuckHTML(p);
    h = '';
    if (dr.mode === 'match') h += scoreHTML(); else
    h += '<div class="row"><span class="small">' + esc(Drill.name(p.id)) + (dr.retry ? '　<b style="color:var(--gold)">リベンジ</b>' : dr.task ? '　ふくしゅう' : '') + '</span>' + (dr.mode === 'test' && !dr.diag ? '<span class="jt-tm pix">' + mmss(jtLeft()) + '</span>' : '') + '<span class="dr-dots">';
    if (dr.mode !== 'match') { dr.probs.forEach(function (x, j) { h += '<i class="' + (j < dr.ok.length ? (dr.mode === 'test' ? 'ans' : dr.ok[j] ? 'ok' : 'ng') : j === dr.i ? 'now' : '') + '"></i>'; });
    h += '</span></div>'; }
    h += '<section class="panel dr-q"><p class="pix" style="font-size:10px;color:var(--gold)">Q' + (dr.i + 1) + '</p>' + (p.say ? sayBtns(p.say, true) : '') + '<div class="dq' + (p.q.replace(/<[^>]+>/g, '').length > 18 ? ' long' : '') + '">' + (p.type === 'choice' && dr.phase === 'q' ? GLQ(p.q, p.a, p.choices) : p.qa && dr.phase === 'judge' ? p.qa : GL(p.q)) + '</div>' + (p.say ? '' : sayBtns(enOf(p, dr.phase !== 'q'))) + (p.fig ? '<div class="figbox' + (p.tall ? ' tall' : '') + '">' + p.fig + (p.exact ? '' : '<span class="small figcap">※図の長さの比は正確ではありません</span>') + '</div>' : '');
    if (dr.phase === 'q' && dr.tries) h += '<p class="dr-2nd">' + (dr.diag ? dr.diag : 'おしい！ ' + (p.type === 'choice' ? 'ほかの答えから、もう1回えらぼう' : 'ヒントを見て、もう1回やってみよう')) + '</p>';
    if (dr.phase === 'q' && dr.hint && !dr.league) h += '<div class="dr-steps hintbox"><p class="small" style="color:var(--gold)">ヒント1（考え方）</p>' + (p.hintQ ? '<p class="hintq">' + p.hintQ + '</p><p class="small" style="opacity:.8">' + p.hint + '</p>' : '<p>' + (p.type === 'choice' ? p.hint : GL(p.hint)) + '</p>') + (dr.hint2 && p.type !== 'choice' ? '<p class="small" style="color:var(--gold);margin-top:8px">ヒント2（最初の一歩）</p>' + GL(hint2(p)) : '') + (dr.hint2 && p.type === 'choice' ? '<p class="small" style="color:var(--gold);margin-top:8px">ヒント2：ちがう答えを2つ消したよ</p>' : '') + '</div>';
    if (p.type === 'choice') {
      h += '<div class="choices">';
      p.choices.forEach(function (c, ci) {
        var cls = 'chc';
        var off = dr.phase === 'q' && ((dr.tries && c === dr.wrong1) || (dr.hint2 && dr.elim && dr.elim.indexOf(c) >= 0));
        if (dr.phase === 'judge') cls += c === p.a ? ' right' : c === dr.my ? ' wrong' : ' dim';
        else if (off) cls += ' wrong';
        h += '<button class="' + cls + '" data-act="dc" data-v="' + ci + '"' + (dr.phase === 'judge' || off ? ' disabled' : '') + '>' + (off ? '✕ ' : '') + esc(c) + '</button>';
      });
      h += '</div>';
    }
    if (dr.phase === 'q' && stOk(p) && !dr.confirm && (dr.nudge || stRun())) h += '<div class="st-nudge"><p>' + (dr.nudge ? '🤔 手が止まってるね。<b>どこがわからないか</b>、いっしょにさがそうか？' : 'むずかしい問題が続いたね。<b>どこでつまずいてるか</b>、いっしょに見てみよう') + '</p><div class="dr-act"><button class="btn" data-act="st-open">いっしょにさがす</button><button class="btn sub" data-act="st-wait">まだ考える</button></div></div>';
    if (dr.phase === 'q' && dr.confirm) h += '<p class="st-note">たしかめ：<b>ヒントなし</b>で、自分でといてみよう</p>';
    else if (dr.phase === 'q' && dr.stuckUsed) h += '<p class="st-note">わからなかった所はもう大丈夫。さっきの問題を自分でとこう</p>';
    if (dr.phase === 'q' && stOk(p) && !dr.nudge && !stRun()) h += '<button class="st-open" data-act="st-open">' + (dr.tries ? '🤔 まちがえた所、いっしょにさがそう' : '🤔 どこがわからないか、さがす') + '</button>';
    if (dr.phase === 'q' && !dr.league && dr.mode !== 'test' && window.Lessons && Lessons.has(p.id)) h += '<button class="ls-mini" data-act="ls-open" data-v="' + p.id + '">📖 授業</button>';
    if (dr.phase === 'q' && p.type !== 'choice' && !dr.league) h += '<button class="memo-open" data-act="memo">✎ 計算メモ（大きな画面で書く）' + (dr.strokes.length ? '　書いたメモあり' : '') + '</button>';
    var jc = dr.phase === 'judge' ? (dr.last ? ' ok' : ' ng') : '';
    var noBox = dr.mode === 'match' && dr.phase === 'judge' && !dr.last && !dr.my && !dr.retry;
    if (p.type === 'choice' || noBox) {
      // 4択は答えの箱とキーはなし
    } else if (p.type === 'frac') {
      var fr = dr.fr, box = function (k, ph) { return '<button class="frbox' + (dr.phase === 'q' && fr.f === k ? ' on' : '') + '" data-act="frbox" data-v="' + k + '">' + (fr[k] ? esc(fr[k]) : '<span class="small">' + ph + '</span>') + '</button>'; };
      var frHTML = '<div class="dans frans' + jc + (dr.phase === 'q' ? ' dock-fr' : '') + '">' + box('w', '整数') + '<span class="frcol">' + box('n', '分子') + '<i></i>' + box('d', '分母') + '</span></div>';
      if (dr.phase !== 'q') h += frHTML;
      else h += '<p class="small">下の箱をタップして入れる（帯分数は「整数」も）。約分してね</p>';
    } else if (dr.phase !== 'q') {
      h += '<div class="dans' + jc + '">' + (dr.input ? esc(dr.input) : '<span class="small">こたえ</span>') + (p.unit ? '<span class="small"> ' + p.unit + '</span>' : '') + '</div>';
    }
    if (p.type === 'expr' && dr.phase === 'q') h += '<p class="small">「3x−5」のように、xの項を先に入れてね</p>';
    if (dr.phase === 'q') {
      if (dr.retry && !dr.confirm && !dr.stuckUsed) h += '<p class="small" style="text-align:center">さっきのとき方と同じやり方で、自分でといてみよう</p>';
      var hb = dr.confirm ? '<button class="btn sub" data-act="dr-help">わからない</button>' : dr.mode === 'test' ? '<button class="btn sub" data-act="jt-skip">とばす</button>' : dr.league ? '<button class="btn sub" data-act="dr-help">わからない</button>' : dr.hint2 ? '<button class="btn sub" data-act="dr-help">わからない</button>' : dr.hint ? '<button class="btn sub" data-act="dr-hint2">ヒント2</button>' : '<button class="btn sub" data-act="dr-hint">ヒント</button>';
      if (p.type === 'choice') h += hb;
      else {
        h += '<div class="dr-dock">' + (p.type === 'frac' ? frHTML : '') + (p.type !== 'frac' ? '<div class="dans dock-ans">' + (dr.input ? esc(dr.input) : '<span class="small">こたえ</span>') + (p.unit ? '<span class="small"> ' + p.unit + '</span>' : '') + '</div>' : '') + '<div class="dr-act">' + hb + '<button class="btn" data-act="dr-answer">こたえる</button></div>';
        h += '<div class="dkeys">';
        drillKeys(p.type).forEach(function (k) { h += k ? '<button class="dk' + (k.length > 1 && k !== '⌫' ? ' dk-s' : '') + '" data-act="dk" data-v="' + k + '">' + k + '</button>' : '<span></span>'; });
        h += '</div></div>';
      }
    } else {
      var okNow = dr.last;
      var mk = dr.mode === 'match' ? dr.kinds[dr.i] : '';
      h += '<p class="dr-judge ' + (okNow ? 'ok' : (mk === 'demo' || mk === 'guided') && !dr.retry ? 'coach' : 'ng') + (mk && okNow ? ' goal' : '') + '">' + (okNow ? (mk ? (dr.retry ? 'GOAL!! 成長ゴール！' : 'GOAL!') : dr.retry ? '○ リベンジ成功！' : dr.tries ? '○ 2回目でせいかい！' : '○ せいかい！') : mk === 'demo' ? 'コーチのお手本：見ててね' : mk === 'guided' && !dr.retry ? 'いっしょにとこう（？に数を入れてね）' : 'いっしょに 1つずつ といてみよう') + '</p>';
      if (dr.msg) h += '<p class="small" style="text-align:center">' + dr.msg + '</p>';
      if (!okNow) {
        if (dr.confirm && stOk(p) && Stuck.U[p.id].alt && dr.confirm < 3) h += '<button class="st-open st-alt" data-act="st-alt">💡 別の教え方で見てみる</button>';
        else if (dr.confirm >= 3 && stOk(p)) h += '<button class="st-open st-alt" data-act="st-stop">🤝 今日はここで区切る（あしたまたやろう）</button>';
        else if (stOk(p)) h += '<button class="st-open" data-act="st-open">' + ((mk === 'demo' || mk === 'guided') && !dr.retry ? '🤔 ここがわからない・なぜ？' : '🔍 どこでつまずいたか、さがす') + '</button>';
        h += guideHTML(p);
      } else {
        if (dr.confirm) { h += '<p class="st-note ok">たしかめ合格！ <b>わからなかった所が、わかるようになった</b>ね</p>'; if (!dr.stDone) { dr.stDone = 1; stLog(p, 'confirm', 'ok'); if (S.stuckDue && S.stuckDue[p.id + ':confirm']) { delete S.stuckDue[p.id + ':confirm']; save(); } } }
        else if (dr.retry) h += '<p class="small" style="text-align:center">とき方を使って、自分でとけたね！</p>';
        if (dr.stuckUsed && !dr.confirm) h += '<div class="dr-dock"><button class="btn big" data-act="st-confirm">たしかめ：似た問題を1問 ▶</button><div class="dr-act" style="margin-top:8px"><button class="btn sub" data-act="dr-next">つぎへ</button></div></div>'; else
        h += '<div class="dr-dock"><button class="btn big" data-act="dr-next">' + (dr.i + 1 < dr.probs.length ? 'つぎの問題 ▶' : 'けっかを見る ▶') + '</button></div>';
      }
    }
    return h;
  }
  // ===== ことばじてん =====
  function GL(h) { return window.Glossary ? Glossary.link(h) : h; }
  // 4択で答える前：意味や例に「答え・選択肢」が出てくる言葉と、「〜の意味」をたずねる問題の言葉は点線にしない（答えが見えてしまうため）
  function GLQ(h, ans, choices) {
    if (!window.Glossary) return h;
    var pl = function (x) { return String(x == null ? '' : x).replace(/<[^>]+>/g, '').replace(/\s/g, ''); };
    var cs = [ans].concat(choices || []).map(pl).filter(function (x) { return x.length >= 1; }), qt = pl(h);
    return Glossary.link(h, null, function (w) {
      var g = Glossary.get(w); if (!g) return false;
      var i = qt.indexOf(w), after = i < 0 ? '' : qt.slice(i + w.length, i + w.length + 8);
      if (/^[」）]?(の意味|とは|って|はどういう|はどんな|は何)/.test(after)) return false;
      var txt = pl(g.m) + '|' + pl(g.ex) + '|' + pl(g.y);
      return !cs.some(function (c) { return txt.indexOf(c) >= 0 || (c.length >= 2 && c.indexOf(w) >= 0); });
    });
  }
  var glStack = []; // ことばじてんの中で、説明の言葉をたどったときの「前のことば」
  function glShow(w, from) {
    var g = Glossary.get(w); if (!g) return;
    if (from) glStack.push(from); else if (from === undefined) glStack = [];
    S.lookups = S.lookups || {}; var L0 = S.lookups[w] || { n: 0 }; L0.n++; L0.last = todayStr(); S.lookups[w] = L0; save();
    var seenW = {}; seenW[w] = 1; var hasLink = function () { return Object.keys(seenW).length > 1; };
    var el = document.getElementById('gl-sheet');
    if (!el) { el = document.createElement('div'); el.id = 'gl-sheet'; document.body.appendChild(el); }
    el.innerHTML = '<div class="gl-bg" data-gl-close="1"></div><div class="gl-box"><p class="small" style="color:var(--gold)">📕 ことばじてん</p><p class="gl-w" data-w="' + esc(g.w) + '">' + esc(g.w) + ' <span class="small">（' + esc(g.y) + '）</span></p><p class="gl-m">' + Glossary.link(g.m, seenW) + '</p>' + (g.ex ? '<p class="gl-ex">例：' + Glossary.link(g.ex, seenW) + '</p>' : '') + (hasLink() ? '<p class="small gl-tip">点線のことばをタップすると、その意味も見られるよ。</p>' : '') + (glStack.length ? '<button class="btn sub" data-gl-back="1">◀ 「' + esc(glStack[glStack.length - 1]) + '」にもどる</button>' : '') + '<button class="btn" data-gl-close="1">わかった</button></div>'; if (window.Ruby && !rubySkip()) Ruby.apply(el);
    el.hidden = false;
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var gb = e.target.closest('#gl-sheet [data-act="gl"]'); if (gb) { var cur = document.querySelector('#gl-sheet .gl-w'); glShow(gb.dataset.v, cur ? cur.dataset.w : null); return; }
    if (e.target.closest('[data-gl-back]')) { var pw = glStack.pop(); if (pw) glShow(pw, null); return; }
    if (e.target.closest('[data-gl-close]')) { var el = document.getElementById('gl-sheet'); if (el) el.hidden = true; glStack = []; }
  });
  var glQ = '';
  function dictListHTML() {
    var q = glQ.trim(), rows = Glossary.T.filter(function (t) { return !q || t[0].indexOf(q) >= 0 || t[1].indexOf(q) >= 0 || t[2].replace(/<[^>]+>/g, '').indexOf(q) >= 0; });
    if (!rows.length) return '<p class="note">「' + esc(q) + '」は、まだじてんにありません。パパに聞いてみよう。</p>';
    return rows.map(function (t) { return '<button class="dict-row" data-act="gl" data-v="' + esc(t[0]) + '"><b>' + esc(t[0]) + '</b><span class="small">' + esc(t[1]) + '</span><span class="dict-m">' + t[2] + '</span></button>'; }).join('');
  }
  function dictHTML() {
    var h = '<header class="pg-head"><h1>ことばじてん</h1></header>';
    h += '<p class="note">わからないことばは、ここでさがせるよ。問題や授業の中の<u style="text-decoration:underline dotted #7FB2FF">点線のことば</u>をタップしても調べられる。</p>';
    h += '<input id="gl-q" class="gl-search" type="search" placeholder="ことばをさがす（例：約分、ぶんぼ）" value="' + esc(glQ) + '" autocomplete="off">';
    return h + '<div id="dict-list">' + dictListHTML() + '</div>';
  }

  // ヒント2：とき方の最初の一歩（答えの数が出てくる行は見せない）
  function plainStep(st) { return st.replace(/<span class="fr"><b>(\d+)<\/b><b>(\d+)<\/b><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/−/g, '-'); }
  function hasAns(st, p) {
    var t = plainStep(st), a = String(p.a).replace(/−/g, '-'), re = new RegExp('(^|[^\\d./])' + a.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '(?![\\d.]|/\\d)');
    if (re.test(t)) return true;
    if (p.type === 'frac') { var q = a.split('/'), n = Number(q[0]), d = Number(q[1] || 1), m, r2 = /(-?\d+)\/(\d+)/g; while ((m = r2.exec(t))) if (Number(m[1]) * d === n * Number(m[2])) return true; }
    return false;
  }
  function hint2(p) {
    var out = [];
    var hp = plainStep(p.hint || '').replace(/\s/g, '');
    for (var j = 0; j < p.steps.length - 1 && out.length < 2; j++) { if (hasAns(p.steps[j], p)) break; if (hp.indexOf(plainStep(p.steps[j]).replace(/\s/g, '').replace(/。$/, '')) >= 0) continue; out.push(p.steps[j]); }
    if (!out.length) return '<p>' + (p.type === 'frac' ? '分子と分母を、それぞれ順番に計算してみよう。' : '式を書いて、ひとつずつ計算しよう。計算メモを使ってもOK。') + '</p>';
    return out.map(function (x) { return '<p>' + x + '</p>'; }).join('');
  }
  window.__hint2 = function (p) { return hint2(p); }; // 確認用

  // ===== 授業（MTG）=====
  function lessonSeen(id) { return !!(S.lessons && S.lessons[id]); }
  function openLesson(id, auto, newOnly) { if (!window.Lessons || !Lessons.has(id)) return false; dr.lesson = { id: id, i: 0, rev: 0, pick: [], ok: false, card: 0, flip: false, auto: !!auto }; dr.lesson.sl = buildSlides(id, newOnly); dr.lesson.newOnly = !!newOnly; if (auto && !newOnly) dr.lesson.pc = prepCheck(id); return true; }
  // ===== 覚える単元：授業で「教えた分だけ」練習に出す（1回に6つずつ新しく教える）=====
  var LEARN_SKIP = { jp_read: 1, jp_read2: 1, jp_long: 1, en_listen: 1 }, CHUNK = 6;
  function factUnit(id) { var G0 = Drill.G[id]; return !!(G0 && G0.type === 'choice' && G0.items && G0.items.length && Array.isArray(G0.items[0]) && !LEARN_SKIP[id]); }
  function taughtN(id) { return (S.taught && S.taught[id]) || 0; }
  function nextChunk(id) { var len = Drill.G[id].items.length, t = taughtN(id); if (t >= len) return null; var to = len - t <= CHUNK + 2 ? len : t + CHUNK; return [t, to]; }
  function lsSlides(ls) { return ls.sl || Lessons.L[ls.id].slides; }
  function buildSlides(id, newOnly) {
    var base = Lessons.L[id].slides; if (!factUnit(id) || Lessons.L[id].all) return null;
    var ch = nextChunk(id), lr;
    if (ch) lr = { t: 'learn', from: ch[0], to: ch[1], h: (ch[0] ? '今日の新しい' : 'まず覚えよう：') + (ch[1] - ch[0]) + 'こ' };
    else { var len = Drill.G[id].items.length, st = Math.floor(Math.random() * len); lr = { t: 'learn', from: st, to: st + Math.min(CHUNK, len), wrap: true, h: 'もう一度かくにん' }; }
    if (newOnly) return [lr, { t: 'ok', b: '覚えた？ このあと練習で、今の内容から出るよ。' }];
    var out = base.slice(), at = out.map(function (x) { return x.t; }).indexOf('cards');
    if (at < 0) at = out.length && out[out.length - 1].t === 'ok' ? out.length - 1 : out.length;
    out.splice(at, 0, lr);
    // v78：覚える単元は「先に1つずつ覚える → あとでまとめ・ためす」の順に（まとめの表やためし問題を、覚える前に出さない）
    var pre = [], rest = []; out.forEach(function (x, i) { if (i < at && (x.t === 'rule' || x.t === 'q' || x.t === 'trap')) pre.push(x); else rest.push(x); });
    if (pre.length) { var after = rest.map(function (x) { return x.t; }), k = after.indexOf('cards'); if (k < 0) k = after.indexOf('learn'); rest.splice.apply(rest, [k + 1, 0].concat(pre)); }
    return rest;
  }
  function factOf(id, it) {
    if (it.length >= 4 && Array.isArray(it[2])) return { q: it[0], a: it[1], e: it[3] };
    if (it.length === 3 && /^[a-z]{2,4}$/.test(String(it[2]))) return { q: '<span class="en">' + it[0] + '</span> <button class="say-mini" data-act="say" data-v="' + esc(it[0]) + '" aria-label="聞く">🔊</button>', a: it[1] };
    if (it.length === 3) return { q: it[0], a: it[1], e: it[2] };
    return { q: it[0], a: it[1] };
  }
  // v79：説明の中の出典（「…で確認」「学習指導要領解説…」など）は小さく・うすく。説明の本文を先に読めるように
  var SRC_RE = /（[^（）]*(?:確認|指導要領|解説|出典|省(?=[」）・／ ]|$)|庁|地理院|答申|使い分け例|教育委員会|研究所|日本国憲法|アプリでえらんだ|地図記号|経度緯度|県「|教育センター|内閣府|国連の資料)[^（）]*）/g;
  function srcDim(e) { var t = String(e), src = [], main = t.replace(SRC_RE, function (m) { src.push(m.slice(1, -1)); return ''; }).trim(); return GL(main) + (src.length ? '<span class="lf-src">出典：' + esc(src.join('／')) + '</span>' : ''); }
  // v80：練習・ヒント・つまずき探しの画面でも、出典の（…）は小さく・うすく（中身は消さない。説明の本文を先に読めるように）
  var SRC_RE2 = new RegExp(SRC_RE.source.replace(/\[\^（）\]/g, '[^（）<>]'), 'g');
  function srcSmall(html) { return String(html).replace(SRC_RE2, function (m, off, all) { if (all.lastIndexOf('<', off) > all.lastIndexOf('>', off)) return m; return '<span class="src-s">' + m + '</span>'; }); }
  function learnHTML(ls, sl) {
    var its = Drill.G[ls.id].items, idx = []; for (var k = sl.from; k < sl.to; k++) idx.push(k % its.length);
    var nS = Math.max(1, ls.rev || 1), h = '<div class="lf-list">';
    // v79：1画面に1つだけ大きく出す（前に覚えたものは上に小さく並べる。新しいカードが画面の下にかくれないように）
    if (nS > 1) { h += '<p class="lf-done">覚えた：' + idx.slice(0, nS - 1).map(function (k) { return '<span>' + esc(String(its[k][1])) + '</span>'; }).join('') + '</p>'; }
    var k1 = idx[nS - 1], f = factOf(ls.id, its[k1]);
    h += '<div class="lf lv-in"><p class="lf-q' + (String(f.q).replace(/<[^>]+>/g, '').replace(/🔊/g, '').trim().length <= 6 ? ' lf-big' : '') + '">' + f.q + '</p><p class="lf-a">→ ' + f.a + '</p>' + (f.e ? '<p class="lf-e">' + srcDim(f.e) + '</p>' : '') + '</div>';
    h += '</div>';
    if (nS >= idx.length && !sl.wrap) { S.taught = S.taught || {}; if (taughtN(ls.id) < sl.to) { S.taught[ls.id] = sl.to; save(); } }
    return { h: h, more: nS < idx.length, n: nS, total: idx.length };
  }
  // 練習の問題は、教えた分から（テスト・しんだん・まだ授業をしていない単元は制限なし）
  Drill.allow = function (id, p) {
    if (window.__noLimit || !factUnit(id)) return true; var n = taughtN(id), its = Drill.G[id].items; if (!n || n >= its.length) return true;
    if (p.fact) { for (var fi = 0; fi < its.length; fi++) if (its[fi][0] === p.fact) return fi < n; return true; } // 問題が1つの事実（例：都道府県）にしばられているときは、それを教えたかだけを見る
    var q = String(p.q) + (p.say ? ' ' + p.say : ''), a = String(p.a), hitT = false, hitU = false;
    for (var i = 0; i < its.length; i++) { var it = its[i], m = (q.indexOf(it[0]) >= 0 && a === String(it[1])) || (q.indexOf(it[1]) >= 0 && a === String(it[0])); if (m) { if (i < n) hitT = true; else hitU = true; } }
    return hitT || !hitU;
  };
  // ===== 準備チェック：はじめての単元の前に、土台の単元から1問ずつ。つまずいたら、そこまで戻る =====
  // （坪田信貴氏が取材で語る「つまずいた所まで思い切って戻る」を、アプリのルールとして使う。理解度60未満か未測定の土台だけ出す）
  function prepOpts(p, rnd) {
    rnd = rnd || Math.random;
    function fv(s) { s = String(s).replace(/−/g, '-').trim(); var m = /^(-?\d+)\/(\d+)$/.exec(s); if (m) return [Number(m[1]), Number(m[2])]; if (/^-?\d+(\.\d+)?$/.test(s)) return [Number(s), 1]; return null; }
    function same(a, b) { if (a === b) return true; var x = fv(a), y = fv(b); return !!(x && y && Math.abs(x[0] * y[1] - y[0] * x[1]) < 1e-9); }
    var a = String(p.a), out = [a];
    function add(v) { v = String(v); if (out.length < 3 && !out.some(function (o) { return same(o, v) || o === v; })) out.push(v); }
    if (p.type === 'choice' && p.choices) p.choices.forEach(function (c) { if (c !== a) add(c); });
    else {
      (p.dg || []).forEach(function (d) { add(d[0]); });
      var x = fv(a);
      if (x && out.length < 3) {
        if (x[1] === 1) { var n = x[0], dec = (String(a).split('.')[1] || '').length; (dec ? [n * 10, n / 10, n + 1] : [n + 1, n - 1, n + 10, n * 2]).forEach(function (v) { if (v > 0 || n <= 0) add(dec ? Number(v.toFixed(dec + 1)) : v); }); }
        else { add((x[0] + 1) + '/' + x[1]); add(x[0] + '/' + (x[1] + 1)); add(x[1] + '/' + x[0]); }
      }
    }
    if (out.length < 3) return null;
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
    return { o: out, a: out.indexOf(a) };
  }
  function prepCheck(id) {
    if (!window.Brain) return null; var pre = (Brain.PRE[id] || []).filter(function (u) { if (!Drill.G[u] || !gradeOk(u)) return false; var x = Brain.mastery(S, u, todayStr()); return x.m === null || x.m < 60; });
    var qs = []; pre.slice(0, 3).forEach(function (u) { for (var k = 0; k < 10; k++) { var p = Drill.make(u), r = prepOpts(p); if (r) { qs.push({ u: u, p: p, o: r.o, a: r.a }); return; } } });
    return qs.length ? { qs: qs, i: 0, pick: null, res: [], done: false } : null;
  }
  function prepOptHTML(p, v) { return v === '?' ? 'わからない' : p.type === 'frac' ? ansHTML({ type: 'frac', a: v }) : esc(String(v).replace(/-/g, '−')); }
  function prepHTML(ls) {
    var pc = ls.pc, def = Lessons.L[ls.id], h = '<section class="ls"><div class="ls-top"><span class="pix ls-tag">CHECK</span><span class="ls-ttl"><span class="small">準備チェック</span><b>' + esc(def.goal) + '</b></span></div><div class="ls-card lv">';
    if (!pc.done) {
      var q = pc.qs[pc.i], G0 = Drill.G[q.u];
      h += '<p class="ls-h">土台のかくにん ' + (pc.i + 1) + ' / ' + pc.qs.length + '　（' + esc(G0.name) + '・' + esc(G0.grade || '') + '）</p>';
      if (pc.i === 0 && pc.pick === null) h += '<p class="ls-b small">授業の前に、土台ができているか1問ずつ見るよ。わからなければ「わからない」でOK！</p>';
      h += '<div class="ls-exq">' + (q.p.type === 'choice' && pc.pick === null ? GLQ(q.p.q, q.p.a, q.p.choices) : GL(q.p.q)) + '</div><div class="ls-opts">';
      q.o.concat(['?']).forEach(function (v, j) { var j2 = v === '?' ? -1 : j, R = pc.pick !== null && j2 === q.a, W = pc.pick === j2 && j2 !== q.a; h += '<button class="ls-opt' + (R ? ' right' : W ? ' wrong' : '') + '" data-act="ls-pc" data-v="' + j2 + '"' + (pc.pick !== null ? ' disabled' : '') + '>' + (R ? '○ ' : W ? '× ' : '') + prepOptHTML(q.p, v) + (q.p.unit && v !== '?' ? ' ' + esc(q.p.unit) : '') + '</button>'; });
      h += '</div>';
      if (pc.pick !== null) h += '<div class="lc-reveal"><b>' + (pc.pick === q.a ? 'OK！' : 'ここがポイント') + '</b><p>' + GL(q.p.steps[q.p.steps.length > 1 ? q.p.steps.length - 2 : 0] || '') + '</p></div>';
      h += '</div></section><div class="dr-dock"><button class="btn big" data-act="ls-pcnext"' + (pc.pick === null ? ' disabled>↑ えらんでね' : '>つぎ ▶') + '</button></div>';
      return h;
    }
    var miss = pc.qs.filter(function (q, j) { return !pc.res[j]; });
    if (!miss.length) h += '<div class="lc-big"><div class="lc-icon">⚽</div><p class="lc-key">土台はバッチリ！</p><p class="lc-sub">このまま授業に進もう。</p></div></div></section><div class="dr-dock"><button class="btn big" data-act="ls-pcgo">授業へ ▶</button></div>';
    else {
      var m0 = miss[0].u, G1 = Drill.G[m0];
      h += '<div class="lc-big"><div class="lc-icon">🔙</div><p class="lc-key">まず<b>「' + esc(G1.name) + '」</b>に戻ろう</p><p class="lc-sub">' + esc(G1.grade || '') + 'の内容だよ。戻るのは負けじゃない。土台を直すと、そのあとがぐんと速くなる。</p></div></div></section>';
      h += '<div class="dr-dock"><button class="btn big" data-act="ls-pcback" data-v="' + m0 + '">「' + esc(G1.name) + '」に戻る ▶</button><div class="dr-act" style="margin-top:8px"><button class="btn sub" data-act="ls-pcgo">このまま進む</button></div></div>';
    }
    return h;
  }
  // 「わからない」を押したときの助け（授業・つまずき探しの説明の途中）。ことばの意味・もう一度ゆっくり・止まりやすい所・前の学年の土台
  function plainT(x) { return String(x == null ? '' : x).replace(/<[^>]+>/g, ''); }
  function helpWords(text, opts) { // 画面の文の中にある、ことばじてんの言葉（答える前の選択肢が意味に出る言葉はのぞく）
    if (!window.Glossary) return []; var t = plainT(text), o = (opts || []).map(plainT).filter(function (x) { return x.length >= 1; });
    return Glossary.T.map(function (g) { return g[0]; }).filter(function (w) { if (w.length < 2 || t.indexOf(w) < 0 || (Glossary.NOLINK || []).indexOf(w) >= 0) return false; var g = Glossary.get(w), m = plainT(g.m + ' ' + (g.ex || '')); return !o.some(function (x) { return x === w || m.indexOf(x) >= 0; }); }).slice(0, 6);
  }
  function helpWordBtns(ws) { return ws.map(function (w) { return '<button class="st-opt" data-act="gl" data-v="' + esc(w) + '">「' + esc(w) + '」の意味</button>'; }).join(''); }
  function helpPre(id) { return window.Brain ? (Brain.PRE[id] || []).filter(function (u) { return Drill.G[u] && gradeOk(u); }).slice(0, 2) : []; }
  // v85：授業の「ここがわからない」。その画面に help があれば、見出しをえらばせずに
  // ①いまの話を言い直す → ②見ればわかる小さな質問を1つ → まちがえたら、もっとやさしい質問（easy）へ下がる → できたら元の質問 → 授業の同じ画面にもどる
  function lsCurHelp(ls) { var SL = lsSlides(ls), sl = SL[ls.i]; if (!sl) return null; if (sl.t === 'scene') { var st = sl.steps[Math.min(Math.max(1, ls.rev || 1), sl.steps.length) - 1]; return st && st.help ? { h: st.help, fig: st.fig } : null; } return sl.help ? { h: sl.help, fig: sl.fig || '' } : null; }
  function hShuf(q) { var ix = q.o.map(function (_, i) { return i; }); for (var i = ix.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ix[i]; ix[i] = ix[j]; ix[j] = t; } return { q: q.q, o: ix.map(function (i) { return q.o[i]; }), a: ix.indexOf(q.a), ok: q.ok, easy: q.easy }; }
  function lsGuideHTML(ls, hp) {
    var h = '<section class="ls"><div class="ls-top"><span class="pix ls-tag">HELP</span><span class="ls-ttl"><span class="small">いっしょに見よう</span><b>' + (hp.ph === 're' ? 'いまは、何の話？' : hp.ph === 'done' ? 'できたね！' : '1つだけ、答えてみよう') + '</b></span></div><div class="ls-card lv st-card">', dock = '';
    if (hp.ph === 're') { h += '<div class="lv-fig">' + hp.fig + '</div><p class="lv-say">' + GL(hp.g.re) + '</p>'; dock = '<button class="btn big" data-act="ls-hgo">質問に 1つ 答えてみる ▶</button>'; }
    else if (hp.ph === 'done') { h += '<div class="lv-fig">' + hp.fig + '</div><p class="lv-say">ここまで わかれば大丈夫。さっきの画面に もどって、つづきを見よう</p>'; dock = '<button class="btn big" data-act="ls-hclose">さっきの画面に もどる ▶</button>'; }
    else {
      var q = hp.stack[hp.stack.length - 1];
      if (hp.stack.length > 1) h += '<p class="small st-ex">もっと かんたんな質問から いこう</p>';
      h += '<div class="lv-fig">' + hp.fig + '</div><div class="ls-exq">' + q.q + '</div><div class="ls-opts">';
      q.o.forEach(function (o, j) { var R = hp.pick != null && j === q.a && (hp.pick === q.a || !q.easy), W = hp.pick === j && j !== q.a; h += '<button class="ls-opt' + (R ? ' right' : W ? ' wrong' : '') + '" data-act="ls-hans" data-v="' + j + '"' + (hp.pick != null ? ' disabled' : '') + '>' + (R ? '○ ' : W ? '× ' : '') + o + '</button>'; });
      h += '</div>';
      if (hp.pick != null) {
        if (hp.pick === q.a) { h += '<div class="lc-reveal"><b>○ そう！</b><p>' + GL(q.ok) + '</p></div>'; dock = '<button class="btn big" data-act="ls-hnext">' + (hp.stack.length > 1 ? 'さっきの質問に もどる ▶' : 'つぎへ ▶') + '</button>'; }
        else if (q.easy) { h += '<div class="lc-reveal"><b>だいじょうぶ。</b><p>もっと手前から、いっしょに見よう</p></div>'; dock = '<button class="btn big" data-act="ls-heasy">やさしい質問へ ▶</button>'; }
        else { h += '<div class="lc-reveal"><b>答えは ○ のほう</b><p>' + GL(q.ok) + '</p></div>'; dock = '<button class="btn big" data-act="ls-hnext">' + (hp.stack.length > 1 ? 'さっきの質問に もどる ▶' : 'つぎへ ▶') + '</button>'; }
      } else dock = '<button class="btn big" disabled>↑ えらんでね</button>';
    }
    dock += '<div class="dr-act" style="margin-top:8px;grid-template-columns:1fr"><button class="btn sub" data-act="ls-hclose">授業の画面に もどる</button></div>';
    return h + '</div></section><div class="dr-dock">' + dock + '</div>';
  }
  function lsHelpOpen(ls) {
    var ch = lsCurHelp(ls); if (ch) { ls.help = { v: 'guide', g: ch.h, fig: ch.fig, ph: 're', qi: 0, stack: [], pick: null }; S.lsHelp = S.lsHelp || []; S.lsHelp.push({ d: todayStr(), u: ls.id, k: 'g' + ls.i + ':' + (ls.rev || 1) }); if (S.lsHelp.length > 200) S.lsHelp = S.lsHelp.slice(-200); save(); return; }
    var SL = lsSlides(ls), sl = SL[ls.i], opts = (sl.t === 'guess' && ls.gp == null) || (sl.t === 'q' && !ls.ok) ? sl.o : null, txt = JSON.stringify(sl);
    var hp = { v: 'menu', rep: /^(scene|chat|ex|learn)$/.test(sl.t), words: helpWords(txt, opts), pts: [], p: null };
    // v92：4択の単元は「今の画面のカード・問題」を例にする（前は同じ単元のべつの問題をランダムに出していて、振り子のカードで電磁石の問題が出た）。合う問題がなければ、例の問題を使う項目は出さない
    var isCh = Drill.G[ls.id] && Drill.G[ls.id].type === 'choice', want = null;
    if (isCh) {
      if (sl.t === 'cards' && ls.cards) hp.p = ls.cards[ls.card || 0] || null;
      else if (sl.t === 'learn') { var its0 = Drill.G[ls.id].items, ix = []; for (var q0 = sl.from; q0 < sl.to; q0++) ix.push(q0 % its0.length); var it0 = its0[ix[Math.max(1, ls.rev || 1) - 1]]; if (it0) want = String(it0[0]); }
      if (want) { var pl = function (x) { return String(x).replace(/<[^>]+>/g, '').replace(/\s+/g, ''); }; try { for (var k1 = 0; k1 < 300 && !hp.p; k1++) { var p1 = Drill.make(ls.id); if (p1 && pl(p1.q) === pl(want)) hp.p = p1; } } catch (e) { hp.p = null; } }
      if (hp.p && !stOk(hp.p)) hp.p = null;
    } else try { for (var k = 0; k < 10 && !hp.p; k++) { var p = Drill.make(ls.id); if (stOk(p)) hp.p = p; } } catch (e) { hp.p = null; }
    if (hp.p) hp.pts = stPts(hp.p).filter(function (x) { return /^(mean|first|mid)$/.test(x.cat) && !/^(now|how|know)$/.test(x.k); }).slice(0, 5).map(function (x) { return x.k; });
    ls.help = hp;
  }
  function lsHelpHTML(ls) {
    if (ls.help && ls.help.v === 'guide') return lsGuideHTML(ls, ls.help);
    var hp = ls.help, def = Lessons.L[ls.id], h = '<section class="ls"><div class="ls-top"><span class="pix ls-tag">HELP</span><span class="ls-ttl"><span class="small">授業：' + esc(def.goal) + '</span><b>どこがわからない？</b></span></div><div class="ls-card lv st-card">', dock = '';
    if (hp.v === 'menu') {
      h += '<p class="small" style="text-align:center">近いものをタップしてね。わからなくても大丈夫。いっしょに見よう。</p>';
      if (hp.rep) h += '<p class="st-cat">説明が速すぎた</p><button class="st-opt" data-act="ls-hrep">いまの説明を、はじめからゆっくり見る</button>';
      if (hp.words.length) h += '<p class="st-cat">ことばの意味がわからない</p>' + helpWordBtns(hp.words);
      if (hp.pts.length) { h += '<p class="st-cat">この単元で止まりやすい所</p>'; hp.pts.forEach(function (k) { h += '<button class="st-opt" data-act="ls-hpt" data-v="' + k + '">' + stPt(hp.p, k).lab + '</button>'; }); }
      var pre = helpPre(ls.id); if (pre.length) { h += '<p class="st-cat">前に習ったことが、あやしい</p>'; pre.forEach(function (u) { h += '<button class="st-opt" data-act="ls-pcback" data-v="' + u + '">「' + esc(Drill.G[u].name) + '」（' + esc(Drill.G[u].grade || '') + '）にもどる</button>'; }); }
      if (!hp.rep && !hp.words.length && !hp.pts.length && !pre.length) h += '<p class="ls-b" style="text-align:center">「授業にもどる」で、もう一度ゆっくり読んでみよう。最後の「まだモヤモヤ…」で例も見られるよ。</p>';
      dock = '<button class="btn big" data-act="ls-hclose">授業にもどる ▶</button>';
    } else {
      var pt = stPt(hp.p, hp.k), steps = hp.steps, n = Math.min(hp.i, steps.length - 1), sp = steps[n];
      h += '<p class="small st-prob">例の問題：<span>' + stStrip(hp.p.q) + '</span></p><p class="ls-h">' + pt.lab + '</p><p class="small" style="text-align:center">' + (n + 1) + ' / ' + steps.length + '</p><div class="lv-fig" data-k="' + n + '">' + sp.fig + '</div><p class="lv-say">' + GL(sp.say) + '</p>';
      dock = n + 1 < steps.length ? '<button class="btn big" data-act="ls-hstep">つぎ ▼</button>' : '<button class="btn big" data-act="ls-hclose">わかった！ 授業にもどる ▶</button>';
      dock += '<div class="dr-act" style="margin-top:8px">' + (n > 0 ? '<button class="btn sub" data-act="ls-hprev">◀ もどる</button>' : '') + '<button class="btn sub" data-act="ls-hmenu">ほかの所を見る</button></div>';
    }
    return h + '</div></section><div class="dr-dock">' + dock + '</div>';
  }
  function lessonHTML() {
    if (dr.lesson.pc && !dr.lesson.pc.gone) return prepHTML(dr.lesson);
    if (dr.lesson.help) return lsHelpHTML(dr.lesson);
    var ls = dr.lesson, def = Lessons.L[ls.id], SL = lsSlides(ls), sl = SL[ls.i], n = SL.length, last = ls.i === n - 1;
    var h = (ls.auto && ls.i === 0 ? '<p class="small" style="color:var(--gold);margin:0 0 6px">' + (ls.newOnly ? '前回のつづき。新しい内容を覚えてから練習しよう！' : ls.again ? 'この単元の理解度が下がっているよ。もう一度、授業でしっかりかくにんしよう！' : 'はじめての単元は、まず授業から！') + '</p>' : '') + '<section class="ls"><div class="ls-top"><span class="pix ls-tag">MTG</span><span class="ls-ttl"><span class="small">授業</span><b>' + esc(def.goal) + '</b></span><span class="ls-dots">';
    for (var i = 0; i < n; i++) h += '<i class="' + (i < ls.i ? 'done' : i === ls.i ? 'now' : '') + '"></i>';
    h += '</span></div><div class="ls-card ls-' + sl.t + (def.light ? ' lv' : '') + '"><p class="ls-h">' + esc(sl.t === 'cards' ? (Drill.G[ls.id] && Drill.G[ls.id].type === 'choice' ? '覚えたか、ためしてみよう' : '考えてからめくろう') : sl.h || ({ learn: '覚えよう', scene: '見てみよう', chat: 'ロッカールーム', guess: 'どう思う？', big: 'ここがポイント', sum: 'これだけ覚えればOK', ok: 'わかったかな？' })[sl.t] || '') + '</p>';
    var canNext = true, nextLab = last ? '練習スタート ▶' : 'つぎ ▶', nextAct = last ? 'ls-end' : 'ls-next';
    if (sl.t === 'chat') { // コーチとの会話：1行ずつ出す
      var nL = Math.max(1, ls.rev || 1);
      h += '<div class="lc-chat">'; for (var ci2 = 0; ci2 < nL && ci2 < sl.lines.length; ci2++) { var ln = sl.lines[ci2]; h += '<div class="lc-line ' + (ln[0] === 'me' ? 'me' : 'coach') + (ci2 === nL - 1 ? ' new' : '') + '"><span class="lc-who">' + (ln[0] === 'me' ? 'きみ' : 'コーチ') + '</span><p>' + GL(ln[1]) + '</p></div>'; } h += '</div>';
      if (nL < sl.lines.length) { nextLab = 'つぎ ▼'; nextAct = 'ls-rev'; }
    } else if (sl.t === 'guess') { // 予想してからタップ → なっとくの説明
      h += (sl.fig ? '<div class="lv-fig">' + sl.fig + '</div>' : '') + '<div class="ls-exq">' + (ls.gp != null ? GL(sl.q) : GLQ(sl.q, sl.o[sl.a], sl.o)) + '</div><div class="ls-opts">';
      if (!ls.ord || ls.ordI !== ls.i) { ls.ord = sl.o.map(function (_, j) { return j; }); for (var gi = ls.ord.length - 1; gi > 0; gi--) { var gj = Math.floor(Math.random() * (gi + 1)), gt = ls.ord[gi]; ls.ord[gi] = ls.ord[gj]; ls.ord[gj] = gt; } ls.ordI = ls.i; } // 正解の場所を毎回かえる
      ls.ord.forEach(function (j) { var o = sl.o[j]; var mine = ls.gp === j, R2 = ls.gp != null && j === sl.a; h += '<button class="ls-opt' + (R2 ? ' right' : mine ? ' wrong' : '') + '" data-act="ls-gpick" data-v="' + j + '"' + (ls.gp != null ? ' disabled' : '') + '>' + (R2 ? '○ ' : mine ? '× ' : '') + o + '</button>'; });
      h += '</div>';
      if (ls.gp != null) h += '<div class="lc-reveal"><b>' + (ls.gp === sl.a ? 'するどい！' : 'じつは…') + '</b><p>' + GL(sl.why) + '</p>' + (sl.src ? '<p class="small lc-src">出典：' + esc(sl.src) + '</p>' : '') + '</div>';
      else { canNext = false; nextLab = '↑ 予想してタップ'; }
    } else if (sl.t === 'learn') { // 覚える：1つずつタップで出す（問い → 答え → ひとこと）
      var lh = learnHTML(ls, sl); h += '<p class="small" style="text-align:center">' + lh.n + ' / ' + lh.total + '</p>' + lh.h;
      if (lh.more) { nextLab = 'つぎ ▼'; nextAct = 'ls-rev'; }
    } else if (sl.t === 'scene') { // 図が主役：タップで図が1つずつ動く。言葉は図のすぐ下に1行だけ
      var nS = Math.max(1, ls.rev || 1), stp = sl.steps[Math.min(nS, sl.steps.length) - 1];
      h += '<div class="lv-fig" data-k="' + nS + '">' + stp.fig + '</div><p class="lv-say">' + GL(stp.say) + '</p>';
      if (nS < sl.steps.length && /？\s*$/.test(String(stp.say).replace(/<[^>]+>/g, ''))) h += '<p class="small lv-ask">🤔 考えてみよう。答えは「つぎ」で見せるよ</p>'; // 問いかけで止まらないように
      if (nS < sl.steps.length) { nextLab = 'つぎ ▼'; nextAct = 'ls-rev'; }
    } else if (sl.t === 'big') {
      h += '<div class="lc-big">' + (sl.icon ? '<div class="lc-icon">' + sl.icon + '</div>' : '') + '<p class="lc-key">' + GL(sl.b) + '</p>' + (sl.sub ? '<p class="lc-sub">' + GL(sl.sub) + '</p>' : '') + (sl.src ? '<p class="small lc-src">出典：' + esc(sl.src) + '</p>' : '') + '</div>';
    } else if (sl.t === 'sum') {
      h += '<ul class="lc-sum">' + sl.items.map(function (x) { return '<li>' + GL(x) + '</li>'; }).join('') + '</ul>';
    } else if (sl.t === 'ok') { // わかった？ → もう少しなら例をもう3つ
      if (!ls.more) { h += '<p class="ls-b" style="text-align:center">' + (sl.b || 'このあと練習で5問。自信はどう？') + '</p><div class="lc-ok"><button class="btn big" data-act="ls-end">わかった！ 練習へ ▶</button><button class="btn sub" data-act="ls-more">まだモヤモヤ… 例をもう少し</button></div>'; canNext = false; nextLab = ''; }
      else {
        if (!ls.cards) { ls.cards = []; var sn = {}; for (var c2 = 0; ls.cards.length < 3 && c2 < 60; c2++) { var pq2 = Drill.make(ls.id); if (!sn[pq2.q]) { sn[pq2.q] = 1; ls.cards.push(pq2); } } }
        var cd2 = ls.cards[ls.card];
        h += '<p class="small" style="text-align:center">例 ' + (ls.card + 1) + ' / ' + ls.cards.length + '（考えてから答えを見よう）</p><div class="ls-flash"><div class="ls-exq">' + (cd2.type === 'choice' && !ls.flip ? GLQ(cd2.q, cd2.a, cd2.choices) : GL(cd2.q)) + '</div>' + (ls.flip ? '<p class="ls-ans">' + (cd2.type === 'choice' ? esc(cd2.a) : ansHTML(cd2)) + (cd2.unit ? ' ' + cd2.unit : '') + '</p><ol class="ls-steps">' + cd2.steps.map(function (x) { return '<li>' + GL(x) + '</li>'; }).join('') + '</ol>' : '') + '</div>';
        if (!ls.flip) { nextLab = '答えと説明を見る'; nextAct = 'ls-flip'; } else if (ls.card + 1 < ls.cards.length) { nextLab = 'つぎの例 ▶'; nextAct = 'ls-card'; } else { nextLab = '練習スタート ▶'; nextAct = 'ls-end'; }
      }
    } else if (sl.t === 'talk') h += (sl.b ? '<p class="ls-b">' + GL(sl.b) + '</p>' : '') + (sl.fig ? '<div class="ls-fig">' + sl.fig + '</div>' : '');
    else if (sl.t === 'rule') h += (sl.b ? '<div class="ls-rule">' + GL(sl.b) + '</div>' : '') + (sl.fig ? '<div class="ls-fig">' + sl.fig + '</div>' : '');
    else if (sl.t === 'ex') {
      h += '<div class="ls-exq">' + GL(sl.q) + '</div>' + (sl.fig ? '<div class="ls-fig">' + sl.fig + '</div>' : '') + '<ol class="ls-steps">';
      for (var k = 0; k < ls.rev && k < sl.s.length; k++) h += '<li class="' + (k === ls.rev - 1 ? 'new' : '') + '">' + GL(sl.s[k]) + '</li>';
      h += '</ol>';
      if (ls.rev < sl.s.length) { canNext = true; nextLab = ls.rev ? 'つぎの1行 ▼' : 'とき方を見る ▼'; nextAct = 'ls-rev'; }
    } else if (sl.t === 'q') {
      h += '<div class="ls-exq">' + (ls.ok ? GL(sl.q) : GLQ(sl.q, sl.o[sl.a], sl.o)) + '</div><div class="ls-opts">';
      if (!ls.ord || ls.ordI !== ls.i) { ls.ord = sl.o.map(function (_, j) { return j; }); for (var oi = ls.ord.length - 1; oi > 0; oi--) { var oj = Math.floor(Math.random() * (oi + 1)), ot = ls.ord[oi]; ls.ord[oi] = ls.ord[oj]; ls.ord[oj] = ot; } ls.ordI = ls.i; } // 正解がいつも同じ場所にならないように
      ls.ord.forEach(function (j) { var o = sl.o[j]; var wrong = ls.pick.indexOf(j) >= 0 && j !== sl.a, right = ls.ok && j === sl.a; h += '<button class="ls-opt' + (wrong ? ' wrong' : '') + (right ? ' right' : '') + '" data-act="ls-pick" data-v="' + j + '"' + (ls.ok || wrong ? ' disabled' : '') + '>' + o + '</button>'; });
      h += '</div>';
      if (ls.ok) h += '<p class="ls-why"><b>○ せいかい！</b> ' + GL(sl.why) + '</p>';
      else if (ls.pick.length) h += '<p class="ls-why ng">おしい！ もう1回えらんでみよう</p>';
      canNext = ls.ok;
      if (!ls.ok) nextLab = '↑ 答えをえらんでね';
    } else if (sl.t === 'trap') {
      h += '<div class="ls-ng"><b>✕</b> ' + GL(sl.ng) + '</div><div class="ls-ok"><b>○</b> ' + GL(sl.ok) + '</div>' + (sl.b ? '<p class="ls-b">' + GL(sl.b) + '</p>' : '');
    } else if (sl.t === 'cards') {
      if (!ls.cards) { ls.cards = []; var seen = {}; for (var c = 0; ls.cards.length < (sl.n || 5) && c < 60; c++) { var pq = Drill.make(ls.id); if (!seen[pq.q]) { seen[pq.q] = 1; ls.cards.push(pq); } } }
      var cd = ls.cards[ls.card];
      h += '<p class="small" style="text-align:center">カード ' + (ls.card + 1) + ' / ' + ls.cards.length + '</p><div class="ls-flash"><div class="ls-exq">' + (cd.type === 'choice' && !ls.flip ? GLQ(cd.q, cd.a, cd.choices) : GL(cd.q)) + '</div>' + sayBtns(enOf(cd, ls.flip));
      if (cd.type === 'choice' && cd.choices) { h += '<div class="ls-opts ls-cardopts">'; cd.choices.forEach(function (c, ci) { var R = ls.flip && c === cd.a, W = ls.flip && c === ls.cpick && c !== cd.a; h += '<button class="ls-opt' + (R ? ' right' : W ? ' wrong' : '') + '" data-act="ls-cpick" data-v="' + ci + '"' + (ls.flip ? ' disabled' : '') + '>' + (R ? '○ ' : W ? '× ' : '') + c + '</button>'; }); h += '</div>'; if (ls.flip && ls.cpick != null) h += '<p class="ls-why' + (ls.cpick === cd.a ? '"><b>○ せいかい！</b>' : ' ng">おしい！ 答えは ○ のほう') + '</p>'; } // 4択はカードにも選択肢を出す（考えてから答えを見る）
      if (ls.flip) h += '<p class="ls-ans">' + (cd.type === 'choice' ? esc(cd.a) : ansHTML(cd)) + (cd.unit ? ' ' + cd.unit : '') + '</p><p class="ls-b small">' + (cd.steps[0] || '') + '</p>';
      h += '</div>';
      if (!ls.flip) { nextLab = cd.type === 'choice' ? 'わからない（答えを見る）' : '答えを見る'; nextAct = 'ls-flip'; }
      else if (ls.card + 1 < ls.cards.length) { nextLab = 'つぎのカード ▶'; nextAct = 'ls-card'; }
    }
    h += '</div><button class="st-open ls-help-btn" data-act="ls-help">🤔 ここがわからない</button></section><div class="dr-dock">' + (nextLab ? '<button class="btn big" data-act="' + nextAct + '"' + (canNext ? '' : ' disabled') + '>' + nextLab + '</button>' : '');
    var lsBk = ls.i || ((sl.t === 'chat' || sl.t === 'scene' || sl.t === 'learn') && (ls.rev || 1) > 1);
    h += '<div class="dr-act" style="margin-top:8px;grid-template-columns:' + (lsBk && !ls.auto ? '1fr 1fr' : '1fr') + '">' + (ls.i || ((sl.t === 'chat' || sl.t === 'scene' || sl.t === 'learn') && (ls.rev || 1) > 1) ? '<button class="btn sub" data-act="ls-back">◀ 1つ前の説明</button>' : '') + (ls.auto ? '' : '<button class="btn sub" data-act="ls-end">授業をとじる</button>') + '</div></div>';
    return h;
  }
  function lessonAct(act, v) {
    var ls = dr.lesson, def = Lessons.L[ls.id], SL = lsSlides(ls), sl = SL[ls.i];
    if (act === 'ls-pc' || act === 'ls-pcnext' || act === 'ls-pcgo' || act === 'ls-pcback') {
      var pc = ls.pc;
      if (act === 'ls-pc' && pc.pick === null) { var q0 = pc.qs[pc.i]; pc.pick = Number(v); var okp = pc.pick === q0.a; pc.res[pc.i] = okp; if (window.Brain) Brain.record(S, q0.u, okp, { date: todayStr(), kind: 'd' }); save(); beep(okp ? [784, 1047] : [523, 494]); }
      else if (act === 'ls-pcnext') { if (pc.i + 1 < pc.qs.length) { pc.i++; pc.pick = null; } else pc.done = true; }
      else if (act === 'ls-pcgo') { pc.gone = true; }
      else if (act === 'ls-pcback') { dr.lesson = null; var back = v; if ((Drill.G[back].subj || 'math') === 'math') { dr = null; startMatch(back); } else startDrill([back]); screen.scrollTop = 0; return; }
      render(); screen.scrollTop = 0; return;
    }
    if (/^ls-h/.test(act)) {
      var hp = ls.help;
      if (act === 'ls-help') lsHelpOpen(ls);
      else if (!hp) return;
      else if (act === 'ls-hclose') ls.help = null;
      else if (act === 'ls-hrep') { ls.help = null; ls.rev = (sl.t === 'chat' || sl.t === 'scene' || sl.t === 'learn') ? 1 : 0; }
      else if (act === 'ls-hmenu') { hp.v = 'menu'; }
      else if (act === 'ls-hpt') { hp.v = 'pt'; hp.k = v; hp.i = 0; hp.steps = stPt(hp.p, v).teach(stV(hp.p)); S.lsHelp = S.lsHelp || []; S.lsHelp.push({ d: todayStr(), u: ls.id, k: v }); if (S.lsHelp.length > 200) S.lsHelp = S.lsHelp.slice(-200); save(); }
      else if (act === 'ls-hgo') { hp.ph = 'q'; hp.qi = 0; hp.stack = [hShuf(hp.g.qs[0])]; hp.pick = null; }
      else if (act === 'ls-hans') { if (hp.pick != null) return; hp.pick = Number(v); var cq = hp.stack[hp.stack.length - 1]; if (hp.pick === cq.a) beep([784, 1047]); else beep([523, 494]); render(); return; }
      else if (act === 'ls-heasy') { var eq0 = hp.stack[hp.stack.length - 1]; hp.stack.push(hShuf(eq0.easy)); hp.pick = null; }
      else if (act === 'ls-hnext') { hp.pick = null; if (hp.stack.length > 1) hp.stack.pop(); else { hp.qi++; if (hp.qi < hp.g.qs.length) hp.stack = [hShuf(hp.g.qs[hp.qi])]; else hp.ph = 'done'; } }
      else if (act === 'ls-hstep') hp.i++;
      else if (act === 'ls-hprev') hp.i = Math.max(0, hp.i - 1);
      beep([660]); render(); screen.scrollTop = 0; return;
    }
    if (act === 'ls-rev') { ls.rev = (sl.t === 'chat' || sl.t === 'scene' || sl.t === 'learn') ? Math.max(1, ls.rev || 1) + 1 : ls.rev + 1; beep([660]); }
    else if (act === 'ls-next') { ls.i++; ls.rev = 0; ls.gp = null; ls.more = false; ls.pick = []; ls.ok = false; ls.card = 0; ls.flip = false; ls.cpick = null; ls.cards = null; beep([523]); }
    else if (act === 'ls-back' && (sl.t === 'chat' || sl.t === 'scene' || sl.t === 'learn') && (ls.rev || 1) > 1) { ls.rev = (ls.rev || 1) - 1; ls.help = null; } // v83：同じページの中なら、1つ前の説明（1つ前の図）にもどる
    else if (act === 'ls-back') { ls.i = Math.max(0, ls.i - 1); var pv = SL[ls.i] || {}; ls.rev = pv.t === 'scene' ? pv.steps.length : pv.t === 'chat' ? pv.lines.length : pv.t === 'learn' ? (pv.to - pv.from) : 0; ls.help = null; ls.gp = null; ls.more = false; ls.pick = []; ls.ok = false; ls.card = 0; ls.flip = false; ls.cpick = null; ls.cards = null; }
    else if (act === 'ls-pick') { var j = Number(v); if (ls.ok || ls.pick.indexOf(j) >= 0) return; ls.pick.push(j); if (j === sl.a) { ls.ok = true; beep([784, 1047]); } else beep([523, 494]); }
    else if (act === 'ls-flip') { ls.flip = true; beep([660]); }
    else if (act === 'ls-gpick') { if (ls.gp != null) return; ls.gp = Number(v); if (ls.gp === sl.a) beep([784, 1047]); else beep([523, 494]); }
    else if (act === 'ls-more') { ls.more = true; ls.card = 0; ls.flip = false; ls.cards = null; beep([660]); }
    else if (act === 'ls-cpick') { var cd0 = ls.cards[ls.card]; if (ls.flip) return; ls.cpick = cd0.choices[Number(v)]; ls.flip = true; if (ls.cpick === cd0.a) beep([784, 1047]); else beep([523, 494]); }
    else if (act === 'ls-card') { ls.card++; ls.flip = false; ls.cpick = null; }
    else if (act === 'ls-end') { if (def.all && factUnit(ls.id) && ls.i === SL.length - 1) { S.taught = S.taught || {}; S.taught[ls.id] = Drill.G[ls.id].items.length; } if (dr.ids && dr.ids.length === 1 && dr.ids[0] === ls.id && factUnit(ls.id) && !dr.mode && dr.i === 0) dr.probs = Drill.set(dr.ids, DR_N); /* 教えた内容から5問を作り直す */ S.lessons = S.lessons || {}; if (ls.i === SL.length - 1 || S.lessons[ls.id]) S.lessons[ls.id] = todayStr(); else S.lessons[ls.id] = S.lessons[ls.id] || ''; save(); dr.lesson = null; if (ls.i === SL.length - 1 && dr.mode === 'match' && !dr.league && dr.phase === 'pre') matchBegin(0); }
    render(); screen.scrollTop = 0;
  }
  window.__lesson = function () { return dr && dr.lesson ? { id: dr.lesson.id, i: dr.lesson.i, n: lsSlides(dr.lesson).length, t: lsSlides(dr.lesson)[dr.lesson.i].t, r: dr.lesson.rev } : null; }; // 確認用

  // まちがえたら「いっしょにとく」：とき方を1行ずつ出し、計算の行は答えの数を自分で入れる
  // v82：「4割 = 40%、2分 = 2%」の「、」が小数点やコンマに見えないよう、式と式の間は改行する（表示だけ）
  function gBrk(t) { return String(t).replace(/([0-9%²³）)])、\s*(?=[^<、]*[=＝→])/g, '$1<br>'); }
  function blankOf(st) {
    var m = /^([\s\S]*=\s*)(−?\d+(?:\.\d+)?)([^<=]*)$/.exec(st);
    if (!m || /[<\d×÷+−]/.test(m[3]) || !/\d/.test(m[1])) return null;
    return { pre: m[1], val: m[2], post: m[3] };
  }
  function guideHTML(p) {
    var g = dr.guide || (dr.guide = { k: 0, inp: '', miss: 0, done: [] }), h = '<div class="dr-steps sol guide">';
    p.steps.forEach(function (st, j) {
      if (j > g.k) return;
      var bl = blankOf(st), cur = j === g.k && g.k < p.steps.length;
      if (cur && bl && !g.done[j] && !g.demo) h += '<p class="g-now"><span class="pix" style="font-size:8px">' + (j + 1) + '</span> ' + gBrk(bl.pre) + '<b class="g-box">' + (g.inp ? esc(g.inp) : '？') + '</b>' + bl.post + '</p>';
      else h += '<p' + (cur ? ' class="g-now"' : '') + '><span class="pix" style="font-size:8px">' + (j + 1) + '</span> ' + gBrk(GL(st)) + (g.done[j] === 'ok' ? ' <b style="color:var(--green)">○</b>' : '') + '</p>';
    });
    h += '</div>';
    if (g.k < p.steps.length) {
      var bl2 = blankOf(p.steps[g.k]);
      if (bl2 && !g.done[g.k] && !g.demo) {
        if (g.miss) h += '<p class="small g-miss" style="text-align:center">もう少し！ 計算しなおしてみよう（' + (g.miss >= 2 ? '答えは ' + esc(bl2.val) + '。入れてみよう' : 'ゆっくりでOK') + '）</p>';
        else h += '<p class="small g-miss" style="text-align:center">？に入る数を入れよう</p>';
        h += '<div class="dr-dock"><div class="dkeys gkeys">';
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', '.', '⌫', 'OK'].forEach(function (k) { h += '<button class="dk' + (k === 'OK' ? ' dk-ok' : '') + '" data-act="gk" data-v="' + k + '">' + k + '</button>'; });
        h += '</div></div>';
      } else h += '<button class="btn" data-act="g-next">' + (g.k + 1 < p.steps.length ? 'なるほど → つぎ' : 'なるほど → 答えを見る') + '</button>';
      return h;
    }
    if (g.demo) return h + '<p style="text-align:center">答え：<b>' + ansHTML(p) + '</b>' + (p.unit ? ' ' + p.unit : '') + '</p><div class="dr-dock"><button class="btn big" data-act="dr-next">わかった！ つぎは いっしょに ▶</button></div>';
    if (g.assist && !dr.retry) return h + '<p class="dr-judge ok goal">GOAL! ナイスアシスト</p><p style="text-align:center">答え：<b>' + ansHTML(p) + '</b>' + (p.unit ? ' ' + p.unit : '') + '</p><div class="dr-dock"><button class="btn big" data-act="dr-next">つぎは 自分でシュート ▶</button></div>';
    h += '<p style="text-align:center">正しい答え：<b>' + (p.type === 'choice' ? esc(p.a) : ansHTML(p)) + '</b>' + (p.unit ? ' ' + p.unit : '') + (p.type !== 'choice' && dr.my ? '<br><span class="small">（きみの答え：' + esc(dr.my.replace(/-/g, '−')) + '）</span>' : '') + '</p>';
    if (window.Lessons && Lessons.has(p.id) && dr.mode !== 'test' && !dr.league) h += '<button class="ls-open-btn" data-act="ls-open" data-v="' + p.id + '">📖 授業を見なおす</button>';
    h += '<div class="dr-dock"><button class="btn big" data-act="dr-retry">わかった！ 数字をかえてもう1問</button>';
    h += '<button class="btn sub" style="margin-top:8px;width:100%" data-act="dr-next">' + (dr.i + 1 < dr.probs.length ? 'つぎの問題へ' : 'けっかへ') + '</button></div>';
    return h;
  }
  function alertFr() { var el = document.querySelector('.frans'); if (el) { el.classList.add('shake'); setTimeout(function () { el.classList.remove('shake'); }, 500); } var n = document.querySelector('.frans + .small'); if (n) n.textContent = '帯分数は、分子を分母より小さくしてね'; }
  function ansHTML(p) { // 正しい答えの見せ方（分数は上下の形、仮分数は帯分数も）
    if (p.type !== 'frac' || p.a.indexOf('/') < 0) return esc(p.a.replace(/-/g, '−'));
    var q = p.a.split('/'), n = Number(q[0]), d = Number(q[1]);
    var h = '<span class="fr"><b>' + n + '</b><b>' + d + '</b></span>';
    if (n > d) h += '（帯分数なら ' + Math.floor(n / d) + '<span class="fr"><b>' + (n % d) + '</b><b>' + d + '</b></span>）';
    return h;
  }
  function frInput() { // 箱の中身 → 答えの文字（帯分数は仮分数にして判定）
    var f = dr.fr, w = f.w ? Number(f.w) : 0;
    if (!f.n && !f.d) return f.w;
    if (f.n && !f.d && !f.w) return f.n; // 整数の答えを分子の箱に入れたとき
    if (!f.n || !f.d) return '';
    var n = Number(f.n), d = Number(f.d);
    if (f.w && n >= d) return 'x'; // 帯分数の分数部分は、分子が分母より小さい
    return (w * d + n) + '/' + d;
  }
  // どこでも計算メモ：算数の画面（準備チェック・授業・お手本・いっしょに・自分で）なら、右下の「✎ メモ」でいつでも指で書ける。
  // 問題は上に見えたまま、下半分にメモが出る。問題や授業のページが変わると、メモは白紙にもどる。
  var memoKey = '', memoS = [], memoOpen = false;
  function memoCtx() {
    if (tab !== 'drillplay' || !dr || dr.memo || dr.done) return '';
    var id = dr.lesson ? dr.lesson.id : ((dr.cur || dr.probs[dr.i] || {}).u || dr.ids && dr.ids[0]);
    if (dr.lesson && dr.lesson.pc && !dr.lesson.pc.done && !dr.lesson.pc.gone) { var q = dr.lesson.pc.qs[dr.lesson.pc.i]; id = q && q.u || id; }
    var G = id && Drill.G[id]; if (!G || (G.subj || 'math') !== 'math') return '';
    if (dr.i >= dr.probs.length && !dr.lesson) return '';
    return dr.lesson ? 'L' + dr.lesson.id + ':' + dr.lesson.i + ':' + (dr.lesson.pc && !dr.lesson.pc.done ? dr.lesson.pc.i : '') + ':' + (dr.lesson.card || 0) : 'Q' + dr.i;
  }
  // v80：「いっしょにとこう」で数を入れる［？］が、下の数字キーや計算メモのボタンにかくれないように、見える所までずらす
  function boxIntoView() {
    var b = screen.querySelector('.g-box'), dk = screen.querySelector('.dr-dock'); if (!b) return;
    var ms = screen.querySelector('.g-miss'); // まちがえたときの一言も、計算メモのボタンの上に見えるように
    var r = (ms || b).getBoundingClientRect(), lim = window.innerHeight - (dk ? dk.offsetHeight : 0) - 66;
    if (r.bottom > lim) screen.scrollTop += r.bottom - lim; else if (r.top < 60) screen.scrollTop -= 60 - r.top;
  }
  function memoFab() {
    var k = memoCtx(), fab = document.getElementById('memo-fab'), sh = document.getElementById('memo-sheet');
    if (!k) { if (fab) fab.hidden = true; if (sh) sh.hidden = true; memoOpen = false; return; }
    if (k !== memoKey) { memoKey = k; memoS = []; }
    if (!fab) { fab = document.createElement('button'); fab.id = 'memo-fab'; fab.type = 'button'; document.body.appendChild(fab); fab.addEventListener('click', function () { memoOpen = !memoOpen; memoFab(); }); }
    fab.hidden = false; fab.textContent = memoOpen ? '✕ メモをとじる' : '✎ 計算メモ' + (memoS.length ? '＊' : '');
    fab.classList.toggle('open', memoOpen);
    var dk = screen.querySelector('.dr-dock'); fab.style.bottom = memoOpen ? '' : ((dk ? dk.offsetHeight : 0) + 10) + 'px';
    if (!sh) {
      sh = document.createElement('div'); sh.id = 'memo-sheet';
      sh.innerHTML = '<canvas aria-label="計算メモ"></canvas><div class="ms-bar"><button class="btn sub" type="button" data-ms="undo">1つもどす</button><button class="btn sub" type="button" data-ms="clear">ぜんぶ消す</button></div>';
      document.body.appendChild(sh);
      sh.addEventListener('click', function (e) { var b = e.target.closest('[data-ms]'); if (!b) return; if (b.dataset.ms === 'undo') memoS.pop(); else memoS = []; memoDraw(); memoFab(); });
      var cv = sh.querySelector('canvas'), cur = null;
      var pt = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
      cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [pt(e)]; memoS.push(cur); memoDraw(); });
      cv.addEventListener('pointermove', function (e) { if (!cur) return; e.preventDefault(); cur.push(pt(e)); memoDraw(); });
      ['pointerup', 'pointercancel'].forEach(function (ev) { cv.addEventListener(ev, function () { if (cur) { cur = null; fab.textContent = '✕ メモをとじる'; } }); });
    }
    sh.hidden = !memoOpen;
    if (memoOpen) memoDraw();
  }
  function memoDraw() {
    var sh = document.getElementById('memo-sheet'); if (!sh || sh.hidden) return;
    var cv = sh.querySelector('canvas'), r = cv.getBoundingClientRect(), W = Math.round(r.width * 2), H = Math.round(r.height * 2);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var cx = cv.getContext('2d'); cx.clearRect(0, 0, W, H);
    cx.lineWidth = 6; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#F4EDD8';
    memoS.forEach(function (st) { cx.beginPath(); st.forEach(function (q, i) { if (i) cx.lineTo(q[0], q[1]); else cx.moveTo(q[0], q[1]); }); if (st.length === 1) cx.lineTo(st[0][0] + 0.1, st[0][1]); cx.stroke(); });
  }
  // 計算メモ：指で書いた線をおぼえておき、画面をかきなおしても消えないようにする
  function mountScratch() {
    var cv = document.getElementById('scratch'); if (!cv || !dr) return;
    var rr = cv.getBoundingClientRect(); cv.width = Math.round(rr.width * 2); cv.height = Math.round(rr.height * 2);
    var cx = cv.getContext('2d'), drawing = null;
    cx.lineWidth = 6; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#F4EDD8';
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    function line(st) { cx.beginPath(); st.forEach(function (q, i) { if (i) cx.lineTo(q[0], q[1]); else cx.moveTo(q[0], q[1]); }); if (st.length === 1) cx.lineTo(st[0][0] + 0.1, st[0][1]); cx.stroke(); }
    dr.strokes.forEach(line);
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); drawing = [pt(e)]; dr.strokes.push(drawing); line(drawing); });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; e.preventDefault(); var q = pt(e), last = drawing[drawing.length - 1]; drawing.push(q); cx.beginPath(); cx.moveTo(last[0], last[1]); cx.lineTo(q[0], q[1]); cx.stroke(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = null; }); });
  }
  function drillDone() { // 記録する
    var sc = dr.ok.filter(Boolean).length, t = todayStr(), r = dayRec(t);
    if (!dr.task) { // 特訓：やった分だけEXP。にがて・はじめての種類 +1、4問以上正解 +1
      var stx = S.drill || {}, weakOrNew = dr.ids.some(function (id) { var x = stx[id]; return !x || (x.last && x.last.length && x.last[x.last.length - 1] <= 3); });
      var before = levelNow();
      dr.gain = { base: 1, weak: weakOrNew ? 1 : 0, good: sc >= 4 ? 1 : 0 };
      r.tk = (r.tk || 0) + dr.gain.base + dr.gain.weak + dr.gain.good; r.tkN = (r.tkN || 0) + 1;
      var after = levelNow();
      if (after > before && after > (S.seenLevel || 1)) { S.seenLevel = after; dr.lvUp = after; }
    }
    r.drillQ = (r.drillQ || 0) + dr.probs.length; r.drillOk = (r.drillOk || 0) + sc;
    S.drill = S.drill || {};
    dr.ids.forEach(function (id) {
      var st = S.drill[id] || { n: 0, best: 0, last: [] };
      st.n++; st.best = Math.max(st.best, sc); st.last = st.last.concat([sc]).slice(-10); st.date = t; S.drill[id] = st;
    });
    save();
  }
  // ===== 実力テスト（月に1回・教科ごと・前回の自分とくらべる） =====
  var JT = { math: 15, jp: 7, en: 7, sci: 7, soc: 7 }; // 制限時間（分）、どれも10問×10点
  var JT_NAME = { math: '算数', jp: '国語', en: '英語', sci: '理科', soc: '社会' };
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function jtIds(subj) {
    var g = {}; Drill.GROUPS.forEach(function (x) { if ((x.subj || 'math') === subj) g[x.name] = okIds(x.ids); });
    if (subj === 'math') {
      var el = shuf(g['小学校']);
      return S.mode === 'junior' ? shuf(g['中1'].concat(el.slice(0, 4))) : el.slice(0, 10);
    }
    var all = []; Object.keys(g).forEach(function (k) { all = all.concat(g[k]); });
    var out = []; while (out.length < 10) out = out.concat(shuf(all));
    return shuf(out.slice(0, 10));
  }
  function jtList(subj) { return (S.jt || []).filter(function (x) { return x.subj === subj; }); }
  function jtThisMonth(subj) { var m = todayStr().slice(0, 7); return jtList(subj).filter(function (x) { return x.date.slice(0, 7) === m; })[0] || null; }
  function jtDue() { return window.Drill ? Object.keys(JT).filter(function (k) { return !jtThisMonth(k); }) : []; }
  function startTest(subj) {
    var ids = jtIds(subj), probs = [], seen = {};
    window.__noLimit = true;
    ids.forEach(function (id) { var p; for (var i = 0; i < 30; i++) { p = Drill.make(id); if (!seen[p.q]) break; } seen[p.q] = 1; probs.push(p); });
    window.__noLimit = false;
    dr = { mode: 'test', subj: subj, ids: ids, probs: probs, i: 0, input: '', fr: { w: '', n: '', d: '', f: 'n' }, strokes: [], ok: [], ans: [], phase: 'q', steps: 0, hint: false, msg: '', task: null, cur: null, retry: 0, last: false, my: '', rev: 0, revOk: 0, t0: Date.now(), end: Date.now() + JT[subj] * 60000 };
    goTab('drillplay');
  }
  function startDiag(subj) { // 学力しんだん：まだはかっていない単元を、学年の低い順に1問ずつ（時間制限なし）
    var ids = Brain.diagIds(S, subj, todayStr(), 10), probs = [], seen = {};
    window.__noLimit = true;
    ids.forEach(function (id) { var p; for (var i = 0; i < 30; i++) { p = Drill.make(id); if (!seen[p.q]) break; } seen[p.q] = 1; probs.push(p); });
    window.__noLimit = false;
    dr = { mode: 'test', diag: true, subj: subj, ids: ids, probs: probs, i: 0, input: '', fr: { w: '', n: '', d: '', f: 'n' }, strokes: [], ok: [], ans: [], phase: 'q', steps: 0, hint: false, msg: '', task: null, cur: null, retry: 0, last: false, my: '', rev: 0, revOk: 0, t0: Date.now(), end: Date.now() + 864e5 };
    goTab('drillplay');
  }
  function jtLeft() { return dr && dr.mode === 'test' ? Math.max(0, Math.ceil((dr.end - Date.now()) / 1000)) : 0; }
  function mmss(sec) { return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  function jtNext() { // テスト中は答えたらすぐ次へ（答え合わせは最後）
    dr.i++; dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.strokes = []; dr.msg = '';
    if (dr.i >= dr.probs.length) jtFinish(); else dr.phase = 'q';
    screen.scrollTop = 0; render();
  }
  function jtFinish() {
    while (dr.ok.length < dr.probs.length) { dr.ok.push(false); dr.ans.push(''); } // 時間切れの問題は×
    if (dr.diag) { dr.phase = 'end'; dr.score = dr.ok.filter(Boolean).length * 10; var rd = dayRec(todayStr()); if (dr.ans.filter(function (x) { return x !== ''; }).length >= 5) { rd.tk = (rd.tk || 0) + 2; dr.gain3 = true; } save(); beep([523, 659, 784]); return; }
    dr.phase = 'end';
    var sc = dr.ok.filter(Boolean).length * 10, t = todayStr(), prev = jtList(dr.subj).slice(-1)[0] || null, r = dayRec(t), before = levelNow();
    dr.prev = prev; dr.score = sc;
    S.jt = (S.jt || []).concat([{ date: t, subj: dr.subj, score: sc, ids: dr.ids, ok: dr.ok, sec: Math.round((Date.now() - dr.t0) / 1000) }]);
    var answered = dr.ans.filter(function (x) { return x !== ''; }).length;
    dr.gain3 = answered >= 5; if (dr.gain3) r.tk = (r.tk || 0) + 3; // 5問以上答えたら +3 EXP（ぜんぶとばしはなし）
    var after = levelNow();
    if (after > before && after > (S.seenLevel || 1)) { S.seenLevel = after; setTimeout(function () { openPop(lvBanner(after) + '<div class="win98"><div class="body"><span style="font-size:17px">実力テストでレベルアップ！</span><span class="okbtn">[ OK ]</span></div></div>', [523, 659, 784, 1047, 1319, 1568]); }, 300); }
    save(); beep([523, 659, 784]);
  }
  function jtEndHTML() {
    var h = '<h1 class="title-banner" style="background:' + (dr.diag ? '#004D98' : '#A50044') + '">' + (dr.diag ? '学力しんだん ' : '実力テスト ') + JT_NAME[dr.subj] + '</h1>';
    if (dr.diag) h += '<section class="panel"><p style="text-align:center;font-size:18px">' + dr.ok.filter(Boolean).length + ' / ' + dr.probs.length + ' 問 正解</p><p class="note">しんだんの結果を学力マップに入れたよ。まちがえた単元は、道筋の「やる順番」に入る。</p><button class="btn big" data-act="brain">📊 学力マップを見る</button></section>';
    h += '<section class="panel dr-end">' + (dr.diag ? '' : '<p class="pix" style="font-size:30px;color:var(--gold);text-align:center">' + dr.score + '<small style="font-size:14px"> / 100</small></p>');
    if (dr.diag) {} else if (dr.prev) { var df = dr.score - dr.prev.score;
      h += '<p style="text-align:center;font-size:18px">' + (df > 0 ? '前回より <b style="color:var(--green)">+' + df + '点</b>！ 力がついてる！' : df === 0 ? '前回と同じ点。キープできた！' : '前回より ' + (-df) + '点ダウン。まちがえた所を特訓すれば取りもどせる！') + '</p><p class="small" style="text-align:center">前回 ' + dr.prev.score + '点（' + dr.prev.date.slice(5).replace('-', '/') + '）</p>'; }
    else h += '<p style="text-align:center;font-size:18px">1回目の記録！ 来月のテストでくらべよう</p>';
    var ex = dr.diag ? 2 : 3;
    h += (dr.gain3 ? '<p class="pix" style="text-align:center;color:var(--green);font-size:14px">+' + ex + ' EXP</p>' : '<p class="small" style="text-align:center">5問以上答えると +' + ex + ' EXP</p>') + '</section>';
    h += '<section class="panel"><h2>答え合わせ</h2>';
    dr.probs.forEach(function (p, j) {
      var ok = dr.ok[j];
      h += '<div class="jt-row' + (ok ? '' : ' ng') + '"><div class="row"><span><b class="jt-mark">' + (ok ? '○' : '×') + '</b> Q' + (j + 1) + '　' + esc(Drill.name(p.id)) + '</span></div>';
      if (!ok) {
        h += '<div class="jt-q">' + p.q + '</div><p>きみの答え：' + (dr.ans[j] ? esc(String(dr.ans[j]).replace(/-/g, '−')) : '（なし）') + '　正しい答え：<b style="color:var(--gold)">' + ansHTML(p) + (p.unit ? ' ' + p.unit : '') + '</b></p>';
        if (p.steps && p.steps.length) h += '<details class="jt-steps"><summary>とき方を見る</summary>' + p.steps.map(function (st, k) { return '<p><span class="pix" style="font-size:8px">' + (k + 1) + '</span> ' + st + '</p>'; }).join('') + '</details>';
      }
      h += '</div>';
    });
    h += '</section>';
    var wrong = []; dr.probs.forEach(function (p, j) { if (!dr.ok[j] && wrong.indexOf(p.id) < 0) wrong.push(p.id); });
    if (wrong.length) h += '<p class="note">まちがえた種類は「にがて」として特訓と、きょうの5問に入るよ。</p><button class="btn" data-act="jt-fix" data-v="' + wrong.join(',') + '">まちがえた種類をすぐ特訓</button>';
    return h + '<button class="btn sub" data-act="drill">もどる</button>';
  }
  function jtMenuHTML() {
    var h = '<section class="panel jt-menu"><div class="row"><h2>実力テスト<span class="pix" style="font-size:9px;color:var(--muted)"> MONTHLY</span></h2><span class="small">月に1回・10問</span></div><div class="jt-grid">';
    Object.keys(JT).forEach(function (k) {
      var cur = jtThisMonth(k), last = jtList(k).filter(function (x) { return x !== cur; }).slice(-1)[0];
      h += '<button class="jt-btn' + (cur ? ' done' : '') + '" data-act="jt-start" data-v="' + k + '"' + (cur ? ' disabled' : '') + ' style="border-color:' + SUBJ_COLOR[JT_NAME[k]] + '"><b>' + JT_NAME[k] + '</b><span>' + (cur ? cur.score + '点' : JT[k] + '分') + '</span><span class="small">' + (cur ? '今月はOK' : last ? '前回 ' + last.score + '点' : 'まだ') + '</span></button>';
    });
    return h + '</div><p class="small" style="margin:6px 0 0">時間内に10問。答え合わせは最後。前回の自分とくらべよう</p></section>';
  }
  // テストでまちがえた種類（あとで特訓4問以上正解したら外れる）
  function testWeak() {
    var w = {}, dst = S.drill || {};
    (S.jt || []).forEach(function (x) { x.ids.forEach(function (id, j) { if (!x.ok[j]) w[id] = x.date; else delete w[id]; }); });
    (S.moshi || []).forEach(function (x) { (x.wrong || []).forEach(function (id) { w[id] = x.date; }); });
    Object.keys(w).forEach(function (id) { var st = dst[id]; if (!Drill.G[id] || (st && st.date > w[id] && st.last[st.last.length - 1] >= 4)) delete w[id]; });
    return w;
  }
  var drSubj = 'math';
  setInterval(function () {
    if (!dr || dr.mode !== 'test' || dr.diag || dr.phase !== 'q' || tab !== 'drillplay') return;
    var left = jtLeft(), el = document.querySelector('.jt-tm');
    if (el) { el.textContent = mmss(left); el.classList.toggle('hurry', left <= 60); }
    if (left <= 0) { jtFinish(); render(); }
  }, 1000);
  function drillMenuHTML() {
    var tr = S.days[todayStr()] || {}, li = lvInfo(totalXP()), mnr = nextReward(), pct = Math.round(li.into / li.need * 100);
    var h = '<header class="pg-head"><h1>特訓</h1><span class="lv-chip pix">LV ' + li.level + '</span></header>';
    h += '<section class="xp-card"><div class="row"><span>つぎのレベルまで <b>' + (li.need - li.into) + '</b> EXP</span><span class="small">今日 +' + (tr.tk || 0) + '</span></div><div class="xpbar"><i style="width:' + pct + '%"></i></div>';
    h += '</section>' + rewardCardHTML(true) + brainCardHTML();
    // おまかせ：いちばん大事な種類をアプリが選ぶ
    var om = omakase();
    h += '<button class="omakase" data-act="dr-start" data-v="' + om.id + '"><span class="om-l"><span class="pix">AUTO</span><b>おまかせ特訓</b><span class="small">' + esc(Drill.name(om.id)) + '（' + om.why + '）</span></span><span class="om-go">5問 ▶</span></button>';
    h += '<button class="ls-open-btn" data-act="dict">📕 ことばじてん</button>';
    h += '<p class="note" style="margin:6px 0">特訓は自主練。お手本・ヒントつきで、まちがえても大丈夫。うまくなったら「試合」で力だめし！</p>';
    var SUBJS = [['math', '算数'], ['jp', '国語'], ['en', '英語'], ['sci', '理科'], ['soc', '社会']];
    h += '<div class="subj-tabs sticky">';
    SUBJS.forEach(function (x) { h += '<button class="subj-tab' + (drSubj === x[0] ? ' on' : '') + '" data-act="dr-subj" data-v="' + x[0] + '" style="--sc:' + SUBJ_COLOR[x[1]] + '">' + x[1] + '</button>'; });
    h += '</div>';
    var subjOf = function (id) { return Drill.G[id].subj || 'math'; };
    var weakIds = allWeak().filter(function (id) { return subjOf(id) === drSubj; });
    if (weakIds.length) {
      h += '<h2 class="sec-h">にがてから <span class="small">+1 EXP</span></h2><div class="skill-grid">';
      weakIds.forEach(function (id) { h += drillRow(id, true); });
      h += '</div>';
    }
    // v206：学ぶ順番（order.js）どおりに並べ、番号と「次はこれ」を出す
    var ordG = goalNow(), ordT = todayStr(), ordNx = window.Brain ? Brain.next(S, ordG, ordT, drSubj) : null, ordNo = 0, ordSeen = {};
    h += '<p class="note ord-note">上から順に進むと、先に必要なことから学べるよ。<b class="ord-nx">▶ 次はこれ</b> が、いまの順番の場所。<span class="small">（学年は学習指導要領のとおり。同じ学年の中の順番は、先に使う単元が前に来るようにアプリで決めた）</span></p>';
    var ordRow = function (id) { ordSeen[id] = 1; var x = window.Brain ? Brain.mastery(S, id, ordT) : { m: null }; return drillRow(id, false, { n: ++ordNo, next: !!(ordNx && ordNx.id === id), done: x.m !== null && x.m >= (ordG ? ordG.line : 80) }); };
    ((window.ORDER || {})[drSubj] || []).forEach(function (sec) {
      var gids = okIds(sec[1].filter(function (id) { return Drill.G[id]; })); if (!gids.length) return;
      h += '<h2 class="sec-h">' + sec[0] + (sec[0] === '中1' ? '（先取り）' : '') + '</h2><div class="skill-grid">';
      gids.forEach(function (id) { h += ordRow(id); });
      h += '</div>';
    });
    var ordRest = []; Drill.GROUPS.forEach(function (g) { if ((g.subj || 'math') === drSubj) okIds(g.ids).forEach(function (id) { if (!ordSeen[id] && ordRest.indexOf(id) < 0) ordRest.push(id); }); });
    if (ordRest.length) { h += '<h2 class="sec-h">そのほか</h2><div class="skill-grid">'; ordRest.forEach(function (id) { h += ordRow(id); }); h += '</div>'; }
    if (S.mode !== 'junior') h += '<p class="note">中学校の内容（先取り）は、小学生のあいだは出さないよ。パパ用の歯車で「中学生モード」にすると出るよ。</p>';
    h += '<p class="note">1回5問で +1 EXP。にがて・はじめての種類は +1、4問以上正解で +1（最大 +3）。</p>';
    return h;
  }

  // ===== 学力マップ（学力の数値化・目標とのくらべ・道筋） =====
  var SUBJ_JA = { math: '算数', jp: '国語', en: '英語', sci: '理科', soc: '社会' };
  function goalNow() { return window.Brain ? Brain.goalOf(S) : null; }
  function reteach(id) { if (!window.Brain) return false; var x = Brain.mastery(S, id, todayStr()); return x.m !== null && x.conf >= 0.5 && x.m < 45; }
  function mColor(m, req) { return m === null ? '#3A4466' : m >= req ? '#2FBF71' : m >= req - 15 ? '#EDBB00' : '#E5484D'; }
  function brainCardHTML() { // 特訓・きろくの上に出す小さなカード
    if (!window.Brain) return '';
    var g = goalNow(), t = todayStr(), cs = Brain.compare(S, g, t), core = cs.filter(function (c) { return c.core; }), avg = core.length ? Math.round(core.reduce(function (a, c) { return a + c.pct; }, 0) / core.length) : 0;
    var h = '<button class="br-card" data-act="brain"><span class="pix br-tag">MAP</span><span class="br-mid"><b>学力マップ</b><span class="small">' + (g.school ? esc(g.school.name) + '・' : '') + '理解度 ' + g.line + ' に届いた単元</span><span class="br-bar"><i style="width:' + avg + '%"></i></span></span><span class="br-pct pix">' + avg + '%</span></button>';
    return h;
  }
  var brOpen = '', brGoalForm = false;
  function brainHTML() {
    var g = goalNow(), t = todayStr(), cs = Brain.compare(S, g, t), rt = Brain.route(S, g, t);
    var h = '<header class="pg-head"><h1>学力マップ</h1></header>';
    // 目標（パパが決めるライン）と、学校の事実（出典つき）
    h += '<section class="panel br-goal"><p class="small">いまの目標</p><h2 class="br-gname">' + esc(g.name) + '</h2>';
    h += '<p class="small br-days">' + g.dateName + 'まで あと <b>' + (rt.days === null ? '-' : rt.days) + '日</b></p>';
    h += '<p class="note">「' + g.line + '」はパパが決める線です（70・80・90から選べます）。テストの点数や偏差値を予想する数字ではありません。</p>';
    if (g.school) {
      h += '<div class="br-school"><p class="small">あこがれの学校</p><b>' + esc(g.school.name) + '</b>';
      if (g.school.facts.length) { h += '<p class="small" style="margin-top:6px">公式の資料に書いてあること（' + Brain.CHECKED + '）</p><ul class="br-facts">'; g.school.facts.forEach(function (f) { h += '<li>' + esc(f) + '</li>'; }); h += '</ul><p class="small">出典：' + g.school.src.map(function (x) { return '<a href="' + x.url + '" target="_blank" rel="noopener">' + esc(x.label) + '</a>'; }).join('、') + '</p>'; }
      else h += '<p class="small">入試の教科や選び方は、この学校の募集要項で確かめてください。' + (g.school.subjects ? '入試の教科はパパが入力したものです。' : '') + '</p>';
      if (g.school.subjects && g.school.subjects.length < 5) h += '<p class="small">→ 入試の教科（' + g.school.subjects.map(function (k) { return SUBJ_JA[k]; }).join('・') + '）の単元を、道筋の先に並べます。</p>';
      h += '<p class="note"><b>この学校に合格できるかどうかは、このアプリでは判定できません。</b>アプリがはかれるのは、小学校〜中1の内容をどれだけ理解できているかだけです。</p></div>';
    }
    h += '<button class="btn sub" data-act="br-goalform">目標を変える</button>' + (brGoalForm ? goalFormHTML() : '') + '</section>';
    h += realHTML(g);
    // つぎの1手
    var nx = Brain.next(S, g, t);
    if (nx) h += '<button class="omakase" data-act="br-go" data-v="' + nx.id + '"><span class="om-l"><span class="pix">NEXT</span><b>今日の1手：' + esc(Drill.name(nx.id)) + '</b><span class="small">' + esc(nx.why) + '</span></span><span class="om-go">5問 ▶</span></button>';
    // 教科ごと：今の力 と 必要な力
    h += '<h2 class="sec-h">教科ごとの力 <span class="small">いま／必要</span></h2>';
    cs.forEach(function (c) {
      var col = SUBJ_COLOR[SUBJ_JA[c.subj]];
      h += '<section class="panel br-subj' + (c.core ? '' : ' off') + '" style="--sc:' + col + '"><div class="row"><b class="br-sn">' + SUBJ_JA[c.subj] + (c.core ? '' : ' <span class="small">（入試の教科ではない）</span>') + '</b><span class="br-lv">ラインに届いた ' + c.reached + '/' + c.total + '単元</span></div>';
      h += '<div class="br-meter"><i class="now" style="width:' + (c.now || 0) + '%"></i><i class="req" style="left:' + c.req + '%"></i></div>';
      h += '<div class="row small"><span>いま（平均） <b class="br-num">' + (c.now === null ? '−' : c.now) + '</b> ／ ライン <b class="br-num">' + c.req + '</b></span><span><b class="br-num">' + c.pct + '%</b></span></div>';
      h += '<div class="row small"><span>はかった単元 ' + c.cov + '%</span>' + (c.cov < 100 ? '<button class="btn sub br-diag" data-act="diag" data-v="' + c.subj + '">しんだん 10問</button>' : '<button class="btn sub br-diag" data-act="diag" data-v="' + c.subj + '">もう一度はかる</button>') + '</div>';
      h += '<button class="br-open small" data-act="br-open" data-v="' + c.subj + '">' + (brOpen === c.subj ? '▲ 単元をとじる' : '▼ 単元ごとに見る') + '</button>';
      if (brOpen === c.subj) {
        h += '<div class="br-units">';
        Brain.units(c.subj).sort(function (a, b) { return Brain.grade(a) - Brain.grade(b); }).forEach(function (id) {
          var x = Brain.mastery(S, id, t), r = Brain.reqFor(g, id, t);
          h += '<button class="br-u" data-act="br-go" data-v="' + id + '"><i style="background:' + mColor(x.m, r) + '"></i><span class="br-un">' + esc(Drill.name(id)) + '<span class="small"> ' + Brain.gradeName(Brain.grade(id)) + '</span></span><span class="br-um">' + (x.m === null ? 'まだ' : x.m + (x.conf < 0.5 ? '<span class="small">仮</span>' : '')) + '<span class="small">/' + r + '</span></span></button>';
        });
        h += '</div><p class="small">緑＝目標クリア　黄＝あと少し　赤＝これから　灰＝まだはかっていない　「仮」＝まだ答えが少なく、変わりやすい数字</p>';
      }
      h += '</section>';
    });
    // 道筋
    h += '<section class="panel br-route"><h2>ラインまでの道筋</h2>';
    if (!rt.steps.length) h += '<p>いまの関門の単元は、ぜんぶクリア！ 復習で力をキープしよう。</p>';
    else {
      h += '<p>ラインに届いていない単元：<b>' + rt.steps.length + '単元</b></p><p class="small">ならべ方（アプリのルール）：' + (g.school && g.school.subjects && g.school.subjects.length < 5 ? '入試の教科が先 → ' : '') + 'はかった単元が先 → 学年の低い順 → その単元の前に習う単元が先。</p><ol class="br-steps">';
      rt.steps.slice(0, 8).forEach(function (st) { h += '<li><button class="br-step" data-act="br-go" data-v="' + st.id + '"><span>' + esc(st.name) + ' <span class="small">' + SUBJ_JA[st.subj] + '・' + Brain.gradeName(st.g) + '</span></span><span class="small">' + (st.m === null ? 'まだ' : st.m + '→' + st.req) + '</span></button></li>'; });
      h += '</ol>' + (rt.steps.length > 8 ? '<p class="small">ほか ' + (rt.steps.length - 8) + '単元</p>' : '');
    }
    h += '</section>';
    h += '<section class="panel"><h2>この数字について</h2><p class="small">・「いま」は、このアプリの問題に<b>最初に答えたときの正解・不正解</b>だけから出した、アプリの中の理解度（0〜100）です。</p><p class="small">・計算のきまり（アプリで決めたもの）：正解=1、ヒントを見て正解=0.6、不正解=0。新しい答えほど重く数えます。答えが少ないうちは「仮」と出ます。しばらく練習しないと少しずつ下がります。</p><p class="small">・この数字が学校のテストの点数とどれくらい合うかは、まだ確かめていません。テストの点数や偏差値の予想には使えません。</p><p class="small">・はかれるのは、いまアプリにある小3〜中1の内容だけです。</p></section>';
    return h;
  }
  function realHTML(g) { // 本物のテスト（パパが入れた数字）だけで、目標とくらべる
    var R = Brain.real(S), h = '<section class="panel br-real"><div class="row"><h2>本物のテストでくらべる</h2><span class="pix" style="font-size:9px;color:var(--muted)">REAL</span></div>';
    if (R.target) h += '<p>目標の偏差値 <b class="br-num">' + R.target.dev + '</b></p><p class="small">パパが入力した数字です。出典：' + esc(R.target.src) + '</p>';
    else h += '<p class="small">目標の偏差値はまだ入っていません。パパが歯車の「模試・テストの結果」から、出典（例：模試の合格判定の資料）といっしょに入れられます。</p>';
    if (R.last) {
      h += '<p style="margin-top:8px">いちばん新しい結果：' + esc(R.last.name) + '（' + R.last.date.replace(/-/g, '/') + '）' + (R.last.dev ? '　偏差値 <b class="br-num">' + R.last.dev + '</b>' : '') + '</p>';
      if (R.gap !== null) h += '<p>' + (R.gap > 0 ? '目標まで あと <b class="br-num" style="color:var(--gold)">' + R.gap + '</b>' : '<b style="color:var(--green)">目標の偏差値に届いています</b>') + '</p>';
      var dl = R.list.filter(function (x) { return x.dev; }); if (dl.length >= 2) h += bars(dl.slice(-6).map(function (x) { return { v: x.dev, l: x.date.slice(2, 7).replace('-', '/') }; }), 80, 'var(--gold)');
      if (R.last.sdev) { var ks = MS_SUBJ.filter(function (k) { return typeof R.last.sdev[k] === 'number'; }); if (ks.length) h += '<p class="small">教科ごとの偏差値：' + ks.map(function (k) { return JT_NAME[k] + ' ' + R.last.sdev[k] + (k === R.weak ? '（いちばん低い）' : ''); }).join('　') + '</p>'; }
      if (R.weak) h += '<p class="small">→ 道筋と「今日の1手」は、<b>' + JT_NAME[R.weak] + '</b>の単元を先に出します（本物のテストでいちばん低かった教科）。</p>';
      h += '<p class="small">偏差値は、受けた人の集まりがちがうと比べられません。同じ模試どうしで見てください。</p>';
    } else if (!(S.moshi || []).length) h += '<p class="small" style="margin-top:8px">模試の結果がまだありません。パパが歯車の「模試・テストの結果」に入れると、ここで目標とくらべ、低い教科から特訓に出します。</p>';
    var pairs = []; (S.moshi || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (x) { MS_SUBJ.forEach(function (k) { if (x.sc && typeof x.sc[k] === 'number') { var a = Brain.subject(S, k, x.date).score; pairs.push('<tr><td>' + esc(x.name).slice(0, 10) + '<br><span class="small">' + x.date.slice(2).replace(/-/g, '/') + '</span></td><td>' + JT_NAME[k] + '</td><td>' + x.sc[k] + '点</td><td>' + (a === null ? '−' : a) + '</td></tr>'); } }); });
      if (pairs.length) h += '<p class="small" style="margin-top:10px">本物の点数と、その日までのアプリの理解度（記録としてならべるだけ。どれくらい合うかは、数がたまってから見ます）</p><table class="ls-tbl br-cal"><tr><th>テスト</th><th>教科</th><th>本物</th><th>アプリ</th></tr>' + pairs.slice(-10).join('') + '</table>';
    return h + '</section>';
  }
  function goalFormHTML() {
    var g = goalNow(), h = '<div class="br-form"><p class="small">ライン（パパが決める数字）</p><div class="br-presets">';
    Brain.LINES.forEach(function (n) { h += '<button class="btn sub' + (g.line === n ? ' on' : '') + '" data-act="goal-line" data-v="' + n + '">理解度 ' + n + '以上</button>'; });
    h += '</div><p class="small" style="margin-top:10px">あこがれの学校（なくてもOK）</p><div class="br-presets"><button class="btn sub' + (!g.school ? ' on' : '') + '" data-act="goal-school" data-v="">なし</button>';
    Object.keys(Brain.SCHOOLS).forEach(function (k) { h += '<button class="btn sub' + (g.schoolKey === k ? ' on' : '') + '" data-act="goal-school" data-v="' + k + '">' + esc(Brain.SCHOOLS[k].name) + '</button>'; });
    h += '</div><p class="small" style="margin-top:10px">ほかの学校を入力</p><div class="field"><input id="g-name" placeholder="学校名" value="' + esc(S.goal && S.goal.custom ? S.goal.custom.name : '') + '"></div><div class="field small">入試の教科（わかれば）：';
    [['en', '英'], ['math', '数'], ['jp', '国'], ['sci', '理'], ['soc', '社']].forEach(function (x) { h += '<label class="br-chk"><input type="checkbox" class="g-sub" value="' + x[0] + '"> ' + x[1] + '</label>'; });
    h += '</div><button class="btn" data-act="goal-custom">この学校にする</button><p class="small">学校をえらんでも、ラインの数字は変わりません。学校の情報は、公式の資料で確かめたことだけを出します。</p></div>';
    return h;
  }
  function brGo(id) { if ((Drill.G[id].subj || 'math') === 'math') { dr = null; return startMatch(id); } return startDrill([id]); }
  function allWeak() {
    var weakIds = [], dst = S.drill || {};
    weakItems().forEach(function (w) { Drill.skillsFor(w.title).forEach(function (id) { if (weakIds.indexOf(id) < 0) weakIds.push(id); }); });
    Object.keys(dst).forEach(function (id) { var x = dst[id]; if (Drill.G[id] && x.last && x.last.length && x.last[x.last.length - 1] <= 3 && weakIds.indexOf(id) < 0) weakIds.push(id); });
    Object.keys(testWeak()).forEach(function (id) { if (weakIds.indexOf(id) < 0) weakIds.push(id); });
    return weakIds.filter(function (id) { return Drill.G[id] && gradeOk(id); });
  }
  function omakaseMath() { var keep = drSubj; drSubj = 'math'; var o = omakase().id; drSubj = keep; return o; }
  function omakase() { // にがて → はじめて（今の教科）→ いちばん前にやった種類
    var w = allWeak(), dst = S.drill || {};
    if (window.Brain) { var bn = Brain.next(S, goalNow(), todayStr(), drSubj); if (bn && Drill.G[bn.id]) return { id: bn.id, why: bn.why }; } // 学力エンジンが目標から決める
    if (w.length) return { id: w[0], why: 'にがてをつぶそう' };
    var pool = []; Drill.GROUPS.forEach(function (g) { if ((g.subj || 'math') === drSubj && (g.name !== '中1' || S.mode === 'junior' || drSubj !== 'math')) pool = pool.concat(okIds(g.ids)); });
    var fresh = pool.filter(function (id) { return !dst[id]; });
    if (fresh.length) return { id: fresh[0], why: 'はじめての種類' };
    pool.sort(function (a, b) { return dst[a].date < dst[b].date ? -1 : 1; });
    return { id: pool[0], why: 'ひさしぶりの種類' };
  }
  function drillRow(id, weak, o) {
    o = o || {};
    var st = (S.drill || {})[id], stars = st ? st.best : 0, sh = '';
    for (var i = 0; i < 5; i++) sh += '<i class="' + (i < stars ? 'on' : '') + '"></i>';
    var sj = JT_NAME[Drill.G[id].subj || 'math'];
    return '<button class="skill' + (weak ? ' weak' : '') + (o.next ? ' next' : '') + '" data-act="dr-start" data-v="' + id + '" style="--sc:' + SUBJ_COLOR[sj] + '">' + (o.next ? '<span class="tag-next">▶ 次はこれ</span>' : '') + '<span class="sk-top"><span class="small">' + (o.n ? '<b class="sk-no">' + o.n + '</b> ' : '') + Drill.G[id].grade + (st ? '・' + st.n + '回' : '') + '</span>' + (o.done ? '<span class="tag-done">✓</span>' : !st ? '<span class="tag-new pix">NEW</span>' : weak ? '<span class="tag-weak">にがて</span>' : '') + '</span><b>' + esc(Drill.name(id)) + '</b><span class="stars">' + sh + '</span></button>';
  }

  function goTab(t) { if (typeof upHide === 'function') upHide(); if (t !== 'drillplay') { document.body.classList.remove('memo-mode'); if (dr) dr.memo = false; } tab = t; sure = ''; render(); screen.scrollTop = 0; if (t === 'quest') setTimeout(checkMessages, 300); }

  document.getElementById('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    goTab(b.dataset.tab);
  });

  screen.addEventListener('input', function (e) {
    if (e.target.id === 'gl-q') { glQ = e.target.value; var dl = document.getElementById('dict-list'); if (dl) dl.innerHTML = dictListHTML(); return; }
    if (e.target.id === 'f-title') form.title = e.target.value;
    if (e.target.id === 'f-mins') form.mins = String(e.target.value).normalize('NFKC').replace(/[^0-9]/g, '');
    if (e.target.id === 'f-bname') bform.name = e.target.value;
    if (e.target.id === 'f-tname') tform.name = e.target.value;
    if (e.target.id === 'f-tdate') tform.date = e.target.value;
    if (e.target.id === 'f-tother') tform.other = e.target.value;
    if (e.target.dataset.bstart) { var sb = S.books.filter(function (x) { return x.id === e.target.dataset.bstart; })[0]; if (sb) { sb.start = Number(String(e.target.value).normalize('NFKC').replace(/[^0-9]/g, '')); save(); render(); } return; }
    if (e.target.dataset.tb) { var tb = tform.books[e.target.dataset.tb]; if (tb) tb[e.target.dataset.w] = Number(String(e.target.value).normalize('NFKC').replace(/[^0-9]/g, '')); }
    if (e.target.dataset.score) { var ts = S.tests.filter(function (x) { return x.id === e.target.dataset.score; })[0]; var sc = String(e.target.value).normalize('NFKC').replace(/[^0-9]/g, ''); if (ts) { ts.score = sc === '' ? null : Math.min(100, Number(sc)); save(); } }
    if (e.target.id === 'f-btoc') bform.toc = e.target.value;
    if (e.target.id === 'f-bmins') bform.mins = String(e.target.value).normalize('NFKC').replace(/[^0-9]/g, '');
  });

  function val(id) { var el = document.getElementById(id); return el ? String(el.value).normalize('NFKC').trim() : ''; }
  function lvVal(id) { var d = val(id).replace(/[^0-9]/g, ''); return d ? parseInt(d, 10) : 0; }
  function warn(b, msg) { var box = b.closest('.item') || b.parentNode, w = box.querySelector('.warn-msg'); if (!w) { w = document.createElement('p'); w.className = 'warn-msg'; w.style.cssText = 'color:#ff5a6a;width:100%;margin:6px 0 0;font-size:15px'; if (b.closest('.item')) box.appendChild(w); else b.insertAdjacentElement('afterend', w); } w.textContent = msg; }

  // リフティングは反応を速くするため、指がふれた瞬間に受けつける
  screen.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-act="lf-tap"]');
    if (b && liftGame && liftGame.phase() === 'play') { e.preventDefault(); liftGame.tap(Number(b.dataset.v)); }
    var db = e.target.closest('[data-act="db-tap"]');
    if (db && dribGame) { e.preventDefault(); if (dribGame.phase() === 'play') dribGame.tap(Number(db.dataset.v)); else dribStart(); }
    if (db) dbSwipe = { y: e.clientY, t: Date.now() };
  });
  var dbSwipe = null;
  function dbMove(e) { if (!dbSwipe || !dribGame) return; if (dbSwipe.y - e.clientY > 30 && Date.now() - dbSwipe.t < 700) { dbSwipe = null; dribGame.swipeUp(); } }
  screen.addEventListener('pointermove', dbMove);
  screen.addEventListener('pointerup', function (e) { dbMove(e); dbSwipe = null; });
  screen.addEventListener('pointercancel', function () { dbSwipe = null; });
  screen.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.dataset.act, v = b.dataset.v;
    if (act === 'dc' || act === 'ls-pick' || act === 'ls-cpick' || act === 'ls-gpick') { var tx = b.textContent.replace(/^[○×✕]\s*/, '').trim(); var uid0 = dr && (dr.lesson ? dr.lesson.id : ((dr.cur || dr.probs[dr.i] || {}).id)); if (uid0 && Drill.G[uid0] && Drill.G[uid0].subj === 'en' && /^[\x20-\x7E’]+$/.test(tx) && /[A-Za-z]{2,}/.test(tx)) sayEn(tx); } // 英語の単元だけ、英語の選択肢を押すと読み上げる（社会の SDGs などは読まない）
    if (act === 'gl') { glShow(v); return; }
    if (act === 'dict') { glQ = ''; goTab('dict'); return; }
    if (act !== 'nav-back' && sure === 'nav') sure = '';
    if (act === 'toggle') return toggle(b.dataset.id);
    if (act === 'drill') { dr = null; return goTab('drill'); }
    if (act === 'r2copy') {
      if (sure !== 'r2copy') { sure = 'r2copy'; return render(); }
      var oldRaw = (localStorage.getItem('quest-app-r2') || localStorage.getItem(OLD_KEY)); sure = '';
      if (oldRaw) { localStorage.setItem(KEY, oldRaw); S = load(); beep([660, 990]); }
      return render();
    }
    if (act === 'rec-tab') { recTab = v; render(); screen.scrollTop = 0; return; }
    if (act === 'nav-back') {
      if (tab === 'drillplay' && dr && dr.phase !== 'end' && (dr.ok.length || dr.i) && sure !== 'nav') { sure = 'nav'; return render(); }
      if (tab === 'drillplay') { var tk0 = dr && dr.task, lg0 = dr && dr.league; dr = null; return goTab(tk0 ? 'quest' : lg0 ? 'match' : 'drill'); }
      if (tab === 'dict') return goTab('drill');
      if (tab === 'pk' || tab === 'lift' || tab === 'drib') return goTab('games');
      if (tab === 'avatar') return goTab(avFrom === 'quest' ? 'quest' : 'card');
      pinOk = false; return goTab('quest');
    }
    if (act === 'jt-start') return startTest(v);
    if (act === 'brain') { dr = null; brGoalForm = false; return goTab('brain'); }
    if (act === 'diag') return startDiag(v);
    if (act === 'br-go') return brGo(v);
    if (act === 'br-open') { brOpen = brOpen === v ? '' : v; return render(); }
    if (act === 'br-goalform') { brGoalForm = !brGoalForm; return render(); }
    if (act === 'goal-line') { S.goal = S.goal || {}; S.goal.line = Number(v); save(); beep([660, 880]); return render(); }
    if (act === 'goal-school') { S.goal = { line: (S.goal || {}).line, target: (S.goal || {}).target, school: v || '' }; save(); brGoalForm = false; beep([660, 880]); render(); screen.scrollTop = 0; return; }
    if (act === 'goal-target') {
      var gdv = Number(val('g-dev').replace(/[^0-9.]/g, '')), gsr = val('g-src');
      if (!val('g-dev')) { S.goal = S.goal || {}; delete S.goal.target; save(); return render(); }
      if (!(gdv >= 25 && gdv <= 80) || !gsr) return warn(b, '偏差値（25〜80）と出典を入れてね');
      S.goal = S.goal || {}; S.goal.target = { dev: gdv, src: gsr }; save(); beep([660, 880]); return render();
    }
    if (act === 'goal-custom') {
      var gn = val('g-name'), gs = [].slice.call(document.querySelectorAll('.g-sub:checked')).map(function (x) { return x.value; });
      if (!gn) return warn(b, '学校名を入れてね');
      S.goal = { line: (S.goal || {}).line, target: (S.goal || {}).target, school: '', custom: { name: gn, subjects: gs } };
      save(); brGoalForm = false; beep([660, 880]); render(); screen.scrollTop = 0; return;
    }
    if (act === 'ms-new') { ms = { name: MS_NAMES[S.mode === 'junior' ? 1 : 0], date: todayStr(), sc: {}, dev: '', rank: '', of: '', wrong: [] }; return render(); }
    if (act === 'ms-rank') { S.showRank = !S.showRank; save(); return render(); }
    if (act === 'coach') {
      if (v === 'recheck') return startRecheck();
      if (v === 'drill') { dr = null; return startDrill([omakase().id]); }
      if (v === 'games') return goTab(v);
      var qb = document.querySelector('.quest[data-id="' + v + '"]'); if (!qb) return;
      var qk = todays().filter(function (k) { return k.id === v; })[0];
      if (qk && (qk.daily || (qk.review && window.Drill && Drill.skillsFor(qk.title).length))) return toggle(v); // アプリの問題はそのまま始める
      qb.scrollIntoView({ block: 'center', behavior: 'smooth' }); qb.classList.remove('flash'); void qb.offsetWidth; qb.classList.add('flash'); return;
    }
    if (act === 'ms-cancel') { ms = null; return render(); }
    if (act === 'ms-w' && ms) { var st0 = screen.scrollTop; msCapture(); var wi = ms.wrong.indexOf(v); if (wi >= 0) ms.wrong.splice(wi, 1); else ms.wrong.push(v); render(); screen.scrollTop = st0; return; }
    if (act === 'ms-save' && ms) {
      msCapture();
      if (!Object.keys(ms.sc).length && !ms.dev && !ms.rank && !ms.wrong.length && !Object.keys(ms.sdev || {}).length) return;
      ms.id = uid(); S.moshi = (S.moshi || []).concat([ms]); ms = null; save(); beep([660, 990]); return render();
    }
    if (act === 'ms-del') {
      if (sure === b.dataset.id) { S.moshi = (S.moshi || []).filter(function (x) { return x.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
      return render();
    }
    if (act === 'jt-skip' && dr && dr.mode === 'test' && dr.phase === 'q') { dr.ok.push(false); dr.ans.push(''); return jtNext(); }
    if (act === 'jt-fix') return startDrill(v.split(',').slice(0, 3));
    if (act === 'dr-subj') { drSubj = v; render(); screen.scrollTop = 0; return; }
    if (act === 'dr-back') return goTab('quest');
    if (act === 'dr-start') { if ((Drill.G[v].subj || 'math') === 'math') { dr = null; return startMatch(v); } return startDrill([v]); }
    if (act === 'dr-again') return startDrill(dr.ids);
    if (act === 'dr-ext') return startDrill(dr.ids, null, true);
    if (act === 'm-ext') { var tg = dr.target; dr = null; return startMatch(tg, null, true); }
    if (act === 'l-coin' && dr && dr.league && !dr.toss) { lgToss(v); return render(); }
    if (act === 'm-kick' && dr && dr.league) { if (!dr.toss) return; lgKick(); return render(); }
    if (act === 'm-kick' && dr && dr.mode === 'match') { matchBegin(0); beep([880, 880, 1320]); return render(); }
    if (act === 'm-again') { dr = null; return startMatch(omakaseMath()); }
    if (act === 'l-start') { dr = null; if (!lgPool(v).length) { mtSubj = v; return goTab('match'); } return startLeague(v); }
    if (act === 'mt-subj') { mtSubj = v; render(); return; }
    if (act === 'go-drill') { dr = null; if (v) drSubj = v; return goTab('drill'); }
    if (act === 'go-match') { dr = null; return goTab('match'); }
    if (act === 'm-start') { dr = null; return startMatch(v || omakaseMath()); }
    if (act === 'dr-omakase') { dr = null; return startDrill([omakase().id]); }
    if (act === 'dc' && dr && dr.phase === 'q') { var cpc = dr.cur || dr.probs[dr.i]; dr.input = cpc.choices[Number(v)]; act = 'dr-answer'; }
    if (act === 'dk' && dr && dr.phase === 'q') {
      if ((dr.cur || dr.probs[dr.i]).type === 'frac') {
        var fb = dr.fr;
        if (v === '分母へ▼') fb.f = fb.f === 'n' ? 'd' : fb.f === 'd' ? 'w' : 'n';
        else if (v === '⌫') fb[fb.f] = fb[fb.f].slice(0, -1);
        else if (fb[fb.f].length < 4) fb[fb.f] += v;
        return render();
      }
      if (v === '⌫') dr.input = dr.input.slice(0, -1); else if (dr.input.length < 12) dr.input += v;
      return render();
    }
    if (act === 'frbox' && dr && dr.phase === 'q') { dr.fr.f = v; return render(); }
    if (act === 'sc-clear' && dr) { dr.strokes = []; return render(); }
    if (act === 'sc-undo' && dr) { dr.strokes.pop(); return render(); }
    if (act === 'say' || act === 'say-slow') { sayEn(v, act === 'say-slow'); return; }
    if (/^ls-/.test(act) && dr && dr.lesson) return lessonAct(act, v);
    if (act === 'ls-open' && dr) { var lid = v || dr.target || (dr.cur || dr.probs[dr.i] || {}).id; if (openLesson(lid, false)) { render(); screen.scrollTop = 0; } return; }
    if (act === 'dr-hint' && dr) { dr.hint = true; render(); screen.scrollTop = 0; return; }
    if (act === 'dr-hint2' && dr) { var hp = dr.cur || dr.probs[dr.i]; dr.hint = true; dr.hint2 = true; if (hp.type === 'choice') dr.elim = shuf(hp.choices.filter(function (c) { return c !== hp.a && c !== dr.wrong1; })).slice(0, dr.wrong1 ? 1 : 2); render(); screen.scrollTop = 0; return; }
    if (act === 'memo' && dr) { dr.memo = !dr.memo; document.body.classList.toggle('memo-mode', dr.memo); screen.scrollTop = 0; return render(); }
    if (act === 'st-next' && dr && dr.mode === 'match') { dr.st = null; act = 'dr-next'; }
    if (/^st-/.test(act) && dr && !dr.lesson) { if (act !== 'st-guide') return stAct(act, v); dr.st = null; if (dr.phase !== 'q') { render(); screen.scrollTop = 0; return; } act = 'dr-help'; }
    if (act === 'dr-help' && dr && dr.league && dr.phase === 'q') return lgAnswer(false, dr.cur || dr.probs[dr.i]);
    if (act === 'dr-help' && dr && dr.phase === 'q' && dr.mode !== 'test') { // わからない → いっしょにとく
      if (!dr.retry) dr.ok.push(false); else dr.rev++;
      dr.last = false; dr.my = ''; dr.msg = ''; dr.guide = null; dr.phase = 'judge'; screen.scrollTop = 0; return render();
    }
    if (act === 'g-next' && dr && dr.guide) { dr.guide.k++; dr.guide.inp = ''; dr.guide.miss = 0; return render(); }
    if (act === 'gk' && dr && dr.guide) {
      var gg = dr.guide, gp = dr.cur || dr.probs[dr.i], gb = blankOf(gp.steps[gg.k]);
      if (!gb) return;
      if (v === '⌫') gg.inp = gg.inp.slice(0, -1);
      else if (v === 'OK') {
        if (!gg.inp) return;
        if (Number(gg.inp.replace('−', '-')) === Number(gb.val.replace('−', '-'))) { gg.done[gg.k] = 'ok'; gg.k++; gg.inp = ''; gg.miss = 0; beep([784, 1047]); }
        else { gg.miss++; gg.inp = ''; beep([523, 494]); }
      } else if (gg.inp.length < 10) gg.inp += v;
      return render();
    }
    if (act === 'dr-answer' && dr && dr.phase === 'q') {
      if ((dr.cur || dr.probs[dr.i]).type === 'frac') { dr.input = frInput(); if (dr.input === 'x') { dr.input = ''; dr.msg = ''; alertFr(); return; } }
      if (!dr.input) return;
      var cp = dr.cur || dr.probs[dr.i], res = Drill.check(cp, dr.input);
      if (window.Brain && !dr.tries && !dr.retry && !dr.league) { Brain.record(S, cp.id, res.ok, { date: todayStr(), hint: !!dr.hint, kind: dr.mode === 'test' ? (dr.diag ? 'd' : 't') : 'p' }); save(); } // 学力エンジンに記録（最初の答えだけ）
      if (dr.mode === 'test') { dr.ok.push(res.ok); dr.ans.push(dr.input); beep([660]); return jtNext(); }
      if (dr.league) return lgAnswer(res.ok, cp);
      if (!res.ok && !dr.retry && !dr.tries) { // 1回目のまちがいは、ヒントつきでもう1回
        dr.tries = 1; dr.hint = true; dr.diag = res.msg || ''; dr.wrong1 = dr.input; dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; beep([523, 494]); render(); screen.scrollTop = 0; return;
      }
      if (!dr.retry) dr.ok.push(res.ok); else { dr.rev++; if (res.ok) { dr.revOk++; if (dr.mode === 'match' && dr.ok[dr.i] !== true) { dr.ok[dr.i] = true; dr.growth++; } } }
      dr.last = res.ok; dr.my = dr.input; dr.msg = res.msg || ''; dr.phase = 'judge';
      dr.guide = null; beep(res.ok ? (dr.mode === 'match' ? [523, 659, 784, 1047] : [784, 1047]) : [440, 392]);
      return render();
    }
    if (act === 'dr-retry' && dr && dr.phase === 'judge') { // とき方を見たあと、同じ形で数字ちがいの問題
      dr.cur = Drill.similar(dr.cur || dr.probs[dr.i]); dr.retry++; dr.tries = 0; dr.guide = null;
      dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.strokes = []; dr.hint = false; dr.hint2 = false; dr.diag = ''; dr.elim = null; dr.msg = ''; dr.phase = 'q';
      screen.scrollTop = 0; return render();
    }
    if (act === 'dr-next' && dr && dr.mode === 'match') {
      if (dr.ok.length <= dr.i) dr.ok.push(dr.kinds[dr.i] === 'demo' ? 'demo' : dr.kinds[dr.i] === 'guided' ? true : false);
      dr.i++; dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.strokes = []; dr.hint = false; dr.hint2 = false; dr.diag = ''; dr.elim = null; dr.msg = ''; dr.cur = null; dr.retry = 0; dr.tries = 0; dr.guide = null; dr.st = null; dr.stuckUsed = false; dr.confirm = 0; dr.stDone = 0; dr.nudge = false; dr.waitRun = false; dr.recheck = null; dr.memo = false; document.body.classList.remove('memo-mode');
      if (dr.i >= dr.probs.length) { dr.phase = 'end'; matchDone(); beep([523, 659, 784, 1047, 1319]); if (dr.lvUp) { var mlv = dr.lvUp; dr.lvUp = 0; setTimeout(function () { openPop(lvBanner(mlv) + '<div class="win98"><div class="body"><span style="font-size:17px">試合でレベルアップ！</span><span class="okbtn">[ OK ]</span></div></div>', [523, 659, 784, 1047, 1319, 1568]); }, 600); } }
      else matchBegin(dr.i);
      screen.scrollTop = 0; return render();
    }
    if (act === 'dr-next' && dr) {
      dr.i++; dr.input = ''; dr.fr = { w: '', n: '', d: '', f: 'n' }; dr.strokes = []; dr.hint = false; dr.hint2 = false; dr.diag = ''; dr.elim = null; dr.msg = ''; dr.steps = 0; dr.cur = null; dr.retry = 0; dr.tries = 0; dr.guide = null; dr.st = null; dr.stuckUsed = false; dr.confirm = 0; dr.stDone = 0; dr.nudge = false; dr.waitRun = false; dr.recheck = null; dr.memo = false; document.body.classList.remove('memo-mode');
      if (dr.i >= dr.probs.length) { dr.phase = 'end'; drillDone(); if (dr.lvUp) { var lvu = dr.lvUp; dr.lvUp = 0; setTimeout(function () { openPop(lvBanner(lvu) + '<div class="win98"><div class="body"><span style="font-size:17px">特訓でレベルアップ！</span><span class="okbtn">[ OK ]</span></div></div>', [523, 659, 784, 1047, 1319, 1568]); }, 300); } } else dr.phase = 'q';
      screen.scrollTop = 0; return render();
    }
    if (act === 'dr-finish' && dr && dr.task) {
      var sc = dr.mode === 'match' ? dr.sc5 : dr.ok.filter(Boolean).length, tk = dr.task; dr = null;
      tab = 'quest';
      return toggle(tk.id, { res: sc >= 4 ? 'good' : sc >= 2 ? 'hard' : 'ng', score: sc });
    }
    if (act === 'go-card') return goTab('card');
    if (act === 'pk') return goTab('pk');
    if (act === 'library') return openLibrary();
    if (act === 'games') return goTab('games');
    if (act === 'avatar') { avFrom = tab === 'avatar' ? avFrom : tab; return goTab('avatar'); }
    if (act === 'av-step') { avStep(b.dataset.k, Number(v)); }
    if (act === 'av-done') return goTab(avFrom === 'quest' ? 'quest' : 'card');
    if (act === 'lift') return goTab('lift');
    if (act === 'drib') return goTab('drib');
    if (act === 'db-start') return dribStart();
    if (act === 'db-tap' || act === 'db-skill') return;
    if (act === 'lf-start') return liftStart();
    if (act === 'lf-move') { if (liftGame) { if (liftGame.phase() !== 'play') liftStart(); liftGame.queue(Number(v)); } return; }
    if (act === 'lf-tap') { if (liftGame && liftGame.phase() !== 'play') liftStart(); return; }
    if (act === 'pk-tap') return pkTap();
    if (act === 'pk-trick') { if (pkGame && (pkGame.phase() === 'idle' || pkGame.phase() === 'result')) { pkTrick = v; document.querySelectorAll('.trick').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); } return; }
    if (act === 'manage') { pinBuf = ''; return goTab(S.pin && !pinOk ? 'pin' : 'manage'); }
    if (act === 'back') { pinOk = false; return goTab('quest'); }
    if (act === 'pin') {
      if (v === 'C') pinBuf = ''; else if (v === '←') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += v;
      if (pinBuf.length === 4) {
        if (pinBuf === S.pin) { pinOk = true; return goTab('manage'); }
        pinBuf = '';
      }
    }
    if (act === 'cal') {
      var cur = calMonth ? parse(calMonth + '-01') : parse(todayStr().slice(0, 7) + '-01');
      cur.setMonth(cur.getMonth() + Number(v));
      calMonth = ds(cur).slice(0, 7);
    }
    if (act === 'ach-add') {
      var tx = val('f-ach'); if (!tx) return;
      S.achievements.push({ id: uid(), date: todayStr(), text: tx }); save(); beep([660, 990]);
    }
    if (act === 'ach-del') {
      if (sure === b.dataset.id) { S.achievements = S.achievements.filter(function (a) { return a.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
    }
    if (act === 'cat') { form.cat = v; form.stat = CAT_STATS[v][0]; }
    if (act === 'stat') form.stat = v;
    if (act === 'rep') form.repeat = v;
    if (act === 'dow') { var i = Number(v), p = form.days.indexOf(i); if (p >= 0) form.days.splice(p, 1); else form.days.push(i); form.days.sort(); }
    if (act === 'add') {
      var title = form.title.trim();
      if (!title) { var inp = document.getElementById('f-title'); if (inp) inp.focus(); return; }
      if (form.repeat === 'days' && !form.days.length) return;
      S.tasks.push({ id: uid(), title: title, cat: form.cat, stat: form.stat, mins: Number(form.mins) || 0, repeat: form.repeat, days: form.days.slice(), date: form.repeat === 'once' ? todayStr() : '' });
      save(); form.title = ''; form.mins = ''; form.days = [];
    }
    if (act === 'extra') {
      if (extrasLeft() <= 0) return;
      var er = dayRec(todayStr()); er.extras = er.extras || []; er.extras.push(v); save(); beep([660, 880, 1320]);
    }
    if (act === 'extra-max') { S.extraMax = Number(v); save(); }
    if (act === 'daily-drill') { S.dailyDrill = v === '1'; save(); }
    if (act === 'plan-set') { setupPlan(); save(); beep([523, 659, 784, 1047]); }
    if (act === 'plan-dow') {
      var pdi = Number(v), pdp = S.plan.days.indexOf(pdi);
      if (pdp >= 0) { if (S.plan.days.length > 1) S.plan.days.splice(pdp, 1); } else S.plan.days.push(pdi);
      S.plan.days.sort(); planBooks().forEach(function (bk) { bk.days = S.plan.days.slice(); }); save();
    }
    if (act === 'plan-clean') { S.tasks = S.tasks.filter(function (k) { return !(k.title === '算数ドリル' || k.title === '漢字ノート 1ページ'); }); save(); }
    if (act === 'mode') { S.mode = v; save(); }
    if (act === 'jump') { var je = document.getElementById(v); if (je) je.scrollIntoView({ behavior: 'smooth' }); return; }
    if (act === 'tb-on') {
      var bk0 = S.books.filter(function (x) { return x.id === v; })[0];
      var cur = tform.books[v] || { on: false, from: 0, to: bk0.units.length - 1 };
      cur.on = !cur.on; tform.books[v] = cur;
    }
    if (act === 'ts-add') {
      tform.name = val('f-tname') || tform.name; tform.date = val('f-tdate') || tform.date;
      var items = [];
      S.books.forEach(function (bk) {
        var tb = tform.books[bk.id]; if (!tb || !tb.on) return;
        var a = Math.min(tb.from, tb.to), z = Math.max(tb.from, tb.to);
        for (var ui = a; ui <= z; ui++) items.push(bk.name + '：' + bk.units[ui]);
      });
      tform.other.split(/\r?\n/).forEach(function (l) { l = l.trim().slice(0, 40); if (l) items.push(l); });
      if (!tform.name) { var tn = document.getElementById('f-tname'); if (tn) tn.focus(); return; }
      if (!tform.date) { var td = document.getElementById('f-tdate'); if (td) td.focus(); return; }
      if (!items.length) return;
      S.tests.push({ id: uid(), name: tform.name, date: tform.date, items: items, score: null }); save(); beep([660, 990]);
      tform = { name: '', date: '', books: {}, other: '' };
    }
    if (act === 'ts-del') {
      if (sure === b.dataset.id) { S.tests = S.tests.filter(function (k) { return k.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
    }
    if (act === 'bk-read') { bform.name = val('f-bname'); bform.toc = (document.getElementById('f-btoc') || {}).value || ''; bform.units = parseToc(bform.toc); }
    if (act === 'bk-rm') bform.units.splice(Number(v), 1);
    if (act === 'bk-dow') { var bi = Number(v), bp = bform.days.indexOf(bi); if (bp >= 0) bform.days.splice(bp, 1); else bform.days.push(bi); bform.days.sort(); }
    if (act === 'bk-add') {
      bform.name = val('f-bname') || bform.name; bform.mins = val('f-bmins');
      if (!bform.name) { var bn = document.getElementById('f-bname'); if (bn) bn.focus(); return; }
      if (!bform.units.length) return;
      S.books.push({ id: uid(), name: bform.name, units: bform.units.slice(), days: bform.days.length ? bform.days.slice() : (S.plan ? S.plan.days.slice() : []), mins: Number(bform.mins) || 0 }); save(); beep([660, 990]);
      bform = { name: '', toc: '', units: [], days: [], mins: '' };
    }
    if (act === 'bk-del') {
      if (sure === b.dataset.id) { S.books = S.books.filter(function (k) { return k.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
    }
    if (act === 'del') {
      if (sure === b.dataset.id) { S.tasks = S.tasks.filter(function (k) { return k.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
    }
    if (act === 'msg') {
      var mt = val('f-msg'); if (!mt) return;
      S.msgs.push({ id: uid(), date: todayStr(), text: mt, read: false }); save();
      b.textContent = '送りました'; document.getElementById('f-msg').value = ''; return;
    }
    if (act === 'wish-add') {
      var wt = val('f-wish'); if (!wt) { warn(b, 'ほしいものを書いてからおしてね'); return; }
      S.wishes = S.wishes || []; S.wishes.push({ id: uid(), text: wt, st: 'wait', date: todayStr() }); save(); beep([660, 880]);
    }
    if (act === 'wish-del') {
      if (sure === b.dataset.id) { S.wishes = (S.wishes || []).filter(function (w) { return w.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
    }
    if (act === 'wish-ok' || act === 'wish-no') {
      var ww = (S.wishes || []).filter(function (w) { return w.id === b.dataset.id; })[0]; if (!ww) return;
      if (act === 'wish-ok') {
        var wlv = lvVal('wl-' + ww.id);
        if (!wlv || wlv <= levelNow()) { warn(b, !wlv ? 'LVを数字で入れてね（れい：12）' : 'いまLV' + levelNow() + 'なので、LV' + (levelNow() + 1) + '以上にしてね'); return; }
        ww.st = 'ok'; ww.lv = wlv; S.rewards.push({ id: uid(), level: wlv, text: ww.text, wish: ww.id });
      } else ww.st = 'no';
      save();
    }
    if (act === 'rw-add') {
      var lv = lvVal('f-rlv'), rt = val('f-rtx');
      if (!lv || lv < 1 || !rt) { warn(b, !lv ? 'LVを数字で入れてね（れい：12）' : 'ごほうびの中身を書いてね'); return; }
      S.rewards.push({ id: uid(), level: lv, text: rt }); save(); rwDone = 'LV' + lv + '「' + rt + '」を追加しました！';
    }
    if (act === 'rw-del') {
      if (sure === b.dataset.id) { var rwx = S.rewards.filter(function (r) { return r.id === b.dataset.id; })[0]; if (rwx && rwx.wish) (S.wishes || []).forEach(function (w) { if (w.id === rwx.wish) w.st = 'no'; }); S.rewards = S.rewards.filter(function (r) { return r.id !== b.dataset.id; }); sure = ''; save(); } else sure = b.dataset.id;
    }
    if (act === 'codes') {
      S.codes = val('f-codes').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 100);
      save(); b.textContent = '保存しました'; return;
    }
    if (act === 'name') { S.name = val('f-name') || 'PLAYER 1'; save(); b.textContent = '保存しました'; return; }
    if (act === 'setpin') {
      var pn = val('f-pin');
      if (pn && !/^\d{4}$/.test(pn)) { b.textContent = '4けたの数字にしてね'; return; }
      S.pin = pn; save(); b.textContent = pn ? '番号を保存しました' : 'カギをはずしました'; return;
    }
    if (act === 'sound') { S.sound = !S.sound; save(); }
    if (act === 'av') { var k = b.dataset.k; S.avatar[k] = k === 'style' ? Number(v) : k === 'beard' ? !!v : v; save(); }
    if (act === 'av-type') { var ty = Sprite.TYPES.filter(function (t) { return t.id === v; })[0]; if (ty) { S.avatar.type = v; Object.keys(ty.look).forEach(function (k2) { S.avatar[k2] = ty.look[k2]; }); save(); } }
    if (act === 'free') { S.freePlay = !S.freePlay; save(); }
    var y = screen.scrollTop; render(); screen.scrollTop = y;
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && tab === 'quest') { render(); checkMessages(); }
  });

  render();
  setTimeout(checkMessages, 400);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var hadCtl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      // アプリに戻ってきたとき・1時間ごとに、新しい版がないか確かめる
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
      setInterval(function () { reg.update().catch(function () {}); }, 3600000);
    }).catch(function () {});
    // 新しい版が届いたら、上に「タップで更新」を出す
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadCtl || document.getElementById('upd-bar')) { hadCtl = true; return; }
      var b = document.createElement('button'); b.id = 'upd-bar'; b.textContent = '新しい版がとどきました → タップで更新';
      b.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top) + 8px);z-index:9999;padding:14px;font-size:17px;background:#EDBB00;color:#111;border:3px solid #000;box-shadow:3px 3px 0 #000';
      b.onclick = function () { location.reload(); };
      document.body.appendChild(b);
    });
  }
})();
