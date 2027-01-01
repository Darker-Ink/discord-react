import type { Channel } from './channel';
import type { Message, SendError } from './message';

/** What's searched: a server, one DM, or all DMs. */
export type SearchPlace =
  | {
      type: 'guild' | 'channel';
      id: string;

      /** Keeps its results apart from the normal search of the same place. */
      purpose?: 'modView';
    }
  | { type: 'directMessages' };

export type SearchSort = 'newest' | 'oldest' | 'relevant';

/** Lists of results that Discord has next to the normal search. */
export type SearchTab = 'messages' | 'media' | 'links' | 'files' | 'pins';

/** With a `-` in front it finds messages without it. */
type Negatable<Value extends string> = Value | `-${Value}`;

export type SearchHas = Negatable<
  'link' | 'embed' | 'poll' | 'snapshot' | 'file' | 'video' | 'image' | 'sound' | 'sticker'
>;

export type SearchAuthorType = Negatable<'user' | 'bot' | 'webhook'>;

/** Without any of these it finds everything. */
export interface SearchFilters {
  content?: string;

  authorIds?: string[];
  authorTypes?: SearchAuthorType[];
  mentionIds?: string[];

  /** Only in these channels of the server, or in these DMs. */
  channelIds?: string[];

  has?: SearchHas[];
  isPinned?: boolean;

  /** From this moment on, in milliseconds. */
  from?: number;

  /** Before this moment, in milliseconds. */
  until?: number;

  /** Like `example.com`. */
  linkHosts?: string[];

  /** Like `png`. */
  fileTypes?: string[];

  fileNames?: string[];

  /** Only when the user agreed to see age-restricted channels of the server. */
  includesNsfw?: boolean;
}

export interface Search {
  place: SearchPlace;
  filters: SearchFilters;
  sort: SearchSort;

  /** Starts at 0. Tabs don't have pages, more is added to what's there. */
  page: number;

  tab?: SearchTab;
}

/** Where the next part of a tab starts, as Discord gave it. */
export type SearchCursor = Record<string, unknown>;

export interface SearchPage {
  messages: Message[];

  /** Channels that the results are in. Closed DMs are only in here. */
  channels: Channel[];

  total: number;
  cursor: SearchCursor | null;

  /** Discord is still going through old messages, so there can be more later. */
  isIndexingHistory: boolean;

  indexedCount: number;
}

export interface SearchResults extends Omit<SearchPage, 'total'> {
  search: Search;

  /** `indexing` is when Discord has to go through the messages first. The results come by themselves after that. */
  status: 'loading' | 'indexing' | 'loaded' | 'failed';

  /** Missing until the first page is there. */
  total?: number;

  error?: SendError;
}
