import type { Message } from './message';
import type { SavedMessage } from './savedMessage';
import type { ScheduledEvent } from './scheduledEvent';
import type { StageInstance } from './guild';

/** Something that the user should hear about now. What their device shows or plays for it is up to the app. */
export type AppNotification =
  /** A message that pings. */
  | { type: 'message'; channelId: string; message: Message }

  /** A message in the channel that the user is looking at. It's only for a sound, for people who turned that on. */
  | { type: 'message-in-view'; channelId: string; message: Message }

  /** A new post in a forum. */
  | { type: 'post'; channelId: string }

  /** The stage's host wanted everyone to know. */
  | { type: 'stage-start'; channelId: string; stage: StageInstance }

  /** The user can speak in the stage that they're in. */
  | { type: 'speak-invite'; channelId: string; stage: StageInstance }

  /** An event that the user is interested in. */
  | { type: 'event-start'; event: ScheduledEvent }
  | { type: 'reminder'; channelId: string; savedMessage: SavedMessage };
