import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const profiles = defineSettings({
  id: 'profiles',
  title: 'Profiles and names',
  settings: {
    clanTags: toggle({
      label: 'Server tags',
      description: "Show the server tag next to people's names.",
      default: true,
    }),

    avatarDecorations: toggle({
      label: 'Avatar decorations',
      description: "Show the decorations around people's avatars.",
      default: true,
    }),

    profileEffects: toggle({
      label: 'Profile effects',
      description: "Play the animated effects on people's profiles.",
      default: true,
    }),

    nameplates: toggle({
      label: 'Nameplates',
      description: 'Show the backgrounds behind names in the member list and direct messages.',
      default: true,
    }),

    displayNameStyles: toggle({
      label: 'Display name styles',
      description: 'Show names in the fonts, colors and effects people picked.',
      default: true,
    }),
  },
});
