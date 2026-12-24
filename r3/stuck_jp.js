// つまずき探し：国語の単元ごとの止まり所。
// 「やり方」（どこを見るか・どう聞くか）はアプリのやり方としてのせる。ことばの意味は、ことばじてん（glossary.js、確かめずみ）と、
// それぞれの問題にすでについている出典つきの解説だけを使う。学習指導要領解説 国語編の文は「」で引用し、出典名を書く。
(function () {
  'use strict';
  var S = window.Stuck; if (!S || !S.addChoice) return;
  var C = S.ch, eq = C.eq, plain = C.plain, quiz = C.quiz, add = S.addChoice;
  var KAI = '（小学校学習指導要領解説 国語編）';
  function gl(w) { var G = window.Glossary, g = G && G.get(w); return g ? String(g.m || '') : ''; }
  function T(fig, say) { return { fig: fig, say: say, chk: [] }; }
  function hl(x) { return '<b class="st-hl">' + x + '</b>'; }
  function qt(v) { return String(v._qs || v._q || '').replace(/<[^>]+>/g, ''); }
  function quote(v) { var m = /「([^」]+)」/.exec(String(v._qs || v._q).replace(/<[^>]+>/g, '')); return m ? m[1] : ''; }
  // 文をことばのまとまり（空白で区切ってある）にして、チップで見せる
  function chips(sent, mark) { return '<div class="st-chips">' + sent.split(/[\s　]+/).filter(Boolean).map(function (w) { return '<span class="' + (mark && mark(w) ? 'on' : '') + '">' + w + '</span>'; }).join('') + '</div>'; }
  function box(h, sm) { return '<div class="st-qbox' + (sm ? ' st-sm' : '') + '">' + h + '</div>'; }

  // ===== 主語・述語・修飾語 =====
  add('jp_gram', function () { return { probe: ['g_pred', 'g_subj', 'g_mod'], pts: [
    { k: 'g_pred', cat: 'mean', lab: '「述語」がどれのことか わからない', when: function (v) { return /述語/.test(qt(v)); },
      teach: function (v) { var s = quote(v); return [T(chips(s), '述語＝' + gl('述語')), T(chips(s), 'ことばを1つずつ見て、「<b>どうする？</b>」「<b>どうした？</b>」「<b>どんなだ？</b>」の答えになるものをさがそう'), T(eq('？'), 'この文で「どうした（どうする）」にあたることばは、どれかな？ さっきの問題でえらぼう')]; },
      test: function () { return quiz('文の中の「どうする・どんなだ・何だ」にあたる言葉を何という？', '述語', ['主語', '修飾語'], '述語＝' + gl('述語')); } },
    { k: 'g_subj', cat: 'mean', lab: '「主語」がどれのことか わからない', when: function (v) { return /主語/.test(qt(v)); },
      teach: function (v) { var s = quote(v); return [T(chips(s), '主語＝' + gl('主語')), T(chips(s), 'まず「<b>どうした？</b>」にあたる述語を見つける。それから「<b>だれが</b>（何が）〇〇した？」と聞いてみよう'), T(eq('？'), '「だれが（何が）」の答えになることばを、さっきの問題でえらぼう。「〜の」で終わることばは、ほかのことばをくわしくしていることが多いので気をつけて')]; },
      test: function () { return quiz('文の中の「だれが・何が」にあたることばを何という？', '主語', ['述語', '修飾語'], '主語＝' + gl('主語')); } },
    { k: 'g_mod', cat: 'mean', lab: '「くわしくしている言葉」の見つけ方がわからない', when: function (v) { return /くわしく/.test(qt(v)); },
      teach: function (v) { var s = quote(v), t = (/「([^」]+)」をくわしく/.exec(qt(v)) || [])[1] || ''; return [T(chips(s, function (w) { return t && w.indexOf(t) === 0; }), '修飾語＝' + gl('修飾語')), T(eq(hl(t || '？')), '「' + t + '」に、<b>前の言葉</b>を1つずつつなげて読もう'), T(eq('？'), '「<b>だれの？</b>」「<b>どんな？</b>」「<b>どのくらい？</b>」の答えになって、意味がつながるものが、くわしくしている言葉')]; },
      test: function () { return quiz('ほかの言葉をくわしくする言葉を何という？', '修飾語', ['主語', '述語'], '修飾語＝' + gl('修飾語')); } }
  ] }; });

  // ===== つなぎことば（接続語）=====
  var CONJ = [['だから', '前が理由で、あとが結果'], ['しかし・けれども・それでも', '前と反対のこと（予想とちがうこと）が続く'], ['つまり', '前のことを言いかえる'], ['なぜなら', 'あとの文で理由を説明する（〜からだ）'], ['そのうえ・また', '前のことに付け足す'], ['それから', 'したことを順番にならべる'], ['それとも・または', 'どちらかを選ぶ'], ['さて', '話題を変える']];
  add('jp_conj', function () { return { probe: ['c_rel'], pts: [
    { k: 'c_rel', cat: 'first', lab: '（　）の前と後ろを、どう見くらべればいいかわからない', when: function (v) { return /（　）/.test(qt(v)); },
      teach: function (v) { var s = quote(v), m = s.split(/（　）、?/), a = (m[0] || '').replace(/。$/, ''), b = (m[1] || '').replace(/。$/, ''); return [T(box('前：' + hl(a) + '<br>後ろ：' + hl(b)), '（　）の<b>前</b>と<b>後ろ</b>を分けて読む'), T(box(CONJ.map(function (c) { return '<b>' + c[0] + '</b>：' + c[1]; }).join('<br>'), 1), '前と後ろが<b>どんな関係</b>かで、つなぎことばが決まる（意味は辞書データ JMdict で確認）'), T(eq('前 → 後ろ は どんな関係？'), '「理由→結果」「反対」「言いかえ」「付け足し」「どちらか」… どれに近いかな')]; },
      test: function () { var c = C.shuf(CONJ).slice(0, 3); return quiz('「' + c[0][1] + '」ときの、つなぎことばは？', c[0][0].split('・')[0], [c[1][0].split('・')[0], c[2][0].split('・')[0]], c[0][0] + '：' + c[0][1] + '（辞書データ JMdict で確認）'); } }
  ] }; });

  // ===== 敬語 =====
  add('jp_keigo', function () { return { probe: ['k_who', 'k_kind'], pts: [
    { k: 'k_who', cat: 'first', lab: '尊敬語か謙譲語か、どうやって決めるかわからない', when: function (v) { return /（　）/.test(qt(v)); },
      teach: function (v) { return [T(box(String(v._qs || v._q)), '（　）の動作を<b>するのはだれ？</b> をまず考える'), T(box('<b>目上の人・相手</b>の動作 → <b>尊敬語</b>（' + gl('尊敬語') + '）<br><b>自分</b>（自分の家族も）の動作 → <b>謙譲語</b>（' + gl('謙譲語') + '）'), 'だれの動作かで、使う敬語が決まる（文化審議会答申「敬語の指針」）'), T(eq('だれの動作？ → どちらの敬語？'), '自分の家族のことを、外の人に話すときは「自分の側」と考える')]; },
      test: function () { var r = Math.random() < 0.5; return r ? quiz('先生（目上の人）の動作を高めて言う敬語は？', '尊敬語', ['謙譲語', '丁寧語'], '尊敬語＝' + gl('尊敬語')) : quiz('自分の動作をへりくだって言う敬語は？', '謙譲語', ['尊敬語', '丁寧語'], '謙譲語＝' + gl('謙譲語')); } },
    { k: 'k_kind', cat: 'mean', lab: '「尊敬語」「謙譲語」「丁寧語」のちがいがわからない',
      teach: function () { return [T(box('<b>尊敬語</b>：' + gl('尊敬語') + '<br><span class="small">例：いらっしゃる・おっしゃる・めしあがる・ご覧になる</span>'), ''), T(box('<b>謙譲語</b>：' + gl('謙譲語') + '<br><span class="small">例：うかがう・申す・いただく・拝見する・参る</span>'), ''), T(box('<b>丁寧語</b>：' + gl('丁寧語')), '例はこのアプリの問題の解説（文化審議会答申「敬語の指針」）から')]; },
      test: function () { return quiz('「です・ます」をつけて、ていねいに言う敬語は？', '丁寧語', ['尊敬語', '謙譲語'], '丁寧語＝' + gl('丁寧語')); } }
  ] }; });

  // ===== 熟語の組み立て =====
  var JUKU = [['似た意味の漢字', '岩石（岩＝いわ、石＝いし）'], ['反対の意味の漢字', '売買（売る ⇔ 買う）'], ['上が下をくわしくする', '急行（急いで → 行く）'], ['下が「〜を・〜に」にあたる', '乗車（車に乗る）'], ['上が下を打ち消す', '未完（まだ完成していない）']];
  add('jp_juku', function () { return { probe: ['j_read'], pts: [
    { k: 'j_read', cat: 'first', lab: 'どうやって組み立てを見分けるかわからない',
      teach: function (v) { var w = (/「(.{2})」/.exec(qt(v)) || [])[1] || ''; return [T(eq(w ? hl(w[0]) + ' ＋ ' + hl(w[1]) : '？'), '熟語を<b>1字ずつ</b>に分けて、それぞれの字を、意味がわかる言葉（訓読みなど）にしてみる'), T(box(JUKU.map(function (j) { return '<b>' + j[0] + '</b>' + (w && j[1].indexOf(w) === 0 ? '' : '：' + j[1]); }).join('<br>'), 1), '5つの組み立て（分け方はアプリでえらんだもの。例の字の意味は KANJIDIC2 で確認）'), T(eq('2つの字をつないで文にすると？'), '「〜を…する」と読めたら下が「〜を・〜に」、「〜ない」なら打ち消し。どれに近いかな')]; },
      test: function () { var j = C.shuf(JUKU).slice(0, 3); return quiz('「' + j[0][1].replace(/（.*/, '') + '」の組み立ては？', j[0][0], [j[1][0], j[2][0]], j[0][1]); } }
  ] }; });

  // ===== 読み取り（短い文章・長い文章）=====
  function readPt(id) {
    return { k: 'r_where', cat: 'first', lab: '文章の<b>どこを見れば</b>答えがわかるのかわからない', noTest: true, keep: true,
      teach: function (v) {
        var q = qt(v), tip;
        if (/理由|なぜ|わけ/.test(q)) tip = '「<b>理由</b>」を聞かれている。文章の中の「<b>〜から</b>」「<b>〜ので</b>」「<b>〜ため</b>」の近くをさがそう';
        else if (/さして|さす/.test(q)) tip = '「<b>さしている</b>もの」を聞かれている。その言葉より<b>前</b>の文から候補をさがし、その言葉の所に入れて読んで、意味が通るかためそう';
        else if (/番目|順/.test(q)) tip = '「<b>順番</b>」を聞かれている。「<b>まず</b>」「<b>次に</b>」「<b>最後に</b>」などの順番の目じるしをさがそう';
        else if (/言いたい|考え|筆者|意見/.test(q)) tip = '「<b>筆者の考え</b>」を聞かれている。「<b>だから</b>」「<b>つまり</b>」のあとや、「〜べきだ」「〜と考える」と書いてある文を見よう';
        else if (/気持ち|思った|心/.test(q)) tip = '「<b>気持ち</b>」を聞かれている。人物の<b>したこと・言ったこと・様子</b>（会話や行動）から考えよう';
        else tip = '問いの中のことばと<b>同じことば</b>が、文章のどこに出てくるかをさがそう。答えはその近くにある';
        var s = [T(eq('何を聞かれている？'), tip)];
        s.push(T(eq('答えは、文章の中にある'), '答えは自分の想像ではなく、<b>文章に書いてあること</b>から見つける。「たぶんこうだろう」ではなく、<b>書いてある所</b>を指でさそう'));
        s.push(T(eq('見つけた所と、4つの答えを見くらべる'), '書いてあることと<b>合わない</b>答えから消していこう'));
        return s;
      } };
  }
  ['jp_read', 'jp_read2', 'jp_long'].forEach(function (id) { add(id, function () { return { probe: [], pts: [readPt(id)] }; }); });

  // ===== こそあど言葉 =====
  add('jp_kosoado', function () { return { probe: ['ko_ref'], pts: [
    { k: 'ko_ref', cat: 'first', lab: 'こそあど言葉が、何をさしているか見つけられない', when: function (v) { return /さ(す|して)/.test(qt(v)) && /「[^」]+。[^」]*」/.test(qt(v)); },
      teach: function (v) { var s = quote(v); return [T(box(s), 'こそあど言葉は、ふつう<b>それより前</b>に出てきたものをさす'), T(eq('前の文から、候補をさがす'), 'こそあど言葉より前にある「もの・場所・こと」を、いくつかぬき出そう'), T(eq('入れて読んでみる'), '候補を、こそあど言葉の所に<b>入れて読んで</b>、意味が通るものが答え')]; },
      test: function () { return quiz('「話し手からも相手からも遠い物」をさすのは？', 'あれ', ['これ', 'それ'], 'これ＝話し手に近い、それ＝相手に近い、あれ＝どちらからも遠い（辞書データ JMdict で確認）'); } },
    { k: 'ko_dist', cat: 'mean', lab: '「これ・それ・あれ・どれ」のちがいがわからない',
      teach: function () { return [T(box('<b>これ</b>：話し手に近い<br><b>それ</b>：相手に近い<br><b>あれ</b>：どちらからも遠い<br><b>どれ</b>：どれかわからない'), '話している<b>自分</b>に近いか、聞いている<b>相手</b>に近いか、どちらからも<b>遠い</b>かで使い分ける（近い・遠いは辞書データ JMdict で確認）'), T(eq('問題の「だれに近い？」を見る'), '問題文に「話し手（自分）に近い」とあれば「こ」、「相手に近い」とあれば「そ」、「どちらからも遠い」なら「あ」から始まる言葉')]; },
      test: function () { return quiz('「話している相手に近い物」をさすのは？', 'それ', ['これ', 'あれ'], 'それ＝相手に近い（辞書データ JMdict で確認）'); } }
  ] }; });

  // ===== 比喩・反復 =====
  add('jp_hiyu', function () { return { probe: ['h_kind'], pts: [
    { k: 'h_kind', cat: 'mean', lab: '「比喩」「反復」がどういうものかわからない',
      teach: function () { return [T(box('<b>比喩</b>：あるものを、別のものに<b>たとえて</b>いう言い方'), '目じるし：「まるで〜のように」「〜みたいな」（もとの説明：「比喩とは，あるものを別のものにたとえて表現することである。」小学校学習指導要領解説 国語編）'), T(box('<b>反復</b>：同じことばや、にたことばを<b>くり返す</b>言い方'), 'れい：「ずんずん、ずんずん進んだ」（もとの説明：「反復とは，同一又は類似した表現を繰り返すこと」小学校学習指導要領解説 国語編）'), T(eq('4つの文を1つずつ見る'), '「〜のように」があるか、同じことばを<b>くり返して</b>いるかを見よう')]; },
      test: function () { return quiz('あるものを別のものにたとえて表現することを何という？', '比喩', ['反復', '会話文'], '解説：「比喩とは，あるものを別のものにたとえて表現することである。」' + KAI); } }
  ] }; });

  // ===== 事実と意見 =====
  add('jp_fact', function () { return { probe: ['f_how'], pts: [
    { k: 'f_how', cat: 'first', lab: '事実と意見の見分け方がわからない', when: function (v) { return /事実|意見|感想/.test(qt(v)); },
      teach: function () { return [T(box('<b>事実</b>：だれが確かめても同じになること（数・日にち・起きたこと）<br><b>意見</b>：書いた人・話す人の<b>考え</b><br><b>感想</b>：見たり聞いたりして<b>感じたこと</b>'), 'このアプリの問題の解説で使っている見分け方'), T(eq('文の終わりを見る'), '「〜と思う」「〜べきだ」「〜ほうがよい」「〜てほしい」で終わる文は、意見のことが多い')]; },
      test: function () { return quiz('「今日の練習は2時間だった。」は事実？ 意見？', '事実', ['意見', 'どちらでもない'], '2時間だったことは、だれが確かめても同じ → 事実'); } }
  ] }; });

  // ===== 同じ読みの漢字（同訓）・漢字の書き =====
  function ctxPt(lab) {
    return { k: 'w_ctx', cat: 'first', lab: lab,
      teach: function (v) { return [T(box(String(v._qs || v._q)), '（　）や「　」の<b>前と後ろ</b>のことばを見る。どんな<b>意味</b>で使われているかを考える'), T(eq('4つの字を1つずつ'), 'それぞれの字を使った、<b>知っている言葉</b>を思い出そう。その言葉の意味と、問題の文の意味が合う字をえらぶ'), T(eq('意味が合う字は？'), '形がにている字は、<b>意味</b>で見分けよう')]; } };
  }
  add('jp_doukun', function () { return { probe: [], pts: [ctxPt('同じ読みの字のうち、どれを使うかわからない')] }; });
  add('jp_kaki', function () { return { probe: [], pts: [ctxPt('形のにた字で、まよってしまう')] }; });
  add('jp_kaki2', function () { return { probe: [], pts: [ctxPt('形のにた字で、まよってしまう')] }; });

  // ===== 漢字の読み =====
  function yomiPt() {
    return { k: 'y_split', cat: 'first', lab: 'どう読めばいいか、手がかりがない',
      teach: function (v) { var w = (/「([^」]+)」/.exec(qt(v)) || [])[1] || qt(v).replace(/の読みは[？?]$/, '').trim(); return [T(eq(w.split('').map(hl).join(' ')), '熟語を<b>1字ずつ</b>に分ける'), T(eq('同じ字が入った言葉は？'), 'それぞれの字が入った、<b>知っている言葉</b>を思い出して、その読み方をつなげてみよう'), T(box('音読み：' + gl('音読み') + '<br>訓読み：' + gl('訓読み')), '熟語では音読みどうしのことも、訓読みがまじることもある。4つの答えを声に出して読みくらべよう')]; } };
  }
  ['jp_yomi', 'jp_yomi2', 'jp_yomi3', 'jp_yomi4'].forEach(function (id) { add(id, function () { return { probe: [], pts: [yomiPt()] }; }); });

  // ===== 反対語・熟語の意味 =====
  var ANT = [['上昇', '下降'], ['前進', '後退'], ['長所', '短所']];
  add('jp_anto', function () { return { probe: [], pts: [
    { k: 'a_char', cat: 'first', lab: '反対の言葉の見つけ方がわからない',
      teach: function (v) { var w = (/「([^」]+)」/.exec(qt(v)) || [])[1] || ''; return [T(eq(w.split('').map(hl).join(' ')), '反対語＝' + gl('反対語') + 'まず言葉の<b>意味</b>を考える'), T(eq('1字ずつの反対は？'), '1字ずつ反対を考えると見つかることがある（例：' + ANT.filter(function (x) { return x[0] !== w && x[1] !== w && x[0] !== v._a && x[1] !== v._a; }).slice(0, 1).map(function (x) { return '<b>' + x[0].charAt(0) + '</b>' + x[0].slice(1) + ' ⇔ <b>' + x[1].charAt(0) + '</b>' + x[1].slice(1); }).join('') + '。意味は辞書データ JMdict で確認）'), T(eq('4つの答えを入れかえてみる'), '「' + w + '」と、えらんだ言葉を<b>入れかえて</b>文にすると、反対の意味になるかためそう')]; } }
  ] }; });
  add('jp_imi', function () { return { probe: [], pts: [
    { k: 'i_split', cat: 'first', lab: '熟語の意味の考え方がわからない',
      teach: function (v) { var w = (/「([^」]+)」/.exec(qt(v)) || [])[1] || ''; return [T(eq(w.split('').map(hl).join(' ＋ ')), '熟語を<b>1字ずつ</b>に分けて、それぞれの字の意味を考える'), T(eq('つなげて読む'), '1字ずつの意味を<b>つなげる</b>と、熟語の意味がわかる（このアプリの解説のやり方）')]; } }
  ] }; });

  // ===== 四字熟語・ことわざ・故事成語 =====
  add('jp_yoji', function () { return { probe: [], pts: [
    { k: 'y_mean', cat: 'first', lab: '（　）に入る字の考え方がわからない',
      teach: function (v) { var st = plain((v._st || [])[0] || ''), mean = (st.split('：')[1] || '').replace(/（.*$/, '').split(String(v._a)).join('○'); return [T(eq('まず意味を知る'), mean ? 'この四字熟語の意味は「' + mean + '」（意味は辞書データ JMdict で確認）' : '四字熟語の意味を思い出そう'), T(eq('意味に合う字は？'), '4つの字それぞれの<b>意味</b>を考えて、熟語の意味に合うものをえらぼう')]; } }
  ] }; });
  add('jp_kotowaza', function () { return { probe: [], pts: [
    { k: 'kt_pic', cat: 'first', lab: 'ことわざの意味の考え方がわからない',
      teach: function () { return [T(eq('まず、そのまま絵にする'), 'ことわざ＝' + gl('ことわざ') + 'ことばの<b>ようす</b>を頭の中で絵にしてみよう'), T(eq('何をたとえている？'), 'その絵が、人の<b>どんな行動や気持ち</b>にあてはまるかを考える'), T(eq('4つの答えを1つずつ'), 'えらんだ意味で、ことわざの<b>絵</b>が説明できるか、たしかめよう')]; } }
  ] }; });
  add('jp_koji', function () { return { probe: [], pts: [
    { k: 'kj_story', cat: 'mean', lab: '「故事成語」がどういうものかわからない', when: function (v) { return ['矛盾', '推敲', '五十歩百歩'].indexOf(plain(v._a)) < 0; },
      teach: function () { return [T(box('<b>故事成語</b>：<b>中国の昔のお話</b>（故事）から生まれたことば<br>れい：矛盾・推敲・五十歩百歩'), '故事＝昔のできごとやお話（もとの説明：「故事成語は，「矛盾」，「推敲」，「五十歩百歩」などのように中国の故事に由来する熟語である。」小学校学習指導要領解説 国語編）'), T(eq('お話と意味をセットで'), 'ことばだけで覚えるより、<b>もとのお話</b>といっしょに覚えると思い出しやすい')]; } }
  ] }; });

  // ===== 部首の位置 =====
  add('jp_bushu', function () { return { probe: ['b_pos'], pts: [
    { k: 'b_pos', cat: 'mean', lab: '「へん・つくり・かんむり…」がどの位置かわからない',
      teach: function () { return [T(box('<b>へん</b>：左（「海」の「氵」）<br><b>つくり</b>：右（「顔」の「頁」）<br><b>かんむり</b>：上（「花」の「艹」）<br><b>あし</b>：下（「思」の「心」）<br><b>たれ</b>：上から左下（「店」の「广」）<br><b>にょう</b>：左から下（「道」の「辶」）<br><b>かまえ</b>：かこむ（「国」の「囗」）'), 'このアプリの部首の問題の解説と同じ（名前は解説 国語編、位置は辞書データ JMdict、例は KANJIDIC2 で確認）'), T(eq('3つの字を重ねて見る'), '問題の3つの字で、<b>同じ形がどこにあるか</b>を見よう')]; },
      test: function () { return quiz('漢字の左側にある部首を何という？', 'へん', ['つくり', 'かんむり'], '左側＝へん（「海」の「氵」など）'); } }
  ] }; });
})();
