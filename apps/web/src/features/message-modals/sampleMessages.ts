import { ChannelType } from 'discord-api-types/v10';
import {
  ComponentType,
  MessageFlags,
  type APIAttachment,
  type APIMessage,
  type APIModalInteractionResponseCallbackData,
  type APIUser,
} from 'discord-mana';
import { sampleChannels, sampleGuild, sampleMessage, sampleUsers } from '@/features/modal-gallery';
import type { Destination } from './lib/destinations';

export const createPicture = (from: string, to: string, height = 360) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="${height}">
      <linearGradient id="sky" x2="1" y2="1">
        <stop stop-color="${from}" />
        <stop offset="1" stop-color="${to}" />
      </linearGradient>
      <rect width="640" height="${height}" fill="url(#sky)" />
      <circle cx="480" cy="110" r="46" fill="#fff" fill-opacity="0.85" />
      <path d="M0 360 190 170 330 300 450 210 640 360Z" fill="#000" fill-opacity="0.35" />
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const createImage = (id: string, filename: string, url: string): APIAttachment => ({
  id,
  filename,
  size: 248_000,
  url,
  proxy_url: url,
  width: 640,
  height: 360,
  content_type: 'image/png',
});

export const sampleImages = [
  createImage('601', 'mountains.png', createPicture('#f2709c', '#ff9472')),
  createImage('602', 'more_mountains.png', createPicture('#2193b0', '#6dd5ed')),
  createImage('603', 'night.png', createPicture('#141e30', '#8b6fe8')),
];

export const imageMessage: APIMessage = {
  ...sampleMessage,
  id: '501',
  content: 'Finally got the light right on these, what do you think?',
  attachments: sampleImages,
};

export const publishedMessage: APIMessage = {
  ...sampleMessage,
  id: '502',
  channel_id: sampleChannels.announcements.id,
  content: 'The **winter event** starts on Friday!',
  flags: MessageFlags.Crossposted,
};

export const ownMessage: APIMessage = { ...sampleMessage, id: '505', author: sampleUsers.me };

export const longMessage: APIMessage = {
  ...sampleMessage,
  id: '504',
  content: Array.from({ length: 30 }, (_, index) => `${index + 1}. Stir the soup and wait for a minute.`).join('\n'),
};

export const reactedMessage: APIMessage = {
  ...sampleMessage,
  reactions: [
    { emoji: { id: null, name: '🎉' }, count: 4, count_details: { normal: 4, burst: 0 }, me: true },
    { emoji: { id: null, name: '🍲' }, count: 2, count_details: { normal: 2, burst: 0 }, me: false },
    {
      emoji: { id: null, name: '🔥' },
      count: 1,
      count_details: { normal: 0, burst: 1 },
      me: false,
      burst_colors: ['#f4900c', '#ffcc4d'],
    },
  ],
};

export const pollMessage = {
  ...sampleMessage,
  id: '503',
  content: '',
  poll: {
    question: { text: 'What should we play on Saturday?' },
    answers: [
      { answer_id: 1, poll_media: { text: 'Minecraft', emoji: { id: null, name: '⛏️' } } },
      { answer_id: 2, poll_media: { text: 'Something new that nobody has tried', emoji: { id: null, name: '✨' } } },
      { answer_id: 3, poll_media: { text: 'Chess' } },
    ],
    expiry: '2027-01-02T18:00:00.000Z',
    allow_multiselect: false,
    layout_type: 1,
    results: {
      is_finalized: false,
      answer_counts: [
        { id: 1, count: 3, me_voted: true },
        { id: 2, count: 2, me_voted: false },
      ],
    },
  },
} satisfies APIMessage;

export const samplePeople: APIUser[] = Object.values(sampleUsers);

/** The channels of `sampleDestinations` that aren't in the sample server's list. */
export const sampleExtraChannels = {
  group: {
    id: '710',
    type: ChannelType.GroupDM,
    name: 'Movie night',
    icon: null,
    recipient_ids: [sampleUsers.phibi.id, sampleUsers.cap.id, sampleUsers.locke.id],
    last_message_id: null,
    flags: 0,
  },

  thread: {
    id: '711',
    type: ChannelType.PublicThread,
    name: 'Soup recipes',
    parent_id: sampleChannels.general.id,
    guild_id: sampleGuild.id,
    owner_id: sampleUsers.nelly.id,
    last_message_id: '1455000000000000000',
    message_count: 12,
    member_count: 3,
    rate_limit_per_user: 0,
    flags: 0,
    thread_metadata: { archived: false, auto_archive_duration: 1440, locked: false },
  },
};

