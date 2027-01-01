import type { ImageGraphic } from 'discord-mana';
import campfire from '@/shared/assets/artwork/campfire.svg';
import discordShield from '@/shared/assets/artwork/discord-shield.svg';
import microphone from '@/shared/assets/artwork/microphone.svg';
import notebook from '@/shared/assets/artwork/notebook.svg';
import openBook from '@/shared/assets/artwork/open-book.svg';
import rubberDuck from '@/shared/assets/artwork/rubber-duck.svg';
import scheduledMessage from '@/shared/assets/artwork/scheduled-message.svg';
import sealedEnvelope from '@/shared/assets/artwork/sealed-envelope.svg';
import trafficCone from '@/shared/assets/artwork/traffic-cone.svg';
import watch from '@/shared/assets/artwork/watch.svg';

const artwork = (src: string): ImageGraphic => ({ type: 'image', src });

export const EMAIL_ARTWORK = artwork(sealedEnvelope);
export const WARNING_ARTWORK = artwork(trafficCone);
export const STAGE_ARTWORK = artwork(microphone);
export const DOWNLOAD_ARTWORK = artwork(rubberDuck);
export const COMMUNITY_ARTWORK = artwork(campfire);
export const BOOKMARKS_ARTWORK = artwork(openBook);
export const REMINDERS_ARTWORK = artwork(watch);
export const SCHEDULED_ARTWORK = artwork(scheduledMessage);
export const TERMS_ARTWORK = artwork(notebook);
export const SAFETY_ARTWORK = artwork(discordShield);
