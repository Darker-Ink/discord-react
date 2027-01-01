import { t, type PlainMessage } from '@discord/i18n';
import kittyxAvatar from '@/features/channels/assets/forum-examples/avatar-kittyx.png';
import ladydaisyAvatar from '@/features/channels/assets/forum-examples/avatar-ladydaisy.png';
import pocketmanAvatar from '@/features/channels/assets/forum-examples/avatar-pocketman.png';
import skaterdood12Avatar from '@/features/channels/assets/forum-examples/avatar-skaterdood12.png';
import books1 from '@/features/channels/assets/forum-examples/books-1.png';
import books2 from '@/features/channels/assets/forum-examples/books-2.png';
import games1 from '@/features/channels/assets/forum-examples/games-1.png';
import games2 from '@/features/channels/assets/forum-examples/games-2.png';
import guitar1 from '@/features/channels/assets/forum-examples/guitar-1.png';
import guitar2 from '@/features/channels/assets/forum-examples/guitar-2.png';

interface ExampleUser {
  name: string;
  avatar: string;
}

export interface ExamplePost {
  author: ExampleUser;
  title: PlainMessage;
  tag?: PlainMessage;
  messageCount: number;
  reactionCount?: number;
  lastActive: { minutes: number } | { hours: number };
  image?: string;
}

export interface ExampleMessage {
  author: ExampleUser;
  content: PlainMessage;
}

export interface ForumExample {
  id: string;
  name: PlainMessage;
  description: PlainMessage;
  tags: PlainMessage[];
  posts: ExamplePost[];

  /** The post that's open next to the list. Its author wrote the first message. */
  openPost: { title: PlainMessage; messages: ExampleMessage[] };
}

const kittyx = { name: 'kittyx', avatar: kittyxAvatar };
const ladydaisy = { name: 'ladydaisy', avatar: ladydaisyAvatar };
const pocketman = { name: 'pocketman', avatar: pocketmanAvatar };
const skaterdood12 = { name: 'skaterdood12', avatar: skaterdood12Avatar };

const guitarAdvice: ForumExample = {
  id: 'guitar-advice',
  name: t.FORUM_UPSELL_DEMO_TAG_NAME_1,
  description: t.FORUM_UPSELL_DEMO_1_ALT_TEXT,

  tags: [t.FORUM_UPSELL_DEMO_1_TAG_NAME_1, t.FORUM_UPSELL_DEMO_1_TAG_NAME_2, t.FORUM_UPSELL_DEMO_1_TAG_NAME_3],

  posts: [
    {
      author: pocketman,
      tag: t.FORUM_UPSELL_DEMO_1_TAG_NAME_3,
      title: t.FORUM_UPSELL_DEMO_1_POST_TITLE_1,
      messageCount: 8,
      lastActive: { minutes: 10 },
      image: guitar1,
    },
    {
      author: skaterdood12,
      tag: t.FORUM_UPSELL_DEMO_1_TAG_NAME_2,
      title: t.FORUM_UPSELL_DEMO_1_POST_TITLE_2,
      messageCount: 17,
      reactionCount: 11,
      lastActive: { minutes: 24 },
    },
    {
      author: ladydaisy,
      tag: t.FORUM_UPSELL_DEMO_1_TAG_NAME_3,
      title: t.FORUM_UPSELL_DEMO_1_POST_TITLE_3,
      messageCount: 18,
      reactionCount: 15,
      lastActive: { minutes: 40 },
    },
    {
      author: kittyx,
      tag: t.FORUM_UPSELL_DEMO_1_TAG_NAME_1,
      title: t.FORUM_UPSELL_DEMO_1_POST_TITLE_4,
      messageCount: 2,
      lastActive: { hours: 1 },
      image: guitar2,
    },
  ],

  openPost: {
    title: t.FORUM_UPSELL_DEMO_1_POST_TITLE_2,
    messages: [
      { author: skaterdood12, content: t.FORUM_UPSELL_DEMO_1_MESSAGE_CONTENT_1 },
      { author: pocketman, content: t.FORUM_UPSELL_DEMO_1_MESSAGE_CONTENT_2 },
      { author: ladydaisy, content: t.FORUM_UPSELL_DEMO_1_MESSAGE_CONTENT_3 },
    ],
  },
};

