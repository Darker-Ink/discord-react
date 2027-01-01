import { intl, t } from '@discord-react/intl';
import { TextButton } from 'discord-mana';

interface RemoveButtonProps {
  onRemove: () => void;
  onClose: () => void;
}

/** Goes next to a modal's buttons, for removing what it edits. */
export const RemoveButton = ({ onRemove, onClose }: RemoveButtonProps) => (
  <TextButton
    text={intl.string(t.REMOVE)}
    variant="critical"
    onClick={() => {
      onRemove();
      onClose();
    }}
  />
);
