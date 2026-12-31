import clsx from 'clsx';
import { getEventImageUrl } from '@/features/events/lib/eventImage';
import type { ScheduledEvent } from '@/features/events/lib/types';
import styles from './EventImage.module.css';

interface EventImageProps {
  event: Pick<ScheduledEvent, 'id' | 'image'>;
  size: number;
  className?: string;
}

/** The cover image, cropped to whatever size the class name gives it. */
export const EventImage = ({ event, size, className }: EventImageProps) => {
  const url = getEventImageUrl(event, size);

  return url && <div className={clsx(styles.image, className)} style={{ backgroundImage: `url("${url}")` }} />;
};
