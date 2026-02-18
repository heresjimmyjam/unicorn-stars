// ── Level Configurations ────────────────────────────────────────────
(function() {

  const STORY_LEVELS = [
    {
      title: 'The Red Stars',
      starColor: '#ff4466', starStroke: '#cc2244', glowColor: '#ff4466',
      target: 15, time: 50, spawnRate: 50, starSpeed: 2.2,
      comets: false, shootingStars: false, powerUps: false,
      background: {
        type: 'sunset_plains',
        skyColors: ['#1a0505', '#3a1208', '#8a3318', '#cc5522', '#ff8844', '#ffbb66'],
        groundColor: '#3a5a2a',
        groundHighlight: '#5a8a3a',
      },
    },
    {
      title: 'Orange and Yellow',
      starColor: '#ffaa22', starStroke: '#dd8800', glowColor: '#ffcc44',
      target: 18, time: 50, spawnRate: 45, starSpeed: 2.5,
      comets: true, cometRate: 200, shootingStars: false, powerUps: false,
      background: {
        type: 'autumn_forest',
        skyColors: ['#0a0500', '#2a1800', '#664422', '#aa7733', '#ddaa44', '#eedd77'],
        groundColor: '#4a3a1a',
        groundHighlight: '#6a5a2a',
      },
    },
    {
      title: 'Wiggly Green Stars',
      starColor: '#44dd66', starStroke: '#22aa44', glowColor: '#66ff88',
      target: 18, time: 55, spawnRate: 45, starSpeed: 2.5,
      comets: true, cometRate: 150, shootingStars: false, powerUps: true, powerUpRate: 350,
      wiggly: true,
      background: {
        type: 'enchanted_meadow',
        skyColors: ['#050f0a', '#0a2a1a', '#1a4a3a', '#2a6a55', '#448870', '#66aa88'],
        groundColor: '#2a5a2a',
        groundHighlight: '#3a8a3a',
      },
    },
    {
      title: 'Blue Stars Up High',
      starColor: '#4488ff', starStroke: '#2266dd', glowColor: '#66aaff',
      target: 15, time: 55, spawnRate: 50, starSpeed: 1.8,
      comets: true, cometRate: 160, shootingStars: true, shootingStarRate: 250,
      powerUps: true, powerUpRate: 300,
      floatingStars: true,
      background: {
        type: 'cloud_kingdom',
        skyColors: ['#020218', '#060840', '#0e1866', '#1a3399', '#2850bb'],
        groundColor: '#8899bb',
        groundHighlight: '#aabbdd',
      },
    },
    {
      title: 'The Purple Finale',
      starColor: '#aa44ff', starStroke: '#8822dd', glowColor: '#cc66ff',
      target: 20, time: 60, spawnRate: 40, starSpeed: 2.8,
      comets: true, cometRate: 140, shootingStars: true, shootingStarRate: 200,
      powerUps: true, powerUpRate: 250,
      background: {
        type: 'cosmic_peak',
        skyColors: ['#020008', '#080018', '#120030', '#1e0050', '#2a0068'],
        groundColor: '#1a1a2a',
        groundHighlight: '#2a2a4a',
      },
      encourageAt: [5, 10, 15],
    },
  ];

  USC.levels = {
    STORY_LEVELS,
  };
})();
