import { Permissions } from '@discord/core';
import { MessageFlags, type APIAttachment, type APIMessage } from 'discord-mana';
import { sampleChannels, sampleGuild, sampleMessage, sampleUsers } from '@/features/modal-gallery';
import type { Destination } from './lib/destinations';
import { createPicture, imageMessage, longMessage, pollMessage, sampleImages } from './sampleMessages';

const toSquare = (picture: APIAttachment, url: string) => ({ ...picture, url, proxy_url: url, height: 640 });

const pictures = [
  toSquare(sampleImages[0], createPicture('#f2709c', '#ff9472', 640)),
  toSquare(sampleImages[1], createPicture('#2193b0', '#6dd5ed', 640)),
  toSquare(sampleImages[2], createPicture('#141e30', '#8b6fe8', 640)),
];

/** Canary squeezes other pictures into the square of the preview, where we cut them. */
export const squareImageMessage: APIMessage = { ...imageMessage, attachments: pictures };

const [picture] = pictures;

const video = { ...picture, id: '611', filename: 'soup.mp4', content_type: 'video/mp4' };

/** One for everything that a forward shows differently. */
export const forwardPreviews = {
  'long text': longMessage,
  'one picture': { ...sampleMessage, id: '521', content: '', attachments: [picture] },
  video: { ...sampleMessage, id: '522', content: '', attachments: [video] },
  videos: { ...sampleMessage, id: '523', content: 'Two takes', attachments: [video, { ...video, id: '612' }] },
  'pictures and a video': { ...sampleMessage, id: '524', content: '', attachments: [picture, video] },

  file: {
    ...sampleMessage,
    id: '525',
    content: '',
    attachments: [{ id: '613', filename: 'recipe.pdf', size: 24_000, url: picture.url, proxy_url: picture.url }],
  },

  link: {
    ...sampleMessage,
    id: '526',
    content: 'https://example.com/soup',
    embeds: [
      {
        type: 'article',
        url: 'https://example.com/soup',
        title: 'Soup',
        thumbnail: { url: picture.url, proxy_url: picture.url, width: 640, height: 360 },
      },
    ],
  },

  'link with a thumbnail': {
    ...sampleMessage,
    id: '531',
    content: 'https://example.com/video',
    embeds: [
      {
        type: 'link',
        url: 'https://example.com/video',
        title: 'How to make soup',
        thumbnail: { url: picture.url, proxy_url: picture.url, width: 640, height: 640 },
      },
    ],
  },

  embed: {
    ...sampleMessage,
    id: '527',
    content: '',
    embeds: [{ type: 'rich', title: 'Menu', description: 'Soup of the day: **tomato**' }],
  },

  sticker: {
    ...sampleMessage,
    id: '528',
    content: '',
    sticker_items: [{ id: '749054660769218631', name: 'Wave', format_type: 3 }],
  },

  'voice message': {
    ...sampleMessage,
    id: '532',
    content: '',
    flags: MessageFlags.IsVoiceMessage,
    attachments: [
      {
        id: '614',
        filename: 'voice-message.ogg',
        size: 24_000,
        url: picture.url,
        proxy_url: picture.url,
        content_type: 'audio/ogg',
        duration_secs: 4.2,
        waveform: 'AAAA/wAAAP8AAAD/',
      },
    ],
  },

  poll: pollMessage,

  forwarded: {
    ...sampleMessage,
    id: '529',
    content: '',
    message_reference: { type: 1, channel_id: sampleChannels.artwork.id, message_id: '530' },
    message_snapshots: [
      {
        message: {
          type: 0,
          content: 'This one came from *somewhere else*',
          timestamp: sampleMessage.timestamp,
          edited_timestamp: null,
          flags: 0,
          mentions: [],
          mention_roles: [],
          attachments: [picture],
          embeds: [],
          components: [],
        },
      },
    ],
  },
} as unknown as Record<string, APIMessage>;

/** Where only adults get in. */
export const ageRestrictedChannel = { ...sampleChannels.general, id: '420', name: 'after-dark', nsfw: true };

export const ageRestrictedMessage: APIMessage = { ...sampleMessage, channel_id: ageRestrictedChannel.id };

const { SendMessages, ViewChannel, AttachFiles, EmbedLinks } = Permissions;

/** Places where not everything is allowed. */
export const limitedDestinations: Destination[] = [
  { type: 'user', user: sampleUsers.nelly, status: 'online', channelId: '700' },

  {
    type: 'channel',
    channel: { ...sampleChannels.artwork, rate_limit_per_user: 30 },
    guild: sampleGuild,
    permissions: ViewChannel | SendMessages,
  },

  {
    type: 'channel',
    channel: { ...sampleChannels.announcements, rate_limit_per_user: 60 },
    guild: sampleGuild,
    permissions: ViewChannel | SendMessages | AttachFiles | EmbedLinks,
  },
];

export { sampleMessage };
