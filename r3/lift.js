// リフティングのミニゲーム（ドット絵）
// ボールが足もとの金色ゾーンに来たら、ボールがある側（左・右）をタップ。落としたら終わり。
(function () {
  var W = 180, H = 220, FOOT = 178, BLAU = '#004D98', GRANA = '#A50044', GOLD = '#EDBB00';

  // 技（レベルでおぼえる）。回数の節目で出て、ボーナスがつく
  var MOVES = [
    { id: 'instep', lv: 1, at: 10, name: 'インステップ', bonus: 1, pose: 'kick', col: '#FFFFFF', y: 0 },
    { id: 'thigh', lv: 2, at: 20, name: 'ももリフト', bonus: 2, pose: 'knee', col: GOLD, y: -14 },
    { id: 'header', lv: 4, at: 30, name: 'ヘディング', bonus: 3, pose: 'header', col: '#33E1FF', y: -52, jump: 8 },
    { id: 'heel', lv: 6, at: 40, name: 'ヒールリフト', bonus: 4, pose: 'heel', col: '#FF6A00', y: -2, back: true },
    { id: 'atw', lv: 9, at: 50, name: 'アラウンド・ザ・ワールド', bonus: 5, pose: 'knee', col: '#C77DFF', y: -4, ring: true }
  ];

  function LiftGame(cv, o) {
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var sk = o.skills;
    var zone = 30 + 18 * sk.tech;            // テクニック → 金色ゾーンが広い
    var g0 = 240 * (1.15 - 0.35 * sk.focus); // 集中 → ボールがゆっくり落ちる
    var st = { phase: 'idle', pose: 'stand', side: 1, ring: 0, best: false, cut: null, trail: [], tcol: '', tEnd: 0, n: 0, bonus: 0, ball: { x: 90, y: 60, vx: 0, vy: 0, spin: 0 }, px: 90, kick: 0, pop: null, last: 0 };
    var crowd = [];
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 140; i++) crowd.push({ x: (rnd() * W) | 0, y: 4 + ((rnd() * 26) | 0), c: [BLAU, GRANA, GOLD, '#F4EED8'][(rnd() * 4) | 0] });

    function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function now() { return performance.now() / 1000; }
    function g() { return g0 * (1 + Math.min(0.5, st.n * 0.008)); }
    var YP = FOOT - 8; // いちばんいいタイミングの高さ
    function kickable() { return st.ball.vy > 0 && st.ball.y >= FOOT - zone; }

    function drawScene() {
      px(0, 0, W, 34, '#0A1230');
      crowd.forEach(function (p) { px(p.x, p.y, 2, 2, p.c); });
      for (var y = 34; y < H; y += 12) px(0, y, W, 12, ((y / 12) | 0) % 2 ? '#1F7A3A' : '#24883F');
      // 金色の帯（ボールがここに来たらタップ）
      // けれる場所はうすい光だけ（線はなし）。フィーバー中は金色
      var inZone = st.phase === 'play' && kickable(), fv = st.fever > 0;
      for (var k = 0; k < 6; k++) { ctx.fillStyle = (fv ? 'rgba(237,187,0,' : 'rgba(255,255,255,') + ((inZone ? 0.07 : 0.035) * (k + 1)) + ')'; ctx.fillRect(0, FOOT - zone + k * zone / 6, W, zone / 6 + 1); }
    }
    function drawPlayer() {
      var t = now(), o2 = { x: st.px, foot: FOOT + 12, av: o.av, pose: 'stand', side: st.side };
      if (st.phase === 'play' && st.kick > 0) { o2.pose = st.pose; if (st.mvNow) { if (st.mvNow.jump) o2.foot -= st.mvNow.jump; if (st.mvNow.back) o2.view = 'back'; if (st.mvNow.pose === 'header') o2.mood = 'cheer'; } }
      else if (st.phase === 'play') { o2.pose = 'stand'; o2.mood = 'focus'; o2.foot -= Math.sin(t * 8) > 0.7 ? 2 : 0; }
      if (st.phase === 'over') {
        if (st.best) { o2.pose = 'cheer'; o2.mood = 'cheer'; o2.foot -= Math.abs(Math.sin(t * 8)) * 10; }
        else { o2.pose = 'sad'; o2.mood = 'sad'; }
      }
      if (st.phase === 'idle') o2.foot -= Math.sin(t * 3) > 0.8 ? 2 : 0;
      ctx.save(); ctx.translate(Math.round(o2.x), Math.round(o2.foot)); ctx.scale(2, 2); o2.x = 0; o2.foot = 0; Sprite.player(ctx, o2); ctx.restore();
    }
    function drawBall() {
      var b = st.ball;
      px(b.x - 5, FOOT + 12, 11, 2, 'rgba(0,0,0,0.3)');
      Sprite.ball(ctx, b.x, b.y, 6, b.spin);
      if (st.gold) { ctx.fillStyle = 'rgba(237,187,0,0.55)'; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, Math.PI * 2); ctx.fill(); }
      // タイミングの輪：ボールに向かってちぢみ、ぴったり重なった時がPERFECT
      if (st.phase === 'play' && b.vy > 0 && b.y > YP - 90 && b.y < FOOT + 12) {
        var d = YP - b.y, r = 7 + Math.max(0, d) * 0.22, good = Math.abs(d) < 9;
        ctx.strokeStyle = good ? GOLD : 'rgba(255,255,255,0.85)'; ctx.lineWidth = good ? 2 : 1;
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.stroke();
        if (good) { ctx.font = '8px Pix, monospace'; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.fillText('TAP!', b.x, b.y - 12); ctx.textAlign = 'left'; }
      }
      if (st.ring > 0) { // アラウンド・ザ・ワールドの輪
        ctx.strokeStyle = 'rgba(237,187,0,' + st.ring + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(b.x, b.y + 6, 10, 3, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }

    var prev = now();
    function loop() {
      if (!cv.isConnected) return;
      var t = now(), dt = Math.min(0.05, t - prev); prev = t;
      var b = st.ball;
      var frozen = st.cut && t - st.cut.t0 < CUT;
      if (st.phase === 'play' && !frozen) {
        if (st.cut && !st.cut.go) { st.cut.go = true; st.kick = 0.35; }
        b.vy += g() * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.spin += dt * (4 + Math.abs(b.vx) * 0.08);
        if (st.ring > 0) st.ring -= dt * 1.2;
        if (st.buf && t - st.buf < 0.25 && kickable()) { st.buf = 0; hit(t); } // 少し早くタップしても、帯に来た瞬間にける
        if (t < st.tEnd) { st.trail.push({ x: b.x, y: b.y }); if (st.trail.length > 12) st.trail.shift(); } else st.trail = [];
        if (b.x < 30) { b.x = 30; b.vx = Math.abs(b.vx); }
        if (b.x > 150) { b.x = 150; b.vx = -Math.abs(b.vx); }
        var dss = o.av && o.av.foot === 'left' ? 1 : -1; // 利き足が画面のどちらがわか（正面から見ているので右足は左がわ）
        st.px += (Math.max(40, Math.min(140, b.x - dss * 11)) - st.px) * Math.min(1, dt * 4); // 利き足でけれる位置に動く
        if (b.y > FOOT + 16 && st.phase === 'play') { st.best = st.n + st.bonus > (o.getBest ? o.getBest() : 0); st.phase = 'over'; o.beep && o.beep([392, 330, 262]); o.onEnd && o.onEnd(st.n + st.bonus, st.n); }
      }
      if (st.phase === 'over' && b.y < FOOT + 8) b.y += 60 * dt;
      if (st.kick > 0 && !frozen) st.kick -= dt;
      ctx.clearRect(0, 0, W, H);
      if (frozen) { SkillCam.draw(ctx, W, H, t - st.cut.t0, { id: st.cut.mv.id, mode: 'lift', av: o.av, num: o.num, name: st.cut.mv.name, col: st.cut.mv.col }); requestAnimationFrame(loop); return; }
      drawScene(); drawPlayer(); drawTrail(); drawBall();
      if (frozen) { // 技の動き中：ボールのまわりがキラッ
        var a = (t - st.cut.t0) * 8; ctx.fillStyle = st.cut.mv.col;
        for (var k = 0; k < 6; k++) ctx.fillRect(Math.round(b.x + Math.cos(a + k) * 11), Math.round(b.y + Math.sin(a + k) * 5), 2, 2);
      }
      // 回数
      ctx.fillStyle = '#000'; ctx.fillRect(4, 38, 44, 16);
      ctx.fillStyle = GOLD; ctx.font = '10px Pix, monospace'; ctx.fillText(String(st.n + st.bonus), 8, 51);
      if (st.combo >= 2 && st.phase === 'play') { ctx.fillStyle = '#000'; ctx.fillRect(W - 62, 38, 58, 16); ctx.fillStyle = st.fever ? GOLD : '#FFF'; ctx.font = '8px Pix, monospace'; ctx.textAlign = 'right'; ctx.fillText((st.fever ? 'FEVER ' : 'x') + (st.fever ? st.fever : st.combo), W - 8, 50); ctx.textAlign = 'left'; }
      if (st.pop && t - st.pop.t < 0.8) {
        var w = st.pop.text.length * 7 + 10;
        ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(W / 2 - w / 2, 62, w, 18);
        ctx.fillStyle = st.pop.c; ctx.font = '10px Dot, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.pop.text, W / 2, 75); ctx.textAlign = 'left';
      }
      requestAnimationFrame(loop);
    }

    function hit(t) {
      var b = st.ball; st.last = t;
      st.n++; st.kick = 0.2; st.side = Math.abs(b.x - st.px) < 4 ? (o.av && o.av.foot === 'left' ? 1 : -1) : (b.x < st.px ? -1 : 1); st.pose = 'kick';
      var perfect = Math.abs(b.y - YP) < 9, wasGold = st.gold;
      st.combo = perfect ? st.combo + 1 : 0;
      b.vy = -Math.sqrt(2 * g() * (85 + Math.random() * 20));
      b.vx = (Math.random() * 2 - 1) * Math.min(55, 12 + st.n * 1.6);
      st.gold = st.n % 15 === 14; // 15回ごとにゴールデンボール
      var mv = st.queued || MOVES.filter(function (m) { return m.at === st.n && o.level >= m.lv; })[0]; st.queued = null;
      st.mvNow = null;
      if (mv) {
        st.mvNow = mv; st.pose = mv.pose; st.kick = 9; if (mv.ring) st.ring = 1.5;
        b.y = FOOT + mv.y; b.x = st.px + (mv.back ? -6 : st.side * 8) * (mv.pose === 'header' ? 0 : 1);
        b.vy = -Math.sqrt(2 * g() * Math.max(40, 100 + mv.y));
        st.cut = { mv: mv, t0: t }; st.tcol = mv.col; st.tEnd = t + CUT + 1.0; st.trail = [];
        st.bonus += mv.bonus; pop(mv.name + ' +' + mv.bonus, mv.col); o.beep && o.beep([523, 659, 784, 1047, 1319]);
        return;
      }
      var add = 0;
      if (st.fever) { add++; st.fever--; }
      if (wasGold) { if (perfect) { add += 5; pop('GOLDEN +5', GOLD); } else pop('おしい！ ゴールドはPERFECTで', '#FFF'); }
      if (perfect && st.combo === 5) { st.fever = 8; pop('FEVER! 8回ボーナス', GOLD); o.beep && o.beep([784, 988, 1175, 1568]); }
      else if (!wasGold) { if (perfect) pop('PERFECT' + (st.combo >= 2 ? ' x' + st.combo : ''), GOLD); else pop('GOOD', '#9FD9AE'); }
      if (add) { st.bonus += add; st.tcol = GOLD; st.tEnd = t + 0.6; }
      if (!(perfect && st.combo === 5)) o.beep && o.beep(perfect ? [1047] : [660]);
    }
    var CUT = SkillCam.DUR; // 技のアップ演出
    function drawTrail() {
      for (var i = 0; i < st.trail.length; i++) {
        var q = st.trail[i], a = (i + 1) / st.trail.length;
        ctx.globalAlpha = a * 0.6; ctx.fillStyle = st.tcol; var w = Math.max(2, Math.round(a * 8)); ctx.fillRect(Math.round(q.x - w / 2), Math.round(q.y - w / 2), w, w);
      }
      ctx.globalAlpha = 1;
    }
    function pop(text, c) { st.pop = { text: text, c: c, t: now() }; }

    loop();
    window.__lift = function () { return { phase: st.phase, x: st.ball.x, y: st.ball.y, vy: st.ball.vy, zoneTop: FOOT - zone, n: st.n }; }; // 動作確認用
    return {
      moves: MOVES,
      phase: function () { return st.phase; },
      count: function () { return st.n + st.bonus; },
      queue: function (i) { st.queued = MOVES[i] || null; if (st.queued) pop('つぎのタッチで ' + st.queued.name, st.queued.col); },
      start: function () {
        st.n = 0; st.bonus = 0; st.combo = 0; st.fever = 0; st.gold = false; st.buf = 0; st.px = 90; st.pop = null; st.cut = null; st.mvNow = null; st.trail = []; st.tEnd = 0;
        st.ball = { x: 90, y: 40, vx: 0, vy: 0, spin: 0 };
        st.phase = 'play'; prev = now(); st.last = 0;
      },
      // side: -1=左、1=右（どちらでもよいときは0）
      // どこをタップしてもOK（左右はボールの位置で自動）
      tap: function () {
        if (st.phase !== 'play') return;
        var b = st.ball, t = now();
        if (st.cut && t - st.cut.t0 < CUT + 0.1) return; // 技の演出中はタップしない
        if (t - st.last < 0.12) return; // 2回ぶんの反応をよける
        if (kickable()) return hit(t);
        if (b.vy > 0) { st.buf = t; return; } // 落ちてくる途中なら予約しておく
        st.kick = 0.1; st.pose = 'kick'; // 上がっている時は空ぶりのポーズだけ（ペナルティなし）
      }
    };
  }
  LiftGame.MOVES = MOVES;
  window.LiftGame = LiftGame;
})();
