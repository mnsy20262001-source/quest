// 追加1：指導要領との照らし合わせで足りなかった単元（2026-12）。答えは app-check/add1verify.py（問題文だけを読む別の解き方）で照合する。
(function () {
  'use strict';
  var D = window.Drill; if (!D) return; var R = D.R, pick = D.pick;
  function add(id, name, grade, type, gen) { D.addSkill(id, { name: name, grade: grade, type: type, gen: gen }); }
  // 計算のきまり（小4：計算に関して成り立つ性質）。中1の文字式 3(x＋2) の土台
  add('calc_law', '計算のきまり（分配法則・くふうした計算）', '小4', 'num', function () {
    var v = pick([1, 2, 3, 4, 5]), a, b, c, ans;
    if (v === 1) { a = R(3, 9); b = pick([10, 20, 30, 100]); c = R(2, 9);
      return { q: a + ' × (' + b + ' ＋ ' + c + ') ＝ ' + a + ' × ' + b + ' ＋ ' + a + ' × □。□に入る数は？', a: String(c), hint: 'かっこの中の<b>1つずつ</b>に ' + a + ' をかける。', steps: [a + ' を、' + b + ' にも ' + c + ' にもかける', '□ ＝ ' + c], dg: [[a * c, 'もしかして：□の中まで計算した？ 入るのはかける前の数']], p: { k: 'L1' } }; }
    if (v === 2) { b = pick([1, 2, 3]); a = 100 - b; c = R(3, 9); ans = a * c;
      return { q: a + ' × ' + c + ' を (100 − ' + b + ') × ' + c + ' と考えて計算しよう。' + a + ' × ' + c + ' ＝ ?', a: String(ans), hint: '100 × ' + c + ' から、' + b + ' × ' + c + ' をひく。', steps: ['100 × ' + c + ' ＝ ' + (100 * c), b + ' × ' + c + ' ＝ ' + (b * c), (100 * c) + ' − ' + (b * c) + ' ＝ ' + ans], dg: [[100 * c - b, 'もしかして：' + b + ' にも ' + c + ' をかけるのをわすれた？']], p: { k: 'L2' } }; }
    if (v === 3) { var pr = pick([[25, 4], [4, 25], [5, 20], [2, 50], [125, 8]]); a = pr[0]; b = pr[1]; c = R(11, 49); ans = a * b * c;
      return { q: a + ' × ' + c + ' × ' + b + ' ＝ ?（かける順番をかえると楽）', a: String(ans), hint: a + ' × ' + b + ' を先に計算すると、きりのいい数になる。', steps: ['順番をかえる：' + a + ' × ' + b + ' × ' + c, a + ' × ' + b + ' ＝ ' + (a * b), (a * b) + ' × ' + c + ' ＝ ' + ans], p: { k: 'L3' } }; }
    if (v === 4) { a = R(11, 39); b = R(2, 8); c = 10 - b; ans = a * 10;
      return { q: a + ' × ' + b + ' ＋ ' + a + ' × ' + c + ' ＝ ?（' + a + ' × (' + b + ' ＋ ' + c + ') と考えよう）', a: String(ans), hint: '同じ ' + a + ' をまとめると ' + a + ' × (' + b + ' ＋ ' + c + ')。', steps: [a + ' をまとめる：' + a + ' × (' + b + ' ＋ ' + c + ')', b + ' ＋ ' + c + ' ＝ 10', a + ' × 10 ＝ ' + ans], p: { k: 'L4' } }; }
    b = R(1, 9); a = 100 + b; c = R(11, 39); ans = a * c;
    return { q: a + ' × ' + c + ' を (100 ＋ ' + b + ') × ' + c + ' と考えて計算しよう。' + a + ' × ' + c + ' ＝ ?', a: String(ans), hint: '100 × ' + c + ' と ' + b + ' × ' + c + ' をたす。', steps: ['100 × ' + c + ' ＝ ' + (100 * c), b + ' × ' + c + ' ＝ ' + (b * c), (100 * c) + ' ＋ ' + (b * c) + ' ＝ ' + ans], dg: [[100 * c + b, 'もしかして：' + b + ' にも ' + c + ' をかけるのをわすれた？']], p: { k: 'L5' } };
  });
  var g = D.GROUPS.filter(function (x) { return x.subj === 'math'; })[0];
  if (g && g.ids.indexOf('calc_law') < 0) g.ids.splice(g.ids.indexOf('calc_order') + 1, 0, 'calc_law');
})();
