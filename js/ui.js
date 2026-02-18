// ── UI: HUD, Start Screen, Preview, Game Over ─────────────────────
(function() {

  // ── Color Themes ─────────────────────────────────────────────────
  // Each theme has a hue center + range for animated color cycling
  // hueCenter: the base hue, hueRange: how far it drifts, maneSpread: hue spread between mane strands
  const THEMES = [
    { name: 'Classic',  hueCenter: 280, hueRange: 30, maneSpread: 80,  bodySat: 50, bodyLit: 90, maneSat: 90, maneLit: 65, hooveSat: 50, hooveLit: 70 },
    { name: 'Sunset',   hueCenter: 20,  hueRange: 25, maneSpread: 30,  bodySat: 55, bodyLit: 92, maneSat: 95, maneLit: 58, hooveSat: 55, hooveLit: 68 },
    { name: 'Ocean',    hueCenter: 210, hueRange: 30, maneSpread: 60,  bodySat: 55, bodyLit: 90, maneSat: 90, maneLit: 60, hooveSat: 45, hooveLit: 65 },
    { name: 'Forest',   hueCenter: 120, hueRange: 30, maneSpread: 45,  bodySat: 50, bodyLit: 90, maneSat: 85, maneLit: 55, hooveSat: 45, hooveLit: 60 },
    { name: 'Cosmic',   hueCenter: 300, hueRange: 30, maneSpread: 50,  bodySat: 60, bodyLit: 88, maneSat: 95, maneLit: 60, hooveSat: 50, hooveLit: 65 },
    { name: 'Rainbow',  hueCenter: 0,   hueRange: 360, maneSpread: 120, bodySat: 60, bodyLit: 90, maneSat: 100, maneLit: 55, hooveSat: 70, hooveLit: 65, rainbow: true },
  ];
  USC.THEMES = THEMES;

  // ── Build Color Picker ───────────────────────────────────────────
  function buildColorPicker() {
    const pickerDiv = document.getElementById('colorPicker');
    const toHex = USC.renderer.hslToHex;
    THEMES.forEach((t, i) => {
      const btn = document.createElement('button');
      btn.className = 'color-btn' + (i === 0 ? ' selected' : '');
      btn.style.background = t.rainbow
        ? 'linear-gradient(135deg, #ff0044, #ff8800, #ffee00, #00cc44, #0088ff, #aa44ff)'
        : toHex(t.hueCenter, t.bodySat, t.bodyLit);
      btn.title = t.name;
      const mane = document.createElement('div');
      mane.className = 'swatch-mane';
      const m0 = toHex(t.hueCenter, t.maneSat, t.maneLit);
      const m1 = toHex((t.hueCenter + t.maneSpread) % 360, t.maneSat, t.maneLit);
      const m2 = toHex((t.hueCenter + t.maneSpread * 2) % 360, t.maneSat, t.maneLit);
      mane.style.background = 'linear-gradient(90deg, ' + m0 + ', ' + m1 + ', ' + m2 + ')';
      btn.appendChild(mane);
      btn.addEventListener('click', () => {
        USC.state.selectedTheme = i;
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        // Theme switch sparkle on preview
        triggerPreviewSparkle();
      });
      pickerDiv.appendChild(btn);
    });
  }

  // ── Mode Toggle ──────────────────────────────────────────────────
  function initModeToggle() {
    const classicBtn = document.getElementById('modeClassic');
    const storyBtn = document.getElementById('modeStory');
    const hintText = document.getElementById('hintText');

    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // Set initial hint text
    hintText.innerHTML = touch
      ? 'Tap the arrows to move &middot; Hold \u25B2 to fly<br>Catch stars in 60 seconds &middot; Dodge the comets!'
      : 'Arrow keys or A/D to move &middot; Up arrow or W to fly<br>Catch stars in 60 seconds &middot; Dodge the comets!';

    classicBtn.addEventListener('click', () => {
      USC.state.gameMode = 'classic';
      classicBtn.classList.add('active');
      storyBtn.classList.remove('active');
      hintText.innerHTML = touch
        ? 'Tap the arrows to move &middot; Hold \u25B2 to fly<br>Catch stars in 60 seconds &middot; Dodge the comets!'
        : 'Arrow keys or A/D to move &middot; Up arrow or W to fly<br>Catch stars in 60 seconds &middot; Dodge the comets!';
    });
    storyBtn.addEventListener('click', () => {
      USC.state.gameMode = 'story';
      storyBtn.classList.add('active');
      classicBtn.classList.remove('active');
      hintText.innerHTML = touch
        ? 'Help your unicorn fix the rainbow!<br>Tap arrows to move &middot; Hold \u25B2 to fly &middot; 5 levels!'
        : 'Help your unicorn fix the rainbow!<br>Arrow keys to move &middot; Up arrow to fly &middot; 5 levels!';
    });
  }

  // ── Preview Canvas ───────────────────────────────────────────────
  let previewRunning = true;
  let previewFrame = 0;
  let previewSparkles = [];

  function triggerPreviewSparkle() {
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 / 10) * i;
      previewSparkles.push({
        x: 60, y: 60,
        vx: Math.cos(angle) * (2 + Math.random() * 2),
        vy: Math.sin(angle) * (2 + Math.random() * 2),
        life: 15 + Math.random() * 8,
        size: 2 + Math.random() * 2,
        color: ['#ffdd66','#ff88cc','#88aaff','#66ffaa'][Math.floor(Math.random() * 4)],
      });
    }
  }

  function drawPreviewUnicorn() {
    if (!previewRunning) return;

    const previewCanvas = document.getElementById('preview');
    if (!previewCanvas) return;
    const pctx = previewCanvas.getContext('2d');

    const baseTheme = THEMES[USC.state.selectedTheme];
    const theme = USC.renderer.getAnimatedTheme(baseTheme, previewFrame);
    pctx.clearRect(0, 0, 120, 120);

    const bobY = Math.sin(previewFrame * 0.04) * 2;
    const bx = 30, by = 14 + bobY;
    const pf = previewFrame;

    // ── Tail (behind body) ─────────────────────────────────────
    for (let i = 0; i < 4; i++) {
      pctx.strokeStyle = theme.mane[i % 3];
      pctx.lineWidth = 6 - i * 0.6;
      pctx.lineCap = 'round';
      pctx.beginPath();
      const w = Math.sin(pf * 0.06 + i * 0.8) * 6;
      const w2 = Math.sin(pf * 0.04 + i * 0.6) * 4;
      pctx.moveTo(bx + 6, by + 44);
      pctx.bezierCurveTo(
        bx - 6 + w, by + 38 + i * 4,
        bx - 16 + w2, by + 28 + i * 6,
        bx - 20 + w * 1.2, by + 20 + i * 7
      );
      pctx.stroke();
    }

    // ── Back legs ──────────────────────────────────────────────
    pctx.fillStyle = theme.bodyDark;
    pctx.beginPath();
    pctx.roundRect(bx + 14, by + 64, 10, 20, 4);
    pctx.fill();
    pctx.beginPath();
    pctx.roundRect(bx + 46, by + 64, 10, 20, 4);
    pctx.fill();
    pctx.fillStyle = theme.hooves;
    pctx.beginPath();
    pctx.ellipse(bx + 19, by + 82, 7, 3.5, 0, 0, Math.PI * 2);
    pctx.fill();
    pctx.beginPath();
    pctx.ellipse(bx + 51, by + 82, 7, 3.5, 0, 0, Math.PI * 2);
    pctx.fill();

    // ── Body ───────────────────────────────────────────────────
    const breathe = Math.sin(pf * 0.04) * 1;
    pctx.fillStyle = theme.body;
    pctx.beginPath();
    pctx.ellipse(bx + 40, by + 50 + breathe, 32, 22, 0, 0, Math.PI * 2);
    pctx.fill();
    // Belly highlight
    pctx.fillStyle = 'rgba(255,255,255,0.12)';
    pctx.beginPath();
    pctx.ellipse(bx + 38, by + 54 + breathe, 18, 12, 0.1, 0, Math.PI * 2);
    pctx.fill();

    // ── Front legs ─────────────────────────────────────────────
    pctx.fillStyle = theme.bodyDark;
    pctx.beginPath();
    pctx.roundRect(bx + 28, by + 64, 10, 20, 4);
    pctx.fill();
    pctx.beginPath();
    pctx.roundRect(bx + 56, by + 62, 10, 20, 4);
    pctx.fill();
    pctx.fillStyle = theme.hooves;
    pctx.beginPath();
    pctx.ellipse(bx + 33, by + 82, 7, 3.5, 0, 0, Math.PI * 2);
    pctx.fill();
    pctx.beginPath();
    pctx.ellipse(bx + 61, by + 80, 7, 3.5, 0, 0, Math.PI * 2);
    pctx.fill();

    // ── Neck ───────────────────────────────────────────────────
    pctx.fillStyle = theme.body;
    pctx.beginPath();
    pctx.moveTo(bx + 54, by + 32);
    pctx.quadraticCurveTo(bx + 64, by + 38, bx + 60, by + 48);
    pctx.quadraticCurveTo(bx + 52, by + 42, bx + 50, by + 34);
    pctx.closePath();
    pctx.fill();

    // ── Head ───────────────────────────────────────────────────
    pctx.fillStyle = theme.body;
    pctx.beginPath();
    pctx.ellipse(bx + 64, by + 28, 18, 16, -0.15, 0, Math.PI * 2);
    pctx.fill();
    // Snout
    pctx.beginPath();
    pctx.ellipse(bx + 74, by + 33, 8, 7, 0.2, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = 'rgba(255,255,255,0.12)';
    pctx.beginPath();
    pctx.ellipse(bx + 74, by + 32, 6, 5, 0.2, 0, Math.PI * 2);
    pctx.fill();
    // Nostril
    pctx.fillStyle = theme.bodyDark;
    pctx.beginPath();
    pctx.ellipse(bx + 78, by + 34, 1.8, 1.2, 0, 0, Math.PI * 2);
    pctx.fill();
    // Smile
    pctx.strokeStyle = theme.bodyDark;
    pctx.lineWidth = 1.4;
    pctx.beginPath();
    pctx.arc(bx + 74, by + 36, 4, Math.PI * 0.1, Math.PI * 0.65);
    pctx.stroke();

    // ── Ears ───────────────────────────────────────────────────
    pctx.fillStyle = theme.body;
    pctx.beginPath();
    pctx.moveTo(bx + 56, by + 16);
    pctx.quadraticCurveTo(bx + 53, by + 4, bx + 58, by + 6);
    pctx.quadraticCurveTo(bx + 62, by + 8, bx + 60, by + 18);
    pctx.closePath();
    pctx.fill();
    pctx.beginPath();
    pctx.moveTo(bx + 66, by + 14);
    pctx.quadraticCurveTo(bx + 68, by + 2, bx + 73, by + 5);
    pctx.quadraticCurveTo(bx + 75, by + 9, bx + 71, by + 16);
    pctx.closePath();
    pctx.fill();

    // ── Horn ───────────────────────────────────────────────────
    const hornBX = bx + 64, hornBY = by + 12;
    const hornTX = bx + 66, hornTY = by - 8;
    pctx.beginPath();
    pctx.moveTo(hornBX - 3.5, hornBY);
    pctx.quadraticCurveTo(hornTX - 1, hornTY + 5, hornTX, hornTY);
    pctx.quadraticCurveTo(hornTX + 1, hornTY + 5, hornBX + 4.5, hornBY);
    pctx.closePath();
    const hg = pctx.createLinearGradient(hornBX, hornTY, hornBX, hornBY);
    hg.addColorStop(0, '#fff8cc');
    hg.addColorStop(0.4, '#ffdd44');
    hg.addColorStop(1, '#ffaa55');
    pctx.fillStyle = hg;
    pctx.fill();
    // Spiral
    pctx.strokeStyle = 'rgba(255,255,255,0.5)';
    pctx.lineWidth = 0.9;
    for (let i = 0; i < 4; i++) {
      const t = 0.15 + i * 0.2;
      const hx = hornBX + (hornTX - hornBX) * t;
      const hy = hornBY + (hornTY - hornBY) * t;
      const w = 3.5 * (1 - t) + 0.5;
      pctx.beginPath();
      pctx.moveTo(hx - w, hy);
      pctx.lineTo(hx + w, hy + 1.5);
      pctx.stroke();
    }
    // Horn sparkle
    const spa = 0.4 + 0.6 * Math.abs(Math.sin(pf * 0.08));
    pctx.globalAlpha = spa;
    pctx.fillStyle = '#fff';
    pctx.beginPath();
    pctx.moveTo(hornTX, hornTY - 4);
    pctx.lineTo(hornTX + 1.5, hornTY - 1);
    pctx.lineTo(hornTX, hornTY + 2);
    pctx.lineTo(hornTX - 1.5, hornTY - 1);
    pctx.closePath();
    pctx.fill();
    pctx.globalAlpha = 1;

    // ── Eye ────────────────────────────────────────────────────
    const eyeX = bx + 68, eyeY = by + 26;
    pctx.fillStyle = '#fff';
    pctx.beginPath();
    pctx.ellipse(eyeX, eyeY, 5.5, 6, 0, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#3a1a55';
    pctx.beginPath();
    pctx.arc(eyeX + 0.5, eyeY + 0.3, 3.5, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#1a0a2a';
    pctx.beginPath();
    pctx.arc(eyeX + 0.5, eyeY + 0.5, 1.8, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#fff';
    pctx.beginPath();
    pctx.arc(eyeX + 2, eyeY - 1.5, 1.5, 0, Math.PI * 2);
    pctx.fill();
    pctx.beginPath();
    pctx.arc(eyeX - 0.5, eyeY + 1.2, 0.7, 0, Math.PI * 2);
    pctx.fill();
    // Lash
    pctx.strokeStyle = '#3a1a55';
    pctx.lineWidth = 1.3;
    pctx.beginPath();
    pctx.moveTo(eyeX + 5, eyeY - 2);
    pctx.lineTo(eyeX + 7.5, eyeY - 5);
    pctx.stroke();

    // ── Mane ───────────────────────────────────────────────────
    for (let i = 0; i < 4; i++) {
      pctx.strokeStyle = theme.mane[i % 3];
      pctx.lineWidth = 7 - i;
      pctx.lineCap = 'round';
      pctx.beginPath();
      const w = Math.sin(pf * 0.04 + i * 0.7) * 5;
      pctx.moveTo(bx + 58 - i * 5, by + 14);
      pctx.bezierCurveTo(
        bx + 52 - i * 6 + w * 0.5, by + 24 + i * 3,
        bx + 46 - i * 5 + w, by + 36 + i * 3,
        bx + 48 - i * 6 + w * 0.8, by + 48 + i * 2
      );
      pctx.stroke();
    }

    // Preview sparkles
    for (let i = previewSparkles.length - 1; i >= 0; i--) {
      const s = previewSparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.1;
      s.life--;
      if (s.life <= 0) { previewSparkles.splice(i, 1); continue; }
      pctx.globalAlpha = s.life / 20;
      pctx.fillStyle = s.color;
      pctx.beginPath();
      pctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      pctx.fill();
    }
    pctx.globalAlpha = 1;

    previewFrame++;
    requestAnimationFrame(drawPreviewUnicorn);
  }

  function stopPreview() {
    previewRunning = false;
  }

  function startPreview() {
    if (!previewRunning) {
      previewRunning = true;
      drawPreviewUnicorn();
    }
  }

  // ── HUD ──────────────────────────────────────────────────────────
  let timerPulse = 0;

  function drawHUD(ctx, frameCount) {
    const s = USC.state;

    // Name (offset right to leave room for home button)
    const nameX = USC.isTouchDevice ? 50 : 16;
    ctx.fillStyle = '#ddbbff';
    ctx.font = 'bold 16px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(s.unicornName, nameX, 30);

    let hudY = 50;
    if (s.magnetActive > 0) {
      ctx.fillStyle = '#66ccff';
      ctx.font = '13px -apple-system, sans-serif';
      ctx.fillText('\u{1F9F2} ' + Math.ceil(s.magnetActive / 60) + 's', nameX, hudY);
      hudY += 18;
    }
    if (s.speedBoostActive > 0) {
      ctx.fillStyle = '#ffcc44';
      ctx.font = '13px -apple-system, sans-serif';
      ctx.fillText('\u26A1 ' + Math.ceil(s.speedBoostActive / 60) + 's', nameX, hudY);
    }

    if (s.gameMode === 'story') {
      const lvl = USC.levels.STORY_LEVELS[s.storyLevel];
      // Level title
      ctx.fillStyle = lvl.starColor;
      ctx.font = 'bold 14px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Level ' + (s.storyLevel + 1) + ': ' + lvl.title, 300, 52);

      // Stars caught / target
      ctx.fillStyle = '#ffdd66';
      ctx.font = 'bold 22px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('\u2605 ' + s.storyStarsCaught + ' / ' + lvl.target, 584, 30);

      // Timer
      drawTimer(ctx, s.timeLeft, frameCount);

      // Progress bar
      const barW = 200, barH = 8;
      const barX = (600 - barW) / 2, barY = 58;
      ctx.fillStyle = '#222244';
      ctx.fillRect(barX, barY, barW, barH);
      const fill = Math.min(1, s.storyStarsCaught / lvl.target);
      ctx.fillStyle = lvl.starColor;
      ctx.fillRect(barX, barY, barW * fill, barH);
      ctx.strokeStyle = '#444466';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);
    } else {
      ctx.fillStyle = '#ffdd66';
      ctx.font = 'bold 22px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('\u2605 ' + s.score, 584, 30);

      ctx.fillStyle = '#9988aa';
      ctx.font = '14px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Best: ' + s.highScore, 584, 50);

      drawTimer(ctx, s.timeLeft, frameCount);
    }
  }

  function drawTimer(ctx, timeLeft, frameCount) {
    const seconds = Math.ceil(timeLeft);
    ctx.textAlign = 'center';

    if (timeLeft <= 10) {
      // Pulse effect
      timerPulse += 0.1;
      const pulseScale = 1 + Math.sin(timerPulse * 2) * 0.08;
      ctx.save();
      ctx.translate(300, 30);
      ctx.scale(pulseScale, pulseScale);
      ctx.font = 'bold 20px -apple-system, sans-serif';
      ctx.fillStyle = '#ff6666';
      ctx.fillText(seconds + 's', 0, 0);
      ctx.restore();
    } else {
      timerPulse = 0;
      ctx.font = 'bold 20px -apple-system, sans-serif';
      ctx.fillStyle = '#aaccff';
      ctx.fillText(seconds + 's', 300, 30);
    }
  }

  // ── Rainbow Progress (in-game corner) ────────────────────────────
  function drawRainbowProgress(ctx, frameCount) {
    const bands = USC.state.rainbowBands;
    if (bands.length === 0) return;

    for (let i = 0; i < bands.length; i++) {
      const isLast = i === bands.length - 1;
      const scale = isLast ? USC.renderer.getRainbowBandAnimProgress() : 1;

      ctx.save();
      ctx.strokeStyle = bands[i];
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.6;
      if (isLast && scale !== 1) {
        ctx.translate(570, 80);
        ctx.scale(scale, scale);
        ctx.translate(-570, -80);
      }
      ctx.beginPath();
      ctx.arc(570, 80, 14 + (bands.length - 1 - i) * 5, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // ── Game Over Screen ─────────────────────────────────────────────
  function drawGameOver(ctx, frameCount) {
    const s = USC.state;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, 600, 700);

    if (s.gameMode === 'story') {
      // Draw mini Grumbles with encouragement
      USC.story.drawGrumbles(ctx, 300, 260, 'embarrassed', frameCount);

      const retryMsgs = USC.dialogue.retry;
      const msg = retryMsgs[Math.floor(frameCount / 300) % retryMsgs.length]
        .replace(/\{NAME\}/g, s.unicornName);

      ctx.fillStyle = '#fff';
      ctx.font = '20px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(msg, 300, 340);

      const lvl = USC.levels.STORY_LEVELS[s.storyLevel];
      ctx.fillStyle = '#aaccff';
      ctx.font = '18px -apple-system, sans-serif';
      ctx.fillText('You got ' + s.storyStarsCaught + ' of ' + lvl.target + ' stars', 300, 375);

      ctx.fillStyle = '#ffdd66';
      ctx.font = '16px -apple-system, sans-serif';
      ctx.fillText('Press Space to try again!', 300, 420);
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 42px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("Time's Up!", 300, 300);

      ctx.fillStyle = '#ffdd66';
      ctx.font = '28px -apple-system, sans-serif';
      ctx.fillText(s.unicornName + ' caught ' + s.score + ' star' + (s.score !== 1 ? 's' : '') + '!', 300, 350);

      if (s.score >= s.highScore && s.score > 0) {
        ctx.fillStyle = '#ff88ff';
        ctx.font = 'bold 20px -apple-system, sans-serif';
        ctx.fillText('New High Score!', 300, 385);
      }

      ctx.fillStyle = '#aaaacc';
      ctx.font = '18px -apple-system, sans-serif';
      ctx.fillText('Press Space or Enter to play again', 300, 425);
    }
  }

  USC.ui = {
    buildColorPicker, initModeToggle,
    drawPreviewUnicorn, stopPreview, startPreview,
    drawHUD, drawRainbowProgress, drawGameOver,
    THEMES,
  };
})();
