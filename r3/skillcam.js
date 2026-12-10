// 技のアップ演出（ドリブル・リフティング共通）
// 大きな選手を関節（腰・ひざ・足首・手）で動かして、本物の足の動きとボールの道すじを見せる。
// SkillCam.draw(ctx, W, H, 経過秒, spec) を毎フレーム呼ぶ。spec = { id, mode:'drib'|'lift', av, num, name, col, dir, defKit, defAv }
(function () {
  var BLAU = '#004D98', GRANA = '#A50044', GOLD = '#EDBB00', NAVY = '#0A1230';
  var DUR = 1.75, T0 = 0.12, T1 = 1.5; // 全体の長さ、技の動きの始まりと終わり
  var DIG = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'],
    5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };

  // ---- ポーズ（キーフレーム） ----
  // b=体のずれ[x,y]、R/L=[ひざx,ひざy,足首x,足首y]（腰の中心から）、ball=[x,y]（足もとの地面から）、
  // def=[相手のx, かたむき(-1〜1), たおれ(0〜1)]、v=向き（back=背中、front=正面）、z=1でボールが体のうしろ
  var STD = { b: [0, 0], R: [6, 21, 6, 42], L: [-6, 21, -6, 42] };
  function K(t, o) { o.t = t; return o; }
  var RUN_A = { R: [7, 17, 9, 32], L: [-6, 21, -7, 42] }, RUN_B = { R: [6, 21, 7, 42], L: [-7, 17, -9, 32] };
  var MOVES = {
    // ---- ドリブル（背中から見る。相手は前。右へぬける形で作り、左へぬける時は左右反転）----
    cut: [ // 切り返し：左へ運ぶ→右足を外から回してインサイドで右へ切り返す
      K(0, { b: [6, 0], R: RUN_A.R, L: RUN_A.L, ball: [-2, -12], def: [0, 0, 0] }),
      K(0.22, { b: [-2, 1], R: RUN_B.R, L: RUN_B.L, ball: [-12, -12], def: [-6, -0.4, 0] }),
      K(0.42, { b: [-8, 3], R: [-4, 19, -20, 36], L: [-8, 22, -10, 42], ball: [-16, -12], def: [-14, -1, 0] }),
      K(0.55, { b: [-6, 3], R: [-2, 20, -8, 38], L: [-8, 22, -10, 42], ball: [-6, -12], def: [-16, -1, 0] }),
      K(0.72, { b: [6, 0], R: [8, 18, 12, 36], L: [-4, 21, -2, 42], ball: [16, -14], def: [-16, -1, 0.3] }),
      K(1, { b: [30, -8], R: RUN_A.R, L: RUN_A.L, ball: [42, -22], def: [-18, -1, 1] })
    ],
    double: [ // ダブルタッチ：左足のインで右へ→すぐ右足のインで前へ（2タッチ）
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [-6, -11], def: [0, 0, 0] }),
      K(0.22, { b: [-2, 1], R: STD.R, L: [-4, 19, -6, 36], ball: [-6, -11], def: [-2, -0.2, 0] }),
      K(0.36, { b: [-1, 1], R: STD.R, L: [-1, 20, 3, 38], ball: [4, -11], def: [-8, -0.8, 0] }),
      K(0.5, { b: [4, 0], R: [10, 19, 16, 38], L: [-4, 21, -2, 42], ball: [15, -11], def: [-10, -1, 0] }),
      K(0.64, { b: [10, -1], R: [12, 18, 20, 34], L: [-4, 21, -2, 42], ball: [28, -15], def: [-12, -1, 0.2] }),
      K(1, { b: [34, -8], R: RUN_B.R, L: RUN_B.L, ball: [44, -22], def: [-14, -1, 1] })
    ],
    scissors: [ // シザーズ：左足でボールの上をまたいで左へフェイント→右足のアウトで右へ
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [0, -11], def: [0, 0, 0] }),
      K(0.16, { b: [-1, 0], R: STD.R, L: [-1, 14, 4, 30], ball: [0, -11], def: [0, 0, 0] }),
      K(0.28, { b: [-4, 1], R: STD.R, L: [-6, 13, -2, 26], ball: [0, -11], def: [-6, -0.5, 0] }),
      K(0.4, { b: [-9, 3], R: [6, 21, 8, 42], L: [-12, 18, -20, 34], ball: [0, -11], def: [-14, -1, 0] }),
      K(0.5, { b: [-9, 3], R: [6, 21, 8, 42], L: [-14, 21, -20, 42], ball: [0, -11], def: [-16, -1, 0] }),
      K(0.6, { b: [-4, 2], R: [4, 19, 2, 38], L: [-14, 21, -18, 42], ball: [1, -11], def: [-16, -1, 0] }),
      K(0.74, { b: [6, 0], R: [10, 18, 16, 35], L: [-8, 21, -10, 42], ball: [20, -14], def: [-17, -1, 0.3] }),
      K(1, { b: [32, -8], R: RUN_A.R, L: RUN_A.L, ball: [44, -22], def: [-18, -1, 1] })
    ],
    elastico: [ // エラシコ：左足のアウトで左へ押し出す→同じ足のインで一気に右へ引きもどす
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [-3, -11], def: [0, 0, 0] }),
      K(0.18, { b: [-2, 1], R: STD.R, L: [-6, 20, -6, 38], ball: [-3, -11], def: [0, 0, 0] }),
      K(0.36, { b: [-7, 3], R: [6, 21, 6, 42], L: [-14, 20, -20, 38], ball: [-20, -11], def: [-12, -0.9, 0] }),
      K(0.46, { b: [-8, 3], R: [6, 21, 6, 42], L: [-16, 19, -28, 37], ball: [-22, -11], def: [-16, -1, 0] }),
      K(0.56, { b: [-3, 2], R: [6, 21, 6, 42], L: [-8, 20, -6, 37], ball: [2, -11], def: [-17, -1, 0] }),
      K(0.68, { b: [6, 0], R: [10, 19, 16, 38], L: [-4, 21, -2, 42], ball: [20, -13], def: [-17, -1, 0.3] }),
      K(1, { b: [32, -8], R: RUN_B.R, L: RUN_B.L, ball: [44, -22], def: [-18, -1, 1] })
    ],
    roulette: [ // ルーレット：右足の裏でボールを引きながらくるっと1回転→左足の裏でさらに右へ
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [2, -11], def: [0, 0, 0], v: 'back' }),
      K(0.16, { b: [0, 0], R: [5, 17, 3, 31], L: STD.L, ball: [2, -11], def: [2, 0.3, 0], v: 'back' }),
      K(0.32, { b: [5, 1], R: [8, 20, 9, 36], L: [-5, 21, -4, 42], ball: [8, -8], def: [4, 0.6, 0], v: 'front' }),
      K(0.48, { b: [10, 1], R: [6, 21, 6, 42], L: [11, 17, 14, 31], ball: [14, -8], def: [4, 0.7, 0], v: 'front' }),
      K(0.64, { b: [16, 0], R: [8, 21, 8, 42], L: [12, 20, 18, 36], ball: [22, -10], def: [3, 0.7, 0], v: 'back' }),
      K(0.78, { b: [22, -2], R: RUN_A.R, L: RUN_A.L, ball: [32, -15], def: [2, 0.4, 0.4], v: 'back' }),
      K(1, { b: [34, -8], R: RUN_B.R, L: RUN_B.L, ball: [46, -22], def: [0, 0, 1], v: 'back' })
    ],
    // ---- リフティング（正面から見る。画面の左が右足）----
    instep: [
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [-8, -70], v: 'front' }),
      K(0.3, { b: [0, 1], R: [-6, 19, -8, 36], L: STD.L, ball: [-8, -28], v: 'front' }),
      K(0.42, { b: [1, 1], R: [-7, 12, -9, 26], L: STD.L, ball: [-9, -23], v: 'front' }),
      K(0.6, { b: [0, 0], R: [-6, 16, -7, 32], L: STD.L, ball: [-8, -70], v: 'front' }),
      K(1, { b: [0, 0], R: STD.R, L: STD.L, ball: [-6, -120], v: 'front' })
    ],
    thigh: [
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [-7, -110], v: 'front' }),
      K(0.32, { b: [0, 1], R: [-7, 4, -8, 22], L: STD.L, ball: [-7, -52], v: 'front' }),
      K(0.42, { b: [0, 2], R: [-7, 6, -8, 24], L: STD.L, ball: [-7, -46], v: 'front' }),
      K(0.62, { b: [0, 0], R: [-7, 2, -8, 20], L: STD.L, ball: [-7, -96], v: 'front' }),
      K(1, { b: [0, 0], R: STD.R, L: STD.L, ball: [-6, -125], v: 'front' })
    ],
    header: [
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [0, -160], v: 'front' }),
      K(0.2, { b: [0, 4], R: [-7, 18, -6, 38], L: [7, 18, 6, 38], ball: [0, -140], v: 'front' }),
      K(0.42, { b: [0, -14], R: [-8, 16, -6, 32], L: [8, 16, 6, 32], ball: [0, -122], v: 'front' }),
      K(0.62, { b: [0, -6], R: [-7, 18, -6, 36], L: [7, 18, 6, 36], ball: [0, -150], v: 'front' }),
      K(1, { b: [0, 0], R: STD.R, L: STD.L, ball: [0, -165], v: 'front' })
    ],
    heel: [ // ヒールリフト（レインボー）：両足でボールをはさみ、かかとで背中から頭の上へ
      K(0, { b: [0, 0], R: [-5, 21, -3, 42], L: [5, 21, 3, 42], ball: [0, -6], v: 'front', z: 0 }),
      K(0.18, { b: [0, 3], R: [-6, 22, -4, 40], L: [6, 22, 4, 40], ball: [0, -10], v: 'front', z: 0 }),
      K(0.34, { b: [0, 1], R: [-8, 24, -16, 14], L: STD.L, ball: [-4, -70], v: 'front', z: 1 }),
      K(0.52, { b: [0, 0], R: [-6, 21, -5, 36], L: STD.L, ball: [0, -138], v: 'front', z: 0 }),
      K(0.78, { b: [0, 0], R: STD.R, L: STD.L, ball: [-6, -100], v: 'front' }),
      K(1, { b: [0, 0], R: [-7, 12, -9, 26], L: STD.L, ball: [-8, -40], v: 'front' })
    ],
    atw: [ // アラウンド・ザ・ワールド：ボールを軽く上げ、右足でボールのまわりを1周
      K(0, { b: [0, 0], R: STD.R, L: STD.L, ball: [-8, -60], v: 'front' }),
      K(0.18, { b: [0, 1], R: [-7, 13, -9, 27], L: STD.L, ball: [-8, -24], v: 'front' }),
      K(0.3, { b: [0, 1], R: [-12, 16, -22, 24], L: STD.L, ball: [-8, -34], v: 'front', z: 0 }),
      K(0.42, { b: [1, 0], R: [-9, 10, -10, 6], L: STD.L, ball: [-8, -38], v: 'front', z: 1 }),
      K(0.54, { b: [2, 1], R: [-2, 14, 4, 18], L: STD.L, ball: [-8, -34], v: 'front', z: 1 }),
      K(0.66, { b: [0, 1], R: [-6, 17, -8, 30], L: STD.L, ball: [-8, -26], v: 'front', z: 0 }),
      K(0.78, { b: [0, 1], R: [-7, 12, -9, 26], L: STD.L, ball: [-8, -22], v: 'front' }),
      K(1, { b: [0, 0], R: STD.R, L: STD.L, ball: [-6, -90], v: 'front' })
    ]
  };
  // リフティングの足は利き足、ドリブルは抜く向きで左右反転
  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function mix(a, b, u) { if (a === undefined) return b; if (b === undefined) return a; if (typeof a === 'number') return a + (b - a) * u; return a.map(function (v, i) { return v + (b[i] - v) * u; }); }
  function poseAt(keys, t) {
    t = Math.max(0, Math.min(1, t));
    var i = 0; while (i < keys.length - 2 && keys[i + 1].t <= t) i++;
    var a = keys[i], b = keys[i + 1], u = ease((t - a.t) / (b.t - a.t || 1)); u = Math.max(0, Math.min(1, u));
    return { b: mix(a.b, b.b, u), R: mix(a.R, b.R, u), L: mix(a.L, b.L, u), ball: mix(a.ball, b.ball, u), def: mix(a.def, b.def, u), v: u < 0.5 ? a.v : b.v, z: (u < 0.5 ? a.z : b.z) || 0 };
  }
  function flip(p) {
    function fx(a) { if (!a) return a; var c = a.slice(); for (var i = 0; i < c.length; i += 2) c[i] = -c[i]; return c; }
    return { b: fx(p.b), R: fx(p.L), L: fx(p.R), ball: fx(p.ball), def: p.def && [-p.def[0], -p.def[1], p.def[2]], v: p.v, z: p.z };
  }

  // ---- 選手を描く（作業用キャンバスに描いて、黒いふちどり） ----
  var BW = 120, BH = 150, HX = 60, HY = 88; // 腰の中心がここ
  var buf = document.createElement('canvas'); buf.width = BW; buf.height = BH;
  var bx = buf.getContext('2d');
  var tint = document.createElement('canvas'); tint.width = BW; tint.height = BH;
  var tx = tint.getContext('2d');
  function f(x, y, w, h, c) { bx.fillStyle = c; bx.fillRect(Math.round(x), Math.round(y), w, h); }
  function seg(x1, y1, x2, y2, w, c) {
    var n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (var i = 0; i <= n; i++) { var x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; f(x - w / 2, y - w / 2, w, w, c); }
  }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function q(c) { return Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)))); } return '#' + ((1 << 24) + (q(r) << 16) + (q(g) << 8) + q(b)).toString(16).slice(1); }
  function outline() {
    var img = bx.getImageData(0, 0, BW, BH), d = img.data, out = bx.createImageData(BW, BH), o = out.data;
    for (var i = 0; i < d.length; i++) o[i] = d[i];
    for (var y = 0; y < BH; y++) for (var x = 0; x < BW; x++) {
      var k = (y * BW + x) * 4; if (d[k + 3]) continue;
      if ((x > 0 && d[k - 1]) || (x < BW - 1 && d[k + 7]) || (y > 0 && d[k - BW * 4 + 3]) || (y < BH - 1 && d[k + BW * 4 + 3])) { o[k] = 14; o[k + 1] = 14; o[k + 2] = 22; o[k + 3] = 255; }
    }
    bx.putImageData(out, 0, 0);
  }
  // p: ポーズ（体のずれは含めない）, o: { av, kit, shorts, sock, boots, view, mood, num }
  function rig(p, o) {
    bx.clearRect(0, 0, BW, BH);
    var av = o.av, P = Sprite.pal(av), sk = av.skin, skd = shade(sk, -0.2), kit = o.kit || [BLAU, GRANA];
    var back = o.view === 'back', boots = o.boots || av.boots || GOLD, sock = o.sock || GRANA, shorts = o.shorts || NAVY;
    var X = HX, Y = HY;
    function leg(hx, L, far) {
      var kx = X + L[0], ky = Y + L[1], ax = X + L[2], ay = Y + L[3];
      seg(hx, Y + 2, kx, ky, 8, far ? skd : sk);           // もも
      seg(kx, ky, ax, ay - 3, 7, far ? shade(sock, -0.25) : sock); // すね（ソックス）
      f(kx - 3, ky - 2, 6, 3, far ? skd : sk);               // ひざ
      f(ax - 5, ay - 4, 10, 5, far ? shade(boots, -0.3) : boots); f(ax - 5, ay, 10, 1, '#222'); // スパイク
    }
    // 奥の足を先に（足首が上にある＝ボールに乗せている方を手前に）
    function hip(L) { return X + Math.max(-6, Math.min(6, L[0])); }
    function up(L) { return !back && L[1] < 14; } // 正面向きでひざを上げた足は、パンツより手前
    var order = p.R[3] <= p.L[3] ? [p.L, p.R] : [p.R, p.L];
    order.forEach(function (L) { if (!up(L)) leg(hip(L), L, false); });
    // パンツ
    f(X - 12, Y - 4, 24, 10, shorts); f(X - 12, Y - 4, 24, 2, shade(shorts, 0.25)); f(X - 1, Y + 2, 2, 4, shade(shorts, -0.4));
    order.forEach(function (L) { if (up(L)) { leg(hip(L), L, false); f(X + L[0] - 5, Y + L[1] - 6, 10, 6, shorts); f(X + L[0] - 4, Y + L[1] - 1, 8, 3, sk); } });
    // からだ（しま）
    for (var i = 0; i < 6; i++) f(X - 12 + i * 4, Y - 31, 4, 28, i % 2 ? kit[1] : kit[0]);
    f(X + 8, Y - 31, 4, 28, shade(i % 2 ? kit[1] : kit[0], -0.3));
    if (back) {
      var num = String(o.num || 10), w = num.length * 8 - 2, nx = X - w / 2;
      for (var c = 0; c < num.length; c++) { var g = DIG[num[c]] || DIG[0]; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (g[r][q] === '1') f(nx + c * 8 + q * 2, Y - 26 + r * 3, 2, 3, GOLD); }
    } else { f(X - 4, Y - 31, 8, 2, GOLD); f(X - 2, Y - 29, 4, 2, GOLD); }
    // うで（体のずれの速さで少し広げる）
    var sw = o.arm || 0;
    seg(X - 12, Y - 28, X - 18 - sw, Y - 12 - sw * 0.5, 5, sk); seg(X - 12, Y - 28, X - 15 - sw * 0.4, Y - 22, 6, kit[0]); f(X - 20 - sw, Y - 14 - sw * 0.5, 4, 4, o.hands || sk);
    seg(X + 12, Y - 28, X + 18 + sw, Y - 12 - sw * 0.5, 5, sk); seg(X + 12, Y - 28, X + 15 + sw * 0.4, Y - 22, 6, kit[0]); f(X + 16 + sw, Y - 14 - sw * 0.5, 4, 4, o.hands || sk);
    // くびと頭（ドット絵の顔を2倍）
    f(X - 3, Y - 34, 6, 4, skd);
    var rows = Sprite.head(av, o.mood || 'focus');
    if (back) rows = rows.map(function (r, i) { return i < 8 ? r.replace(/[SsEWCM]/g, 'H') : r.replace(/[EWCM]/g, 'S'); });
    for (var rr = 0; rr < rows.length; rr++) for (var cc = 0; cc < 12; cc++) { var col = P[rows[rr][cc]]; if (col) f(X - 12 + cc * 2, Y - 54 + rr * 2, 2, 2, col); }
    outline();
    return buf;
  }
  function blit(ctx, img, x, y, s, alpha, col) {
    var src = img;
    if (col) { tx.clearRect(0, 0, BW, BH); tx.globalCompositeOperation = 'source-over'; tx.drawImage(img, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, BW, BH); tx.globalCompositeOperation = 'source-over'; src = tint; }
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(src, Math.round(x - HX * s), Math.round(y - HY * s), Math.round(BW * s), Math.round(BH * s));
    ctx.globalAlpha = 1;
  }

  // ---- 背景 ----
  var crowd = []; (function () { var s = 11; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (var i = 0; i < 160; i++) crowd.push([r(), r(), [BLAU, GRANA, GOLD, '#F4EED8', '#5A6AA0'][(r() * 5) | 0]]); })();
  function bg(ctx, W, H, gy, t, col, fast) {
    var top = Math.round(gy - 112);
    ctx.fillStyle = '#0A1230'; ctx.fillRect(0, 0, W, H);
    crowd.forEach(function (c) { var y = c[1] * (top - 6); ctx.fillStyle = c[2]; ctx.fillRect(Math.round(((c[0] * W + (fast ? t * 160 : 0)) % W)), Math.round(y), 2, 2); });
    ctx.fillStyle = '#A50044'; ctx.fillRect(0, top - 6, W, 3); ctx.fillStyle = '#004D98'; ctx.fillRect(0, top - 3, W, 3);
    for (var y = top, k = 0; y < H; k++) { var h = 3 + k * 1.6; ctx.fillStyle = k % 2 ? '#1F7A3A' : '#25883F'; ctx.fillRect(0, Math.round(y), W, Math.ceil(h)); y += h; }
    var g = ctx.createRadialGradient(W / 2, gy - 40, 20, W / 2, gy - 40, W * 0.9); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (fast) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (var i = 0; i < 10; i++) { var ly = (i * 37 + 11) % H, lx = W - ((t * 900 + i * 53) % (W + 60)); ctx.fillRect(Math.round(lx), ly, 26, 1); } }
  }
  function banner(ctx, W, H, d, name, col) {
    var inn = Math.min(1, d / 0.18), out = d > DUR - 0.2 ? (d - (DUR - 0.2)) / 0.2 : 0, off = Math.round((1 - inn) * -W + out * W);
    var y = H - 46;
    ctx.save(); ctx.translate(off, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.moveTo(0, y + 4); ctx.lineTo(W, y - 4); ctx.lineTo(W, y + 30); ctx.lineTo(0, y + 38); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(0, y + 36, W, 3); ctx.fillRect(0, y + 2, W, 2);
    ctx.font = '7px Pix, monospace'; ctx.fillStyle = col; ctx.fillText('SKILL', 8, y + 14);
    var fs = name.length > 9 ? 13 : 16; ctx.font = fs + 'px Dot, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#000'; ctx.fillText(name, W / 2 + 2, y + 28); ctx.fillStyle = '#FFF'; ctx.fillText(name, W / 2, y + 26);
    ctx.textAlign = 'left'; ctx.restore();
  }

  // ---- 1コマ描く ----
  function draw(ctx, W, H, d, sp) {
    var keys = MOVES[sp.id] || MOVES.cut, lift = sp.mode === 'lift';
    var mirror = lift ? (sp.av && sp.av.foot === 'left') : sp.dir < 0;
    var u = Math.max(0, Math.min(1, (d - T0) / (T1 - T0)));
    function at(uu) { var p = poseAt(keys, uu); return mirror ? flip(p) : p; }
    var p = at(u), gy = lift ? H - 50 : H - 50, cx = W / 2 + (lift ? 0 : -8), S = lift ? 1.15 : 1.3;
    var fast = !lift && u > 0.66;
    bg(ctx, W, H, gy, d, sp.col, fast);
    var view = p.v || (lift ? 'front' : 'back');
    var mo = { av: sp.av, num: sp.num, view: view, mood: 'focus' };
    // 相手（ドリブル：奥に正面向き）
    if (!lift && p.def) {
      var dv = p.def, ds = 0.8, dgy = gy - 62, dxp = cx + dv[0] * 1.2;
      var lean = dv[1], dpose = { R: [6 - 6 * Math.max(0, -lean), 21, 6 - 2 * Math.max(0, -lean), 42], L: [-6 + 10 * Math.min(0, lean), 20 - 4 * Math.abs(lean), -6 + 22 * Math.min(0, lean), 42 - 5 * Math.abs(lean)] };
      if (lean > 0) dpose = { L: [-6, 21, -6, 42], R: [6 + 10 * lean, 20 - 4 * lean, 6 + 22 * lean, 42 - 5 * lean] };
      var dimg = rig(dpose, { av: sp.defAv || { style: 5, hair: '#222222', skin: '#E0A070', band: '' }, kit: sp.defKit || ['#FFFFFF', '#222222'], shorts: '#222222', sock: '#222222', boots: '#111111', view: 'front', mood: dv[2] > 0.5 ? 'sad' : 'focus', arm: 4 * Math.abs(lean) });
      ctx.save(); ctx.translate(dxp, dgy); ctx.rotate(dv[2] * 1.2 * (lean < 0 ? -1 : 1)); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-12, -1, 24, 3);
      blit(ctx, dimg, 0, -42 * ds + 4 * Math.abs(lean) * ds, ds); ctx.restore();
    }
    // 残像（直前の動き）
    for (var g = 3; g >= 1; g--) {
      var q = at(u - g * 0.045); if (u - g * 0.045 < 0 || u > 0.98) continue;
      var gimg = rig(q, { av: sp.av, num: sp.num, view: q.v || view });
      blit(ctx, gimg, cx + q.b[0] * S, gy - 42 * S + q.b[1] * S, S, 0.16 + 0.07 * (3 - g), sp.col);
    }
    var bxp = cx + p.ball[0] * S, byp = gy + p.ball[1] * S;
    // ボールの道すじ
    ctx.fillStyle = sp.col;
    for (var k = 1; k <= 7; k++) { var pq = at(u - k * 0.03); if (u - k * 0.03 < 0) break; ctx.globalAlpha = 0.5 - k * 0.06; var w = Math.max(1, 6 - k); ctx.fillRect(Math.round(cx + pq.ball[0] * S - w / 2), Math.round(gy + pq.ball[1] * S - w / 2), w, w); }
    ctx.globalAlpha = 1;
    // かげ
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(Math.round(cx + p.b[0] * S - 16), gy + 1, 32, 3);
    var hh = Math.max(0, -p.ball[1] - 7); ctx.fillStyle = 'rgba(0,0,0,' + Math.max(0.08, 0.3 - hh * 0.002) + ')'; ctx.fillRect(Math.round(bxp - 6), gy + (lift ? 1 : p.ball[1] * S * 0.5 + 6), 12, 2);
    var img = rig(p, mo), spin = d * 18;
    var ballBehind = p.z === 1 || (!lift && p.ball[1] < -16 && false);
    if (ballBehind) Sprite.ball(ctx, bxp, byp, 7, spin);
    blit(ctx, img, cx + p.b[0] * S, gy - 42 * S + p.b[1] * S, S);
    if (!ballBehind) Sprite.ball(ctx, bxp, byp, 7, spin);
    // タッチの瞬間にキラッ
    if (!fast) { var k2 = (d * 10) | 0; ctx.fillStyle = '#FFF'; if (k2 % 3 === 0) { ctx.fillRect(Math.round(bxp - 11), Math.round(byp), 3, 1); ctx.fillRect(Math.round(bxp + 9), Math.round(byp), 3, 1); ctx.fillRect(Math.round(bxp), Math.round(byp - 11), 1, 3); } }
    // 入りのフラッシュ
    if (d < 0.12) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - d / 0.12) + ')'; ctx.fillRect(0, 0, W, H); }
    // 上下の黒い帯（映画っぽく）
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8);
    banner(ctx, W, H, d, sp.name, sp.col);
  }

  window.SkillCam = { draw: draw, DUR: DUR, MOVES: MOVES, poseAt: poseAt };
})();
