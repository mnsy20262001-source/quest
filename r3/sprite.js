// キャラとボールのドット絵（ゲーム画面・アイコンで共通に使う）
// ちびキャラ（頭が大きめ）を小さなキャンバスに描いてから、黒いふちどりを付けて貼りつける
(function () {
  var BLAU = '#004D98', BLAU_D = '#00336A', GRANA = '#A50044', GRANA_D = '#70002E', GOLD = '#EDBB00', NAVY = '#0A1230';

  // 顔（よこ12×たて10）。H=髪 h=髪のハイライト S=はだ s=はだのかげ E=目 W=目の光 C=ほお M=口 B=ヘアバンド D=ひげ
  var FACE = ['...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.', '.SSSSSSSSSS.', '.SSWESSWESS.', '.SSEESSEESS.', '.SCSSSSSSCS.', '..SSSMMSSs..', '...sSSSSs...'];
  var HAIR = [
    { name: 'ショート', top: ['...HHHHHH...', '..HHhhHHHH..', '.HHHHHHHHHH.', '.HSSSSSSSSH.'] },
    { name: 'ツンツン', top: ['.H..H.H..H..', '.HH.HHHH.HH.', '.HHHHhhHHHH.', '.HHSSSSSSHH.'] },
    { name: 'アフロ', top: ['..HHHHHHHH..', '.HHHhhHHHHH.', 'HHHHHHHHHHHH', 'HHSSSSSSSSHH'], side: [4, 7] },
    { name: 'ロング', top: ['...HHHHHH...', '..HHhhHHHH..', '.HHHHHHHHHH.', 'HHSSSSSSSSHH'], side: [4, 9] },
    { name: 'モヒカン', top: ['.....HH.....', '.....Hh.....', '.SSSSHHSSSS.', '.SSSSSSSSSS.'] },
    { name: 'ボウズ', top: ['............', '...HHHHHH...', '..HHHHHHHH..', '.SSSSSSSSSS.'] },
    { name: 'センター分け', top: ['...HHHHHH...', '..HHhHHhHH..', '.HHHHSSHHHH.', '.HHSSSSSSHH.'] },
    { name: 'おだんご', top: ['.....HH.....', '....HHHH....', '.HHHHhhHHHH.', '.HSSSSSSSSH.'] },
    { name: 'ながしまえがみ', top: ['...HHHHHH...', '..HHHHHhhH..', '.HHHHHHHHHH.', '.HHHHSSSSSH.'] },
    { name: 'ツーブロック', top: ['...HHHHHH...', '..HhhhHHHH..', '.sHHHHHHHHs.', '.sSSSSSSSSs.'] },
    { name: 'ショートカール', top: ['..H.HH.HH...', '.HHhHHhHHH..', '.HHHHHHHHHH.', '.HHSSSSSSHH.'] }
  ];
  var STYLES = HAIR.map(function (x) { return x.name; });
  var HAIRS = ['#3B2416', '#5A3A22', '#1E1610', '#111111', '#8A5A2B', '#E8C25A', '#C0392B', '#3D6BD9'];
  var SKINS = ['#F2B48C', '#E0A070', '#B9784A', '#7A4B2A'];
  var BANDS = ['', '#A50044', '#004D98', '#EDBB00', '#FFFFFF'];
  var BOOTS = ['#EDBB00', '#FFFFFF', '#FF4FA3', '#33E1FF', '#111111'];
  // プレースタイルのタイプ（見た目のおすすめ＋ゲームでのとくい）
  var TYPES = [
    { id: 'dribbler', name: 'ドリブラー', num: 10, sig: 'feint', tip: 'ねらいがゆっくり動く。フェイントを早くおぼえる', look: { style: 8, hair: '#5A3A22', skin: '#F2B48C', beard: true, band: '', boots: '#EDBB00' } },
    { id: 'striker', name: 'ストライカー', num: 9, sig: 'cannon', tip: 'パワーが上まで届く。キャノンシュートを早くおぼえる', look: { style: 9, hair: '#1E1610', skin: '#E0A070', beard: false, band: '', boots: '#FFFFFF' } },
    { id: 'winger', name: 'ウイング', num: 19, sig: 'curve', tip: 'パワーがゆっくり動く。カーブシュートを早くおぼえる', look: { style: 10, hair: '#111111', skin: '#7A4B2A', beard: false, band: '', boots: '#FF4FA3' } }
  ];
  var DEFAULT = { style: 0, hair: '#3B2416', skin: '#F2B48C', band: '#A50044', beard: false, boots: '#EDBB00', type: 'dribbler', foot: 'right' };

  function shade(hex, k) { // 色を明るく(k>0)・暗く(k<0)
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)))); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function typeOf(av) { return TYPES.filter(function (t) { return t.id === av.type; })[0] || TYPES[0]; }

  function head(av, mood) {
    var hs = HAIR[av.style] || HAIR[0], rows = FACE.slice();
    for (var i = 0; i < 4; i++) rows[i] = hs.top[i];
    if (hs.side) for (var j = hs.side[0]; j <= hs.side[1]; j++) rows[j] = 'H' + rows[j].slice(1, 11) + 'H';
    if (av.band) rows[3] = rows[3].replace(/S/g, 'B');
    if (av.beard) { rows[7] = '.HCSSSSSSCH.'; rows[8] = '..HHSMMSHH..'; rows[9] = '...HHHHHH...'; } // もみあげからつながるひげ
    if (mood === 'cheer') { rows[5] = rows[5].replace('SWESSWES', 'SEESSEES'); rows[6] = rows[6].replace('SEESSEES', 'SSSSSSSS'); rows[8] = rows[8].replace('SMMS', 'MMMM'); rows[9] = rows[9].replace('SSSS', 'SMMS'); }
    if (mood === 'sad') { rows[5] = rows[5].replace('SWESSWES', 'SSSSSSSS'); rows[6] = rows[6].replace('SEESSEES', 'EESSSSEE'); rows[8] = rows[8].replace('SMMS', 'SSSS'); rows[9] = rows[9].replace('SSSS', 'MMMM'); }
    if (mood === 'focus') rows[8] = rows[8].replace('SMMS', 'SSMS');
    return rows;
  }
  function backHead(av) {
    return head(av).map(function (r, i) { return i < 8 ? r.replace(/[SsEWCM]/g, 'H') : r.replace(/[EWCM]/g, 'S'); });
  }
  function pal(av) {
    return { H: av.hair, h: shade(av.hair, 0.35), S: av.skin, s: shade(av.skin, -0.18), E: '#111111', W: '#FFFFFF', C: shade(av.skin, -0.08), M: '#8A1F2B',
      B: av.band || av.hair, D: av.hair, J: BLAU, R: GRANA, Y: GOLD, K: '#111111' };
  }
  // アイコン用（12×12）：顔＋ユニフォームの肩
  function face(av, mood) { return head(av, mood).concat(['..JJRRJJRR..', '.JJRRJJRRJJ.']); }

  // 背番号用の小さな数字（3×5）
  var DIG = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'],
    5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };

  // ちいさな作業用キャンバス（ここに描いてから、ふちどりを付ける）
  var buf = document.createElement('canvas'); buf.width = 40; buf.height = 46;
  var bx = buf.getContext('2d');
  function f(x, y, w, h, c) { bx.fillStyle = c; bx.fillRect(x, y, w, h); }
  function rows(r, p, x, y) { for (var i = 0; i < r.length; i++) for (var j = 0; j < r[i].length; j++) { var c = p[r[i][j]]; if (c) f(x + j, y + i, 1, 1, c); } }
  function outline() {
    var img = bx.getImageData(0, 0, 40, 46), d = img.data, out = bx.createImageData(40, 46), o = out.data;
    for (var i = 0; i < d.length; i++) o[i] = d[i];
    for (var y = 0; y < 46; y++) for (var x = 0; x < 40; x++) {
      var k = (y * 40 + x) * 4; if (d[k + 3]) continue;
      var near = (x > 0 && d[k - 4 + 3]) || (x < 39 && d[k + 4 + 3]) || (y > 0 && d[k - 160 + 3]) || (y < 45 && d[k + 160 + 3]);
      if (near) { o[k] = 17; o[k + 1] = 17; o[k + 2] = 24; o[k + 3] = 255; }
    }
    bx.putImageData(out, 0, 0);
  }

  // 選手を描く。o = { x, foot, av, view:'front'|'back', pose, side, kit:[色1,色2], hands, mood, num }
  // pose: stand / run0 / run1 / windup / kick / knee / heel / cheer / sad / keep / taunt0 / taunt1
  function player(ctx, o) {
    var av = o.av || DEFAULT, P = pal(av), sk = av.skin, skd = shade(sk, -0.18);
    var kit = o.kit || [BLAU, GRANA], kd = o.kit ? [shade(kit[0], -0.3), shade(kit[1], -0.3)] : [BLAU_D, GRANA_D];
    var hands = o.hands || sk, pose = o.pose || 'stand', s = o.side || 1, back = o.view === 'back';
    var boots = o.kit ? '#222222' : (av.boots || GOLD), sock = o.kit ? '#222222' : GRANA;
    bx.clearRect(0, 0, 40, 46);
    var X = 20, Y = 44 - 28; // 足もと(20,44)、頭の上は Y
    function arm(ax, mode, dir) {
      if (mode === 'up') { f(ax, Y + 3, 2, 8, sk); f(ax, Y + 9, 2, 3, kit[0]); f(ax, Y + 1, 2, 2, hands); }
      else if (mode === 'out') { f(ax + (dir < 0 ? -3 : 0), Y + 11, 5, 2, kit[0]); f(ax + (dir < 0 ? -5 : 5), Y + 10, 2, 3, hands); }
      else if (mode === 'head') { f(ax, Y + 4, 2, 8, sk); f(ax + (dir < 0 ? 1 : -1), Y + 2, 2, 2, sk); }
      else if (mode === 'back') { f(ax, Y + 11, 2, 3, kit[0]); f(ax + (dir < 0 ? -1 : 1), Y + 14, 2, 3, sk); }
      else { f(ax, Y + 11, 2, 3, kit[0]); f(ax, Y + 14, 2, 3, sk); f(ax, Y + 17, 2, 1, hands); }
    }
    function leg(lx, up, out, bent) {
      var ly = Y + 21 - up, h1 = bent ? 2 : 3, h2 = bent ? 1 : 2;
      f(lx + out, ly, 3, h1, sk); f(lx + out + 2, ly, 1, h1, skd);
      f(lx + out, ly + h1, 3, h2, sock);
      f(lx + out - (out < 0 ? 1 : 0), ly + h1 + h2, 4, 2, boots);
    }
    var aL = 'down', aR = 'down', lL = [0, 0, 0], lR = [0, 0, 0];
    if (pose === 'run0') { aL = 'back'; lL = [3, 0, 1]; }
    if (pose === 'run1') { aR = 'back'; lR = [3, 0, 1]; }
    if (pose === 'windup') { if (s > 0) { aL = 'out'; lR = [5, 1, 1]; } else { aR = 'out'; lL = [5, -1, 1]; } }
    if (pose === 'kick') { if (s > 0) { aL = 'out'; aR = 'back'; } else { aR = 'out'; aL = 'back'; } if (s > 0) lR = [4, 3, 0]; else lL = [4, -3, 0]; }
    if (pose === 'knee') { if (s > 0) lR = [6, 0, 1]; else lL = [6, 0, 1]; aL = 'out'; aR = 'out'; }
    if (pose === 'heel') { if (s > 0) lR = [6, 2, 1]; else lL = [6, -2, 1]; aL = 'out'; aR = 'out'; }
    if (pose === 'cheer') { aL = 'up'; aR = 'up'; }
    if (pose === 'header') { aL = 'out'; aR = 'out'; lL = [2, 0, 1]; lR = [2, 0, 1]; }
    if (pose === 'sad') { aL = 'head'; aR = 'head'; }
    if (pose === 'keep') { aL = 'out'; aR = 'out'; lL = [0, -1, 0]; lR = [0, 1, 0]; }
    if (pose === 'taunt0') { aL = 'up'; aR = 'out'; lR = [4, 1, 1]; }
    if (pose === 'taunt1') { aL = 'out'; aR = 'up'; lL = [4, -1, 1]; }
    // からだ（しま模様＋右がわにかげ）
    for (var i = 0; i < 5; i++) f(X - 5 + i * 2, Y + 10, 2, 8, i % 2 ? kit[1] : kit[0]);
    f(X + 3, Y + 10, 2, 8, kd[0]);
    if (back) {
      var num = String(o.num || 10), nx = X - (num.length === 2 ? 4 : 1);
      for (var c = 0; c < num.length; c++) { var g = DIG[num[c]]; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (g[r][q] === '1') f(nx + c * 4 + q, Y + 11 + r, 1, 1, GOLD); }
    } else f(X - 2, Y + 10, 4, 1, GOLD); // えり
    f(X - 5, Y + 18, 10, 3, o.kit ? '#222222' : NAVY); f(X - 5, Y + 18, 10, 1, o.kit ? '#444444' : '#1C2A5A');
    leg(X - 4, lL[0], lL[1], lL[2]); leg(X + 1, lR[0], lR[1], lR[2]);
    arm(X - 7, aL, -1); arm(X + 5, aR, 1);
    rows(back ? backHead(av) : head(av, o.mood), P, X - 6, Y);
    outline();
    ctx.drawImage(buf, Math.round(o.x) - 20, Math.round(o.foot) - 44);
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
      ctx.fillStyle = c; ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }


  // 技のカットイン：画面がとまって、顔のアップと技の名前がドン！（d=始まってからの秒、dur=長さ）
  function cutin(ctx, W, H, d, dur, av, name, col) {
    var inn = Math.min(1, d / 0.15), out = d > dur - 0.15 ? (d - (dur - 0.15)) / 0.15 : 0, off = (1 - inn) * -W + out * W;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(off, 0);
    var y0 = Math.round(H / 2 - 40);
    ctx.fillStyle = BLAU; ctx.beginPath(); ctx.moveTo(0, y0 + 4); ctx.lineTo(W, y0 - 8); ctx.lineTo(W, y0 + 72); ctx.lineTo(0, y0 + 84); ctx.fill();
    ctx.fillStyle = GRANA; ctx.beginPath(); ctx.moveTo(0, y0 + 70); ctx.lineTo(W, y0 + 58); ctx.lineTo(W, y0 + 72); ctx.lineTo(0, y0 + 84); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(0, y0 + 2, W, 2); ctx.fillRect(0, y0 + 82, W, 2);
    for (var i = 0; i < 9; i++) { var lx = ((i * 47 + d * 600) % (W + 40)) - 20; ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(W - lx, y0 + 10 + i * 7, 18, 1); }
    var rows = face(av, 'focus'), P = pal(av), S5 = 5;
    ctx.fillStyle = '#000'; ctx.fillRect(10, y0 + 6, 12 * S5 + 4, 12 * S5 + 4);
    ctx.fillStyle = col; ctx.fillRect(12, y0 + 8, 12 * S5, 12 * S5);
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < 12; c++) { var cc = P[rows[r][c]]; if (cc) { ctx.fillStyle = cc; ctx.fillRect(12 + c * S5, y0 + 8 + r * S5, S5, S5); } }
    ctx.font = '8px Pix, monospace'; ctx.fillStyle = col; ctx.fillText('SKILL!', 82, y0 + 22);
    var lines = [name], cut = name.indexOf('・', 3);
    if (name.length > 9 && cut > 0) lines = [name.slice(0, cut + 1), name.slice(cut + 1)]; // 長い名前は2行に
    var fs = lines.length > 1 ? 12 : name.length > 6 ? 11 : 14;
    ctx.font = fs + 'px Dot, sans-serif';
    lines.forEach(function (ln, i) { var yy = y0 + (lines.length > 1 ? 40 + i * 15 : 48); ctx.fillStyle = '#000'; ctx.fillText(ln, 83, yy + 1); ctx.fillStyle = '#FFF'; ctx.fillText(ln, 82, yy); });
    ctx.restore();
  }

  window.Sprite = { cutin: cutin, head: head, face: face, pal: pal, player: player, ball: ball, typeOf: typeOf, STYLES: STYLES, HAIRS: HAIRS, SKINS: SKINS, BANDS: BANDS, BOOTS: BOOTS, TYPES: TYPES, DEFAULT: DEFAULT };
})();
