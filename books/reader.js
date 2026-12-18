// 相棒の本だな：本を読む画面（記録はこのスマホの中だけに保存）
(function () {
  const KEY = 'quest-books';
  const PIECES = ['#222222', '#1d3a8a', '#f08a24', '#b7282e', '#f3e3b5', '#9acd32', '#c98a3c', '#7fd3f0', '#EDBB00'];
  const book = window.BOOKS[0];
  const app = document.getElementById('app');
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.mode = S.mode || 'tate'; S.size = S.size || 19; S.read = S.read || []; S.pos = S.pos || { ch: 0, r: 0 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const h = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; return e; };
  // 章番号(1〜9)→ピースの色。プロローグ(0)・エピローグ・ふろくはピースなし
  const pieceOf = i => (i >= 1 && i <= 9) ? PIECES[i - 1] : null;

  function shelf() {
    app.innerHTML = '';
    const s = h('div', 'shelf');
    s.append(h('h1', '', '相棒の本だな'), h('p', 'sub', 'BOOK SHELF ― 読んだ章のピースが表紙にはまるよ'));
    const cv = h('button', 'cover');
    cv.append(h('div', 'ttl', '賢 者 の 書'), h('div', 'big', esc(book.title)));
    const pz = h('div', 'puzzle');
    for (let i = 1; i <= 9; i++) {
      const p = h('i');
      if (S.read.includes(i)) { p.className = 'on'; p.style.background = PIECES[i - 1]; }
      pz.append(p);
    }
    const started = S.read.length || S.pos.ch || S.pos.r > 0.02;
    cv.append(pz, h('div', 'go', started ? '▶ つづきから読む' : '▶ 読みはじめる'));
    cv.onclick = () => read(S.pos.ch, true);
    s.append(cv);
    const toc = h('div', 'toc');
    toc.append(h('h2', '', 'もくじ'));
    book.chapters.forEach((c, i) => {
      const b = h('button', (S.read.includes(i) ? 'read ' : '') + (i === S.pos.ch ? 'cur' : ''));
      if (pieceOf(i)) b.style.setProperty('--c', pieceOf(i));
      b.append(h('span', 'dot'), h('span', '', esc(c.title)));
      b.onclick = () => read(i, i === S.pos.ch);
      toc.append(b);
    });
    s.append(toc);
    s.append(h('p', 'note', '読んだところは、このスマホの中だけに記録されます。字の大きさと、たて書き・よこ書きは、読む画面の「Aa」で変えられます。'));
    app.append(s);
    window.scrollTo(0, 0);
  }

  function read(i, resume) {
    const c = book.chapters[i];
    S.pos = { ch: i, r: resume ? S.pos.r : 0 }; save();
    app.innerHTML = '';
    const r = h('div', 'reader');
    const bar = h('div', 'bar');
    const back = h('button', '', '本だな'); back.onclick = () => { keep(); shelf(); };
    const opt = h('button', '', 'Aa'); opt.onclick = options;
    bar.append(back, h('div', 'ct', esc(c.title)), opt);
    const page = h('div', 'page ' + S.mode);
    const text = h('div', 'text', '<h1>' + esc(c.title) + '</h1>' + c.html);
    text.style.fontSize = S.size + 'px';
    const end = h('div', 'end');
    const pc = pieceOf(i);
    if (pc) end.innerHTML = '<span class="piece" style="background:' + pc + '"></span>ピース ゲット！';
    else end.textContent = i === book.chapters.length - 1 ? '― おしまい ―' : '― つづく ―';
    text.append(end);
    page.append(text);
    const foot = h('div', 'foot');
    const prev = h('button', '', '◀ 前の章'); prev.disabled = i === 0; prev.onclick = () => go(i - 1);
    const next = h('button', 'next', i === book.chapters.length - 1 ? '本だなへ' : '次の章 ▶');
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
    box.append(h('h3', '', '書き方'));
    const r1 = h('div', 'row');
    [['tate', 'たて書き'], ['yoko', 'よこ書き']].forEach(([k, l]) => {
      const b = h('button', S.mode === k ? 'on' : '', l);
      b.onclick = () => { S.mode = k; save(); sh.remove(); read(S.pos.ch, true); };
      r1.append(b);
    });
    box.append(r1, h('h3', '', '字の大きさ'));
    const r2 = h('div', 'row');
    [[16, '小'], [19, '中'], [23, '大'], [27, '特大']].forEach(([k, l]) => {
      const b = h('button', S.size === k ? 'on' : '', l);
      b.onclick = () => { S.size = k; save(); sh.remove(); read(S.pos.ch, true); };
      r2.append(b);
    });
    box.append(r2);
    const cl = h('button', 'close', 'とじる'); cl.onclick = () => sh.remove();
    box.append(cl);
    sh.append(box);
    sh.onclick = e => { if (e.target === sh) sh.remove(); };
    document.body.append(sh);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
  shelf();
})();
