import { ActivityType } from '@discord/core';
import { flag, list, number, object, oneOf, orNull, required, text } from './schema';

/** What a program says about itself. The pictures are names from its app on Discord, or addresses. */
export interface SentActivity {
  name?: string;
  type?: number;
  status_display_type?: number;
  state?: string;
  state_url?: string;
  details?: string;
  details_url?: string;
  timestamps?: { start?: number; end?: number };

  assets?: {
    large_image?: string;
    large_text?: string;
    large_url?: string;
    small_image?: string;
    small_text?: string;
    small_url?: string;
    invite_cover_image?: string;
  };

  party?: { id?: string; size?: [number, number]; privacy?: number };
  secrets?: { match?: string; join?: string; spectate?: string };
  buttons?: { label: string; url: string }[];
  instance?: boolean;
  supported_platforms?: string[];
}

/** Who can join a party without asking. */
export const PartyPrivacy = { Private: 0, Public: 1 };

const PLATFORMS = ['desktop', 'xbox', 'samsung', 'ios', 'android', 'embedded', 'ps4', 'ps5'];
const TYPES = [ActivityType.Playing, ActivityType.Listening, ActivityType.Watching, ActivityType.Competing];

/** The name, the state or the details. */
const STATUS_DISPLAY_TYPES = [0, 1, 2];

const link = text(1, 256, { link: true });
const line = text(2, 128);
const image = text(1, 300);

const activity = object({
  name: text(1, 128),
  state: line,
  state_url: link,
  details: line,
  details_url: link,
  timestamps: object({ start: number(1), end: number(1) }),

  assets: object({
    large_image: image,
    large_text: line,
    large_url: link,
    small_image: image,
    small_text: line,
    small_url: link,
    invite_cover_image: image,
  }),

  party: object({
    id: line,
    size: list(number(0), { length: 2 }),
    privacy: oneOf(Object.values(PartyPrivacy)),
  }),

  secrets: object({ match: line, join: line, spectate: line }),
  
buttons: list(object({ label: required(text(1, 32)), url: required(text(1, 512, { link: true })) }), {
    min: 1,
    max: 2,
  }),
  
instance: flag,
  supported_platforms: list(oneOf(PLATFORMS), { min: 1, max: 10 }),
  type: oneOf(TYPES),
  status_display_type: oneOf(STATUS_DISPLAY_TYPES),
});

/** What's wrong with the arguments, or null. */
export const checkActivityArgs = (args: unknown) => {
  return required(object({ pid: number(0), activity: orNull(activity) }))('value', args);
};
