import { createActions, type ClientStorage } from '@core/actions';
import type { ClientProperties } from '@core/clientProperties';
import { DISCORD_ENDPOINTS, type Endpoints } from '@core/endpoints';
import { createDispatcher, type AppEvents } from '@core/events';
import { createGateway, type GatewayOptions } from '@core/gateway';
import { createRest, getLimitedTarget, type APIError, type ChallengeHandlers } from '@core/rest';
import { createReaders, createStores } from '@core/stores';
import { createForumReader } from '@core/threads';
import { createVoiceBrowser, type VoiceBrowser } from '@core/voice/browser';
import type { LoadEncryption } from '@core/voice/e2ee/types';
import type { NativeVoice } from '@core/voice/native/types';

export interface ClientOptions extends ChallengeHandlers, Pick<GatewayOptions, 'getEarlyConnection'> {
  getProperties: () => ClientProperties;

  /** The language that the client shows now. Discord answers in it. */
  getLocale: () => string;

  /** Overrides for a test server. */
  endpoints?: Partial<Endpoints>;

  /** Keeps what isn't saved yet for the next time the app opens. */
  storage?: ClientStorage;

  /** What calls are made with. It's the browser's own WebRTC where there is one. Without one, the user only shows up in the channel. */
  voiceBrowser?: VoiceBrowser | null;

  /** Discord's own module for calls, in the desktop app. It goes before the browser's. */
  nativeVoice?: NativeVoice;

  /** Opens the Spotify app, to play something in it. Only where it's installed. */
  openSpotify?: () => void;

  /** Most calls need it. They refuse clients without end-to-end encryption. */
  loadEncryption?: LoadEncryption;
}

export const createClient = ({
  getProperties,
  getLocale,
  onCaptcha,
  onMfa,
  storage,
  endpoints: overrides,
  voiceBrowser = createVoiceBrowser(),
  nativeVoice,
  openSpotify,
  loadEncryption,
  getEarlyConnection,
}: ClientOptions) => {
  const endpoints = { ...DISCORD_ENDPOINTS, ...overrides };
  const dispatcher = createDispatcher<AppEvents>();
  const stores = createStores(dispatcher);
  const readers = createReaders(stores);

  const onInvalidToken = () => actions.auth.end('invalid-token');

  const onError = (error: APIError) => {
    const target = getLimitedTarget(error);

    if (target === 'account') {
      dispatcher.dispatch('ACCOUNT_LIMITED', { error });
    } else if (target === 'guild') {
      dispatcher.dispatch('GUILD_LIMITED', { guildId: (error.body.guild_id as string | undefined) ?? null, error });
    }
  };

  const rest = createRest({
    endpoints,
    getProperties,
    getLocale,
    getToken: () => stores.session.getState().token,
    onCaptcha,
    onMfa,
    onInvalidToken,
    onError,
  });

  const gateway = createGateway({
    endpoints,
    getProperties,
    dispatcher,
    getEarlyConnection,
    onInvalidToken,
  });

  const actions = createActions({
    endpoints,
    rest,
    gateway,
    dispatcher,
    stores,
    storage,
    voiceBrowser,
    nativeVoice,
    openSpotify,
    loadEncryption,
    ...readers,
  });

  dispatcher.subscribe('LOGIN', rest.clearFingerprint);
  dispatcher.subscribe('LOGOUT', rest.forgetMfa);

  dispatcher.subscribe('READY', ({ newToken: token }) => {
    if (token) {
      dispatcher.dispatch('LOGIN', { token });
    }
  });

  return {
    ...dispatcher,
    ...actions,
    getProperties,
    endpoints,
    stores,
    ...readers,
    forums: createForumReader(stores, readers.unreads),
    rest,
    gateway,
  };
};

export type Client = ReturnType<typeof createClient>;
