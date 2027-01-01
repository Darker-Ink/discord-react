import { Button } from 'discord-mana';
import { ProfileSection } from './ProfileSection';
import styles from './ChangeRemoveSection.module.css';

interface ChangeRemoveSectionProps {
  title: string;
  isNitro?: boolean;
  isDisabled?: boolean;
  error?: string;
  className?: string;

  changeText: string;
  onChange: () => void;

  removeText: string;

  /** Leave it out when there's nothing to remove. */
  onRemove?: () => void;
}

/** A button that opens where something is chosen, and one that takes it off. */
export const ChangeRemoveSection = ({
  changeText,
  onChange,
  removeText,
  onRemove,
  ...sectionProps
}: ChangeRemoveSectionProps) => (
  <ProfileSection {...sectionProps}>
    <div className={styles.buttons}>
      <Button variant="primary" size="sm" text={changeText} onClick={onChange} />
      {onRemove && <Button variant="secondary" size="sm" text={removeText} onClick={onRemove} />}
    </div>
  </ProfileSection>
);
