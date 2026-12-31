import { getImageURL } from '@/shared/lib/cdn';
import type { ScheduledEvent } from './types';

/** Null when the event has no cover image. */
export const getEventImageUrl = ({ id, image }: Pick<ScheduledEvent, 'id' | 'image'>, size: number) => {
  if (!image || image.startsWith('data:')) {
    return image ?? null;
  }

  return getImageURL(`guild-events/${id}`, image, { size });
};
