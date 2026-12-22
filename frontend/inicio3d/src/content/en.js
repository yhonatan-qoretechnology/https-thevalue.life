/* English copy for the 3D home. Same shape as es.js. */
import es from './es.js';

const IMG = 'assets/web/img/app/';

export default {
  ...es,
  lang: 'en',
  preloader: {
    micro: 'Preparing your 300-day journey',
    fallback: 'Your browser does not show 3D. Here is the light version.'
  },
  hold: { label: 'Press and hold to open', alt: 'or scroll', cue: 'Scroll', done: 'Open' },
  sound: { on: 'Turn sound off', off: 'Turn sound on' },
  railLabel: 'Home chapters',

  hero: {
    title: ['Discover your purpose. Become the version of yourself you always ', { g: 'dreamed of.' }],
    text: 'A 300-day program to get to know yourself, change the way you think and measure your growth with your own data.',
    cta: { label: 'Start free', href: '#membresia' },
    trial: ['days of Pro free, no card needed.']
  },

  problem: {
    kicker: 'The problem',
    title: ['Plenty of content. ', { g: 'No path.' }],
    text: 'A half-finished course, a habit app you no longer open and a notebook of resolutions. Each one goes its own way and none tells you whether you are moving forward.',
    pieces: ['A half-finished course', 'A habit app', 'A notebook', 'Random meditation'],
    meter: { label: 'Your real progress', value: 'Not measured' }
  },

  solution: {
    ...es.solution,
    kicker: 'The Value',
    title: ['All your personal growth, ', { g: 'in one place.' }],
    text: 'Learning, analysis, daily tasks, nutrition, exercise, sleep and community, connected in one method. Eleven modules: an album you complete in 300 days.',
    facts: [['300', 'program days'], ['11', 'programs in 4 stages'], ['1', 'ICP every week']],
    modules: es.solution.modules.map(function (m, i) {
      return [['Beliefs', 'Map of your life', 'Forgiveness', 'Values', 'Strengths', 'Emotions', 'Purpose', 'Level of awareness', 'Gratitude', 'Abundance', 'Visualization'][i], m[1]];
    })
  },

  personal: {
    kicker: 'Your program',
    title: ['A plan that fits ', { g: 'you.' }],
    text: 'You choose your program when you create your profile. Exercise and nutrition are built around it, and you can change it any time in My profile.',
    states: [
      { id: 'basico', label: 'Basic', text: 'Each day you just tick whether you did the task. No amounts, no logs.' },
      { id: 'intermedio', label: 'Intermediate', text: 'Guided routines and a meal plan with portions. You log the essentials.' },
      { id: 'avanzado', label: 'Advanced', text: 'Demanding routines, sets and loads, and your calories and macros in detail.' }
    ]
  },

  demo: {
    kicker: 'The app',
    title: ['This is your day ', { g: 'in the app.' }],
    note: 'Real The Value screens with sample data.',
    scenes: [
      { img: IMG + 'inicio.webp', title: 'Your next step', text: 'The app tells you what to do today, in the right order.',
        cards: [['Day 1 of 300', 'Your journey starts here'], ['Take the Beliefs test', 'Five questions, a couple of minutes']] },
      { img: IMG + 'creencias.webp', title: 'Daily tasks', text: 'Each module, with its test, its steps and its log.',
        cards: [['What you believe decides', "Today's lesson"], ['Test · Lessons · Log', 'Always in the same order']] },
      { img: IMG + 'evolucion.webp', title: 'My evolution', text: 'How you are changing, with what you log. It is not a score.',
        cards: [['Your ICP, every week', 'Personal Growth Index'], ['Mental · Emotional · Spiritual · Behavioral', 'The four areas it measures']] }
    ]
  },

  evolution: {
    kicker: '300 days',
    title: ['Every day leaves ', { g: 'a layer.' }],
    text: 'What you practice is not lost: it adds up. Your journey is organized in three 100-day stages.',
    stages: [['Days 1–100', 'Build the foundations'], ['Days 101–200', 'Develop your potential'], ['Days 201–300', 'Transform and consolidate']]
  },

  stat: {
    ...es.stat,
    title: ['1% a day goes unnoticed. ', { g: 'In 300 days, it changes everything.' }],
    text: 'Getting 1% better every day leaves you 19.8 times above your starting point on day 300.',
    note: 'A mathematical illustration: 1.01 to the power of 300 is 19.8. It is not a promise of results.',
    day: 'Day'
  },

  body: {
    ...es.body,
    kicker: 'Body and mind',
    title: ['Train, eat better and grow, ', { g: 'in the same app.' }],
    items: [
      ['Workouts', 'Guided routines with photos of each exercise, countdown and live calories.'],
      ['Nutrition', 'Calories and macros for your goal, daily plans and recipes with their values.'],
      ['Sleep and measurements', 'Your hours of rest, your weight and measurements, with their trend.'],
      ['A coach that knows you', 'Reminds you to drink water and celebrates your wins, with your real data.']
    ],
    notes: [
      ['Time to train', 'Guided routine · 20 min'],
      ['Water', '6 of 8 glasses today'],
      ['Sleep', '7 h 30 min of rest'],
      ['My journal', 'Saved from Gratitude']
    ],
    notesLabel: 'Examples'
  },

  close: {
    title: ['Your day 1 ', { g: 'starts today.' }],
    text: '300 days to get to know yourself, change the way you think and see your progress with your own data.',
    trial: ['Try it for ', '#days', ' days with all of Pro unlocked. No card, no commitment.'],
    main: { label: 'Start free', href: '#membresia' },
    second: { label: 'See plans', href: '#planes' },
    login: { pre: 'Already have an account?', label: 'Log in', href: 'app/' },
    secure: 'Secure payment with Stripe or PayPal'
  },

  chapters: ['Home', 'The problem', 'All in one place', 'Your program', 'The app', '300 days', '1% a day', 'Body and mind', 'Day 1'],
  fallbackObject: 'The Value logo'
};
