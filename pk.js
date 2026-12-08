// PK戦のミニゲーム（ドット絵の小さなキャンバスに描いて、拡大して表示する）
// 使い方：var g = PKGame(canvas, { skills, level, onResult, beep }); g.kick(trick); g.tap();
(function () {
  var W = 180, H = 220;
  var GL = 30, GR = 150, GT = 50, GB = 110, GW = (GR - GL) / 2, GC = 90; // ゴールの左右・上下
  var SPOT = { x: 90, y: 192 };
  var BLAU = '#004D98', GRANA = '#A50044', GOLD = '#EDBB00';

  // 技の一覧（レベルでおぼえる）
  var TRICKS = [
    { id: 'normal', name: 'ふつうのシュート', lv: 1, tip: 'まずはこれ。すみをねらおう' },
    { id: 'chip', name: 'ふわりシュート', lv: 3, tip: 'キーパーが飛んだら、まん中にふわっと。動かないとキャッチされる' },
    { id: 'curve', name: 'カーブシュート', lv: 5, tip: 'ポストぎりぎりでも、まいてゴールに入る' },
    { id: 'cannon', name: 'キャノンシュート', lv: 8, tip: 'パワーがさらに上まで届いて、シュートが速い' },
    { id: 'feint', name: 'フェイント', lv: 12, tip: 'キーパーが先に動く。逆をつけ！' }
  ];

  function PKGame(cv, o) {
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var sk = o.skills; // 0〜1：shoot, tech, focus
    var o_av = o.av, o_num = o.num || 10, RUN = 0.45; // 自分のキャラ、助走の時間
    var aimPeriod = 1.6 + 1.2 * sk.tech;    // テクニック → ねらいがゆっくり動く
    var powPeriod = 1.7 + 1.0 * sk.focus;   // 集中 → パワーがゆっくり動く
    var sweetLo = 0.45;
    // パワーの届く高さ：最初は金色にぎりぎり。シュート力が育つほど高くまで届く（行きすぎると赤＝ふかし）
    function powMax() { return Math.min(1, 0.5 + 0.55 * sk.shoot + (st.trick === 'cannon' ? 0.1 : 0)); }
    function tri(x) { x = x - Math.floor(x); return x < 0.5 ? x * 2 : 2 - x * 2; } // 0→1→0 を一定の速さで
    var st = { phase: 'idle', spin: 0, run0: 0, aimY: 0.5, cut0: 0, trail: [], fx: [], t0: 0, aim: 0, pow: 0, trick: 'normal', keeper: { x: 0, h: 0.3, dive: 0, lean: 0 }, ball: null, flash: 0, res: '' };
    var crowd = [];
    for (var i = 0; i < 150; i++) crowd.push({ x: (i * 37) % W, y: 4 + ((i * 53) % 26), c: [BLAU, GRANA, GOLD, '#F4EED8'][(i * 7) % 4] });

    function sweetHi() { return 0.8; }
    // シュートの強さ（シュート力が育つほど強く、速くなる）
    function strength() { return Math.min(1, 0.3 + 0.7 * sk.shoot + (st.trick === 'cannon' ? 0.15 : 0)); }
    function aimYpx() { return GB - 4 - st.aimY * (GB - GT - 8); }
    function now() { return performance.now() / 1000; }
    function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

    function drawScene() {
      // スタンド
      px(0, 0, W, 40, '#0A1230');
      for (var i = 0; i < 6; i++) px(i * 30, 0, 15, 40, 'rgba(0,77,152,0.25)');
      crowd.forEach(function (p, i) { px(p.x, p.y + ((st.phase === 'result' && st.res === 'goal' && i % 2) ? -1 : 0), 2, 2, p.c); });
      px(6, 0, 6, 3, '#FFF'); px(W - 12, 0, 6, 3, '#FFF'); // ライト
      // ピッチ
      for (var y = 40; y < H; y += 12) px(0, y, W, 12, ((y / 12) | 0) % 2 ? '#1F7A3A' : '#24883F');
      px(0, GB, W, 1, '#E8F5E8');                      // ゴールライン
      px(14, GB, 1, 34, '#E8F5E8'); px(W - 15, GB, 1, 34, '#E8F5E8'); px(14, GB + 34, W - 28, 1, '#E8F5E8');
      px(SPOT.x - 1, SPOT.y + 3, 3, 2, '#E8F5E8');      // PKマーク
      // ネット
      px(GL, GT, GR - GL, GB - GT, st.flash > 0 ? 'rgba(237,187,0,0.35)' : 'rgba(255,255,255,0.06)');
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (var nx = GL + 4; nx < GR; nx += 6) ctx.fillRect(nx, GT, 1, GB - GT);
      for (var ny = GT + 4; ny < GB; ny += 6) ctx.fillRect(GL, ny, GR - GL, 1);
      // ポストとバー
      px(GL - 3, GT - 3, 3, GB - GT + 3, '#FFF'); px(GR, GT - 3, 3, GB - GT + 3, '#FFF'); px(GL - 3, GT - 3, GR - GL + 6, 3, '#FFF');
    }

    var KEEPER_AV = { style: 4, hair: '#3DDC5A', skin: '#F0B48A', band: '' }, KEEPER_KIT = ['#FF8A00', '#E06F00'];
    function drawKeeper() {
      var k = st.keeper, x = GC + (k.x * k.dive + k.lean) * GW, t = now();
      if (st.phase === 'result' && (st.res === 'save' || st.res === 'catch' || st.res === 'over' || st.res === 'wide' || st.res === 'post') && st.ball && t - st.ball.t1 > 0.5) {
        // 止めた・はずれたあと：まん中でドヤ顔ダンス
        var dx = Math.sin(t * 9) * 8, hop = Math.abs(Math.sin(t * 9)) * 5;
        Sprite.player(ctx, { x: GC + dx, foot: GB - hop, av: KEEPER_AV, kit: KEEPER_KIT, hands: '#FFF', pose: Math.sin(t * 18) > 0 ? 'taunt0' : 'taunt1', mood: 'cheer' });
        return;
      }
      if (st.phase === 'result' && st.res === 'goal' && t - st.ball.t1 > 0.6) {
        // ゴールされたあと：がっくり
        Sprite.player(ctx, { x: x, foot: GB, av: KEEPER_AV, kit: KEEPER_KIT, hands: '#FFF', pose: 'sad', mood: 'sad' });
        return;
      }
      if (k.dive < 0.35 || k.stand) { // かまえ（左右に小さくステップ）
        var step = (st.phase === 'aim' || st.phase === 'power' || st.phase === 'idle') ? Math.round(Math.sin(t * 6) * 2) : 0;
        Sprite.player(ctx, { x: x + step, foot: GB, av: KEEPER_AV, kit: KEEPER_KIT, hands: '#FFF', pose: k.stand && k.dive > 0.5 ? 'cheer' : 'keep' });
      } else { // 横っ飛び
        var dir = k.dir || (k.x >= 0 ? 1 : -1), cy = GB - 8 - k.h * 40 * Math.min(1, k.dive);
        for (var i = 0; i < 5; i++) px(x - 10 + i * 4, cy - 5, 4, 10, i % 2 ? KEEPER_KIT[1] : KEEPER_KIT[0]);
        px(x + dir * 10 - (dir > 0 ? 0 : 7), cy - 5, 7, 7, '#F0B48A'); px(x + dir * 10 - (dir > 0 ? 0 : 7) + 2, cy - 7, 3, 3, '#3DDC5A');
        px(x + dir * 17 - (dir > 0 ? 0 : 8), cy - 6, 8, 3, KEEPER_KIT[0]); px(x + dir * 25 - (dir > 0 ? 0 : 4), cy - 8, 4, 5, '#FFF');
        px(x - dir * 10 - (dir > 0 ? 7 : 0), cy - 3, 7, 4, '#222'); px(x - dir * 17 - (dir > 0 ? 8 : 0), cy - 2, 8, 3, '#F0B48A');
      }
    }

    function drawKicker(t) {
      var p = st.phase, x0 = SPOT.x - 24, f0 = SPOT.y + 16, x1 = SPOT.x - 7, f1 = SPOT.y + 6;
      var o = { x: x0, foot: f0, av: o_av, view: 'back', pose: 'stand', num: o_num };
      if (p === 'aim' || p === 'power' || p === 'idle') { o.foot = f0 - (Math.sin(t * 4) > 0.6 ? 1 : 0); }
      if (p === 'runup') {
        var q = Math.min(1, (t - st.run0) / runTime()), hold = false;
        if (st.trick === 'feint') { if (q < 0.4) q = q / 0.4 * 0.45; else if (q < 0.7) { q = 0.45; hold = true; } else q = 0.45 + (q - 0.7) / 0.3 * 0.55; }
        if (hold) o.pose = 'windup'; // フェイント：ためて止まる
        else o.pose = q > 0.8 ? (st.trick === 'cannon' ? 'heel' : 'windup') : (Math.floor(q * 8) % 2 ? 'run0' : 'run1');
        o.x = x0 + (x1 - x0) * q; o.foot = f0 + (f1 - f0) * q;
        if (hold) { // 残像
          ctx.globalAlpha = 0.35; ctx.save(); ctx.translate(Math.round(o.x + 8), Math.round(o.foot)); ctx.scale(2, 2);
          Sprite.player(ctx, { x: 0, foot: 0, av: o_av, view: 'back', pose: 'kick', num: o_num }); ctx.restore(); ctx.globalAlpha = 1;
        }
      }
      if (p === 'cutin') { o.pose = 'stand'; }
      if (p === 'fly') { o.x = x1; o.foot = f1; o.pose = st.trick === 'chip' ? 'knee' : 'kick'; o.side = 1; }
      if (p === 'result') {
        o.x = x1; o.foot = f1;
        if (st.res === 'goal') { o.view = 'front'; o.pose = 'cheer'; o.mood = 'cheer'; o.foot = f1 - Math.abs(Math.sin(t * 8)) * 8; }
        else { o.pose = 'sad'; }
      }
      // 手前にいるので2倍の大きさで描く
      ctx.save(); ctx.translate(Math.round(o.x), Math.round(o.foot)); ctx.scale(2, 2); o.x = 0; o.foot = 0; Sprite.player(ctx, o); ctx.restore();
    }

    var CUT = 1.0;
    function runTime() { return st.trick === 'feint' ? 0.85 : st.trick === 'cannon' ? 0.6 : RUN; }
    var TNAME = { chip: 'ふわりシュート', curve: 'カーブシュート', cannon: 'キャノンシュート', feint: 'フェイント' };
    var TCOL = { chip: GOLD, curve: '#33E1FF', cannon: '#FF6A00', feint: '#C77DFF' };
    // 技のカットイン：画面がとまって、顔のアップと技の名前がドン！
    function drawCutin(t) {
      var d = t - st.cut0, inn = Math.min(1, d / 0.15), out = d > CUT - 0.15 ? (d - (CUT - 0.15)) / 0.15 : 0;
      var off = (1 - inn) * -W + out * W, col = TCOL[st.trick] || GOLD;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(off, 0);
      ctx.fillStyle = BLAU; ctx.beginPath(); ctx.moveTo(0, 74); ctx.lineTo(W, 62); ctx.lineTo(W, 142); ctx.lineTo(0, 154); ctx.fill();
      ctx.fillStyle = GRANA; ctx.beginPath(); ctx.moveTo(0, 140); ctx.lineTo(W, 128); ctx.lineTo(W, 142); ctx.lineTo(0, 154); ctx.fill();
      ctx.fillStyle = col; ctx.fillRect(0, 72, W, 2); ctx.fillRect(0, 152, W, 2);
      for (var i = 0; i < 9; i++) { var lx = ((i * 47 + d * 600) % (W + 40)) - 20; ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(W - lx, 80 + i * 7, 18, 1); } // スピード線
      var rows = Sprite.face(o_av, 'focus'), P = Sprite.pal(o_av), S5 = 5;
      ctx.fillStyle = '#000'; ctx.fillRect(10, 76, 12 * S5 + 4, 12 * S5 + 4);
      ctx.fillStyle = col; ctx.fillRect(12, 78, 12 * S5, 12 * S5);
      for (var r = 0; r < rows.length; r++) for (var c = 0; c < 12; c++) { var cc = P[rows[r][c]]; if (cc) { ctx.fillStyle = cc; ctx.fillRect(12 + c * S5, 78 + r * S5, S5, S5); } }
      ctx.font = '8px Pix, monospace'; ctx.fillStyle = col; ctx.fillText('SKILL!', 82, 92);
      ctx.font = ((TNAME[st.trick] || '').length > 6 ? 11 : 14) + 'px Dot, sans-serif'; ctx.fillStyle = '#000'; ctx.fillText(TNAME[st.trick] || '', 83, 118); ctx.fillStyle = '#FFF'; ctx.fillText(TNAME[st.trick] || '', 82, 117);
      ctx.restore();
    }
    // ボールの通り道：技ごとに光・炎・残像・キラキラ
    function drawTrail(t) {
      var tr = st.trail, col = TCOL[st.trick] || '#FFFFFF';
      for (var i = 0; i < tr.length - 1; i++) {
        var a = (i + 1) / tr.length, q = tr[i];
        if (st.trick === 'cannon') {
          var fr = Math.max(2, Math.round(q.r * a * 2.6));
          ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,106,0,' + a + ')' : 'rgba(255,214,0,' + a + ')';
          ctx.fillRect(Math.round(q.x - fr / 2 + (Math.random() * 2 - 1)), Math.round(q.y - fr / 2 + (Math.random() * 2 - 1)), fr, fr);
        } else if (st.trick === 'curve') {
          if (i % 3 === 0) { ctx.globalAlpha = a * 0.5; Sprite.ball(ctx, q.x, q.y, q.r, st.spin - i); ctx.globalAlpha = 1; }
          ctx.fillStyle = 'rgba(51,225,255,' + a * 0.8 + ')'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
        } else if (st.trick === 'chip') {
          if (i % 2 === 0) { ctx.fillStyle = 'rgba(237,187,0,' + a + ')'; ctx.fillRect(Math.round(q.x + Math.sin(t * 20 + i) * 3), Math.round(q.y + Math.cos(t * 20 + i) * 3), 1, 1); }
        } else if (st.trick === 'feint') {
          ctx.fillStyle = 'rgba(199,125,255,' + a * 0.8 + ')'; var fw = Math.max(1, Math.round(q.r * a * 1.4)); ctx.fillRect(Math.round(q.x - fw / 2), Math.round(q.y - fw / 2), fw, fw);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,' + a * 0.6 + ')'; var w = Math.max(1, Math.round(q.r * a)); ctx.fillRect(Math.round(q.x - w / 2), Math.round(q.y - w / 2), w, w);
        }
      }
    }
    function drawBall(x, y, r) {
      px(x - r + 1, y + r + 1, Math.max(2, r * 2 - 1), 1, 'rgba(0,0,0,0.35)');
      Sprite.ball(ctx, x, y, r, st.spin);
    }

    function drawUI(t) {
      if (st.phase === 'aim') {
        var ax = GC + st.aim * GW, ay = aimYpx();
        ctx.fillStyle = '#000'; ctx.fillRect(ax - 9, ay - 2, 19, 5); ctx.fillRect(ax - 2, ay - 9, 5, 19);
        ctx.fillStyle = GOLD; ctx.fillRect(ax - 8, ay - 1, 17, 3); ctx.fillRect(ax - 1, ay - 8, 3, 17);
      }
      if (st.phase === 'power' || st.phase === 'aimfixed') {
        var mx = GC + st.aim * GW, my = aimYpx(); px(mx - 3, my - 3, 7, 7, '#000'); px(mx - 2, my - 2, 5, 5, GOLD);
        // パワーメーター（右下）
        var X = W - 12, Y0 = 126, HH = 84, hi = sweetHi();
        px(X - 2, Y0 - 2, 10, HH + 4, '#000');
        px(X, Y0, 6, HH * (1 - hi), GRANA);                       // ふかしゾーン
        px(X, Y0 + HH * (1 - hi), 6, HH * (hi - sweetLo), GOLD);  // 当たりゾーン
        px(X, Y0 + HH * (1 - sweetLo), 6, HH * sweetLo, '#24407A');
        var top = powMax(); // まだ届かないところは暗く
        if (top < 1) { px(X, Y0, 6, HH * (1 - top), 'rgba(0,0,0,0.7)'); for (var yy = Y0; yy < Y0 + HH * (1 - top); yy += 3) px(X, yy, 6, 1, 'rgba(255,255,255,0.15)'); }
        px(X - 3, Y0 + HH * (1 - st.pow) - 1, 12, 2, '#FFF');
      }
    }

    function loop() {
      if (!cv.isConnected) return; // 画面を離れたら止める
      var t = now(), d = t - st.t0;
      if (st.phase === 'aim') { // ねらいは上下左右にゆっくり動く（8の字）
        st.aim = Math.sin(d / aimPeriod * Math.PI * 2) * 1.1;
        st.aimY = 0.54 + 0.56 * Math.sin(d / (aimPeriod * 0.62) * Math.PI * 2 + 1.2);
      }
      if (st.phase === 'power') st.pow = tri(d / powPeriod) * powMax();
      if (st.trick === 'feint' && (st.phase === 'aim' || st.phase === 'power')) st.keeper.lean = st.keeper.x * Math.min(0.35, d * 0.5);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (st.trick === 'cannon' && st.phase === 'fly') ctx.translate(Math.round(Math.random() * 2 - 1), Math.round(Math.random() * 2 - 1)); // キャノンで画面がゆれる
      drawScene();
      drawKeeper();
      if (st.phase === 'cutin' && t - st.cut0 >= CUT) { st.phase = 'runup'; st.run0 = t; }
      if (st.phase === 'runup' && t - st.run0 >= runTime()) launch();
      if (st.phase === 'fly' || st.phase === 'result') {
        var b = st.ball, dur = 0.75 - 0.35 * strength(), p = Math.min(1, (t - b.t0) / dur);
        st.keeper.dive = Math.min(1, p / 0.9);
        if (st.phase === 'fly') st.spin += 0.35;
        var bx = SPOT.x + (b.x - SPOT.x) * p, by = SPOT.y + (b.y - SPOT.y) * p - Math.sin(p * Math.PI) * b.arc;
        if (st.trick === 'curve') bx += Math.sin(p * Math.PI) * (b.x >= GC ? 1 : -1) * 22; // 外からまいて入る
        if (st.phase === 'fly') { st.trail.push({ x: bx, y: by, r: 5 - 2.8 * p }); if (st.trail.length > 14) st.trail.shift(); }
        drawTrail(t);
        if (st.phase === 'result' && b.after) { var q = Math.min(1, (t - b.t1) / 0.4); bx += b.after.x * q; by += b.after.y * q; }
        drawKicker(t);
        drawBall(bx, by, 5 - 2.8 * p);
        if (p >= 1 && st.phase === 'fly') finish();
      } else {
        drawKicker(t);
        drawBall(SPOT.x, SPOT.y, 5);
      }
      if (st.flash > 0) st.flash -= 1 / 60;
      ctx.restore();
      drawUI(t);
      if (st.phase === 'cutin') drawCutin(t);
      requestAnimationFrame(loop);
    }

    function decide() {
      var aim = st.aim, p = st.pow, hi = sweetHi(), k = st.keeper, trick = st.trick, S = strength();
      var h = Math.max(0, st.aimY), q = p >= sweetLo ? 1 : 0.6;
      if (st.aimY > 1.0) return 'over'; // バーの上
      // キーパーの手の届く広さ：最初は広い。シュートが強くなるほどせまくなる
      var reach = (0.3 + 0.45 * (1 - S)) / q;
      if (h > 0.75 && Math.abs(aim) > 0.55) reach *= 0.7; // 上のすみは取りにくい
      if (p > hi) return 'over';
      var a = Math.abs(aim);
      if (trick === 'curve') { if (a > 1.06) return 'wide'; aim = Math.max(-1, Math.min(1, aim)); a = Math.abs(aim); }
      else { if (a > 0.98) return 'wide'; if (a > 0.93) return 'post'; }
      if (trick === 'chip') {
        if (a < 0.5) return Math.abs(k.x) > 0.3 ? 'goal' : 'catch';
        reach *= 1.3;
      }
      return Math.abs(aim - k.x) < reach ? 'save' : 'goal';
    }

    function finish() {
      st.phase = 'result';
      var r = st.res, b = st.ball;
      b.t1 = now();
      if (r === 'goal') { st.flash = 0.6; o.beep && o.beep([523, 659, 784, 1047]); }
      else if (r === 'save' || r === 'catch') { b.after = r === 'save' && !st.keeper.stand ? { x: (b.x >= GC ? 1 : -1) * 30, y: -6 } : null; o.beep && o.beep([330, 262]); }
      else if (r === 'post') { b.after = { x: (st.aim > 0 ? 1 : -1) * 20, y: 40 }; o.beep && o.beep([880, 220]); }
      else o.beep && o.beep([392, 294]);
      o.onResult && o.onResult(r);
    }

    function shoot() {
      // キーパーがコースを読む（シュートが弱いほど読まれやすい）
      if (st.trick !== 'feint' && st.trick !== 'chip' && Math.random() < 0.6 - 0.4 * strength()) st.keeper.x = Math.max(-1, Math.min(1, st.aim + (Math.random() * 0.4 - 0.2)));
      var r = decide(), k = st.keeper, aim = Math.max(-1.1, Math.min(1.1, st.aim));
      if (st.trick === 'curve') aim = Math.max(-0.95, Math.min(0.95, aim));
      var h = Math.max(0, Math.min(1, st.aimY));
      var tx = GC + aim * GW, ty = GB - 4 - h * (GB - GT - 8);
      if (r === 'over') ty = GT - 22;
      if (r === 'wide') tx = GC + (aim > 0 ? 1 : -1) * (GW + 14);
      if (r === 'post') tx = aim > 0 ? GR + 1 : GL - 2;
      if (r === 'save') {
        // キーパーの手がちょうどボールの所に来るように飛ぶ
        var off = tx - GC;
        if (Math.abs(off) < 16) { k.stand = true; k.x = off / GW; ty = Math.max(ty, GB - 22); }
        else { var dir = off > 0 ? 1 : -1; k.stand = false; k.dir = dir; k.x = (off - dir * 25) / GW; k.h = Math.max(0, Math.min(1, (GB - 8 - (ty + 5)) / 40)); }
      } else if (r === 'catch') { k.stand = true; tx = GC + k.x * GW; ty = GB - 18; }
      else if (st.trick !== 'feint') k.h = Math.random();
      st.res = r;
      st.ball = { x: tx, y: ty, arc: st.trick === 'chip' ? 28 : 6, t0: 0 };
      st.trail = []; st.fx = [];
      if (st.trick !== 'normal') { st.phase = 'cutin'; st.cut0 = now(); o.beep && o.beep([392, 523, 659, 784, 1047]); } // 技のカットイン
      else { st.phase = 'runup'; st.run0 = now(); } // 助走してからける
    }
    function launch() { st.ball.t0 = now(); st.phase = 'fly'; o.beep && o.beep([196]); }

    loop();
    return {
      tricks: TRICKS,
      phase: function () { return st.phase; },
      kick: function (trick) {
        st.trick = trick || 'normal';
        // キーパーがどっちに飛ぶか（3割はまん中で待つ）
        var stay = Math.random() < 0.3 && st.trick !== 'feint';
        var kx = stay ? (Math.random() * 0.3 - 0.15) : (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6);
        st.keeper = { x: kx, dir: kx >= 0 ? 1 : -1, stand: stay, h: Math.random(), dive: 0, lean: 0 };
        st.ball = null; st.res = ''; st.phase = 'aim'; st.t0 = now();
      },
      tap: function () {
        if (st.phase === 'aim') { st.phase = 'power'; st.t0 = now(); o.beep && o.beep([660]); return 'power'; }
        if (st.phase === 'power') { shoot(); return 'fly'; }
        return st.phase;
      }
    };
  }
  PKGame.TRICKS = TRICKS;
  window.PKGame = PKGame;
})();
