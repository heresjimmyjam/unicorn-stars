// ── Core Game Loop, Physics, Collision, State ──────────────────────
(function() {

  // ── State Initialization ─────────────────────────────────────────
  USC.state = {
    unicornName: 'Unicorn',
    selectedTheme: 0,
    gameMode: 'classic',
    gameOver: false,
    frameCount: 0,
    keys: {},
    loopRunning: false,
    lastTimestamp: 0,
    timeLeft: 60,
    score: 0,
    highScore: parseInt(localStorage.getItem('unicornHighScore')) || 0,

    stars: [],
    comets: [],
    shootingStars: [],
    shootingStarWarnings: [],
    powerUps: [],
    sparkles: [],
    trail: [],
    scorePopups: [],

    unicorn: { x: 270, y: 620, w: 60, h: 64, speed: 6, vy: 0, grounded: true },
    spawnRate: 60,
    starSpeed: 2.5,

    magnetActive: 0,
    speedBoostActive: 0,
    stunTimer: 0,

    storyLevel: 0,
    storyPhase: 'intro',
    storyStarsCaught: 0,
    storyCanAdvance: false,
    storyAdvanceTimer: 0,
    rainbowBands: [],

    screenShake: { frames: 0 },
    encouragementsShown: [],
  };

  USC.GROUND_Y = 680;
  USC.BASE_Y = 620;
  USC.GRAVITY = 0.5;
  USC.JUMP_FORCE = -9;
  USC.RAINBOW = ['#ff0000','#ff8800','#ffff00','#00cc44','#0088ff','#8800ff'];

  // ── DOM Refs ─────────────────────────────────────────────────────
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const nameScreen = document.getElementById('nameScreen');
  const nameInput = document.getElementById('unicornName');
  const startBtn = document.getElementById('startBtn');

  USC.canvas = canvas;
  USC.ctx = ctx;

  // ── Input ────────────────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    USC.state.keys[e.key] = true;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
  });
  document.addEventListener('keyup', e => { USC.state.keys[e.key] = false; });

  // Canvas click for dialogue (desktop)
  canvas.addEventListener('click', () => {
    handleCanvasTap();
  });

  function handleCanvasTap() {
    const s = USC.state;
    if (s.gameOver) {
      s.keys[' '] = true;
      setTimeout(() => { s.keys[' '] = false; }, 50);
      return;
    }
    if (s.gameMode === 'story') {
      if (s.storyPhase === 'intro' || s.storyPhase === 'complete') {
        USC.story.advanceLine();
      } else if (s.storyPhase === 'ending') {
        if (USC.story.isCelebrationComplete()) {
          goHome();
        } else {
          USC.story.advanceLine();
        }
      }
    }
  }

  // ── Touch Controls ──────────────────────────────────────────────
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  USC.isTouchDevice = isTouchDevice;

  // Track which touch buttons are currently pressed (for rendering)
  USC.state.touchActive = { left: false, up: false, right: false };

  // Touch zone layout: bottom 130px of canvas, split into 3 equal zones
  const TOUCH_ZONE_HEIGHT = 130;

  function getTouchZone(touch) {
    const rect = canvas.getBoundingClientRect();
    const cx = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const cy = (touch.clientY - rect.top) * (canvas.height / rect.height);
    const zoneTop = canvas.height - TOUCH_ZONE_HEIGHT;

    if (cy < zoneTop) return 'tap'; // Above buttons — treat as dialogue/game-over tap
    const third = canvas.width / 3;
    if (cx < third) return 'left';
    if (cx < third * 2) return 'up';
    return 'right';
  }

  function updateTouchKeys(e) {
    // Clear all touch-driven keys first
    USC.state.touchActive = { left: false, up: false, right: false };

    // Check all current touches
    for (let i = 0; i < e.touches.length; i++) {
      const zone = getTouchZone(e.touches[i]);
      if (zone === 'left') USC.state.touchActive.left = true;
      if (zone === 'up') USC.state.touchActive.up = true;
      if (zone === 'right') USC.state.touchActive.right = true;
    }

    // Map to game keys
    USC.state.keys['ArrowLeft'] = USC.state.touchActive.left;
    USC.state.keys['ArrowRight'] = USC.state.touchActive.right;
    USC.state.keys['ArrowUp'] = USC.state.touchActive.up;
  }

  if (isTouchDevice) {
    canvas.addEventListener('touchstart', e => {
      e.preventDefault();
      const s = USC.state;

      // During non-playing phases or game over, any tap in upper area acts as click
      if (s.gameOver || (s.gameMode === 'story' && s.storyPhase !== 'playing')) {
        const zone = getTouchZone(e.changedTouches[0]);
        if (zone === 'tap') {
          handleCanvasTap();
          return;
        }
        // Even button zone taps should advance dialogue in non-playing phases
        handleCanvasTap();
        return;
      }

      updateTouchKeys(e);
    }, { passive: false });

    canvas.addEventListener('touchmove', e => {
      e.preventDefault();
      const s = USC.state;
      if (s.gameOver || (s.gameMode === 'story' && s.storyPhase !== 'playing')) return;
      updateTouchKeys(e);
    }, { passive: false });

    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      const s = USC.state;
      if (s.gameOver || (s.gameMode === 'story' && s.storyPhase !== 'playing')) return;
      updateTouchKeys(e);
    }, { passive: false });

    canvas.addEventListener('touchcancel', e => {
      e.preventDefault();
      USC.state.touchActive = { left: false, up: false, right: false };
      USC.state.keys['ArrowLeft'] = false;
      USC.state.keys['ArrowRight'] = false;
      USC.state.keys['ArrowUp'] = false;
    }, { passive: false });
  }

  // ── Start / Reset ────────────────────────────────────────────────
  function startGame() {
    USC.audio.ensureAudio();
    const name = nameInput.value.trim();
    if (name) USC.state.unicornName = name;
    nameScreen.style.display = 'none';
    canvas.style.display = 'block';
    canvas.focus();
    USC.ui.stopPreview();

    const s = USC.state;
    if (s.gameMode === 'story') {
      s.storyLevel = 0;
      s.storyPhase = 'intro';
      s.rainbowBands = [];
      s.encouragementsShown = [];
      resetLevel();
      // Start the intro scene
      const dialogue = USC.dialogue.levels[0].intro;
      USC.story.startScene(dialogue);
    } else {
      resetClassic();
    }

    s.lastTimestamp = performance.now();
    if (!s.loopRunning) {
      s.loopRunning = true;
      requestAnimationFrame(loop);
    }
  }

  startBtn.addEventListener('click', startGame);
  nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') startGame(); });

  function resetClassic() {
    const s = USC.state;
    s.score = 0;
    s.gameOver = false;
    s.stars = [];
    s.comets = [];
    s.shootingStars = [];
    s.shootingStarWarnings = [];
    s.powerUps = [];
    s.sparkles = [];
    s.trail = [];
    s.scorePopups = [];
    s.frameCount = 0;
    s.starSpeed = 2.5;
    s.spawnRate = 60;
    s.timeLeft = 60;
    s.magnetActive = 0;
    s.speedBoostActive = 0;
    s.stunTimer = 0;
    s.screenShake = { frames: 0 };
    s.unicorn.x = 270;
    s.unicorn.y = USC.BASE_Y;
    s.unicorn.vy = 0;
    s.unicorn.grounded = true;
    s.lastTimestamp = performance.now();
  }

  function resetLevel() {
    const s = USC.state;
    const lvl = USC.levels.STORY_LEVELS[s.storyLevel];
    s.storyStarsCaught = 0;
    s.gameOver = false;
    s.stars = [];
    s.comets = [];
    s.shootingStars = [];
    s.shootingStarWarnings = [];
    s.powerUps = [];
    s.sparkles = [];
    s.trail = [];
    s.scorePopups = [];
    s.frameCount = 0;
    s.starSpeed = lvl.starSpeed;
    s.spawnRate = lvl.spawnRate;
    s.timeLeft = lvl.time;
    s.magnetActive = 0;
    s.speedBoostActive = 0;
    s.stunTimer = 0;
    s.screenShake = { frames: 0 };
    s.unicorn.x = 270;
    s.unicorn.y = USC.BASE_Y;
    s.unicorn.vy = 0;
    s.unicorn.grounded = true;
    s.lastTimestamp = performance.now();
  }

  function goHome() {
    USC.audio.stopAmbient();
    canvas.style.display = 'none';
    nameScreen.style.display = '';
    USC.state.loopRunning = false;
    USC.ui.startPreview();
  }

  // ── Spawners ─────────────────────────────────────────────────────
  function spawnStar(colorOverride, strokeOverride, wiggly, highStar, floating) {
    const s = USC.state;
    const golden = !colorOverride && Math.random() < 0.12;

    let x, y, speed, vx = 0;

    if (floating && Math.random() < 0.65) {
      // Spawn from left/right edges, drift across upper portion — requires flying
      const fromLeft = Math.random() < 0.5;
      x = fromLeft ? -15 : canvas.width + 15;
      y = 80 + Math.random() * 250;
      speed = -0.1 + Math.random() * 0.3;
      vx = (fromLeft ? 1 : -1) * (1.2 + Math.random() * 1.3);
    } else {
      x = Math.random() * (canvas.width - 30) + 15;
      y = highStar ? -20 - Math.random() * 40 : -20;
      speed = (highStar ? s.starSpeed * 0.7 : s.starSpeed) + Math.random() * 1.5;
    }

    s.stars.push({
      x, y, vx,
      size: golden ? 18 : 12,
      speed,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      golden: golden && !colorOverride,
      points: golden && !colorOverride ? 5 : 1,
      landed: false,
      color: colorOverride || null,
      stroke: strokeOverride || null,
      wiggly: wiggly || false,
      wiggleOffset: Math.random() * Math.PI * 2,
    });
  }

  function spawnComet() {
    const s = USC.state;
    s.comets.push({
      x: Math.random() * (canvas.width - 40) + 20,
      y: -30,
      size: 14,
      speed: s.starSpeed + 1 + Math.random(),
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: 0.06,
    });
  }

  function queueShootingStar() {
    const fromLeft = Math.random() < 0.5;
    const y = 60 + Math.random() * (canvas.height * 0.5);
    USC.state.shootingStarWarnings.push({
      fromLeft, y,
      timer: 100,
      speed: (fromLeft ? 1 : -1) * (3.5 + Math.random() * 2),
    });
    USC.audio.sfxShootingStarWarning();
  }

  function spawnShootingStar(warning) {
    USC.state.shootingStars.push({
      x: warning.fromLeft ? -20 : canvas.width + 20,
      y: warning.y,
      speed: warning.speed,
      size: 14,
      rotation: 0,
      rotSpeed: 0.12,
      trail: [],
    });
  }

  function spawnPowerUp() {
    const type = Math.random() < 0.5 ? 'magnet' : 'speed';
    USC.state.powerUps.push({
      x: Math.random() * (canvas.width - 30) + 15,
      y: -20,
      speed: 2 + Math.random(),
      type,
      size: 16,
      bobOffset: Math.random() * Math.PI * 2,
    });
  }

  // ── Update ───────────────────────────────────────────────────────
  function update() {
    const s = USC.state;
    const keys = s.keys;

    // ── Story text screens (intro / complete / ending) ─────────
    if (s.gameMode === 'story' && s.storyPhase !== 'playing') {
      s.frameCount++;

      // Handle transitions
      if (USC.story.isTransitioning()) {
        USC.story.updateTransition();
        return;
      }

      // Ending / celebration
      if (s.storyPhase === 'ending') {
        USC.story.updateCelebration();

        if (USC.story.isCelebrationComplete() && (keys[' '] || keys['Enter'])) {
          keys[' '] = false;
          keys['Enter'] = false;
          USC.story.startTransition('out', () => {
            goHome();
          });
        } else if (!USC.story.isCelebrationComplete()) {
          if (keys[' '] || keys['Enter']) {
            keys[' '] = false;
            keys['Enter'] = false;
            USC.story.advanceLine();
          }
        }
        return;
      }

      // Intro / complete scenes
      USC.story.updateScene();

      if (keys[' '] || keys['Enter']) {
        keys[' '] = false;
        keys['Enter'] = false;
        USC.story.advanceLine();
      }

      if (USC.story.isSceneComplete()) {
        if (s.storyPhase === 'intro') {
          // Transition to gameplay
          USC.story.startTransition('out', () => {
            s.storyPhase = 'playing';
            s.lastTimestamp = performance.now();
            USC.audio.startAmbient(s.storyLevel);
          });
        } else if (s.storyPhase === 'complete') {
          // Move to next level
          USC.story.startTransition('out', () => {
            s.rainbowBands.push(USC.levels.STORY_LEVELS[s.storyLevel].starColor);
            USC.renderer.triggerRainbowBandAnim();
            s.storyLevel++;
            if (s.storyLevel >= USC.levels.STORY_LEVELS.length) {
              s.storyPhase = 'ending';
              USC.story.startCelebration();
              USC.audio.sfxStoryEnd();
            } else {
              s.storyPhase = 'intro';
              resetLevel();
              USC.story.startScene(USC.dialogue.levels[s.storyLevel].intro);
            }
          });
        }
      }
      return;
    }

    // ── Game Over ──────────────────────────────────────────────
    if (s.gameOver) {
      if (keys[' '] || keys['Enter']) {
        keys[' '] = false;
        keys['Enter'] = false;
        if (s.gameMode === 'story') {
          s.storyPhase = 'intro';
          resetLevel();
          USC.story.startScene(USC.dialogue.levels[s.storyLevel].intro);
        } else {
          resetClassic();
        }
      }
      return;
    }

    // Continue fade-in transition during gameplay
    if (USC.story.isTransitioning()) {
      USC.story.updateTransition();
    }

    // ── Main gameplay update ───────────────────────────────────
    s.frameCount++;

    // Timer
    const now = performance.now();
    s.timeLeft -= (now - s.lastTimestamp) / 1000;
    s.lastTimestamp = now;

    if (s.timeLeft <= 0) {
      s.timeLeft = 0;
      if (s.gameMode === 'story') {
        const lvl = USC.levels.STORY_LEVELS[s.storyLevel];
        if (s.storyStarsCaught >= lvl.target) {
          levelComplete();
        } else {
          s.gameOver = true;
          USC.audio.stopAmbient();
        }
      } else {
        s.gameOver = true;
        if (s.score > s.highScore) {
          s.highScore = s.score;
          localStorage.setItem('unicornHighScore', s.highScore);
        }
      }
      return;
    }

    // Story: check target met early
    if (s.gameMode === 'story') {
      const lvl = USC.levels.STORY_LEVELS[s.storyLevel];
      if (s.storyStarsCaught >= lvl.target) {
        levelComplete();
        return;
      }
    }

    // Classic difficulty ramp
    if (s.gameMode === 'classic' && s.frameCount % 600 === 0) {
      s.starSpeed += 0.3;
      if (s.spawnRate > 25) s.spawnRate -= 3;
    }

    // Decrement timers
    if (s.magnetActive > 0) s.magnetActive--;
    if (s.speedBoostActive > 0) s.speedBoostActive--;
    if (s.stunTimer > 0) s.stunTimer--;

    // Move unicorn
    const currentSpeed = s.stunTimer > 0 ? 0 : (s.speedBoostActive > 0 ? s.unicorn.speed * 1.8 : s.unicorn.speed);

    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
      s.unicorn.x = Math.max(0, s.unicorn.x - currentSpeed);
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
      s.unicorn.x = Math.min(canvas.width - s.unicorn.w, s.unicorn.x + currentSpeed);
    }
    if ((keys['ArrowUp'] || keys['w'] || keys['W']) && s.stunTimer <= 0) {
      if (s.unicorn.grounded) {
        s.unicorn.vy = USC.JUMP_FORCE;
        s.unicorn.grounded = false;
      } else if (s.unicorn.vy > -4) {
        s.unicorn.vy -= 0.6;
      }
    }

    if (!s.unicorn.grounded) {
      s.unicorn.vy += USC.GRAVITY;
      s.unicorn.y += s.unicorn.vy;
      if (s.unicorn.y >= USC.BASE_Y) {
        s.unicorn.y = USC.BASE_Y;
        s.unicorn.vy = 0;
        s.unicorn.grounded = true;
      }
      if (s.unicorn.y < 40) {
        s.unicorn.y = 40;
        s.unicorn.vy = 1;
      }
    }

    // Rainbow trail
    if (s.stunTimer <= 0) {
      s.trail.push({ x: s.unicorn.x + 4, y: s.unicorn.y + 34, life: 20, maxLife: 20 });
    }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      s.trail[i].life--;
      if (s.trail[i].life <= 0) s.trail.splice(i, 1);
    }

    // Spawning
    if (s.gameMode === 'story') {
      const lvl = USC.levels.STORY_LEVELS[s.storyLevel];
      if (s.frameCount % s.spawnRate === 0) {
        spawnStar(lvl.starColor, lvl.starStroke, lvl.wiggly, lvl.highStars, lvl.floatingStars);
      }
      if (lvl.comets && s.frameCount % (lvl.cometRate || 150) === 0 && Math.random() < 0.4) spawnComet();
      if (lvl.shootingStars && s.frameCount % (lvl.shootingStarRate || 300) === 0 && Math.random() < 0.5) queueShootingStar();
      if (lvl.powerUps && s.frameCount % (lvl.powerUpRate || 400) === 0 && Math.random() < 0.4) spawnPowerUp();
    } else {
      if (s.frameCount % s.spawnRate === 0) spawnStar();
      if (s.frameCount % 120 === 0 && Math.random() < 0.4) spawnComet();
      if (s.frameCount % 300 === 0 && Math.random() < 0.5) queueShootingStar();
      if (s.frameCount % 400 === 0 && Math.random() < 0.35) spawnPowerUp();
    }

    const ux = s.unicorn.x + 30;
    const uy = s.unicorn.y + 30;

    // Update stars
    for (let i = s.stars.length - 1; i >= 0; i--) {
      const star = s.stars[i];
      if (!star.landed) {
        star.y += star.speed;
        if (star.vx) star.x += star.vx;
        star.rotation += star.rotSpeed;
        if (star.wiggly) {
          star.x += Math.sin(s.frameCount * 0.04 + star.wiggleOffset) * 1.5;
          star.x = Math.max(10, Math.min(canvas.width - 10, star.x));
        }
      }

      // Remove floating stars that exit the screen
      if (star.vx && (star.x < -30 || star.x > canvas.width + 30 || star.y < -30)) {
        s.stars.splice(i, 1);
        continue;
      }

      // Magnet
      if (s.magnetActive > 0 && !star.landed) {
        const mdx = ux - star.x;
        const mdy = uy - star.y;
        const dist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (dist < 160 && dist > 1) {
          star.x += (mdx / dist) * 3;
          star.y += (mdy / dist) * 3;
        }
      }

      // Catch collision
      const dx = star.x - ux;
      const dy = star.y - uy;
      const catchR = star.landed ? 36 : 32;
      if (Math.abs(dx) < catchR && Math.abs(dy) < (star.landed ? 40 : 32)) {
        if (s.gameMode === 'story') {
          s.storyStarsCaught++;
          USC.audio.sfxCatchStar();
          USC.renderer.addScorePopup(star.x, star.y - 20, '+1', star.color || '#ffdd66');
          // Level 5 encouragements
          checkEncouragement();
        } else {
          s.score += star.points;
          if (star.golden) USC.audio.sfxCatchGolden(); else USC.audio.sfxCatchStar();
          USC.renderer.addScorePopup(star.x, star.y - 20, '+' + star.points, star.golden ? '#ffdd00' : '#ffaaff');
        }
        USC.renderer.addSparkles(star.x, star.y, star.color || (star.golden ? '#ffdd00' : '#ffaaff'), 12, true);
        s.stars.splice(i, 1);
        continue;
      }

      // Landing
      if (!star.landed && star.y >= USC.GROUND_Y - 14) {
        star.y = USC.GROUND_Y - 14;
        star.speed = 0;
        star.landed = true;
        star.landedLife = 300;
      }

      if (star.landed) {
        star.landedLife--;
        if (star.landedLife <= 0) {
          s.stars.splice(i, 1);
          continue;
        }
      }
    }

    // Update comets
    for (let i = s.comets.length - 1; i >= 0; i--) {
      const c = s.comets[i];
      c.y += c.speed;
      c.rotation += c.rotSpeed;

      const dx = c.x - ux;
      const dy = c.y - uy;
      if (Math.abs(dx) < 30 && Math.abs(dy) < 30 && s.stunTimer <= 0) {
        s.stunTimer = 70;
        USC.renderer.addSparkles(c.x, c.y, '#ff4400', 12, false);
        USC.audio.sfxCometHit();
        USC.renderer.triggerScreenShake();
        s.comets.splice(i, 1);
        continue;
      }

      if (c.y > canvas.height + 30) s.comets.splice(i, 1);
    }

    // Update shooting star warnings
    for (let i = s.shootingStarWarnings.length - 1; i >= 0; i--) {
      const w = s.shootingStarWarnings[i];
      w.timer--;
      if (w.timer <= 0) {
        spawnShootingStar(w);
        s.shootingStarWarnings.splice(i, 1);
      }
    }

    // Update shooting stars
    for (let i = s.shootingStars.length - 1; i >= 0; i--) {
      const ss = s.shootingStars[i];
      ss.x += ss.speed;
      ss.rotation += ss.rotSpeed;
      ss.trail.push({ x: ss.x, y: ss.y });
      if (ss.trail.length > 12) ss.trail.shift();

      const dx = ss.x - ux;
      const dy = ss.y - uy;
      if (Math.abs(dx) < 34 && Math.abs(dy) < 34) {
        if (s.gameMode === 'story') {
          s.storyStarsCaught += 3;
          USC.renderer.addScorePopup(ss.x, ss.y - 20, '+3', '#ffee44');
          checkEncouragement();
        } else {
          s.score += 10;
          USC.renderer.addScorePopup(ss.x, ss.y - 20, '+10', '#ffee44');
        }
        USC.audio.sfxCatchShooting();
        USC.renderer.addSparkles(ss.x, ss.y, '#ffee44', 12, true);
        s.shootingStars.splice(i, 1);
        continue;
      }

      if (ss.x < -60 || ss.x > canvas.width + 60) s.shootingStars.splice(i, 1);
    }

    // Update power-ups
    for (let i = s.powerUps.length - 1; i >= 0; i--) {
      const p = s.powerUps[i];
      p.y += p.speed;

      const dx = p.x - ux;
      const dy = p.y - uy;
      if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
        if (p.type === 'magnet') s.magnetActive = 360;
        else s.speedBoostActive = 300;
        USC.renderer.addSparkles(p.x, p.y, '#ffffff', 10, false);
        USC.audio.sfxPowerUp();
        s.powerUps.splice(i, 1);
        continue;
      }

      if (p.y > canvas.height + 20) s.powerUps.splice(i, 1);
    }

    // Update particles
    USC.renderer.updateSparkles();
    USC.renderer.updateScorePopups();
    USC.story.updateEncouragementBubble();
  }

  function levelComplete() {
    const s = USC.state;
    USC.audio.stopAmbient();

    if (s.storyLevel === USC.levels.STORY_LEVELS.length - 1) {
      // Last level -> ending
      s.rainbowBands.push(USC.levels.STORY_LEVELS[s.storyLevel].starColor);
      USC.renderer.triggerRainbowBandAnim();
      s.storyPhase = 'ending';
      USC.story.startCelebration();
      USC.audio.sfxConfetti();
    } else {
      s.storyPhase = 'complete';
      USC.audio.sfxLevelComplete();
      const dialogue = USC.dialogue.levels[s.storyLevel].complete;
      USC.story.startScene(dialogue);
    }
  }

  function checkEncouragement() {
    const s = USC.state;
    if (s.storyLevel !== 4) return; // Only Level 5

    const lvlDialogue = USC.dialogue.levels[4];
    if (!lvlDialogue.encourage) return;

    for (const enc of lvlDialogue.encourage) {
      if (s.storyStarsCaught >= enc.at && !s.encouragementsShown.includes(enc.at)) {
        s.encouragementsShown.push(enc.at);
        USC.story.showEncouragementBubble(enc.text);
        break;
      }
    }
  }

  // ── Touch Button Rendering ───────────────────────────────────────
  function drawTouchButtons(ctx) {
    if (!USC.isTouchDevice) return;
    const s = USC.state;
    const w = canvas.width;
    const h = canvas.height;
    const zoneH = 130;
    const zoneTop = h - zoneH;
    const third = w / 3;
    const pad = 8;
    const btnR = 14;
    const ta = s.touchActive;

    ctx.save();

    // Draw each button zone
    const zones = [
      { x: pad, w: third - pad * 2, active: ta.left, label: '\u25C0' },       // ◀
      { x: third + pad, w: third - pad * 2, active: ta.up, label: '\u25B2' },  // ▲
      { x: third * 2 + pad, w: third - pad * 2, active: ta.right, label: '\u25B6' }, // ▶
    ];

    for (const z of zones) {
      const alpha = z.active ? 0.4 : 0.18;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.roundRect(z.x, zoneTop + pad, z.w, zoneH - pad * 2, btnR);
      ctx.fill();

      // Arrow label
      ctx.fillStyle = `rgba(255, 255, 255, ${z.active ? 0.9 : 0.5})`;
      ctx.font = 'bold 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(z.label, z.x + z.w / 2, zoneTop + zoneH / 2);
    }

    ctx.restore();
  }

  // ── Draw ─────────────────────────────────────────────────────────
  function draw() {
    const s = USC.state;

    // Story text screens
    if (s.gameMode === 'story' && s.storyPhase !== 'playing') {
      if (s.storyPhase === 'ending') {
        USC.story.drawCelebration(ctx);
      } else {
        USC.story.drawScene(ctx, s.storyLevel);
      }
      return;
    }

    // Screen shake wrapper
    const shaking = USC.renderer.applyScreenShake(ctx);

    // Background
    if (s.gameMode === 'story') {
      USC.renderer.drawLevelBackground(ctx, s.storyLevel, s.frameCount);
    } else {
      USC.renderer.drawClassicBackground(ctx, s.frameCount);
    }

    // Trail
    USC.renderer.drawTrail(ctx, s.frameCount);

    // Stars
    for (const star of s.stars) {
      const color = star.color || (star.golden ? '#ffdd00' : '#ffccee');
      const stroke = star.stroke || (star.golden ? '#ffaa00' : '#ff88cc');
      const drawY = star.landed ? star.y + Math.sin(s.frameCount * 0.06) * 2 : star.y;
      const fadeAlpha = star.landed ? Math.min(1, star.landedLife / 120) : 1;
      ctx.globalAlpha = fadeAlpha;
      USC.renderer.drawStarShape(ctx, star.x, drawY, star.size, star.rotation, color, stroke);
      if (star.golden && !star.color) {
        ctx.globalAlpha = 0.3 * fadeAlpha;
        USC.renderer.drawStarShape(ctx, star.x, drawY, star.size + 6, star.rotation, '#ffdd00', null);
      }
      if (star.color && !star.landed) {
        ctx.globalAlpha = 0.2 * fadeAlpha;
        USC.renderer.drawStarShape(ctx, star.x, drawY, star.size + 5, star.rotation, star.color, null);
      }
      ctx.globalAlpha = 1;
    }

    // Shooting star warnings
    USC.renderer.drawShootingStarWarnings(ctx, s.frameCount);

    // Shooting stars
    for (const ss of s.shootingStars) {
      USC.renderer.drawShootingStar(ctx, ss, s.frameCount);
    }

    // Power-ups
    for (const p of s.powerUps) {
      USC.renderer.drawPowerUp(ctx, p, s.frameCount);
    }

    // Comets
    for (const c of s.comets) {
      USC.renderer.drawComet(ctx, c);
    }

    // Sparkles
    USC.renderer.drawSparkles(ctx);

    // Unicorn
    const baseTheme = USC.THEMES[s.selectedTheme];
    const theme = USC.renderer.getAnimatedTheme(baseTheme, s.frameCount);
    USC.renderer.drawUnicorn(ctx, s.unicorn.x, s.unicorn.y, s.frameCount, s.keys, theme, s.stunTimer, s.magnetActive, s.speedBoostActive, 'normal');

    // HUD
    USC.ui.drawHUD(ctx, s.frameCount);

    // Score popups
    USC.renderer.drawScorePopups(ctx);

    // Rainbow progress (story mode)
    if (s.gameMode === 'story') {
      USC.ui.drawRainbowProgress(ctx, s.frameCount);
    }

    // Encouragement bubble (Level 5)
    USC.story.drawEncouragementBubble(ctx, s.frameCount);

    // Touch controls (before game over overlay so they dim behind it)
    drawTouchButtons(ctx);

    // Game over overlay
    if (s.gameOver) {
      USC.ui.drawGameOver(ctx, s.frameCount);
    }

    // Screen shake restore
    if (shaking) ctx.restore();

    // Transition overlay (on top of everything)
    USC.story.drawTransition(ctx);
  }

  function loop() {
    if (!USC.state.loopRunning) return;
    update();
    draw();
    requestAnimationFrame(loop);
  }

  // ── Initialize UI ────────────────────────────────────────────────
  USC.ui.buildColorPicker();
  USC.ui.initModeToggle();
  USC.ui.drawPreviewUnicorn();

})();
