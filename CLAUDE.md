# Unicorn Star Catcher

Browser-based 2D game. A customizable unicorn catches falling stars. Two modes: **Classic** (60-second arcade) and **Story** (5-level narrative with Grumbles the cloud). Built for a 7-year-old co-designer.

## Tech Stack

- Vanilla JavaScript, no build step, no npm, no dependencies
- Canvas 2D for all rendering (no sprites — everything is procedural bezier curves, ellipses, arcs)
- Web Audio API for all sound (no audio files — synthesized tones, chimes, ambient music)
- Single `index.html` entry point loads scripts in order via `<script>` tags

## Architecture

**Global namespace**: `window.USC = {}` created in index.html before any scripts load. All modules attach to it.

**Module pattern**: Each JS file is an IIFE that exposes its public API on `USC`:
```
USC.audio     — sound effects + per-level ambient music
USC.levels    — level configurations
USC.dialogue  — all story text
USC.renderer  — drawing functions, particles, effects
USC.story     — scene system, characters, transitions
USC.ui        — HUD, color picker, preview, game over
USC.state     — mutable shared game state (set up by game.js)
```

**Script load order matters** (each file may depend on earlier ones):
1. audio.js (no deps)
2. levels.js (no deps)
3. dialogue.js (no deps)
4. renderer.js
5. story.js (uses renderer, dialogue, audio)
6. ui.js (uses renderer)
7. game.js (uses everything; initializes USC.state; starts game loop)

## File Responsibilities

| File | What it does |
|------|-------------|
| `index.html` | Canvas element, name screen HTML, script tags, USC init |
| `style.css` | Start screen styling, mode toggle, color picker, animations |
| `js/audio.js` | `playTone()`, SFX functions, ambient music system (pad + arp + melody + bass layers) |
| `js/levels.js` | 5 story level configs: star colors, targets, spawn rates, enemy toggles, background definitions |
| `js/dialogue.js` | All dialogue as `{ speaker, expression, text }` objects. Speakers: `'unicorn'`, `'grumbles'`, `'narrator'` |
| `js/renderer.js` | `hslToHex`, `getAnimatedTheme`, `drawUnicorn`, backgrounds (5 unique environments), particles, screen shake, score popups, confetti |
| `js/story.js` | Scene system (`startScene`/`advanceLine`/`drawScene`), Grumbles character (4 expressions), speech bubbles, narration boxes, fade transitions, celebration sequence |
| `js/ui.js` | `THEMES` (6 HSL-based color themes), color picker builder, preview canvas animation, HUD drawing, rainbow progress arcs, game over screens |
| `js/game.js` | State initialization, input handling, game loop (`update`→`draw`), physics, collision, spawning, story flow control |

## Key Patterns

**Theme system**: Themes are HSL parameter objects (`hueCenter`, `hueRange`, `maneSpread`, `bodySat`, etc.), not static hex colors. `getAnimatedTheme(theme, frameCount)` produces animated colors each frame. All themes cycle colors — rainbow cycles fast through all hues, others oscillate within their range.

**Story flow**: `storyPhase` drives everything: `'intro'` → `'playing'` → `'complete'` → next level or `'ending'`. Transitions between phases use fade-to-black (`startTransition('out', callback)`). The callback fires at full black, then it fades back in.

**Dialogue types**: `speaker: 'unicorn'` or `'grumbles'` renders as a speech bubble above the character. `speaker: 'narrator'` renders as a Stardew Valley-style frame below the characters.

**Star spawning**: Stars can fall down (default), wiggle horizontally (`wiggly: true`), or float in from the sides (`floatingStars: true` for blue level — forces player to fly).

## Game State

All mutable state lives in `USC.state`. Key fields:
- `gameMode`: `'classic'` or `'story'`
- `storyPhase`: `'intro'`, `'playing'`, `'complete'`, `'ending'`
- `storyLevel`: 0-4
- `selectedTheme`: index into `USC.ui.THEMES`
- `unicorn`: `{ x, y, w, h, speed, vy, grounded }`
- `stars`, `comets`, `shootingStars`, `powerUps`: entity arrays
- `frameCount`: incremented once per loop iteration

## Ambient Music

Each level has a unique soundtrack in its key signature (C→D→F→Ab→Ebm). Four layers per level:
- **Pad**: Quiet sustained sine chord
- **Arpeggio**: Triangle-wave chime pattern (~220-280ms per note)
- **Melody**: Sine-wave longer notes (~440-560ms)
- **Bass**: Deep sine half-notes

All routed through a master gain node for fade-in/out.

## Things to Watch Out For

- **Load order**: ui.js defines `THEMES` and assigns `USC.THEMES`. renderer.js must load before ui.js (ui.js calls `USC.renderer.hslToHex` in `buildColorPicker`).
- **Save/restore**: All drawing functions that modify canvas state must `ctx.save()` / `ctx.restore()`. State leaks between files cause hard-to-debug rendering issues.
- **Transition bug pattern**: When `storyPhase` changes mid-transition (e.g., `'intro'` → `'playing'`), `updateTransition()` must still be called during the new phase to complete the fade-in. game.js handles this explicitly.
- **Preview loop**: The preview unicorn animation runs via `requestAnimationFrame`. It's stopped when the game starts (`stopPreview()`) and restarted when returning home (`startPreview()`).
- **Classic mode unchanged**: Story mode changes should never affect Classic mode behavior. Always test both after changes.

## Debugging

```js
// In browser console:
USC.state                        // inspect all game state
USC.state.loopRunning = false    // pause game
USC.state.storyStarsCaught = 99  // skip to level complete
USC.audio.playTone(440, 0.3)     // test audio
USC.THEMES                       // see theme definitions
```
