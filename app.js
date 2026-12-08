/* クエスト（やること管理アプリ）
 * 記録はすべてこのiPhoneの中（ブラウザの保存領域 localStorage）にだけ保存します。
 * 外のサーバーには何も送りません。
 */
(function () {
  'use strict';

  var KEY = 'quest-app-v1';
  var CATS = {
    homework: { label: '宿題', color: '#FFC531' },
    task: { label: '課題', color: '#22B8CF' },
    practice: { label: '練習', color: '#3DDC5A' }
  };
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
  var PAL = { '.': 'transparent', H: '#3B2416', S: '#F2B48C', E: '#111111', W: '#FFFFFF', M: '#8A1F2B', T: '#FF5C7A', C: '#FF8A7A', B: '#E8384F' };
  var KID = ['...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.BBBBBBBBBB.', '.SSSSSSSSSS.', '.SSESSSSESS.', '.SSESSSSESS.', '.SSSSSSSSSS.', '.SCSSSSSSCS.', '..SSMMMMSS..', '...SSSSSS...', '....SSSS....'];
  var DADS = [
    ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', '.SSSSSSSSSS.', 'SSWWSSSSWWSS', 'SSEWSSSSWESS', '.SSSSSSSSSS.', '.SCSSSSSSCS.', '.SSMMMMMMSS.', '..SSSTTSSS..', '...SSTTSS...'],
    ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', '.SSSSSSSSSS.', 'SWWWSSSSWWWS', 'SWWESSSSEWWS', '.SSSSSSSSSS.', '.SSSSSSSSSS.', '.SSSSMMSSSS.', '..SSSMMSSS..', '...SSSSSS...'],
    ['....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', 'SSSSSSSSSSSS', 'SEEESSSSEEES', 'SSSSSSSSSSSS', 'SSSSSSSSSSSS', 'CCCSSSSSSCCC', 'CCCSSMMSSCCC', '.SSSSSSSSSS.', '...SSSSSS...']
  ];
  var FACE_BG = ['#22B8CF', '#FFC531', '#F08C78'];

  function faceHTML(rows) {
    var s = '';
    rows.join('').split('').forEach(function (ch) { s += '<i style="background:' + (PAL[ch] || 'transparent') + '"></i>'; });
    return s;
  }

  // ---- 保存と読み込み ----
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function defaults() {
    return {
      tasks: [
        { id: uid(), title: '算数ドリル', cat: 'homework', repeat: 'daily', days: [], date: '' },
        { id: uid(), title: '漢字ノート 1ページ', cat: 'homework', repeat: 'daily', days: [], date: '' },
        { id: uid(), title: 'リフティング 50回', cat: 'practice', repeat: 'daily', days: [], date: '' },
        { id: uid(), title: '走り込み 15分', cat: 'practice', repeat: 'days', days: [1, 3, 5], date: '' }
      ],
      log: {},          // { '2026-12-08': [クリアしたやることのid, ...] }
      collection: [],   // [{ date, msg, face }]
      codes: DEFAULT_CODES.slice(),
      totalClears: 0,
      sound: true
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      var d = JSON.parse(raw);
      var base = defaults();
      Object.keys(base).forEach(function (k) { if (d[k] === undefined) d[k] = base[k]; });
      return d;
    } catch (e) { return defaults(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 容量不足など */ } }

  // ブラウザに「消さないでね」とお願いする（ホーム画面に追加すると効きやすい）
  if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); }

  // ---- 今日のクエスト ----
  function todays() {
    var t = todayStr(), dow = new Date().getDay();
    return S.tasks.filter(function (k) {
      if (k.repeat === 'daily') return true;
      if (k.repeat === 'days') return k.days.indexOf(dow) >= 0;
      if (k.repeat === 'once') return k.date === t;
      return false;
    });
  }
  function doneList() { return S.log[todayStr()] || []; }

  function dayNumber() { var d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); }
  function todaysCode() {
    var list = (S.codes || []).filter(function (c) { return c.trim(); });
    if (!list.length) list = DEFAULT_CODES;
    return list[dayNumber() % list.length].trim();
  }
  // 日付から決まる「文字が見える順番」
  function revealOrder(n) {
    var a = [], seed = dayNumber() * 9301 + 49297;
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) { seed = (seed * 9301 + 49297) % 233280; var r = Math.floor(seed / 233280 * (j + 1)); var tmp = a[j]; a[j] = a[r]; a[r] = tmp; }
    return a;
  }

  // ---- 音（ピコピコ音。外部ファイルなし）----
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

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- 画面 ----
  var tab = 'quest';
  var screen = document.getElementById('screen');
  var pop = document.getElementById('pop');

  function render() {
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    if (tab === 'quest') screen.innerHTML = questHTML();
    else if (tab === 'box') screen.innerHTML = boxHTML();
    else if (tab === 'study') screen.innerHTML = studyHTML();
    else if (tab === 'manage') screen.innerHTML = manageHTML();
  }

  function questHTML() {
    var list = todays(), done = doneList();
    var doneCount = list.filter(function (k) { return done.indexOf(k.id) >= 0; }).length;
    var level = Math.floor(S.totalClears / 10) + 1, xp = S.totalClears % 10;
    var d = new Date();
    var h = '';
    h += '<header class="hud"><div class="face" role="img" aria-label="プレイヤー">' + faceHTML(KID) + '</div>';
    h += '<div class="hud-main"><div class="row"><span class="pix" style="font-size:11px;color:var(--yellow)">PLAYER 1</span>';
    h += '<span class="pix" style="font-size:11px;color:var(--green)">LV ' + String(level).padStart(2, '0') + '</span></div>';
    h += '<div class="xp">';
    for (var i = 0; i < 10; i++) h += '<i class="' + (i < xp ? 'on' : '') + '"></i>';
    h += '</div><div class="row"><span class="small">' + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + DOW[d.getDay()] + '）</span>';
    h += '<button class="gear" data-act="manage">パパ用</button></div></div></header>';

    // 暗号
    var msg = Array.from(todaysCode());
    var showN = list.length ? Math.round(msg.length * doneCount / list.length) : 0;
    var order = revealOrder(msg.length).slice(0, showN);
    var fakes = '#%&@$*+=?!', blocks = ['#FFC531', '#22B8CF', '#E8384F', '#3DDC5A', '#F08C78'];
    h += '<section class="code"><div class="row"><span class="pix" style="font-size:12px;color:var(--yellow)">CHEAT CODE</span>';
    h += '<span class="pix" style="font-size:9px;color:var(--green)">' + (msg.length ? Math.round(showN / msg.length * 100) : 0) + '%</span></div>';
    h += '<div class="code-chars" aria-label="パパからの暗号">';
    msg.forEach(function (ch, idx) {
      if (order.indexOf(idx) >= 0) h += '<span class="open">' + esc(ch) + '</span>';
      else h += '<span class="hide" style="background:' + blocks[idx % blocks.length] + '">' + fakes[(idx * 7) % fakes.length] + '</span>';
    });
    h += '</div><span class="small" style="color:#9FD9AE">パパからの暗号。クエストをクリアすると少しずつ読める</span></section>';

    h += '<div class="row"><span class="pix" style="font-size:12px">TODAY\'S QUEST</span><span class="pix" style="font-size:11px;color:var(--yellow)">' + doneCount + '/' + list.length + '</span></div>';
    if (!list.length) {
      h += '<div class="empty">今日のクエストはまだないよ。<br>パパに登録してもらおう</div>';
    } else {
      h += '<div class="quests">';
      list.forEach(function (k) {
        var isDone = done.indexOf(k.id) >= 0, c = CATS[k.cat] || CATS.task;
        h += '<button class="quest' + (isDone ? ' done' : '') + '" data-act="toggle" data-id="' + k.id + '" style="background:' + c.color + '"';
        h += ' aria-label="' + esc(k.title) + (isDone ? '（クリア済み）' : '（タップでクリア）') + '">';
        h += '<span class="tag" style="color:' + (isDone ? 'var(--muted)' : c.color) + '">' + c.label + '</span>';
        h += '<span class="name">' + esc(k.title) + '</span><span class="end">' + (isDone ? 'CLEAR' : 'START') + '</span></button>';
      });
      h += '</div>';
    }
    return h;
  }

  function boxHTML() {
    var h = '<h1 class="title-banner">COLLECTION BOX</h1>';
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
      } else {
        h += '<div class="tile lock">???</div>';
      }
    }
    h += '</div>';
    if (!items.length) h += '<p class="note">その日のクエストを全部クリアすると、暗号とパパの変顔がここにたまっていくよ。</p>';
    return h;
  }

  function studyHTML() {
    return '<div class="crt"><div class="row"><span class="pix" style="font-size:16px">STUDY MODE</span><span class="pix" style="font-size:9px;background:#5CFF8F;color:#04210F;padding:5px 6px">COMING SOON</span></div>' +
      '<span style="font-size:18px">わからない問題をうつして教えてもらう、声で質問する、わからなかった所をためてテストにする…</span>' +
      '<span>そんな「べんきょうモード」を準備中！</span></div>';
  }

  var form = { title: '', cat: 'homework', repeat: 'daily', days: [], sure: '' };
  function manageHTML() {
    var h = '<h1 class="title-banner" style="background:var(--salmon);color:#000;text-shadow:none">PAPA MENU</h1>';
    h += '<section class="panel"><h2>やることを追加</h2>';
    h += '<label class="field">なにをする？<input id="f-title" maxlength="30" placeholder="れい：算数ドリル p.24" value="' + esc(form.title) + '"></label>';
    h += '<div class="field">しゅるい<div class="chips">';
    Object.keys(CATS).forEach(function (c) { h += '<button class="chip' + (form.cat === c ? ' on' : '') + '" data-act="cat" data-v="' + c + '">' + CATS[c].label + '</button>'; });
    h += '</div></div><div class="field">いつやる？<div class="chips">';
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
      h += '<div class="item"><span class="name">' + esc(k.title) + '<br><span class="small">' + (CATS[k.cat] || CATS.task).label + '　' + when + '</span></span>';
      h += '<button class="del' + (form.sure === k.id ? ' sure' : '') + '" data-act="del" data-id="' + k.id + '">' + (form.sure === k.id ? 'ほんとに消す' : '消す') + '</button></div>';
    });
    h += '</section>';

    h += '<section class="panel"><h2>パパからの暗号（1行に1つ）</h2>';
    h += '<p class="note">日替わりで1つずつ出ます。ほめ言葉や、ちょっとした合言葉がおすすめ。</p>';
    h += '<label class="field"><textarea id="f-codes" rows="6">' + esc((S.codes || []).join('\n')) + '</textarea></label>';
    h += '<button class="btn" data-act="codes">暗号を保存</button></section>';

    h += '<section class="panel"><h2>その他</h2>';
    h += '<button class="btn sub" data-act="sound">クリア音：' + (S.sound ? 'ON' : 'OFF') + '</button>';
    h += '<p class="note">記録はこのiPhoneの中だけに保存されます。インターネットには送りません。<br>Safariの「履歴とWebサイトデータを消去」をすると記録も消えるので注意してください。</p></section>';
    h += '<button class="btn sub" data-act="back">もどる</button>';
    return h;
  }

  // ---- ポップアップ ----
  var popFace = 0;
  function showPop(isWin, left) {
    popFace = (popFace + 1) % 3;
    var h = '';
    if (isWin) h += '<div class="banner win">YOU WIN!!!</div>';
    else h += '<div class="banner bonus">BONUS!</div>';
    h += '<div class="win98"><div class="bar"><i></i><i></i><i></i><b>PAPA.EXE</b></div><div class="body">';
    h += '<div class="face" style="background:' + FACE_BG[popFace] + '" role="img" aria-label="パパの変顔">' + faceHTML(DADS[popFace]) + '</div>';
    h += '<span style="font-size:17px">' + (isWin ? '暗号ぜんぶ解けた！<br>コレクションに入ったよ' : '暗号が少し解けた！<br>あと ' + left + ' クエスト') + '</span>';
    h += '<span class="okbtn">[ OK ]</span></div></div>';
    if (isWin) h += '<div class="banner lvl">ALL CLEAR!!</div>';
    pop.innerHTML = h;
    pop.hidden = false;
    beep(isWin ? [523, 659, 784, 1047, 784, 1047] : [660, 880, 1320]);
  }
  pop.addEventListener('click', function () { pop.hidden = true; pop.innerHTML = ''; });

  // ---- 操作 ----
  function toggle(id) {
    var t = todayStr();
    var done = (S.log[t] || []).slice();
    var at = done.indexOf(id);
    if (at >= 0) {
      done.splice(at, 1);
      S.totalClears = Math.max(0, S.totalClears - 1);
      S.log[t] = done; save(); render();
      return;
    }
    done.push(id);
    S.log[t] = done;
    S.totalClears += 1;
    var list = todays();
    var n = list.filter(function (k) { return done.indexOf(k.id) >= 0; }).length;
    var win = n === list.length;
    if (win && !S.collection.some(function (c) { return c.date === t; })) {
      S.collection.push({ date: t, msg: todaysCode(), face: (popFace + 1) % 3 });
    }
    save(); render();
    showPop(win, list.length - n);
  }

  document.getElementById('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    tab = b.dataset.tab; render(); screen.scrollTop = 0;
  });

  screen.addEventListener('input', function (e) {
    if (e.target.id === 'f-title') form.title = e.target.value;
  });

  screen.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.dataset.act, v = b.dataset.v;
    if (act === 'toggle') return toggle(b.dataset.id);
    if (act === 'manage') { tab = 'manage'; form.sure = ''; render(); screen.scrollTop = 0; return; }
    if (act === 'back') { tab = 'quest'; render(); return; }
    if (act === 'cat') form.cat = v;
    if (act === 'rep') form.repeat = v;
    if (act === 'dow') { var i = Number(v), p = form.days.indexOf(i); if (p >= 0) form.days.splice(p, 1); else form.days.push(i); form.days.sort(); }
    if (act === 'add') {
      var title = form.title.trim();
      if (!title) { var inp = document.getElementById('f-title'); if (inp) inp.focus(); return; }
      if (form.repeat === 'days' && !form.days.length) return;
      S.tasks.push({ id: uid(), title: title, cat: form.cat, repeat: form.repeat, days: form.days.slice(), date: form.repeat === 'once' ? todayStr() : '' });
      save();
      form.title = ''; form.days = [];
    }
    if (act === 'del') {
      if (form.sure === b.dataset.id) {
        S.tasks = S.tasks.filter(function (k) { return k.id !== b.dataset.id; });
        form.sure = ''; save();
      } else form.sure = b.dataset.id;
    }
    if (act === 'codes') {
      var ta = document.getElementById('f-codes');
      S.codes = ta.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 100);
      save(); b.textContent = '保存しました'; return;
    }
    if (act === 'sound') { S.sound = !S.sound; save(); }
    var y = screen.scrollTop; render(); screen.scrollTop = y;
  });

  // 日付が変わったら（アプリを開き直したとき）表示を更新
  document.addEventListener('visibilitychange', function () { if (!document.hidden && tab === 'quest') render(); });

  render();

  // オフラインでも開けるようにする仕組み（サービスワーカー）
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
