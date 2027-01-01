import type { SourceGuild, Sticker } from '@discord/core';

/** The server of an emoji or a sticker, which the user may not be in. */
export type ExpressionGuild = Pick<
  SourceGuild,
  'id' | 'name' | 'icon' | 'features' | 'emojis' | 'approximate_presence_count'
> & { stickers?: Sticker[] };

export type ExpressionKind = 'emoji' | 'sticker';
