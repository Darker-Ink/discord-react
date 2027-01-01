import { useMemo, useState } from 'react';
import { Modal, TextButton, showToast, type ModalRenderProps } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getLastActivity, type GroupSummary } from '@/features/dms/lib/groups';
import { useSubmit } from '@/features/modals';
import { pluralize } from '@/shared/lib/pluralize';
import { CleanUpGroupRow } from './CleanUpGroupRow';
import styles from './CleanUpGroupsModal.module.css';
import { NoGroupsToCleanUp } from './NoGroupsToCleanUp';
import { SortButton, type SortOrder } from './SortButton';

const INACTIVE_AFTER = 180 * 24 * 60 * 60 * 1000;

/** Discord leaves this many at once at most. */
const LIMIT = 1000;

const ROW_HEIGHT = 48;
const LIST_HEIGHT = 480;

const TEXTS = {
  title: 'Clean Up Inactive Group DMs',
  subtitle:
    'Leave up to 1,000 Group DMs at once without notifying anyone. Only Group DMs inactive for ~6 months are shown.',
};

const getInactiveGroups = (groups: GroupSummary[]) => {
  const cutoff = Date.now() - INACTIVE_AFTER;

  return groups
    .filter((group) => getLastActivity(group) < cutoff)
    .toSorted((a, b) => getLastActivity(a) - getLastActivity(b));
};

interface CleanUpGroupsModalProps extends ModalRenderProps {
  /** All of the user's groups. Only the ones that were quiet for half a year are shown. */
  groups: GroupSummary[];
}

export const CleanUpGroupsModal = ({ groups, ...modalProps }: CleanUpGroupsModalProps) => {
  const { onClose } = modalProps;
  const [oldestFirst] = useState(() => getInactiveGroups(groups));
  const [sortOrder, setSortOrder] = useState<SortOrder>('oldest');

  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    () => new Set(oldestFirst.slice(0, LIMIT).map(({ id }) => id)),
  );

  const sorted = useMemo(
    () => (sortOrder === 'oldest' ? oldestFirst : oldestFirst.toReversed()),
    [oldestFirst, sortOrder],
  );

  const { submit, isPending, error } = useSubmit(async () => {
    await client.privateChannels.leaveGroups([...selectedIds]);
    showToast({ text: `Left ${pluralize(selectedIds.size, 'Group DM')}`, variant: 'success' });
  }, onClose);

  if (sorted.length === 0) {
    return (
      <Modal {...modalProps} {...TEXTS} actions={[{ text: 'Cancel', variant: 'secondary', onClick: onClose }]}>
        <NoGroupsToCleanUp />
      </Modal>
    );
  }

  const isFull = selectedIds.size >= LIMIT;
  const isEverythingSelected = selectedIds.size >= Math.min(sorted.length, LIMIT);

  const toggle = (id: string) => {
    const next = new Set(selectedIds);

    if (!next.delete(id) && !isFull) {
      next.add(id);
    }

    setSelectedIds(next);
  };

  const toggleAll = () => {
    setSelectedIds(new Set(isEverythingSelected ? [] : sorted.slice(0, LIMIT).map(({ id }) => id)));
  };

  const selectAllText = sorted.length > LIMIT ? `Select ${LIMIT.toLocaleString()}` : 'Select All';

  return (
    <Modal
      {...modalProps}
      {...TEXTS}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      input={
        <div className={styles.controls}>
          <SortButton order={sortOrder} onChange={setSortOrder} />

          <TextButton
            variant="primary"
            textVariant="body-sm/medium"
            text={isEverythingSelected ? 'Unselect All' : selectAllText}
            onClick={toggleAll}
          />
        </div>
      }
      listProps={{
        sections: [sorted.length],
        sectionHeight: 0,
        rowHeight: ROW_HEIGHT,
        style: { height: LIST_HEIGHT },
        innerRole: 'group',

        renderRow: ({ row }) => {
          const group = sorted[row];
          const isSelected = selectedIds.has(group.id);

          return (
            <CleanUpGroupRow
              key={group.id}
              group={group}
              isSelected={isSelected}
              isDisabled={isFull && !isSelected}
              onToggle={() => toggle(group.id)}
            />
          );
        },
      }}
      actions={[
        {
          text:
            selectedIds.size === 0
              ? 'Leave Group DMs Silently'
              : `Leave ${pluralize(selectedIds.size, 'Group DM')} Silently`,
          variant: 'critical-primary',
          disabled: selectedIds.size === 0,
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    />
  );
};
