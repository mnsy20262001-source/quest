// 本文(src/*.md)を、読むページ用のデータ(papagorilla.js)に変換する
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const files = fs.readdirSync(path.join(dir,'src')).filter(f=>f.endsWith('.md')).sort();
const chapters = files.map(f => {
  const lines = fs.readFileSync(path.join(dir,'src',f),'utf8').split('\n');
  let title = '', html = [], quote = [];
  const flush = () => { if (quote.length) { html.push('<blockquote>' + quote.map(q => q===''?'<br>':'<p>'+inline(q)+'</p>').join('') + '</blockquote>'); quote = []; } };
  for (const ln of lines) {
    if (ln.startsWith('# ')) { title = ln.slice(2).trim(); continue; }
    if (ln.startsWith('>')) { quote.push(ln.replace(/^>\s?/,'')); continue; }
    flush();
    if (ln.trim() === '---') html.push('<hr>');
    else if (ln.trim() === '') continue;
    else html.push('<p>' + inline(ln) + '</p>');
  }
  flush();
  // 「朔空」には、章ごとに最初の1回だけふりがな（さく）を付ける
  const body = html.join('').replace('朔空', '<ruby>朔空<rt>さく</rt></ruby>');
  return { title, html: body };
});
const book = { id:'papagorilla', title:'パパゴリラと朔空の大冒険', chapters };
fs.writeFileSync(path.join(dir,'papagorilla.js'), 'window.BOOKS=(window.BOOKS||[]).concat([' + JSON.stringify(book) + ']);\n');
console.log(chapters.map(c=>c.title).join('\n'));