const bookClub: ForumExample = {
  id: 'book-club',
  name: t.FORUM_UPSELL_DEMO_TAG_NAME_2,
  description: t.FORUM_UPSELL_DEMO_2_ALT_TEXT,

  tags: [t.FORUM_UPSELL_DEMO_2_TAG_NAME_1, t.FORUM_UPSELL_DEMO_2_TAG_NAME_2, t.FORUM_UPSELL_DEMO_2_TAG_NAME_3],

  posts: [
    {
      author: ladydaisy,
      tag: t.FORUM_UPSELL_DEMO_2_TAG_NAME_1,
      title: t.FORUM_UPSELL_DEMO_2_POST_TITLE_1,
      messageCount: 8,
      reactionCount: 11,
      lastActive: { minutes: 10 },
      image: books1,
    },
    {
      author: pocketman,
      tag: t.FORUM_UPSELL_DEMO_2_TAG_NAME_2,
      title: t.FORUM_UPSELL_DEMO_2_POST_TITLE_2,
      messageCount: 24,
      lastActive: { minutes: 24 },
    },
    {
      author: skaterdood12,
      tag: t.FORUM_UPSELL_DEMO_2_TAG_NAME_2,
      title: t.FORUM_UPSELL_DEMO_2_POST_TITLE_3,
      messageCount: 15,
      reactionCount: 17,
      lastActive: { minutes: 40 },
    },
    {
      author: kittyx,
      tag: t.FORUM_UPSELL_DEMO_2_TAG_NAME_3,
      title: t.FORUM_UPSELL_DEMO_2_POST_TITLE_4,
      messageCount: 2,
      lastActive: { hours: 1 },
      image: books2,
    },
  ],

  openPost: {
    title: t.FORUM_UPSELL_DEMO_2_POST_TITLE_3,
    messages: [
      { author: skaterdood12, content: t.FORUM_UPSELL_DEMO_2_MESSAGE_CONTENT_1 },
      { author: pocketman, content: t.FORUM_UPSELL_DEMO_2_MESSAGE_CONTENT_2 },
      { author: ladydaisy, content: t.FORUM_UPSELL_DEMO_2_MESSAGE_CONTENT_3 },
    ],
  },
};

const gameDiscussion: ForumExample = {
  id: 'game-discussion',
  name: t.FORUM_UPSELL_DEMO_TAG_NAME_3,
  description: t.FORUM_UPSELL_DEMO_3_ALT_TEXT,

  tags: [t.FORUM_UPSELL_DEMO_3_TAG_NAME_1, t.FORUM_UPSELL_DEMO_3_TAG_NAME_2, t.FORUM_UPSELL_DEMO_3_TAG_NAME_3],

  posts: [
    {
      author: skaterdood12,
      title: t.FORUM_UPSELL_DEMO_3_POST_TITLE_1,
      messageCount: 11,
      reactionCount: 17,
      lastActive: { minutes: 10 },
      image: games1,
    },
    {
      author: pocketman,
      tag: t.FORUM_UPSELL_DEMO_3_TAG_NAME_2,
      title: t.FORUM_UPSELL_DEMO_3_POST_TITLE_2,
      messageCount: 24,
      lastActive: { minutes: 24 },
    },
    {
      author: ladydaisy,
      tag: t.FORUM_UPSELL_DEMO_3_TAG_NAME_1,
      title: t.FORUM_UPSELL_DEMO_3_POST_TITLE_3,
      messageCount: 18,
      reactionCount: 15,
      lastActive: { minutes: 40 },
    },
    {
      author: kittyx,
      title: t.FORUM_UPSELL_DEMO_3_POST_TITLE_4,
      messageCount: 2,
      lastActive: { hours: 1 },
      image: games2,
    },
  ],

  openPost: {
    title: t.FORUM_UPSELL_DEMO_3_POST_TITLE_1,
    messages: [
      { author: skaterdood12, content: t.FORUM_UPSELL_DEMO_3_MESSAGE_CONTENT_1 },
      { author: pocketman, content: t.FORUM_UPSELL_DEMO_3_MESSAGE_CONTENT_2 },
      { author: ladydaisy, content: t.FORUM_UPSELL_DEMO_3_MESSAGE_CONTENT_3 },
    ],
  },
};

export const FORUM_EXAMPLES = [guitarAdvice, bookClub, gameDiscussion];
