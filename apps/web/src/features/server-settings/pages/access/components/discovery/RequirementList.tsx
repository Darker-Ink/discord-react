import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { useStore } from 'zustand';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import metIcon from '@/features/server-settings/pages/access/assets/requirements-met.svg';
import notMetIcon from '@/features/server-settings/pages/access/assets/requirements-not-met.svg';
import { discoveryStore } from '@/features/server-settings/pages/access/lib/discovery';
import { useDiscoveryStatus } from '@/features/server-settings/pages/access/hooks/useDiscoveryStatus';
import { useRequirements } from '@/features/server-settings/pages/access/hooks/useRequirements';
import { RequirementItem } from './RequirementItem';
import styles from './RequirementList.module.css';

const renderCritical = (children: ReactNode, key: string) => (
  <strong key={key} className={styles.critical}>
    {children}
  </strong>
);

const Header = ({ isRemoved }: { isRemoved: boolean }) => {
  if (!isRemoved) {
    return (
      <Heading variant="heading-sm/semibold">
        {intl.format(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_DOES_NOT_PASS, { doesNotHook: renderCritical })}
      </Heading>
    );
  }

  return (
    <div>
      <Heading className={styles.title} variant="body-md/semibold" color="text-strong">
        {intl.format(t.JOIN_RULES_DISCOVERABLE_REMOVED_HEADER, { removedHook: renderCritical })}
      </Heading>

      <Text variant="body-sm/medium" color="text-subtle">
        {intl.string(t.JOIN_RULES_DISCOVERABLE_REMOVED_BODY)}
      </Text>
    </div>
  );
};

/** What Discord checked about the server, for ones that aren't ready for Server Discovery. */
export const RequirementList = () => {
  const { id } = useOpenGuild();
  const isRemoved = useDiscoveryStatus() === 'removed';
  const isMet = useStore(discoveryStore, (state) => state.requirements[id]?.sufficient);
  const requirements = useRequirements();

  return (
    <div className={styles.box}>
      <div className={styles.header}>
        <img src={isMet ? metIcon : notMetIcon} alt="" width={40} />
        <Header isRemoved={isRemoved} />
      </div>

      {requirements.map((requirement, index) => (
        <div key={index} className={styles.item}>
          <RequirementItem {...requirement} />
        </div>
      ))}
    </div>
  );
};
