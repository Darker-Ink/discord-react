import { BOOST_COOLDOWN_DAYS } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostThisServerRive, ExpressiveModal, Text, type GraphicProps } from 'discord-mana';
import styles from './ConfirmStep.module.css';
import { GuildBoostCard } from './GuildBoostCard';
import type { ConfirmStepProps } from './types';

const GRAPHIC: GraphicProps = { type: 'rive', rive: BoostThisServerRive, aspectRatio: '16/9' };

/** Asks before boosts go to a server, because they have to stay there for a while. */
export const ConfirmBoostStep = ({
  guild,
  count,
  isPending,
  error,
  onConfirm,
  onClose,
  transitionState,
}: ConfirmStepProps) => (
  <ExpressiveModal
    transitionState={transitionState}
    onClose={onClose}
    graphic={GRAPHIC}
    title={intl.string(t.PREMIUM_GUILD_BOOST_THIS_SERVER)}
    actions={[
      {
        variant: 'primary',
        text: intl.formatToPlainString(t.PREMIUM_GUILD_SUBSCRIBE_CONFIRM_CONFIRMATION, { slotCount: count }),
        loading: isPending,
        disabled: isPending,
        onClick: onConfirm,
      },
    ]}
  >
    <Text variant="body-md/normal">{intl.string(t.PREMIUM_GUILD_SUBSCRIBE_CONFIRM_BLURB)}</Text>

    <div className={styles.server}>
      <GuildBoostCard guild={guild} change={count} />
    </div>

    <Text className={styles.cooldown} variant="body-md/normal">
      {intl.formatToPlainString(t.PREMIUM_GUILD_SUBSCRIBE_CONFIRM_COOLDOWN_WARNING, {
        days: BOOST_COOLDOWN_DAYS,
        slotCount: count,
      })}
    </Text>

    {error && (
      <Text variant="body-sm/semibold" color="text-feedback-critical">
        {error}
      </Text>
    )}
  </ExpressiveModal>
);
