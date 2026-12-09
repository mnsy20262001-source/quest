// ドリブルのミニゲーム（ドット絵）
// 前からディフェンダーが来る。白い輪がぴったり重なった時にタップすると技でかわす。
// 技ボタンをおしてからタップすると、その技を出せる（むずかしい技ほどボーナスが大きい）。
// 5人ぬくとシュート→GOAL。ボールをとられたらおわり。
(function () {
  var W = 180, H = 220, PY = 186, GOLD = '#EDBB00';

  // 技（レベルでおぼえる）。win＝タイミングの広さ（1が切り返し）、bonus＝ぬいた時のボーナス
  var MOVES = [
    { id: 'cut', lv: 1, name: '切り返し', win: 1, bonus: 0, col: '#FFFFFF' },
    { id: 'double', lv: 3, name: 'ダブルタッチ', win: 0.9, bonus: 1, col: '#33E1FF' },
    { id: 'scissors', lv: 5, name: 'シザーズ', win: 0.82, bonus: 2, col: GOLD },
    { id: 'elastico', lv: 8, name: 'エラシコ', win: 0.74, bonus: 3, col: '#FF6A00' },
    { id: 'roulette', lv: 12, name: 'ルーレット', win: 0.66, bonus: 4, col: '#C77DFF' }
  ];
  var KITS = [['#FFFFFF', '#222222'], ['#2E8B57', '#FFFFFF'], ['#222222', '#FF4FA3'], ['#7FB3FF', '#FFFFFF'], ['#F05A28', '#222222']];

  function DribbleGame(cv, o) {
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var sk = o.skills;
    var win0 = 20 + 12 * sk.tech;               // テクニック → タイミングの広さ（ドット）
    var sp0 = 70 * (1.12 - 0.3 * sk.focus);      // しゅうちゅう → 相手がゆっくり来る
    var st = { phase: 'idle', scroll: 0, x: 90, tx: 90, n: 0, bonus: 0, goals: 0, combo: 0, def: null, mv: null, mvT: 0, sel: 0, buf: 0, pop: null, shot: null, cut: null, last: 0, best: false };
    function now() { return performance.now() / 1000; }
    function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function pop(text, c) { st.pop = { text: text, c: c, t: now() }; }
    function speed() { return sp0 * (1 + Math.min(0.9, st.n * 0.045)); }
    function hitY() { return PY - 26; } // 相手の足もとがここに来た時がぴったり
    function moveOf(i) { return MOVES[i] || MOVES[0]; }
    function canUse(m) { return o.level >= m.lv; }

    function spawn() {
      var inRun = st.n % 5;
      st.def = { y: 20, x: 70 + Math.random() * 40, kit: KITS[(st.n + st.goals) % KITS.length], beaten: false, side: 0, t: 0, lunge: Math.random() < Math.min(0.45, st.n * 0.03) };
      if (inRun === 4) pop('ラスト1人！', '#FFF');
    }
    function windowFor(m) { return win0 * m.win; }

    function drawPitch(t) {
      for (var y = -12; y < H + 12; y += 12) { var yy = y + (st.scroll % 24); px(0, yy, W, 12, (Math.floor((y + 12) / 12) % 2) ? '#1F7A3A' : '#24883F'); }
      px(8, 0, 1, H, 'rgba(255,255,255,0.5)'); px(W - 9, 0, 1, H, 'rgba(255,255,255,0.5)');
      if (st.shot) { // ゴール
        var gy = Math.min(30, -20 + (t - st.shot.t0) * 120);
        px(50, gy - 4, 80, 4, '#FFFFFF'); px(50, gy - 18, 2, 18, '#FFFFFF'); px(128, gy - 18, 2, 18, '#FFFFFF');
        for (var i = 0; i < 9; i++) px(52 + i * 9, gy - 18, 1, 14, 'rgba(255,255,255,0.35)');
      }
    }
    function drawDef(t) {
      var d = st.def; if (!d) return;
      var pose = d.beaten ? 'sad' : (Math.floor(t * 8) % 2 ? 'run0' : 'run1');
      if (!d.beaten && d.lunge && d.y > hitY() - 30) pose = 'keep';
      ctx.save(); ctx.translate(Math.round(d.x + d.side), Math.round(d.y)); ctx.scale(1.5, 1.5);
      Sprite.player(ctx, { x: 0, foot: 0, av: { style: 5, hair: '#222222', skin: '#E0A070', band: '', beard: false }, kit: d.kit, pose: pose, mood: d.beaten ? 'sad' : 'focus' });
      ctx.restore();
      // タイミングの輪
      if (st.phase === 'play' && !d.beaten && !st.mv) {
        var dd = hitY() - d.y, m = moveOf(st.sel), wv = windowFor(m), good = Math.abs(dd) < wv * 0.5;
        if (dd > -wv && dd < 110) {
          var r = 9 + Math.max(0, dd) * 0.25;
          ctx.strokeStyle = good ? GOLD : 'rgba(255,255,255,0.85)'; ctx.lineWidth = good ? 2 : 1;
          ctx.beginPath(); ctx.arc(st.x, PY - 14, r, 0, Math.PI * 2); ctx.stroke();
          if (Math.abs(dd) < wv) { ctx.font = '8px Pix, monospace'; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.fillText('TAP!', st.x, PY - 30 - r * 0.3); ctx.textAlign = 'left'; }
        }
      }
    }
    function ballPos(t) {
      var bx = st.x + 4, by = PY - 6;
      if (st.mv) {
        var p = Math.min(1, (t - st.mvT) / 0.55), s = st.mv.dir, id = st.mv.m.id;
        if (id === 'cut') bx = st.x + s * 10 * Math.sin(p * Math.PI);
        if (id === 'double') bx = st.x + s * (p < 0.5 ? -8 + p * 32 : 8);
        if (id === 'scissors') bx = st.x + s * 10 * p;
        if (id === 'elastico') bx = st.x + (p < 0.4 ? -s * 9 * p / 0.4 : -s * 9 + s * 22 * (p - 0.4) / 0.6);
        if (id === 'roulette') { bx = st.x + Math.cos(p * Math.PI * 2) * 7; by = PY - 6 + Math.sin(p * Math.PI * 2) * 3; }
      }
      if (st.shot) { var q = Math.min(1, (t - st.shot.t0) / 0.5); by = PY - 6 - q * 150; bx = st.x + (st.shot.dx * q); }
      return [bx, by];
    }
    function drawMe(t) {
      var pose = Math.floor(t * 9) % 2 ? 'run0' : 'run1', view = 'back', foot = PY;
      if (st.phase === 'idle') pose = 'stand';
      if (st.mv) {
        var p = (t - st.mvT) / 0.55, id = st.mv.m.id;
        if (id === 'scissors') pose = p < 0.5 ? 'knee' : 'run0';
        if (id === 'elastico') pose = 'kick';
        if (id === 'roulette') view = Math.floor(p * 4) % 2 ? 'front' : 'back';
        if (id === 'double') pose = p < 0.5 ? 'kick' : 'run1';
      }
      if (st.phase === 'over') { pose = st.best ? 'cheer' : 'sad'; view = 'front'; }
      if (st.shot && t - st.shot.t0 < 0.3) pose = 'kick';
      if (st.shot && t - st.shot.t0 >= 0.5) { pose = 'cheer'; view = 'front'; }
      ctx.save(); ctx.translate(Math.round(st.x), Math.round(foot)); ctx.scale(2, 2);
      Sprite.player(ctx, { x: 0, foot: 0, av: o.av, pose: pose, side: st.mv ? st.mv.dir : 1, view: view, num: o.num, mood: st.phase === 'over' ? (st.best ? 'cheer' : 'sad') : 'focus' });
      ctx.restore();
      var b = ballPos(t);
      if (!(st.phase === 'over' && st.lost)) Sprite.ball(ctx, b[0], b[1], 4, t * 10);
    }
    function hud(t) {
      ctx.fillStyle = '#000'; ctx.fillRect(4, 4, 52, 16);
      ctx.fillStyle = GOLD; ctx.font = '10px Pix, monospace'; ctx.fillText(String(st.n + st.bonus), 8, 17);
      if (st.goals) { ctx.fillStyle = '#000'; ctx.fillRect(W - 54, 4, 50, 16); ctx.fillStyle = '#FFF'; ctx.font = '8px Pix, monospace'; ctx.textAlign = 'right'; ctx.fillText('GOAL ' + st.goals, W - 8, 16); ctx.textAlign = 'left'; }
      // のこりの人数（5人で1セット）
      for (var i = 0; i < 5; i++) px(64 + i * 10, 8, 7, 7, i < st.n % 5 ? GOLD : 'rgba(255,255,255,0.3)');
      if (st.combo >= 2 && st.phase === 'play') { ctx.fillStyle = '#FFF'; ctx.font = '8px Pix, monospace'; ctx.fillText('x' + st.combo, 118, 15); }
      if (st.pop && t - st.pop.t < 0.9) {
        var w = st.pop.text.length * 7 + 12; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(W / 2 - w / 2, 60, w, 18);
        ctx.fillStyle = st.pop.c; ctx.font = '10px Dot, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.pop.text, W / 2, 73); ctx.textAlign = 'left';
      }
    }

    var prev = now(), CUT = 1.0;
    function loop() {
      if (!cv.isConnected) return;
      var t = now(), dt = Math.min(0.05, t - prev); prev = t;
      var frozen = st.cut && t - st.cut.t0 < CUT;
      if (st.phase === 'play' && !frozen) {
        st.scroll += speed() * 0.6 * dt;
        st.x += (st.tx - st.x) * Math.min(1, dt * 6);
        var d = st.def;
        if (st.shot) {
          if (t - st.shot.t0 > 1.3) { st.shot = null; st.tx = 90; spawn(); }
        } else if (d) {
          var v = speed() * (d.lunge && d.y > hitY() - 34 && !d.beaten ? 1.7 : 1);
          d.y += (d.beaten ? speed() * 1.6 : v) * dt;
          if (d.beaten) { d.side += (d.side >= 0 ? 1 : -1) * 30 * dt; }
          if (st.buf && t - st.buf < 0.28 && !d.beaten && !st.mv && Math.abs(hitY() - d.y) < windowFor(moveOf(st.sel))) { st.buf = 0; tryMove(t); }
          if (!d.beaten && !st.mv && d.y - hitY() > windowFor(moveOf(st.sel))) lose(t); // おそすぎ：とられた
          if (d.beaten && d.y > H + 40) {
            if (st.n > 0 && st.n % 5 === 0) shoot(t); else spawn();
          }
        }
        if (st.mv && t - st.mvT > 0.55) st.mv = null;
      }
      ctx.clearRect(0, 0, W, H);
      drawPitch(t); drawDef(t); drawMe(t); hud(t);
      if (st.phase !== 'play' && Math.floor(t * 2) % 2 === 0) { ctx.font = '8px Pix, monospace'; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.fillText(st.phase === 'idle' ? 'TAP TO START' : 'TAP TO RETRY', W / 2, 110); ctx.textAlign = 'left'; }
      if (frozen && t - st.cut.t0 > 0.2) Sprite.cutin(ctx, W, H, t - st.cut.t0 - 0.2, CUT - 0.2, o.av, st.cut.m.name, st.cut.m.col);
      requestAnimationFrame(loop);
    }
    function tryMove(t) {
      var d = st.def, m = moveOf(st.sel); if (!canUse(m)) m = MOVES[0];
      var dd = Math.abs(hitY() - d.y), wv = windowFor(m);
      if (dd > wv) return false;
      var perfect = dd < wv * 0.5;
      d.beaten = true; st.n++; st.last = t;
      var dir = d.x > 90 ? -1 : 1; d.side = -dir * 2; st.tx = Math.max(40, Math.min(140, 90 + dir * 22));
      st.mv = { m: m, dir: dir }; st.mvT = t;
      st.combo = perfect ? st.combo + 1 : 0;
      var add = m.bonus + (perfect ? 1 : 0) + (st.combo >= 3 ? 1 : 0);
      st.bonus += add;
      if (m.bonus) { st.cut = { m: m, t0: t }; o.beep && o.beep([523, 659, 784, 1047]); }
      else o.beep && o.beep(perfect ? [1047] : [660]);
      pop((perfect ? 'PERFECT ' : 'NICE ') + m.name + (add ? ' +' + add : ''), perfect ? GOLD : m.col);
      return true;
    }
    function shoot(t) {
      st.goals++; st.bonus += 3; st.shot = { t0: t, dx: (Math.random() * 2 - 1) * 20 };
      pop('GOAL!! +3', GOLD); o.beep && o.beep([784, 988, 1175, 1568]);
    }
    function lose(t) {
      st.phase = 'over'; st.lost = true;
      var total = st.n + st.bonus;
      st.best = total > (o.getBest ? o.getBest() : 0);
      pop('ボールをとられた！', '#FF6A6A'); o.beep && o.beep([392, 330, 262]);
      o.onEnd && o.onEnd(total, st.n, st.goals);
    }

    loop();
    window.__drib = function () { return { phase: st.phase, defY: st.def ? st.def.y : null, hitY: hitY(), win: windowFor(moveOf(st.sel)), n: st.n, bonus: st.bonus, goals: st.goals, beaten: st.def ? st.def.beaten : null, mv: !!st.mv, shot: !!st.shot }; }; // 動作確認用
    return {
      moves: MOVES,
      phase: function () { return st.phase; },
      select: function (i) { var m = MOVES[i]; if (!m || !canUse(m)) return false; st.sel = i; return true; },
      selected: function () { return st.sel; },
      start: function () {
        st.n = 0; st.bonus = 0; st.goals = 0; st.combo = 0; st.mv = null; st.cut = null; st.shot = null; st.lost = false; st.pop = null; st.x = st.tx = 90; st.buf = 0; st.last = 0;
        st.phase = 'play'; prev = now(); spawn();
      },
      tap: function () {
        if (st.phase !== 'play' || !st.def || st.shot) return;
        var t = now();
        if (st.cut && t - st.cut.t0 < CUT + 0.05) return;
        if (t - st.last < 0.15 || st.mv || st.def.beaten) return;
        if (tryMove(t)) return;
        if (st.def.y < hitY()) st.buf = t; // 少し早いタップは予約（ペナルティなし）
      }
    };
  }
  DribbleGame.MOVES = MOVES;
  window.DribbleGame = DribbleGame;
})();
