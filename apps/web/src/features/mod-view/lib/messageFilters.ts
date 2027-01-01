import type { SearchFilters } from '@discord/core';

export type MessageKind = 'messages' | 'links' | 'media';

const MEDIA_TYPES = ['png', 'jpg', 'webp', 'mov', 'mp4', 'qt', 'gif', 'mp3', 'wav', 'flac', 'ogg', 'opus'];

const KIND_FILTERS: Record<MessageKind, SearchFilters> = {
  messages: {},
  links: { has: ['link'] },
  media: { fileTypes: MEDIA_TYPES },
};

/** Finds what someone wrote in a server. */
export const getMessageFilters = (userId: string, kind: MessageKind): SearchFilters => ({
  ...KIND_FILTERS[kind],
  authorIds: [userId],
  includesNsfw: true,
});
