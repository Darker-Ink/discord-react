import type { Guild, Role } from '@discord/core';
import { RoleRow, type RoleLockReason } from 'discord-mana';
import { useState } from 'react';
import type { RoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useRoleMenu } from '@/features/server-settings/pages/roles/hooks/useRoleMenu';
import type { Sortable } from '@/shared/components/Sortable';

interface RoleListItemProps {
  guild: Guild;
  role: Role;
  lock: RoleLockReason | null;
  memberCount: number;
  actions: RoleActions;
  sortable: Sortable;
  index: number;

  /** Only a part of the roles shows, so they can't get another order. */
  isFiltered: boolean;

  onOpen: () => void;
  onOpenMembers: () => void;
}

export const RoleListItem = ({
  guild,
  role,
  lock,
  memberCount,
  actions,
  sortable,
  index,
  isFiltered,
  onOpen,
  onOpenMembers,
}: RoleListItemProps) => {
  const [isOnHandle, setIsOnHandle] = useState(false);
  const { hasMenu, openContextMenu, contextMenu } = useRoleMenu(role, actions);
  const { isDragged, isDropBefore, isDropAfter } = sortable.getState(index);

  const canDrag = !lock && !isFiltered && (isOnHandle || isDragged);

  return (
    <>
      <RoleRow
        role={role}
        guild={guild}
        memberCount={memberCount}
        locked={lock}
        disableDrag={isFiltered}
        draggable={canDrag}
        disableHover={sortable.isDragging}
        isDragging={isDragged}
        dropIndicator={isDropBefore ? 'before' : isDropAfter ? 'after' : null}
        rowProps={{ ...(canDrag && sortable.getSourceProps(index)), ...(!lock && sortable.getTargetProps(index)) }}
        onDragHandleHoverChange={setIsOnHandle}
        onClick={onOpen}
        onClickMembers={onOpenMembers}
        onContextMenu={openContextMenu}
        disableMenu={!hasMenu}
      />

      {contextMenu}
    </>
  );
};
