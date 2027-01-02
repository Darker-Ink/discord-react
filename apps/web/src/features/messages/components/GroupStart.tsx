import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Button,
  ChannelWelcomeContainer,
  ChannelWelcomeDescription,
  ChannelWelcomeHeader,
  Clickable,
  GroupPlusIcon,
  PencilIcon,
  Tooltip,
} from 'discord-mana';
import { changeGroupIcon, openAddPeople, openEditGroup } from '@/features/dms';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import styles from './GroupStart.module.css';

/** Above the first message of a group DM. */
export const GroupStart = ({ channel }: { channel: Channel }) => {
  const name = useChannelName(channel);

  return (
    <ChannelWelcomeContainer channelId={channel.id}>
      <Tooltip text={intl.string(t.EDIT_GDM_ICON)} position="bottom">
        <Clickable className={styles.icon} onClick={() => changeGroupIcon(channel.id)}>
          <div className={styles.avatar}>
            <GroupAvatar channel={channel} size={80} />
          </div>

          <div className={styles.pencil}>
            <PencilIcon size="xs" color="currentColor" />
          </div>
        </Clickable>
      </Tooltip>

      <ChannelWelcomeHeader>{name}</ChannelWelcomeHeader>
      <ChannelWelcomeDescription>{intl.format(t.BEGINNING_GROUP_DM, { name })}</ChannelWelcomeDescription>

      <div className={styles.buttons}>
        <Button text={intl.string(t.INVITE_TO_GROUP_DM)} icon={GroupPlusIcon} onClick={() => openAddPeople(channel)} />

        <Button
          text={intl.string(t.EDIT_GDM)}
          icon={PencilIcon}
          variant="secondary"
          onClick={() => openEditGroup(channel)}
        />
      </div>
    </ChannelWelcomeContainer>
  );
};
