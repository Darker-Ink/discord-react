import type { Message } from '@discord/core';
import { MediaAuthor } from '@/features/media-viewer/components/MediaAuthor';

/** The viewer doesn't look into the messages that its pictures come with. */
export const renderMediaAuthor = (message: unknown, className: string) => (
  <MediaAuthor message={message as Message} className={className} />
);
