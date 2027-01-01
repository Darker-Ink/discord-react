import { intl, t } from '@discord/i18n';
import {
  AdvancedScrollerThin,
  Avatar,
  BotTag,
  CircleXIcon,
  Clickable,
  Divider,
  getDefaultAvatarURL,
  getRoleColorString,
  DEFAULT_ROLE_COLOR_STRING,
  Heading,
  LinkedRoleIcon,
  ShieldUserIcon,
  Text,
  Tooltip,
} from 'discord-mana';
import { clsx } from 'clsx';
import type { CSSProperties } from 'react';
import type { AudienceEntry, AudienceKind } from '@/features/channel-settings/pages/permissions/lib/audience';
import styles from './AudienceList.module.css';

const KIND_LABELS = {
  empty: null,
  administrator: t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_ROW_ADMINISTRATOR,
  role: t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_ROW_ROLE,
  owner: t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_ROW_OWNER,
  member: null,
};

const RoleShield = ({ role }: Pick<AudienceEntry, 'role'>) => {
  const color = (role && getRoleColorString(role)) ?? DEFAULT_ROLE_COLOR_STRING;

  return role?.tags?.guild_connections === null ? (
    <LinkedRoleIcon size={20} color={color} />
  ) : (
    <ShieldUserIcon size="custom" width={20} height={20} color={color} />
  );
};

const EntryName = ({ entry }: { entry: AudienceEntry }) => {
  const { person, name, tag, isFixed, isBot, isVerifiedBot = false } = entry;

  if (!person) {
    return (
      <>
        <RoleShield role={entry.role} />

        <Text variant="body-sm/normal" color={isFixed ? 'text-muted' : 'text-default'}>
          {name}
        </Text>
      </>
    );
  }

  return (
    <>
      <Avatar size="SIZE_20" src={getDefaultAvatarURL(person, 24)} aria-hidden />
      <Text variant="body-sm/normal">{name}</Text>
      {isBot && <BotTag verified={isVerifiedBot} />}

      <Text variant="body-xs/normal" color="text-muted" className={styles.tag}>
        {tag}
      </Text>
    </>
  );
};

interface AudienceListProps {
  roles: readonly AudienceEntry[];
  members: readonly AudienceEntry[];

  /** Why the user can't take anyone out. */
  lockReason?: string;

  getHint: (kind: AudienceKind, isFixed: boolean) => string | null;
  onRemove: (entry: AudienceEntry) => void;
}

/** Who has access, with a button to take it from them. */
export const AudienceList = ({ roles, members, lockReason, getHint, onRemove }: AudienceListProps) => {
  const sections = [
    { title: t.ROLES, entries: roles },
    { title: t.MEMBERS, entries: members },
  ];

  return (
    <AdvancedScrollerThin
      className={styles.list}
      style={{ '--row-count': roles.length + members.length } as CSSProperties}
      role="list"
    >
      {sections.map(({ title, entries }) => (
        <div key={intl.string(title)} className={styles.section}>
          <Divider className={styles.divider} />

          <Heading variant="heading-xs/semibold" className={styles.title}>
            {intl.string(title)}
          </Heading>

          {entries.map((entry) => {
            const { kind, id, isFixed } = entry;
            const label = KIND_LABELS[kind];
            const isLocked = isFixed || lockReason !== undefined;

            return (
              <div key={id} role="listitem" className={styles.row}>
                <div className={styles.cell}>
                  <EntryName entry={entry} />
                </div>

                <div className={styles.cell}>
                  <Text variant="body-xs/normal" color="text-muted">
                    {label && intl.string(label)}
                  </Text>

                  {kind !== 'empty' && (
                    <Tooltip text={lockReason ?? getHint(kind, isFixed)}>
                      <Clickable
                        className={styles.remove}
                        aria-disabled={isLocked}
                        aria-label={intl.string(t.REMOVE)}
                        onClick={() => {
                          if (!isLocked) {
                            onRemove(entry);
                          }
                        }}
                      >
                        <CircleXIcon
                          size="custom"
                          width={16}
                          height={16}
                          color="currentColor"
                          className={clsx(styles.removeIcon, isLocked && styles.locked)}
                        />
                      </Clickable>
                    </Tooltip>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </AdvancedScrollerThin>
  );
};
