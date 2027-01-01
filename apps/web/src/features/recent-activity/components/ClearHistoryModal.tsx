import type { RecentActivityEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, CircleXIcon, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { getClearLabel } from '@/features/recent-activity/lib/describeEntry';
import { openEntryPrivacy } from '@/features/recent-activity/lib/settingsPages';
import { client } from '@/shared/lib/client';
import styles from './ClearHistoryModal.module.css';
import { EntryCard } from './EntryCard';

interface ClearHistoryModalProps extends ModalRenderProps {
  entry: RecentActivityEntry;
}

export const ClearHistoryModal = ({ entry, ...props }: ClearHistoryModalProps) => {
  const { onClose } = props;
  const [state, setState] = useState<'idle' | 'clearing' | 'failed'>('idle');

  const openPrivacy = () => {
    void onClose();
    openEntryPrivacy(entry);
  };

  const clear = async () => {
    setState('clearing');

    try {
      await client.recentActivity.clearHistory(entry.id);
      void onClose();
    } catch {
      setState('failed');
    }
  };

  return (
    <Modal
      {...props}
      size="sm"
      title={getClearLabel(entry)}
      subtitle={intl.format(t.USER_ACTIVITY_CLEAR_HISTORY_DISCLAIMER, {
        settingsHook: (text, key) => (
          <Anchor key={key} onClick={openPrivacy}>
            {text}
          </Anchor>
        ),
      })}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', size: 'sm', onClick: () => void onClose() },
        {
          text: intl.string(state === 'failed' ? t.RETRY : t.CLEAR),
          variant: 'critical-primary',
          size: 'sm',
          disabled: state === 'clearing',
          onClick: () => void clear(),
        },
      ]}
    >
      {state === 'failed' && (
        <div className={styles.error}>
          <CircleXIcon color="var(--icon-feedback-critical)" />
          <Text variant="body-sm/medium">{intl.string(t.USER_ACTIVITY_DELETE_HISTORY_ERROR)}</Text>
        </div>
      )}

      <EntryCard entry={entry} className={styles.card} />
    </Modal>
  );
};
