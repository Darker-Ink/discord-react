import { MaxCount, DAY } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useId, useMemo, useState } from 'react';
import {
  AccessibilityAnnouncer,
  ListNavigatorProvider,
  Modal,
  TextButton,
  getListContainerProps,
  showToast,
  type ModalRenderProps,
} from 'discord-mana';
import { client } from '@/shared/lib/client';
import { describeLeaveError } from '@/features/dms/lib/describeLeaveError';
import { getGroupName, getLastActivity, type GroupSummary } from '@/features/dms/lib/groups';
import { useSubmit } from '@/features/modals';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { CleanUpGroupRow } from './CleanUpGroupRow';
import styles from './CleanUpGroupsModal.module.css';
import { NoGroupsToCleanUp } from './NoGroupsToCleanUp';
import { GroupSortButton, type SortOrder } from './GroupSortButton';

const INACTIVE_AFTER = 180 * DAY;

const ROW_HEIGHT = 48;
const LIST_HEIGHT = 480;
const PADDING_BOTTOM = 16;

const getTexts = () => ({
  title: intl.string(t.CLEAN_UP_INACTIVE_GDMS_TITLE),
  subtitle: intl.string(t.CLEAN_UP_INACTIVE_GDMS_SUBTITLE),
});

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
    () => new Set(oldestFirst.slice(0, MaxCount.LeftGroups).map(({ id }) => id)),
  );

  const sorted = useMemo(
    () => (sortOrder === 'oldest' ? oldestFirst : oldestFirst.toReversed()),
    [oldestFirst, sortOrder],
  );

  const { navigator, setList } = useScrollerListNavigator(useId());

  const leave = async () => {
    await client.privateChannels.leaveGroups([...selectedIds]);

    showToast({
      text: intl.formatToPlainString(t.CLEAN_UP_INACTIVE_GDMS_LEAVING_TOAST, { count: selectedIds.size }),
      variant: 'success',
    });
  };

  const { submit, isPending } = useSubmit(leave, onClose, (error) =>
    showToast({ text: describeLeaveError(error), variant: 'critical' }),
  );

  if (sorted.length === 0) {
    return (
      <Modal
        {...modalProps}
        {...getTexts()}
        actions={[{ text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose }]}
      >
        <NoGroupsToCleanUp />
      </Modal>
    );
  }

  const isFull = selectedIds.size >= MaxCount.LeftGroups;
  const isEverythingSelected = selectedIds.size >= Math.min(sorted.length, MaxCount.LeftGroups);

  const toggle = (group: GroupSummary) => {
    const next = new Set(selectedIds);

    if (!next.delete(group.id)) {
      next.add(group.id);
    }

    setSelectedIds(next);

    AccessibilityAnnouncer.announce(
      intl.formatToPlainString(
        next.has(group.id) ? t.CLEAN_UP_INACTIVE_GDMS_A11Y_SELECTED : t.CLEAN_UP_INACTIVE_GDMS_A11Y_UNSELECTED,
        { name: getGroupName(group), count: next.size },
      ),
      'polite',
    );
  };

  const toggleAll = () => {
    const next = isEverythingSelected ? [] : sorted.slice(0, MaxCount.LeftGroups).map(({ id }) => id);

    setSelectedIds(new Set(next));

    AccessibilityAnnouncer.announce(
      next.length === 0
        ? intl.string(t.CLEAN_UP_INACTIVE_GDMS_A11Y_CLEARED_SELECTION)
        : intl.formatToPlainString(t.CLEAN_UP_INACTIVE_GDMS_A11Y_SELECTED_ALL, { count: next.length }),
      'polite',
    );
  };

  const selectAllText =
    sorted.length > MaxCount.LeftGroups
      ? intl.formatToPlainString(t.CLEAN_UP_INACTIVE_GDMS_SELECT_LIMIT, { count: MaxCount.LeftGroups })
      : intl.string(t.CLEAN_UP_INACTIVE_GDMS_SELECT_ALL);

  return (
    <ListNavigatorProvider navigator={navigator}>
      <Modal
        {...modalProps}
        {...getTexts()}
        input={
          <div className={styles.controls}>
            <GroupSortButton order={sortOrder} onChange={setSortOrder} />

            <TextButton
              variant="primary"
              textVariant="body-sm/medium"
              text={isEverythingSelected ? intl.string(t.CLEAN_UP_INACTIVE_GDMS_UNSELECT_ALL) : selectAllText}
              onClick={toggleAll}
            />
          </div>
        }
        listProps={{
          ...getListContainerProps(navigator),
          ref: setList,
          sections: [sorted.length],
          sectionHeight: 0,
          rowHeight: ROW_HEIGHT,
          paddingBottom: PADDING_BOTTOM,
          style: { height: LIST_HEIGHT },

          renderRow: ({ row }) => {
            const group = sorted[row];
            const isSelected = selectedIds.has(group.id);

            return (
              <CleanUpGroupRow
                key={group.id}
                group={group}
                isSelected={isSelected}
                isDisabled={isFull && !isSelected}
                position={{ index: row, count: sorted.length }}
                onToggle={() => toggle(group)}
              />
            );
          },
        }}
        actions={[
          {
            text:
              selectedIds.size === 0
                ? intl.string(t.CLEAN_UP_INACTIVE_GDMS_LEAVE_CTA_EMPTY)
                : intl.formatToPlainString(t.CLEAN_UP_INACTIVE_GDMS_LEAVE_CTA, { count: selectedIds.size }),
            variant: 'critical-primary',
            disabled: selectedIds.size === 0,
            loading: isPending,
            onClick: () => void submit(),
          },
        ]}
      />
    </ListNavigatorProvider>
  );
};
