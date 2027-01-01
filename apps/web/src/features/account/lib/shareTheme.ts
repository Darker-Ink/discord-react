import { BaseTheme } from '@discord/core';
import type { SavedCustomTheme } from '@discord/settings';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { getDestinationChannelId } from '@/features/message-modals/lib/forward';
import { client } from '@/shared/lib/client';

const BASE_THEMES: Record<SavedCustomTheme['theme'], number> = { light: BaseTheme.Light, darker: BaseTheme.Darker };

const toSharedTheme = ({ colors, gradientAngle, baseMix, theme }: SavedCustomTheme) => ({
  colors: colors.map((color) => color.replace('#', '')),
  gradient_angle: gradientAngle,
  base_mix: baseMix,
  base_theme: BASE_THEMES[theme],
});

/** Sends the theme as a message that others can try it from. Says nothing about the places where it didn't arrive. */
export const shareTheme = async (theme: SavedCustomTheme, destinations: Destination[], content: string) => {
  await Promise.allSettled(
    destinations.map(async (destination) => {
      const channelId = await getDestinationChannelId(destination);

      await client.messages.send(channelId, { content, sharedTheme: toSharedTheme(theme) });
    }),
  );
};
