import type { Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';
import { PowerupImage } from '@/features/boosts/components/cards/PowerupImage';
import { useDisableWarnings } from '@/features/boosts/hooks/useDisableWarnings';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './DisablePowerupModal.module.css';
import { LevelPerkList } from './LevelPerkList';

interface DisablePowerupModalProps extends ModalRenderProps {
  guildId: string;
  powerup: Powerup;
}

/** Asks before a server gives back something that it got for boosts. */
export const DisablePowerupModal = ({ guildId, powerup, onClose, transitionState }: DisablePowerupModalProps) => {
  const warnings = useDisableWarnings(guildId, powerup);

  const { submit, isPending, error } = useSubmit(
    () => client.boosts.setPowerup(guildId, powerup.skuId, false),
    () => void onClose(),
  );

  return (
    <Modal
      transitionState={transitionState}
      onClose={() => void onClose()}
      size={powerup.type === 'level' ? 'md' : 'sm'}
      title={intl.formatToPlainString(t.SKILL_TREES_SKILL_DEACTIVATED_TITLE, { perk: powerup.title })}
      subtitle={intl.formatToPlainString(t.SKILL_TREES_SKILL_DEACTIVATED_DESCRIPTION, { perk: powerup.title })}
      actions={[
        { variant: 'secondary', text: intl.string(t.CANCEL), onClick: () => void onClose() },
        {
          variant: 'critical-primary',
          text: intl.string(t.SKILL_TREES_SKILL_DEACTIVATE_LEVEL),
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    >
      {powerup.type === 'level' ? (
        <LevelPerkList powerup={powerup} isBoxed />
      ) : (
        <PowerupImage className={styles.image} powerup={powerup} />
      )}

      <div className={styles.warning}>
        <Text variant="body-sm/medium" color="text-feedback-critical">
          {intl.string(t.SKILL_TREES_SKILL_WARNING_TITLE)}
        </Text>

        <Text tag="span" className={styles.texts} variant="body-sm/medium">
          {warnings.map(({ text, isCritical }) =>
            isCritical ? (
              <Text key={text} variant="body-sm/semibold" color="text-feedback-critical">
                {text}
              </Text>
            ) : (
              text
            ),
          )}
        </Text>
      </div>

      {error && (
        <Text className={styles.error} variant="body-sm/semibold" color="text-feedback-critical">
          {error}
        </Text>
      )}
    </Modal>
  );
};
