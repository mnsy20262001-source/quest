// 相棒の本だな：本を読む画面（記録はこのスマホの中だけに保存）
(function () {
  const KEY = 'quest-books';
  const PIECES = ['#222222', '#1d3a8a', '#f08a24', '#b7282e', '#f3e3b5', '#9acd32', '#c98a3c', '#7fd3f0', '#EDBB00'];
  const book = window.BOOKS[0];
  const app = document.getElementById('app');
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.mode = S.mode || 'tate'; if (S.ruby === undefined) S.ruby = true; S.size = S.size || 19; S.read = S.read || []; S.pos = S.pos || { ch: 0, r: 0 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const h = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; return e; };
  // 章番号(1〜9)→ピースの色。プロローグ(0)・エピローグ・ふろくはピースなし
  const pieceOf = i => (i >= 1 && i <= 9) ? PIECES[i - 1] : null;

  function shelf() {
    app.innerHTML = '';
    const s = h('div', 'shelf');
    s.append(h('h1', '', '<ruby>相棒<rt>あいぼう</rt></ruby>の<ruby>本<rt>ほん</rt></ruby>だな'), h('p', 'sub', 'BOOK SHELF ― <ruby>読<rt>よ</rt></ruby>んだ<ruby>章<rt>しょう</rt></ruby>のピースが<ruby>表紙<rt>ひょうし</rt></ruby>にはまるよ'));
    const cv = h('button', 'cover');
    cv.append(h('div', 'ttl', '<ruby>賢<rt>けん</rt></ruby> <ruby>者<rt>じゃ</rt></ruby> の <ruby>書<rt>しょ</rt></ruby>'), h('div', 'big', esc(book.title).replace('朔空', '<ruby>朔空<rt>さく</rt></ruby>')));
    const pz = h('div', 'puzzle');
    for (let i = 1; i <= 9; i++) {
      const p = h('i');
      if (S.read.includes(i)) { p.className = 'on'; p.style.background = PIECES[i - 1]; }
      pz.append(p);
    }
    const started = S.read.length || S.pos.ch || S.pos.r > 0.02;
    cv.append(pz, h('div', 'go', started ? '▶ つづきから<ruby>読<rt>よ</rt></ruby>む' : '▶ <ruby>読<rt>よ</rt></ruby>みはじめる'));
    cv.onclick = () => read(S.pos.ch, true);
    s.append(cv);
    const toc = h('div', 'toc');
    toc.append(h('h2', '', 'もくじ'));
    book.chapters.forEach((c, i) => {
      const b = h('button', (S.read.includes(i) ? 'read ' : '') + (i === S.pos.ch ? 'cur' : ''));
      if (pieceOf(i)) b.style.setProperty('--c', pieceOf(i));
      b.append(h('span', 'dot'), h('span', '', c.titleHtml));
      b.onclick = () => read(i, i === S.pos.ch);
      toc.append(b);
    });
    s.append(toc);
    s.append(h('p', 'note', '<ruby>読<rt>よ</rt></ruby>んだところは、このスマホの<ruby>中<rt>なか</rt></ruby>だけに<ruby>記録<rt>きろく</rt></ruby>されます。<ruby>点線<rt>てんせん</rt></ruby>の<ruby>言葉<rt>ことば</rt></ruby>をタップすると<ruby>意味<rt>いみ</rt></ruby>が<ruby>出<rt>で</rt></ruby>ます。<ruby>黄色<rt>きいろ</rt></ruby>い「？」は、その<ruby>文<rt>ぶん</rt></ruby>が「どういうこと？」かの<ruby>説明<rt>せつめい</rt></ruby>です。<ruby>字<rt>じ</rt></ruby>の<ruby>大<rt>おお</rt></ruby>きさ・たて<ruby>書<rt>が</rt></ruby>き/よこ<ruby>書<rt>が</rt></ruby>き・ふりがなは、<ruby>読<rt>よ</rt></ruby>む<ruby>画面<rt>がめん</rt></ruby>の「Aa」で<ruby>変<rt>か</rt></ruby>えられます。'));
    app.append(s);
    window.scrollTo(0, 0);
  }

  function read(i, resume) {
    const c = book.chapters[i];
    S.pos = { ch: i, r: resume ? S.pos.r : 0 }; save();
    app.innerHTML = '';
    const r = h('div', 'reader');
    const bar = h('div', 'bar');
    const back = h('button', '', '<ruby>本<rt>ほん</rt></ruby>だな'); back.onclick = () => { keep(); shelf(); };
    const opt = h('button', '', 'Aa'); opt.onclick = options;
    const jb = h('button', '', 'じてん'); jb.onclick = () => wordList(c);
    bar.append(back, h('div', 'ct', c.titleHtml), jb, opt);
    const page = h('div', 'page ' + S.mode + (S.ruby ? '' : ' noruby'));
    const text = h('div', 'text', '<h1>' + c.titleHtml + '</h1>' + c.html);
    // 「どういうこと？」の印
    text.querySelectorAll('.x').forEach(el => {
      const b = h('button', 'xb', '？'); b.setAttribute('aria-label', 'どういうこと？');
      (el.tagName === 'BLOCKQUOTE' ? el.lastElementChild || el : el).append(b);
    });
    text.addEventListener('click', e => {
      const w = e.target.closest('.w');
      if (w) { showWord(w.dataset.w); return; }
      const x = e.target.closest('.x');
      if (x && e.target.closest('.xb')) showNote(c.notes[+x.dataset.x]);
    });
    text.style.fontSize = S.size + 'px';
    const end = h('div', 'end');
    const pc = pieceOf(i);
    if (pc) end.innerHTML = '<span class="piece" style="background:' + pc + '"></span>ピース ゲット！';
    else end.textContent = i === book.chapters.length - 1 ? '― おしまい ―' : '― つづく ―';
    text.append(end);
    page.append(text);
    const foot = h('div', 'foot');
    const prev = h('button', '', '◀ <ruby>前<rt>まえ</rt></ruby>の<ruby>章<rt>しょう</rt></ruby>'); prev.disabled = i === 0; prev.onclick = () => go(i - 1);
    const next = h('button', 'next', i === book.chapters.length - 1 ? '<ruby>本<rt>ほん</rt></ruby>だなへ' : '<ruby>次<rt>つぎ</rt></ruby>の<ruby>章<rt>しょう</rt></ruby> ▶');
    next.onclick = () => { done(i); if (i === book.chapters.length - 1) shelf(); else go(i + 1); };
    foot.append(prev, next);
    r.append(bar, page, foot);
    app.append(r);
    // 読んだ位置をおぼえる
    let t;
    page.addEventListener('scroll', () => {
      clearTimeout(t); t = setTimeout(keep, 300);
      if (ratio(page) > 0.97) done(i);
    }, { passive: true });
    requestAnimationFrame(() => setRatio(page, S.pos.r));
  }

  function ratio(p) {
    if (p.classList.contains('tate')) { const m = p.scrollWidth - p.clientWidth; return m > 0 ? Math.abs(p.scrollLeft) / m : 1; }
    const m = p.scrollHeight - p.clientHeight; return m > 0 ? p.scrollTop / m : 1;
  }
  function setRatio(p, r) {
    if (p.classList.contains('tate')) {
      const m = p.scrollWidth - p.clientWidth;
      // 縦書きは右から読む。ブラウザにより左右の数え方がちがうので、両方ためす
      p.scrollLeft = -m * r; if (p.scrollLeft === 0 && r > 0) p.scrollLeft = m * (1 - r);
    } else p.scrollTop = (p.scrollHeight - p.clientHeight) * r;
  }
  function keep() { const p = document.querySelector('.page'); if (p) { S.pos.r = ratio(p); save(); } }
  function done(i) { if (!S.read.includes(i)) { S.read.push(i); save(); } }
  function go(i) { keep(); S.pos.r = 0; read(i, false); }

  function options() {
    keep();
    const sh = h('div', 'sheet'), box = h('div', 'box');
    box.append(h('h3', '', '<ruby>書<rt>か</rt></ruby>き<ruby>方<rt>かた</rt></ruby>'));
    const r1 = h('div', 'row');
    [['tate', 'たて<ruby>書<rt>が</rt></ruby>き'], ['yoko', 'よこ<ruby>書<rt>が</rt></ruby>き']].forEach(([k, l]) => {
      const b = h('button', S.mode === k ? 'on' : '', l);
      b.onclick = () => { S.mode = k; save(); sh.remove(); read(S.pos.ch, true); };
      r1.append(b);
    });
    box.append(r1, h('h3', '', '<ruby>字<rt>じ</rt></ruby>の<ruby>大<rt>おお</rt></ruby>きさ'));
    const r2 = h('div', 'row');
    [[16, '<ruby>小<rt>しょう</rt></ruby>'], [19, '<ruby>中<rt>ちゅう</rt></ruby>'], [23, '<ruby>大<rt>だい</rt></ruby>'], [27, '<ruby>特大<rt>とくだい</rt></ruby>']].forEach(([k, l]) => {
      const b = h('button', S.size === k ? 'on' : '', l);
      b.onclick = () => { S.size = k; save(); sh.remove(); read(S.pos.ch, true); };
      r2.append(b);
    });
    box.append(r2, h('h3', '', 'ふりがな'));
    const r3 = h('div', 'row');
    [[true, 'あり'], [false, 'なし']].forEach(([k, l]) => {
      const b = h('button', S.ruby === k ? 'on' : '', l);
      b.onclick = () => { S.ruby = k; save(); sh.remove(); read(S.pos.ch, true); };
      r3.append(b);
    });
    box.append(r3);
    const cl = h('button', 'close', 'とじる'); cl.onclick = () => sh.remove();
    box.append(cl);
    sh.append(box);
    sh.onclick = e => { if (e.target === sh) sh.remove(); };
    document.body.append(sh);
  }

  // 下から出てくるカード
  function card(build) {
    const sh = h('div', 'sheet'), box = h('div', 'box');
    build(box, () => sh.remove());
    const cl = h('button', 'close', 'とじる'); cl.onclick = () => sh.remove();
    box.append(cl); sh.append(box);
    sh.onclick = e => { if (e.target === sh) sh.remove(); };
    document.body.append(sh);
  }
  function showWord(w) {
    const d = book.dict[w]; if (!d) return;
    document.querySelectorAll('.sheet').forEach(x => x.remove());
    card(box => {
      box.append(h('div', 'kotoba', esc(w)));
      if (d.r) box.append(h('div', 'yomi', esc(d.r)));
      box.append(h('p', 'imi', d.m));
    });
  }
  function showNote(t) {
    card(box => { box.append(h('h3', '', 'どういうこと？'), h('p', 'imi', t)); });
  }
  function wordList(c) {
    card(box => {
      box.append(h('h3', '', 'この<ruby>章<rt>しょう</rt></ruby>のことば（タップで<ruby>意味<rt>いみ</rt></ruby>）'));
      const list = h('div', 'wlist');
      (c.words.length ? c.words : Object.keys(book.dict)).forEach(w => {
        const b = h('button', '', esc(w)); b.onclick = () => showWord(w); list.append(b);
      });
      box.append(list);
      box.append(h('p', 'hint', '<ruby>本文<rt>ほんぶん</rt></ruby>の<span class="w"><ruby>点線<rt>てんせん</rt></ruby>の<ruby>言葉<rt>ことば</rt></ruby></span>をタップしても<ruby>意味<rt>いみ</rt></ruby>が<ruby>出<rt>で</rt></ruby>ます。<button class="xb">？</button>のマークは、その<ruby>文<rt>ぶん</rt></ruby>が「どういうこと？」かの<ruby>説明<rt>せつめい</rt></ruby>です。'));
    });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
  shelf();
})();
