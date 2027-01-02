import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Clickable, Heading, Text, XSmallIcon } from 'discord-mana';
import { hideWarning, muteStolenAccount } from '@/features/dms/lib/stolenAccount';
import { useStolenAccountWarning } from '@/features/dms/hooks/useStolenAccountWarning';
import { dmModals } from '@/features/dms/modals';
import shield from '@/shared/assets/artwork/pixel-shield.svg';
import { useUser } from '@/shared/hooks/useEntities';
import styles from './StolenAccountBanner.module.css';

/** Over the messages of someone whose account was probably stolen. */
export const StolenAccountBanner = ({ channel }: { channel: Channel }) => {
  const user = useUser(channel.recipient_ids?.[0]);
  const warning = useStolenAccountWarning(channel);

  if (!user || !warning) {
    return null;
  }

  const mute = () => muteStolenAccount(channel.id, warning.id, user);

  return (
    <div className={styles.banner}>
      <div className={styles.about}>
        <img src={shield} alt="" width={32} height={32} />

        <div>
          <Heading variant="heading-sm/semibold" color="text-strong">
            {intl.string(t.LIKELY_ATO_WARNING_HEADER)}
          </Heading>

          <Text variant="body-sm/normal" color="text-strong">
            {intl.string(t.LIKELY_ATO_WARNING_DESCRIPTION)}
          </Text>
        </div>
      </div>

      <div className={styles.buttons}>
        <Button
          size="sm"
          text={intl.string(t.LIKELY_ATO_WARNING_MORE_TIPS)}
          onClick={() => void dmModals.stolenAccount.open({ onMute: mute })}
        />

        <Button size="sm" variant="secondary" text={intl.string(t.LIKELY_ATO_WARNING_MORE_MUTE)} onClick={mute} />
      </div>

      <Clickable
        className={styles.close}
        aria-label={intl.string(t.DISMISS)}
        onClick={() => hideWarning(channel.id, warning.id)}
      >
        <XSmallIcon size="md" color="currentColor" />
      </Clickable>
    </div>
  );
};
