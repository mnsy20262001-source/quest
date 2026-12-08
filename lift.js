// リフティングのミニゲーム（ドット絵）
// ボールが足もとの金色ゾーンに来たら、ボールがある側（左・右）をタップ。落としたら終わり。
(function () {
  var W = 180, H = 220, FOOT = 178, BLAU = '#004D98', GRANA = '#A50044', GOLD = '#EDBB00';

  // 技（レベルでおぼえる）。回数の節目で出て、ボーナスがつく
  var MOVES = [
    { lv: 1, at: 10, name: 'インステップ', bonus: 0 },
    { lv: 2, at: 20, name: 'ももリフト', bonus: 2 },
    { lv: 4, at: 30, name: 'ヘディング', bonus: 3 },
    { lv: 6, at: 40, name: 'ヒールリフト', bonus: 4 },
    { lv: 9, at: 50, name: 'アラウンド・ザ・ワールド', bonus: 5 }
  ];

  function LiftGame(cv, o) {
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var sk = o.skills;
    var zone = 20 + 16 * sk.tech;            // テクニック → 金色ゾーンが広い
    var g0 = 240 * (1.15 - 0.35 * sk.focus); // 集中 → ボールがゆっくり落ちる
    var st = { phase: 'idle', n: 0, bonus: 0, ball: { x: 90, y: 60, vx: 0, vy: 0, spin: 0 }, px: 90, kick: 0, pop: null, last: 0 };
    var crowd = [];
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 140; i++) crowd.push({ x: (rnd() * W) | 0, y: 4 + ((rnd() * 26) | 0), c: [BLAU, GRANA, GOLD, '#F4EED8'][(rnd() * 4) | 0] });

    function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function now() { return performance.now() / 1000; }
    function g() { return g0 * (1 + Math.min(0.8, st.n * 0.012)); }

    function drawScene() {
      px(0, 0, W, 34, '#0A1230');
      crowd.forEach(function (p) { px(p.x, p.y, 2, 2, p.c); });
      for (var y = 34; y < H; y += 12) px(0, y, W, 12, ((y / 12) | 0) % 2 ? '#1F7A3A' : '#24883F');
      // 金色の帯（ボールがここに来たらタップ）
      var inZone = st.phase === 'play' && st.ball.vy > 0 && st.ball.y >= FOOT - zone;
      ctx.fillStyle = inZone ? 'rgba(237,187,0,0.55)' : 'rgba(237,187,0,0.3)'; ctx.fillRect(0, FOOT - zone, W, zone + 12);
      px(0, FOOT - zone - 2, W, 2, GOLD); px(0, FOOT + 10, W, 2, GOLD);
      for (var yy = FOOT - zone; yy < FOOT + 10; yy += 4) px(89, yy, 2, 2, 'rgba(255,255,255,0.7)'); // まん中の点線
      ctx.font = '8px Dot, sans-serif'; ctx.fillStyle = '#FFF';
      ctx.fillText('◀ ひだり', 6, FOOT + 22); ctx.textAlign = 'right'; ctx.fillText('みぎ ▶', W - 6, FOOT + 22); ctx.textAlign = 'left';
    }
    function drawPlayer() {
      var x = st.px, y = FOOT - 44, k = st.kick > 0 ? 1 : 0, side = st.ball.x >= x ? 1 : -1;
      px(x - 4, y, 8, 8, '#F0B48A'); px(x - 4, y, 8, 3, '#3A2A1A');
      px(x - 7, y + 8, 14, 14, BLAU); px(x, y + 8, 7, 14, GRANA); px(x - 2, y + 11, 4, 6, GOLD);
      px(x - 10, y + 9, 3, 9, '#F0B48A'); px(x + 7, y + 9, 3, 9, '#F0B48A');
      px(x - 7, y + 22, 14, 5, '#0A1230');
      // 足（けった足は上がる）
      px(x - 6, y + 27, 4, 15, '#F0B48A'); px(x - 7, y + 40, 6, 3, '#111');
      if (k) { px(x + 2 + side, y + 22, 4, 10, '#F0B48A'); px(x + 2 + side * 3, y + 30, 6, 3, '#111'); }
      else { px(x + 2, y + 27, 4, 15, '#F0B48A'); px(x + 1, y + 40, 6, 3, '#111'); }
    }
    function drawBall() {
      var b = st.ball, s = 7;
      px(b.x - 3, FOOT + 6, 7, 2, 'rgba(0,0,0,0.3)');
      px(b.x - s / 2, b.y - s / 2, s, s, '#FFF');
      var f = ((st.ball.spin * 4) | 0) % 2;
      px(b.x - 1 + f, b.y - 1, 2, 2, '#111');
    }

    var prev = now();
    function loop() {
      if (!cv.isConnected) return;
      var t = now(), dt = Math.min(0.05, t - prev); prev = t;
      var b = st.ball;
      if (st.phase === 'play') {
        b.vy += g() * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.spin += dt;
        if (b.x < 30) { b.x = 30; b.vx = Math.abs(b.vx); }
        if (b.x > 150) { b.x = 150; b.vx = -Math.abs(b.vx); }
        st.px += (Math.max(40, Math.min(140, b.x - 8 * Math.sign(b.x - 90))) - st.px) * Math.min(1, dt * 4);
        if (b.y > FOOT + 16) { st.phase = 'over'; o.beep && o.beep([392, 330, 262]); o.onEnd && o.onEnd(st.n + st.bonus, st.n); }
      }
      if (st.phase === 'over' && b.y < FOOT + 8) b.y += 60 * dt;
      if (st.kick > 0) st.kick -= dt;
      ctx.clearRect(0, 0, W, H);
      drawScene(); drawPlayer(); drawBall();
      // 回数
      ctx.fillStyle = '#000'; ctx.fillRect(4, 38, 44, 16);
      ctx.fillStyle = GOLD; ctx.font = '10px Pix, monospace'; ctx.fillText(String(st.n + st.bonus), 8, 51);
      if (st.pop && t - st.pop.t < 0.8) {
        var w = st.pop.text.length * 7 + 10;
        ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(W / 2 - w / 2, 62, w, 18);
        ctx.fillStyle = st.pop.c; ctx.font = '10px Dot, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.pop.text, W / 2, 75); ctx.textAlign = 'left';
      }
      requestAnimationFrame(loop);
    }

    function pop(text, c) { st.pop = { text: text, c: c, t: now() }; }

    loop();
    window.__lift = function () { return { phase: st.phase, x: st.ball.x, y: st.ball.y, vy: st.ball.vy, zoneTop: FOOT - zone, n: st.n }; }; // 動作確認用
    return {
      moves: MOVES,
      phase: function () { return st.phase; },
      count: function () { return st.n + st.bonus; },
      start: function () {
        st.n = 0; st.bonus = 0; st.px = 90; st.pop = null;
        st.ball = { x: 90, y: 40, vx: 0, vy: 0, spin: 0 };
        st.phase = 'play'; prev = now(); st.last = 0;
      },
      // side: -1=左、1=右（どちらでもよいときは0）
      tap: function (side) {
        if (st.phase !== 'play') return;
        var b = st.ball, t = now();
        if (t - st.last < 0.18) return; st.last = t; // 連打よけ
        if (b.y < FOOT - zone || b.vy < 0) { st.kick = 0.12; return; } // 早すぎ：空ぶり（落とさない）
        var bs = Math.abs(b.x - 90) < 14 ? 0 : (b.x < 90 ? -1 : 1);
        if (bs && side && side !== bs) { pop('はんたい！', '#FF6FA5'); st.kick = 0.12; return; }
        st.n++; st.kick = 0.15;
        var perfect = Math.abs(b.y - (FOOT - zone / 2)) < zone * 0.25;
        b.vy = -Math.sqrt(2 * g() * (85 + Math.random() * 20));
        var drift = Math.min(70, 15 + st.n * 2.2);
        b.vx = (Math.random() * 2 - 1) * drift;
        var mv = MOVES.filter(function (m) { return m.at === st.n && o.level >= m.lv; })[0];
        if (mv) { st.bonus += mv.bonus; pop(mv.name + (mv.bonus ? ' +' + mv.bonus : ''), GOLD); o.beep && o.beep([523, 784, 1047]); }
        else if (perfect) { pop('PERFECT', GOLD); o.beep && o.beep([1047]); }
        else o.beep && o.beep([660]);
      }
    };
  }
  LiftGame.MOVES = MOVES;
  window.LiftGame = LiftGame;
})();
