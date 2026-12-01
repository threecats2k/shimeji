/* The giant Mooshi shimeji for the trailer: drawn in code, in the style of the mooshi skin,
 * dressed like the app icon (Santa hat, red scarf, green gift).
 * window.MooshiGiant.draw(ctx, pose) draws it in units with the feet at (0, 0), facing left;
 * MooshiGiant.H is its height in units (hat included). Scale the context to fit. */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  const MOO_OUT = "#5b3826", TAN = "#f5c286", TAN_D = "#e6a160", WHITE = "#fffaf3", PINK = "#f5a9a6";
  const LW = 8; // outline width in units
  const H = 560;

  // ---------- the gift box (from the icon art) ----------
  const GIFT = { x: 54, y: 224, w: 138, h: 156, ax: 123, ay: 374 }; // gift art px; (ax, ay) = bottom centre
  let giftCanvas = null;
  function makeGift() {
    const R = 3; // render at 3x hamster px so squashing stays crisp
    const c = mk(GIFT.w * R, GIFT.h * R), k = c.getContext("2d");
    k.scale(R, R); k.translate(-GIFT.x, -GIFT.y);
    const OUT = MOO_OUT;
    k.lineJoin = "round"; k.lineCap = "round";
    // box
    const bx = 58, by = 270, bw = 130, bh = 104;
    roundRect(k, bx, by, bw, bh, 8);
    const gb = k.createLinearGradient(0, by, 0, by + bh);
    gb.addColorStop(0, "#5aa652"); gb.addColorStop(0.45, "#3d8c40"); gb.addColorStop(1, "#2a6a31");
    k.fillStyle = gb; k.fill();
    k.save(); k.clip();
    const side = k.createLinearGradient(bx, 0, bx + bw, 0); // rounded sides
    side.addColorStop(0, "rgba(10,40,15,0.35)"); side.addColorStop(0.18, "rgba(10,40,15,0)");
    side.addColorStop(0.82, "rgba(10,40,15,0)"); side.addColorStop(1, "rgba(10,40,15,0.35)");
    k.fillStyle = side; k.fillRect(bx, by, bw, bh);
    k.fillStyle = "rgba(255,255,255,0.16)"; k.fillRect(bx, by, bw, 14); // lid edge catching light
    // snowflakes + snow dots
    k.strokeStyle = "rgba(236,248,228,0.92)"; k.lineWidth = 3;
    const flake = (cx, cy, r) => {
      for (let a = 0; a < 3; a++) {
        const t = (a * Math.PI) / 3 + Math.PI / 2;
        const dx = Math.cos(t) * r, dy = Math.sin(t) * r;
        k.beginPath(); k.moveTo(cx - dx, cy - dy); k.lineTo(cx + dx, cy + dy); k.stroke();
        for (const s of [-1, 1]) { // little V at each end
          const ex = cx + s * dx * 0.7, ey = cy + s * dy * 0.7;
          for (const b of [-0.6, 0.6]) {
            k.beginPath(); k.moveTo(ex, ey);
            k.lineTo(ex + Math.cos(t + b + (s < 0 ? Math.PI : 0)) * r * 0.32, ey + Math.sin(t + b + (s < 0 ? Math.PI : 0)) * r * 0.32);
            k.stroke();
          }
        }
      }
    };
    flake(83, 328, 13); flake(156, 334, 13);
    const sprig = (cx, cy, r) => { // the "Y" ornament on the right face
      k.beginPath(); k.moveTo(cx, cy + r); k.lineTo(cx, cy - r * 0.2);
      k.moveTo(cx, cy); k.lineTo(cx - r * 0.6, cy - r * 0.8);
      k.moveTo(cx, cy); k.lineTo(cx + r * 0.6, cy - r * 0.8); k.stroke();
    };
    sprig(156, 300, 9);
    k.fillStyle = "rgba(236,248,228,0.85)";
    for (const [x, y, r] of [[70, 290, 1.8], [96, 300, 1.4], [72, 356, 1.6], [98, 360, 1.3], [88, 286, 1.2], [140, 296, 1.5],
      [176, 300, 1.7], [172, 352, 1.4], [142, 364, 1.6], [180, 330, 1.2], [64, 320, 1.3], [102, 340, 1.2]]) {
      k.beginPath(); k.arc(x, y, r, 0, Math.PI * 2); k.fill();
    }
    k.restore();
    roundRect(k, bx, by, bw, bh, 8); k.lineWidth = 6.5; k.strokeStyle = OUT; k.stroke();
    // vertical ribbon
    const rx = 105, rw = 26;
    k.beginPath(); k.rect(rx, by - 2, rw, bh + 2);
    const gr = k.createLinearGradient(rx, 0, rx + rw, 0);
    gr.addColorStop(0, "#b8352a"); gr.addColorStop(0.45, "#e6573c"); gr.addColorStop(1, "#b02f25");
    k.fillStyle = gr; k.fill();
    k.lineWidth = 5; k.strokeStyle = OUT;
    k.beginPath(); k.moveTo(rx, by); k.lineTo(rx, by + bh); k.moveTo(rx + rw, by); k.lineTo(rx + rw, by + bh); k.stroke();
    // bow: two loops, tails and a knot
    const loop = (cx, cy, rx2, ry2, rot) => {
      k.save(); k.translate(cx, cy); k.rotate(rot);
      k.beginPath(); k.ellipse(0, 0, rx2, ry2, 0, 0, Math.PI * 2);
      const g2 = k.createRadialGradient(-rx2 * 0.35, -ry2 * 0.45, 2, 0, 0, rx2 * 1.1);
      g2.addColorStop(0, "#fba277"); g2.addColorStop(0.45, "#e5513a"); g2.addColorStop(1, "#b2301f");
      k.fillStyle = g2; k.fill(); k.lineWidth = 6; k.strokeStyle = OUT; k.stroke();
      k.beginPath(); k.ellipse(rx2 * 0.35 * Math.sign(-cx + 124), ry2 * 0.2, rx2 * 0.35, ry2 * 0.45, 0, 0, Math.PI * 2);
      k.fillStyle = "rgba(130,25,18,0.45)"; k.fill();
      k.restore();
    };
    k.fillStyle = "#c93f2c"; k.lineWidth = 5.5; k.strokeStyle = OUT;
    for (const s of [-1, 1]) { // tails
      k.beginPath(); k.moveTo(124 + s * 4, 262); k.lineTo(124 + s * 26, 284); k.lineTo(124 + s * 16, 288); k.lineTo(124 + s * 1, 268); k.closePath();
      k.fill(); k.stroke();
    }
    loop(98, 248, 22, 16, -0.35);
    loop(152, 247, 23, 16, 0.3);
    k.beginPath(); k.ellipse(124, 260, 11, 10, 0, 0, Math.PI * 2);
    const gk = k.createRadialGradient(120, 256, 1, 124, 260, 12);
    gk.addColorStop(0, "#f58a62"); gk.addColorStop(1, "#c23a28");
    k.fillStyle = gk; k.fill(); k.lineWidth = 6; k.strokeStyle = OUT; k.stroke();
    return c;
  }


  // ---------- the hamster ----------
  const GIFT_K = 1.22, GX = -20, GY = -38; // gift size and where its bottom centre sits (on the lap)
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function stroke(k, w = LW) { k.lineWidth = w; k.strokeStyle = MOO_OUT; k.stroke(); }

  /** Big round head, widest at the puffy cheeks, tucked in at the neck. */
  function headPath(k) {
    k.beginPath();
    k.moveTo(0, -422);
    k.bezierCurveTo(116, -422, 188, -380, 200, -312);
    k.bezierCurveTo(216, -284, 226, -250, 206, -224);
    k.bezierCurveTo(188, -200, 154, -192, 116, -190);
    k.lineTo(-116, -190);
    k.bezierCurveTo(-154, -192, -188, -200, -206, -224);
    k.bezierCurveTo(-226, -250, -216, -284, -200, -312);
    k.bezierCurveTo(-188, -380, -116, -422, 0, -422);
    k.closePath();
  }
  /** Round sitting body under the scarf. */
  function bodyPath(k) {
    k.beginPath();
    k.moveTo(-124, -204);
    k.bezierCurveTo(-186, -182, -204, -98, -188, -46);
    k.bezierCurveTo(-174, -8, -116, -2, 0, -2);
    k.bezierCurveTo(116, -2, 174, -8, 188, -46);
    k.bezierCurveTo(204, -98, 186, -182, 124, -204);
    k.closePath();
  }
  function eye(k, x, y, kind, side) {
    k.lineCap = "round"; k.lineJoin = "round"; k.strokeStyle = MOO_OUT; k.lineWidth = LW;
    if (kind === "blink") { k.beginPath(); k.arc(x, y - 16, 22, Math.PI * 0.28, Math.PI * 0.72); k.stroke(); return; }
    if (kind === "happy") { k.beginPath(); k.arc(x, y + 10, 20, Math.PI * 1.15, Math.PI * 1.85); k.stroke(); return; }
    if (kind === "squint") { // > <
      const d = side < 0 ? 1 : -1;
      k.beginPath(); k.moveTo(x - d * 15, y - 16); k.lineTo(x + d * 13, y); k.lineTo(x - d * 15, y + 16); k.stroke();
      return;
    }
    const s = kind === "wow" ? 1.1 : 1, rx = 25 * s, ry = 30 * s;
    k.beginPath(); k.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    const g = k.createLinearGradient(0, y - ry, 0, y + ry);
    g.addColorStop(0, "#1e110c"); g.addColorStop(0.55, "#3b2015"); g.addColorStop(1, "#8a4b26");
    k.fillStyle = g; k.fill(); stroke(k, LW * 0.5);
    k.fillStyle = "#fff";
    k.beginPath(); k.arc(x - 7 * s, y - 11 * s, 10 * s, 0, Math.PI * 2); k.fill();
    k.beginPath(); k.arc(x + 9 * s, y + 10 * s, 4.5 * s, 0, Math.PI * 2); k.fill();
  }
  function paw(k, x, y, rx, ry, a) {
    k.save(); k.translate(x, y); k.rotate(a);
    k.beginPath(); k.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    k.fillStyle = WHITE; k.fill(); stroke(k, LW * 0.85);
    k.restore();
  }
  const PAD = "#f6a3ab", PAD_D = "#e9868f";
  /** Sitting foot seen from below: an egg-shaped sole, wide at the toes, with pink beans. */
  function foot(k, x, y, a) {
    k.save(); k.translate(x, y); k.rotate(a);
    k.beginPath();
    k.moveTo(0, -42);
    k.bezierCurveTo(27, -42, 40, -25, 38, -4);
    k.bezierCurveTo(36, 22, 21, 40, 0, 40);
    k.bezierCurveTo(-21, 40, -36, 22, -38, -4);
    k.bezierCurveTo(-40, -25, -27, -42, 0, -42);
    k.closePath();
    const g = k.createLinearGradient(0, -42, 0, 40);
    g.addColorStop(0, WHITE); g.addColorStop(1, "#f2e2d6");
    k.fillStyle = g; k.fill(); stroke(k, LW * 0.85);
    // main pad: a soft rounded heart
    k.beginPath();
    k.moveTo(0, -2);
    k.bezierCurveTo(8, -12, 24, -6, 20, 10);
    k.bezierCurveTo(17, 22, 8, 27, 0, 27);
    k.bezierCurveTo(-8, 27, -17, 22, -20, 10);
    k.bezierCurveTo(-24, -6, -8, -12, 0, -2);
    k.fillStyle = PAD; k.fill();
    k.lineWidth = 2.5; k.strokeStyle = PAD_D; k.stroke();
    // three toe beans
    for (const [tx, ty, r] of [[-19, -18, -0.35], [0, -27, 0], [19, -18, 0.35]]) {
      k.beginPath(); k.ellipse(tx, ty, 8, 9.5, r, 0, Math.PI * 2);
      k.fillStyle = PAD; k.fill(); k.stroke();
    }
    k.fillStyle = "rgba(255,255,255,0.55)"; // a little shine on the pad
    k.beginPath(); k.ellipse(-7, 6, 5, 3.5, -0.4, 0, Math.PI * 2); k.fill();
    k.restore();
  }
  /**
   * Standing leg for walking: a chubby stub that ends in a round foot, toes to the front (-x).
   * (x, y) is the ankle on the floor; a tips the toes up while the foot swings forward.
   */
  function leg(k, x, y, a, lift, far) {
    k.save(); k.translate(x, y); k.rotate(a);
    k.beginPath();
    k.moveTo(-26, -70);
    k.bezierCurveTo(-30, -50, -30, -38, -30, -32);
    k.bezierCurveTo(-46, -32, -62, -24, -62, -10);
    k.bezierCurveTo(-62, 2, -51, 6, -38, 6);
    k.lineTo(22, 6);
    k.bezierCurveTo(40, 6, 46, -8, 42, -26);
    k.bezierCurveTo(40, -40, 38, -56, 36, -70);
    k.closePath();
    k.fillStyle = far ? "#f1e0d2" : WHITE; k.fill(); stroke(k, LW * 0.85);
    if (lift > 3) { // the pink sole peeks out as the foot comes up
      k.save(); k.clip();
      k.globalAlpha = Math.min(1, (lift - 3) / 10);
      k.beginPath(); k.ellipse(-14, 6, 40, 8, 0, 0, Math.PI * 2); k.fillStyle = PAD; k.fill();
      k.restore();
    }
    k.lineWidth = LW * 0.5; k.strokeStyle = MOO_OUT; // two toe creases
    for (const tx of [-48, -35]) { k.beginPath(); k.moveTo(tx, -20); k.quadraticCurveTo(tx - 2, -9, tx + 1, 3); k.stroke(); }
    k.restore();
  }
  /** Walking gait for leg s (-1 near, 1 far): lift off the floor and fore/aft offset. */
  function gait(ph, s) {
    const f = ph + (s > 0 ? Math.PI : 0);
    return { lift: Math.max(0, Math.sin(f)) * 20, off: Math.cos(f) * 16 };
  }
  const STAND_UP = 34; // how far the body rises when it gets up to walk

  function flake(k, x, y, r, w) {
    k.lineWidth = w; k.strokeStyle = WHITE; k.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const [dx, dy] = rot(0, r, (i * Math.PI) / 3);
      k.beginPath(); k.moveTo(x - dx, y - dy); k.lineTo(x + dx, y + dy); k.stroke();
    }
  }

  // ---------- clothes ----------
  const RED = "#d9393a", RED_D = "#9c1f2a", RED_L = "#ff7a66";
  /** Fluffy fur: the outline of a bunch of overlapping circles, filled as one soft shape. */
  function fluffy(k, blobs, fill) {
    k.beginPath();
    for (const [x, y, r] of blobs) { k.moveTo(x + r, y); k.arc(x, y, r, 0, Math.PI * 2); }
    k.lineWidth = LW * 2; k.strokeStyle = MOO_OUT; k.stroke(); // only the outer half survives the fill
    k.fillStyle = fill; k.fill();
  }
  /** Little curly strokes that read as fur. */
  function furMarks(k, marks, color) {
    k.lineWidth = 3; k.strokeStyle = color; k.lineCap = "round";
    for (const [x, y, r, a] of marks) { k.beginPath(); k.arc(x, y, r, a, a + 2.2); k.stroke(); }
  }
  /** One knitted scarf end hanging from (0, 0): ribbed, striped, with a snowflake and a tassel fringe. */
  function scarfTail(k, len, wTop, wBot, dark, t) {
    const L = (y) => -wTop / 2 + (wTop - wBot) / 2 * (y / len), Rt = (y) => -L(y);
    k.beginPath();
    k.moveTo(-wTop / 2, 0);
    k.bezierCurveTo(-wTop / 2 - 6, len * 0.35, -wBot / 2 + 6, len * 0.65, -wBot / 2, len);
    k.lineTo(wBot / 2, len);
    k.bezierCurveTo(wBot / 2 + 6, len * 0.65, wTop / 2 - 4, len * 0.3, wTop / 2, 0);
    k.closePath();
    const g = k.createLinearGradient(-wTop / 2, 0, wTop / 2, 0);
    g.addColorStop(0, RED_D); g.addColorStop(0.3, dark ? "#c22f33" : RED); g.addColorStop(0.55, dark ? "#cf3a3a" : "#e8483f"); g.addColorStop(1, RED_D);
    k.fillStyle = g; k.fill();
    k.save(); k.clip();
    k.lineWidth = 2.5; k.strokeStyle = "rgba(110,15,25,0.28)"; // knit ribs
    for (let x = -wTop / 2 + 8; x < wTop / 2; x += 11) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x * (wBot / wTop), len); k.stroke(); }
    k.fillStyle = "rgba(110,15,25,0.22)"; // a soft fold across it
    k.beginPath(); k.moveTo(-wTop, len * 0.22); k.lineTo(wTop, len * 0.12); k.lineTo(wTop, len * 0.2); k.lineTo(-wTop, len * 0.32); k.fill();
    k.fillStyle = "#fff6ee"; // two knitted stripes
    k.fillRect(-wTop, len - 44, wTop * 2, 10); k.fillRect(-wTop, len - 26, wTop * 2, 6);
    if (dark) { k.fillStyle = "rgba(80,10,20,0.18)"; k.fillRect(-wTop, 0, wTop * 2, len); }
    k.restore();
    if (!dark) flake(k, 0, len * 0.42, 13, 3.4);
    k.beginPath(); // outline again on top
    k.moveTo(-wTop / 2, 0);
    k.bezierCurveTo(-wTop / 2 - 6, len * 0.35, -wBot / 2 + 6, len * 0.65, -wBot / 2, len);
    k.lineTo(wBot / 2, len);
    k.bezierCurveTo(wBot / 2 + 6, len * 0.65, wTop / 2 - 4, len * 0.3, wTop / 2, 0);
    stroke(k, LW * 0.85);
    const n = Math.round(wBot / 10); // tassels
    for (let i = 0; i < n; i++) {
      const x = -wBot / 2 + 5 + (i * (wBot - 10)) / (n - 1), a = Math.sin(t * 0.08 + i * 1.3) * 0.08;
      k.save(); k.translate(x, len + 1); k.rotate(a);
      roundRect(k, -3.5, 0, 7, 20 + (i % 2) * 5, 3.5);
      k.fillStyle = dark ? "#b8282f" : "#cc3035"; k.fill(); stroke(k, 2.5);
      k.restore();
    }
  }
  const BAND_T = (x) => -236 + 17 * (1 - (x / 162) * (x / 162)); // scarf band top edge
  const BAND_B = (x) => -176 + 17 * (1 - (x / 160) * (x / 160)); // and bottom edge
  function bandPath(k) {
    k.beginPath();
    k.moveTo(-162, -236); k.quadraticCurveTo(0, -202, 162, -236);
    k.bezierCurveTo(176, -226, 174, -186, 160, -176);
    k.quadraticCurveTo(0, -142, -160, -176);
    k.bezierCurveTo(-174, -186, -176, -226, -162, -236);
    k.closePath();
  }
  /** The scarf wrapped round the neck: a thick knitted roll, shaded like a tube, knotted on the right. */
  function scarfBand(k) {
    bandPath(k); k.fillStyle = RED; k.fill();
    k.save(); k.clip();
    const curve = (dy, lw, color) => {
      k.beginPath(); k.moveTo(-170, -236 + dy); k.quadraticCurveTo(0, -202 + dy, 170, -236 + dy);
      k.lineWidth = lw; k.strokeStyle = color; k.stroke();
    };
    curve(0, 22, "rgba(120,18,30,0.55)");   // shade under the cheeks
    curve(58, 20, "rgba(120,18,30,0.45)");  // and round the bottom of the roll
    curve(26, 12, "rgba(255,140,118,0.45)"); // light along the middle
    k.lineWidth = 2.5; k.strokeStyle = "rgba(110,15,25,0.25)"; // knit ribs
    for (let x = -156; x <= 156; x += 12) {
      k.beginPath(); k.moveTo(x, BAND_T(x) + 3); k.quadraticCurveTo(x + 3, (BAND_T(x) + BAND_B(x)) / 2, x, BAND_B(x) - 2); k.stroke();
    }
    k.fillStyle = "rgba(110,15,25,0.3)"; // the cheeks cast a soft shadow on it
    for (const sx of [-1, 1]) { k.beginPath(); k.ellipse(sx * 150, -238, 58, 16, 0, 0, Math.PI * 2); k.fill(); }
    k.restore();
    for (const x of [-100, 40]) flake(k, x, (BAND_T(x) + BAND_B(x)) / 2, 11, 3.2);
    k.fillStyle = "#fff6ee";
    for (const x of [-138, -66, 0, 70]) { k.beginPath(); k.arc(x, (BAND_T(x) + BAND_B(x)) / 2, 3.8, 0, Math.PI * 2); k.fill(); }
    bandPath(k); stroke(k);
    // the knot where the ends come out
    k.save(); k.translate(126, -204); k.rotate(-0.25);
    k.beginPath();
    k.moveTo(-30, -26); k.bezierCurveTo(-6, -40, 28, -36, 36, -14);
    k.bezierCurveTo(44, 8, 30, 34, 4, 36); k.bezierCurveTo(-22, 38, -38, 18, -38, -2);
    k.bezierCurveTo(-38, -14, -36, -22, -30, -26); k.closePath();
    const gk = k.createRadialGradient(-8, -12, 4, 0, 0, 42);
    gk.addColorStop(0, "#f05a4c"); gk.addColorStop(0.6, RED); gk.addColorStop(1, RED_D);
    k.fillStyle = gk; k.fill(); stroke(k);
    k.lineWidth = LW * 0.5; k.strokeStyle = "rgba(90,12,22,0.7)"; // folds pulled into the knot
    k.beginPath(); k.moveTo(-26, -14); k.quadraticCurveTo(-4, -4, 18, -24); k.stroke();
    k.beginPath(); k.moveTo(-28, 12); k.quadraticCurveTo(-2, 8, 26, 18); k.stroke();
    k.restore();
  }

  /** Santa hat: a soft red cone that bends over to the right, a fluffy fur brim and pompom. */
  function hat(k, P) {
    const pv = [146, -494];
    const R = (x, y) => { const [a, b] = rot(x, y, P.hat); return [pv[0] + a, pv[1] + b]; };
    const tip = R(80, 195), tipO = R(98, 195), tipI = R(62, 195), cO = R(118, 60), cI = R(10, 105);
    const cone = () => {
      k.beginPath();
      k.moveTo(-112, -450);
      k.bezierCurveTo(-110, -544, 40, -580, pv[0], pv[1]);
      k.quadraticCurveTo(cO[0], cO[1], tipO[0], tipO[1]);
      k.lineTo(tipI[0], tipI[1]);
      k.quadraticCurveTo(cI[0], cI[1], 168, -364);
      k.closePath();
    };
    cone();
    const gr = k.createLinearGradient(-90, -540, 160, -380);
    gr.addColorStop(0, "#f2604b"); gr.addColorStop(0.5, "#dc3a3b"); gr.addColorStop(1, "#b52a33");
    k.fillStyle = gr; k.fill();
    k.save(); k.clip();
    k.lineCap = "round";
    // light along the top of the dome
    k.beginPath(); k.moveTo(-100, -452); k.bezierCurveTo(-98, -532, 40, -566, pv[0] - 6, pv[1] + 6);
    k.lineWidth = 26; k.strokeStyle = "rgba(255,150,125,0.4)"; k.stroke();
    // the underside of the flop is in shadow
    k.beginPath(); k.moveTo(tipI[0], tipI[1]); k.quadraticCurveTo(cI[0], cI[1], 168, -364);
    k.lineWidth = 44; k.strokeStyle = "rgba(110,14,28,0.45)"; k.stroke();
    // crease where it bends over
    const c0 = R(-34, 4), c1 = R(-4, 40), c2 = R(4, 92);
    k.beginPath(); k.moveTo(c0[0], c0[1]); k.quadraticCurveTo(c1[0], c1[1], c2[0], c2[1]);
    k.lineWidth = 22; k.strokeStyle = "rgba(110,14,28,0.28)"; k.stroke(); // soft, no hard line
    // fabric gathered above the brim
    k.lineWidth = LW * 0.45; k.strokeStyle = "rgba(90,12,22,0.55)";
    for (const [x, y] of [[-70, -470], [-10, -452], [56, -428]]) {
      k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + 8, y - 22, x + 4, y - 40); k.stroke();
    }
    k.restore();
    cone(); stroke(k);

    // pompom: a fluffy ball
    const pb = [[tip[0], tip[1], 27]];
    for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.2; pb.push([tip[0] + Math.cos(a) * 25, tip[1] + Math.sin(a) * 25, 12]); }
    const gp = k.createRadialGradient(tip[0] - 10, tip[1] - 12, 4, tip[0], tip[1], 40);
    gp.addColorStop(0, "#ffffff"); gp.addColorStop(0.7, "#f4eff5"); gp.addColorStop(1, "#d9cfdc");
    fluffy(k, pb, gp);
    furMarks(k, [[tip[0] - 8, tip[1] + 6, 7, 0.3], [tip[0] + 12, tip[1] - 6, 6, 1.5], [tip[0] + 6, tip[1] + 16, 6, 3.6]], "rgba(170,155,180,0.6)");

    // fur brim, tilted: a bumpy roll of white fur
    k.save(); k.translate(42, -400); k.rotate(0.31);
    const bb = [];
    for (let x = -146; x <= 146; x += 21) { bb.push([x, -22, 16]); bb.push([x + 10, 22, 16]); }
    for (const a of [Math.PI * 0.6, Math.PI, Math.PI * 1.4]) { bb.push([-146 + Math.cos(a) * 24, Math.sin(a) * 24, 15]); bb.push([146 - Math.cos(a) * 24, Math.sin(a) * 24, 15]); }
    bb.push([-150, 0, 34], [150, 0, 34]);
    for (let x = -140; x <= 140; x += 28) bb.push([x, 0, 32]);
    const gw = k.createLinearGradient(0, -40, 0, 40);
    gw.addColorStop(0, "#ffffff"); gw.addColorStop(0.55, "#f6f1f7"); gw.addColorStop(1, "#d8cedd");
    fluffy(k, bb, gw);
    furMarks(k, [[-120, 4, 7, 0.2], [-84, -10, 6, 3.4], [-50, 10, 7, 0.4], [-14, -6, 6, 3.2], [24, 12, 7, 0.1],
      [96, 6, 6, 3.3], [126, -8, 7, 0.5], [-140, -12, 6, 3.6]], "rgba(175,160,185,0.55)");
    k.fillStyle = "#3f9a49"; // holly
    for (const [x, y, r] of [[30, -32, -0.6], [66, -30, 0.5]]) {
      k.save(); k.translate(x, y); k.rotate(r);
      k.beginPath(); // spiky holly leaf
      k.moveTo(-26, 0);
      for (let i = 1; i <= 4; i++) k.quadraticCurveTo(-26 + i * 13 - 6.5, -8, -26 + i * 13, -11 + (i % 2) * 4);
      k.lineTo(26, 0);
      for (let i = 3; i >= 0; i--) k.quadraticCurveTo(-26 + i * 13 + 6.5, 8, -26 + i * 13, 11 - (i % 2) * 4);
      k.closePath();
      k.fillStyle = "#3f9a49"; k.fill(); stroke(k, LW * 0.6);
      k.beginPath(); k.moveTo(-20, 0); k.lineTo(20, 0); k.lineWidth = 2.5; k.strokeStyle = "#2c6e35"; k.stroke();
      k.restore();
    }
    for (const [x, y] of [[40, -18], [55, -14], [48, -31]]) {
      k.beginPath(); k.arc(x, y, 8.5, 0, Math.PI * 2); k.fillStyle = "#d42b32"; k.fill(); stroke(k, LW * 0.55);
      k.beginPath(); k.arc(x - 3, y - 3, 2.6, 0, Math.PI * 2); k.fillStyle = "rgba(255,255,255,0.8)"; k.fill();
    }
    k.restore();
  }

  /**
   * P: eyes (open|blink|happy|squint|wow), mouth (w|o), hat (tip swing, rad), tail (scarf tail
   * swing, rad), feet (sit|air|walk), ph (walk phase), wave (0..1), t (frame), gq/gv (gift spring).
   */
  function draw(k, P) {
    P = Object.assign({ eyes: "open", mouth: "w", hat: 0, tail: 0, feet: "sit", ph: 0, wave: 0, t: 0, gq: 0, gv: 0 }, P);
    const fx = -16; // the face turns a little toward where it's facing (left)
    k.lineJoin = "round"; k.lineCap = "round";
    const walk = P.feet === "walk";
    if (walk) { // up on its legs: two stubby legs under the belly, then everything else rides higher
      for (const s of [1, -1]) { // far leg first
        const g = gait(P.ph, s);
        leg(k, s * 64 + fx * 1.2 + g.off, -g.lift, g.lift * 0.012, g.lift, s > 0);
      }
      k.save(); k.translate(0, -STAND_UP);
    }

    // ears: the left one in full, the right one tucked under the hat
    for (const [x, y, r] of [[-142, -390, 40], [172, -342, 34]]) {
      k.beginPath(); k.arc(x, y, r, 0, Math.PI * 2); k.fillStyle = TAN; k.fill(); stroke(k);
      k.beginPath(); k.arc(x + 2, y + 3, r * 0.55, 0, Math.PI * 2); k.fillStyle = PINK; k.fill();
    }

    // body: white belly, tan back showing at the sides
    bodyPath(k);
    const gb = k.createRadialGradient(-20, -120, 30, 0, -110, 220);
    gb.addColorStop(0, WHITE); gb.addColorStop(0.8, "#fcefe3"); gb.addColorStop(1, "#f1dccb");
    k.fillStyle = gb; k.fill();
    k.save(); k.clip(); k.fillStyle = TAN;
    k.beginPath(); k.ellipse(212, -98, 74, 124, 0, 0, Math.PI * 2); k.fill();
    k.beginPath(); k.ellipse(-216, -64, 58, 90, 0, 0, Math.PI * 2); k.fill();
    k.restore();
    bodyPath(k); stroke(k);

    // the two scarf ends hanging down the right side, swinging with the motion
    k.save(); k.translate(146, -200); k.rotate(-0.66 + P.tail * 1.15);
    scarfTail(k, 132, 54, 50, true, P.t + 2);
    k.restore();
    k.save(); k.translate(120, -196); k.rotate(-0.36 + P.tail);
    scarfTail(k, 172, 66, 58, false, P.t);
    k.restore();

    // head: tan cap with a white blaze, white cheeks and muzzle
    headPath(k);
    const gh = k.createRadialGradient(fx, -270, 40, 0, -300, 230);
    gh.addColorStop(0, WHITE); gh.addColorStop(0.8, "#fdf2e8"); gh.addColorStop(1, "#f3dfcf");
    k.fillStyle = gh; k.fill();
    k.save(); k.clip();
    k.beginPath();
    k.moveTo(-250, -560); k.lineTo(250, -560); k.lineTo(250, -318);
    k.quadraticCurveTo(200, -330, 164, -350);
    k.quadraticCurveTo(122, -366, 74 + fx, -356);
    k.quadraticCurveTo(36 + fx, -350, 16 + fx, -356);
    k.lineTo(fx * 0.6, -412); k.lineTo(-16 + fx, -356);
    k.quadraticCurveTo(-36 + fx, -350, -74 + fx, -356);
    k.quadraticCurveTo(-122, -366, -164, -350);
    k.quadraticCurveTo(-200, -330, -250, -318);
    k.closePath();
    const gc = k.createLinearGradient(0, -430, 0, -320);
    gc.addColorStop(0, TAN_D); gc.addColorStop(0.6, TAN); gc.addColorStop(1, "#f8cf98");
    k.fillStyle = gc; k.fill();
    k.lineWidth = LW * 0.45; k.strokeStyle = "rgba(200,128,66,0.5)"; k.stroke(); // soft fur edge
    k.restore();
    headPath(k); stroke(k);
    // fluffy fur sticking out of the cheeks
    for (const s of [-1, 1]) {
      const w = s < 0 ? 1.15 : 1;
      k.beginPath();
      k.moveTo(s * 198, -302);
      k.lineTo(s * (200 + 26 * w), -292); k.lineTo(s * 210, -278);
      k.lineTo(s * (214 + 24 * w), -260); k.lineTo(s * 212, -248);
      k.lineTo(s * (206 + 20 * w), -228); k.lineTo(s * 194, -220);
      k.fillStyle = "#fdf4ea"; k.fill(); stroke(k, LW * 0.8);
    }

    // face
    k.fillStyle = "rgba(255,132,146,0.5)";
    for (const s of [-1, 1]) { k.beginPath(); k.ellipse(s * 130 + fx, -250, 38, 23, 0, 0, Math.PI * 2); k.fill(); }
    eye(k, -74 + fx, -290, P.eyes, -1);
    eye(k, 74 + fx, -290, P.eyes, 1);
    k.beginPath(); k.ellipse(fx, -268, 8, 6, 0, 0, Math.PI * 2); k.fillStyle = "#ef8a8c"; k.fill();
    k.lineWidth = LW * 0.6; k.strokeStyle = MOO_OUT;
    if (P.mouth === "o") {
      k.beginPath(); k.ellipse(fx, -246, 11, 13, 0, 0, Math.PI * 2); k.fillStyle = "#8a2e2a"; k.fill();
      k.save(); k.clip(); k.fillStyle = "#f2878d"; k.beginPath(); k.ellipse(fx, -236, 9, 6, 0, 0, Math.PI * 2); k.fill(); k.restore();
      k.stroke();
    } else {
      k.beginPath(); k.arc(fx - 7, -259, 7, 0.15, Math.PI - 0.15); k.stroke();
      k.beginPath(); k.arc(fx + 7, -259, 7, 0.15, Math.PI - 0.15); k.stroke();
    }

    hat(k, P);

    scarfBand(k);

    // the gift on its lap, squashing like a spring from its bottom
    if (!giftCanvas) giftCanvas = makeGift();
    const gq = clamp(P.gq, -0.12, 0.62), sx = 1 + gq * 0.45, sy = 1 - gq;
    const bw = 130 * GIFT_K, bh = 104 * GIFT_K;
    k.save();
    k.translate(GX, GY); k.rotate(clamp(P.gv, -0.3, 0.3) * 0.35); k.scale(sx, sy);
    k.drawImage(giftCanvas, (GIFT.x - GIFT.ax) * GIFT_K, (GIFT.y - GIFT.ay) * GIFT_K, GIFT.w * GIFT_K, GIFT.h * GIFT_K);
    k.restore();
    // paws hugging the gift (the front one lets go to wave)
    const py = GY - bh * 0.55 * sy;
    if (P.wave <= 0.05) paw(k, GX - bw * 0.5 * sx - 6, py, 34, 38, 0.3);
    paw(k, GX + bw * 0.5 * sx + 6, py, 34, 38, -0.3);
    if (P.wave > 0) {
      const a = 0.9 - P.wave * 1.5 + Math.sin(P.t * 0.4) * 0.3 * P.wave;
      k.save(); k.translate(-140, -150); k.rotate(a);
      k.beginPath(); k.ellipse(0, -55, 28, 58, 0, 0, Math.PI * 2);
      k.fillStyle = WHITE; k.fill(); stroke(k);
      k.beginPath(); k.ellipse(0, -90, 12, 10, 0, 0, Math.PI * 2); k.fillStyle = PINK; k.fill();
      k.restore();
    }

    if (walk) { k.restore(); return; } // its legs are already drawn, under the body
    // sitting: feet stuck out in front, pink soles showing
    for (const s of [-1, 1]) {
      let x = s * 100 + fx * 0.4, y = -32, a = s * 0.1;
      if (P.feet === "air") { x = s * 112 + fx * 0.4; y = -24; a = s * 0.55; }
      foot(k, x, y, a);
    }
  }

  window.MooshiGiant = { draw, H };
})();
