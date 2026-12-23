// つまずき探し：英語（小学校）の単元ごとの止まり所。「音」「意味」「ならび（語順）」のどこで止まったかを分ける。
// 新しい事実は書かない：音は端末の読み上げ（🔊）、ちがう所の色分けは選択肢から計算、質問のことばの意味は辞書データ JMdict で確認したものだけ。
(function () {
  'use strict';
  var S = window.Stuck; if (!S || !S.addChoice) return;
  var C = S.ch, plain = C.plain, quiz = C.quiz, add = S.addChoice;
  function T(fig, say) { return { fig: fig, say: say, chk: [] }; }
  function eq(x) { return C.eq(x); }
  function box(h) { return '<div class="st-qbox">' + h + '</div>'; }
  function at(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function sayB(t) { return '<button class="say-mini" data-act="say" data-v="' + at(t) + '" aria-label="聞く">🔊</button> <button class="say-mini" data-act="say-slow" data-v="' + at(t) + '" aria-label="ゆっくり聞く">🐢</button>'; }
  function txt(v) { return String(v._q || '').replace(/<[^>]+>/g, ''); }
  function enWord(v) { var m = /<span class="en">([^<]+)<\/span>/.exec(String(v._q || '')); return m ? m[1] : (/^([A-Za-z][A-Za-z' .-]*) の意味は/.exec(txt(v)) || [])[1] || ''; }
  function isEn(s) { return /^[A-Za-z0-9' ,.?!()-]+$/.test(plain(s).replace(/\s/g, ' ')) && /[A-Za-z]/.test(s); }
  function sentChoices(v) { return (v._ch || []).every(function (c) { return isEn(String(c)) && String(c).trim().split(/\s+/).length >= 2; }); }
  function ej(v) { return !v._say && /の意味は/.test(txt(v)) && !!enWord(v); }
  function je(v) { return /を英語で言うと/.test(txt(v)); }
  function lsWord(v) { return !!v._say && /単語/.test(txt(v)); }
  function lsQ(v) { return !!v._say && /質問への答え/.test(txt(v)); }
  // 質問のはじめのことば（意味は辞書データ JMdict で確認：何・どこ・いつ・誰・何歳・幾つ・何時・幾ら）
  var WH = [['What', '何'], ['Where', 'どこ'], ['When', 'いつ'], ['Who', 'だれ'], ['How old', '何さい'], ['How many', 'いくつ'], ['What time', '何時'], ['How much', 'いくら']];

  // ① 音：英語が読めない・聞き取れない
  var sound = { k: 'e_sound', cat: 'first', lab: '英語の<b>読み方（音）</b>がわからない・聞き取れない', when: function (v) { return ej(v) || lsWord(v); },
    teach: function (v) { var w = v._say || enWord(v); return [
      T(box('<span class="en" style="font-size:22px">' + (v._say ? '？' : w) + '</span>　' + sayB(w)), '🔊 で聞いて、<b>声に出してまねしよう</b>。🐢 でゆっくりも聞ける。何回聞いてもいい'),
      T(eq('カタカナ語に、にていない？'), '英語から来た<b>カタカナ語</b>と音がにていることがある。聞こえた音を、カタカナで書いてみよう'),
      T(eq('4つの意味を1つずつ'), '聞いた音と、4つの意味を1つずつ見くらべよう。<b>ちがうと思うもの</b>から消していこう')]; },
    test: function (v) { return C.other(v) || C.same(v); } };
  // ② 音：4つの英語が読めない（日本語→英語）
  var say4 = { k: 'e_say4', cat: 'first', lab: '4つの英語が<b>読めない</b>（どれがどの音かわからない）', when: je,
    teach: function (v) { return [
      T(box((v._ch || []).map(function (c) { return '<span class="en">' + c + '</span> ' + sayB(c); }).join('<br>')), '1つずつ 🔊 で聞いてみよう'),
      T(eq('聞いたことのある音は？'), 'テレビや本で<b>聞いたことのある英語</b>の音がないか考えよう。「' + ((/「([^」]+)」/.exec(txt(v)) || [])[1] || '') + '」に合いそうなものは？'),
      T(eq('つづりの1文字目を見る'), 'まだわからないときは「ヒント」で<b>つづりの1文字目</b>を見て、合うものをさがそう')]; },
    test: function (v) { return C.other(v) || C.same(v); } };
  // ③ ならび：英文のどこがちがうのか
  function diff(ch) {
    var ws = ch.map(function (c) { return String(c).replace(/<[^>]+>/g, '').trim().split(/\s+/); });
    var cnt = {}; ws.forEach(function (w) { var seen = {}; w.forEach(function (x) { var k = x.toLowerCase().replace(/[.,?!]/g, ''); if (!seen[k]) { seen[k] = 1; cnt[k] = (cnt[k] || 0) + 1; } }); });
    return ws.map(function (w) { return w.map(function (x) { var k = x.toLowerCase().replace(/[.,?!]/g, ''); return cnt[k] === ch.length ? x : '<b class="st-hl" style="text-decoration:underline">' + x + '</b>'; }).join(' '); });
  }
  var order = { k: 'e_diff', cat: 'first', lab: '4つの英文の<b>どこがちがうのか</b>わからない', when: function (v) { return sentChoices(v); },
    teach: function (v) { var d = diff(v._ch || []), hw = WH.filter(function (x) { return x[0].indexOf(' ') < 0 && (v._ch || []).some(function (c) { return String(c).indexOf(x[0] + ' ') === 0; }); }); var st = [
      T(box(d.map(function (x) { return '<span class="en">' + x + '</span>'; }).join('<br>')), '4つの文で、<b>色のついた所だけ</b>がちがう。ほかは同じだから、そこだけ考えればいい'),
      T(eq('ちがう所は、何のことば？'), 'ちがう所が「ことばの<b>形</b>（-ing・-ed など）」か、「ことばの<b>ならび</b>」か、「ことばの<b>種類</b>」かを見よう'),
      T(eq('問題の日本語と見くらべる'), '問題の日本語の、どのことばにあたるかを考えて、合うものをえらぼう')];
      if (hw.length >= 2) st.splice(2, 0, T(box(hw.map(function (x) { return '<b class="en">' + x[0] + '</b> ＝ ' + x[1]; }).join('<br>')), '文のはじめのことばの意味（辞書データ JMdict で確認）'));
      return st; },
    test: function (v) { return C.other(v) || C.same(v); } };
  // ④ 意味：質問のはじめのことば
  var wh = { k: 'e_wh', cat: 'mean', lab: '質問のはじめのことば（What・Where など）の意味がわからない', when: lsQ,
    teach: function (v) { return [
      T(box('質問をもう一度 ' + sayB(v._say)), '質問の<b>はじめのことば</b>をよく聞こう'),
      T(box(WH.map(function (x) { return '<b class="en">' + x[0] + '</b> ＝ ' + x[1]; }).join('<br>')), '意味は辞書データ JMdict で確認'),
      T(eq('答えの中に、それに合うものは？'), '「どこ」なら場所、「いつ」なら日にちや時、「何さい」なら年れい。それに合う答えをさがそう')]; },
    test: function () { var x = C.shuf(WH.slice(0, 4)); return quiz('<span class="en">' + x[0][0] + '</span> の意味は？', x[0][1], [x[1][1], x[2][1]], x[0][0] + ' ＝ ' + x[0][1] + '（辞書データ JMdict で確認）'); } };
  // ⑤ 大文字・小文字
  var UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LO = UP.toLowerCase();
  var abc = { k: 'e_abc', cat: 'first', lab: '大文字と小文字の形が、むすびつかない',
    teach: function (v) { var m = /(大文字|小文字) ([A-Za-z]) の/.exec(txt(v)), ch = m ? m[2] : ''; var i = (m && m[1] === '大文字' ? UP : LO).indexOf(ch);
      return [T(eq('ABCの歌で数える'), '「' + ch + '」は ABC の<b>何番目</b>かな？ A から順に、指で数えてみよう'),
        T(box('<span class="en" style="letter-spacing:2px">' + (m && m[1] === '大文字' ? LO : UP).split('').join(' ') + '</span>'), (m && m[1] === '大文字' ? '小文字' : '大文字') + 'の ABC。同じ<b>' + (i + 1) + '番目</b>の字をさがそう'),
        T(eq('形のにた字に注意'), 'b と d、p と q のように、形がにている字は<b>向き</b>をよく見よう')]; },
    test: function (v) { return C.other(v) || C.same(v); } };

  // ⑥ 〜ing の形とつづり（例は、このアプリの問題の解説にあるもの）
  var ING = [['そのまま ＋ ing', 'cook', 'cooking'], ['e をとって ＋ ing', 'dance', 'dancing'], ['最後の字を重ねて ＋ ing', 'run', 'running']], ING2 = [['そのまま ＋ ing', 'read', 'reading'], ['e をとって ＋ ing', 'make', 'making'], ['最後の字を重ねて ＋ ing', 'swim', 'swimming']];
  var ing = { k: 'e_ing', cat: 'first', lab: '（ ）に<b>どの形</b>が入るか・つづりがわからない',
    teach: function (v) { var t = txt(v); return [
      T(box('<span class="en">' + t.replace(/（.*$/, '') + '</span><br>' + ((/（[^）]+）/.exec(t) || [''])[0])), '日本語の「〜する<b>の</b>が」「〜する<b>こと</b>」にあたる所が（ ）。like・enjoy のあとは <b>〜ing</b> の形'),
      T(box(ING.map(function (x, i) { var e = x[2] === v._a ? ING2[i] : x; return '<b>' + e[0] + '</b>：<span class="en">' + e[1] + ' → ' + e[2] + '</span>'; }).join('<br>')), 'つづりは3つの形がある（例はこのアプリの問題の解説から）'),
      T(eq('4つを1字ずつ見くらべる'), '-ing で終わるものの中で、<b>つづりが正しい</b>ものはどれかな')]; },
    test: function (v) { return C.other(v) || C.same(v); } };

  ['en_word', 'en_word2', 'en_word3', 'en_word4', 'en_word5'].forEach(function (id) { add(id, function () { return { probe: [], pts: [sound, say4] }; }); });
  add('en_listen', function () { return { probe: [], pts: [sound, wh, order] }; });
  add('en_phrase', function () { return { probe: [], pts: [order] }; });
  add('en_ing', function () { return { probe: [], pts: [ing] }; });
  add('en_abc', function () { return { probe: [], pts: [abc] }; });
})();
