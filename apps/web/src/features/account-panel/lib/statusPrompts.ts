/** Ideas for a custom status. */
const PROMPTS = [
  'What have you been playing?',
  'What have you been listening to?',
  'What have you been watching?',
  'What have you been reading?',
  'If your life had a theme song...',
  'Favorite anime lately?',
  'Last song stuck in your head?',
  'Latest hobby?',
  'Today I learned...',
];

export const getRandomPrompt = () => PROMPTS[Math.floor(Math.random() * PROMPTS.length)] ?? '';
