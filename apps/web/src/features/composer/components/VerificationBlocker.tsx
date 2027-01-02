import type { Guild, User, VerificationGate } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { accountModals, editPhone, resendVerificationEmail } from '@/features/account';
import { isLinkedRole, linkedRoleModals } from '@/features/linked-roles';
import { Countdown } from '@/shared/components/Countdown';
import { useCurrentUser, useGuild } from '@/shared/hooks/useEntities';
import { MIN_ACCOUNT_AGE, MIN_MEMBER_AGE } from '@/shared/lib/verificationAges';
import { ChatBlocker } from './ChatBlocker';

interface VerificationStep {
  message: ReactNode;
  button?: string;
  onClick?: () => void;
}

const getStep = (gate: VerificationGate, guild: Guild, user: User): VerificationStep => {
  const role = guild.roles[gate.missingRoleId ?? ''];

  if (gate.needsEmail && !user.email) {
    return {
      message: intl.string(t.GUILD_VERIFICATION_TEXT_NOT_CLAIMED),
      button: intl.string(t.CLAIM_ACCOUNT),
      onClick: () => void accountModals.claimAccount.open(),
    };
  }

  if (role) {
    const message = intl.format(t.GUILD_VERIFICATION_TEXT_MISSING_ROLE, { roleName: `@${role.name}` });

    // Only roles that are for linked accounts can be taken.
    return isLinkedRole(role)
      ? {
          message,
          button: intl.string(t.GUILD_VERIFICATION_GET_ROLE),
          onClick: () => void linkedRoleModals.getRole.open({ guildId: guild.id, roleId: role.id }),
        }
      : { message };
  }

  if (gate.needsPhone) {
    return {
      message: intl.string(t.GUILD_VERIFICATION_TEXT_NOT_PHONE_VERIFIED),
      button: intl.string(t.VERIFY_PHONE),
      onClick: () => void editPhone(user),
    };
  }

  if (gate.needsEmail) {
    return {
      message: intl.string(t.GUILD_VERIFICATION_TEXT_NOT_VERIFIED),
      button: intl.string(t.RESEND_VERIFICATION_EMAIL),
      onClick: () => void resendVerificationEmail(user.email ?? ''),
    };
  }

  return {
    message: gate.isNewMember
      ? intl.formatToPlainString(t.GUILD_VERIFICATION_TEXT_MEMBER_AGE, { min: MIN_MEMBER_AGE })
      : intl.formatToPlainString(t.GUILD_VERIFICATION_TEXT_ACCOUNT_AGE, { min: MIN_ACCOUNT_AGE }),
  };
};

interface VerificationBlockerProps {
  guildId: string;
  gate: VerificationGate;
}

/** What the user has to do before they can write in this server. */
export const VerificationBlocker = ({ guildId, gate }: VerificationBlockerProps) => {
  const user = useCurrentUser();
  const guild = useGuild(guildId);

  if (!user || !guild) {
    return null;
  }

  const { message, button, onClick } = getStep(gate, guild, user);

  return (
    <ChatBlocker
      message={message}
      action={
        button ? (
          <Button variant="secondary" size="sm" text={button} onClick={onClick} />
        ) : (
          gate.waitsUntil !== null && (
            <Text variant="body-md/normal" color="text-muted">
              <Countdown end={gate.waitsUntil} hasUnits={false} />
            </Text>
          )
        )
      }
    />
  );
};
