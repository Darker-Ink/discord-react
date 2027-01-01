import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BoostGemIcon, Clickable, Spinner, Text } from 'discord-mana';
import { useEffect } from 'react';
import { boostServer } from '@/features/boosts/lib/boostServer';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './BoostServerButton.module.css';

/** Uses a boost that the user has. Without a free one it's a link to Discord's page. */
export const BoostServerButton = ({ guildId }: { guildId: string }) => {
  const { submit, isPending } = useSubmit(() => boostServer(guildId));

  // Browsers only open another page right after a click.
  useEffect(() => void client.boosts.loadSlots(), []);

  return (
    <Clickable
      className={clsx(styles.button, isPending && styles.pending)}
      aria-busy={isPending}
      onClick={() => void submit()}
    >
      {isPending ? (
        <Spinner type="pulsingEllipsis" />
      ) : (
        <>
          <BoostGemIcon size="sm" color="var(--guild-boosting-pink-refresh)" />

          <Text variant="body-sm/medium" color="text-default">
            {intl.string(t.PREMIUM_GUILD_PERKS_MODAL_BUTTON_SUBSCRIBE_THIS_SERVER)}
          </Text>
        </>
      )}
    </Clickable>
  );
};
