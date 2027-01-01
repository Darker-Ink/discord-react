import { intl, t } from '@discord-react/intl';
import {
  Avatar,
  ChatArrowRightIcon,
  getDefaultAvatarURL,
  GuildIcon,
  LinkIcon,
  LockIcon,
  MagicDoorIcon,
} from 'discord-mana';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { getGroupPictureURL } from '@/shared/lib/groupIcons';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import { getChannelTypeLabel, getLinkLabel } from '@/features/account/lib/quickSwitcher/rowLabels';
import type { ChannelEntry, QuickSwitcherResult } from '@/features/account/lib/quickSwitcher/types';
import styles from './ResultContent.module.css';
import { RowContent, type RowContentProps } from './RowContent';
import { QuickSwitcherVoiceUsers } from './QuickSwitcherVoiceUsers';

const LINK_ICONS = { invite: MagicDoorIcon, message: ChatArrowRightIcon, noAccess: LockIcon, other: LinkIcon };

interface ChannelContentProps extends Pick<RowContentProps, 'note' | 'mentions' | 'isUnread' | 'children'> {
  result: ChannelEntry;
}

const ChannelContent = ({ result: { channel, guildName }, ...props }: ChannelContentProps) => (
  <RowContent
    icon={<ChannelIcon className={styles.channelIcon} channel={channel} size="xs" />}
    iconLabel={getChannelTypeLabel(channel.type)}
    name={channel.name ?? ''}
    trailing={guildName}
    {...props}
  />
);

interface ResultContentProps {
  result: QuickSwitcherResult;
}

/** How each kind of result looks. */
export const ResultContent = ({ result }: ResultContentProps) => {
  switch (result.type) {
    case 'user':
      return (
        <RowContent
          icon={
            <Avatar
              src={getDefaultAvatarURL(result.user, 20)}
              size="SIZE_20"
              status={result.status ?? 'offline'}
              isMobile={result.isMobile}
              aria-hidden
            />
          }
          name={getDisplayName(result.user)}
          username={getUserTag(result.user)}
          mentions={result.mentions}
        />
      );

    case 'group':
      return (
        <RowContent
          icon={<Avatar src={getGroupPictureURL(result.group, 40)} size="SIZE_20" status={result.status} aria-hidden />}
          name={result.group.name}
          mentions={result.mentions}
        />
      );

    case 'guild':
      return (
        <RowContent
          icon={<GuildIcon guild={result.guild} size="Mini" className={styles.guildIcon} tabIndex={-1} />}
          name={result.guild.name}
          note={intl.string(t.SERVER)}
          isUnread={result.isUnread}
        />
      );

    case 'page':
      return <RowContent icon={<result.Icon size="xs" color="currentColor" />} name={result.page.name} />;

    case 'link': {
      const Icon = LINK_ICONS[result.kind];

      return <RowContent icon={<Icon size="xs" color="currentColor" />} name={getLinkLabel(result)} />;
    }

    case 'voiceChannel':
      return (
        <ChannelContent result={result}>
          {result.voiceUsers && <QuickSwitcherVoiceUsers users={result.voiceUsers} />}
        </ChannelContent>
      );

    case 'textChannel':
      return (
        <ChannelContent
          result={result}
          note={result.categoryName}
          mentions={result.mentions}
          isUnread={result.isUnread}
        />
      );
  }
};
