// 中学英語の追加（学習指導要領 平成29年告示・中学校外国語「文構造・文法事項」から）
// 現在進行形・助動詞 can・命令文・代名詞の形。答えは規則と表で作り、app-check/en2check.js（別に書いた表と規則）で照合する。
(function () {
  'use strict';
  var D = window.Drill, R = D.R;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(arr) { var o = []; arr.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function pick(a) { return a[R(0, a.length - 1)]; }
  function E(s) { return '<span class="en">' + s + '</span>'; }
  function mk(q, a, wrongs, expl, hint, hq) {
    var w = uniq(wrongs.filter(function (x) { return x !== a; })).slice(0, 3); if (w.length < 3) return null;
    var p = { q: q, a: a, choices: shuffle([a].concat(w)), type: 'choice', steps: [expl], hint: hint, p: { k: 'en2', a: a } };
    if (hq) p.hintQ = hq; return p;
  }
  function add(id, name, gen) { D.addSkill(id, { name: name, grade: '中1', subj: 'en', type: 'choice', gen: gen }); }

  // 主語と be動詞・三単現
  var SUBJ = [['I', 'am', 0], ['You', 'are', 0], ['He', 'is', 1], ['She', 'is', 1], ['We', 'are', 0], ['They', 'are', 0], ['Ken', 'is', 1], ['My sister', 'is', 1], ['Yuki and Mai', 'are', 0], ['The boys', 'are', 0]];
  // 動詞：[原形, ing形, 三単現, 意味, 目的語]
  var V = [['play', 'playing', 'plays', 'する', 'soccer'], ['run', 'running', 'runs', '走る', 'in the park'], ['swim', 'swimming', 'swims', '泳ぐ', 'in the sea'], ['sit', 'sitting', 'sits', 'すわる', 'on the bench'],
    ['make', 'making', 'makes', '作る', 'a cake'], ['write', 'writing', 'writes', '書く', 'a letter'], ['use', 'using', 'uses', '使う', 'a computer'], ['dance', 'dancing', 'dances', 'おどる', 'on the stage'],
    ['study', 'studying', 'studies', '勉強する', 'English'], ['read', 'reading', 'reads', '読む', 'a book'], ['cook', 'cooking', 'cooks', '料理する', 'dinner'], ['watch', 'watching', 'watches', '見る', 'TV'],
    ['sing', 'singing', 'sings', '歌う', 'a song'], ['eat', 'eating', 'eats', '食べる', 'lunch'], ['take', 'taking', 'takes', '撮る', 'pictures'], ['clean', 'cleaning', 'cleans', 'そうじする', 'the room'], ['come', 'coming', 'comes', '来る', 'home'], ['have', 'having', 'has', '食べる', 'breakfast']];
  var ING_WHY = function (v) {
    if (/e$/.test(v[0]) && v[1] === v[0].slice(0, -1) + 'ing') return v[0] + ' は e で終わるので、<b>e をとって ing</b>。';
    if (v[1] === v[0] + v[0].slice(-1) + 'ing') return v[0] + ' は「短い母音＋子音字」で終わるので、<b>最後の文字を重ねて ing</b>。';
    return v[0] + ' は<b>そのまま ing</b>。';
  };

  // ① 現在進行形
  add('en_prog', '現在進行形（〜している）', function () {
    if (Math.random() < 0.4) { var v = pick(V); // ing形のつづり
      var ws = [v[0] + 'ing', v[0] + v[0].slice(-1) + 'ing', v[0].replace(/e$/, '') + 'ing', v[2], v[0] + 'eing'].filter(function (x) { return x !== v[1]; });
      return mk(E(v[0]) + ' の ing形は？', v[1], shuffle(ws), ING_WHY(v) + '<br>' + E(v[0] + ' → ' + v[1]), '<b>e で終わる</b>？ <b>短い母音＋子音字</b>で終わる？ を見よう。', '最後の文字は「' + v[0].slice(-1) + '」。' + (/e$/.test(v[0]) ? 'e で終わる語はどうする？' : '直前の文字も見てみよう。')); }
    var s = pick(SUBJ), v2 = pick(V), a = s[1] + ' ' + v2[1];
    var wr = [s[2] ? v2[2] : v2[0], (s[1] === 'is' ? 'are' : 'is') + ' ' + v2[1], s[1] + ' ' + v2[0], v2[1]];
    return mk(E(s[0] + ' ( &nbsp; ) ' + v2[4] + ' now.') + '<br><span class="small">（' + s[0] + ' は今 ' + v2[3] + 'ところです）</span>', a, wr, '「今〜している」は <b>be動詞（am・is・are）＋ 動詞の ing形</b>。主語が ' + s[0] + ' なので ' + s[1] + '。<br>' + E(s[0] + ' ' + a + ' ' + v2[4] + ' now.'), '「今〜しているところ」は <b>be動詞 ＋ ing形</b> の2語セット。', '主語は <b>' + s[0] + '</b>。be動詞は am・is・are のどれ？ そのあとに動詞の ing形。');
  });

  // ② 助動詞 can
  add('en_can', '助動詞 can（〜できる）', function () {
    var k = R(1, 3), s = pick(SUBJ.filter(function (x) { return x[0] !== 'I'; })), v = pick(V);
    if (k === 1) return mk(E(s[0] + ' can ( &nbsp; ) ' + v[4] + '.') + '<br><span class="small">（' + s[0] + ' は' + v[3] + 'ことができます）</span>', v[0], [v[2], v[1], v[0] + 'ed', 'to ' + v[0]], '<b>can のあとの動詞は、いつも原形</b>（s も ing もつけない）。<br>' + E(s[0] + ' can ' + v[0] + ' ' + v[4] + '.'), 'can のうしろの動詞は<b>形を変えない</b>。', 'can のすぐあとの動詞。主語が ' + s[0] + ' でも形は変わる？');
    if (k === 2) return mk(E(s[0] + ' can ' + v[0] + ' ' + v[4] + '.') + ' を疑問文にすると？<br>' + E('( &nbsp; ) ' + s[0].replace(/^(He|She|We|They|You)$/, function (m) { return m.toLowerCase(); }).replace(/^The /, 'the ').replace(/^My /, 'my ') + ' ' + v[0] + ' ' + v[4] + '?'), 'Can', ['Do', 'Does', 'Is', 'Are'], 'can の文の疑問文は、<b>can を主語の前に出す</b>。<br>' + E('Can ' + s[0].replace(/^(He|She|We|They|You)$/, function (m) { return m.toLowerCase(); }).replace(/^The /, 'the ').replace(/^My /, 'my ') + ' ' + v[0] + ' ' + v[4] + '?'), 'もとの文にある<b>助動詞</b>を前に出す。', 'もとの文で、動詞の前にある言葉は何？');
    var neg = Math.random() < 0.5;
    return mk(E('I ' + (neg ? "can't " : 'can ') + v[0] + ' ' + v[4] + '.') + ' の意味は？', neg ? v[3] + 'ことができない' : v[3] + 'ことができる', [neg ? v[3] + 'ことができる' : v[3] + 'ことができない', v[3] + 'つもりだ', v[3] + 'ところだ', v[3] + 'べきだ'], (neg ? "<b>can't（cannot）</b> ＝ 〜できない" : '<b>can</b> ＝ 〜できる'), "can ＝ できる、can't ＝ できない。", neg ? "can のうしろに n't がついているね。" : 'can の意味を思い出そう。');
  });

  // ③ 命令文：[英文（空らん）, 正解, まちがい, 日本語, 解説]
  var IMP = [
    ['( &nbsp; ) quiet in the library.', 'Be', ['Are', 'Is', 'Do'], '図書館では静かにしなさい。', 'quiet（静かな）は動詞ではないので、命令文は <b>Be</b> で始める（am・is・are の原形）。'],
    ['( &nbsp; ) careful.', 'Be', ['Are', 'Is', 'Do'], '気をつけなさい。', 'careful（注意深い）は動詞ではないので <b>Be</b> で始める。'],
    ['( &nbsp; ) kind to your friends.', 'Be', ['Are', 'Is', 'Does'], '友だちに親切にしなさい。', 'kind（親切な）は動詞ではないので <b>Be</b> で始める。'],
    ['( &nbsp; ) run in the classroom.', "Don't", ['Not', 'No', "Doesn't"], '教室で走ってはいけません。', '「〜してはいけない」は <b>Don\'t ＋ 動詞の原形</b>。'],
    ['( &nbsp; ) eat in the room.', "Don't", ['Not', 'No', "Doesn't"], '部屋の中で食べてはいけません。', '「〜してはいけない」は <b>Don\'t ＋ 動詞の原形</b>。'],
    ['( &nbsp; ) play soccer together.', "Let's", ['Let', 'Lets', "Don't"], 'いっしょにサッカーをしよう。', '「〜しよう」は <b>Let\'s ＋ 動詞の原形</b>。'],
    ['( &nbsp; ) go to the park.', "Let's", ['Let', 'Lets', "Don't"], '公園に行こう。', '「〜しよう」は <b>Let\'s ＋ 動詞の原形</b>。'],
    ['( &nbsp; ) your hands.', 'Wash', ['Washes', 'Washing', 'Washed'], '手を洗いなさい。', '命令文は<b>主語を言わず、動詞の原形</b>で始める。'],
    ['( &nbsp; ) the door, please.', 'Open', ['Opens', 'Opening', 'Opened'], 'ドアを開けてください。', '命令文は<b>動詞の原形</b>で始める。please をつけるとていねいになる。'],
    ['Please ( &nbsp; ) down.', 'sit', ['sits', 'sitting', 'sat'], 'すわってください。', 'Please のあとも<b>動詞の原形</b>。']
  ];
  add('en_imp', '命令文（〜しなさい・〜しよう）', function () {
    var it = pick(IMP);
    return mk(E(it[0]) + '<br><span class="small">（' + it[3] + '）</span>', it[1], it[2], it[4] + '<br>' + E(it[0].replace('( &nbsp; )', it[1])), '命令文は<b>動詞の原形</b>から。してはいけない＝Don\'t、しよう＝Let\'s、動詞がない文＝Be。', '日本語の文の終わりを見よう：「〜しなさい」「〜してはいけない」「〜しよう」のどれ？');
  });

  // ④ 代名詞の形：[主格, 所有格, 目的格, 所有代名詞, 日本語]
  var PR = [['I', 'my', 'me', 'mine', 'わたし'], ['you', 'your', 'you', 'yours', 'あなた'], ['he', 'his', 'him', 'his', '彼'], ['she', 'her', 'her', 'hers', '彼女'], ['we', 'our', 'us', 'ours', 'わたしたち'], ['they', 'their', 'them', 'theirs', '彼ら']];
  add('en_pron', '代名詞の形（my・me・mine など）', function () {
    var p = pick(PR), k = R(1, 3), others = PR.filter(function (x) { return x !== p; });
    if (k === 2 && p[0] === 'I') return null;
    var forms = [p[0], p[1], p[2], p[3]], fill = shuffle(others.map(function (x) { return x[k]; }));
    if (k === 1) return mk(E('This is ( &nbsp; ) bag.') + '<br><span class="small">（これは<b>' + p[4] + 'の</b>かばんです）</span>', p[1], forms.concat(fill), '「〜の」は<b>所有格</b>：my・your・his・her・our・their。<br>' + E('This is ' + p[1] + ' bag.'), '「〜の」＋名詞 の形。', '「' + p[4] + 'の」を表す形は？ うしろに bag（名詞）が来るよ。');
    if (k === 2) return mk(E('I like ( &nbsp; ) very much.') + '<br><span class="small">（わたしは<b>' + p[4] + 'が</b>大好きです）</span>', p[2], forms.concat(fill), '動詞のあと（「〜を・〜に」）は<b>目的格</b>：me・you・him・her・us・them。<br>' + E('I like ' + p[2] + ' very much.'), '動詞 like の<b>うしろ</b>に来る形。', '動詞のうしろに置くときの「' + p[4] + '」の形は？');
    if (p[0] === 'I') return mk(E('This bag is ( &nbsp; ).') + '<br><span class="small">（このかばんは<b>わたしのもの</b>です）</span>', 'mine', forms.concat(fill.map(function (x) { return x; })), '「〜のもの」は<b>所有代名詞</b>：mine・yours・his・hers・ours・theirs。<br>' + E('This bag is mine.'), '「〜のもの」は1語で言える。', '「' + p[4] + 'のもの」を1語で言うと？');
    return mk(E('This bag is ( &nbsp; ).') + '<br><span class="small">（このかばんは<b>' + p[4] + 'のもの</b>です）</span>', p[3], forms.concat(shuffle(others.map(function (x) { return x[3]; }))), '「〜のもの」は<b>所有代名詞</b>：mine・yours・his・hers・ours・theirs。<br>' + E('This bag is ' + p[3] + '.'), '「〜のもの」は1語で言える。', '「' + p[4] + 'のもの」を1語で言うと？');
  });

  var g = D.GROUPS.filter(function (x) { return x.subj === 'en'; })[0];
  if (g) ['en_prog', 'en_can', 'en_imp', 'en_pron'].forEach(function (id) { if (g.ids.indexOf(id) < 0) g.ids.push(id); });

  var L = window.Lessons && window.Lessons.L; if (!L) return;
  L.en_prog = { goal: '現在進行形', slides: [
    { t: 'talk', h: '今日のテーマ', b: '「サッカーをする」と「今サッカーをしているところ」はちがう。今まさにしていることを言う形。' },
    { t: 'rule', h: 'きまり', b: '<b>be動詞（am・is・are）＋ 動詞の ing形</b><br>ing のつけ方：ふつうはそのまま／<b>e で終わる</b>→ e をとる（make → making）／<b>短い母音＋子音字</b>→ 最後の文字を重ねる（run → running）' },
    { t: 'ex', h: 'いっしょに', q: 'Ken ＿ soccer now.（ケンは今サッカーをしている）', s: ['主語は Ken（1人）→ be動詞は is', 'play の ing形は playing', E('Ken <b>is playing</b> soccer now.')] },
    { t: 'q', h: 'やってみよう', q: 'swim の ing形は？', o: ['swimming', 'swiming', 'swimeing', 'swims'], a: 0, why: '短い母音（i）＋子音字（m）で終わるので m を重ねて swimming' },
    { t: 'trap', h: 'よくあるミス', ng: E('Ken playing soccer now.'), ok: E('Ken <b>is</b> playing soccer now.'), b: 'ing形だけではダメ。<b>be動詞とセット</b>。' }
  ] };
  L.en_can = { goal: '助動詞 can', slides: [
    { t: 'talk', h: '今日のテーマ', b: '「泳げる」「ピアノがひける」。できることを言うときは can。' },
    { t: 'rule', h: 'きまり', b: '<b>can ＋ 動詞の原形</b>（主語が he でも s はつけない）<br>疑問文：<b>Can ＋ 主語 ＋ 原形 …?</b><br>否定文：<b>can\'t（cannot）＋ 原形</b>' },
    { t: 'ex', h: 'いっしょに', q: 'She ＿ the piano.（彼女はピアノがひける）', s: ['「できる」なので can', 'can のあとは原形 play', E('She <b>can play</b> the piano.')] },
    { t: 'q', h: 'やってみよう', q: E('He can ( ) fast.') + '（彼は速く走れる）', o: ['run', 'runs', 'running', 'ran'], a: 0, why: 'can のあとは原形。主語が he でも runs にしない。' },
    { t: 'trap', h: 'よくあるミス', ng: E('He can swims.'), ok: E('He can <b>swim</b>.'), b: 'can があったら、動詞は<b>原形</b>のまま。' }
  ] };
  L.en_imp = { goal: '命令文', slides: [
    { t: 'talk', h: '今日のテーマ', b: '「〜しなさい」「〜してはいけない」「〜しよう」。相手に何かをすすめる文。' },
    { t: 'rule', h: 'きまり', b: '〜しなさい：<b>動詞の原形</b>で始める（主語は言わない）<br>〜してはいけない：<b>Don\'t ＋ 原形</b><br>〜しよう：<b>Let\'s ＋ 原形</b><br>動詞がない文（静かに・親切に）：<b>Be</b> で始める' },
    { t: 'ex', h: 'いっしょに', q: '静かにしなさい。', s: ['quiet（静かな）は動詞ではない', 'だから Be で始める', E('<b>Be</b> quiet.')] },
    { t: 'q', h: 'やってみよう', q: E('( ) run here.') + '（ここで走ってはいけません）', o: ["Don't", 'Not', 'No', "Doesn't"], a: 0, why: '「〜してはいけない」は Don\'t ＋ 原形。' },
    { t: 'trap', h: 'よくあるミス', ng: E('Are quiet.'), ok: E('<b>Be</b> quiet.'), b: '命令文は原形で始める。am・is・are の原形は <b>be</b>。' }
  ] };
  L.en_pron = { goal: '代名詞の形', slides: [
    { t: 'talk', h: '今日のテーマ', b: '「わたし」も、文の中の場所で I・my・me・mine と形が変わる。' },
    { t: 'rule', h: '表で覚えよう', b: '<table class="ls-tbl"><tr><th></th><td>〜は</td><td>〜の</td><td>〜を</td><td>〜のもの</td></tr><tr><th>わたし</th><td>I</td><td>my</td><td>me</td><td>mine</td></tr><tr><th>あなた</th><td>you</td><td>your</td><td>you</td><td>yours</td></tr><tr><th>彼</th><td>he</td><td>his</td><td>him</td><td>his</td></tr><tr><th>彼女</th><td>she</td><td>her</td><td>her</td><td>hers</td></tr><tr><th>わたしたち</th><td>we</td><td>our</td><td>us</td><td>ours</td></tr><tr><th>彼ら</th><td>they</td><td>their</td><td>them</td><td>theirs</td></tr></table>' },
    { t: 'ex', h: 'いっしょに', q: 'わたしは彼が好き。', s: ['「彼を」は動詞 like のうしろ → him', E('I like <b>him</b>.')] },
    { t: 'q', h: 'やってみよう', q: E('This is ( ) pen.') + '（これは彼女のペンです）', o: ['her', 'she', 'hers', 'him'], a: 0, why: '「〜の」＋名詞なので所有格 her。' },
    { t: 'trap', h: 'よくあるミス', ng: E('I like he.'), ok: E('I like <b>him</b>.'), b: '動詞のうしろは<b>目的格</b>（me・him・her・us・them）。' }
  ] };
})();
