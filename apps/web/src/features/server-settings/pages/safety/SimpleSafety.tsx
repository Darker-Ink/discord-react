import { intl, t } from '@discord/i18n';
import { Divider, Heading, Stack } from 'discord-mana';
import { ContentFilter } from './components/ContentFilter';
import { MembersPageSwitch } from './components/MembersPageSwitch';
import { MfaSwitch } from './components/MfaSwitch';
import { PruneSwitch } from './components/PruneSwitch';
import { RaidAlertChannel } from './components/RaidAlertChannel';
import { RaidAlerts } from './components/RaidAlerts';
import { VerificationLevel } from './components/VerificationLevel';
import styles from './SimpleSafety.module.css';

/** For servers that aren't a community: everything on one page. */
export const SimpleSafety = () => (
  <div>
    <Heading variant="heading-lg/semibold" className={styles.title}>
      {intl.string(t.SAFETY_SETUP)}
    </Heading>

    <MembersPageSwitch />
    <Divider className={styles.divider} />
    <VerificationLevel />
    <Divider className={styles.divider} />
    <MfaSwitch />
    <Divider className={styles.divider} />
    <PruneSwitch />
    <Divider className={styles.divider} />
    <ContentFilter />
    <Divider className={styles.divider} />

    <Stack gap={12}>
      <RaidAlerts />
      <RaidAlertChannel />
    </Stack>
  </div>
);
