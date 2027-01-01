import { intl, t } from '@discord-react/intl';
import { DisplayNameEffects, DisplayNameFonts, type APIMessage } from 'discord-mana';

const AVATAR = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <rect width="40" height="40" fill="#5b8def" />
    <circle cx="20" cy="16" r="7" fill="#fff" />
    <path d="M6 40a14 14 0 0 1 28 0" fill="#fff" />
  </svg>
`;

export const createPreviewMessage = () =>
  ({
    id: '1',
    channel_id: '1',
    type: 0,
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
    content: intl.string(t.ACCESSIBILITY_EXAMPLE_MESSAGE_1),
    author: {
      id: '1',
      username: 'preview',
      global_name: intl.string(t.ACCESSIBILITY_PREVIEW),
      avatar: null,
      avatar_url: `data:image/svg+xml,${encodeURIComponent(AVATAR)}`,
      primary_guild: {
        identity_guild_id: '1',
        identity_enabled: true,
        tag: 'TAG',
        badge: null,
        badge_preset: 3,
      },
      avatar_decoration_data: { asset: 'a_6aeaf1d4e1dbc1fd4c6f14fb0ab2bbb5', sku_id: '1144058522808614923' },
      display_name_styles: {
        font_id: DisplayNameFonts.CHICLE,
        effect_id: DisplayNameEffects.GRADIENT,
        colors: [0x5b8def, 0xe667af],
      },
    },
  }) satisfies APIMessage;
