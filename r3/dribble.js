// ドリブルのミニゲーム（ドット絵）v2
// 画面の左半分をタップ＝左へ、右半分＝右へ。前から来る相手のいないレーンへよけて進む。
// 相手をぬくと技ゲージがたまる。満タンで「技」ボタン → エラシコなどで相手をかんたんにぬける。
// 5人ぬくとシュートの場面：左か右をタップしてシュート。キーパーの逆をつけばゴール。
(function () {
  var W = 180, H = 200, PY = 172, LANES = [48, 90, 132], GOLD = '#EDBB00';

  // 技（レベルでおぼえる）。bonus＝その技でぬいた時のボーナス
  var MOVES = [
    { id: 'cut', lv: 1, name: '切り返し', bonus: 1, col: '#FFFFFF' },
    { id: 'double', lv: 3, name: 'ダブルタッチ', bonus: 2, col: '#33E1FF' },
    { id: 'scissors', lv: 5, name: 'シザーズ', bonus: 3, col: GOLD },
    { id: 'elastico', lv: 8, name: 'エラシコ', bonus: 4, col: '#FF6A00' },
    { id: 'roulette', lv: 12, name: 'ルーレット', bonus: 5, col: '#C77DFF' }
  ];
  var KITS = [['#FFFFFF', '#222222'], ['#2E8B57', '#FFFFFF'], ['#222222', '#FF4FA3'], ['#7FB3FF', '#FFFFFF'], ['#F05A28', '#222222']];
  var OPAV = [{ style: 5, hair: '#222222', skin: '#E0A070' }, { style: 1, hair: '#8A5A2B', skin: '#F2B48C' }, { style: 2, hair: '#111111', skin: '#7A4B2A' }, { style: 3, hair: '#E8C25A', skin: '#F2B48C' }];

  function DribbleGame(cv, o) {
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var sk = o.skills;
    var sp0 = 80 * (1.1 - 0.25 * sk.focus);            // しゅうちゅう → 相手がゆっくり来る
    var st = { phase: 'idle', scroll: 0, lane: 1, x: LANES[1], n: 0, bonus: 0, goals: 0, combo: 0, gauge: 0, defs: [], spawnAt: 0, mv: null, cut: null, pop: null, shot: null, dust: [], best: false, lost: false, set: 0, go: 0, touch: null, lastShotAt: 0 };
    var crowd = [];
    for (var i = 0; i < 80; i++) crowd.push({ y: i * 6, l: ['#004D98', '#A50044', GOLD, '#F4EED8'][i % 4], r: ['#A50044', GOLD, '#F4EED8', '#004D98'][(i * 3) % 4] });
    function now() { return performance.now() / 1000; }
    function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function pop(text, c, big) { st.pop = { text: text, c: c, t: now(), big: !!big }; }
    function speed() { return sp0 * (1 + Math.min(1.4, st.n * 0.06)); }
    function canUse(m) { return o.level >= m.lv; }
    function pickMove() { var u = MOVES.filter(canUse); return u[Math.floor(Math.random() * u.length)] || MOVES[0]; }

    function spawn() { // つぎの相手（たまに2人組）
      var k = st.n + st.set, kit = KITS[k % KITS.length], av = OPAV[k % OPAV.length];
      var two = st.n >= 2 && Math.random() < Math.min(0.45, 0.15 + st.n * 0.025);
      var lane = Math.floor(Math.random() * 3);
      var kind = st.n >= 1 && Math.random() < Math.min(0.6, 0.2 + st.n * 0.04) ? (st.n >= 6 && Math.random() < 0.4 ? 'late' : 'shift') : 'stay';
      st.defs.push({ lane: lane, x: LANES[lane], y: -20, kind: two ? 'stay' : kind, warn: 0, shifted: false, beaten: false, fall: 0, kit: kit, av: av });
      if (two) { var l2 = (lane + 1 + Math.floor(Math.random() * 2)) % 3; st.defs.push({ lane: l2, x: LANES[l2], y: -20, kind: 'stay', beaten: false, fall: 0, kit: kit, av: OPAV[(k + 1) % OPAV.length], pair: true }); }
    }

    // ---- 描画 ----
    function drawPitch() {
      var s = st.scroll;
      for (var y = -32; y < H + 32; y += 16) { var yy = y + (s % 32); px(14, yy, W - 28, 16, (Math.floor((y + 32) / 16) % 2) ? '#1F7A3A' : '#24883F'); }
      for (var j = 0; j < crowd.length; j++) { var cy = ((crowd[j].y + s * 0.9) % (H + 24)) - 12; px(0, cy, 4, 4, crowd[j].l); px(6, cy + 2, 4, 4, crowd[j].r); px(W - 4, cy + 3, 4, 4, crowd[j].r); px(W - 10, cy, 4, 4, crowd[j].l); }
      px(12, 0, 2, H, '#F4EED8'); px(W - 14, 0, 2, H, '#F4EED8');
      for (var b = 0; b < 6; b++) { var by = ((b * 48 + s) % (H + 48)) - 24; px(12, by, 2, 20, b % 2 ? '#A50044' : '#004D98'); px(W - 14, by, 2, 20, b % 2 ? '#004D98' : '#A50044'); }
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(69, 0, 1, H); ctx.fillRect(111, 0, 1, H);
    }
    function shadow(x, y, w) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 3); }
    function drawDefs(t) {
      st.defs.forEach(function (d) {
        if (d.y < -30 || d.y > H + 40) return;
        shadow(d.x, d.y, 18);
        var pose = d.beaten ? 'sad' : (Math.floor(t * 8 + d.x) % 2 ? 'run0' : 'run1');
        if (!d.beaten && d.y > PY - 50) pose = 'kick';
        ctx.save(); ctx.translate(Math.round(d.x), Math.round(d.y)); ctx.scale(1.8, 1.8);
        if (d.fall) ctx.rotate(Math.min(1.2, d.fall) * (d.x < st.x ? -1 : 1));
        Sprite.player(ctx, { x: 0, foot: 0, av: { style: d.av.style, hair: d.av.hair, skin: d.av.skin, band: '', beard: false }, kit: d.kit, pose: pose, side: d.x < st.x ? 1 : -1, mood: d.beaten ? 'sad' : 'focus' });
        ctx.restore();
        if (d.warn && t - d.warn < 0.6 && !d.beaten) { ctx.font = '14px Pix, monospace'; ctx.fillStyle = '#FF3B3B'; ctx.textAlign = 'center'; ctx.fillText('!', d.x, d.y - 84); ctx.textAlign = 'left'; }
      });
    }
    function drawMe(t) {
      var pose = st.phase === 'idle' ? 'stand' : (Math.floor(t * 10) % 2 ? 'run0' : 'run1'), view = 'back', side = 1;
      var mvOn = st.mv && t >= st.mv.t && t - st.mv.t < 0.5;
      if (mvOn) {
        var p = (t - st.mv.t) / 0.5, id = st.mv.m.id;
        pose = id === 'scissors' ? (p < 0.5 ? 'knee' : 'run0') : 'kick';
        if (id === 'roulette') view = Math.floor(p * 4) % 2 ? 'front' : 'back';
        side = st.mv.dir;
      }
      if (st.touch && t - st.touch.t < 0.15) { pose = 'kick'; side = st.touch.dir; }
      if (st.phase === 'over') { pose = st.best ? 'cheer' : 'sad'; view = 'front'; }
      if (st.shot && st.shot.kick) { var q = t - st.shot.kick; pose = q < 0.25 ? 'kick' : st.shot.goal && q > 0.6 ? 'cheer' : q > 0.6 ? 'sad' : 'stand'; side = st.shot.dir; if (q > 0.6) view = 'front'; }
      shadow(st.x, PY + 1, 22);
      ctx.save(); ctx.translate(Math.round(st.x), PY); ctx.scale(2.2, 2.2);
      Sprite.player(ctx, { x: 0, foot: 0, av: o.av, pose: pose, side: side, view: view, num: o.num, mood: st.phase === 'over' ? (st.best ? 'cheer' : 'sad') : 'focus' });
      ctx.restore();
      if (!(st.phase === 'over' && st.lost) && !(st.shot && st.shot.kick)) { // ボール（足もとで小さくはずむ）
        var bx = st.x + 9, by = PY - 4 - Math.abs(Math.sin(t * 10)) * 3;
        if (mvOn) { var pp = (t - st.mv.t) / 0.5; bx = st.x + st.mv.dir * (st.mv.m.id === 'elastico' ? (pp < 0.4 ? -12 : 16) : st.mv.m.id === 'roulette' ? Math.cos(pp * 6.28) * 12 : 8 + 12 * Math.sin(pp * 3.14)); }
        if (st.touch && t - st.touch.t < 0.15) bx = st.x + st.touch.dir * 12;
        Sprite.ball(ctx, bx, by, 5, t * 12);
      }
      st.dust = st.dust.filter(function (d) { return t - d.t < 0.4; });
      st.dust.forEach(function (d) { var a = 1 - (t - d.t) / 0.4; ctx.fillStyle = 'rgba(230,220,180,' + (a * 0.8) + ')'; ctx.fillRect(Math.round(d.x + (t - d.t) * d.vx), Math.round(d.y - (t - d.t) * 20), 3, 3); });
      if (st.phase === 'play' && !st.shot && speed() > sp0 * 1.3) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (var k = 0; k < 4; k++) { var ly = (t * 400 + k * 61) % H; ctx.fillRect(20 + k * 41 % 140, ly, 1, 14); } }
    }
    function drawShot(t) {
      var s = st.shot; if (!s) return;
      var gy = 72;
      px(36, gy - 30, 108, 3, '#FFFFFF'); px(36, gy - 30, 3, 32, '#FFFFFF'); px(141, gy - 30, 3, 32, '#FFFFFF');
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (var i = 0; i < 12; i++) ctx.fillRect(41 + i * 9, gy - 27, 1, 28);
      px(20, gy + 2, 140, 2, '#F4EED8');
      var kx = 90, kq = 0;
      if (s.kick) { kq = Math.min(1, (t - s.kick) / 0.35); kx = 90 + s.kdir * 34 * kq; }
      ctx.save(); ctx.translate(Math.round(kx), gy + 2 - kq * 6); ctx.scale(1.8, 1.8);
      Sprite.player(ctx, { x: 0, foot: 0, av: { style: 0, hair: '#1E1610', skin: '#E0A070', band: '', beard: false }, kit: ['#EDBB00', '#111111'], hands: '#FFFFFF', pose: s.done ? (s.goal ? 'sad' : 'cheer') : 'keep', mood: s.done && s.goal ? 'sad' : 'focus' });
      ctx.restore();
      if (!s.kick) {
        ctx.font = '10px Dot, sans-serif'; ctx.textAlign = 'center';
        if (t - s.t > 1.1) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(24, 84, 132, 18); ctx.fillStyle = '#FFF'; ctx.fillText('左か右をタップしてシュート！', 90, 97); }
        if (Math.floor(t * 3) % 2) { ctx.font = '16px Pix, monospace'; ctx.fillStyle = GOLD; ctx.fillText('◀', 30, 140); ctx.fillText('▶', 150, 140); }
        ctx.textAlign = 'left';
        Sprite.ball(ctx, st.x + 9, PY - 4, 5, 0);
      } else {
        var bq = Math.min(1, (t - s.kick) / 0.45), tx = 90 + s.dir * 36, ty = gy - 14;
        if (!s.goal && bq >= 1) { tx = 90 + s.kdir * 30; ty = gy - 4; }
        Sprite.ball(ctx, st.x + 9 + (tx - st.x - 9) * bq, PY - 4 + (ty - PY + 4) * bq, Math.max(3, 5 - 2 * bq), t * 16);
      }
    }
    function hud(t) {
      px(16, 4, 44, 20, 'rgba(0,0,0,0.75)'); ctx.fillStyle = GOLD; ctx.font = '14px Pix, monospace'; ctx.fillText(String(st.n + st.bonus), 21, 20);
      px(W - 72, 4, 56, 20, 'rgba(0,0,0,0.75)');
      ctx.font = '7px Pix, monospace'; ctx.fillStyle = '#FFF'; ctx.fillText('SKILL', W - 69, 12);
      for (var i = 0; i < 3; i++) px(W - 69 + i * 17, 15, 15, 6, i < st.gauge ? (st.gauge >= 3 && Math.floor(t * 6) % 2 ? '#FFFFFF' : GOLD) : '#444');
      for (var k = 0; k < 5; k++) px(66 + k * 10, 10, 8, 8, k < st.n % 5 || (st.shot && k < 5) ? '#2E9E5B' : 'rgba(255,255,255,0.3)');
      if (st.phase === 'play' && st.gauge >= 3 && !st.shot) { ctx.font = '10px Dot, sans-serif'; ctx.textAlign = 'center'; var yy2 = 48 - (Math.floor(t * 4) % 2) * 2; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(W / 2 - 52, yy2 - 11, 104, 15); ctx.fillStyle = GOLD; ctx.fillText('↑ 上にスワイプで技！', W / 2, yy2); ctx.textAlign = 'left'; }
      if (st.combo >= 2 && st.phase === 'play' && !st.shot) { ctx.font = '8px Pix, monospace'; ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.fillText('COMBO x' + st.combo, W / 2, 34); ctx.textAlign = 'left'; }
      if (st.pop && t - st.pop.t < 1.1) {
        ctx.font = (st.pop.big ? '15px' : '11px') + ' Dot, sans-serif'; ctx.textAlign = 'center';
        var w = Math.min(W - 8, ctx.measureText(st.pop.text).width + 14), yy = st.pop.big ? 112 : 62;
        ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(W / 2 - w / 2, yy - (st.pop.big ? 18 : 13), w, st.pop.big ? 26 : 18);
        ctx.fillStyle = st.pop.c; ctx.fillText(st.pop.text, W / 2, yy); ctx.textAlign = 'left';
      }
      if (st.phase === 'play' && st.go && t - st.go < 0.9) { ctx.font = '24px Pix, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = GOLD; ctx.fillText("GO!", W / 2, 112); ctx.textAlign = 'left'; }
      if (st.phase === 'idle') {
        px(20, 80, 140, 66, 'rgba(0,0,0,0.72)');
        ctx.textAlign = 'center'; ctx.font = '10px Dot, sans-serif'; ctx.fillStyle = '#FFF';
        ctx.fillText('左をタップ → 左へ', W / 2, 98); ctx.fillText('右をタップ → 右へ', W / 2, 114);
        ctx.fillStyle = '#9FD9AE'; ctx.fillText('相手のいない所へよけよう', W / 2, 130);
        if (Math.floor(t * 2) % 2 === 0) { ctx.font = '9px Pix, monospace'; ctx.fillStyle = GOLD; ctx.fillText('TAP TO START', W / 2, 160); }
        ctx.textAlign = 'left';
      }
    }

    // ---- うごき ----
    var prev = now(), CUT = SkillCam.DUR;
    function loop() {
      if (!cv.isConnected) return;
      var t = now(), dt = Math.min(0.05, t - prev); prev = t;
      var frozen = st.cut && t - st.cut.t0 < CUT;
      if (st.phase === 'play' && !frozen) step(t, dt);
      if (st.phase !== 'play') st.x += (LANES[st.lane] - st.x) * Math.min(1, dt * 16);
      ctx.clearRect(0, 0, W, H);
      if (frozen) SkillCam.draw(ctx, W, H, t - st.cut.t0, { id: st.cut.m.id, mode: 'drib', av: o.av, num: o.num, name: st.cut.m.name, col: st.cut.m.col, dir: st.cut.dir, defKit: st.cut.kit, defAv: st.cut.av });
      else { drawPitch(); drawShot(t); drawDefs(t); drawMe(t); hud(t); }
      requestAnimationFrame(loop);
    }
    function step(t, dt) {
      st.x += (LANES[st.lane] - st.x) * Math.min(1, dt * 16);
      if (st.shot) {
        var s = st.shot;
        if (s.kick && !s.done && t - s.kick > 0.5) { s.done = true; if (s.goal) { st.goals++; st.bonus += 3; pop('GOAL!! +3', GOLD, true); o.beep && o.beep([784, 988, 1175, 1568]); } else { pop('キーパーに止められた', '#FF8080', true); o.beep && o.beep([392, 330]); } }
        if (s.done && t - s.kick > 1.7) { st.shot = null; st.set++; st.spawnAt = t + 0.4; st.go = t; }
        return;
      }
      st.scroll += speed() * 0.9 * dt;
      var live = st.defs.filter(function (d) { return !d.beaten; }), top = live.reduce(function (m, d) { return Math.min(m, d.y); }, 999);
      if (!st.shotDue && t >= st.spawnAt && (!live.length || top > (st.n >= 4 ? 95 : 130))) { spawn(); st.spawnAt = t + 0.35; }
      for (var i = 0; i < st.defs.length; i++) {
        var d = st.defs[i], v = speed();
        if (d.beaten) { d.y += v * 1.4 * dt; d.fall += dt * 4; continue; }
        if ((d.kind === 'shift' || d.kind === 'late') && !d.shifted && d.y > PY - (d.kind === 'late' ? 78 : 110)) { d.shifted = true; d.warn = t; d.lane = st.lane; d.slideTo = LANES[st.lane]; o.beep && o.beep([1200]); }
        if (d.slideTo !== undefined) d.x += (d.slideTo - d.x) * Math.min(1, dt * (d.kind === 'late' ? 9 : 6));
        d.y += v * dt;
        if (d.y > PY - 16 && d.y < PY + 6 && Math.abs(d.x - st.x) < 22) { lose(); return; }
        if (d.y >= PY + 6) beat(d, null);
      }
      st.defs = st.defs.filter(function (d) { return d.y < H + 60; });
      if (st.shotDue && st.defs.every(function (d) { return d.beaten && d.y > PY + 24; })) {
        st.defs = []; st.shotDue = false; st.shot = { t: t }; st.lane = 1; pop('シュートチャンス！', GOLD, true); o.beep && o.beep([660, 880, 1046]);
      }
    }
    function beat(d, mv) {
      if (d.beaten) return;
      d.beaten = true;
      if (d.pair) return; // 2人組はまとめて1人分
      st.n++; st.combo++; if (st.n % 5 === 0) st.shotDue = true;
      var add = (mv ? mv.bonus : 0) + (st.combo > 0 && st.combo % 5 === 0 ? 1 : 0);
      st.bonus += add;
      if (!mv) {
        st.gauge = Math.min(3, st.gauge + 1);
        if (st.gauge === 3 && !st.gaugeTold) { st.gaugeTold = true; pop('技OK！ 上にスワイプ', GOLD); }
        else pop('NICE!' + (add ? ' +' + add : ''), '#9FD9AE');
        o.beep && o.beep([880]);
      } else pop(mv.name + '！ +' + add, mv.col);
    }
    function lose() {
      st.phase = 'over'; st.lost = true;
      var total = st.n + st.bonus;
      st.best = total > (o.getBest ? o.getBest() : 0);
      pop('ボールをとられた！', '#FF6A6A', true); o.beep && o.beep([392, 330, 262]);
      o.onEnd && o.onEnd(total, st.n, st.goals);
    }

    loop();
    window.__drib = function () { return { phase: st.phase, lane: st.lane, x: Math.round(st.x), n: st.n, bonus: st.bonus, goals: st.goals, gauge: st.gauge, shot: !!st.shot, pop: st.pop && st.pop.text, defs: st.defs.map(function (d) { return { lane: d.lane, y: Math.round(d.y), beaten: d.beaten, kind: d.kind }; }) }; }; // 動作確認用
    return {
      moves: MOVES,
      phase: function () { return st.phase; },
      gauge: function () { return st.gauge; },
      canSkill: function () { return st.phase === 'play' && st.gauge >= 3 && !st.shot && st.defs.some(function (x) { return !x.beaten && x.y > -25 && x.y < PY - 10; }) && !(st.cut && now() - st.cut.t0 < CUT); },
      start: function () {
        st.n = 0; st.shotDue = false; st.bonus = 0; st.goals = 0; st.combo = 0; st.gauge = 0; st.gaugeTold = false; st.defs = []; st.mv = null; st.cut = null; st.shot = null; st.lost = false; st.pop = null; st.lane = 1; st.x = LANES[1]; st.set = 0; st.lastShotAt = 0; st.touch = null;
        st.phase = 'play'; prev = now(); st.go = now(); st.spawnAt = now() + 0.8;
        o.beep && o.beep([660, 880]);
      },
      // dir：-1＝左、1＝右
      tap: function (dir) {
        if (st.phase !== 'play') return;
        var t = now(); dir = dir < 0 ? -1 : 1;
        if (st.cut && t - st.cut.t0 < CUT) return;
        if (st.shot) {
          var s = st.shot; if (s.kick || t - s.t < 0.4) return;
          s.dir = dir; s.kick = t;
          var read = Math.random() < (0.5 - 0.25 * sk.shoot); // シュート力が高いほどキーパーが読めない
          s.kdir = read ? dir : -dir; s.goal = !read; o.beep && o.beep([523]);
          return;
        }
        var nl = Math.max(0, Math.min(2, st.lane + dir));
        st.touch = { t: t, dir: dir, from: st.lane };
        if (nl !== st.lane) { for (var i = 0; i < 4; i++) st.dust.push({ x: st.x, y: PY, t: t, vx: -dir * (20 + i * 10) }); st.lane = nl; o.beep && o.beep([1000]); }
        else o.beep && o.beep([700]);
      },
      swipeUp: function () { // 上スワイプ：直前のタップの左右移動を取り消して技
        var t = now(); if (st.touch && t - st.touch.t < 0.7 && st.touch.from !== undefined) { st.lane = st.touch.from; st.touch = null; }
        return this.skill();
      },
      skill: function () { // 技：近くの相手をまとめてぬく
        if (st.phase !== 'play' || st.shot) return false;
        if (st.gauge < 3) { pop('3人ぬくと技が使える', '#FFF'); return false; }
        var t = now(), near = st.defs.filter(function (x) { return !x.beaten && x.y > -25; });
        if (!near.length) { pop('相手が来たら使おう', '#FFF'); return false; }
        var m = pickMove();
        var dir = near[0].x < st.x - 4 ? 1 : near[0].x > st.x + 4 ? -1 : (st.lane === 0 ? 1 : st.lane === 2 ? -1 : (Math.random() < 0.5 ? -1 : 1));
        st.gauge = 0; st.mv = { m: m, t: t + CUT, dir: dir };
        st.cut = { m: m, t0: t, dir: dir, kit: near[0].kit, av: near[0].av };
        near.forEach(function (x, i) { beat(x, i === 0 ? m : null); });
        st.gauge = 0;
        o.beep && o.beep([523, 659, 784, 1047]);
        return true;
      }
    };
  }
  DribbleGame.MOVES = MOVES;
  window.DribbleGame = DribbleGame;
})();
