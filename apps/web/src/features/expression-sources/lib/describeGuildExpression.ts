import { intl, t } from '@discord/i18n';
import type { ExpressionKind } from './types';

const TEXTS = {
  emoji: {
    current: t.EMOJI_POPOUT_CURRENT_GUILD_DESCRIPTION,
    joined: t.EMOJI_POPOUT_JOINED_GUILD_DESCRIPTION,
    discoverable: t.EMOJI_POPOUT_UNJOINED_DISCOVERABLE_GUILD_DESCRIPTION,
  },
  sticker: {
    current: t.STICKER_POPOUT_CURRENT_GUILD_DESCRIPTION,
    joined: t.STICKER_POPOUT_JOINED_GUILD_DESCRIPTION,
    discoverable: t.STICKER_POPOUT_UNJOINED_DISCOVERABLE_GUILD_DESCRIPTION,
  },
};

const NITRO_TEXTS = {
  emoji: {
    current: t.EMOJI_POPOUT_PREMIUM_CURRENT_GUILD_DESCRIPTION,
    joined: t.EMOJI_POPOUT_PREMIUM_JOINED_GUILD_DESCRIPTION,
    discoverable: t.EMOJI_POPOUT_PREMIUM_UNJOINED_DISCOVERABLE_GUILD_DESCRIPTION,
  },
  sticker: {
    current: t.STICKER_POPOUT_PREMIUM_CURRENT_GUILD_DESCRIPTION,
    joined: t.STICKER_POPOUT_PREMIUM_JOINED_GUILD_DESCRIPTION,
    discoverable: t.STICKER_POPOUT_PREMIUM_UNJOINED_DISCOVERABLE_GUILD_DESCRIPTION,
  },
};

/** Without Nitro, Discord's text has a link that advertises it. */
const PRIVATE_TEXTS = {
  emoji: t.EMOJI_POPOUT_PREMIUM_UNJOINED_PRIVATE_GUILD_DESCRIPTION,
  sticker: t.STICKER_POPOUT_PREMIUM_UNJOINED_PRIVATE_GUILD_DESCRIPTION,
};

interface GuildExpressionOptions {
  hasNitro: boolean;
  isJoined: boolean;

  /** It's from the server that's open. */
  isCurrent: boolean;

  /** The user can join its server. */
  isDiscoverable: boolean;
}

/** Where the user can use an emoji or a sticker. */
export const describeGuildExpression = (
  kind: ExpressionKind,
  { hasNitro, isJoined, isCurrent, isDiscoverable }: GuildExpressionOptions,
) => {
  const texts = (hasNitro ? NITRO_TEXTS : TEXTS)[kind];

  if (isJoined) {
    return intl.string(isCurrent ? texts.current : texts.joined);
  }

  return intl.string(isDiscoverable ? texts.discoverable : PRIVATE_TEXTS[kind]);
};
