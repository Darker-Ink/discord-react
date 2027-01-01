import { clsx } from 'clsx';
import { Clickable } from 'discord-mana';
import type { ReactNode } from 'react';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { selectOverwrite } from '@/features/channel-settings/pages/permissions/lib/overwritesDraft';
import { removeOverwrite } from '@/features/channel-settings/pages/permissions/lib/permissionConfirms';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { OverwriteMenu } from './OverwriteMenu';
import styles from './AdvancedPermissions.module.css';

interface OverwriteTabProps {
  id: string;
  name: string;
  isRole: boolean;
  isSelected: boolean;
  children: ReactNode;
}

/** A role or member in the list. */
export const OverwriteTab = ({ id, name, isRole, isSelected, children }: OverwriteTabProps) => {
  const { channel, guild } = useOpenChannel();
  const remove = id === guild.id ? undefined : () => void removeOverwrite.open({ channel, id, name });

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <OverwriteMenu {...props} id={id} isRole={isRole} onRemove={remove} />
  ));

  return (
    <>
      <Clickable
        role="tab"
        aria-selected={isSelected}
        aria-label={name}
        tabIndex={isSelected ? 0 : -1}
        className={clsx(styles.tab, isSelected && styles.selected)}
        onClick={() => selectOverwrite(id)}
        onContextMenu={openContextMenu}
      >
        {children}
      </Clickable>

      {contextMenu}
    </>
  );
};
