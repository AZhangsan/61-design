const Scene = (() => {
  const WORLD_WIDTH = 2400;
  const GROUND_Y = 0.72;
  const PIXEL = 4;

  const COLORS = {
    sky: '#87CEEB',
    skyGrad: '#E0F0FF',
    ground: '#7CBA5C',
    groundDark: '#5A9A3C',
    road: '#888',
    roadLine: '#CCC',
    cloud: '#FFF',
    tree: '#4A8B30',
    trunk: '#8B6914',
  };

  const hotspots = [
    { x: 200, w: 120, label: '气球摊', icon: '🎈', collected: false, near: false,
      blessing: '愿你的梦想像气球一样飞向蓝天！节日快乐！',
      blessingY: 0, blessingTargetY: -140, blessingVisible: true },
    { x: 600, w: 140, label: '糖果屋', icon: '🍬', collected: false, near: false,
      blessing: '生活甜甜蜜蜜，每天都是儿童节！',
      blessingY: 0, blessingTargetY: -140, blessingVisible: true },
    { x: 1050, w: 160, label: '摩天轮', icon: '🎡', collected: false, near: false,
      blessing: '愿你看到最美的风景，拥有最快乐的童年！',
      blessingY: 0, blessingTargetY: -140, blessingVisible: true },
    { x: 1500, w: 130, label: '游戏厅', icon: '🎮', collected: false, near: false,
      blessing: '通关人生每一关，你就是最棒的小玩家！',
      blessingY: 0, blessingTargetY: -140, blessingVisible: true },
    { x: 1950, w: 140, label: '蛋糕店', icon: '🎂', collected: false, near: false,
      blessing: '儿童节快乐！许个愿吧！',
      blessingY: 0, blessingTargetY: -140, blessingVisible: true },
  ];

  const cloudsLayer1 = [
    { x: 100, y: 0.12, w: 80, h: 30 },
    { x: 400, y: 0.08, w: 60, h: 24 },
    { x: 700, y: 0.15, w: 90, h: 32 },
    { x: 1100, y: 0.1, w: 70, h: 26 },
    { x: 1500, y: 0.13, w: 85, h: 28 },
    { x: 1900, y: 0.09, w: 65, h: 24 },
    { x: 2200, y: 0.14, w: 75, h: 28 },
  ];

  const cloudsLayer2 = [
    { x: 250, y: 0.05, w: 50, h: 18 },
    { x: 800, y: 0.03, w: 45, h: 16 },
    { x: 1300, y: 0.06, w: 55, h: 20 },
    { x: 1750, y: 0.04, w: 48, h: 17 },
    { x: 2100, y: 0.07, w: 52, h: 19 },
  ];

  const trees = [
    { x: 50 }, { x: 350 }, { x: 550 }, { x: 850 },
    { x: 1200 }, { x: 1400 }, { x: 1700 }, { x: 2100 }, { x: 2300 },
  ];

  const flowers = [];
  for (let i = 0; i < 30; i++) {
    flowers.push({
      x: Math.random() * WORLD_WIDTH,
      color: ['#FF69B4', '#FFD700', '#FF6347', '#BA55D3', '#FFA500'][Math.floor(Math.random() * 5)],
    });
  }

  let time = 0;

  function drawPixelRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawSky(ctx, cw, ch) {
    const grad = ctx.createLinearGradient(0, 0, 0, ch * GROUND_Y);
    grad.addColorStop(0, COLORS.sky);
    grad.addColorStop(1, COLORS.skyGrad);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch * GROUND_Y);
  }

  function drawGround(ctx, cw, ch) {
    const gy = ch * GROUND_Y;
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, gy, cw, ch - gy);
    ctx.fillStyle = COLORS.groundDark;
    ctx.fillRect(0, gy, cw, PIXEL);
    ctx.fillStyle = COLORS.road;
    ctx.fillRect(0, gy + 20, cw, 40);
    ctx.fillStyle = COLORS.roadLine;
    for (let x = 0; x < cw; x += 40) {
      ctx.fillRect(x, gy + 38, 20, 4);
    }
  }

  function drawCloud(ctx, cloud, offsetX, ch, alpha) {
    const x = cloud.x - offsetX;
    const y = ch * cloud.y;
    const w = cloud.w;
    const h = cloud.h;
    ctx.fillStyle = COLORS.cloud;
    ctx.globalAlpha = alpha;
    drawPixelRect(ctx, x + w * 0.2, y, w * 0.6, h, COLORS.cloud);
    drawPixelRect(ctx, x, y + h * 0.3, w, h * 0.5, COLORS.cloud);
    drawPixelRect(ctx, x + w * 0.1, y + h * 0.15, w * 0.3, h * 0.7, COLORS.cloud);
    drawPixelRect(ctx, x + w * 0.5, y + h * 0.2, w * 0.35, h * 0.6, COLORS.cloud);
    ctx.globalAlpha = 1;
  }

  function drawTree(ctx, tree, offsetX, ch) {
    const x = tree.x - offsetX;
    const gy = ch * GROUND_Y;
    const p = PIXEL;
    drawPixelRect(ctx, x + 8, gy - 40, p * 2, 40, COLORS.trunk);
    drawPixelRect(ctx, x, gy - 60, p * 6, 24, COLORS.tree);
    drawPixelRect(ctx, x + p, gy - 72, p * 4, 16, COLORS.tree);
    drawPixelRect(ctx, x + p * 2, gy - 80, p * 2, 12, COLORS.tree);
  }

  function drawFlower(ctx, flower, offsetX, ch) {
    const x = flower.x - offsetX;
    const gy = ch * GROUND_Y;
    ctx.fillStyle = flower.color;
    ctx.fillRect(x, gy - 8, 4, 4);
    ctx.fillStyle = '#4A8B30';
    ctx.fillRect(x + 1, gy - 4, 2, 6);
  }

  function drawFloatingBlessing(ctx, hs, offsetX, ch, frame) {
    if (hs.collected || !hs.blessingVisible) return;
    const x = hs.x - offsetX + hs.w / 2;
    const gy = ch * GROUND_Y;
    const bob = Math.sin(frame * 0.06 + hs.x) * 10;
    const by = gy - 140 + bob;

    ctx.globalAlpha = hs.near ? 1 : 0.7;
    ctx.font = '28px serif';
    ctx.textAlign = 'center';
    ctx.fillText(hs.icon, x, by);

    if (hs.near) {
      const glow = Math.sin(frame * 0.12) * 0.3 + 0.5;
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(x, by - 10, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = '28px serif';
      ctx.textAlign = 'center';
      ctx.fillText(hs.icon, x, by);
    }
    ctx.globalAlpha = 1;
  }

  function drawBalloonStand(ctx, hs, offsetX, ch, frame) {
    const x = hs.x - offsetX;
    const gy = ch * GROUND_Y;

    drawPixelRect(ctx, x + 30, gy - 80, 60, 80, '#D2691E');
    drawPixelRect(ctx, x + 34, gy - 76, 52, 72, '#DEB887');
    drawPixelRect(ctx, x + 20, gy - 90, 80, 12, '#FF4444');

    const balloonColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF'];
    for (let i = 0; i < 5; i++) {
      const bx = x + 25 + i * 14;
      const by = gy - 110 + Math.sin(frame * 0.08 + i) * 4;
      ctx.fillStyle = balloonColors[i];
      drawPixelRect(ctx, bx, by, 10, 14, balloonColors[i]);
      ctx.fillStyle = '#666';
      ctx.fillRect(bx + 4, by + 14, 2, 12);
    }
  }

  function drawCandyHouse(ctx, hs, offsetX, ch, frame) {
    const x = hs.x - offsetX;
    const gy = ch * GROUND_Y;

    drawPixelRect(ctx, x + 10, gy - 100, 120, 100, '#FF69B4');
    drawPixelRect(ctx, x + 14, gy - 96, 112, 92, '#FFB6C1');

    drawPixelRect(ctx, x, gy - 110, 140, 14, '#FF1493');
    drawPixelRect(ctx, x + 20, gy - 130, 100, 24, '#FF69B4');
    drawPixelRect(ctx, x + 40, gy - 145, 60, 18, '#FF1493');

    for (let i = 0; i < 4; i++) {
      const cx = x + 20 + i * 28;
      const cy = gy - 90;
      const colors = ['#FF0000', '#FFFF00', '#00FF00', '#FF69B4'];
      drawPixelRect(ctx, cx, cy, 20, 20, colors[i]);
      drawPixelRect(ctx, cx + 4, cy + 4, 12, 12, '#FFF');
    }

    drawPixelRect(ctx, x + 50, gy - 50, 30, 50, '#8B4513');
    drawPixelRect(ctx, x + 72, gy - 38, 6, 6, '#FFD700');
  }

  function drawFerrisWheel(ctx, hs, offsetX, ch, frame) {
    const x = hs.x - offsetX + 80;
    const gy = ch * GROUND_Y;
    const radius = 60;

    ctx.fillStyle = '#666';
    drawPixelRect(ctx, x - 4, gy - 100, 8, 100, '#888');
    drawPixelRect(ctx, x - 30, gy - 4, 60, 8, '#888');

    const angle = frame * 0.02;
    for (let i = 0; i < 8; i++) {
      const a = angle + (i * Math.PI * 2) / 8;
      const cx = x + Math.cos(a) * radius;
      const cy = gy - 80 + Math.sin(a) * radius;
      const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];
      drawPixelRect(ctx, cx - 8, cy - 8, 16, 16, colors[i]);
      drawPixelRect(ctx, cx - 6, cy - 6, 12, 12, '#FFF');
    }

    ctx.strokeStyle = '#888';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = angle + (i * Math.PI * 2) / 8;
      const ex = x + Math.cos(a) * radius;
      const ey = gy - 80 + Math.sin(a) * radius;
      ctx.beginPath();
      ctx.moveTo(x, gy - 80);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }

    drawPixelRect(ctx, x - 6, gy - 86, 12, 12, '#FF6B6B');
  }

  function drawArcade(ctx, hs, offsetX, ch, frame) {
    const x = hs.x - offsetX;
    const gy = ch * GROUND_Y;

    drawPixelRect(ctx, x + 5, gy - 90, 120, 90, '#2C3E50');
    drawPixelRect(ctx, x + 9, gy - 86, 112, 82, '#34495E');

    drawPixelRect(ctx, x + 20, gy - 80, 40, 30, '#000');
    const screenColor = frame % 60 < 30 ? '#00FF00' : '#00CC00';
    drawPixelRect(ctx, x + 22, gy - 78, 36, 26, screenColor);
    drawPixelRect(ctx, x + 28, gy - 70, 4, 4, '#000');
    drawPixelRect(ctx, x + 36, gy - 74, 4, 4, '#000');
    drawPixelRect(ctx, x + 44, gy - 70, 4, 4, '#000');

    drawPixelRect(ctx, x + 80, gy - 75, 10, 10, '#FF0000');
    drawPixelRect(ctx, x + 95, gy - 75, 10, 10, '#FFFF00');
    drawPixelRect(ctx, x + 80, gy - 55, 8, 8, '#333');
    drawPixelRect(ctx, x + 92, gy - 55, 8, 8, '#333');
    drawPixelRect(ctx, x + 104, gy - 55, 8, 8, '#333');

    drawPixelRect(ctx, x + 20, gy - 30, 30, 20, '#FF6B6B');
    drawPixelRect(ctx, x + 24, gy - 26, 22, 12, '#FF8E8E');
  }

  function drawCakeShop(ctx, hs, offsetX, ch, frame) {
    const x = hs.x - offsetX;
    const gy = ch * GROUND_Y;

    drawPixelRect(ctx, x + 10, gy - 90, 120, 90, '#FFF0F5');
    drawPixelRect(ctx, x + 14, gy - 86, 112, 82, '#FFE4E1');

    drawPixelRect(ctx, x, gy - 100, 140, 14, '#FF69B4');
    for (let i = 0; i < 7; i++) {
      drawPixelRect(ctx, x + 4 + i * 20, gy - 110, 12, 12, '#FF1493');
      drawPixelRect(ctx, x + 8 + i * 20, gy - 116, 4, 8, '#FF69B4');
    }

    drawPixelRect(ctx, x + 35, gy - 60, 60, 40, '#FFB6C1');
    drawPixelRect(ctx, x + 39, gy - 56, 52, 32, '#FF69B4');
    drawPixelRect(ctx, x + 45, gy - 70, 40, 14, '#FF1493');
    drawPixelRect(ctx, x + 30, gy - 50, 70, 6, '#FFF');

    const candleColors = ['#FF0000', '#FFFF00', '#00FF00'];
    for (let i = 0; i < 3; i++) {
      const cx = x + 50 + i * 15;
      drawPixelRect(ctx, cx, gy - 80, 4, 12, candleColors[i]);
      const flicker = Math.sin(frame * 0.15 + i) * 2;
      drawPixelRect(ctx, cx - 1, gy - 84 + flicker, 6, 6, '#FFD700');
      drawPixelRect(ctx, cx, gy - 86 + flicker, 4, 4, '#FFA500');
    }

    drawPixelRect(ctx, x + 50, gy - 40, 30, 40, '#8B4513');
    drawPixelRect(ctx, x + 64, gy - 28, 6, 6, '#FFD700');
  }

  const drawFunctions = [drawBalloonStand, drawCandyHouse, drawFerrisWheel, drawArcade, drawCakeShop];

  function drawHotspot(ctx, hs, offsetX, ch, frame) {
    const idx = hotspots.indexOf(hs);
    drawFunctions[idx](ctx, hs, offsetX, ch, frame);
    drawFloatingBlessing(ctx, hs, offsetX, ch, frame);

    if (hs.collected) {
      const x = hs.x - offsetX + hs.w / 2;
      const y = ch * GROUND_Y - 160;
      ctx.fillStyle = '#00FF00';
      ctx.font = '20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓ 已收集', x, y);
    } else if (hs.near) {
      const pulse = Math.sin(frame * 0.1) * 0.3 + 0.7;
      ctx.globalAlpha = pulse;
      const x = hs.x - offsetX + hs.w / 2;
      const y = ch * GROUND_Y - 170;
      ctx.fillStyle = '#FFD700';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('跳起来收集！', x, y);
      ctx.globalAlpha = 1;
    }
  }

  function draw(ctx, cw, ch, cameraX, frame) {
    time = frame;
    drawSky(ctx, cw, ch);

    cloudsLayer2.forEach(c => drawCloud(ctx, c, cameraX * 0.15, ch, 0.5));
    cloudsLayer1.forEach(c => drawCloud(ctx, c, cameraX * 0.3, ch, 0.8));

    drawGround(ctx, cw, ch);

    flowers.forEach(f => drawFlower(ctx, f, cameraX, ch));
    trees.forEach(t => drawTree(ctx, t, cameraX, ch));

    hotspots.forEach(hs => drawHotspot(ctx, hs, cameraX, ch, frame));
  }

  function getWorldWidth() { return WORLD_WIDTH; }
  function getGroundY() { return GROUND_Y; }
  function getHotspots() { return hotspots; }

  return { draw, getWorldWidth, getGroundY, getHotspots };
})();
