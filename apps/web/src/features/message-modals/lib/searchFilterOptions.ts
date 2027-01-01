import { createTextHook, intl, t, type PlainMessage } from '@discord/i18n';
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
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';
import type { AuthorType, DateRelation, MediaKind } from './searchFilters';

interface OptionContent {
  icon: ListboxOptionAccessory;
  label: PlainMessage;
}

const createOptionsHook = <Value extends string>(options: Record<Value, OptionContent>) =>
  createTextHook(() =>
    Object.entries<OptionContent>(options).map(([value, { icon, label }]) => ({
      id: value,
      value: value as Value,
      label: intl.string(label),
      leading: icon,
    })),
  );

export const useMediaOptions = createOptionsHook<MediaKind>({
  image: { icon: ImageIcon, label: t.SEARCH_ANSWER_HAS_IMAGE },
  video: { icon: VideoIcon, label: t.SEARCH_ANSWER_HAS_VIDEO },
  link: { icon: LinkIcon, label: t.SEARCH_ANSWER_HAS_LINK },
  file: { icon: FileIcon, label: t.SEARCH_ANSWER_HAS_ATTACHMENT },
  embed: { icon: EmbedIcon, label: t.SEARCH_ANSWER_HAS_EMBED },
  sound: { icon: SoundboardIcon, label: t.SEARCH_ANSWER_HAS_SOUND },
  poll: { icon: PollsIcon, label: t.SEARCH_ANSWER_HAS_POLL },
  sticker: { icon: StickerIcon, label: t.SEARCH_ANSWER_HAS_STICKER },
  forward: { icon: ArrowAngleRightUpIcon, label: t.SEARCH_ANSWER_HAS_SNAPSHOT },
});

export const useAuthorTypeOptions = createOptionsHook<AuthorType>({
  user: { icon: UserIcon, label: t.SEARCH_ANSWER_AUTHOR_TYPE_USER },
  bot: { icon: RobotIcon, label: t.SEARCH_ANSWER_AUTHOR_TYPE_BOT },
  webhook: { icon: WebhookIcon, label: t.SEARCH_ANSWER_AUTHOR_TYPE_WEBHOOK },
});

/** Discord has these in English in every language. */
export const PINNED_OPTIONS = [
  { id: 'true', value: true, label: 'true' },
  { id: 'false', value: false, label: 'false' },
];

const DATE_RELATIONS: Record<DateRelation, PlainMessage> = {
  before: t.SEARCH_FILTERS_MODAL_DATE_FILTER_BEFORE_OPTION,
  after: t.SEARCH_FILTERS_MODAL_DATE_FILTER_AFTER_OPTION,
  during: t.SEARCH_FILTERS_MODAL_DATE_FILTER_DURING_OPTION,
};

export const useDateRelationOptions = createTextHook(() =>
  Object.entries(DATE_RELATIONS).map(([value, label]) => ({ id: value, value, label: intl.string(label) })),
);

export const createPersonOption = (user: Person) => ({
  id: user.id,
  value: user.id,
  label: getDisplayName(user),
  leading: { type: 'avatar', src: getDefaultAvatarURL(user, 24) } as const,
  trailing: getUserTag(user),
});
