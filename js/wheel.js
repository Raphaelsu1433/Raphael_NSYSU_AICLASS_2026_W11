/* 轉盤：低解析度逐像素繪製＋停點計算 */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.wheel = (function () {
  const SIZE = 240;              // 畫布邊長（像素），CSS 再放大
  const C = SIZE / 2;
  const R_OUT = 116;             // 外框外緣
  const R_RIM = 110;             // 分格外緣（以外是木框）
  const R_HUB = 16;              // 中心軸
  const FONT = '11px "Cubic 11", "Cubic_11", "PingFang TC", "Microsoft JhengHei", sans-serif';

  // 分格色票循環（取自規格色票＋同色系）
  const SLICE_COLORS = ['#e8553d', '#f2dfb0', '#1d5f8a', '#fff6dd', '#6fb7d6', '#f2dfb0'];
  const WOOD = '#8a5a33';
  const WOOD_DARK = '#5e3b1f';
  const INK_DARK = '#0b2a4a';
  const INK_LIGHT = '#fff6dd';

  function hexToRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function isDark(h) {
    const [r, g, b] = hexToRgb(h);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
  }

  function sliceColor(i, n) {
    let c = SLICE_COLORS[i % SLICE_COLORS.length];
    // 最後一格不要與第一格同色
    if (n > 1 && i === n - 1 && c === SLICE_COLORS[0]) c = SLICE_COLORS[2];
    return c;
  }

  // 逐像素填色：分格、分隔線、木框、中心軸，邊緣是硬邊不抗鋸齒
  function paintBase(ctx, n) {
    const img = ctx.createImageData(SIZE, SIZE);
    const d = img.data;
    const theta = 360 / n;
    const cols = [];
    for (let i = 0; i < n; i++) cols.push(hexToRgb(sliceColor(i, n)));
    const wood = hexToRgb(WOOD), woodDark = hexToRgb(WOOD_DARK), ink = hexToRgb(INK_DARK);
    const studs = hexToRgb('#f2dfb0');

    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const dx = x + 0.5 - C, dy = y + 0.5 - C;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > R_OUT) continue;
        let rgb;
        // 角度：從正上方順時針，0–360
        let ang = Math.atan2(dx, -dy) * 180 / Math.PI;
        if (ang < 0) ang += 360;
        if (dist > R_RIM) {
          rgb = dist > R_OUT - 1.5 ? woodDark : wood;
          // 木框上的鉚釘：每格分界一顆
          const near = ang / theta - Math.round(ang / theta);
          if (dist > R_RIM + 1.5 && dist < R_OUT - 2 && Math.abs(near * theta) * Math.PI / 180 * dist < 1.6) rgb = studs;
        } else if (dist <= R_HUB) {
          rgb = dist > R_HUB - 2 ? woodDark : wood;
          if (dist < 4) rgb = studs;
        } else {
          const idx = Math.min(n - 1, Math.floor(ang / theta));
          // 分隔線：與分界角的弧長距離 < 1 px
          const off = ang - Math.round(ang / theta) * theta;
          const arcPx = Math.abs(off) * Math.PI / 180 * dist;
          rgb = arcPx < 1 ? ink : cols[idx];
        }
        const p = (y * SIZE + x) * 4;
        d[p] = rgb[0]; d[p + 1] = rgb[1]; d[p + 2] = rgb[2]; d[p + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 文字畫在另一張畫布，再把 alpha 二值化，讓字也是硬邊像素
  function paintLabels(ctx, types) {
    const n = types.length;
    const theta = 360 / n;
    const layer = document.createElement('canvas');
    layer.width = SIZE; layer.height = SIZE;
    const lc = layer.getContext('2d');
    lc.font = FONT;
    lc.textAlign = 'right';
    lc.textBaseline = 'middle';
    const maxW = R_RIM - R_HUB - 12;

    types.forEach((t, i) => {
      const mid = (i + 0.5) * theta; // 從正上方順時針
      const color = isDark(sliceColor(i, n)) ? INK_LIGHT : INK_DARK;
      lc.save();
      lc.translate(C, C);
      // canvas 的 0 度在 3 點鐘方向，正上方是 -90。
      // 左半邊（mid > 180）的字轉 180 度，避免倒著讀。
      const flip = mid > 180;
      lc.rotate((mid - 90 + (flip ? 180 : 0)) * Math.PI / 180);
      lc.textAlign = flip ? 'left' : 'right';
      lc.fillStyle = color;
      let label = t.name;
      while (lc.measureText(label).width > maxW && Array.from(label).length > 1) {
        label = Array.from(label).slice(0, -2).join('') + '…';
      }
      lc.fillText(label, flip ? -(R_RIM - 6) : R_RIM - 6, 0);
      lc.restore();
    });

    const img = lc.getImageData(0, 0, SIZE, SIZE);
    const d = img.data;
    for (let p = 3; p < d.length; p += 4) d[p] = d[p] >= 110 ? 255 : 0;
    lc.putImageData(img, 0, 0);
    ctx.drawImage(layer, 0, 0);
  }

  function draw(canvas, types) {
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, SIZE, SIZE);
    if (!types || types.length === 0) return;
    paintBase(ctx, types.length);
    paintLabels(ctx, types);
  }

  function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

  /*
   * 先決定結果再算角度：
   *   θ = 360 / n，R = 360k − (i + 0.5 + j)θ
   * currentDeg 是轉盤目前累積的旋轉角度；回傳新的累積角度（一定比現在大）。
   */
  function plan(n, currentDeg, opts) {
    const o = opts || {};
    const minTurns = o.minTurns || 5, maxTurns = o.maxTurns || 7;
    const index = typeof o.forceIndex === 'number' ? o.forceIndex : Math.floor(Math.random() * n);
    const theta = 360 / n;
    const k = randInt(minTurns, maxTurns);
    const j = (Math.random() * 0.8) - 0.4;
    const base = Math.ceil((currentDeg || 0) / 360) * 360;
    const target = base + 360 * k - (index + 0.5 + j) * theta;
    return { index: index, targetDeg: target, turns: k, jitter: j };
  }

  // 給定累積角度，指針（正上方）指到第幾格
  function indexAt(deg, n) {
    const theta = 360 / n;
    let a = (-deg) % 360;
    if (a < 0) a += 360;
    return Math.min(n - 1, Math.floor(a / theta));
  }

  return { draw, plan, indexAt, SIZE };
})();
