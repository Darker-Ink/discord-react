import { intl, t } from '@discord/i18n';
import { ExpressiveModal, Text, type GraphicProps } from 'discord-mana';
import picture from '@/features/boosts/assets/boost-transfer.svg';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './ConfirmStep.module.css';
import { GuildBoostCard } from './GuildBoostCard';
import type { ConfirmStepProps } from './types';

const GRAPHIC: GraphicProps = { type: 'image', src: picture, aspectRatio: '16/9' };

interface ConfirmTransferStepProps extends ConfirmStepProps {
  /** Where the boosts are now, one for each. */
  fromIds: string[];
}

/** Asks before boosts leave a server for another one. */
export const ConfirmTransferStep = ({
  guild,
  fromIds,
  count,
  isPending,
  error,
  onConfirm,
  onClose,
  transitionState,
}: ConfirmTransferStepProps) => {
  const text = intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_BUTTON);

  // Servers that the user left aren't there anymore.
  const from = useClientStore('guilds', ({ guilds }) => [...new Set(fromIds)].flatMap((id) => guilds[id] ?? []));
  const guildCount = fromIds.filter((id) => from.some((other) => other.id === id)).length;

  return (
    <ExpressiveModal
      transitionState={transitionState}
      onClose={onClose}
      graphic={GRAPHIC}
      title={text}
      actions={[{ variant: 'primary', text, loading: isPending, disabled: isPending, onClick: onConfirm }]}
    >
      <Text variant="body-md/normal">
        {intl.formatToPlainString(t.PREMIUM_GUILD_SUBSCRIBE_CONFIRM_TRANSFER_BLURB, { slotCount: count, guildCount })}
      </Text>

      <Text className={styles.heading} variant="body-xs/semibold">
        {intl.format(t.PREMIUM_GUILD_SUBSCRIBE_CONFIRM_TRANSFER_FROM_GUILD, { guildCount })}
      </Text>

      {from.map((other) => (
        <div key={other.id} className={styles.from}>
          <GuildBoostCard guild={other} change={-fromIds.filter((id) => id === other.id).length} />
        </div>
      ))}

      <Text className={styles.heading} variant="body-xs/normal">
        {intl.format(t.PREMIUM_GUILD_SUBSCRIBE_CONFIRM_TRANSFER_TO_GUILD, { slotCount: count })}
      </Text>

      <div className={styles.to}>
        <GuildBoostCard guild={guild} change={guildCount} />
      </div>

      {error && (
        <Text variant="body-sm/semibold" color="text-feedback-critical">
          {error}
        </Text>
      )}
    </ExpressiveModal>
  );
};
