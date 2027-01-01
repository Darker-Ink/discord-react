import { intl, t } from '@discord/i18n';
import { Heading, Spinner, Stack } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { AgeRestriction } from './components/AgeRestriction';
import { ApplicationSection } from './components/ApplicationSection';
import { DiscoverySection } from './components/discovery/DiscoverySection';
import { JoinTypePicker } from './components/JoinTypePicker';
import { RulesSection } from './components/RulesSection';
import { useAccess } from './hooks/useAccess';
import styles from './AccessPage.module.css';

const JoinSettings = () => {
  const { form, values } = useAccess();

  if (values.joinType === 'discoverable') {
    return <DiscoverySection />;
  }

  if (!form) {
    return <Spinner />;
  }

  return values.joinType === 'apply' ? <ApplicationSection /> : <RulesSection />;
};

/** How people get into the server. */
export const AccessPage = () => {
  const { guild } = useAccess();
  const isTeen = useClientStore('currentUser', ({ user }) => user?.nsfw_allowed === false);

  useEffect(() => void client.joining.loadVerificationForm(guild.id, { force: true }), [guild.id]);

  return (
    <Stack gap={32}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.GUILD_SETTINGS_ACCESS_PAGE)}
      </Heading>

      <JoinTypePicker />
      <div className={styles.divider} />

      {!isTeen && (
        <>
          <AgeRestriction />
          <div className={styles.divider} />
        </>
      )}

      <div>
        <JoinSettings />
      </div>
    </Stack>
  );
};
