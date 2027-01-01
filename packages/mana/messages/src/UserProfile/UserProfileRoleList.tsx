import { useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type Ref } from 'react';
import clsx from 'clsx';
import {
  Clickable,
  FocusRing,
  ListNavigatorContainer,
  ListNavigatorProvider,
  Text,
  Tooltip,
  useListItem,
  useListNavigator,
} from '@discord-mana/components';
import { ChevronSmallLeftIcon, XSmallIcon } from '@discord-mana/icons';
import type { APIResolvedRole } from '../MessageComponents/resolvers';
import { RolePill, type RolePillProps } from '../Roles/RolePill';
import type { APIRoleGuild } from '../Roles/types';
import { useUserProfileI18n } from './userProfileI18n';
import styles from '../Roles/RoleList.module.css';

// Roles past what fits on the first lines are counted on a "+N" button.
const ROLE_ROW_WIDTH = 268;
const ROLE_GAP = 4;
const LINE_COUNT = 2;

const measure = (element: HTMLElement | null) => {
  if (element == null) return 0;
  const { width } = element.getBoundingClientRect();
  return width > 0 ? width + ROLE_GAP : 0;
};

/** What the viewer can do with someone's roles. */
export interface UserProfileRoleEditing<Role extends APIResolvedRole = APIResolvedRole> {
  canRemove: (role: Role) => boolean;
  onRemove: (role: Role) => void;
  onContextMenu?: (event: MouseEvent<HTMLElement>, role: Role) => void;
  /** The button to give them another role, when the viewer can. It has its label next to it when there are no roles. */
  renderAddButton?: (props: { buttonRef: Ref<HTMLElement>; hasLabel: boolean }) => ReactNode;
}

interface EditableRoleProps<Role extends APIResolvedRole> extends Omit<RolePillProps, 'role'> {
  role: Role;
  editing: UserProfileRoleEditing<Role>;
}

const EditableRole = <Role extends APIResolvedRole>({ editing, role, ...props }: EditableRoleProps<Role>) => {
  const i18n = useUserProfileI18n();
  const labelId = useId();
  const { tabIndex, ...item } = useListItem(role.id);
  const isRemovable = editing.canRemove(role);
  return (
    <FocusRing>
      <div
        {...item}
        tabIndex={tabIndex}
        className={styles.roleTag}
        aria-labelledby={labelId}
        onContextMenu={editing.onContextMenu && ((event) => editing.onContextMenu?.(event, role))}
      >
        <RolePill
          {...props}
          role={role}
          labelId={labelId}
          className={clsx(isRemovable && styles.hasRemoveButton)}
          trailing={
            isRemovable && (
              <Tooltip text={i18n.REMOVE_ROLE} spacing={4} ariaHidden>
                <Clickable
                  className={styles.removeButton}
                  aria-label={i18n.REMOVE_ROLE_LABEL(role.name)}
                  tabIndex={tabIndex}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    editing.onRemove(role);
                  }}
                >
                  <XSmallIcon size="xxs" color="currentColor" />
                </Clickable>
              </Tooltip>
            )
          }
        />
      </div>
    </FocusRing>
  );
};

EditableRole.displayName = 'UserProfileEditableRole';

const stay = () => Promise.resolve();

