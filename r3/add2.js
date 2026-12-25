// 追加2：英単語をふやす（2026-12）。指導要領（小学校 外国語）は「600〜700語程度」。どの語を入れるかはアプリで決めた（身の回り・学校・町・気持ち・動き）。
// 意味は app-check/en3check.py で辞書データ JMdict（EDRDG）と照らし合わせ、辞書にない言い方（〜の上に など）は手で確かめた一覧 MANUAL を同じファイルに書いてある。
// 1項目 = [英語, 意味, なかま]。同じなかまの中で、英語も意味もかぶらないようにしてある（4択のまちがいは同じなかまから出す）。
(function () {
  'use strict';
  var D = window.Drill; if (!D) return; var R = D.R;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mk(q, a, wrongs, expl, hint) {
    var w = wrongs.filter(function (x, i) { return x !== a && wrongs.indexOf(x) === i; }).slice(0, 3);
    if (w.length < 3) return null;
    return { q: q, a: a, choices: shuffle([a].concat(w)), type: 'choice', steps: [expl], hint: hint, p: { k: 'b', a: a } };
  }
  function lsq(t) { return '<p class="pq">' + t + '</p><p class="ls-4">↓ 下の<b>4つ</b>からえらぼう</p>'; }

  var W3 = [
    // 自然
    ['mountain', '山', 'nat'], ['river', '川', 'nat'], ['sea', '海', 'nat'], ['lake', '湖', 'nat'], ['sky', '空', 'nat'], ['sun', '太陽', 'nat'], ['moon', '月（空の）', 'nat'], ['star', '星', 'nat'],
    ['flower', '花', 'nat'], ['tree', '木', 'nat'], ['forest', '森', 'nat'], ['island', '島', 'nat'], ['rain', '雨', 'nat'], ['snow', '雪', 'nat'], ['cloud', '雲', 'nat'], ['rainbow', 'にじ', 'nat'],
    // 季節
    ['spring', '春', 'ssn'], ['summer', '夏', 'ssn'], ['fall', '秋', 'ssn'], ['winter', '冬', 'ssn'], ['season', '季節', 'ssn'],
    // 家の中
    ['house', '家', 'hou'], ['room', '部屋', 'hou'], ['kitchen', '台所', 'hou'], ['bed', 'ベッド', 'hou'], ['table', 'テーブル', 'hou'], ['door', 'ドア', 'hou'], ['window', '窓', 'hou'],
    ['clock', '時計（置き時計・かけ時計）', 'hou'], ['TV', 'テレビ', 'hou'], ['computer', 'コンピューター', 'hou'], ['telephone', '電話', 'hou'], ['sofa', 'ソファー', 'hou'], ['garden', '庭', 'hou'], ['key', 'かぎ', 'hou'],
    // 身の回りの物
    ['bag', 'かばん', 'thg'], ['cap', 'ぼうし（つばが前だけ）', 'thg'], ['umbrella', 'かさ', 'thg'], ['box', '箱', 'thg'], ['ball', 'ボール', 'thg'], ['pen', 'ペン', 'thg'], ['notebook', 'ノート', 'thg'], ['ruler', '定規', 'thg'],
    ['scissors', 'はさみ', 'thg'], ['cup', 'カップ', 'thg'], ['dish', '皿', 'thg'], ['glasses', 'めがね', 'thg'], ['map', '地図', 'thg'], ['letter', '手紙', 'thg'], ['camera', 'カメラ', 'thg'],
    // 服
    ['shirt', 'シャツ', 'clo'], ['T-shirt', 'Tシャツ', 'clo'], ['pants', 'ズボン', 'clo'], ['skirt', 'スカート', 'clo'], ['shoes', 'くつ', 'clo'], ['socks', 'くつ下', 'clo'], ['jacket', '上着', 'clo'], ['sweater', 'セーター', 'clo'], ['gloves', '手ぶくろ', 'clo'], ['uniform', '制服・ユニフォーム', 'clo'],
    // 乗り物
    ['car', '車', 'veh'], ['bus', 'バス', 'veh'], ['train', '電車', 'veh'], ['bike', '自転車', 'veh'], ['plane', '飛行機', 'veh'], ['ship', '船', 'veh'], ['taxi', 'タクシー', 'veh'], ['truck', 'トラック', 'veh'], ['subway', '地下鉄', 'veh'], ['boat', 'ボート', 'veh'],
    // 料理・飲み物・食事
    ['pizza', 'ピザ', 'dsh'], ['salad', 'サラダ', 'dsh'], ['soup', 'スープ', 'dsh'], ['cake', 'ケーキ', 'dsh'], ['ice cream', 'アイスクリーム', 'dsh'], ['juice', 'ジュース', 'dsh'], ['tea', 'お茶・紅茶', 'dsh'], ['sandwich', 'サンドイッチ', 'dsh'],
    ['hamburger', 'ハンバーガー', 'dsh'], ['spaghetti', 'スパゲッティ', 'dsh'], ['steak', 'ステーキ', 'dsh'], ['chocolate', 'チョコレート', 'dsh'], ['breakfast', '朝ごはん', 'dsh'], ['lunch', '昼ごはん', 'dsh'], ['dinner', '夕ごはん', 'dsh'],
    // 果物・野菜
    ['banana', 'バナナ', 'frt'], ['orange', 'オレンジ', 'frt'], ['lemon', 'レモン', 'frt'], ['melon', 'メロン', 'frt'], ['cherry', 'さくらんぼ', 'frt'], ['pineapple', 'パイナップル', 'frt'], ['tomato', 'トマト', 'frt'],
    ['cabbage', 'キャベツ', 'frt'], ['cucumber', 'きゅうり', 'frt'], ['corn', 'とうもろこし', 'frt'], ['green pepper', 'ピーマン', 'frt'], ['mushroom', 'きのこ', 'frt'], ['pumpkin', 'かぼちゃ', 'frt'],
    // 動物
    ['lion', 'ライオン', 'anm'], ['tiger', 'トラ', 'anm'], ['elephant', 'ゾウ', 'anm'], ['giraffe', 'キリン', 'anm'], ['panda', 'パンダ', 'anm'], ['koala', 'コアラ', 'anm'], ['fox', 'キツネ', 'anm'], ['wolf', 'オオカミ', 'anm'],
    ['snake', 'ヘビ', 'anm'], ['frog', 'カエル', 'anm'], ['penguin', 'ペンギン', 'anm'], ['dolphin', 'イルカ', 'anm'], ['whale', 'クジラ', 'anm'], ['chicken', 'ニワトリ', 'anm'], ['ant', 'アリ', 'anm'], ['butterfly', 'チョウ', 'anm'],
    // 楽器
    ['piano', 'ピアノ', 'ins'], ['guitar', 'ギター', 'ins'], ['violin', 'バイオリン', 'ins'], ['drum', 'ドラム・たいこ', 'ins'], ['recorder', 'リコーダー', 'ins'], ['flute', 'フルート', 'ins'], ['trumpet', 'トランペット', 'ins'],
    // 体２
    ['arm', 'うで', 'bdy'], ['leg', '脚（あし）', 'bdy'], ['finger', '指', 'bdy'], ['tooth', '歯', 'bdy'], ['hair', 'かみの毛', 'bdy'], ['neck', '首', 'bdy'], ['stomach', 'おなか', 'bdy'], ['back', 'せなか', 'bdy'],
    // 形・色２
    ['circle', '円', 'shp'], ['square', '正方形', 'shp'], ['triangle', '三角形', 'shp'], ['heart', 'ハート', 'shp'], ['pink', 'ピンク', 'shp'], ['gray', '灰色', 'shp'], ['gold', '金色', 'shp'], ['silver', '銀色', 'shp'],
    // 国
    ['Japan', '日本', 'cty'], ['America', 'アメリカ', 'cty'], ['China', '中国', 'cty'], ['Australia', 'オーストラリア', 'cty'], ['Canada', 'カナダ', 'cty'], ['France', 'フランス', 'cty'], ['Germany', 'ドイツ', 'cty'], ['Italy', 'イタリア', 'cty'],
    ['Spain', 'スペイン', 'cty'], ['Brazil', 'ブラジル', 'cty'], ['India', 'インド', 'cty'], ['the U.K.', 'イギリス', 'cty'], ['Egypt', 'エジプト', 'cty'], ['Kenya', 'ケニア', 'cty'], ['Mexico', 'メキシコ', 'cty'], ['Russia', 'ロシア', 'cty']
  ];

  var W4 = [
    // 動き
    ['walk', '歩く', 'act'], ['jump', 'ジャンプする', 'act'], ['dance', 'おどる', 'act'], ['wash', '洗う', 'act'], ['open', '開ける', 'act'], ['close', '閉める', 'act'], ['sit', 'すわる', 'act'], ['stand', '立つ', 'act'],
    ['listen', '聞く', 'act'], ['make', '作る', 'act'], ['help', '手伝う・助ける', 'act'], ['clean', 'そうじする', 'act'], ['draw', '（線で絵を）かく', 'act'], ['use', '使う', 'act'], ['start', '始める', 'act'], ['know', '知っている', 'act'],
    ['live', '住む', 'act'], ['practice', '練習する', 'act'], ['visit', '訪ねる', 'act'], ['enjoy', '楽しむ', 'act'], ['teach', '教える', 'act'], ['learn', '学ぶ', 'act'], ['catch', 'つかまえる', 'act'], ['throw', '投げる', 'act'],
    ['kick', 'ける', 'act'], ['climb', '登る', 'act'], ['ride', '（乗り物に）乗る', 'act'], ['fly', '（空を）飛ぶ', 'act'], ['cook', '料理する', 'act'], ['play', '（スポーツを）する・遊ぶ', 'act'],
    // 一日の生活
    ['get up', '起きる', 'day'], ['go to school', '学校に行く', 'day'], ['go home', '家に帰る', 'day'], ['do my homework', '宿題をする', 'day'], ['take a bath', 'おふろに入る', 'day'],
    ['go to bed', 'ねる（ふとんに入る）', 'day'], ['brush my teeth', '歯をみがく', 'day'], ['wash the dishes', '皿を洗う', 'day'], ['walk my dog', '犬の散歩をする', 'day'], ['eat breakfast', '朝ごはんを食べる', 'day'],
    // ようす２
    ['good', 'よい', 'adj'], ['bad', '悪い', 'adj'], ['easy', 'かんたんな', 'adj'], ['difficult', 'むずかしい', 'adj'], ['interesting', 'おもしろい（興味深い）', 'adj'], ['fun', '楽しい', 'adj'], ['delicious', 'とてもおいしい', 'adj'], ['cute', 'かわいい', 'adj'],
    ['cool', 'かっこいい・すずしい', 'adj'], ['kind', '親切な', 'adj'], ['strong', '強い', 'adj'], ['tall', '背が高い', 'adj'], ['heavy', '重い', 'adj'], ['famous', '有名な', 'adj'], ['popular', '人気のある', 'adj'], ['quiet', '静かな', 'adj'],
    ['dark', '暗い', 'adj'], ['bright', '明るい', 'adj'], ['sweet', 'あまい', 'adj'], ['sour', 'すっぱい', 'adj'], ['bitter', '苦い', 'adj'], ['soft', 'やわらかい', 'adj'], ['round', '丸い', 'adj'], ['young', '若い', 'adj'],
    // 時・回数
    ['always', 'いつも', 'frq'], ['usually', 'たいてい・ふだんは', 'frq'], ['sometimes', 'ときどき', 'frq'], ['never', '一度も〜ない', 'frq'], ['every day', '毎日', 'frq'], ['now', '今', 'frq'], ['weekend', '週末', 'frq'], ['vacation', '休み（長い休み）', 'frq'], ['birthday', '誕生日', 'frq'],
    // 場所を表す言葉
    ['on', '〜の上に（くっついて）', 'pos'], ['in', '〜の中に', 'pos'], ['under', '〜の下に', 'pos'], ['by', '〜のそばに', 'pos'], ['near', '〜の近くに', 'pos'], ['next to', '〜のとなりに', 'pos'], ['in front of', '〜の前に', 'pos'], ['behind', '〜の後ろに', 'pos'],
    // 〜番目（日付でも使う）
    ['first', '1番目（の）', 'ord'], ['second', '2番目（の）', 'ord'], ['third', '3番目（の）', 'ord'], ['fourth', '4番目（の）', 'ord'], ['fifth', '5番目（の）', 'ord'], ['sixth', '6番目（の）', 'ord'], ['seventh', '7番目（の）', 'ord'], ['eighth', '8番目（の）', 'ord'],
    ['ninth', '9番目（の）', 'ord'], ['tenth', '10番目（の）', 'ord'], ['eleventh', '11番目（の）', 'ord'], ['twelfth', '12番目（の）', 'ord'], ['twentieth', '20番目（の）', 'ord'], ['thirtieth', '30番目（の）', 'ord'],
    // 数２
    ['fourteen', '14', 'nmb'], ['sixteen', '16', 'nmb'], ['seventeen', '17', 'nmb'], ['eighteen', '18', 'nmb'], ['nineteen', '19', 'nmb'], ['sixty', '60', 'nmb'], ['seventy', '70', 'nmb'], ['eighty', '80', 'nmb'], ['ninety', '90', 'nmb'], ['thousand', '1000', 'nmb'],
    // 学校の行事
    ["New Year's Day", '元日（1月1日）', 'evt'], ['sports day', '運動会', 'evt'], ['school trip', '修学旅行', 'evt'], ['summer vacation', '夏休み', 'evt'], ['field trip', '遠足', 'evt'], ['graduation ceremony', '卒業式', 'evt'], ['entrance ceremony', '入学式', 'evt'], ['music festival', '音楽会', 'evt'],
    // 仕事２
    ['singer', '歌手', 'wrk'], ['artist', '芸術家・画家', 'wrk'], ['scientist', '科学者', 'wrk'], ['farmer', '農家の人', 'wrk'], ['baker', 'パン屋さん（パンを焼く人）', 'wrk'], ['dentist', '歯医者', 'wrk'], ['astronaut', '宇宙飛行士', 'wrk'], ['carpenter', '大工', 'wrk'], ['bus driver', 'バスの運転手', 'wrk'], ['programmer', 'プログラマー', 'wrk'],
    // 学校の場所
    ['gym', '体育館', 'scl'], ['music room', '音楽室', 'scl'], ['playground', '運動場・校庭', 'scl'], ["nurse's office", '保健室', 'scl'], ['science room', '理科室', 'scl'], ['computer room', 'コンピューター室', 'scl'], ['principal', '校長先生', 'scl'], ['class', '授業・クラス', 'scl'],
    // 町の場所２
    ['bank', '銀行', 'twn'], ['supermarket', 'スーパーマーケット', 'twn'], ['department store', 'デパート', 'twn'], ['flower shop', '花屋', 'twn'], ['shrine', '神社', 'twn'], ['temple', '寺', 'twn'], ['castle', '城', 'twn'], ['aquarium', '水族館', 'twn'],
    ['amusement park', '遊園地', 'twn'], ['bridge', '橋', 'twn'], ['bakery', 'パン屋（店）', 'twn'], ['city hall', '市役所', 'twn'], ['airport', '空港', 'twn'], ['swimming pool', 'プール', 'twn']
  ];


  var W5 = [
    ['uncle', 'おじ', 'fam'], ['aunt', 'おば', 'fam'], ['cousin', 'いとこ', 'fam'], ['baby', '赤ちゃん', 'fam'], ['parents', '両親', 'fam'], ['grandparents', '祖父母', 'fam'],
    ['son', 'むすこ', 'fam'], ['daughter', 'むすめ', 'fam'], ['husband', '夫', 'fam'], ['wife', '妻', 'fam'], ['textbook', '教科書', 'stu'], ['dictionary', '辞書', 'stu'],
    ['calendar', 'カレンダー', 'stu'], ['blackboard', '黒板', 'stu'], ['glue', 'のり（くっつけるもの）', 'stu'], ['stapler', 'ホッチキス', 'stu'], ['crayon', 'クレヨン', 'stu'], ['marker', 'マーカー', 'stu'],
    ['pencil case', '筆箱', 'stu'], ['chalk', 'チョーク', 'stu'], ['rugby', 'ラグビー', 'spt'], ['skiing', 'スキー', 'spt'], ['skating', 'スケート', 'spt'], ['judo', '柔道', 'spt'],
    ['kendo', '剣道', 'spt'], ['sumo', 'すもう', 'spt'], ['dodgeball', 'ドッジボール', 'spt'], ['softball', 'ソフトボール', 'spt'], ['gymnastics', '体操', 'spt'], ['marathon', 'マラソン', 'spt'],
    ['golf', 'ゴルフ', 'spt'], ['duck', 'アヒル', 'ani'], ['owl', 'フクロウ', 'ani'], ['turtle', 'カメ', 'ani'], ['shark', 'サメ', 'ani'], ['octopus', 'タコ', 'ani'],
    ['crab', 'カニ', 'ani'], ['bee', 'ハチ', 'ani'], ['squirrel', 'リス', 'ani'], ['deer', 'シカ', 'ani'], ['camel', 'ラクダ', 'ani'], ['kangaroo', 'カンガルー', 'ani'],
    ['gorilla', 'ゴリラ', 'ani'], ['zebra', 'シマウマ', 'ani'], ['watermelon', 'すいか', 'veg'], ['kiwi fruit', 'キウイ', 'veg'], ['lettuce', 'レタス', 'veg'], ['eggplant', 'なす', 'veg'],
    ['spinach', 'ほうれんそう', 'veg'], ['garlic', 'にんにく', 'veg'], ['bean', '豆', 'veg'], ['noodles', 'めん', 'veg'], ['green onion', 'ねぎ', 'veg'], ['pear', 'なし', 'veg'],
    ['omelet', 'オムレツ', 'fod'], ['French fries', 'フライドポテト', 'fod'], ['pudding', 'プリン', 'fod'], ['doughnut', 'ドーナツ', 'fod'], ['popcorn', 'ポップコーン', 'fod'], ['jam', 'ジャム', 'fod'],
    ['butter', 'バター', 'fod'], ['cheese', 'チーズ', 'fod'], ['sugar', '砂糖', 'fod'], ['salt', '塩', 'fod'], ['north', '北', 'dir'], ['south', '南', 'dir'],
    ['east', '東', 'dir'], ['west', '西', 'dir'], ['right', '右', 'dir'], ['left', '左', 'dir'], ['straight', 'まっすぐ', 'dir'], ['corner', '角（曲がり角）', 'dir'],
    ['hour', '1時間', 'tim'], ['minute', '（時間の）分', 'tim'], ['month', '（こよみの）月', 'tim'], ['noon', '正午（昼の12時）', 'tim'], ['midnight', '真夜中', 'tim'], ['future', '未来', 'tim'],
    ['past', '過去', 'tim'], ['date', '日付', 'tim'], ['time', '時間・時こく', 'tim'], ['wide', '広い', 'how'], ['narrow', 'せまい', 'how'], ['deep', '深い', 'how'],
    ['high', '高い（位置が）', 'how'], ['low', '低い', 'how'], ['thick', '厚い', 'how'], ['thin', 'うすい', 'how'], ['dirty', 'きたない', 'how'], ['sick', '病気の', 'how'],
    ['great', 'すごい・すばらしい', 'how'], ['smart', 'かしこい', 'how'], ['funny', 'おかしい（笑える）', 'how'], ['brave', '勇かんな', 'how'], ['gentle', 'やさしい（おだやかな）', 'how'], ['full', '満腹の・いっぱいの', 'how'],
    ['wait', '待つ', 'mov'], ['stop', '止まる・止める', 'mov'], ['turn', '曲がる', 'mov'], ['carry', '運ぶ', 'mov'], ['send', '送る', 'mov'], ['show', '見せる', 'mov'],
    ['give', 'あげる・あたえる', 'mov'], ['find', '見つける', 'mov'], ['lose', 'なくす・負ける', 'mov'], ['win', '勝つ', 'mov'], ['forget', '忘れる', 'mov'], ['remember', '覚えている・思い出す', 'mov'],
    ['try', 'ためす・やってみる', 'mov'], ['sell', '売る', 'mov'], ['call', '電話する・呼ぶ', 'mov'], ['smile', 'ほほえむ', 'mov'], ['cry', '泣く', 'mov'], ['laugh', '笑う', 'mov'],
    ['grow', '育つ・育てる', 'mov'], ['farm', '農場', 'plc'], ['factory', '工場', 'plc'], ['theater', '劇場', 'plc'], ['church', '教会', 'plc'], ['hotel', 'ホテル', 'plc'],
    ['tower', '塔・タワー', 'plc'], ['street', '通り', 'plc'], ['road', '道路', 'plc'], ['towel', 'タオル', 'obj'], ['toothbrush', '歯ブラシ', 'obj'], ['soap', 'せっけん', 'obj'],
    ['wallet', 'さいふ', 'obj'], ['ticket', '切符・チケット', 'obj'], ['present', 'プレゼント', 'obj'], ['picture', '絵・写真', 'obj'], ['flag', '旗', 'obj'], ['wave', '波', 'erth'],
    ['stone', '石', 'erth'], ['sand', '砂', 'erth'], ['grass', '草', 'erth'], ['leaf', '葉', 'erth'], ['earth', '地球', 'erth'], ['space', '宇宙', 'erth'],
    ['volcano', '火山', 'erth']
  ];
  var TAG5 = { fam: '家族', stu: '文ぼう具・教室', spt: 'スポーツ', ani: '動物', veg: '果物・野菜', fod: '食べ物', dir: '方角・道案内', tim: '時', how: 'ようす', mov: '動き', plc: '場所', obj: '身の回りの物', erth: '自然・地球' };
  var TAG3 = { nat: '自然', ssn: '季節', hou: '家の中', thg: '身の回りの物', clo: '服', veh: '乗り物', dsh: '料理・食事', frt: '果物・野菜', anm: '動物', ins: '楽器', bdy: '体', shp: '形・色', cty: '国' };
  var TAG4 = { act: '動き', day: '一日の生活', adj: 'ようす', frq: '時・回数', pos: '場所を表す言葉', ord: '〜番目', nmb: '数', evt: '行事', wrk: '仕事', scl: '学校', twn: '町' };
  var HINT = '同じなかまの言葉の中から考えよう。🔊 で音も聞いて、つづりを見ながら声に出すと覚えやすい。';
  var LHINT = '🔊 を何回でも押して聞こう。<b>🐢 ゆっくり</b>もあるよ。最初の音をよく聞くのがコツ。';
  function unit(id, name, items, tags) {
    D.addSkill(id, { name: name, grade: '小5〜小6', subj: 'en', type: 'choice', items: items, gen: function () {
      var it = items[R(0, items.length - 1)], same = shuffle(items.filter(function (x) { return x[2] === it[2] && x !== it; })), k = R(0, 2), o;
      var ex = '<span class="en">' + it[0] + '</span> ＝ ' + it[1];
      if (k === 0) return mk('<span class="en">' + it[0] + '</span> の意味は？（' + tags[it[2]] + '）', it[1], same.map(function (x) { return x[1]; }), ex, HINT);
      if (k === 1) return mk('「' + it[1] + '」を英語で言うと？（' + tags[it[2]] + '）', it[0], same.map(function (x) { return x[0]; }), ex, HINT);
      o = mk(lsq('🔊 聞こえた単語の<b>意味</b>は？（' + tags[it[2]] + '）'), it[1], same.map(function (x) { return x[1]; }), ex, LHINT); if (o) o.say = it[0]; return o;
    } });
  }
  unit('en_word3', '英単語３（自然・家・物・服・乗り物・食べ物・動物・国）', W3, TAG3);
  unit('en_word5', '英単語５（家族・文ぼう具・スポーツ・動物・方角・時・ようす・動き）', W5, TAG5);
  unit('en_word4', '英単語４（動き・一日の生活・ようす・時・場所・〜番目・行事・町）', W4, TAG4);
  var g0 = D.GROUPS.filter(function (x) { return x.subj === 'en'; })[0];

  // 大文字・小文字（指導要領 外国語 文字「活字体の大文字、小文字」）と、動名詞（〜ing。言語材料一覧「動名詞」）。
  // -ing の形は app-check/engcheck.py で辞書データ JMdict の英語の意味に出てくる語か確かめた（まちがいの形は出てこないことも確かめた）。
  function listE(id, name, hint, items, say) {
    D.addSkill(id, { name: name, grade: '小5〜小6', subj: 'en', type: 'choice', items: items, gen: function () {
      var it = items[R(0, items.length - 1)], o = mk(it[0], it[1], shuffle(it[2]), it[3], it[5] || hint); if (o) { o.fact = it[0]; if (say) o.say = it[4] || ''; } return o;
    } });
  }
  var AB = 'abcdefghijklmnopqrstuvwxyz'.split(''), LOOK = { b: 'dpq', d: 'bpq', p: 'bdq', q: 'bdp', m: 'nwu', n: 'mhu', u: 'nvw', w: 'mvu', i: 'jlt', j: 'igl', l: 'ijt', h: 'nkb', g: 'qjy', y: 'gvj', a: 'oed', e: 'aoc', c: 'eoa', o: 'cae', f: 'tlj', t: 'fli', r: 'nvt', s: 'zca', z: 'sxv', v: 'uwy', k: 'hxy', x: 'kzy' }, ABC = [];
  AB.forEach(function (x) { ABC.push(['小文字 <span class="en">' + x + '</span> の大文字は？', x.toUpperCase(), LOOK[x].split('').map(function (y) { return y.toUpperCase(); }), '<span class="en">' + x + '</span> の大文字は <span class="en">' + x.toUpperCase() + '</span>。']); });
  function abcHint(x, up) { var i = AB.indexOf(x), f = function (c) { return up ? c.toUpperCase() : c; }; return i === 0 ? 'ABC の<b>いちばん最初</b>の文字。' + (up ? '大文字' : '小文字') + 'を思いうかべよう。' : 'ABC の順で、<span class="en">' + f(AB[i - 1]) + '</span> の<b>次</b>の文字。' + (up ? '大文字' : '小文字') + 'で思いうかべよう。'; }
  AB.forEach(function (x) { ABC.push(['大文字 <span class="en">' + x.toUpperCase() + '</span> の小文字は？', x, LOOK[x].split(''), '<span class="en">' + x.toUpperCase() + '</span> の小文字は <span class="en">' + x + '</span>。']); });
  ABC.forEach(function (it, k) { var x = AB[k % 26]; it[4] = ''; it[5] = abcHint(x, k < 26); });
  listE('en_abc', 'アルファベット（大文字・小文字）', '<b>b・d・p・q</b> はにているので、向きに気をつけよう。', ABC);
  listE('en_ing', '〜すること（動名詞 -ing）', '「〜することが好き」は <b>like + 動きの言葉 + ing</b>。', [
    ['<span class="en">I like ( ) soccer.</span>（サッカーをするのが好き）', 'playing', ['plays', 'played', 'play is'], '<span class="en">like playing</span>＝するのが好き。'],
    ['<span class="en">I enjoy ( ) in the sea.</span>（海で泳ぐのを楽しむ）', 'swimming', ['swiming', 'swims', 'swam'], '<span class="en">swim</span> は m を重ねて <span class="en">swimming</span>。'],
    ['<span class="en">I like ( ) pictures.</span>（絵をかくのが好き）', 'drawing', ['draws', 'drew', 'drawed'], '<span class="en">draw</span> ＋ ing ＝ <span class="en">drawing</span>。'],
    ['<span class="en">I like ( ) rice balls.</span>（おにぎりを作るのが好き）', 'making', ['makeing', 'makes', 'made'], '<span class="en">make</span> は e をとって <span class="en">making</span>。'],
    ['<span class="en">I enjoy ( ) with my friends.</span>（友だちとおどるのを楽しむ）', 'dancing', ['danceing', 'dances', 'danced'], '<span class="en">dance</span> は e をとって <span class="en">dancing</span>。'],
    ['<span class="en">I like ( ) in the park.</span>（公園で走るのが好き）', 'running', ['runing', 'runs', 'ran'], '<span class="en">run</span> は n を重ねて <span class="en">running</span>。'],
    ['<span class="en">I like ( ) books.</span>（本を読むのが好き）', 'reading', ['reads', 'readed', 'readding'], '<span class="en">read</span> ＋ ing ＝ <span class="en">reading</span>。'],
    ['<span class="en">Do you like ( ) ?</span>（料理をするのは好き？）', 'cooking', ['cooks', 'cooked', 'cookking'], '<span class="en">cook</span> ＋ ing ＝ <span class="en">cooking</span>。'],
    ['<span class="en">I enjoyed ( ) the game.</span>（試合を見るのを楽しんだ）', 'watching', ['watchs', 'watched', 'watchhing'], '<span class="en">watch</span> ＋ ing ＝ <span class="en">watching</span>。'],
    ['<span class="en">I like ( ) .</span>（スケートをするのが好き）', 'skating', ['skateing', 'skates', 'skated'], '<span class="en">skate</span> は e をとって <span class="en">skating</span>。'],
    ['<span class="en">I like ( ) songs.</span>（歌を歌うのが好き）', 'singing', ['singging', 'sings', 'sang'], '<span class="en">sing</span> ＋ ing ＝ <span class="en">singing</span>。'],
    ['<span class="en">I like ( ) letters.</span>（手紙を書くのが好き）', 'writing', ['writeing', 'writes', 'wrote'], '<span class="en">write</span> は e をとって <span class="en">writing</span>。'],
    ['<span class="en">I like ( ) English.</span>（英語を勉強するのが好き）', 'studying', ['studing', 'studies', 'studied'], '<span class="en">study</span> ＋ ing ＝ <span class="en">studying</span>（y はそのまま）。'],
    ['<span class="en">make</span> に ing をつけると？', 'making', ['makeing', 'makking', 'makes'], '<span class="en">make</span> は e をとって ing ＝ <span class="en">making</span>。'],
    ['<span class="en">run</span> に ing をつけると？', 'running', ['runing', 'runs', 'ran'], '<span class="en">run</span> は n を重ねて ing ＝ <span class="en">running</span>。'],
    ['「〜することが好き」と言うときの形は？', '<span class="en">like ＋ 〜ing</span>', ['<span class="en">like ＋ 〜ed</span>', '<span class="en">like ＋ 〜s</span>', '<span class="en">like</span> を2回言う'], '<span class="en">I like playing soccer.</span> のように <b>like ＋ 〜ing</b>。']
  ], false);
  if (g0) ['en_ing', 'en_abc'].forEach(function (id) { if (g0.ids.indexOf(id) < 0) g0.ids.splice(0, 0, id); });
  var g = g0;
  if (g) ['en_word5', 'en_word4', 'en_word3'].forEach(function (id) { if (g.ids.indexOf(id) < 0) { var at = g.ids.indexOf('en_word2'); g.ids.splice(at < 0 ? g.ids.length : at + 1, 0, id); } });
  var L = window.Lessons && window.Lessons.L; if (L) {
    L.en_abc = { goal: 'アルファベット（大文字・小文字）', slides: [{ t: 'talk', h: 'コツ', b: '<b>b・d・p・q</b> は向きだけちがう。まよったら、1文字ずつ見くらべよう。' }, { t: 'cards', h: '見て覚えよう', n: 6 }] };
    L.en_ing = { goal: '〜すること（動名詞）', slides: [{ t: 'talk', h: 'コツ', b: '「〜するのが好き」は <span class="en">like + 〜ing</span>。<span class="en">swim → swimming、run → running</span>（重ねる）、<span class="en">make → making</span>（e をとる）。' }, { t: 'cards', h: '見て覚えよう', n: 6 }] };
    L.en_word3 = { goal: '英単語３', slides: [{ t: 'talk', h: 'コツ', b: '単語は<b>なかまでまとめて</b>覚える（乗り物：car・bus・train）。🔊 で音を聞いて、まねして声に出そう。' }, { t: 'cards', h: '見て覚えよう', n: 6 }] };
    L.en_word5 = { goal: '英単語５', slides: [{ t: 'talk', h: 'コツ', b: '道案内の言葉（right・left・straight）は、<b>指で方向をさしながら</b>言うと覚えやすい。🔊 でまねしよう。' }, { t: 'cards', h: '見て覚えよう', n: 6 }] };
    L.en_word4 = { goal: '英単語４', slides: [{ t: 'talk', h: 'コツ', b: '動きの言葉は<b>体を動かしながら</b>言うと覚えやすい（jump と言いながらジャンプ）。🔊 で音も聞こう。' }, { t: 'cards', h: '見て覚えよう', n: 6 }] };
  }
})();
