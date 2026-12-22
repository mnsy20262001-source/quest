// 相棒の本だな：本を読む画面（記録はこのスマホの中だけに保存）
(function () {
  const KEY = 'quest-books';
  const BOOKS = window.BOOKS || [];
  const app = document.getElementById('app');
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.mode = S.mode || 'tate'; if (S.ruby === undefined) S.ruby = true; S.size = S.size || 19;
  // 本ごとの記録 S.b[本のid] = { read, pos, marks }（前の形の記録は1冊目に移す）
  S.b = S.b || {};
  if (S.read || S.pos || S.marks) { S.b.papagorilla = { read: S.read || [], pos: S.pos || { ch: 0, r: 0 }, marks: S.marks || [] }; delete S.read; delete S.pos; delete S.marks; }
  let book = null, B = null;
  const rec = id => { const r = S.b[id] = S.b[id] || {}; r.read = r.read || []; r.pos = r.pos || { ch: 0, r: 0 }; r.marks = r.marks || []; return r; };
  const open = bk => { book = bk; B = rec(bk.id); S.cur = bk.id; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const h = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; return e; };
  // 章番号→ピースの色（本ごとに book.pieces で決める）。ピースのない章は null
  const pieceOf = i => { const p = (book.pieces || []).find(x => x[0] === i); return p ? p[1] : null; };
  const LIB_H = '<ruby>相棒<rt>あいぼう</rt></ruby>の<ruby>図書室<rt>としょしつ</rt></ruby>';
  const SERIES0 = '朔空とパパゴリラの<ruby>物語<rt>ものがたり</rt></ruby>';

  // 図書室：本の一覧
  function library() {
    book = null; app.innerHTML = '';
    const s = h('div', 'shelf');
    s.append(h('h1', '', LIB_H), h('p', 'sub', 'LIBRARY ― <ruby>読<rt>よ</rt></ruby>みたい<ruby>本<rt>ほん</rt></ruby>をえらんでね'));
    const groups = [];
    BOOKS.forEach(bk => { const g = bk.series || SERIES0; let gr = groups.find(x => x.g === g); if (!gr) groups.push(gr = { g, list: [] }); gr.list.push(bk); });
    groups.forEach(({ g, list: bks }) => {
    const gh = BOOKS.find(b => (b.series || SERIES0) === g);
    if (groups.length > 1) s.append(h('h2', 'shelfh', gh.series ? (gh.seriesHtml || esc(g)) : SERIES0));
    if (gh.seriesNote) s.append(h('p', 'shelfn', gh.seriesNoteHtml || esc(gh.seriesNote)));
    const list = h('div', 'books');
    bks.forEach(bk => {
      const r = rec(bk.id), n = (bk.pieces || []).length, got = (bk.pieces || []).filter(p => r.read.includes(p[0])).length;
      const b = h('button', 'spine');
      b.style.setProperty('--cv', bk.cover || '#5c3a1a');
      b.append(h('span', 'sl', bk.labelHtml || esc(bk.label || '')), h('span', 'st', esc(bk.title)),
        h('span', 'sp', n ? 'ピース ' + got + ' / ' + n : ''), h('span', 'sm', bk.model ? (bk.series ? 'もとにした<ruby>資料<rt>しりょう</rt></ruby>：' : 'もとにした<ruby>本<rt>ほん</rt></ruby>：') + (bk.modelHtml || esc(bk.model)) : ''));
      b.onclick = () => { open(bk); save(); shelf(); };
      list.append(b);
    });
    s.append(list);
    });
    s.append(h('p', 'note', '<ruby>読<rt>よ</rt></ruby>んだところは、このスマホの<ruby>中<rt>なか</rt></ruby>だけに<ruby>記録<rt>きろく</rt></ruby>されます。'));
    app.append(s); window.scrollTo(0, 0);
  }

  function shelf() {
    app.innerHTML = '';
    const s = h('div', 'shelf');
    const lb = h('button', 'tolib', '◀ ' + LIB_H); lb.onclick = library;
    s.append(lb, h('p', 'sub', '<ruby>読<rt>よ</rt></ruby>んだ<ruby>章<rt>しょう</rt></ruby>のピースが<ruby>表紙<rt>ひょうし</rt></ruby>にはまるよ'));
    const cv = h('button', 'cover');
    cv.style.setProperty('--cv', book.cover || '#5c3a1a');
    cv.append(h('div', 'ttl', book.labelHtml || esc(book.label || '')), h('div', 'big', esc(book.title)));
    const pz = h('div', 'puzzle' + ((book.pieces || []).length <= 5 ? ' few' : ''));
    (book.pieces || []).forEach(([i, col]) => {
      const p = h('i');
      if (B.read.includes(i)) { p.className = 'on'; p.style.background = col; }
      pz.append(p);
    });
    const started = B.read.length || B.pos.ch || B.pos.r > 0.02;
    cv.append(pz, h('div', 'go', started ? '▶ つづきから<ruby>読<rt>よ</rt></ruby>む' : '▶ <ruby>読<rt>よ</rt></ruby>みはじめる'));
    cv.onclick = () => read(B.pos.ch, true);
    s.append(cv);
    const toc = h('div', 'toc');
    toc.append(h('h2', '', 'もくじ'));
    book.chapters.forEach((c, i) => {
      const b = h('button', (B.read.includes(i) ? 'read ' : '') + (i === B.pos.ch ? 'cur' : ''));
      if (pieceOf(i)) b.style.setProperty('--c', pieceOf(i));
      b.append(h('span', 'dot'), h('span', '', c.titleHtml));
      b.onclick = () => read(i, i === B.pos.ch);
      toc.append(b);
    });
    s.append(toc);
    // しおり
    const mk = h('div', 'toc marks');
    mk.append(h('h2', '', 'しおり'));
    if (!B.marks.length) mk.append(h('p', 'empty', '<ruby>読<rt>よ</rt></ruby>む<ruby>画面<rt>がめん</rt></ruby>の「しおり」ボタンで、<ruby>好<rt>す</rt></ruby>きな<ruby>場所<rt>ばしょ</rt></ruby>にしおりをはさめます。'));
    B.marks.forEach((m, k) => {
      const row = h('div', 'mrow');
      const b = h('button', 'mgo', '<span class="mch">' + book.chapters[m.ch].titleHtml + '</span><span class="mtx">' + snippet(m) + '…</span>');
      b.onclick = () => read(m.ch, false, m.p);
      const del = h('button', 'mdel', '<ruby>消<rt>け</rt></ruby>す'); del.onclick = () => { B.marks.splice(k, 1); save(); shelf(); };
      row.append(b, del); mk.append(row);
    });
    s.append(mk);
    s.append(h('p', 'note', '<ruby>読<rt>よ</rt></ruby>んだところは、このスマホの<ruby>中<rt>なか</rt></ruby>だけに<ruby>記録<rt>きろく</rt></ruby>されます。<ruby>点線<rt>てんせん</rt></ruby>の<ruby>言葉<rt>ことば</rt></ruby>をタップすると<ruby>意味<rt>いみ</rt></ruby>が<ruby>出<rt>で</rt></ruby>ます。「？」がついた<ruby>黄色<rt>きいろ</rt></ruby>い<ruby>文<rt>ぶん</rt></ruby>をタップすると、その<ruby>文<rt>ぶん</rt></ruby>が<ruby>言<rt>い</rt></ruby>いたいことが<ruby>出<rt>で</rt></ruby>ます。<ruby>字<rt>じ</rt></ruby>の<ruby>大<rt>おお</rt></ruby>きさ・たて<ruby>書<rt>が</rt></ruby>き/よこ<ruby>書<rt>が</rt></ruby>き・ふりがなは、<ruby>読<rt>よ</rt></ruby>む<ruby>画面<rt>がめん</rt></ruby>の「Aa」で<ruby>変<rt>か</rt></ruby>えられます。'));
    app.append(s);
    window.scrollTo(0, 0);
  }

  function read(i, resume, jumpP) {
    const c = book.chapters[i];
    B.pos = resume ? { ch: i, r: B.pos.r || 0, p: B.pos.p } : { ch: i, r: 0, p: 0 }; save();
    app.innerHTML = '';
    const r = h('div', 'reader');
    const bar = h('div', 'bar');
    const back = h('button', '', '<ruby>表紙<rt>ひょうし</rt></ruby>'); back.onclick = () => { keep(); shelf(); };
    const opt = h('button', '', 'Aa'); opt.onclick = options;
    const jb = h('button', '', 'じてん'); jb.onclick = () => wordList(c);
    const bm = h('button', 'bm', 'しおり'); bm.onclick = () => addMark(i, page);
    bar.append(back, h('div', 'ct', esc(c.title)), bm, jb, opt);
    const page = h('div', 'page ' + S.mode + (S.ruby ? '' : ' noruby'));
    const text = h('div', 'text', '<h1>' + c.titleHtml + '</h1>' + c.html);
    // 「どういうこと？」の印
    // 黄色い文（どういうこと？）：文のどこをタップしても説明が出る
    text.querySelectorAll('.x').forEach(el => {
      const b = h('span', 'xb', '？'); b.setAttribute('aria-hidden', 'true');
      (el.tagName === 'BLOCKQUOTE' ? el.lastElementChild || el : el).append(b);
      el.setAttribute('role', 'button');
      el.onclick = () => showNote(c.notes[+el.dataset.x]);
    });
    // 点線の言葉：1つずつに直接タップを付ける（iPhoneでも反応するように）
    text.querySelectorAll('.w').forEach(el => {
      el.setAttribute('role', 'button');
      el.onclick = e => { e.stopPropagation(); showWord(el.dataset.w); };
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
    const next = h('button', 'next', i === book.chapters.length - 1 ? '<ruby>表紙<rt>ひょうし</rt></ruby>へ' : '<ruby>次<rt>つぎ</rt></ruby>の<ruby>章<rt>しょう</rt></ruby> ▶');
    next.onclick = () => { done(i); if (i === book.chapters.length - 1) shelf(); else go(i + 1); };
    foot.append(prev, next);
    r.append(bar, page, foot);
    app.append(r);
    // 読んだ位置をおぼえる
    let t;
    page.addEventListener('scroll', () => {
      if (document.hidden || restoring) return; // 画面を離れている間・もどしている間の動きは記録しない
      clearTimeout(t); t = setTimeout(keep, 300);
      if (ratio(page) > 0.97) done(i);
    }, { passive: true });
    requestAnimationFrame(() => {
      const ps = text.querySelectorAll('h1, p, blockquote, hr');
      if (jumpP != null && ps[jumpP]) { goPara(page, jumpP); keep(); }
      else if (resume && B.pos.p != null) goPara(page, B.pos.p);
      else setRatio(page, B.pos.r);
    });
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
  function keep() {
    const p = document.querySelector('.page');
    if (!p || document.hidden || p.clientWidth < 50 || p.clientHeight < 50) return;
    B.pos.r = ratio(p); B.pos.p = visibleIdx(p); save();
  }
  const paras = page => [...page.querySelectorAll('.text h1, .text p, .text blockquote, .text hr')];
  // いま画面のはじめに見えている段落の番号
  function visibleIdx(page) {
    const ps = paras(page), pr = page.getBoundingClientRect(), tate = page.classList.contains('tate');
    const k = ps.findIndex(el => { const r = el.getBoundingClientRect(); return tate ? r.left < pr.right - 12 : r.bottom > pr.top + 12; });
    return k < 0 ? 0 : k;
  }
  // 段落 k が画面のはじめに来るようにする（はみ出さないように）
  let restoring = false;
  function goPara(page, k) {
    const el = paras(page)[k]; if (!el) return;
    restoring = true;
    const pr = page.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (page.classList.contains('tate')) page.scrollLeft += (r.right - pr.right) + 4;
    else page.scrollTop += (r.top - pr.top) - 4;
    setTimeout(() => { restoring = false; }, 200);
  }
  // 画面を離れて、もどってきたとき：同じ場所を表示し直す（白い画面にならないように）
  function back2() {
    const p = document.querySelector('.page');
    if (!p || !book) return;
    read(B.pos.ch, true);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(back2, 60); else keep(); });
  window.addEventListener('pageshow', e => { if (e.persisted) setTimeout(back2, 60); });
  window.addEventListener('pagehide', keep);
  // 画面の大きさが本当に変わったとき（向きを変えた等）だけ、読んでいた段落にもどす
  let rz, lastW = innerWidth, lastH = innerHeight;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (Math.abs(innerWidth - lastW) < 40 && Math.abs(innerHeight - lastH) < 120) return;
      lastW = innerWidth; lastH = innerHeight;
      const p = document.querySelector('.page'); if (p && B.pos.p != null) goPara(p, B.pos.p);
    }, 250);
  });
  function done(i) { if (!B.read.includes(i)) { B.read.push(i); save(); } }
  function go(i) { keep(); B.pos.r = 0; read(i, false); }

  function options() {
    keep();
    const sh = h('div', 'sheet'), box = h('div', 'box');
    box.append(h('h3', '', '<ruby>書<rt>か</rt></ruby>き<ruby>方<rt>かた</rt></ruby>'));
    const r1 = h('div', 'row');
    [['tate', 'たて<ruby>書<rt>が</rt></ruby>き'], ['yoko', 'よこ<ruby>書<rt>が</rt></ruby>き']].forEach(([k, l]) => {
      const b = h('button', S.mode === k ? 'on' : '', l);
      b.onclick = () => { S.mode = k; save(); sh.remove(); read(B.pos.ch, true); };
      r1.append(b);
    });
    box.append(r1, h('h3', '', '<ruby>字<rt>じ</rt></ruby>の<ruby>大<rt>おお</rt></ruby>きさ'));
    const r2 = h('div', 'row');
    [[16, '<ruby>小<rt>しょう</rt></ruby>'], [19, '<ruby>中<rt>ちゅう</rt></ruby>'], [23, '<ruby>大<rt>だい</rt></ruby>'], [27, '<ruby>特大<rt>とくだい</rt></ruby>']].forEach(([k, l]) => {
      const b = h('button', S.size === k ? 'on' : '', l);
      b.onclick = () => { S.size = k; save(); sh.remove(); read(B.pos.ch, true); };
      r2.append(b);
    });
    box.append(r2, h('h3', '', 'ふりがな'));
    const r3 = h('div', 'row');
    [[true, 'あり'], [false, 'なし']].forEach(([k, l]) => {
      const b = h('button', S.ruby === k ? 'on' : '', l);
      b.onclick = () => { S.ruby = k; save(); sh.remove(); read(B.pos.ch, true); };
      r3.append(b);
    });
    box.append(r3);
    const cl = h('button', 'close', 'とじる'); cl.onclick = () => sh.remove();
    box.append(cl);
    sh.append(box);
    sh.onclick = e => { if (e.target === sh) sh.remove(); };
    document.body.append(sh);
  }

  // しおりの見出し：その段落のはじめ（ふりがな付き、22字くらい）
  function snippet(m) {
    const d = document.createElement('div');
    d.innerHTML = '<h1>' + book.chapters[m.ch].titleHtml + '</h1>' + book.chapters[m.ch].html;
    let el = d.querySelectorAll('h1, p, blockquote, hr')[m.p];
    if (!el) return esc(m.text);
    if (el.tagName === 'BLOCKQUOTE') el = el.querySelector('p') || el;
    el.querySelectorAll('.xb').forEach(x => x.remove());
    let out = '', n = 0;
    const walk = node => {
      for (const c of [...node.childNodes]) {
        if (n >= 22) return;
        if (c.nodeType === 3) { const t = c.textContent.slice(0, 22 - n); out += esc(t); n += t.length; }
        else if (c.nodeName === 'RUBY') { out += c.outerHTML; n += c.firstChild.textContent.length; }
        else walk(c);
      }
    };
    walk(el);
    return out || esc(m.text);
  }

  // しおり：いま画面のはじめに見えている段落をおぼえる
  function addMark(i, page) {
    const ps = paras(page), k = visibleIdx(page);
    const el = ps[k].cloneNode(true); el.querySelectorAll('rt, .xb').forEach(x => x.remove());
    const text = (el.textContent || '').replace(/\s+/g, '').slice(0, 24) || book.chapters[i].title;
    if (!B.marks.some(m => m.ch === i && m.p === k)) { B.marks.unshift({ ch: i, p: k, text }); B.marks = B.marks.slice(0, 20); save(); }
    const t = h('div', 'toast', 'しおりをはさみました'); document.body.append(t); setTimeout(() => t.remove(), 1400);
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
      box.append(h('div', 'kotoba', d.h));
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
      box.append(h('p', 'hint', '<ruby>本文<rt>ほんぶん</rt></ruby>の<span class="w"><ruby>点線<rt>てんせん</rt></ruby>の<ruby>言葉<rt>ことば</rt></ruby></span>をタップしても<ruby>意味<rt>いみ</rt></ruby>が<ruby>出<rt>で</rt></ruby>ます。<span class="xb">？</span>がついた<ruby>黄色<rt>きいろ</rt></ruby>い<ruby>文<rt>ぶん</rt></ruby>をタップすると、その<ruby>文<rt>ぶん</rt></ruby>が<ruby>言<rt>い</rt></ruby>いたいことが<ruby>出<rt>で</rt></ruby>ます。'));
    });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
  // はじめ：本が1冊なら表紙、2冊以上なら図書室から
  if (BOOKS.length === 1) { open(BOOKS[0]); shelf(); } else library();
})();
