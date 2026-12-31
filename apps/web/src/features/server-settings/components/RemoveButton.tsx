import { TextButton } from 'discord-mana';

interface RemoveButtonProps {
  onRemove: () => void;
  onClose: () => void;
}

/** Goes next to a modal's buttons, for removing what it edits. */
export const RemoveButton = ({ onRemove, onClose }: RemoveButtonProps) => (
  <TextButton
    text="Remove"
    variant="critical"
    onClick={() => {
      onRemove();
      onClose();
    }}
  />
);
