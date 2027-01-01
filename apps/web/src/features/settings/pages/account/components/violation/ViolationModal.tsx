import { GuildMemberType, type Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, LegacyModalCloseButton, ModalContent, ModalRoot, type ModalRenderProps } from 'discord-mana';
import type { ReactNode } from 'react';
import { useViolation } from '@/features/settings/pages/account/hooks/useViolation';
import { ViolationActions } from './ViolationActions';
import { ViolationEvidence } from './ViolationEvidence';
import { ViolationOptions } from './ViolationOptions';
import styles from './ViolationModal.module.css';

const showRule = (rule: ReactNode) => <strong key="rule">{rule}</strong>;

const getTitle = ({ description, guild_metadata: guild }: Classification) => {
  const rule = { classification_type: description, classificationHook: showRule };

  if (!guild) {
    return intl.format(t.SAFETY_HUB_CLASSIFICATION_DETAIL_HEADER_V3, rule);
  }

  return intl.format(
    guild.member_type === GuildMemberType.Owner
      ? t.SAFETY_HUB_CLASSIFICATION_DETAIL_HEADER_GUILD
      : t.SAFETY_HUB_CLASSIFICATION_DETAIL_HEADER_GUILD_PRESENCE,
    { ...rule, guildName: guild.name },
  );
};

interface ViolationModalProps extends ModalRenderProps {
  violationId: string;
}

export const ViolationModal = ({ violationId, transitionState, onClose }: ViolationModalProps) => {
  const violation = useViolation(violationId);

  return (
    <ModalRoot className={styles.modal} transitionState={transitionState}>
      <div>
        <LegacyModalCloseButton className={styles.close} onClick={onClose} />
      </div>

      <ModalContent className={styles.content}>
        {violation && (
          <div>
            <div className={styles.title}>
              <Heading variant="heading-xl/medium">{getTitle(violation)}</Heading>
            </div>

            <div className={styles.body}>
              <ViolationEvidence violation={violation} />
              <ViolationActions violation={violation} />
              <ViolationOptions violation={violation} />
            </div>
          </div>
        )}
      </ModalContent>
    </ModalRoot>
  );
};
