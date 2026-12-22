// 本文(src/<本のid>/*.md)を、読む画面用のデータ(library.js)に変換する。本ごとに src/<id>/book.json・jiten.tsv・imi.tsv を置く
//   準備：books/tools で `npm install`（kuromoji＝漢字の読みを調べる道具）
//   実行：node books/tools/build.js
// ・すべての漢字にふりがな（読みは kuromoji。まちがえる所は src/yomi.tsv で手直し）
// ・src/jiten.tsv の言葉は、章ごとに最初の1回をタップできる「ことば」にする
// ・src/imi.tsv の段落には「どういうこと？」の説明を付ける
const fs = require('fs'), path = require('path');
const kuromoji = require('kuromoji');
const dir = path.join(__dirname, '..');
const SRC = path.join(dir, 'src');

const readTsv = (f, d = SRC) => fs.existsSync(path.join(d, f)) ? fs.readFileSync(path.join(d, f), 'utf8').split('\n')
  .filter(l => l.trim() && !l.startsWith('#')).map(l => l.split('\t')) : [];
const yomi = readTsv('yomi.tsv');
const fix = yomi.filter(([s]) => s.length > 1).sort((a, b) => b[0].length - a[0].length); // 言葉ごとの手直し
const fix1 = Object.fromEntries(yomi.filter(([s]) => s.length === 1)); // 1字の語の手直し
let jiten = [], imi = []; // 本ごとに入れかえる

const KANJI = /[\u4e00-\u9fff々〆]/;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

