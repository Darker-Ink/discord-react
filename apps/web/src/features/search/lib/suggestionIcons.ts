import {
  ArrowAngleRightUpIcon,
  AtIcon,
  AttachmentIcon,
  EmbedIcon,
  FileIcon,
  ImageIcon,
  LinkIcon,
  PollsIcon,
  RobotIcon,
  SoundboardIcon,
  StickerIcon,
  TextIcon,
  UserIcon,
  VideoIcon,
  WebhookIcon,
} from 'discord-mana';

export const FILTER_ICONS = { from: UserIcon, in: TextIcon, has: AttachmentIcon, mentions: AtIcon };

export const KIND_ICONS = {
  link: LinkIcon,
  embed: EmbedIcon,
  poll: PollsIcon,
  snapshot: ArrowAngleRightUpIcon,
  file: FileIcon,
  video: VideoIcon,
  image: ImageIcon,
  sound: SoundboardIcon,
  sticker: StickerIcon,
  user: UserIcon,
  bot: RobotIcon,
  webhook: WebhookIcon,
};
