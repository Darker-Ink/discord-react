import type { Classification, FlaggedMessage, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Spinner, Text, type APIMessage } from 'discord-mana';
import { useMemo } from 'react';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { useAccount } from '@/features/settings/pages/account/hooks/useAccount';
import { useMediaSizes } from '@/features/settings/pages/account/hooks/useMediaSizes';
import { getFlaggedMessage, toEvidence } from '@/features/settings/pages/account/lib/evidence';
import styles from './ViolationEvidence.module.css';

interface EvidenceCardProps {
  message: FlaggedMessage;
  user: User;
}

const EvidenceCard = ({ message, user }: EvidenceCardProps) => {
  const sizes = useMediaSizes(message.attachments);

  const shown = useMemo(() => {
    return sizes ? (toEvidence(message, user, sizes) as APIMessage) : undefined;
  }, [message, user, sizes]);

  return (
    <div className={styles.card}>
      {shown ? (
        <MessagePreview
          className={clsx(styles.message, message.attachments.length > 0 && styles.media)}
          message={shown}
        />
      ) : (
        <Spinner />
      )}
    </div>
  );
};

interface ViolationEvidenceProps {
  violation: Classification;
}

/** What they wrote, when that broke the rules. */
export const ViolationEvidence = ({ violation }: ViolationEvidenceProps) => {
  const user = useAccount((account) => account);
  const message = useMemo(() => getFlaggedMessage(violation), [violation]);

  if (!user || !message) {
    return null;
  }

  return (
    <div className={styles.evidence}>
      <Text variant="body-sm/medium" color="text-muted">
        {intl.string(t.SAFETY_HUB_CLASSIFICATION_DETAIL_EVIDENCE_HEADER)}
      </Text>

      <EvidenceCard message={message} user={user} />
    </div>
  );
};
