import type { CharacterId } from '../types';

/** The closing scene. Lines are chosen per character by relationship level in the engine. */
export const FINALE = {
  title: 'The Festival of Lights',
  opening: [
    'It\'s six o\'clock at Old Station.',
    'The platform is full. Clara has brought a chair from the shop. Amélie has brought forty loaves and a goat. Henri has brought a bench he made himself, perfectly level. Sofia has brought ribbon for everyone. Noah has brought nothing and is quietly holding the most lanterns.',
    'Elias checks his watch. Then he puts it away, because for once he doesn\'t need it.',
  ],
  train: 'Round the bend, slow and bright, comes the Festival Special. Every carriage has a lantern in the window. Every town down the line has lit its own.',
  nameReveal: 'Elias props the two halves of the map against the ticket-office window. Together they read:',
  closing: [
    'Nobody makes a speech. Elias tries, gets as far as "Well," and then just waves the train in.',
    'The lanterns go up one by one, all the way down the valley.',
  ],
  /** Shown with how many chapters were restored (completion, not score). */
  restoredNote: (restored: number) =>
    restored === 7
      ? 'All seven towns are restored, and every one of them is lit.'
      : `${restored} of 7 towns are fully restored. The others are lit anyway. Elias says that\'s what festivals are for.`,
  /** One line each at the festival, by relationship level band (0–1, 2–3, 4). */
  farewells: {
    clara: ['Clara nods at you, which from Clara is a hug.', 'Clara hands you the good string. "For next year."', 'Clara hugs you, briefly, and denies it afterwards.'],
    amelie: ['Amélie waves a loaf at you.', 'Amélie saves you the first slice of lanthorn loaf.', 'Amélie has named the goat\'s new kid after you. You\'re not sure how to feel.'],
    noah: ['Noah raises one lantern in your direction.', 'Noah points out an owl on the signal post, just for you.', 'Noah stands next to you and says, "Good." It covers everything.'],
    henri: ['Henri gives you a short, approving nod.', 'Henri shakes your hand. Your hand will recover.', 'Henri tells you about his mother\'s bread. He\'s never told anyone.'],
    sofia: ['Sofia blows you a kiss from across the platform.', 'Sofia ties a ribbon round your wrist: "Market Cross colours."', 'Sofia has put you on her map in gold ink. Nobody else is in gold.'],
    elias: ['Elias shakes your hand. "Thank you."', 'Elias gives you the ticket punched "E.M.". "It\'s next year," he says.', 'Elias gives you his old porter\'s cap. It still doesn\'t fit anyone.'],
  } satisfies Record<CharacterId, [string, string, string]>,
};
