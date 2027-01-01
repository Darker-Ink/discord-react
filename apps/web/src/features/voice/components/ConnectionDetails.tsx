import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useIsEncrypted } from '@/features/voice/hooks/useIsEncrypted';
import { UnderlineTabs } from '@/shared/components/UnderlineTabs';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './ConnectionDetails.module.css';
import { ConnectionState } from './ConnectionState';
import { PrivacyCode } from './PrivacyCode';

/** Opens over the voice panel. In encrypted calls it also has the code to compare. */
export const ConnectionDetails = ({ channel }: { channel: Channel }) => {
  const isEncrypted = useIsEncrypted(channel);

  // There's nothing to compare while nobody else is there.
  const isAlone = useClientStore('rtcConnections', ({ voice }) => (voice?.userIds.length ?? 0) < 2);
  const connection = () => <ConnectionState channel={channel} />;
  const privacyTab = { id: 'privacy', label: intl.string(t.E2EE_PRIVACY), panel: () => <PrivacyCode /> };

  return (
    <div className={styles.popout}>
      {isEncrypted ? (
        <UnderlineTabs
          tabs={[
            { id: 'connection', label: intl.string(t.E2EE_CONNECTION), panel: connection },
            ...(isAlone ? [] : [privacyTab]),
          ]}
          tabClassName={styles.tab}
          hasSameHeight
        />
      ) : (
        connection()
      )}
    </div>
  );
};
