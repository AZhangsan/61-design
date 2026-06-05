const Game = (() => {
  let canvas, ctx;
  let cw, ch;
  let cameraX = 0;
  let frame = 0;
  let gameStarted = false;
  let collectedCount = 0;
  let inputDir = 0;
  let activeHotspot = null;

  let shakeTimer = 0;
  let shakeIntensity = 0;
  let flyingTexts = [];
  let wasOnGround = true;
  let landingParticles = [];

  const HOTSPOT_RANGE = 100;
  const BLESSING_HIT_RADIUS = 30;

  function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    resize();
    window.addEventListener('resize', resize);

    Dialog.init();
    setupControls();
    setupProgressBar();
    setupMuteButton();
    requestAnimationFrame(gameLoop);
  }

  function resize() {
    const container = document.getElementById('game-container');
    cw = container.clientWidth;
    ch = container.clientHeight;
    canvas.width = cw;
    canvas.height = ch;
  }

  function setupControls() {
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');

    function startMove(dir) { inputDir = dir; }
    function stopMove() { inputDir = 0; }

    btnLeft.addEventListener('mousedown', () => startMove(-1));
    btnLeft.addEventListener('mouseup', stopMove);
    btnLeft.addEventListener('mouseleave', stopMove);
    btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); startMove(-1); });
    btnLeft.addEventListener('touchend', stopMove);

    btnRight.addEventListener('mousedown', () => startMove(1));
    btnRight.addEventListener('mouseup', stopMove);
    btnRight.addEventListener('mouseleave', stopMove);
    btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); startMove(1); });
    btnRight.addEventListener('touchend', stopMove);

    const btnJump = document.getElementById('btn-jump');
    function doJump() {
      if (gameStarted && Player.jump()) {
        AudioSystem.playJump();
      }
    }
    btnJump.addEventListener('mousedown', doJump);
    btnJump.addEventListener('touchstart', (e) => { e.preventDefault(); doJump(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') startMove(-1);
      if (e.key === 'ArrowRight') startMove(1);
      if (e.key === 'ArrowUp' || e.key === ' ') {
        e.preventDefault();
        if (gameStarted && Player.jump()) {
          AudioSystem.playJump();
        }
      }
    });
    document.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' && inputDir === -1) stopMove();
      if (e.key === 'ArrowRight' && inputDir === 1) stopMove();
    });

    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleCanvasClick(touch);
    });

    const startBtn = document.getElementById('start-btn');
    startBtn.addEventListener('click', startGame);
  }

  function setupMuteButton() {
    const btn = document.getElementById('mute-btn');
    btn.addEventListener('click', () => {
      const muted = AudioSystem.toggleMute();
      btn.textContent = muted ? '🔇' : '🔊';
    });
  }

  function handleCanvasClick(e) {
    if (!gameStarted) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX || e.pageX) - rect.left;
    const clickY = (e.clientY || e.pageY) - rect.top;

    const hotspots = Scene.getHotspots();
    const groundY = Scene.getGroundY();

    for (const hs of hotspots) {
      const screenX = hs.x - cameraX;
      const screenY = ch * groundY;

      if (clickX >= screenX - 30 && clickX <= screenX + hs.w + 30 &&
          clickY >= screenY - 180 && clickY <= screenY + 20) {
        const playerDist = Math.abs(Player.getX() - (hs.x + hs.w / 2));
        if (playerDist < HOTSPOT_RANGE + 60) {
          if (!hs.collected) {
            triggerNearHint(hs);
          }
          return;
        }
      }
    }
  }

  function triggerNearHint(hs) {
    if (hs.near) return;
    AudioSystem.playNear();
  }

  function checkBlessingCollision() {
    const hotspots = Scene.getHotspots();
    const px = Player.getX();
    const py = Player.getY();

    for (const hs of hotspots) {
      if (hs.collected) continue;

      const dist = Math.abs(px - (hs.x + hs.w / 2));
      if (dist < HOTSPOT_RANGE) {
        hs.near = true;

        const bob = Math.sin(frame * 0.06 + hs.x) * 10;
        const blessingScreenY = ch * Scene.getGroundY() - 140 + bob;
        const playerScreenY = ch * Scene.getGroundY() + py;
        const playerHeight = 48;

        const blessingWorldX = hs.x + hs.w / 2;
        const horizontalDist = Math.abs(px - blessingWorldX);
        const verticalDist = Math.abs((playerScreenY - playerHeight / 2) - blessingScreenY);

        if (horizontalDist < BLESSING_HIT_RADIUS + 20 && verticalDist < BLESSING_HIT_RADIUS + 15) {
          collectBlessing(hs);
          return;
        }
      } else {
        hs.near = false;
      }
    }
  }

  function collectBlessing(hs) {
    AudioSystem.playCollect();
    shakeTimer = 12;
    shakeIntensity = 6;

    const progressBarEl = document.getElementById('progress-' + Scene.getHotspots().indexOf(hs));
    if (progressBarEl) {
      const rect = progressBarEl.getBoundingClientRect();
      const containerRect = document.getElementById('game-container').getBoundingClientRect();
      flyingTexts.push({
        text: hs.icon,
        x: hs.x - cameraX + hs.w / 2,
        y: ch * Scene.getGroundY() - 140,
        targetX: rect.left - containerRect.left + 16,
        targetY: rect.top - containerRect.top + 16,
        progress: 0,
      });
    }

    hs.collected = true;
    hs.blessingVisible = false;
    collectedCount = Scene.getHotspots().filter(h => h.collected).length;
    updateProgressBar();

    if (collectedCount === 5) {
      setTimeout(showComplete, 800);
    }
  }

  function setupProgressBar() {
    const bar = document.getElementById('progress-bar');
    const icons = ['🎈', '🍬', '🎡', '🎮', '🎂'];
    icons.forEach((icon, i) => {
      const el = document.createElement('div');
      el.className = 'progress-icon';
      el.textContent = icon;
      el.id = 'progress-' + i;
      bar.appendChild(el);
    });
  }

  function updateProgressBar() {
    const hotspots = Scene.getHotspots();
    hotspots.forEach((hs, i) => {
      const el = document.getElementById('progress-' + i);
      if (hs.collected) {
        el.classList.add('collected');
      }
    });
  }

  function startGame() {
    gameStarted = true;
    document.getElementById('start-screen').classList.add('hidden');
    AudioSystem.init();
    AudioSystem.playStart();
    AudioSystem.startMusic();
  }

  function showComplete() {
    AudioSystem.playComplete();
    AudioSystem.stopMusic();

    const screen = document.createElement('div');
    screen.id = 'complete-screen';
    screen.innerHTML = `
      <div id="complete-title">🎉 恭喜通关！🎉</div>
      <div id="complete-subtitle">你收集了所有 5 条祝福！</div>
      <div id="complete-blessing">
        愿你永远保持童心，<br>
        每天都像今天一样快乐！<br>
        六一儿童节快乐！🎊
      </div>
    `;
    document.getElementById('game-container').appendChild(screen);
  }

  function updateCamera() {
    const playerX = Player.getX();
    const targetX = playerX - cw / 3;
    cameraX += (targetX - cameraX) * 0.1;
    if (cameraX < 0) cameraX = 0;
    const maxCam = Scene.getWorldWidth() - cw;
    if (cameraX > maxCam) cameraX = maxCam;
  }

  function updateFlyingTexts() {
    flyingTexts = flyingTexts.filter(ft => {
      ft.progress += 0.04;
      ft.x += (ft.targetX - ft.x) * 0.12;
      ft.y += (ft.targetY - ft.y) * 0.12;
      return ft.progress < 1;
    });
  }

  function drawFlyingTexts() {
    flyingTexts.forEach(ft => {
      ctx.globalAlpha = 1 - ft.progress;
      ctx.font = '24px serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.globalAlpha = 1;
    });
  }

  function updateLandingParticles() {
    landingParticles = landingParticles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1;
      p.life -= 0.05;
      return p.life > 0;
    });
  }

  function drawLandingParticles() {
    landingParticles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = '#C8B896';
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      ctx.globalAlpha = 1;
    });
  }

  function gameLoop() {
    frame++;

    if (gameStarted) {
      Player.update(inputDir, Scene.getWorldWidth());

      const onGround = Player.isOnGround();
      if (wasOnGround && !onGround) {
      } else if (!wasOnGround && onGround) {
        AudioSystem.playLand();
        for (let i = 0; i < 6; i++) {
          landingParticles.push({
            x: Player.getX() - cameraX + (Math.random() - 0.5) * 30,
            y: ch * Scene.getGroundY(),
            vx: (Math.random() - 0.5) * 3,
            vy: -Math.random() * 2,
            life: 1,
          });
        }
      }
      wasOnGround = onGround;

      if (Player.shouldPlayStep()) {
        AudioSystem.playStep();
      }

      checkBlessingCollision();
      updateCamera();
      updateFlyingTexts();
      updateLandingParticles();
    }

    ctx.save();

    if (shakeTimer > 0) {
      shakeTimer--;
      const sx = (Math.random() - 0.5) * shakeIntensity;
      const sy = (Math.random() - 0.5) * shakeIntensity;
      ctx.translate(sx, sy);
      shakeIntensity *= 0.85;
    }

    ctx.clearRect(-10, -10, cw + 20, ch + 20);
    Scene.draw(ctx, cw, ch, cameraX, frame);
    if (gameStarted) {
      Player.draw(ctx, cameraX, Scene.getGroundY(), ch);
      drawLandingParticles();
      drawFlyingTexts();
    }

    ctx.restore();

    requestAnimationFrame(gameLoop);
  }

  return { init };
})();

window.addEventListener('DOMContentLoaded', () => Game.init());
