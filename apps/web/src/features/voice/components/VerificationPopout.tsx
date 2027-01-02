import { intl, t } from '@discord/i18n';
import { Button, Heading, Text, TextButton } from 'discord-mana';
import { useId, type ReactNode } from 'react';
import { isLinkedRole, linkedRoleModals } from '@/features/linked-roles';
import { accountModals, editPhone, resendVerificationEmail } from '@/features/account';
import picture from '@/features/voice/assets/verification.svg';
import { useVerificationGate } from '@/shared/hooks/useVerificationGate';
import { useCurrentUser, useGuild } from '@/shared/hooks/useEntities';
import { MIN_ACCOUNT_AGE, MIN_MEMBER_AGE } from '@/shared/lib/verificationAges';
import styles from './VerificationPopout.module.css';

interface VerificationStep {
  text: ReactNode;
  button?: string;
  onClick?: () => void;

  /** The user can do something about it now. */
  isSolvable?: boolean;
}

interface VerificationPopoutProps {
  guildId: string;
  onClose: () => void;
}

/** What the user has to do before they can join voice channels in this server. */
const useStep = (guildId: string): VerificationStep | null => {
  const gate = useVerificationGate(guildId);
  const user = useCurrentUser();
  const role = useGuild(guildId)?.roles[gate?.missingRoleId ?? ''];

  if (!gate || !user) {
    return null;
  }

  if (gate.needsEmail && !user.email) {
    return {
      text: intl.string(t.GUILD_VERIFICATION_VOICE_NOT_CLAIMED),
      button: intl.string(t.CLAIM_ACCOUNT),
      onClick: () => void accountModals.claimAccount.open(),
      isSolvable: true,
    };
  }

  if (gate.needsPhone) {
    return {
      text: intl.string(t.GUILD_VERIFICATION_VOICE_NOT_PHONE_VERIFIED),
      button: intl.string(t.VERIFY_PHONE),
      onClick: () => void editPhone(user),
      isSolvable: true,
    };
  }

  if (gate.needsEmail) {
    return {
      text: intl.string(t.GUILD_VERIFICATION_VOICE_NOT_VERIFIED),
      button: intl.string(t.RESEND_VERIFICATION_EMAIL),
      onClick: () => void resendVerificationEmail(user.email ?? ''),
      isSolvable: true,
    };
  }

  if (gate.isNewMember) {
    return {
      text: intl.formatToPlainString(t.GUILD_VERIFICATION_VOICE_MEMBER_AGE, { min: MIN_MEMBER_AGE }),
      button: intl.string(t.OKAY),
    };
  }

  if (gate.isNewAccount) {
    return {
      text: intl.formatToPlainString(t.GUILD_VERIFICATION_VOICE_ACCOUNT_AGE, { min: MIN_ACCOUNT_AGE }),
      button: intl.string(t.OKAY),
    };
  }

  // Only roles that are for linked accounts can be taken.
  return role && isLinkedRole(role)
    ? {
        text: intl.format(t.GUILD_VERIFICATION_VOICE_MISSING_ROLE, { roleName: `@${role.name}` }),
        button: intl.string(t.GUILD_VERIFICATION_GET_ROLE),
        onClick: () => void linkedRoleModals.getRole.open({ guildId: guildId, roleId: role.id }),
      }
    : null;
};

/** Next to a voice channel that was clicked too early. */
export const VerificationPopout = ({ guildId, onClose }: VerificationPopoutProps) => {
  const titleId = useId();
  const step = useStep(guildId);

  if (!step) {
    return null;
  }

  const finish = () => {
    step.onClick?.();
    onClose();
  };

  return (
    <div className={styles.popout} role="dialog" aria-labelledby={titleId}>
      <img className={styles.picture} src={picture} alt="" />

      <div className={styles.content}>
        <Heading id={titleId} variant="heading-sm/semibold">
          {intl.string(t.GUILD_VERIFICATION_VOICE_HEADER)}
        </Heading>

        <Text variant="body-sm/normal" color="text-default">
          {step.text}
        </Text>

        {step.button && (
          <div className={styles.buttons}>
            <Button text={step.button} onClick={finish} />
            {step.isSolvable && <TextButton variant="secondary" text={intl.string(t.NEVERMIND)} onClick={onClose} />}
          </div>
        )}
      </div>
    </div>
  );
};
