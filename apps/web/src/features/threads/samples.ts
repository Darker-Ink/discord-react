import { ChannelType, type Channel, type Message } from '@discord/core';
import { sampleChannels, sampleGuild, sampleMessage, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { client } from '@/shared/lib/client';
import { threadModals } from './modals';

const { general, artwork } = sampleChannels;
const userIds = Object.values(sampleUsers).map(({ id }) => id);

const SOUP_ID = '1588255417958400000';
const QUIET_ID = '1583997360537600000';

const shared = {
  type: ChannelType.PublicThread,
  guild_id: sampleGuild.id,
  owner_id: sampleUsers.me.id,
  message_count: 1,

  thread_metadata: {
    archived: false,
    auto_archive_duration: 10_080,
    archive_timestamp: '2026-12-31T12:00:00.000Z',
    locked: false,
  },
};

const threads = [
  {
    ...shared,
    id: SOUP_ID,
    last_message_id: SOUP_ID,
    parent_id: general.id,
    name: 'Soup recipes',
    member_count: 3,
    member_ids_preview: [sampleUsers.nelly.id, sampleUsers.phibi.id, sampleUsers.cap.id],
  },
  {
    ...shared,
    id: QUIET_ID,
    last_message_id: QUIET_ID,
    parent_id: artwork.id,
    name: 'December sketches',
    member_count: 6,
    member_ids_preview: userIds.slice(0, 5),
  },
] as unknown as Channel[];

const lastMessage = { ...sampleMessage, id: SOUP_ID, channel_id: SOUP_ID } as unknown as Message;

export const samples: ModalSamples = {
  title: 'Threads',
  modals: {
    'All active threads': () => {
      client.dispatch('THREAD_LIST_SYNC', { guild_id: sampleGuild.id, threads, most_recent_messages: [lastMessage] });

      return threadModals.active.open({ guildId: sampleGuild.id });
    },
  },
};
