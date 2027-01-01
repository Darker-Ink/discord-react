import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ExpandableCard } from '@/features/server-settings/components/ExpandableCard';
import { AlwaysOnCard } from './AlwaysOnCard';
import { RaidAlertChannel } from './RaidAlertChannel';
import { RaidAlerts } from './RaidAlerts';
import styles from './RaidsSection.module.css';

export const RaidsSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <ExpandableCard
        isExpanded={isExpanded}
        onExpand={() => setIsExpanded(!isExpanded)}
        header={
          <div className={styles.alerts}>
            <RaidAlerts showsChannel={!isExpanded} />
          </div>
        }
      >
        <div className={styles.channel}>
          <RaidAlertChannel />
        </div>
      </ExpandableCard>

      <AlwaysOnCard title={intl.string(t.GUILD_SETTINGS_SAFETY_RAID_CAPTCHA)} />
      <AlwaysOnCard title={intl.string(t.GUILD_SETTINGS_SAFETY_RAID_CAPTCH_RAID)} />
    </>
  );
};
