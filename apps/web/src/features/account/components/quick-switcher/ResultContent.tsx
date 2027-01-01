import { intl, t } from '@discord/i18n';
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
import { getUserTag } from '@/shared/lib/names';
import { getChannelTypeLabel, getLinkLabel, getUserName } from '@/features/account/lib/quickSwitcher/rowLabels';
import type { ChannelEntry, QuickSwitcherResult } from '@/features/account/lib/quickSwitcher/types';
import styles from './ResultContent.module.css';
import { RowContent, type RowContentProps } from './RowContent';
import { QuickSwitcherVoiceUsers } from './QuickSwitcherVoiceUsers';

const LINK_ICONS = { invite: MagicDoorIcon, message: ChatArrowRightIcon, noAccess: LockIcon, other: LinkIcon };

interface ChannelContentProps extends Pick<
  RowContentProps,
  'note' | 'mentions' | 'isLowImportance' | 'isUnread' | 'hasSmallTrailing' | 'children'
> {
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

  /** For a channel's server. */
  hasSmallServerName?: boolean;
}

/** How each kind of result looks. */
export const ResultContent = ({ result, hasSmallServerName }: ResultContentProps) => {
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
          name={getUserName(result)}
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
      return <RowContent icon={<result.Icon size="xs" color="currentColor" />}>{result.page.name}</RowContent>;

    case 'link': {
      const Icon = LINK_ICONS[result.kind];

      return <RowContent icon={<Icon size="xs" color="currentColor" />}>{getLinkLabel(result)}</RowContent>;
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
          isLowImportance={result.isLowImportance}
          isUnread={result.isUnread}
          hasSmallTrailing={hasSmallServerName}
        />
      );
  }
};
