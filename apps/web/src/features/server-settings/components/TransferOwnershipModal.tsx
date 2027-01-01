import { Fragment, useState, type ReactNode } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import {
  Avatar,
  Badge,
  Checkbox,
  GuildIcon,
  InlineNotice,
  Text,
  closeAllModals,
  getDefaultAvatarURL,
  type ModalRenderProps,
} from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { accountModals } from '@/features/account/modals';
import { FormModal } from '@/features/modals';
import { getUserTag, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import { OwnershipArrow } from './OwnershipArrow';
import styles from './TransferOwnershipModal.module.css';

interface TransferOwnershipModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon' | 'features'>;
  owner: Person;
  newOwner: Person;

  /** Accounts without multi-factor authentication get a code by email. */
  needsEmailCode: boolean;
}

const COMMUNITY_TEAM_URL = 'https://support.discord.com/hc/en-us/requests/new?ticket_form_id=360000168511';
const MONETIZATION_URL = 'https://creator-support.discord.com/hc/en-us/articles/12653663868823';

const hasAnyFeature = (guild: Pick<APIGuild, 'features'>, features: string[]) => {
  return guild.features.some((feature) => features.includes(feature));
};

export const TransferOwnershipModal = ({
  guild,
  owner,
  newOwner,
  needsEmailCode,
  ...props
}: TransferOwnershipModalProps) => {
  const [hasAgreed, setHasAgreed] = useState(false);
  const isManagedByDiscord = hasAnyFeature(guild, ['VERIFIED', 'PARTNERED']);
  const isMonetized = hasAnyFeature(guild, ['CREATOR_MONETIZABLE', 'CREATOR_MONETIZABLE_PROVISIONAL']);

  const serverName = (
    <strong className={styles.server}>
      <GuildIcon guild={guild} size="Smol" active aria-hidden />
      {guild.name}
    </strong>
  );

  const nickname = newOwner.nick && (
    <span className={styles.nickname}>
      <Badge type={{ text: intl.string(t.AKA) }} variant="secondary" />
      {newOwner.nick}
    </span>
  );

  const ownership = {
    user: getUserTag(newOwner),
    GuildHook: (_: ReactNode, key: string) => <Fragment key={key}>{serverName}</Fragment>,
  };

  const transfer = async () => {
    if (!needsEmailCode) {
      return client.guilds.transferOwnership(guild.id, newOwner.id);
    }

    await client.guilds.sendOwnershipCode(guild.id);

    void accountModals.emailCode.open({
      title: intl.string(t.TRANSFER_OWNERSHIP),
      submitText: intl.string(t.TRANSFER_OWNERSHIP),
      submitVariant: 'critical-primary',
      onSubmit: (code) => client.guilds.transferOwnership(guild.id, newOwner.id, code),
      onResend: () => client.guilds.sendOwnershipCode(guild.id),
      onSuccess: closeAllModals,
    });
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.TRANSFER_OWNERSHIP)}
      submitText={intl.string(t.TRANSFER_OWNERSHIP)}
      submitVariant="critical-primary"
      canSubmit={hasAgreed}
      onSubmit={transfer}
    >
      <Text className={styles.text} variant="body-sm/normal">
        {nickname
          ? intl.format(t.TRANSFER_OWNERSHIP_TO_USER_WITH_AKA_V2, {
              ...ownership,
              AKAHook: (_, key) => <Fragment key={key}>{nickname}</Fragment>,
            })
          : intl.format(t.TRANSFER_OWNERSHIP_TO_USER_V2, ownership)}
      </Text>

      <div className={styles.people}>
        <OwnershipArrow className={styles.arrow} />

        <div className={styles.from}>
          <Avatar src={getDefaultAvatarURL(owner, 80)} size="SIZE_80" aria-label={getUserTag(owner)} />
        </div>

        <div className={styles.to}>
          <Avatar src={getDefaultAvatarURL(newOwner, 80)} size="SIZE_80" aria-label={getUserTag(newOwner)} />
        </div>
      </div>

      <Checkbox
        label={intl.format(t.TRANSFER_OWNERSHIP_ACKNOWLEDGE, { username: getUserTag(newOwner) })}
        disabled={isManagedByDiscord}
        checked={hasAgreed}
        onChange={setHasAgreed}
      />

      {isMonetized && (
        <div className={styles.notice}>
          <InlineNotice
            type="info"
            role="none"
            message={intl.format(t.TRANSFER_OWNERSHIP_SERVER_SUBSCRIPTION_GUILD, {
              server_subscription_owner_transfer_article: MONETIZATION_URL,
            })}
          />
        </div>
      )}

      {isManagedByDiscord && (
        <div className={styles.notice}>
          <InlineNotice
            type="warning"
            role="none"
            message={intl.format(t.TRANSFER_OWNERSHIP_PROTECTED_GUILD_LINK_PAUSED, { ticketUrl: COMMUNITY_TEAM_URL })}
          />
        </div>
      )}
    </FormModal>
  );
};
