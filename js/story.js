// ── Story Scene System: Dialogue, Characters, Transitions ──────────
(function() {

  // ── Scene State ──────────────────────────────────────────────────
  let currentDialogue = null;
  let lineIndex = 0;
  let bubbleAnim = 0;
  let waitingForInput = false;
  let sceneComplete = false;
  let sceneFrameCount = 0;

  // Transition
  let transition = { active: false, alpha: 0, direction: 'none', callback: null };

  // Encouragement bubble (Level 5 mid-gameplay)
  let encourageBubble = { text: '', life: 0 };

  // ── Start / Advance Scene ────────────────────────────────────────
  function startScene(dialogueArray) {
    currentDialogue = dialogueArray;
    lineIndex = 0;
    bubbleAnim = 0;
    waitingForInput = false;
    sceneComplete = false;
    sceneFrameCount = 0;
  }

  function advanceLine() {
    if (!currentDialogue) return;
    if (!waitingForInput) return;

    USC.audio.sfxDialogueAdvance();
    lineIndex++;
    bubbleAnim = 0;
    waitingForInput = false;

    if (lineIndex >= currentDialogue.length) {
      sceneComplete = true;
    }
  }

  function isSceneComplete() {
    return sceneComplete;
  }

  // ── Transition System ────────────────────────────────────────────
  function startTransition(direction, callback) {
    transition = { active: true, alpha: direction === 'out' ? 0 : 1, direction, callback };
  }

  function updateTransition() {
    if (!transition.active) return false;
    if (transition.direction === 'out') {
      transition.alpha += 0.04;
      if (transition.alpha >= 1) {
        transition.alpha = 1;
        if (transition.callback) {
          transition.callback();
          transition.callback = null;
        }
        transition.direction = 'in';
      }
    } else if (transition.direction === 'in') {
      transition.alpha -= 0.04;
      if (transition.alpha <= 0) {
        transition.alpha = 0;
        transition.active = false;
      }
    }
    return transition.active;
  }

  function drawTransition(ctx) {
    if (!transition.active && transition.alpha <= 0) return;
    ctx.fillStyle = 'rgba(0,0,0,' + transition.alpha + ')';
    ctx.fillRect(0, 0, 600, 700);
  }

  function isTransitioning() {
    return transition.active;
  }

  // ── Draw Grumbles (Cloud Character) ──────────────────────────────
  function drawGrumbles(ctx, x, y, expression, frame) {
    // Idle animation
    const bobY = y + Math.sin(frame * 0.03) * 3;
    const driftX = x + Math.sin(frame * 0.015) * 1;

    // Puff animation: one ellipse briefly grows
    const puffCycle = frame % 180;
    const puffScale = puffCycle < 20 ? 1 + Math.sin(puffCycle / 20 * Math.PI) * 0.08 : 1;

    ctx.save();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(driftX, bobY + 42, 35, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main body
    ctx.fillStyle = '#dde8f0';
    ctx.beginPath();
    ctx.ellipse(driftX, bobY, 40, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left puff
    ctx.fillStyle = '#ccdde8';
    ctx.beginPath();
    ctx.ellipse(driftX - 28, bobY + 5, 22 * puffScale, 18 * puffScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Right puff
    ctx.fillStyle = '#ccdde8';
    ctx.beginPath();
    ctx.ellipse(driftX + 28, bobY + 5, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top puff
    ctx.fillStyle = '#e8f0f8';
    ctx.beginPath();
    ctx.ellipse(driftX + 5, bobY - 16, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Face
    drawGrumblesFace(ctx, driftX, bobY, expression, frame);

    ctx.restore();
  }

  function drawGrumblesFace(ctx, x, y, expression, frame) {
    // Eyes
    if (expression === 'happy') {
      // Happy squint arcs
      ctx.strokeStyle = '#445566';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x - 12, y - 2, 5, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 12, y - 2, 5, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (expression === 'surprised') {
      // Wide eyes
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x - 12, y - 2, 6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - 10, y - 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x + 12, y - 2, 6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + 14, y - 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'embarrassed') {
      // Looking down
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x - 12, y, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - 11, y + 1, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x + 12, y, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + 13, y + 1, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Blush
      ctx.fillStyle = 'rgba(255,150,150,0.35)';
      ctx.beginPath();
      ctx.ellipse(x - 20, y + 8, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + 20, y + 8, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Normal eyes
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x - 12, y - 2, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - 10, y - 3, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x + 12, y - 2, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + 14, y - 3, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyebrows
    if (expression === 'surprised') {
      ctx.strokeStyle = '#445566';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x - 12, y - 12, 7, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 12, y - 12, 7, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    }

    // Mouth
    if (expression === 'happy') {
      // Big smile
      ctx.strokeStyle = '#445566';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y + 8, 10, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    } else if (expression === 'surprised') {
      // O mouth
      ctx.fillStyle = '#445566';
      ctx.beginPath();
      ctx.ellipse(x, y + 10, 5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'embarrassed') {
      // Wavy mouth
      ctx.strokeStyle = '#445566';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 10);
      ctx.quadraticCurveTo(x - 4, y + 7, x, y + 10);
      ctx.quadraticCurveTo(x + 4, y + 13, x + 8, y + 10);
      ctx.stroke();
    } else {
      // Slight smile
      ctx.strokeStyle = '#445566';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y + 6, 7, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }

  // ── Draw Grumbles Crying (rain tears for celebration) ────────────
  let grumblesTears = [];
  function initGrumblesTears() {
    grumblesTears = [];
  }

  function updateGrumblesTears(x, y) {
    // Spawn new tears
    if (Math.random() < 0.15) {
      grumblesTears.push({
        x: x - 10 + Math.random() * 4,
        y: y + 2,
        speed: 1.5 + Math.random(),
        size: 1.5 + Math.random(),
      });
    }
    if (Math.random() < 0.15) {
      grumblesTears.push({
        x: x + 10 + Math.random() * 4,
        y: y + 2,
        speed: 1.5 + Math.random(),
        size: 1.5 + Math.random(),
      });
    }
    // Update
    for (let i = grumblesTears.length - 1; i >= 0; i--) {
      grumblesTears[i].y += grumblesTears[i].speed;
      if (grumblesTears[i].y > y + 50) grumblesTears.splice(i, 1);
    }
  }

  function drawGrumblesTears(ctx) {
    ctx.fillStyle = '#88bbee';
    for (const t of grumblesTears) {
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ── Draw Scene Unicorn (larger, for story screens) ───────────────
  function drawSceneUnicorn(ctx, x, y, expression, frame) {
    const baseTheme = USC.THEMES[USC.state.selectedTheme];
    const theme = USC.renderer.getAnimatedTheme(baseTheme, frame);

    // Idle animation
    const swayX = x + Math.sin(frame * 0.02) * 2;
    const bobY = y + Math.sin(frame * 0.04) * 1.5;

    ctx.save();
    ctx.translate(swayX, bobY);

    // Scale up 1.4x
    ctx.scale(1.4, 1.4);
    // Draw unicorn centered at 0,0 (offset -30, -32 to center the ~60x64 sprite)
    USC.renderer.drawUnicorn(ctx, -30, -32, frame, {}, theme, 0, 0, 0, expression);

    ctx.restore();
  }

  // ── Narration Box (Stardew Valley-style frame below characters) ──
  function drawNarrationBox(ctx, text, animProgress) {
    if (animProgress <= 0) return;

    const name = USC.state.unicornName || 'Unicorn';
    const displayText = text.replace(/\{NAME\}/g, name);

    ctx.font = 'italic 18px -apple-system, sans-serif';
    const maxWidth = 440;
    const words = displayText.split(' ');
    const lines = [];
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      if (ctx.measureText(testLine).width > maxWidth) {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    const lineHeight = 26;
    const padding = 18;
    const boxW = 480;
    const boxH = lines.length * lineHeight + padding * 2;
    const boxX = (600 - boxW) / 2;
    const boxY = 550;

    const alpha = Math.min(1, animProgress * 2.5);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Outer border
    ctx.fillStyle = '#3a2a4a';
    ctx.beginPath();
    ctx.roundRect(boxX - 3, boxY - 3, boxW + 6, boxH + 6, 8);
    ctx.fill();

    // Inner background
    ctx.fillStyle = 'rgba(10, 8, 20, 0.93)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 6);
    ctx.fill();

    // Decorative inner border
    ctx.strokeStyle = '#665588';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(boxX + 5, boxY + 5, boxW - 10, boxH - 10, 4);
    ctx.stroke();

    // Corner flourishes (small diamonds)
    ctx.fillStyle = '#665588';
    const corners = [[boxX + 10, boxY + 10], [boxX + boxW - 10, boxY + 10],
                     [boxX + 10, boxY + boxH - 10], [boxX + boxW - 10, boxY + boxH - 10]];
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 3);
      ctx.lineTo(cx + 3, cy);
      ctx.lineTo(cx, cy + 3);
      ctx.lineTo(cx - 3, cy);
      ctx.closePath();
      ctx.fill();
    }

    // Text
    ctx.fillStyle = '#ddd8ee';
    ctx.font = 'italic 18px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 300, boxY + padding + 18 + i * lineHeight);
    }

    ctx.restore();
  }

  // ── Speech Bubble ────────────────────────────────────────────────
  function drawSpeechBubble(ctx, x, y, text, speaker, pointerX, pointerY, animProgress) {
    if (animProgress <= 0) return;

    const name = USC.state.unicornName || 'Unicorn';
    const displayText = text.replace(/\{NAME\}/g, name);

    // Measure text for bubble sizing
    ctx.font = '17px -apple-system, sans-serif';
    const maxWidth = 260;
    const words = displayText.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      if (ctx.measureText(testLine).width > maxWidth) {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    const lineHeight = 24;
    const padding = 16;
    const bubbleW = Math.min(maxWidth + padding * 2, 300);
    const bubbleH = lines.length * lineHeight + padding * 2;

    // Clamp bubble position to stay within 600x700 canvas
    const margin = 12;
    x = Math.max(bubbleW / 2 + margin, Math.min(600 - bubbleW / 2 - margin, x));
    y = Math.max(bubbleH / 2 + margin, Math.min(700 - bubbleH / 2 - margin, y));

    // Overshoot bounce easing
    let scale;
    if (animProgress < 1) {
      const t = animProgress;
      scale = t < 0.7
        ? t / 0.7 * 1.08
        : 1.08 - (t - 0.7) / 0.3 * 0.08;
    } else {
      scale = 1;
    }

    const alpha = Math.min(1, animProgress * 2);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Bubble background
    const borderColor = speaker === 'grumbles' ? '#8899aa' : '#9977cc';
    ctx.fillStyle = 'rgba(10, 10, 30, 0.92)';
    ctx.beginPath();
    ctx.roundRect(-bubbleW / 2, -bubbleH / 2, bubbleW, bubbleH, 14);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Pointer triangle
    const pDirX = pointerX > x ? 1 : -1;
    const pBaseX = pDirX * 15;
    const pTipX = pDirX * 30;
    ctx.fillStyle = 'rgba(10, 10, 30, 0.92)';
    ctx.beginPath();
    ctx.moveTo(pBaseX - 8, bubbleH / 2);
    ctx.lineTo(pTipX, bubbleH / 2 + 16);
    ctx.lineTo(pBaseX + 8, bubbleH / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pBaseX - 8, bubbleH / 2);
    ctx.lineTo(pTipX, bubbleH / 2 + 16);
    ctx.lineTo(pBaseX + 8, bubbleH / 2);
    ctx.stroke();
    // Cover pointer border overlap with fill
    ctx.fillStyle = 'rgba(10, 10, 30, 0.92)';
    ctx.fillRect(pBaseX - 9, bubbleH / 2 - 2, 18, 4);

    // Text
    ctx.fillStyle = '#e8e8ff';
    ctx.font = '17px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < lines.length; i++) {
      const ly = -bubbleH / 2 + padding + 14 + i * lineHeight;
      // Check for shout (ALL CAPS and long)
      const isShout = lines[i] === lines[i].toUpperCase() && lines[i].length > 3 && /[A-Z]/.test(lines[i]);
      if (isShout) {
        ctx.fillStyle = '#ffdd66';
        ctx.font = 'bold 18px -apple-system, sans-serif';
      } else {
        ctx.fillStyle = '#e8e8ff';
        ctx.font = '17px -apple-system, sans-serif';
      }
      ctx.fillText(lines[i], 0, ly);
    }

    ctx.restore();
  }

  // ── Update Scene ─────────────────────────────────────────────────
  function updateScene() {
    sceneFrameCount++;

    if (sceneComplete) return;
    if (!currentDialogue || lineIndex >= currentDialogue.length) {
      sceneComplete = true;
      return;
    }

    if (!waitingForInput) {
      bubbleAnim += 0.06;
      if (bubbleAnim >= 1) {
        bubbleAnim = 1;
        waitingForInput = true;
      }
    }
  }

  // ── Draw Scene ───────────────────────────────────────────────────
  function drawScene(ctx, levelIndex) {
    const frame = sceneFrameCount;

    // Level background (dimmed)
    if (levelIndex >= 0) {
      USC.renderer.drawLevelBackground(ctx, levelIndex, frame);
    } else {
      USC.renderer.drawClassicBackground(ctx, frame);
    }
    // Dim overlay
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, 600, 700);

    // Rainbow progress arcs
    const bands = USC.state.rainbowBands;
    if (bands.length > 0) {
      const cx = 300, cy = 55;
      for (let i = 0; i < bands.length; i++) {
        ctx.strokeStyle = bands[i];
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 40 + (bands.length - 1 - i) * 10, Math.PI, 0);
        ctx.stroke();
      }
    }

    // Characters
    const unicornX = 130;
    const unicornY = 480;
    const grumblesX = 470;
    const grumblesY = 440;

    // Determine current line
    const line = currentDialogue && lineIndex < currentDialogue.length ? currentDialogue[lineIndex] : null;
    const unicornExpression = line && line.speaker === 'unicorn' ? line.expression : 'normal';
    const grumblesExpression = line && line.speaker === 'grumbles' ? line.expression : 'normal';

    drawSceneUnicorn(ctx, unicornX, unicornY, unicornExpression, frame);
    drawGrumbles(ctx, grumblesX, grumblesY, grumblesExpression, frame);

    // Speech bubble or narration box
    if (line && bubbleAnim > 0) {
      if (line.speaker === 'narrator') {
        drawNarrationBox(ctx, line.text, bubbleAnim);
      } else {
        let bubbleX, bubbleY, pointerX, pointerY;
        if (line.speaker === 'grumbles') {
          bubbleX = grumblesX;
          bubbleY = grumblesY - 100;
          pointerX = grumblesX;
          pointerY = grumblesY;
        } else {
          bubbleX = unicornX + 40;
          bubbleY = unicornY - 120;
          pointerX = unicornX;
          pointerY = unicornY;
        }
        drawSpeechBubble(ctx, bubbleX, bubbleY, line.text, line.speaker, pointerX, pointerY, bubbleAnim);
      }
    }

    // "Tap to continue" prompt
    if (waitingForInput) {
      const promptAlpha = 0.5 + 0.5 * Math.sin(frame * 0.06);
      ctx.globalAlpha = promptAlpha;
      ctx.fillStyle = '#aaaacc';
      ctx.font = '15px -apple-system, sans-serif';
      ctx.textAlign = 'center';

      // Bouncing arrow
      const arrowBounce = Math.sin(frame * 0.08) * 3;
      ctx.fillText('\u25BC', 300, 650 + arrowBounce);
      ctx.fillText('Tap or press Space', 300, 670 + arrowBounce);
      ctx.globalAlpha = 1;
    }

    // Transition overlay
    drawTransition(ctx);
  }

  // ── Encouragement Bubble (Level 5 mid-gameplay) ──────────────────
  function showEncouragementBubble(text) {
    const name = USC.state.unicornName || 'Unicorn';
    encourageBubble = { text: text.replace(/\{NAME\}/g, name), life: 180 };
    USC.audio.sfxGrumblesEncourage();
  }

  function updateEncouragementBubble() {
    if (encourageBubble.life > 0) encourageBubble.life--;
  }

  function drawEncouragementBubble(ctx, frameCount) {
    if (encourageBubble.life <= 0) return;

    const alpha = encourageBubble.life > 20 ? 1 : encourageBubble.life / 20;
    ctx.save();
    ctx.globalAlpha = alpha;

    const bx = 480, by = 75;

    // Mini Grumbles
    ctx.fillStyle = '#dde8f0';
    ctx.beginPath();
    ctx.ellipse(bx + 65, by, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ccdde8';
    ctx.beginPath();
    ctx.ellipse(bx + 55, by + 2, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + 75, by + 2, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Mini happy eyes
    ctx.strokeStyle = '#445566';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx + 62, by - 1, 2, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 68, by - 1, 2, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();

    // Bubble
    ctx.fillStyle = 'rgba(10,10,30,0.88)';
    ctx.beginPath();
    ctx.roundRect(bx - 80, by - 18, 140, 36, 10);
    ctx.fill();
    ctx.strokeStyle = '#8899aa';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffdd66';
    ctx.font = 'bold 14px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(encourageBubble.text, bx - 10, by + 5);

    ctx.restore();
  }

  // ── Celebration / Ending Scene ───────────────────────────────────
  let celebrationState = null;

  function startCelebration() {
    celebrationState = {
      phase: 'rainbow',  // 'rainbow' -> 'dialogue'
      rainbowProgress: 0,
      dialogueStarted: false,
    };
    USC.renderer.initConfetti();
    initGrumblesTears();
    // Start ending dialogue
    startScene(USC.dialogue.ending);
  }

  function updateCelebration() {
    if (!celebrationState) return;

    sceneFrameCount++;
    USC.renderer.updateConfetti();

    const grumblesY = 460;
    updateGrumblesTears(470, grumblesY);

    if (celebrationState.phase === 'rainbow') {
      celebrationState.rainbowProgress += 0.008;
      if (celebrationState.rainbowProgress >= 1) {
        celebrationState.phase = 'dialogue';
      }
    } else {
      // Update dialogue
      if (!celebrationState.dialogueStarted) {
        celebrationState.dialogueStarted = true;
      }
      if (!sceneComplete) {
        if (!waitingForInput) {
          bubbleAnim += 0.06;
          if (bubbleAnim >= 1) {
            bubbleAnim = 1;
            waitingForInput = true;
          }
        }
      }
    }
  }

  function drawCelebration(ctx) {
    if (!celebrationState) return;
    const frame = sceneFrameCount;

    // Background
    USC.renderer.drawLevelBackground(ctx, 4, frame);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, 600, 700);

    // Full-width rainbow arc (builds up)
    const allColors = ['#ff4466','#ffaa22','#44dd66','#4488ff','#aa44ff'];
    const cx = 300, cy = 200;
    const numBands = Math.floor(celebrationState.rainbowProgress * allColors.length);
    const partialProgress = (celebrationState.rainbowProgress * allColors.length) % 1;

    for (let i = 0; i <= numBands && i < allColors.length; i++) {
      const bandAlpha = i < numBands ? 1 : partialProgress;
      ctx.globalAlpha = (0.7 + 0.3 * Math.sin(frame * 0.03 + i)) * bandAlpha;
      ctx.strokeStyle = allColors[i];
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 120 + (allColors.length - 1 - i) * 18, Math.PI, 0);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Sparkles around rainbow
    if (celebrationState.rainbowProgress > 0.5) {
      for (let i = 0; i < 10; i++) {
        const angle = Math.PI + (i / 10) * Math.PI;
        const r = 210 + Math.sin(frame * 0.05 + i * 2) * 15;
        const sx = cx + Math.cos(angle) * r;
        const sy = cy + Math.sin(angle) * r;
        const sparkAlpha = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.08 + i));
        ctx.globalAlpha = sparkAlpha;
        USC.renderer.drawStarShape(ctx, sx, sy, 6, frame * 0.05 + i, '#ffee88', null);
      }
      ctx.globalAlpha = 1;
    }

    // Confetti
    USC.renderer.drawConfetti(ctx);

    // Characters
    const unicornX = 130;
    const unicornY = 480;
    const grumblesX = 470;
    const grumblesY = 460;

    drawSceneUnicorn(ctx, unicornX, unicornY, 'happy', frame);
    drawGrumbles(ctx, grumblesX, grumblesY, 'happy', frame);
    drawGrumblesTears(ctx);

    // Dialogue (after rainbow builds)
    if (celebrationState.phase === 'dialogue') {
      const line = currentDialogue && lineIndex < currentDialogue.length ? currentDialogue[lineIndex] : null;
      if (line && bubbleAnim > 0) {
        if (line.speaker === 'narrator') {
          drawNarrationBox(ctx, line.text, bubbleAnim);
        } else {
          let bx, by, px, py;
          if (line.speaker === 'grumbles') {
            bx = grumblesX; by = grumblesY - 100; px = grumblesX; py = grumblesY;
          } else {
            bx = unicornX + 40; by = unicornY - 120; px = unicornX; py = unicornY;
          }
          drawSpeechBubble(ctx, bx, by, line.text, line.speaker, px, py, bubbleAnim);
        }
      }

      if (sceneComplete) {
        // THE END
        const endPulse = 0.7 + 0.3 * Math.sin(frame * 0.04);
        ctx.globalAlpha = endPulse;
        ctx.fillStyle = '#ffdd66';
        ctx.font = 'bold 32px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('THE END', 300, 620);
        ctx.globalAlpha = 1;

        // Go home prompt
        const pa = 0.5 + 0.5 * Math.sin(frame * 0.06);
        ctx.globalAlpha = pa;
        ctx.fillStyle = '#aaaacc';
        ctx.font = '14px -apple-system, sans-serif';
        ctx.fillText('Press Space to go home', 300, 680);
        ctx.globalAlpha = 1;
      } else if (waitingForInput) {
        const pa = 0.5 + 0.5 * Math.sin(frame * 0.06);
        ctx.globalAlpha = pa;
        ctx.fillStyle = '#aaaacc';
        ctx.font = '15px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        const arrowBounce = Math.sin(frame * 0.08) * 3;
        ctx.fillText('\u25BC', 300, 650 + arrowBounce);
        ctx.fillText('Tap or press Space', 300, 670 + arrowBounce);
        ctx.globalAlpha = 1;
      }
    } else {
      // "Building rainbow..." text during build phase
      const pa = 0.5 + 0.5 * Math.sin(frame * 0.06);
      ctx.globalAlpha = pa;
      ctx.fillStyle = '#ffdd66';
      ctx.font = 'bold 20px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('The rainbow is coming back!', 300, 360);
      ctx.globalAlpha = 1;
    }

    drawTransition(ctx);
  }

  function isCelebrationComplete() {
    return celebrationState && celebrationState.phase === 'dialogue' && sceneComplete;
  }

  USC.story = {
    startScene, advanceLine, isSceneComplete,
    updateScene, drawScene,
    startTransition, updateTransition, drawTransition, isTransitioning,
    drawGrumbles, drawSceneUnicorn,
    showEncouragementBubble, updateEncouragementBubble, drawEncouragementBubble,
    startCelebration, updateCelebration, drawCelebration, isCelebrationComplete,
    get celebrationState() { return celebrationState; },
    get sceneComplete() { return sceneComplete; },
    get waitingForInput() { return waitingForInput; },
  };
})();
