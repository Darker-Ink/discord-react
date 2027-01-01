import { intl, t } from '@discord/i18n';
import { Menu } from 'discord-mana';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

/** For a channel that's gone. */
export const CopyIdMenu = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const item = useCopyIdItem(intl.string(t.COPY_ID_UNKNOWN), id);

  return (
    <Menu navId="dev-context" aria-label={intl.string(t.COPY_ID_UNKNOWN)} onClose={onClose}>
      {item}
    </Menu>
  );
};
