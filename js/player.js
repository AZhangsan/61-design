const Player = (() => {
  const SIZE = 16;
  const SCALE = 3;
  const SPEED = 3;
  const ANIM_SPEED = 8;

  const GRAVITY = 0.45;
  const GRAVITY_PEAK = 0.2;
  const JUMP_FORCE = -11;
  const COYOTE_FRAMES = 6;
  const JUMP_BUFFER_FRAMES = 8;

  let x = 100;
  let y = 0;
  let vy = 0;
  let onGround = true;
  let coyoteTimer = 0;
  let jumpBufferTimer = 0;
  let frame = 0;
  let direction = 1;
  let moving = false;
  let stepTimer = 0;

  const BODY = '#4FC3F7';
  const BODY_DARK = '#0288D1';
  const SKIN = '#FFCC80';
  const HAIR = '#5D4037';
  const SHOE = '#333';
  const EYE = '#333';
  const SHORTS = '#1565C0';

  function drawPixel(ctx, px, py, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(px), Math.round(py), SCALE, SCALE);
  }

  function drawStanding(ctx, cx, cy) {
    const s = SCALE;
    const bx = cx - SIZE * s / 2;
    const by = cy - SIZE * s;

    drawPixel(ctx, bx + 5 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 7 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 2 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 2 * s, EYE);
    drawPixel(ctx, bx + 8 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 5 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 4 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 4 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 7 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 8 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 7 * s, BODY);

    drawPixel(ctx, bx + 3 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 4 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 9 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 10 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 3 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 4 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 9 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 10 * s, by + 7 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 5 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 9 * s, SHORTS);

    drawPixel(ctx, bx + 5 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 10 * s, SKIN);

    drawPixel(ctx, bx + 4 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 5 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 6 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 7 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 8 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 9 * s, by + 11 * s, SHOE);
  }

  function drawWalk1(ctx, cx, cy) {
    const s = SCALE;
    const bx = cx - SIZE * s / 2;
    const by = cy - SIZE * s;

    drawPixel(ctx, bx + 5 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 7 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 2 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 2 * s, EYE);
    drawPixel(ctx, bx + 8 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 5 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 4 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 4 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 7 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 8 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 7 * s, BODY);

    drawPixel(ctx, bx + 2 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 3 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 4 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 9 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 10 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 11 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 2 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 3 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 10 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 11 * s, by + 7 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 5 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 9 * s, SHORTS);

    drawPixel(ctx, bx + 4 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 5 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 9 * s, by + 10 * s, SKIN);

    drawPixel(ctx, bx + 3 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 4 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 5 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 8 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 9 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 10 * s, by + 11 * s, SHOE);
  }

  function drawWalk2(ctx, cx, cy) {
    const s = SCALE;
    const bx = cx - SIZE * s / 2;
    const by = cy - SIZE * s;

    drawPixel(ctx, bx + 5 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 7 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 2 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 2 * s, EYE);
    drawPixel(ctx, bx + 8 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 5 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 4 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 4 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 7 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 8 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 7 * s, BODY);

    drawPixel(ctx, bx + 4 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 3 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 4 * s, by + 7 * s, SKIN);
    drawPixel(ctx, bx + 9 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 10 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 9 * s, by + 7 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 5 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 9 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 9 * s, SHORTS);

    drawPixel(ctx, bx + 5 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 10 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 10 * s, SKIN);

    drawPixel(ctx, bx + 4 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 5 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 6 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 7 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 8 * s, by + 11 * s, SHOE);
    drawPixel(ctx, bx + 9 * s, by + 11 * s, SHOE);
  }

  function drawJump(ctx, cx, cy) {
    const s = SCALE;
    const bx = cx - SIZE * s / 2;
    const by = cy - SIZE * s;

    drawPixel(ctx, bx + 5 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 7 * s, by + 0 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 6 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 1 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 1 * s, HAIR);
    drawPixel(ctx, bx + 4 * s, by + 2 * s, HAIR);
    drawPixel(ctx, bx + 5 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 2 * s, EYE);
    drawPixel(ctx, bx + 8 * s, by + 2 * s, SKIN);
    drawPixel(ctx, bx + 5 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 3 * s, SKIN);
    drawPixel(ctx, bx + 6 * s, by + 4 * s, SKIN);
    drawPixel(ctx, bx + 7 * s, by + 4 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 7 * s, by + 6 * s, BODY_DARK);
    drawPixel(ctx, bx + 8 * s, by + 6 * s, BODY);
    drawPixel(ctx, bx + 5 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 6 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 7 * s, by + 7 * s, BODY);
    drawPixel(ctx, bx + 8 * s, by + 7 * s, BODY);

    drawPixel(ctx, bx + 2 * s, by + 4 * s, BODY);
    drawPixel(ctx, bx + 3 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 4 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 9 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 10 * s, by + 5 * s, BODY);
    drawPixel(ctx, bx + 11 * s, by + 4 * s, BODY);
    drawPixel(ctx, bx + 2 * s, by + 5 * s, SKIN);
    drawPixel(ctx, bx + 3 * s, by + 6 * s, SKIN);
    drawPixel(ctx, bx + 10 * s, by + 6 * s, SKIN);
    drawPixel(ctx, bx + 11 * s, by + 5 * s, SKIN);

    drawPixel(ctx, bx + 5 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 6 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 7 * s, by + 8 * s, SHORTS);
    drawPixel(ctx, bx + 8 * s, by + 8 * s, SHORTS);

    drawPixel(ctx, bx + 4 * s, by + 9 * s, SKIN);
    drawPixel(ctx, bx + 5 * s, by + 9 * s, SKIN);
    drawPixel(ctx, bx + 8 * s, by + 9 * s, SKIN);
    drawPixel(ctx, bx + 9 * s, by + 9 * s, SKIN);

    drawPixel(ctx, bx + 3 * s, by + 10 * s, SHOE);
    drawPixel(ctx, bx + 4 * s, by + 10 * s, SHOE);
    drawPixel(ctx, bx + 5 * s, by + 10 * s, SHOE);
    drawPixel(ctx, bx + 8 * s, by + 10 * s, SHOE);
    drawPixel(ctx, bx + 9 * s, by + 10 * s, SHOE);
    drawPixel(ctx, bx + 10 * s, by + 10 * s, SHOE);
  }

  function jump() {
    if (onGround || coyoteTimer > 0) {
      vy = JUMP_FORCE;
      onGround = false;
      coyoteTimer = 0;
      jumpBufferTimer = 0;
      return true;
    }
    jumpBufferTimer = JUMP_BUFFER_FRAMES;
    return false;
  }

  function update(dir, worldWidth) {
    if (dir !== 0) {
      moving = true;
      direction = dir;
      x += dir * SPEED;
      if (x < 30) x = 30;
      if (x > worldWidth - 30) x = worldWidth - 30;
      frame++;
      stepTimer++;
    } else {
      moving = false;
      stepTimer = 0;
    }

    if (!onGround) {
      const gravity = (vy > -2 && vy < 2) ? GRAVITY_PEAK : GRAVITY;
      vy += gravity;
      y += vy;
      if (y >= 0) {
        y = 0;
        vy = 0;
        onGround = true;
        if (jumpBufferTimer > 0) {
          jumpBufferTimer = 0;
          jump();
        }
      }
    }

    if (onGround) {
      coyoteTimer = COYOTE_FRAMES;
    } else if (coyoteTimer > 0) {
      coyoteTimer--;
    }

    if (jumpBufferTimer > 0) {
      jumpBufferTimer--;
    }
  }

  function draw(ctx, cameraX, groundY, canvasHeight) {
    const screenX = x - cameraX;
    const screenY = canvasHeight * groundY + y;

    ctx.save();
    if (direction < 0) {
      ctx.translate(screenX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-screenX, 0);
    }

    if (!onGround) {
      drawJump(ctx, screenX, screenY);
    } else if (!moving) {
      drawStanding(ctx, screenX, screenY);
    } else {
      const animFrame = Math.floor(frame / ANIM_SPEED) % 2;
      if (animFrame === 0) {
        drawWalk1(ctx, screenX, screenY);
      } else {
        drawWalk2(ctx, screenX, screenY);
      }
    }
    ctx.restore();
  }

  function shouldPlayStep() {
    if (stepTimer > 0 && stepTimer % 10 === 0) {
      return true;
    }
    return false;
  }

  function getX() { return x; }
  function setX(val) { x = val; }
  function getY() { return y; }
  function isOnGround() { return onGround; }
  function getDirection() { return direction; }

  return { update, draw, jump, getX, setX, getY, isOnGround, getDirection, shouldPlayStep };
})();
