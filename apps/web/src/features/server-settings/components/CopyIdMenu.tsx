import { intl, t } from '@discord/i18n';
import { Menu } from 'discord-mana';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface CopyIdMenuProps {
  label: string;
  id: string;
  onClose: () => void;
}

/** For things that have no other menu. */
export const CopyIdMenu = ({ label, id, onClose }: CopyIdMenuProps) => {
  const item = useCopyIdItem(label, id);

  return (
    <Menu navId="dev-context" aria-label={intl.string(t.GENERIC_ACTIONS_MENU_LABEL)} onClose={onClose}>
      {item}
    </Menu>
  );
};
