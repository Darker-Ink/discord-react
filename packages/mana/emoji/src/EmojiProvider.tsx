import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  getDefaultEmojiURL,
  getUnicodeEmojiBySurrogates,
  MessageResolversContext,
  useMessageResolvers,
  type EmojiURLOptions,
  type MessageResolvers,
} from '@discord-mana/messages';

import { TEXT } from './text';

/** The emoji artwork sets of emoji-sprites. */
export const EMOJI_SETS = ['twemoji', 'noto', 'fluent'] as const;

export type EmojiSet = (typeof EMOJI_SETS)[number];

/** The resolvers that give unicode emoji their artwork. */
export type EmojiResolvers = Required<Pick<MessageResolvers, 'getEmojiSprite'>>;

const SHEETS = {
  twemoji: () => import('./sheets/twemoji'),
  noto: () => import('./sheets/noto'),
  fluent: () => import('./sheets/fluent'),
} satisfies Record<EmojiSet, unknown>;

const loading = new Map<EmojiSet, Promise<EmojiResolvers>>();
const loaded = new Map<EmojiSet, EmojiResolvers>();

/**
 * Loads a set's emoji lookup (the emoji data is a separate chunk) and returns resolvers to merge into
 * `MessageResolvers`. Calling it early also preloads the set for `EmojiProvider`.
 */
export const loadEmojiResolvers = (set: EmojiSet = 'twemoji'): Promise<EmojiResolvers> => {
  let promise = loading.get(set);
  if (promise == null) {
    promise = Promise.all([import('./sprites'), SHEETS[set]()]).then(([{ createGetEmojiSprite }, sheets]) => {
      const resolvers = { getEmojiSprite: createGetEmojiSprite(sheets.default) };
      loaded.set(set, resolvers);
      return resolvers;
    });
    loading.set(set, promise);
  }
  return promise;
};

/** Until the biggest sheet of a set is here, so that emoji don't disappear for a moment when the set changes. */
const loadSheet = async ({ getEmojiSprite }: EmojiResolvers) => {
  const image = new Image();

  image.src = getEmojiSprite({ name: '😀' })?.url ?? '';
  await image.decode().catch(() => {});
};

/** A set's resolvers, or `null` until they have loaded. Another set replaces them once it's ready to show. */
export const useEmojiResolvers = (set: EmojiSet = 'twemoji') => {
  const [resolvers, setResolvers] = useState(() => loaded.get(set) ?? null);
  const shown = useRef(resolvers);

  useEffect(() => {
    let current = true;
    const isShowingOther = shown.current != null;

    void loadEmojiResolvers(set).then(async (next) => {
      if (isShowingOther) await loadSheet(next);

      if (!current) return;

      shown.current = next;
      setResolvers(next);
    });

    return () => {
      current = false;
    };
  }, [set]);

  return resolvers;
};

export interface EmojiProviderProps {
  /** The artwork unicode emoji are drawn with. */
  set?: EmojiSet;

  /**
   * An image file for a unicode emoji that the sheets don't have: those of people with two different skin tones.
   * Without it they're text.
   */
  getMissingImage?: (surrogates: string) => string | null;

  children?: ReactNode;
}

const addMissingImages = (resolvers: EmojiResolvers, getMissingImage: (surrogates: string) => string | null) => ({
  ...resolvers,

  getEmojiURL: (emoji: EmojiURLOptions) => {
    if (emoji.id != null) return getDefaultEmojiURL(emoji);
    if (emoji.name == null || resolvers.getEmojiSprite({ name: emoji.name }) != null) return null;

    const known = getUnicodeEmojiBySurrogates(emoji.name);

    return known != null && !TEXT.test(emoji.name) ? getMissingImage(known.surrogates) : null;
  },
});

/**
 * Draws every unicode emoji inside it (messages, markdown, reactions, the chat input, profiles, the emoji picker)
 * with a set's artwork instead of the system's emoji font. Emoji show as text until the set has loaded.
 */
export const EmojiProvider = ({ set = 'twemoji', getMissingImage, children }: EmojiProviderProps) => {
  const parent = useMessageResolvers();
  const resolvers = useEmojiResolvers(set);

  const value = useMemo(() => {
    if (resolvers == null) return parent;

    return { ...parent, ...(getMissingImage ? addMissingImages(resolvers, getMissingImage) : resolvers) };
  }, [parent, resolvers, getMissingImage]);

  return <MessageResolversContext.Provider value={value}>{children}</MessageResolversContext.Provider>;
};

EmojiProvider.displayName = 'EmojiProvider';
