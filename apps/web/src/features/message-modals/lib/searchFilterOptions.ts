import {
  ArrowAngleRightUpIcon,
  EmbedIcon,
  FileIcon,
  ImageIcon,
  LinkIcon,
  PollsIcon,
  RobotIcon,
  SoundboardIcon,
  StickerIcon,
  UserIcon,
  VideoIcon,
  WebhookIcon,
  getDefaultAvatarURL,
  type ListboxOptionAccessory,
} from 'discord-mana';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/userNames';
import type { AuthorType, DateRelation, MediaKind } from './searchFilters';

const createOptions = <Value extends string>(icons: Record<Value, ListboxOptionAccessory>) =>
  Object.entries<ListboxOptionAccessory>(icons).map(([value, leading]) => ({
    id: value,
    value: value as Value,
    label: value,
    leading,
  }));

export const MEDIA_OPTIONS = createOptions<MediaKind>({
  link: LinkIcon,
  embed: EmbedIcon,
  poll: PollsIcon,
  file: FileIcon,
  video: VideoIcon,
  image: ImageIcon,
  sound: SoundboardIcon,
  sticker: StickerIcon,
  forward: ArrowAngleRightUpIcon,
});

export const AUTHOR_TYPE_OPTIONS = createOptions<AuthorType>({
  user: UserIcon,
  bot: RobotIcon,
  webhook: WebhookIcon,
});

export const PINNED_OPTIONS = [
  { id: 'true', value: true, label: 'true' },
  { id: 'false', value: false, label: 'false' },
];

export const DATE_RELATION_OPTIONS: { id: DateRelation; value: DateRelation; label: string }[] = [
  { id: 'before', value: 'before', label: 'Before' },
  { id: 'after', value: 'after', label: 'After' },
  { id: 'during', value: 'during', label: 'During' },
];

export const createPersonOption = (user: Person) => ({
  id: user.id,
  value: user.id,
  label: getDisplayName(user),
  leading: { type: 'avatar', src: getDefaultAvatarURL(user, 24) } as const,
  trailing: getUserTag(user),
});
