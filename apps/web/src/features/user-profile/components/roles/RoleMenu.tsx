import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Dialog,
  SelectOption,
  ThemeProvider,
  useManaContext,
} from 'discord-mana';
import { RoleColor } from '@/shared/components/RoleColor';
import styles from './RoleMenu.module.css';

interface RoleMenuProps {
  guild: Guild;
  roles: Role[];
  onSelect: (roleId: string) => void;
  onClose: () => void;
}

const findRoles = <Option extends { label: string }>(options: Option[], query: string) => {
  const text = query.toLowerCase();

  return text.trim() ? options.filter(({ label }) => label.toLowerCase().includes(text)) : options;
};

const Picker = ({ guild, roles, onSelect, onClose, className }: RoleMenuProps & { className: string }) => (
  <Dialog className={clsx(styles.picker, className)} aria-label={intl.string(t.ADD_ROLE_A11Y_LABEL)}>
    <Combobox
      selectionMode="single"
      value={null}
      options={roles.map((role) => ({
        id: role.id,
        value: role.id,
        label: role.name,
        leading: (
          <div className={styles.color}>
            <RoleColor guild={guild} role={role} />
          </div>
        ),
      }))}
      customMatchSorter={findRoles}
      onSelectionChange={(roleId: string | null | undefined) => {
        if (roleId) {
          onSelect(roleId);
          onClose();
        }
      }}
    >
      <ComboboxInput
        hideLabel
        autoFocus
        label={intl.string(t.ADD_ROLE_A11Y_LABEL)}
        placeholder={intl.string(t.ADD_ROLE_PLACEHOLDER)}
      />

      <ComboboxListbox renderListItem={(option) => <SelectOption {...option} />} />
    </Combobox>
  </Dialog>
);

/** Picks one of the roles that the user can give out. It has the theme of the app, whatever the profile looks like. */
export const RoleMenu = (props: RoleMenuProps) => {
  const { theme } = useManaContext();

  return <ThemeProvider theme={theme}>{(themeClass) => <Picker {...props} className={themeClass} />}</ThemeProvider>;
};
