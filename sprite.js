// キャラとボールのドット絵（ゲーム画面・アイコンで共通に使う）
(function () {
  var BLAU = '#004D98', GRANA = '#A50044', GOLD = '#EDBB00', NAVY = '#0A1230';

  // 顔（よこ10×たて7）。H=髪 S=はだ E=目 M=口 B=ヘアバンド
  var HEADS = [
    ['..HHHHHH..', '.HHHHHHHH.', '.HSSSSSSH.', '.SSESSESS.', '.SSSSSSSS.', '.SSSMMSSS.', '..SSSSSS..'], // ショート
    ['H.H.HH.H.H', '.HHHHHHHH.', '.HSSSSSSH.', '.SSESSESS.', '.SSSSSSSS.', '.SSSMMSSS.', '..SSSSSS..'], // ツンツン
    ['.HHHHHHHH.', 'HHHHHHHHHH', 'HHSSSSSSHH', 'HSSESSESSH', 'HSSSSSSSSH', '.SSSMMSSS.', '..SSSSSS..'], // アフロ
    ['..HHHHHH..', '.HHHHHHHH.', 'HHSSSSSSHH', 'HSSESSESSH', 'HSSSSSSSSH', 'HSSSMMSSSH', 'H.SSSSSS.H'], // ロング
    ['....HH....', '...HHHH...', '.SSSHHSSS.', '.SSESSESS.', '.SSSSSSSS.', '.SSSMMSSS.', '..SSSSSS..']  // モヒカン
  ];
  var STYLES = ['ショート', 'ツンツン', 'アフロ', 'ロング', 'モヒカン'];
  var HAIRS = ['#3B2416', '#111111', '#8A5A2B', '#E8C25A', '#C0392B'];
  var SKINS = ['#F2B48C', '#E0A070', '#B9784A', '#7A4B2A'];
  var BANDS = ['', '#A50044', '#004D98', '#EDBB00', '#FFFFFF'];
  var DEFAULT = { style: 0, hair: '#3B2416', skin: '#F2B48C', band: '#A50044' };

  function head(av, mood) {
    var rows = (HEADS[av.style] || HEADS[0]).slice();
    if (av.band) rows[2] = rows[2].replace(/S/g, 'B');
    if (mood === 'cheer') { rows[5] = rows[5].replace('SSSMMSSS', 'SSMMMMSS'); rows[6] = rows[6].replace('SSSSSS', 'SSMMSS'); }
    if (mood === 'sad') { rows[3] = rows[3].replace('SSESSESS', 'SEESSEES'); rows[5] = rows[5].replace('SSSMMSSS', 'SSSSSSSS'); rows[6] = rows[6].replace('SSSSSS', 'SMMMMS'); }
    if (mood === 'focus') rows[5] = rows[5].replace('SSSMMSSS', 'SSSSMSSS');
    return rows;
  }
  function backHead(av) {
    return head(av).map(function (r, i) { return i < 5 ? r.replace(/[SEM]/g, 'H') : r.replace(/[EM]/g, 'S'); });
  }
  function pal(av) { return { H: av.hair, S: av.skin, E: '#111111', M: '#8A1F2B', B: av.band || av.hair, J: BLAU, R: GRANA, Y: GOLD }; }
  // アイコン用（12×12）：顔＋ユニフォームの肩
  function face(av, mood) {
    var rows = ['............'];
    head(av, mood).forEach(function (r) { rows.push('.' + r + '.'); });
    rows.push('....SSSS....', '..JJRRJJRR..', '.JJRRJJRRJJ.', '.JJRRJJRRJJ.');
    return rows;
  }

  function fill(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
  function drawRows(ctx, rows, p, x, y) {
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) {
      var col = p[rows[r][c]]; if (col) fill(ctx, x + c, y + r, 1, 1, col);
    }
  }

  // 選手を描く。o = { x, foot, av, view:'front'|'back', pose, side, kit:[色1,色2], hands, mood }
  // pose: stand / run0 / run1 / windup / kick / knee / heel / cheer / sad / keep(キーパーのかまえ)
  function player(ctx, o) {
    var av = o.av || DEFAULT, sk = av.skin, x = Math.round(o.x) - 5, y = Math.round(o.foot) - 31;
    var kit = o.kit || [BLAU, GRANA], hands = o.hands || sk, pose = o.pose || 'stand', s = o.side || 1;
    var P = pal(av);
    // うで
    function arm(ax, mode, dir) {
      if (mode === 'up') { fill(ctx, ax, y - 2, 2, 7, sk); fill(ctx, ax, y + 5, 2, 3, kit[0]); fill(ctx, ax, y - 3, 2, 2, hands); }
      else if (mode === 'out') { fill(ctx, ax + (dir < 0 ? -3 : 0), y + 8, 5, 2, kit[0]); fill(ctx, ax + (dir < 0 ? -5 : 5), y + 7, 2, 3, hands); }
      else if (mode === 'head') { fill(ctx, ax, y + 2, 2, 7, sk); fill(ctx, ax + (dir < 0 ? 1 : -1), y + 1, 2, 2, sk); }
      else if (mode === 'back') { fill(ctx, ax, y + 8, 2, 3, kit[0]); fill(ctx, ax + (dir < 0 ? -1 : 1), y + 11, 2, 4, sk); }
      else { fill(ctx, ax, y + 8, 2, 3, kit[0]); fill(ctx, ax, y + 11, 2, 5, sk); fill(ctx, ax, y + 15, 2, 1, hands); }
    }
    // あし（up=持ち上げる高さ、out=横へのずれ、short=ひざを曲げて短く）
    function leg(lx, up, out, short) {
      var ly = y + 20 - up, h1 = short ? 3 : 5, h2 = short ? 2 : 4;
      fill(ctx, lx + out, ly, 3, h1, sk);
      fill(ctx, lx + out, ly + h1, 3, h2, kit === o.kit ? '#111' : GRANA);
      fill(ctx, lx + out - (out < 0 ? 1 : 0), ly + h1 + h2, 4, 2, '#111');
      fill(ctx, lx + out + 1, ly + h1 + h2 + 1, 2, 1, o.kit ? '#FFF' : GOLD);
    }
    var aL = 'down', aR = 'down', lL = [0, 0, 0], lR = [0, 0, 0];
    if (pose === 'run0') { aL = 'back'; lL = [3, 0, 1]; }
    if (pose === 'run1') { aR = 'back'; lR = [3, 0, 1]; }
    if (pose === 'windup') { aL = 'out'; lR = [6, 1, 1]; }
    if (pose === 'kick') { aL = 'out'; aR = 'back'; if (s > 0) lR = [5, 3, 0]; else lL = [5, -3, 0]; }
    if (pose === 'knee') { if (s > 0) lR = [7, 0, 1]; else lL = [7, 0, 1]; aL = 'out'; aR = 'out'; }
    if (pose === 'heel') { if (s > 0) lR = [8, 2, 1]; else lL = [8, -2, 1]; aL = 'out'; aR = 'out'; }
    if (pose === 'cheer') { aL = 'up'; aR = 'up'; }
    if (pose === 'sad') { aL = 'head'; aR = 'head'; }
    if (pose === 'keep') { aL = 'out'; aR = 'out'; lL = [0, -1, 0]; lR = [0, 1, 0]; }
    if (pose === 'taunt0') { aL = 'up'; aR = 'out'; lR = [4, 1, 1]; }
    if (pose === 'taunt1') { aL = 'out'; aR = 'up'; lL = [4, -1, 1]; }
    // からだ
    var back = o.view === 'back';
    drawRows(ctx, back ? backHead(av) : head(av, o.mood), P, x, y);
    for (var i = 0; i < 5; i++) fill(ctx, x + i * 2, y + 7, 2, 10, i % 2 ? kit[1] : kit[0]);
    if (back) { fill(ctx, x + 2, y + 9, 1, 5, GOLD); fill(ctx, x + 4, y + 9, 3, 5, GOLD); fill(ctx, x + 5, y + 10, 1, 3, kit[1]); } // 背番号10
    else fill(ctx, x + 3, y + 7, 4, 1, GOLD); // えり
    fill(ctx, x, y + 17, 10, 3, o.kit ? '#222' : NAVY);
    leg(x + 1, lL[0], lL[1], lL[2]); leg(x + 6, lR[0], lR[1], lR[2]);
    arm(x - 2, aL, -1); arm(x + 10, aR, 1);
  }

  // 白黒の丸いボール。ang で回転、r は半径（ドット）
  function ball(ctx, cx, cy, r, ang) {
    var R = Math.ceil(r + 0.5);
    cx = Math.round(cx); cy = Math.round(cy);
    var pts = [];
    for (var k = 0; k < 5; k++) { var a = ang + k * 1.2566; pts.push([Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85]); }
    var cxp = Math.cos(ang * 0.7) * r * 0.15, cyp = Math.sin(ang * 0.7) * r * 0.15;
    for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) {
      var d = Math.sqrt(dx * dx + dy * dy); if (d > r + 0.35) continue;
      var c = '#FFFFFF';
      if (Math.hypot(dx - cxp, dy - cyp) < r * 0.36) c = '#111111';
      else for (var j = 0; j < 5; j++) if (Math.hypot(dx - pts[j][0], dy - pts[j][1]) < r * 0.3) { c = '#111111'; break; }
      if (d > r - 0.6) c = c === '#111111' ? '#111111' : (dx + dy > 0 ? '#9A9A9A' : '#D8D8D8');
      fill(ctx, cx + dx, cy + dy, 1, 1, c);
    }
  }

  window.Sprite = { head: head, face: face, pal: pal, player: player, ball: ball, STYLES: STYLES, HAIRS: HAIRS, SKINS: SKINS, BANDS: BANDS, DEFAULT: DEFAULT };
})();
