import clsx from 'clsx';
import { FocusRing, GroupIcon, PencilIcon } from 'discord-mana';
import { ImageInput } from '@/shared/components/ImageUpload';
import styles from './GroupIconEditor.module.css';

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

  return (
    <FocusRing within>
      <div className={clsx(styles.editor, isSmall && styles.small)}>
        {image ? (
          <img className={styles.image} src={image} alt="" />
        ) : (
          <div className={clsx(styles.image, styles.placeholder)}>
            <GroupIcon size="custom" width={peopleSize} height={peopleSize} color="currentColor" />
          </div>
        )}

        <span className={styles.pencil}>
          <PencilIcon size={isSmall ? 'xs' : 'refresh_sm'} color="currentColor" />
        </span>

        <ImageInput aria-label="Edit Group Icon" onChange={onChange} />
      </div>
    </FocusRing>
  );
};
