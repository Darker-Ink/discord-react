import type {
  APIMessage,
  APIReaction,
  APIStickerItem,
  MessageActivityType,
  PollLayoutType,
} from 'discord-api-types/v10';
import type { UsedCommand } from './command';
import type { Member } from './guild';
import type { ServerHubNews } from './serverHub';
import type { User } from './user';

export interface OutgoingFile {
  file: File;

  /** Without it, it's the name of the file. */
  filename?: string;

  /** Alt text. */
  description?: string | null;

  isSpoiler?: boolean;

  /** A small version of another file in the message. */
  isThumbnail?: boolean;

  /** Of a voice message, in seconds. */
  duration?: number;

  /** Of a voice message, in base64. */
  waveform?: string;

  /** Set for files that already started uploading. */
  uploadId?: string;
}

export interface MessagePin {
  pinned_at: string;
  message: Message;
}

/** What the user writes, before it's sent. */
export interface OutgoingMessage {
  /** It isn't sent as a message of its own when it's empty and there's nothing else. */
  content: string;

  reply?: { message: Message; mention: boolean };
  files?: OutgoingFile[];
  stickers?: APIStickerItem[];
  poll?: OutgoingPoll;

  /** Asks people to do the same. */
  activity?: OutgoingActivity;

  /** Colors of the app that others can try from the message. */
  sharedTheme?: SharedTheme;

  /** Read out loud to everyone who has the channel open. */
  isTts?: boolean;

  /** Without a notification. `@silent` in front of the text does the same. */
  isSilent?: boolean;

  /** The only file is a recording. */
  isVoiceMessage?: boolean;
}

/** An invite to something that the user does. */
export interface OutgoingActivity {
  type: MessageActivityType;
  party_id: string;
  session_id: string;
}

export interface SharedTheme {
  /** Hex, without the `#`. */
  colors: string[];

  gradient_angle: number;

  /** How much of the colors shows, in percent. */
  base_mix: number;

  base_theme?: number;
}

export interface OutgoingPoll {
  question: { text: string };
  answers: { poll_media: { text?: string; emoji?: { id?: string; name: string } } }[];
  allow_multiselect: boolean;

  /** In hours. */
  duration: number;

  layout_type: PollLayoutType;
}

/** Only one of the two is there. Neither is when it was taken back. */
export interface SendResult {
  message?: Message;
  error?: SendError;
}

/** A file that uploads while the user is still writing the message. */
export interface DraftUpload {
  id: string;
  file: OutgoingFile;
  status: 'uploading' | 'done' | 'failed';

  /** From 0 to 1. */
  progress: number;

  error?: SendError;
}

export type Reaction = APIReaction;

/** Why a message wasn't sent. */
export interface SendError {
  /** The answer's. Missing when Discord couldn't be reached, or the user closed its captcha. */
  status?: number;

  /** Discord's error code, or 0 when it has none. */
  code: number;

  /** Discord's own words. Null when it gave none. */
  message: string | null;

  /** What was thrown, for forms that show what went wrong themselves. */
  cause: unknown;
}

export interface BlockedByAutomod {
  /** Why, in the words of the server. */
  reason?: string;

  /** The message is there, only its edit isn't. */
  isEdit: boolean;
}

export interface Message extends Omit<APIMessage, 'author' | 'nonce' | 'referenced_message'> {
  author: User;
  guild_id?: string;
  member?: Omit<Member, 'user_id'>;
  nonce?: string | number;

  /** The message a reply is for. Null when it was deleted, undefined when Discord didn't send it. */
  referenced_message?: Message | null;

  /** In channels that are linked to a game: who the author is there. Discord leaves it out of many copies. */
  lobby_member?: { additional_name?: string | null } | null;

  /** Only on messages from the server's hub. */
  guild_space_data?: ServerHubNews | null;

  /** Only on messages this client is sending or failed to send. */
  sendState?: 'sending' | 'failed';

  sendError?: SendError;

  /** The files that go with it, and how much of them is uploaded, from 0 to 1. */
  upload?: { files: OutgoingFile[]; progress: number };

  blockedByAutomod?: BlockedByAutomod;

  /** What the user filled in for the command that it's the answer to. Discord only tells it when it's asked. */
  usedCommand?: UsedCommand;
}

/** Enough to say which message it is. */
export type MessageReference = Pick<Message, 'id' | 'channel_id'>;
