import type { Endpoints } from '@core/endpoints';
import type { AppDispatcher } from '@core/events';
import type { Gateway } from '@core/gateway';
import type { PermissionReader } from '@core/permissions';
import type { Rest } from '@core/rest';
import type { Stores } from '@core/stores';
import type { MentionRules, UnreadReader } from '@core/unreads';
import type { VoiceBrowser } from '@core/voice/browser';
import type { LoadEncryption } from '@core/voice/e2ee/types';
import type { NativeVoice } from '@core/voice/native/types';

/** Like `localStorage`. Nothing secret goes in it. */
export type ClientStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** What actions are made from. */
export interface ActionContext {
  endpoints: Endpoints;
  rest: Rest;
  gateway: Gateway;
  dispatcher: AppDispatcher;
  stores: Stores;
  storage?: ClientStorage;
  permissions: PermissionReader;
  unreads: UnreadReader;
  mentions: MentionRules;

  /** Null where there can't be calls. */
  voiceBrowser: VoiceBrowser | null;

  /** Takes the place of the browser's calls in the desktop app. */
  nativeVoice?: NativeVoice;

  /** Opens the Spotify app. Missing where it isn't installed. */
  openSpotify?: () => void;

  /** For end-to-end encrypted calls. */
  loadEncryption?: LoadEncryption;
}
