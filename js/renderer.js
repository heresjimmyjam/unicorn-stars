// ── Rendering: Backgrounds, Particles, Drawing Helpers, Effects ─────
(function() {

  // ── HSL-to-Hex conversion (single shared implementation) ─────────
  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const f = n => {
      const k = (n + h / 30) % 12;
      return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  }

  // Generates animated colors for ANY theme based on its HSL params
  function getAnimatedTheme(theme, frame) {
    const speed = theme.rainbow ? 2 : 0.5;
    const hue = (theme.hueCenter + Math.sin(frame * speed * 0.02) * theme.hueRange + 360) % 360;
    return {
      body: hslToHex(hue, theme.bodySat, theme.bodyLit),
      bodyDark: hslToHex(hue, theme.bodySat - 10, theme.bodyLit - 8),
      hooves: hslToHex((hue + 40) % 360, theme.hooveSat, theme.hooveLit),
      mane: [
        hslToHex(hue % 360, theme.maneSat, theme.maneLit),
        hslToHex((hue + theme.maneSpread) % 360, theme.maneSat, theme.maneLit),
        hslToHex((hue + theme.maneSpread * 2) % 360, theme.maneSat, theme.maneLit),
      ]
    };
  }

  // ── Star Shape ───────────────────────────────────────────────────
  function drawStarShape(ctx, x, y, size, rotation, color, strokeColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const method = i === 0 ? 'moveTo' : 'lineTo';
      ctx[method](Math.cos(angle) * size, Math.sin(angle) * size);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── Default Background Stars ─────────────────────────────────────
  const defaultBgStars = [];
  for (let i = 0; i < 80; i++) {
    defaultBgStars.push({
      x: Math.random() * 600,
      y: Math.random() * 700,
      size: Math.random() * 2 + 0.5,
      twinkleOffset: Math.random() * Math.PI * 2
    });
  }

  // Per-level background star arrays (generated on demand)
  const levelBgStars = {};
  function getLevelBgStars(levelIndex, count) {
    if (!levelBgStars[levelIndex]) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * 600,
          y: Math.random() * 700,
          size: Math.random() * 2 + 0.5,
          twinkleOffset: Math.random() * Math.PI * 2
        });
      }
      levelBgStars[levelIndex] = arr;
    }
    return levelBgStars[levelIndex];
  }

  // Per-level ambient feature state (generated once)
  const levelFeatures = {};
  function getLevelFeatures(levelIndex) {
    if (levelFeatures[levelIndex]) return levelFeatures[levelIndex];

    const features = {};
    if (levelIndex === 0) {
      // Sunset Plains: flowers
      features.flowers = [];
      for (let i = 0; i < 12; i++) {
        features.flowers.push({
          x: 30 + Math.random() * 540,
          stemH: 12 + Math.random() * 18,
          color: ['#ff6666','#ffaa44','#ff88aa','#ffcc44','#ff5555'][Math.floor(Math.random() * 5)],
          size: 3 + Math.random() * 3,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (levelIndex === 1) {
      // Autumn Forest: trees and leaves
      features.trees = [];
      for (let i = 0; i < 5; i++) {
        features.trees.push({
          x: 40 + i * 130 + (Math.random() - 0.5) * 50,
          w: 30 + Math.random() * 25,
          h: 50 + Math.random() * 40,
          trunkH: 20 + Math.random() * 15,
        });
      }
      features.leaves = [];
      for (let i = 0; i < 18; i++) {
        features.leaves.push({
          x: Math.random() * 600,
          y: Math.random() * 700,
          size: 2 + Math.random() * 3,
          speed: 0.3 + Math.random() * 0.5,
          drift: Math.random() * Math.PI * 2,
          color: ['#cc6622','#dd8833','#eebb44','#bb5511','#ddaa22'][Math.floor(Math.random() * 5)],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.04,
        });
      }
    } else if (levelIndex === 2) {
      // Enchanted Meadow: grass blades, fireflies
      features.grass = [];
      for (let i = 0; i < 35; i++) {
        features.grass.push({
          x: Math.random() * 600,
          h: 10 + Math.random() * 20,
          phase: Math.random() * Math.PI * 2,
          shade: Math.random() * 0.3,
        });
      }
      features.fireflies = [];
      for (let i = 0; i < 14; i++) {
        features.fireflies.push({
          x: Math.random() * 600,
          y: 200 + Math.random() * 400,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.2,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (levelIndex === 3) {
      // Cloud Kingdom: clouds
      features.clouds = [];
      for (let i = 0; i < 5; i++) {
        features.clouds.push({
          x: Math.random() * 700 - 50,
          y: 80 + i * 100 + Math.random() * 40,
          w: 60 + Math.random() * 50,
          speed: 0.15 + Math.random() * 0.2,
          depth: 0.3 + (i / 5) * 0.7,
        });
      }
    } else if (levelIndex === 4) {
      // Cosmic Peak: galaxy dots, northern lights
      features.galaxyDots = [];
      for (let i = 0; i < 50; i++) {
        const angle = i * 0.4;
        const r = 20 + i * 2.2;
        features.galaxyDots.push({
          angle, r,
          size: 0.5 + Math.random() * 1.5,
          alpha: 0.2 + Math.random() * 0.6,
          color: ['#ffffff','#ccaaff','#aaccff','#ffccff'][Math.floor(Math.random() * 4)],
        });
      }
      features.auroraPhases = [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ];
    }

    levelFeatures[levelIndex] = features;
    return features;
  }

  // ── Classic Background ───────────────────────────────────────────
  function drawClassicBackground(ctx, frameCount) {
    const canvas = USC.canvas;
    const GROUND_Y = USC.GROUND_Y;

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0a0a1e');
    grad.addColorStop(0.5, '#1a1a3e');
    grad.addColorStop(1, '#2a1a4e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const s of defaultBgStars) {
      const alpha = 0.3 + 0.7 * Math.abs(Math.sin(frameCount * 0.02 + s.twinkleOffset));
      ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, canvas.height);
    groundGrad.addColorStop(0, '#2a4a2a');
    groundGrad.addColorStop(1, '#1a2a1a');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, GROUND_Y, canvas.width, 20);
    ctx.fillStyle = '#3a6a3a';
    ctx.fillRect(0, GROUND_Y, canvas.width, 2);
  }

  // ── Level Background ─────────────────────────────────────────────
  function drawLevelBackground(ctx, levelIndex, frameCount) {
    const canvas = USC.canvas;
    const GROUND_Y = USC.GROUND_Y;
    const lvl = USC.levels.STORY_LEVELS[levelIndex];
    if (!lvl) { drawClassicBackground(ctx, frameCount); return; }

    const bg = lvl.background;
    const feat = getLevelFeatures(levelIndex);

    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.skyColors.forEach((c, i) => {
      grad.addColorStop(i / (bg.skyColors.length - 1), c);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Background stars (fewer in brighter levels)
    const starCounts = [40, 30, 50, 70, 100];
    const bgStars = getLevelBgStars(levelIndex, starCounts[levelIndex] || 60);
    for (const s of bgStars) {
      const alpha = 0.3 + 0.7 * Math.abs(Math.sin(frameCount * 0.02 + s.twinkleOffset));
      ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Level-specific features
    if (levelIndex === 0) drawSunsetPlains(ctx, frameCount, feat, GROUND_Y);
    else if (levelIndex === 1) drawAutumnForest(ctx, frameCount, feat, GROUND_Y);
    else if (levelIndex === 2) drawEnchantedMeadow(ctx, frameCount, feat, GROUND_Y);
    else if (levelIndex === 3) drawCloudKingdom(ctx, frameCount, feat, GROUND_Y);
    else if (levelIndex === 4) drawCosmicPeak(ctx, frameCount, feat, GROUND_Y);

    // Ground
    const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, canvas.height);
    groundGrad.addColorStop(0, bg.groundColor);
    groundGrad.addColorStop(1, bg.groundColor);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, GROUND_Y, canvas.width, 20);
    ctx.fillStyle = bg.groundHighlight;
    ctx.fillRect(0, GROUND_Y, canvas.width, 2);
  }

  // ── Sunset Plains (Level 1) ──────────────────────────────────────
  function drawSunsetPlains(ctx, frameCount, feat, groundY) {
    // Rolling hills
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= 600; x += 2) {
      const y = groundY - 20 - Math.sin(x * 0.008 + 1) * 25 - Math.sin(x * 0.015) * 15;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(600, groundY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4a3a2a';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= 600; x += 2) {
      const y = groundY - 10 - Math.sin(x * 0.012 + 3) * 18 - Math.sin(x * 0.02 + 1) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(600, groundY);
    ctx.closePath();
    ctx.fill();

    // Flowers
    for (const f of feat.flowers) {
      const sway = Math.sin(frameCount * 0.02 + f.phase) * 2;
      const baseY = groundY - 2;
      // Stem
      ctx.strokeStyle = '#2a6a2a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(f.x, baseY);
      ctx.lineTo(f.x + sway, baseY - f.stemH);
      ctx.stroke();
      // Petals
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x + sway, baseY - f.stemH, f.size, 0, Math.PI * 2);
      ctx.fill();
      // Center
      ctx.fillStyle = '#ffee88';
      ctx.beginPath();
      ctx.arc(f.x + sway, baseY - f.stemH, f.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── Autumn Forest (Level 2) ──────────────────────────────────────
  function drawAutumnForest(ctx, frameCount, feat, groundY) {
    // Tree silhouettes
    for (const t of feat.trees) {
      ctx.fillStyle = '#1a1008';
      // Trunk
      ctx.fillRect(t.x - 5, groundY - t.trunkH, 10, t.trunkH);
      // Canopy
      ctx.beginPath();
      ctx.ellipse(t.x, groundY - t.trunkH - t.h * 0.4, t.w * 0.5, t.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting leaves
    for (const leaf of feat.leaves) {
      leaf.x += leaf.speed;
      leaf.y += Math.sin(frameCount * 0.02 + leaf.drift) * 0.3 + 0.2;
      leaf.rotation += leaf.rotSpeed;
      if (leaf.x > 620) leaf.x = -20;
      if (leaf.y > groundY) { leaf.y = -10; leaf.x = Math.random() * 600; }

      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rotation);
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Enchanted Meadow (Level 3) ───────────────────────────────────
  function drawEnchantedMeadow(ctx, frameCount, feat, groundY) {
    // Pond reflection
    const pondX = 400, pondY = groundY - 4;
    ctx.save();
    ctx.globalAlpha = 0.3;
    const pondGrad = ctx.createRadialGradient(pondX, pondY, 0, pondX, pondY, 80);
    pondGrad.addColorStop(0, '#2288aa');
    pondGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = pondGrad;
    ctx.beginPath();
    ctx.ellipse(pondX, pondY, 80, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ripple lines
    for (let r = 0; r < 3; r++) {
      const rippleR = 20 + r * 22 + Math.sin(frameCount * 0.03 + r) * 3;
      ctx.strokeStyle = 'rgba(100,200,220,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(pondX, pondY, rippleR, rippleR * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Tall grass
    for (const g of feat.grass) {
      const sway = Math.sin(frameCount * 0.025 + g.phase) * 3;
      ctx.strokeStyle = 'rgba(50,140,50,' + (0.5 + g.shade) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(g.x, groundY);
      ctx.quadraticCurveTo(g.x + sway, groundY - g.h * 0.6, g.x + sway * 1.5, groundY - g.h);
      ctx.stroke();
    }

    // Fireflies
    for (const ff of feat.fireflies) {
      ff.x += ff.vx + (Math.random() - 0.5) * 0.1;
      ff.y += ff.vy + (Math.random() - 0.5) * 0.1;
      if (ff.x < 0) ff.x = 600;
      if (ff.x > 600) ff.x = 0;
      if (ff.y < 100) ff.y = 600;
      if (ff.y > groundY - 10) ff.y = 200;

      const glow = 0.3 + 0.7 * Math.abs(Math.sin(frameCount * 0.04 + ff.phase));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ccff66';
      ctx.beginPath();
      ctx.arc(ff.x, ff.y, 2, 0, Math.PI * 2);
      ctx.fill();
      // Glow halo
      ctx.globalAlpha = glow * 0.2;
      ctx.fillStyle = '#ccff66';
      ctx.beginPath();
      ctx.arc(ff.x, ff.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // ── Cloud Kingdom (Level 4) ──────────────────────────────────────
  function drawCloudKingdom(ctx, frameCount, feat, groundY) {
    // Moon
    const moonX = 500, moonY = 80;
    ctx.fillStyle = '#ddeeff';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 35, 0, Math.PI * 2);
    ctx.fill();
    // Crescent shadow
    ctx.fillStyle = '#0e1866';
    ctx.beginPath();
    ctx.arc(moonX + 10, moonY - 5, 30, 0, Math.PI * 2);
    ctx.fill();
    // Moon glow
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#aaccff';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Parallax offset based on unicorn position
    const ux = USC.state ? USC.state.unicorn.x : 270;
    const parallaxBase = (ux - 270) / 270; // -1 to 1

    // Decorative clouds
    for (const c of feat.clouds) {
      const px = c.x + frameCount * c.speed + parallaxBase * c.depth * -30;
      const drawX = ((px % 700) + 700) % 700 - 50;

      ctx.save();
      ctx.globalAlpha = 0.12 + c.depth * 0.08;
      ctx.fillStyle = '#aaccee';
      // Cloud shape: overlapping ellipses
      ctx.beginPath();
      ctx.ellipse(drawX, c.y, c.w * 0.5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(drawX - c.w * 0.25, c.y + 4, c.w * 0.3, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(drawX + c.w * 0.25, c.y + 3, c.w * 0.35, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Cosmic Peak (Level 5) ────────────────────────────────────────
  function drawCosmicPeak(ctx, frameCount, feat, groundY) {
    // Galaxy swirl
    const gx = 150, gy = 160;
    for (const dot of feat.galaxyDots) {
      const angle = dot.angle + frameCount * 0.002;
      const x = gx + Math.cos(angle) * dot.r;
      const y = gy + Math.sin(angle) * dot.r * 0.6;
      ctx.globalAlpha = dot.alpha * (0.5 + 0.5 * Math.sin(frameCount * 0.02 + dot.angle));
      ctx.fillStyle = dot.color;
      ctx.beginPath();
      ctx.arc(x, y, dot.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Mountains
    ctx.fillStyle = '#0e0e1e';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(80, groundY - 120);
    ctx.lineTo(160, groundY - 40);
    ctx.lineTo(250, groundY - 160);
    ctx.lineTo(340, groundY - 50);
    ctx.lineTo(420, groundY - 100);
    ctx.lineTo(520, groundY - 180);
    ctx.lineTo(600, groundY - 60);
    ctx.lineTo(600, groundY);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = '#ddddef';
    const peaks = [[80, groundY - 120, 18], [250, groundY - 160, 22], [520, groundY - 180, 24]];
    for (const [px, py, sz] of peaks) {
      ctx.beginPath();
      ctx.moveTo(px - sz * 0.5, py + sz * 0.4);
      ctx.lineTo(px, py);
      ctx.lineTo(px + sz * 0.5, py + sz * 0.4);
      ctx.closePath();
      ctx.fill();
    }

    // Northern lights
    const auroraColors = ['rgba(50,255,150,', 'rgba(80,200,255,', 'rgba(180,100,255,'];
    for (let i = 0; i < 3; i++) {
      const phase = feat.auroraPhases[i];
      ctx.save();
      for (let band = 0; band < 8; band++) {
        const x = 80 + i * 180 + Math.sin(frameCount * 0.008 + phase + band * 0.3) * 40;
        const y = 40 + band * 30;
        const alpha = 0.04 + 0.03 * Math.sin(frameCount * 0.015 + phase + band);
        ctx.fillStyle = auroraColors[i] + alpha + ')';
        ctx.beginPath();
        ctx.ellipse(x, y, 40 + band * 5, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ── Sparkle / Particle System ────────────────────────────────────
  function addSparkles(x, y, color, count, enhanced) {
    const n = enhanced ? 16 : (count || 8);
    const sparkles = USC.state.sparkles;
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 / n) * i;
      const speed = enhanced ? (2.5 + Math.random() * 3) : (2 + Math.random() * 2);
      sparkles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 20 + Math.random() * 10,
        color: color,
        size: enhanced ? (3 + Math.random() * 4) : (2 + Math.random() * 3),
      });
    }
    // Expanding ring for enhanced
    if (enhanced) {
      sparkles.push({
        x, y, vx: 0, vy: 0,
        life: 15, color: color,
        size: 4, ring: true, ringRadius: 5,
      });
    }
  }

  function updateSparkles() {
    const sparkles = USC.state.sparkles;
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      if (p.ring) {
        p.ringRadius += 2.5;
        p.life--;
      } else {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.life--;
      }
      if (p.life <= 0) sparkles.splice(i, 1);
    }
  }

  function drawSparkles(ctx) {
    const sparkles = USC.state.sparkles;
    for (const p of sparkles) {
      if (p.ring) {
        ctx.globalAlpha = p.life / 15 * 0.5;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ── Rainbow Trail ────────────────────────────────────────────────
  function drawTrail(ctx, frameCount) {
    const trail = USC.state.trail;
    for (let i = 0; i < trail.length; i++) {
      const t = trail[i];
      const lifeRatio = t.life / t.maxLife;
      // Smoother falloff: squared easing
      const alpha = lifeRatio * lifeRatio * 0.6;
      const colorIndex = Math.floor((i / trail.length) * USC.RAINBOW.length) % USC.RAINBOW.length;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = USC.RAINBOW[colorIndex];
      ctx.beginPath();
      ctx.arc(t.x, t.y, 2 + lifeRatio * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ── Score Popups ─────────────────────────────────────────────────
  function addScorePopup(x, y, text, color) {
    USC.state.scorePopups.push({
      x, y, text, color,
      life: 45,
      vy: -1.5,
    });
  }

  function updateScorePopups() {
    const popups = USC.state.scorePopups;
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y += popups[i].vy;
      popups[i].life--;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
  }

  function drawScorePopups(ctx) {
    for (const p of USC.state.scorePopups) {
      ctx.globalAlpha = Math.min(1, p.life / 20);
      ctx.fillStyle = p.color;
      ctx.font = 'bold 18px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  // ── Screen Shake ─────────────────────────────────────────────────
  function triggerScreenShake() {
    USC.state.screenShake = { frames: 3 };
  }

  function applyScreenShake(ctx) {
    const shake = USC.state.screenShake;
    if (shake && shake.frames > 0) {
      const intensity = shake.frames;
      const sx = (Math.random() - 0.5) * intensity * 2;
      const sy = (Math.random() - 0.5) * intensity * 2;
      ctx.save();
      ctx.translate(sx, sy);
      shake.frames--;
      return true;
    }
    return false;
  }

  // ── Rainbow Band Animation ───────────────────────────────────────
  let rainbowBandAnim = { active: false, progress: 0 };

  function triggerRainbowBandAnim() {
    rainbowBandAnim = { active: true, progress: 0 };
  }

  function getRainbowBandAnimProgress() {
    if (!rainbowBandAnim.active) return 1;
    rainbowBandAnim.progress += 0.06;
    if (rainbowBandAnim.progress >= 1) {
      rainbowBandAnim.active = false;
      return 1;
    }
    // Overshoot easing
    const t = rainbowBandAnim.progress;
    return 1 + (1 - t) * Math.sin(t * Math.PI * 2) * -0.15;
  }

  // ── Draw Comet ───────────────────────────────────────────────────
  function drawComet(ctx, c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rotation);

    for (let i = 3; i > 0; i--) {
      ctx.globalAlpha = 0.15 * i;
      ctx.fillStyle = i > 2 ? '#ff4400' : i > 1 ? '#ff6600' : '#ff8844';
      ctx.beginPath();
      ctx.arc(0, -i * 6, c.size - i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const cGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.size);
    cGrad.addColorStop(0, '#665555');
    cGrad.addColorStop(0.6, '#443333');
    cGrad.addColorStop(1, '#221111');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(0, 0, c.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ff440044';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
  }

  // ── Draw Power-Up ────────────────────────────────────────────────
  function drawPowerUp(ctx, p, frameCount) {
    const bob = Math.sin(frameCount * 0.08 + p.bobOffset) * 3;
    const py = p.y + bob;

    ctx.globalAlpha = 0.3 + 0.15 * Math.sin(frameCount * 0.1);
    const glowColor = p.type === 'magnet' ? '#44ccff' : '#ffcc44';
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(p.x, py, p.size + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(p.x, py);
    ctx.rotate(frameCount * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.lineTo(p.size, 0);
    ctx.lineTo(0, p.size);
    ctx.lineTo(-p.size, 0);
    ctx.closePath();

    const pGrad = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
    pGrad.addColorStop(0, '#ff44aa');
    pGrad.addColorStop(0.25, '#ffaa44');
    pGrad.addColorStop(0.5, '#44ff88');
    pGrad.addColorStop(0.75, '#44aaff');
    pGrad.addColorStop(1, '#aa44ff');
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.type === 'magnet' ? '\u{1F9F2}' : '\u26A1', p.x, py);
    ctx.textBaseline = 'alphabetic';
  }

  // ── Draw Shooting Star Warning ───────────────────────────────────
  function drawShootingStarWarnings(ctx, frameCount) {
    const canvas = USC.canvas;
    for (const w of USC.state.shootingStarWarnings) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(frameCount * 0.15));
      const x = w.fromLeft ? 16 : canvas.width - 16;

      ctx.globalAlpha = pulse * 0.3;
      ctx.fillStyle = '#ffee44';
      ctx.beginPath();
      ctx.arc(x, w.y, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = pulse;
      ctx.strokeStyle = '#ffee44';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (w.fromLeft) {
        ctx.moveTo(x - 6, w.y - 8);
        ctx.lineTo(x + 6, w.y);
        ctx.lineTo(x - 6, w.y + 8);
      } else {
        ctx.moveTo(x + 6, w.y - 8);
        ctx.lineTo(x - 6, w.y);
        ctx.lineTo(x + 6, w.y + 8);
      }
      ctx.stroke();

      drawStarShape(ctx, x, w.y - 18, 6, frameCount * 0.1, '#ffee44', null);

      ctx.globalAlpha = pulse * 0.15;
      ctx.strokeStyle = '#ffee44';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(w.fromLeft ? 30 : canvas.width - 30, w.y);
      ctx.lineTo(w.fromLeft ? canvas.width : 0, w.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 1;
    }
  }

  // ── Draw Shooting Star ───────────────────────────────────────────
  function drawShootingStar(ctx, s, frameCount) {
    for (let i = 0; i < s.trail.length; i++) {
      const t = s.trail[i];
      const alpha = (i / s.trail.length) * 0.6;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffee88';
      ctx.beginPath();
      ctx.arc(t.x, t.y, 3 + (i / s.trail.length) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawStarShape(ctx, s.x, s.y, s.size, s.rotation, '#ffee44', '#ffaa00');

    ctx.globalAlpha = 0.4;
    drawStarShape(ctx, s.x, s.y, s.size + 6, s.rotation, '#ffee44', null);
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#ffee88';
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10', s.x, s.y - s.size - 6);
  }

  // ── Draw Unicorn (Redesigned) ─────────────────────────────────────
  function drawUnicorn(ctx, x, y, frameCount, keys, theme, stunTimer, magnetActive, speedBoostActive, expression) {
    const bx = x;
    const by = y;

    ctx.save();

    if (stunTimer > 0 && Math.floor(frameCount / 4) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    const moving = keys['ArrowLeft'] || keys['ArrowRight'] || keys['a'] || keys['A'] || keys['d'] || keys['D'];
    const legAnim = moving ? Math.sin(frameCount * 0.3) * 5 : 0;
    const breathe = Math.sin(frameCount * 0.04) * 0.8;

    // ── Tail (behind body) ─────────────────────────────────────
    const tailWave = expression === 'happy' ? 7 : 5;
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = theme.mane[i % 3];
      ctx.lineWidth = 5 - i * 0.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const w = Math.sin(frameCount * 0.06 + i * 0.8) * tailWave;
      const w2 = Math.sin(frameCount * 0.04 + i * 0.6) * tailWave * 0.7;
      ctx.moveTo(bx + 5, by + 32);
      ctx.bezierCurveTo(
        bx - 8 + w, by + 28 + i * 3,
        bx - 18 + w2, by + 20 + i * 5,
        bx - 22 + w * 1.3, by + 14 + i * 6
      );
      ctx.stroke();
    }

    // ── Back legs (behind body) ────────────────────────────────
    ctx.fillStyle = theme.bodyDark;
    // Back-left leg
    drawRoundedLeg(ctx, bx + 12, by + 48 + legAnim, 8, 16, 4);
    // Back-right leg
    drawRoundedLeg(ctx, bx + 38, by + 48 + legAnim, 8, 16, 4);
    // Hooves
    ctx.fillStyle = theme.hooves;
    ctx.beginPath();
    ctx.ellipse(bx + 16, by + 63 + legAnim, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + 42, by + 63 + legAnim, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── Body (rounded, soft) ───────────────────────────────────
    // Body glow
    ctx.fillStyle = theme.body;
    ctx.globalAlpha = (ctx.globalAlpha || 1) > 0.4 ? 0.08 : 0;
    ctx.beginPath();
    ctx.ellipse(bx + 30, by + 36 + breathe, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = stunTimer > 0 && Math.floor(frameCount / 4) % 2 === 0 ? 0.5 : 1;

    // Main body
    ctx.fillStyle = theme.body;
    ctx.beginPath();
    ctx.ellipse(bx + 30, by + 36 + breathe, 26, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly highlight
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.ellipse(bx + 28, by + 40 + breathe, 16, 10, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // ── Front legs (in front of body) ──────────────────────────
    ctx.fillStyle = theme.bodyDark;
    drawRoundedLeg(ctx, bx + 22, by + 48 - legAnim, 8, 16, 4);
    drawRoundedLeg(ctx, bx + 44, by + 46 - legAnim, 8, 16, 4);
    // Hooves
    ctx.fillStyle = theme.hooves;
    ctx.beginPath();
    ctx.ellipse(bx + 26, by + 63 - legAnim, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + 48, by + 61 - legAnim, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── Neck ───────────────────────────────────────────────────
    ctx.fillStyle = theme.body;
    ctx.beginPath();
    ctx.moveTo(bx + 42, by + 22);
    ctx.quadraticCurveTo(bx + 50, by + 28, bx + 48, by + 36);
    ctx.quadraticCurveTo(bx + 40, by + 30, bx + 38, by + 24);
    ctx.closePath();
    ctx.fill();

    // ── Head (larger, rounder, cuter) ──────────────────────────
    ctx.fillStyle = theme.body;
    ctx.beginPath();
    ctx.ellipse(bx + 50, by + 20, 15, 14, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Snout / muzzle bump
    ctx.fillStyle = theme.body;
    ctx.beginPath();
    ctx.ellipse(bx + 58, by + 24, 7, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Snout highlight
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.ellipse(bx + 58, by + 23, 5, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Nostril
    ctx.fillStyle = theme.bodyDark;
    ctx.beginPath();
    ctx.ellipse(bx + 61, by + 25, 1.5, 1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    if (stunTimer <= 0) {
      ctx.strokeStyle = theme.bodyDark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (expression === 'happy') {
        ctx.arc(bx + 58, by + 26, 4, Math.PI * 0.1, Math.PI * 0.7);
      } else {
        ctx.arc(bx + 59, by + 26, 3, Math.PI * 0.15, Math.PI * 0.6);
      }
      ctx.stroke();
    }

    // ── Ears ───────────────────────────────────────────────────
    // Left ear
    ctx.fillStyle = theme.body;
    ctx.beginPath();
    ctx.moveTo(bx + 42, by + 10);
    ctx.quadraticCurveTo(bx + 40, by + 0, bx + 45, by + 2);
    ctx.quadraticCurveTo(bx + 48, by + 4, bx + 46, by + 12);
    ctx.closePath();
    ctx.fill();
    // Ear inner
    ctx.fillStyle = theme.hooves;
    ctx.globalAlpha = (ctx.globalAlpha || 1) > 0.4 ? 0.4 : ctx.globalAlpha;
    ctx.beginPath();
    ctx.moveTo(bx + 43, by + 9);
    ctx.quadraticCurveTo(bx + 42, by + 3, bx + 44, by + 4);
    ctx.quadraticCurveTo(bx + 46, by + 5, bx + 45, by + 11);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = stunTimer > 0 && Math.floor(frameCount / 4) % 2 === 0 ? 0.5 : 1;

    // Right ear
    ctx.fillStyle = theme.body;
    ctx.beginPath();
    ctx.moveTo(bx + 52, by + 9);
    ctx.quadraticCurveTo(bx + 54, by + -1, bx + 57, by + 2);
    ctx.quadraticCurveTo(bx + 58, by + 5, bx + 55, by + 11);
    ctx.closePath();
    ctx.fill();

    // ── Horn (spiraled, sparkly) ───────────────────────────────
    const hornBaseX = bx + 50, hornBaseY = by + 6;
    const hornTipX = bx + 52, hornTipY = by - 12;
    ctx.beginPath();
    ctx.moveTo(hornBaseX - 3, hornBaseY);
    ctx.quadraticCurveTo(hornTipX - 1, hornTipY + 4, hornTipX, hornTipY);
    ctx.quadraticCurveTo(hornTipX + 1, hornTipY + 4, hornBaseX + 4, hornBaseY);
    ctx.closePath();
    const hornGrad = ctx.createLinearGradient(hornBaseX, hornTipY, hornBaseX, hornBaseY);
    hornGrad.addColorStop(0, '#fff8cc');
    hornGrad.addColorStop(0.4, '#ffdd44');
    hornGrad.addColorStop(1, '#ffaa55');
    ctx.fillStyle = hornGrad;
    ctx.fill();

    // Horn spiral lines
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) {
      const t = 0.15 + i * 0.2;
      const hx = hornBaseX + (hornTipX - hornBaseX) * t;
      const hy = hornBaseY + (hornTipY - hornBaseY) * t;
      const w = 3 * (1 - t) + 0.5;
      ctx.beginPath();
      ctx.moveTo(hx - w, hy);
      ctx.lineTo(hx + w, hy + 1.5);
      ctx.stroke();
    }

    // Horn sparkle
    const sparklePhase = (frameCount * 0.08) % (Math.PI * 2);
    const sparkleAlpha = 0.4 + 0.6 * Math.abs(Math.sin(sparklePhase));
    ctx.globalAlpha = sparkleAlpha;
    ctx.fillStyle = '#fff';
    const spx = hornTipX, spy = hornTipY - 2;
    ctx.beginPath();
    ctx.moveTo(spx, spy - 3);
    ctx.lineTo(spx + 1, spy);
    ctx.lineTo(spx, spy + 3);
    ctx.lineTo(spx - 1, spy);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = stunTimer > 0 && Math.floor(frameCount / 4) % 2 === 0 ? 0.5 : 1;

    // ── Eye ────────────────────────────────────────────────────
    const eyeX = bx + 53, eyeY = by + 18;
    if (stunTimer > 0) {
      ctx.strokeStyle = '#4a2266';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(eyeX - 3, eyeY - 3);
      ctx.lineTo(eyeX + 3, eyeY + 3);
      ctx.moveTo(eyeX + 3, eyeY - 3);
      ctx.lineTo(eyeX - 3, eyeY + 3);
      ctx.stroke();
    } else if (expression === 'happy') {
      // Happy closed arc
      ctx.strokeStyle = '#3a1a55';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      // Lashes
      ctx.beginPath();
      ctx.moveTo(eyeX + 4, eyeY - 1);
      ctx.lineTo(eyeX + 6, eyeY - 3);
      ctx.stroke();
    } else {
      // Big cute eye
      const eyeR = expression === 'surprised' ? 5.5 : 4.5;
      // Eye white
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, eyeR, eyeR + 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Iris
      ctx.fillStyle = '#3a1a55';
      ctx.beginPath();
      ctx.arc(eyeX + 0.5, eyeY + 0.3, eyeR * 0.65, 0, Math.PI * 2);
      ctx.fill();
      // Pupil
      ctx.fillStyle = '#1a0a2a';
      ctx.beginPath();
      ctx.arc(eyeX + 0.5, eyeY + 0.5, eyeR * 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Highlight
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(eyeX + 1.5, eyeY - 1.5, eyeR * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyeX - 0.5, eyeY + 1, eyeR * 0.12, 0, Math.PI * 2);
      ctx.fill();
      // Lash
      ctx.strokeStyle = '#3a1a55';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(eyeX + eyeR - 0.5, eyeY - 2);
      ctx.lineTo(eyeX + eyeR + 2, eyeY - 4);
      ctx.stroke();
    }

    // ── Mane (flowing, thicker) ────────────────────────────────
    const maneAmp = expression === 'happy' ? 6 : 4;
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = theme.mane[i % 3];
      ctx.lineWidth = 6 - i;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const wave = Math.sin(frameCount * 0.04 + i * 0.7) * maneAmp;
      ctx.moveTo(bx + 46 - i * 4, by + 8);
      ctx.bezierCurveTo(
        bx + 40 - i * 5 + wave * 0.5, by + 16 + i * 2,
        bx + 36 - i * 4 + wave, by + 26 + i * 3,
        bx + 38 - i * 5 + wave * 0.8, by + 36 + i * 2
      );
      ctx.stroke();
    }

    // ── Magnet aura ────────────────────────────────────────────
    if (magnetActive > 0) {
      ctx.strokeStyle = 'rgba(100, 200, 255, ' + (0.3 + 0.2 * Math.sin(frameCount * 0.1)) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx + 30, by + 30, 40 + Math.sin(frameCount * 0.08) * 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // ── Speed boost ────────────────────────────────────────────
    if (speedBoostActive > 0) {
      ctx.strokeStyle = 'rgba(255, 200, 50, ' + (0.4 + 0.2 * Math.sin(frameCount * 0.15)) + ')';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const lx = bx - 5 - i * 8;
        const ly = by + 30 + (i - 1) * 10;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 12, ly);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // Helper: rounded leg shape
  function drawRoundedLeg(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + w * 0.5, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w * 0.5, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.closePath();
    ctx.fill();
  }

  // ── Confetti System (for celebration) ────────────────────────────
  let confetti = [];
  function initConfetti() {
    confetti = [];
    const colors = ['#ff4466','#ffaa22','#44dd66','#4488ff','#aa44ff','#ffdd44','#ff88cc'];
    for (let i = 0; i < 70; i++) {
      confetti.push({
        x: Math.random() * 600,
        y: -10 - Math.random() * 300,
        w: 4 + Math.random() * 4,
        h: 3 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: 1 + Math.random() * 2,
        drift: (Math.random() - 0.5) * 0.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.1,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }
  }

  function updateConfetti() {
    for (const c of confetti) {
      c.y += c.speed;
      c.x += c.drift + Math.sin(c.wobblePhase) * 0.5;
      c.wobblePhase += 0.03;
      c.rotation += c.rotSpeed;
      if (c.y > 720) {
        c.y = -10;
        c.x = Math.random() * 600;
      }
    }
  }

  function drawConfetti(ctx) {
    for (const c of confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  USC.renderer = {
    hslToHex, getAnimatedTheme,
    drawStarShape,
    drawClassicBackground, drawLevelBackground,
    drawTrail,
    addSparkles, updateSparkles, drawSparkles,
    addScorePopup, updateScorePopups, drawScorePopups,
    triggerScreenShake, applyScreenShake,
    triggerRainbowBandAnim, getRainbowBandAnimProgress,
    drawComet, drawPowerUp,
    drawShootingStarWarnings, drawShootingStar,
    drawUnicorn,
    initConfetti, updateConfetti, drawConfetti,
  };
})();
