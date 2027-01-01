import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Clickable, MagnifyingGlassIcon, PencilIcon, Spinner, XSmallIcon } from 'discord-mana';
import styles from './FormIcon.module.css';

interface FormIconProps {
  isOpen: boolean;
  isLoading: boolean;

  /** There's something in the form that the user closed. */
  hasDraft: boolean;

  onClear: () => void;
}

/** In front of the title: a magnifying glass that turns into a button to throw the post away. */
export const FormIcon = ({ isOpen, isLoading, hasDraft, onClear }: FormIconProps) => {
  if (isLoading) {
    return (
      <div className={styles.icon}>
        <Spinner type={Spinner.Type.SPINNING_CIRCLE} className={styles.spinner} />
      </div>
    );
  }

  if (!isOpen && hasDraft) {
    return <PencilIcon className={styles.pencil} size="md" color="currentColor" />;
  }

  return (
    <Clickable
      className={clsx(styles.icon, isOpen && styles.clear)}
      tabIndex={isOpen ? 0 : -1}
      aria-hidden={!isOpen}
      aria-label={intl.string(isOpen ? t.CLEAR : t.SEARCH)}
      onClick={
        isOpen
          ? (event) => {
              event.stopPropagation();
              onClear();
            }
          : undefined
      }
    >
      <MagnifyingGlassIcon className={styles.search} size="custom" color="currentColor" />
      <XSmallIcon className={styles.close} size="custom" color="currentColor" />
    </Clickable>
  );
};