export const sampleDestinations: Destination[] = [
  { type: 'user', user: sampleUsers.nelly, status: 'online', channelId: '700' },
  { type: 'channel', channel: sampleChannels.general, guild: sampleGuild },
  {
    type: 'group',
    channel: sampleExtraChannels.group,
    recipients: [sampleUsers.locke, sampleUsers.phibi, sampleUsers.cap],
  },
  { type: 'channel', channel: sampleChannels.artwork, guild: sampleGuild },
  {
    type: 'channel',
    channel: sampleExtraChannels.thread,
    parent: sampleChannels.general,
    guild: sampleGuild,
  },
  { type: 'channel', channel: sampleChannels.announcements, guild: sampleGuild },
  { type: 'user', user: sampleUsers.phibi, status: 'idle', channelId: '701' },
  { type: 'channel', channel: sampleChannels.voice, guild: sampleGuild },
  { type: 'user', user: sampleUsers.cap, status: 'dnd', channelId: '702' },
  { type: 'user', user: sampleUsers.graggle, status: 'offline' },
];

/** Discord numbers the components of a form, and their labels are found by that. */
const withIds = (modal: APIModalInteractionResponseCallbackData): APIModalInteractionResponseCallbackData => {
  let id = 0;

  const number = <Component extends object>(component: Component): Component => ({
    ...component,
    id: ++id,
    ...('component' in component && { component: number(component.component as object) }),
    ...('components' in component && { components: (component.components as object[]).map(number) }),
  });

  return { ...modal, components: modal.components.map(number) };
};

/** How forms were made before there were labels. */
export const sampleOldAppModal = withIds({
  custom_id: 'recipe',
  title: 'Share a recipe',
  components: [
    {
      type: ComponentType.ActionRow,
      components: [{ type: ComponentType.TextInput, custom_id: 'name', label: 'Name', style: 1, required: true }],
    },
    {
      type: ComponentType.ActionRow,
      components: [{ type: ComponentType.TextInput, custom_id: 'steps', label: 'Steps', style: 2, required: false }],
    },
  ],
});

/** One of everything that a form from an app can have. */
export const sampleAppModal = withIds({
  custom_id: 'recipe',
  title: 'Share a recipe',
  components: [
    { type: ComponentType.TextDisplay, content: 'Tell us about **your** soup.' },
    {
      type: ComponentType.Label,
      label: 'Name',
      description: 'What people call it',
      component: {
        type: ComponentType.TextInput,
        custom_id: 'name',
        style: 1,
        min_length: 3,
        max_length: 20,
        required: true,
      },
    },
    {
      type: ComponentType.Label,
      label: 'Steps',
      component: {
        type: ComponentType.TextInput,
        custom_id: 'steps',
        style: 2,
        placeholder: 'Boil the water',
        required: false,
      },
    },
    {
      type: ComponentType.Label,
      label: 'Taste',
      component: {
        type: ComponentType.StringSelect,
        custom_id: 'taste',
        placeholder: 'How does it taste?',
        min_values: 1,
        max_values: 2,
        required: true,
        options: [
          { label: 'Sweet', value: 'sweet', description: 'Like carrots' },
          { label: 'Salty', value: 'salty' },
          { label: 'Spicy', value: 'spicy' },
        ],
      },
    },
    {
      type: ComponentType.Label,
      label: 'Served',
      component: {
        type: ComponentType.RadioGroup,
        custom_id: 'served',
        required: true,
        options: [
          { label: 'Hot', value: 'hot' },
          { label: 'Cold', value: 'cold', description: 'For the summer' },
        ],
      },
    },
    {
      type: ComponentType.Label,
      label: 'Good for',
      component: {
        type: ComponentType.CheckboxGroup,
        custom_id: 'diets',
        min_values: 1,
        max_values: 2,
        required: true,
        options: [
          { label: 'Vegetarians', value: 'vegetarian' },
          { label: 'Vegans', value: 'vegan' },
        ],
      },
    },
    {
      type: ComponentType.Label,
      label: 'Secret recipe',
      component: { type: ComponentType.Checkbox, custom_id: 'secret' },
    },
  ],
});

/** What a form asks for that's in the server or on the computer. */
export const sampleAppModalWithPickers = withIds({
  custom_id: 'dinner',
  title: 'Plan a dinner',
  components: [
    {
      type: ComponentType.Label,
      label: 'Cook',
      component: { type: ComponentType.UserSelect, custom_id: 'cook', min_values: 1, max_values: 1, required: true },
    },
    {
      type: ComponentType.Label,
      label: 'Invited roles',
      description: 'They get a ping',
      component: {
        type: ComponentType.RoleSelect,
        custom_id: 'roles',
        min_values: 1,
        max_values: 3,
        required: true,
        placeholder: 'Who may come?',
      },
    },
    {
      type: ComponentType.Label,
      label: 'Helpers',
      component: {
        type: ComponentType.MentionableSelect,
        custom_id: 'helpers',
        min_values: 0,
        max_values: 5,
        required: false,
      },
    },
    {
      type: ComponentType.Label,
      label: 'Where to talk about it',
      component: {
        type: ComponentType.ChannelSelect,
        custom_id: 'place',
        min_values: 1,
        max_values: 1,
        required: true,
      },
    },
    {
      type: ComponentType.Label,
      label: 'Menu',
      description: 'A picture or a document',
      component: { type: ComponentType.FileUpload, custom_id: 'menu', min_values: 1, max_values: 2, required: true },
    },
  ],
});
