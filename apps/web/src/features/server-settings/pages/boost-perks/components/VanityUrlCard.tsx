import type { GuildVanityUrl } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Card, Heading, Spinner, Text } from 'discord-mana';
import { VanityUrlField } from '@/features/boosts';
import { vanityUrlDraft } from '@/features/server-settings/pages/boost-perks/lib/boostPerksValues';
import { getVanityUrlError } from '@/features/server-settings/pages/boost-perks/lib/vanityUrlError';
import styles from './VanityUrlCard.module.css';

/** `link` is the one that the server has now. It's undefined while that loads. */
export const VanityUrlCard = ({ link }: { link: GuildVanityUrl | undefined }) => {
  const { changes, error } = vanityUrlDraft.useState();

  if (!link) {
    return <Spinner />;
  }

  const code = changes.code ?? link.code ?? '';
  const change = (next: string) => vanityUrlDraft.change({ code: next });

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <Heading variant="heading-xs/semibold" color="text-default">
          {intl.string(t.INVITE_URL)}
        </Heading>

        {code && (
          <Text variant="body-sm/medium" color="text-subtle">
            {intl.format(t.VANITY_URL_USES, { uses: changes.code === undefined ? link.uses : 0 })}
          </Text>
        )}
      </div>

      <VanityUrlField value={code} error={getVanityUrlError(error ?? link.error)} onChange={change} />

      {link.code && (
        <div className={styles.remove}>
          <Button variant="critical-secondary" text={intl.string(t.REMOVE_VANITY_URL)} onClick={() => change('')} />
        </div>
      )}
    </Card>
  );
};
