import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import {
  Anchor,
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
import { accountModals } from '@/features/account/modals';
import { FormModal } from '@/features/modals';
import { sendOwnershipCode, transferOwnership } from '@/features/server-settings/lib/actions';
import { getUserTag, type Person } from '@/shared/lib/userNames';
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

  const transfer = async () => {
    if (!needsEmailCode) {
      return transferOwnership(guild.id, newOwner.id);
    }

    await sendOwnershipCode(guild.id);

    void accountModals.emailCode.open({
      title: 'Transfer Ownership',
      submitText: 'Transfer Ownership',
      submitVariant: 'critical-primary',
      onSubmit: (code) => transferOwnership(guild.id, newOwner.id, code),
      onResend: () => sendOwnershipCode(guild.id),
      onSuccess: closeAllModals,
    });
  };

  return (
    <FormModal
      {...props}
      title="Transfer Ownership"
      submitText="Transfer Ownership"
      submitVariant="critical-primary"
      canSubmit={hasAgreed}
      onSubmit={transfer}
    >
      <Text className={styles.text} variant="body-sm/normal">
        This will transfer ownership of{' '}
        <strong className={styles.server}>
          <GuildIcon guild={guild} size="Smol" active aria-hidden />
          {guild.name}
        </strong>{' '}
        to <strong>{getUserTag(newOwner)}</strong>
        {newOwner.nick && (
          <>
            ,{' '}
            <span className={styles.nickname}>
              <Badge type={{ text: 'AKA' }} variant="secondary" />
              {newOwner.nick}
            </span>
          </>
        )}
        . This cannot be undone!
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
        label={`I acknowledge that by transferring ownership of this server to ${getUserTag(newOwner)}, it officially belongs to them.`}
        disabled={isManagedByDiscord}
        checked={hasAgreed}
        onChange={setHasAgreed}
      />

      {isMonetized && (
        <div className={styles.notice}>
          <InlineNotice
            type="info"
            role="none"
            message={
              <>
                You are transferring a server with Server Monetization enabled. Please also read our{' '}
                <Anchor href={MONETIZATION_URL} target="_blank">
                  Support Article
                </Anchor>
                .
              </>
            }
          />
        </div>
      )}

      {isManagedByDiscord && (
        <div className={styles.notice}>
          <InlineNotice
            type="warning"
            role="none"
            message={
              <>
                Partnered or Verified servers must reach out to the{' '}
                <Anchor href={COMMUNITY_TEAM_URL} target="_blank">
                  Community team
                </Anchor>{' '}
                for ownership transfer requests. However, our Partner and Verified Server Programs are currently paused
                and not able to handle any requests.
              </>
            }
          />
        </div>
      )}
    </FormModal>
  );
};
