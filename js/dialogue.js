// ── All Story Dialogue ──────────────────────────────────────────────
(function() {

  USC.dialogue = {
    levels: [
      // ── Level 1: Red Stars ────────────────────────────────────────
      {
        intro: [
          { speaker: 'narrator', text: '{NAME} looked up at the sky.' },
          { speaker: 'unicorn', expression: 'surprised', text: 'Oh no! The rainbow is GONE!' },
          { speaker: 'narrator', text: 'A big silly cloud floated over.' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"Um... yeah. That was me."' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"I sneezed SO hard the rainbow broke into a million tiny stars!"' },
          { speaker: 'unicorn', expression: 'normal', text: '"That must have been some sneeze."' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"My name is Grumbles. I have a very big nose. I can\'t help it."' },
          { speaker: 'grumbles', expression: 'normal', text: '"I tried to fix it but every time I blow on them they go further away."' },
          { speaker: 'unicorn', expression: 'happy', text: '"Don\'t worry, Grumbles! I can help!"' },
          { speaker: 'grumbles', expression: 'happy', text: '"Really?! Can you catch the red ones first? Red is the loudest color and it\'s giving me a headache."' },
        ],
        complete: [
          { speaker: 'grumbles', expression: 'surprised', text: '"You caught them! You caught them with your FACE!"' },
          { speaker: 'unicorn', expression: 'happy', text: '"Look! The first part of the rainbow is back!"' },
          { speaker: 'grumbles', expression: 'happy', text: '"I helped by staying out of the way. That counts."' },
        ],
      },

      // ── Level 2: Orange & Yellow ──────────────────────────────────
      {
        intro: [
          { speaker: 'grumbles', expression: 'embarrassed', text: '"So... I also kind of knocked some comets loose."' },
          { speaker: 'unicorn', expression: 'surprised', text: '"Comets?!"' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"They were just sitting there! On a shelf! A sky shelf!"' },
          { speaker: 'grumbles', expression: 'normal', text: '"They won\'t hurt you... much. Okay they\'ll bonk you. But you\'re tough, right?"' },
          { speaker: 'unicorn', expression: 'normal', text: '"I\'ll watch out for them. Let\'s get those orange and yellow stars!"' },
        ],
        complete: [
          { speaker: 'grumbles', expression: 'happy', text: '"WOO HOO! You did it again!"' },
          { speaker: 'grumbles', expression: 'normal', text: '"I wish I could catch things. I\'m a cloud. I just rain on things."' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"Let me try to sneeze the next ones into place..."' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"...okay that made them worse. Your turn again."' },
        ],
      },

      // ── Level 3: Wiggly Green Stars ───────────────────────────────
      {
        intro: [
          { speaker: 'grumbles', expression: 'surprised', text: '"The green stars are being silly! They wiggle back and forth!"' },
          { speaker: 'unicorn', expression: 'normal', text: '"Why are they doing that?"' },
          { speaker: 'grumbles', expression: 'happy', text: '"They\'re ticklish! Every time I touch them they wiggle!"' },
          { speaker: 'grumbles', expression: 'normal', text: '"Oh! I also found some shiny spinny things on the ground."' },
          { speaker: 'grumbles', expression: 'normal', text: '"I don\'t know what they do but they look important. Maybe they\'ll help?"' },
        ],
        complete: [
          { speaker: 'grumbles', expression: 'happy', text: '"You caught the wiggly ones! That was tricky!"' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"I tried using a power-up myself. It just made me sparkly."' },
          { speaker: 'grumbles', expression: 'normal', text: '"Which is nice. But not helpful."' },
          { speaker: 'grumbles', expression: 'happy', text: '"You\'re really good at this. Is it just a {NAME} thing?"' },
        ],
      },

      // ── Level 4: Blue Stars Up High ───────────────────────────────
      {
        intro: [
          { speaker: 'grumbles', expression: 'surprised', text: '"Almost there! But the blue stars floated way up high!"' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"I went up to check. It is VERY high. I got dizzy."' },
          { speaker: 'unicorn', expression: 'normal', text: '"But you live in the sky."' },
          { speaker: 'grumbles', expression: 'embarrassed', text: '"...that is a good point."' },
          { speaker: 'grumbles', expression: 'happy', text: '"You\'ll need to FLY! Press UP to jump and fly!"' },
          { speaker: 'grumbles', expression: 'normal', text: '"Oh, and watch for shooting stars! They\'re fast and very bad at steering."' },
        ],
        complete: [
          { speaker: 'grumbles', expression: 'surprised', text: '"AMAZING! You can fly!"' },
          { speaker: 'grumbles', expression: 'normal', text: '"Only one color left. What if we can\'t do it?"' },
          { speaker: 'grumbles', expression: 'normal', text: '"What if the sky stays broken forever?"' },
          { speaker: 'narrator', text: '{NAME} gave Grumbles a look.' },
          { speaker: 'grumbles', expression: 'happy', text: '"Okay. Okay you\'re right. One more. We got this."' },
          { speaker: 'grumbles', expression: 'happy', text: '"Mostly you. But also a tiny bit me."' },
        ],
      },

      // ── Level 5: The Purple Finale ────────────────────────────────
      {
        intro: [
          { speaker: 'grumbles', expression: 'happy', text: '"THE LAST COLOR! Purple!"' },
          { speaker: 'grumbles', expression: 'happy', text: '"You are the bravest, star-catchiest unicorn I have ever met."' },
          { speaker: 'grumbles', expression: 'happy', text: '"And I\'ve met... well, you\'re the first one. But still!"' },
          { speaker: 'grumbles', expression: 'normal', text: '"I want to help! I\'ll blow lots of power-ups your way."' },
          { speaker: 'grumbles', expression: 'happy', text: '"This is it, {NAME}! YOU CAN DO IT!"' },
        ],
        complete: [],
        encourage: [
          { at: 5,  speaker: 'grumbles', expression: 'happy', text: 'Keep going, {NAME}!' },
          { at: 10, speaker: 'grumbles', expression: 'happy', text: 'Halfway! You\'re AMAZING!' },
          { at: 15, speaker: 'grumbles', expression: 'surprised', text: 'ALMOST THERE!!!' },
        ],
      },
    ],

    // ── Ending Scene ────────────────────────────────────────────────
    ending: [
      { speaker: 'grumbles', expression: 'surprised', text: 'YOU DID IT!!!' },
      { speaker: 'unicorn', expression: 'happy', text: 'The rainbow is back!' },
      { speaker: 'grumbles', expression: 'happy', text: '"It is the most beautiful rainbow EVER."' },
      { speaker: 'narrator', text: '{NAME} danced under the colors.' },
      { speaker: 'narrator', text: 'Even Grumbles smiled.' },
      { speaker: 'grumbles', expression: 'embarrassed', text: '"I\'m not crying. I\'m... precipitating."' },
      { speaker: 'grumbles', expression: 'embarrassed', text: '"Sorry about the sneeze."' },
      { speaker: 'unicorn', expression: 'happy', text: '"That\'s okay! That was really fun!"' },
      { speaker: 'narrator', text: 'And they all lived happily -- and colorfully -- ever after.' },
      { speaker: 'narrator', text: 'THE END... until Grumbles sneezes again.' },
    ],

    // ── Retry Encouragements ────────────────────────────────────────
    retry: [
      'You almost had it! Try again!',
      'That was SO close! One more time!',
      "Don't worry, {NAME}! You got this!",
      'Ooh, those stars are tricky! Let\'s go again!',
    ],
  };
})();
