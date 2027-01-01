import type { ForumSortOrder, ForumTagMatch } from '@core/constants';
import type { OutgoingMessage } from './message';

/** What the user picked at the top of a forum. */
export interface ForumFilter {
  sortOrder: ForumSortOrder;

  /** Without tags, it's every post. */
  tagIds: string[];

  tagMatch: ForumTagMatch;
}

export interface NewThread {
  name: string;

  /** Only people who are added see it. */
  isPrivate?: boolean;

  /** In minutes. Without it, it's what the channel has as its default. */
  autoArchiveDuration?: number;

  /** In seconds. */
  slowmode?: number;
}

export interface NewPost extends Omit<NewThread, 'isPrivate'> {
  tagIds?: string[];
  message: Pick<OutgoingMessage, 'content' | 'files' | 'stickers' | 'isSilent'>;
}