/** The arrow keys go from role to role. */
const EditableRoles = ({ count, children }: { count: number; children: ReactNode }) => {
  const i18n = useUserProfileI18n();
  const navigator = useListNavigator({
    id: `roles-${useId()}`,
    isEnabled: true,
    wrap: true,
    scrollToStart: stay,
    scrollToEnd: stay,
  });
  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {(props) => (
          <div
            {...props}
            ref={props.ref as Ref<HTMLDivElement>}
            aria-label={i18n.ROLES_LABEL(count)}
            className={styles.listContentsInteractive}
          >
            {children}
          </div>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};

EditableRoles.displayName = 'UserProfileEditableRoles';

interface FittingRolesOptions<Role> {
  roles: Role[];
  /** Whether all of them are shown. */
  isExpanded: boolean;
}

/** As many roles as fit on the first lines, next to the buttons at their end. */
const useFittingRoles = <Role extends APIResolvedRole>({ roles, isExpanded }: FittingRolesOptions<Role>) => {
  const pills = useRef<Record<string, HTMLDivElement>>({});
  const overflowRef = useRef<HTMLElement>(null);
  const addRef = useRef<HTMLElement>(null);
  const passes = useRef(0);
  const [fitting, setFitting] = useState(roles);
  const [lastWidth, setLastWidth] = useState(ROLE_ROW_WIDTH);

  useLayoutEffect(() => {
    passes.current = 0;
  }, [roles]);

  useLayoutEffect(() => {
    if (isExpanded) return;
    const lastLineWidth = ROLE_ROW_WIDTH - measure(overflowRef.current) - measure(addRef.current);
    const next: Role[] = [];
    for (let line = 1; line <= LINE_COUNT; line++) {
      const lineWidth = line === LINE_COUNT ? lastLineWidth : ROLE_ROW_WIDTH;
      let used = 0;
      for (const role of roles.slice(next.length)) {
        const pill = pills.current[role.id];
        if (pill == null) {
          if (passes.current === 0) next.push(role);
          continue;
        }
        const width = Math.min(pill.getBoundingClientRect().width, lineWidth);
        if (used + width > lineWidth) break;
        used += width + ROLE_GAP;
        next.push(role);
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFitting((current) =>
      next.length !== current.length || next.some((role, index) => role.id !== current[index]?.id) ? next : current,
    );
    setLastWidth(lastLineWidth);
    passes.current++;
  }, [roles, fitting, isExpanded]);

  const setPill = (id: string, element: HTMLDivElement | null) => {
    if (element != null) pills.current[id] = element;
    else delete pills.current[id];
  };

  return { fitting, lastWidth, setPill, overflowRef, addRef };
};

export interface UserProfileRoleListProps<Role extends APIResolvedRole = APIResolvedRole> {
  guild: APIRoleGuild;
  /** In the order they're shown. */
  roles: Role[];
  className?: string;
  /** Without it the roles can only be looked at. */
  editing?: UserProfileRoleEditing<Role>;
  /** Shows two lines of roles, and the others after a click on their count. */
  isCollapsible?: boolean;
}

/** Someone's roles, as in the user popout and the full profile. */
export const UserProfileRoleList = <Role extends APIResolvedRole>({
  guild,
  roles,
  className,
  editing,
  isCollapsible = false,
}: UserProfileRoleListProps<Role>) => {
  const i18n = useUserProfileI18n();
  const [isOpen, setIsOpen] = useState(false);
  const isExpanded = isOpen || !isCollapsible;
  const { fitting, lastWidth, setPill, overflowRef, addRef } = useFittingRoles({ roles, isExpanded });
  const shown = isExpanded ? roles : fitting;
  const overflowCount = isCollapsible ? roles.length - fitting.length : 0;
  const addButton = editing?.renderAddButton?.({ buttonRef: addRef, hasLabel: roles.length === 0 });
  if (roles.length === 0) {
    return addButton ? <div className={clsx(styles.roleListContainer, className)}>{addButton}</div> : null;
  }
  const getPillProps = (role: Role, index: number) => ({
    role,
    guild,
    itemRef: (element: HTMLDivElement | null) => setPill(role.id, element),
    style: isCollapsible
      ? { maxWidth: isExpanded || index !== fitting.length - 1 ? ROLE_ROW_WIDTH : lastWidth }
      : undefined,
  });
  const overflowButton = overflowCount > 0 && (
    <Tooltip text={isOpen ? i18n.COLLAPSE_ROLES : i18n.VIEW_ALL_ROLES} ariaHidden>
      <Clickable
        innerRef={overflowRef}
        aria-label={isOpen ? i18n.COLLAPSE_ROLES : i18n.VIEW_MORE(overflowCount)}
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(styles.pillButton, styles.role, !isOpen && styles.expandButton)}
      >
        {isOpen ? (
          <ChevronSmallLeftIcon size="xs" color="currentColor" />
        ) : (
          <Text variant="body-xs/normal" color="none">{`+${overflowCount}`}</Text>
        )}
      </Clickable>
    </Tooltip>
  );
  return (
    <div className={clsx(styles.roleListContainer, className)}>
      {editing != null ? (
        <EditableRoles count={roles.length}>
          {shown.map((role, index) => (
            <EditableRole key={role.id} {...getPillProps(role, index)} editing={editing} />
          ))}
          {overflowButton}
          {addButton}
        </EditableRoles>
      ) : (
        <>
          <ul className={styles.listContentsStatic} aria-label={i18n.ROLES}>
            {shown.map((role, index) => (
              <li key={role.id}>
                <RolePill {...getPillProps(role, index)} />
              </li>
            ))}
          </ul>
          {overflowButton}
        </>
      )}
    </div>
  );
};

UserProfileRoleList.displayName = 'UserProfileRoleList';
