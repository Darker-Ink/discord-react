import type { SavedCustomTheme } from '@discord-react/settings';
import { showToast } from 'discord-mana';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { getDestinationChannelId } from '@/features/message-modals/lib/forward';
import { client } from '@/shared/lib/client';
import { Routes } from '@discord-react/core';

/** Discord's numbers for the themes. */
const BASE_THEMES: Record<SavedCustomTheme['theme'], number> = { light: 2, darker: 3 };

const toSharedTheme = ({ colors, gradientAngle, baseMix, theme }: SavedCustomTheme) => ({
  colors: colors.map((color) => color.replace('#', '')),
  gradient_angle: gradientAngle,
  base_mix: baseMix,
  base_theme: BASE_THEMES[theme],
});

/** Sends the theme as a message that others can try it from. Fails when it didn't arrive anywhere. */
export const shareTheme = async (theme: SavedCustomTheme, destinations: Destination[], content: string) => {
  const results = await Promise.allSettled(
    destinations.map(async (destination) => {
      const channelId = await getDestinationChannelId(destination);

      await client.rest.post(Routes.messages.all(channelId), {
        body: { content, shared_client_theme: toSharedTheme(theme) },
      });
    }),
  );

  const failures = results.filter((result) => result.status === 'rejected');

  if (failures.length === results.length) {
    throw failures[0].reason;
  }

  if (failures.length > 0) {
    showToast({ text: `Failed to share to ${failures.length} of ${results.length} places.`, variant: 'critical' });
  }
};
