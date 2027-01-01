import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Clickable, GroupIcon, PencilIcon } from 'discord-mana';
import { selectImage } from '@/features/account/lib/imageModals';
import styles from './GroupIconEditor.module.css';

/** In bytes. */
const MAX_ICON_SIZE = 8 * 1024 * 1024;

interface GroupIconEditorProps {
  /** A URL or data URI. */
  image: string | null;

  onChange: (dataUri: string) => void;
  size?: 'sm' | 'lg';
}

/** The group's icon with a pencil in the corner. Clicking it asks for a new one. */
export const GroupIconEditor = ({ image, onChange, size = 'lg' }: GroupIconEditorProps) => {
  const isSmall = size === 'sm';
  const peopleSize = isSmall ? 32 : 64;

  const changeIcon = () => {
    void selectImage.open({
      shape: 'avatar',
      title: intl.string(t.CHANGE_ICON),
      maxSize: MAX_ICON_SIZE,
      onSelect: onChange,
    });
  };

  return (
    <Clickable
      className={clsx(styles.editor, isSmall && styles.small)}
      aria-label={intl.string(t.EDIT_GDM_ICON)}
      onClick={changeIcon}
    >
      {image ? (
        <img className={styles.image} src={image} alt="" />
      ) : (
        <div className={clsx(styles.image, styles.placeholder)}>
          <GroupIcon size="custom" width={peopleSize} height={peopleSize} color="currentColor" />
        </div>
      )}

      <div className={styles.pencil}>
        <PencilIcon size={isSmall ? 'xs' : 'refresh_sm'} color="currentColor" />
      </div>
    </Clickable>
  );
};
