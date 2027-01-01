import { intl, t } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  ChevronSmallRightIcon,
  Clickable,
  Heading,
  Spinner,
  Text,
  type ModalProps,
} from 'discord-mana';
import type { RecipientPicker } from '@/features/dms/hooks/useRecipientPicker';
import { RecipientRow } from './RecipientRow';
import styles from './RecipientList.module.css';

const ROW_HEIGHT = 48;
const HEADING_HEIGHT = 32;
const SPINNER_HEIGHT = 40;
const PADDING_BOTTOM = 14;

export const getRecipientCellId = (listId: string, userId: string) => `${listId}-${userId}`;

interface RecipientListOptions {
  id: string;
  picker: RecipientPicker;
  isIncluded: (userId: string) => boolean;

  /** What else to try when nobody was found. */
  emptyText: string;
}

/** The people to pick from, for a modal's `listProps`. */
export const getRecipientListProps = ({
  id,
  picker,
  isIncluded,
  emptyText,
}: RecipientListOptions): ModalProps['listProps'] => {
  const { sections } = picker;

  const shared = {
    ref: picker.listRef,
    innerRole: 'grid',
    innerId: id,
    innerAriaLabel: intl.string(t.GROUP_DM_INVITE_RECIPIENT_RESULTS),
    paddingBottom: PADDING_BOTTOM,
  };

  if (sections.every(({ people, isSearching }) => people.length === 0 && !isSearching)) {
    return {
      ...shared,
      sections: [1],
      sectionHeight: 0,
      rowHeight: HEADING_HEIGHT,

      renderRow: () => (
        <div key="empty" role="row">
          <div className={styles.empty} role="gridcell">
            <Text variant="body-md/normal">{intl.string(t.GROUP_DM_INVITE_EMPTY_EXPERIMENT)}</Text>

            <Text variant="body-sm/normal" color="text-subtle">
              {emptyText}
            </Text>
          </div>
        </div>
      ),
    };
  }

  return {
    ...shared,
    className: styles.list,
    innerClassName: styles.inner,
    innerAriaMultiselectable: true,
    sections: sections.map(({ people, isSearching }) => people.length + (isSearching ? 1 : 0)),
    sectionHeight: (index) => (sections[index].title === null ? 0 : HEADING_HEIGHT),

    rowHeight: (section, row) => {
      const { isOpen, people } = sections[section];

      if (!isOpen) {
        return 0;
      }

      return row !== undefined && row >= people.length ? SPINNER_HEIGHT : ROW_HEIGHT;
    },

    renderSection: ({ section }) => {
      const { title, isOpen } = sections[section];
      const Chevron = isOpen ? ChevronSmallDownIcon : ChevronSmallRightIcon;

      return (
        title && (
          <div key={title} role="row">
            <div role="gridcell">
              <Clickable
                className={styles.heading}
                aria-expanded={isOpen}
                aria-label={title}
                onClick={() => picker.toggleSection(title)}
              >
                <Heading variant="heading-xs/semibold" color="text-muted">
                  {title}
                </Heading>

                <Chevron size="xxs" />
              </Clickable>
            </div>
          </div>
        )
      );
    },

    renderRow: ({ section, row }) => {
      const { isOpen, people } = sections[section];

      if (!isOpen) {
        return null;
      }

      const person = people.at(row);

      if (!person) {
        return (
          <div key="spinner" role="row">
            <div className={styles.searching} role="gridcell">
              <Spinner className={styles.spinner} type="spinningCircle" />
            </div>
          </div>
        );
      }

      const isMember = isIncluded(person.id);
      const isChecked = isMember || picker.isSelected(person.id);

      return (
        <RecipientRow
          key={person.id}
          id={getRecipientCellId(id, person.id)}
          person={person}
          isActive={person.id === picker.activeId}
          isChecked={isChecked}
          isDisabled={isMember || (picker.isFull && !isChecked)}
          onToggle={() => picker.toggle(person)}
          onHover={() => picker.setActive(person)}
        />
      );
    },
  };
};
