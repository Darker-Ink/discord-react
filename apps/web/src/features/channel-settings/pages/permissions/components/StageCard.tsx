import { getSortedRoles, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, StageIcon, Text, Tooltip } from 'discord-mana';
import { STAGE_MODERATOR } from '@/features/channels/lib/permissions';
import { stageModals } from '@/features/stages/modals';
import { useChannelAccess } from '@/features/channel-settings/hooks/useChannelAccess';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { useOverwrites } from '@/features/channel-settings/pages/permissions/hooks/useOverwrites';
import {
  getMemberEntries,
  getRoleEntries,
  type AudienceEntry,
  type AudienceKind,
} from '@/features/channel-settings/pages/permissions/lib/audience';
import { isGivenByChannel } from '@/features/channel-settings/pages/permissions/lib/ownAccess';
import { removeOverwrite } from '@/features/channel-settings/pages/permissions/lib/permissionConfirms';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import { client } from '@/shared/lib/client';
import { AudienceList } from './AudienceList';
import { SettingCard } from './SettingCard';
import styles from './SettingCard.module.css';

const getHint = (kind: AudienceKind, isFixed: boolean) => {
  switch (kind) {
    case 'owner':
      return intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP_OWNER);

    case 'administrator':
      return intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP_ADMINISTRATOR);

    case 'empty':
      return null;

    default:
      return intl.string(
        isFixed ? t.CHANNEL_PERMISSIONS_CANNOT_REMOVE_MODERATOR : t.CHANNEL_PERMISSIONS_REMOVE_MODERATOR,
      );
  }
};

/** Who can let others speak. */
export const StageCard = () => {
  const { channel, guild } = useOpenChannel();
  const { can } = useChannelAccess(channel);
  const { overwrites } = useOverwrites();
  const people = useGuildPeople(guild.id);

  const canChange =
    client.permissions.canInGuild(guild.id, Permissions.Administrator) ||
    isGivenByChannel(channel, Permissions.ManageRoles) ||
    can(STAGE_MODERATOR | Permissions.ManageRoles);

  const lockReason = canChange ? undefined : intl.string(t.CHANNEL_PERMISSIONS_NOT_MODERATOR);

  /** What else they can do in the channel stays. */
  const removeModerator = async ({ id }: AudienceEntry) => {
    const overwrite = overwrites[id];
    const allow = BigInt(overwrite.allow) & ~STAGE_MODERATOR;

    return allow === 0n && BigInt(overwrite.deny) === 0n
      ? client.channels.deleteOverwrite(channel.id, id)
      : client.channels.setOverwrite(channel.id, { ...overwrite, allow: String(allow) });
  };

  const addModerators = () => {
    void stageModals.moderators.open({
      guild,
      channel,
      roles: getSortedRoles(guild),
      members: people,
      onSearchMembers: (query) => client.members.find([guild.id], query),
    });
  };

  return (
    <SettingCard
      icon={StageIcon}
      title={intl.string(t.CHANNEL_PERMISSIONS_MODERATOR_TITLE)}
      description={intl.string(t.CHANNEL_PERMISSIONS_MODERATOR_DESCRIPTION)}
      isActive
    >
      <div className={styles.listHeader}>
        <Text variant="body-md/semibold">{intl.string(t.CHANNEL_PERMISSIONS_MODERATOR_LABEL)}</Text>

        <Tooltip text={lockReason}>
          <Button
            size="sm"
            text={intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TITLE)}
            disabled={!canChange}
            onClick={addModerators}
          />
        </Tooltip>
      </div>

      <AudienceList
        roles={getRoleEntries(guild, overwrites, STAGE_MODERATOR, true)}
        members={getMemberEntries(guild, people, overwrites, STAGE_MODERATOR)}
        lockReason={lockReason}
        getHint={getHint}
        onRemove={(entry) => {
          void removeOverwrite.open({
            channel,
            id: entry.id,
            name: entry.name,
            onRemove: () => removeModerator(entry),
          });
        }}
      />
    </SettingCard>
  );
};
