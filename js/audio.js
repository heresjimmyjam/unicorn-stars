// ── Audio Engine (Web Audio API, no files needed) ──────────────────
(function() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx;

  function ensureAudio() {
    if (!audioCtx) audioCtx = new AudioCtx();
  }

  function playTone(freq, duration, type, vol, detune) {
    ensureAudio();
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    g.connect(audioCtx.destination);
    const o = audioCtx.createOscillator();
    o.type = type || 'sine';
    o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    o.connect(g);
    o.start();
    o.stop(audioCtx.currentTime + duration);
  }

  function sfxCatchStar() {
    playTone(880, 0.15, 'sine', 0.12, 0);
    playTone(1320, 0.12, 'sine', 0.08, 10);
  }

  function sfxCatchGolden() {
    playTone(880, 0.2, 'sine', 0.15, 0);
    setTimeout(() => playTone(1100, 0.2, 'sine', 0.12, 5), 60);
    setTimeout(() => playTone(1320, 0.25, 'sine', 0.1, 10), 120);
  }

  function sfxCatchShooting() {
    playTone(660, 0.15, 'triangle', 0.12, 0);
    setTimeout(() => playTone(990, 0.15, 'triangle', 0.1, 0), 50);
    setTimeout(() => playTone(1320, 0.2, 'triangle', 0.08, 0), 100);
    setTimeout(() => playTone(1760, 0.25, 'sine', 0.06, 0), 150);
  }

  function sfxCometHit() {
    playTone(120, 0.3, 'sawtooth', 0.1, 0);
    playTone(80, 0.4, 'square', 0.06, -20);
  }

  function sfxPowerUp() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.15, 'sine', 0.1, 0), i * 70);
    });
  }

  function sfxLevelComplete() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.25, 'sine', 0.1, 0), i * 100);
    });
  }

  function sfxStoryEnd() {
    [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.3, 'sine', 0.1, 0), i * 120);
    });
  }

  // NEW: Shooting star warning whoosh
  function sfxShootingStarWarning() {
    ensureAudio();
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    g.connect(audioCtx.destination);
    const o = audioCtx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(300, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.25);
    o.connect(g);
    o.start();
    o.stop(audioCtx.currentTime + 0.3);
  }

  // NEW: Soft pop for dialogue advance
  function sfxDialogueAdvance() {
    playTone(520, 0.08, 'sine', 0.06, 0);
  }

  // NEW: Warm chime for Grumbles encouragement
  function sfxGrumblesEncourage() {
    playTone(440, 0.12, 'sine', 0.07, 0);
    setTimeout(() => playTone(554, 0.12, 'sine', 0.07, 0), 80);
  }

  // NEW: Confetti celebration
  function sfxConfetti() {
    [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.15, 'sine', 0.08, (Math.random() - 0.5) * 10), i * 80);
    });
  }

  // ── Per-level Ambient Music System ───────────────────────────────
  // Three layers: soft pad (sustained), arpeggio (chime), melody (singing), bass
  let ambientOscillators = [];
  let ambientPadGain = null;
  let ambientMaster = null;
  let ambientTimers = [];

  // Chime-like note for arp/melody/bass layers
  function playMusicNote(freq, duration, vol, type) {
    if (!audioCtx || !ambientMaster || freq <= 0) return;
    const t = audioCtx.currentTime;

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.setTargetAtTime(vol * 0.35, t + 0.01, 0.08);
    g.gain.setTargetAtTime(0.001, t + duration * 0.35, duration * 0.35);
    g.connect(ambientMaster);

    const o = audioCtx.createOscillator();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    o.connect(g);
    o.start(t);
    o.stop(t + duration + 0.05);

    // Warm overtone for triangle voices (adds sparkle)
    if (type === 'triangle' && freq < 1200) {
      const g2 = audioCtx.createGain();
      g2.gain.setValueAtTime(0, t);
      g2.gain.linearRampToValueAtTime(vol * 0.1, t + 0.005);
      g2.gain.setTargetAtTime(0.001, t + duration * 0.2, duration * 0.12);
      g2.connect(ambientMaster);
      const o2 = audioCtx.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = freq * 2;
      o2.connect(g2);
      o2.start(t);
      o2.stop(t + duration * 0.35);
    }
  }

  //        C3     D3     Eb3    E3     F3     F#3    G3     Ab3    A3     Bb3    B3
  // Hz:   130.8  146.8  155.6  164.8  174.6  185.0  196.0  207.7  220.0  233.1  246.9
  //        C4     D4     Eb4    E4     F4     F#4    G4     Ab4    A4     Bb4    B4
  // Hz:   261.6  293.7  311.1  329.6  349.2  370.0  392.0  415.3  440.0  466.2  493.9
  //        C5     Db5    D5     Eb5    E5     F5     F#5    G5     Ab5    A5     Bb5    B5
  // Hz:   523.3  554.4  587.3  622.3  659.3  698.5  740.0  784.0  830.6  880.0  932.3  987.8

  function startAmbient(levelIndex) {
    stopAmbient();
    ensureAudio();

    ambientMaster = audioCtx.createGain();
    ambientMaster.gain.setValueAtTime(0.001, audioCtx.currentTime);
    ambientMaster.gain.exponentialRampToValueAtTime(1.0, audioCtx.currentTime + 2.5);
    ambientMaster.connect(audioCtx.destination);

    const levels = [
      { // L1: C major – Sunset Plains (warm, pastoral)
        pad: [261.6, 329.6, 392.0],
        arp: [523.3,659.3,784.0,659.3, 523.3,0,659.3,784.0,
              880.0,784.0,659.3,0,     523.3,587.3,659.3,784.0],
        melody: [659.3,784.0,880.0,784.0, 659.3,587.3,523.3,0,
                 523.3,587.3,659.3,784.0, 880.0,0,784.0,0],
        bass: [130.8,0,196.0,0, 174.6,0,196.0,0],
        arpMs: 220, melMs: 440, bassMs: 880,
      },
      { // L2: D major – Autumn Forest (golden, folk)
        pad: [293.7, 370.0, 440.0],
        arp: [587.3,740.0,880.0,740.0, 587.3,0,740.0,880.0,
              987.8,880.0,740.0,0,     587.3,440.0,493.9,587.3],
        melody: [740.0,880.0,987.8,0, 880.0,740.0,659.3,587.3,
                 587.3,659.3,740.0,880.0, 987.8,0,880.0,0],
        bass: [146.8,0,220.0,0, 196.0,0,220.0,0],
        arpMs: 240, melMs: 480, bassMs: 960,
      },
      { // L3: F major – Enchanted Meadow (magical, gentle)
        pad: [349.2, 440.0, 523.3],
        arp: [349.2,440.0,523.3,440.0, 349.2,0,392.0,440.0,
              523.3,587.3,523.3,0,     440.0,392.0,349.2,440.0],
        melody: [523.3,587.3,698.5,0, 523.3,440.0,392.0,0,
                 349.2,392.0,440.0,523.3, 587.3,0,523.3,0],
        bass: [174.6,0,130.8,0, 146.8,0,130.8,0],
        arpMs: 260, melMs: 520, bassMs: 1040,
      },
      { // L4: Ab major – Cloud Kingdom (dreamy, floating)
        pad: [415.3, 523.3, 622.3],
        arp: [415.3,523.3,622.3,523.3, 415.3,0,466.2,523.3,
              622.3,698.5,622.3,0,     523.3,466.2,415.3,523.3],
        melody: [622.3,0,523.3,0, 466.2,415.3,466.2,0,
                 523.3,0,622.3,0, 523.3,466.2,415.3,0],
        bass: [207.7,0,155.6,0, 174.6,0,155.6,0],
        arpMs: 280, melMs: 560, bassMs: 1120,
      },
      { // L5: Eb minor – Cosmic Peak (epic, emotional)
        pad: [311.1, 370.0, 466.2],
        arp: [311.1,370.0,466.2,370.0, 311.1,0,415.3,466.2,
              554.4,622.3,554.4,0,     466.2,415.3,370.0,466.2],
        melody: [466.2,554.4,622.3,0, 554.4,466.2,415.3,370.0,
                 311.1,370.0,415.3,466.2, 554.4,0,622.3,0],
        bass: [155.6,0,233.1,0, 207.7,0,233.1,0],
        arpMs: 230, melMs: 460, bassMs: 920,
      },
    ];

    const m = levels[levelIndex] || levels[0];

    // Soft sustained pad (very quiet warmth)
    ambientPadGain = audioCtx.createGain();
    ambientPadGain.gain.value = 0.012;
    ambientPadGain.connect(ambientMaster);
    m.pad.forEach(freq => {
      const o = audioCtx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq;
      o.connect(ambientPadGain);
      o.start();
      ambientOscillators.push(o);
    });

    // Arpeggio – triangle chimes, gentle broken chords
    let arpI = 0;
    ambientTimers.push(setInterval(() => {
      const f = m.arp[arpI % m.arp.length];
      if (f > 0) playMusicNote(f, m.arpMs * 2.5 / 1000, 0.03, 'triangle');
      arpI++;
    }, m.arpMs));

    // Melody – sine voice, longer notes
    let melI = 0;
    ambientTimers.push(setInterval(() => {
      const f = m.melody[melI % m.melody.length];
      if (f > 0) playMusicNote(f, m.melMs * 1.8 / 1000, 0.04, 'sine');
      melI++;
    }, m.melMs));

    // Bass – deep sine, half-note rhythm
    let bassI = 0;
    ambientTimers.push(setInterval(() => {
      const f = m.bass[bassI % m.bass.length];
      if (f > 0) playMusicNote(f, m.bassMs * 0.9 / 1000, 0.025, 'sine');
      bassI++;
    }, m.bassMs));
  }

  function stopAmbient() {
    ambientTimers.forEach(t => clearInterval(t));
    ambientTimers = [];
    if (ambientMaster) {
      try {
        ambientMaster.gain.exponentialRampToValueAtTime(0.001, (audioCtx ? audioCtx.currentTime : 0) + 1);
      } catch(e) {}
      const oscs = ambientOscillators;
      const master = ambientMaster;
      const pad = ambientPadGain;
      setTimeout(() => {
        oscs.forEach(o => { try { o.stop(); } catch(e) {} });
        try { master.disconnect(); } catch(e) {}
        if (pad) try { pad.disconnect(); } catch(e) {}
      }, 1200);
    }
    ambientOscillators = [];
    ambientPadGain = null;
    ambientMaster = null;
  }

  USC.audio = {
    ensureAudio, playTone,
    sfxCatchStar, sfxCatchGolden, sfxCatchShooting,
    sfxCometHit, sfxPowerUp, sfxLevelComplete, sfxStoryEnd,
    sfxShootingStarWarning, sfxDialogueAdvance, sfxGrumblesEncourage,
    sfxConfetti, startAmbient, stopAmbient,
  };
})();
