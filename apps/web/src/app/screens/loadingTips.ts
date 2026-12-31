const TIPS = [
  'Group DMs can have up to ten members.',
  'Two vertical bars on each side of a text make it a spoiler.',
  'Three backticks around a text make it a code block.',
  'A line that starts with > is a quote.',
  'Shift and Enter start a new line without sending your message.',
  'You can make your own theme in the settings.',
  'Clan tags, avatar decorations and profile effects can each be turned off in the settings.',
];

export const getLoadingTip = () => TIPS[Math.floor(Math.random() * TIPS.length)];