// 「思い出す / おもいだす」→ 思<おも>い出<だ>す のように、かなの部分をそろえて漢字にだけルビを付ける
function ruby(surface, reading) {
  if (!KANJI.test(surface) || reading === '-') return esc(surface);
  const parts = surface.match(/[\u4e00-\u9fff々〆]+|[^\u4e00-\u9fff々〆]+/g);
  const re = new RegExp('^' + parts.map(p => KANJI.test(p) ? '(.+?)' : '(' + hira(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')').join('') + '$');
  const m = hira(reading).match(re);
  if (!m) return '<ruby>' + esc(surface) + '<rt>' + esc(hira(reading)) + '</rt></ruby>';
  return parts.map((p, i) => KANJI.test(p) ? '<ruby>' + esc(p) + '<rt>' + esc(m[i + 1]) + '</rt></ruby>' : esc(p)).join('');
}

kuromoji.builder({ dicPath: path.join(__dirname, 'node_modules/kuromoji/dict') }).build((err, tk) => {
  if (err) throw err;
  const problems = [];

  // 手直しの無いふつうの文を、ルビ付きにする
  const plain = s => tk.tokenize(s).map(t => {
    const sf = t.surface_form;
    if (!KANJI.test(sf)) return esc(sf);
    if (fix1[sf]) return ruby(sf, fix1[sf]);
    if (!t.reading || t.reading === '*') { problems.push('読みが分からない: ' + sf); return esc(sf); }
    return ruby(sf, t.reading);
  }).join('');

  // 文の中の、手直し・じてんの言葉を見つけながら、ルビを付ける
  function furi(s, ch) {
    let out = '', buf = '', i = 0;
    const flush = () => { if (buf) { out += plain(buf); buf = ''; } };
    while (i < s.length) {
      const g = jiten.find(j => s.startsWith(j.w, i) && !ch.used.has(j.w));
      if (g) {
        flush(); ch.used.add(g.w); ch.words.push(g.w);
        const inner = KANJI.test(g.w) && g.r ? ruby(g.w, g.r) : esc(g.w);
        out += '<span class="w" data-w="' + esc(g.w) + '">' + inner + '</span>';
        i += g.w.length; continue;
      }
      const num = s.slice(i).match(/^[〇一二三四五六七八九]{2,}/); // 一九八七年 のような、数字を一字ずつ書いた年や数にはふりがなを付けない
      if (num) { flush(); out += esc(num[0]); i += num[0].length; if (s[i] === '年') { out += ruby('年', 'ねん'); i++; } continue; }
      const f = fix.find(([w]) => s.startsWith(w, i));
      if (f) { flush(); out += ruby(f[0], f[1]); i += f[0].length; continue; }
      buf += s[i++];
    }
    flush();
    return out;
  }
  const inline = (s, ch) => s.split(/(\*\*.+?\*\*)/).map(p => p.startsWith('**') ? '<b>' + furi(p.slice(2, -2), ch) + '</b>' : furi(p, ch)).join('');

  const books = [];
  const ids = fs.readdirSync(SRC).filter(d => fs.existsSync(path.join(SRC, d, 'book.json')));
  for (const id of ids) {
  const BD = path.join(SRC, id), meta = JSON.parse(fs.readFileSync(path.join(BD, 'book.json'), 'utf8'));
  jiten = readTsv('jiten.tsv', BD).map(([w, r, m, d]) => ({ w, r: r || '', m, d: d || '' })).sort((a, b) => b.w.length - a.w.length);
  imi = readTsv('imi.tsv', BD);
  const noWords = { used: new Set(jiten.map(j => j.w)), words: [] }; // じてんの印を付けない時に使う
  const files = fs.readdirSync(BD).filter(f => /^\d+\.md$/.test(f)).sort();
  const imiUsed = new Set();
  const chapters = files.map(f => {
    const lines = fs.readFileSync(path.join(BD, f), 'utf8').split('\n');
    const ch = { used: new Set(), words: [] }, notes = [];
    let title = '', html = [], quote = [];
    const note = raw => {
      const n = imi.find(([file, a]) => file === f && raw.includes(a) && !imiUsed.has(file + a));
      if (!n) return '';
      imiUsed.add(f + n[1]);
      notes.push(furi(n[2], noWords));
      return ' class="x" data-x="' + (notes.length - 1) + '"';
    };
    const flush = () => {
      if (!quote.length) return;
      const raw = quote.join('\n');
      // 手紙など長い引用は、1行ずつに説明を付けられる。どの行にも合わなければ、引用全体に付ける
      const inner = quote.map(q => q === '' ? '<br>' : '<p' + note(q) + '>' + inline(q, ch) + '</p>').join('');
      html.push('<blockquote' + (inner.includes('class="x"') ? '' : note(raw)) + '>' + inner + '</blockquote>');
      quote = [];
    };
    for (const ln of lines) {
      if (ln.startsWith('# ')) { title = ln.slice(2).trim(); continue; }
      if (ln.startsWith('>')) { quote.push(ln.replace(/^>\s?/, '')); continue; }
      flush();
      if (ln.trim() === '---') html.push('<hr>');
      else if (ln.trim() === '') continue;
      else html.push('<p' + note(ln) + '>' + inline(ln, ch) + '</p>');
    }
    flush();
    return { title, titleHtml: furi(title, noWords), html: html.join(''), words: ch.words, notes };
  });

  for (const [file, a] of imi) if (!imiUsed.has(file + a)) problems.push(meta.id + ' 説明の場所が見つからない: ' + file + ' ' + a);
  const allWords = new Set(chapters.flatMap(c => c.words));
  for (const j of jiten) if (!allWords.has(j.w)) problems.push(meta.id + ' 本文に無い言葉: ' + j.w);

  const dict = Object.fromEntries(jiten.map(j => [j.w, { h: furi(j.d || j.w, noWords), m: furi(j.m, noWords) }]));
  books.push(Object.assign({}, meta, { chapters, dict, labelHtml: furi(meta.label || '', noWords), modelHtml: furi(meta.model || '', noWords), seriesHtml: meta.series ? furi(meta.series, noWords) : undefined, seriesNoteHtml: meta.seriesNote ? furi(meta.seriesNote, noWords) : undefined }));
  console.log(meta.id + '：' + chapters.length + '章 / ことば ' + allWords.size + ' / 説明 ' + imiUsed.size);
  }
  books.sort((a, b) => (a.order || 0) - (b.order || 0));
  fs.writeFileSync(path.join(dir, 'library.js'), 'window.BOOKS=' + JSON.stringify(books) + ';\n');
  if (problems.length) { console.log('要確認:\n' + problems.join('\n')); process.exitCode = 1; }
});
