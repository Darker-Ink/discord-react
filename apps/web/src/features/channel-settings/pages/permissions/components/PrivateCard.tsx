import { ChannelType, isCategory, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, closeModal, Heading, InlineNotice, LockIcon } from 'discord-mana';
import { channelModals } from '@/features/channels';
import { findGuideUse } from '@/features/channels/lib/findGuideUse';
import { getAccessPermissions } from '@/features/channels/lib/permissions';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { useOverwrites } from '@/features/channel-settings/pages/permissions/hooks/useOverwrites';
import {
  getMemberEntries,
  getRoleEntries,
  type AudienceKind,
} from '@/features/channel-settings/pages/permissions/lib/audience';
import { setPrivate } from '@/features/channel-settings/pages/permissions/lib/ownAccess';
import { cannotBePrivate, removeOverwrite } from '@/features/channel-settings/pages/permissions/lib/permissionConfirms';
import { openServerSettings } from '@/features/server-settings';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import { AudienceList } from './AudienceList';
import { SettingCard } from './SettingCard';
import styles from './SettingCard.module.css';

const BLOCKED_KEY = 'cannot-be-private';

const getHint = (kind: AudienceKind) => {
  switch (kind) {
    case 'owner':
      return intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP_OWNER);

    case 'administrator':
      return intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP_ADMINISTRATOR);

    case 'empty':
      return null;

    default:
      return intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP);
  }
};

const useTexts = () => {
  const { channel } = useOpenChannel();

  if (isCategory(channel)) {
    return {
      title: t.PRIVATE_CATEGORY,
      description: t.CHANNEL_PERMISSIONS_PRIVATE_CATEGORY_DESCRIPTION,
      list: t.FORM_LABEL_CATEGORY_PERMISSIONS,
    };
  }

  return {
    title: t.PRIVATE_CHANNEL,

    description:
      channel.type === ChannelType.GuildVoice
        ? t.CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION_VOICE
        : t.CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION,

    list: t.FORM_LABEL_CHANNEL_PERMISSIONS,
  };
};

const Notice = ({ message }: { message: string }) => (
  <div className={styles.notice}>
    <InlineNotice type="warning" message={message} role="status" />
  </div>
);

/** Whether only some people see the channel, and who they are. */
export const PrivateCard = () => {
  const { channel, guild } = useOpenChannel();
  const { overwrites } = useOverwrites();
  const people = useGuildPeople(guild.id);
  const texts = useTexts();

  const access = getAccessPermissions(channel.type);
  const isPrivate = (BigInt(overwrites[guild.id].deny) & access) === access;
  const everyone = BigInt(guild.roles[guild.id]?.permissions ?? 0);
  const isEveryoneAdmin = (everyone & Permissions.Administrator) !== 0n;
  const canEveryoneView = isEveryoneAdmin || (everyone & Permissions.ViewChannel) !== 0n;

  const toggle = async () => {
    if (isPrivate || !(await findGuideUse(channel))) {
      setPrivate(channel, !isPrivate);

      return;
    }

    void cannotBePrivate.open(
      {
        onOpenSettings: () => {
          closeModal(BLOCKED_KEY);
          openServerSettings(guild.id, 'community');
        },
      },
      { modalKey: BLOCKED_KEY },
    );
  };

  return (
    <SettingCard
      icon={LockIcon}
      title={intl.string(texts.title)}
      description={intl.string(texts.description)}
      isActive={isPrivate}
      onChange={() => void toggle()}
    >
      {isEveryoneAdmin && <Notice message={intl.string(t.CHANNEL_PERMISSIONS_EVERYONE_IS_ADMIN_WARNING)} />}

      {!canEveryoneView && !isPrivate && (
        <Notice message={intl.string(t.CHANNEL_PERMISSIONS_EVERYONE_CAN_NOT_VIEW_WARNING)} />
      )}

      {isPrivate && (
        <>
          <div className={styles.listHeader}>
            <Heading variant="heading-xs/semibold" className={styles.listTitle}>
              {intl.string(texts.list)}
            </Heading>

            <Button
              size="sm"
              text={intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TITLE)}
              onClick={() => void channelModals.addMembers.open({ channel, guild })}
            />
          </div>

          <AudienceList
            roles={getRoleEntries(guild, overwrites, access)}
            members={getMemberEntries(guild, people, overwrites, access)}
            getHint={getHint}
            onRemove={({ id, name }) => void removeOverwrite.open({ channel, id, name })}
          />
        </>
      )}
    </SettingCard>
  );
};
