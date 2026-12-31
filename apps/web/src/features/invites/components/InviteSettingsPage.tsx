import { useState } from 'react';
import type { APIRole } from 'discord-api-types/v10';
import {
  DEFAULT_ROLE_COLOR_STRING,
  RoleCircle,
  SearchableSelect,
  Stack,
  Switch,
  getRoleColorString,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal } from '@/features/modals';
import { MAX_AGE_OPTIONS, MAX_USES_OPTIONS, type InviteSettings } from '@/features/invites/lib/inviteSettings';

export type AssignableRole = Pick<APIRole, 'id' | 'name' | 'color' | 'colors'>;

interface InviteSettingsPageProps extends ModalRenderProps {
  settings: InviteSettings;

  /** Roles the user can give to new members. */
  roles: AssignableRole[];

  canBeTemporary: boolean;
  onGenerate: (settings: InviteSettings) => void;
  onBack: () => void;
}

/** What the next link can do. Nothing changes until it's generated. */
export const InviteSettingsPage = ({
  settings,
  roles,
  canBeTemporary,
  onGenerate,
  onBack,
  ...props
}: InviteSettingsPageProps) => {
  const [draft, setDraft] = useState(settings);

  const update = (changes: Partial<InviteSettings>) => setDraft((current) => ({ ...current, ...changes }));

  return (
    <FormModal
      {...props}
      onClose={onBack}
      title="Server invite link settings"
      submitText="Generate a New Link"
      onSubmit={() => onGenerate(draft)}
    >
      <Stack gap={20}>
        <SearchableSelect
          label="Expire After"
          selectionMode="single"
          options={MAX_AGE_OPTIONS}
          value={draft.maxAge}
          onSelectionChange={(maxAge: unknown) => update({ maxAge: Number(maxAge) })}
        />

        <SearchableSelect
          label="Max Number of Uses"
          selectionMode="single"
          options={MAX_USES_OPTIONS}
          value={draft.maxUses}
          onSelectionChange={(maxUses: unknown) => update({ maxUses: Number(maxUses) })}
        />

        {roles.length > 0 && (
          <SearchableSelect
            label="Roles (Optional)"
            placeholder="Select Roles"
            selectionMode="multiple"
            closeOnSelect={false}
            disabled={draft.isTemporary}
            options={roles.map((role) => ({
              id: role.id,
              value: role.id,
              label: role.name,
              leading: <RoleCircle color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} />,
            }))}
            value={draft.roleIds}
            onSelectionChange={(roleIds: unknown[]) => update({ roleIds: roleIds as string[] })}
          />
        )}

        {canBeTemporary && (
          <Switch
            label="Grant temporary membership"
            description="Temporary members are automatically kicked when they disconnect unless a role has been assigned"
            disabled={draft.roleIds.length > 0}
            checked={draft.isTemporary}
            onChange={(isTemporary) => update({ isTemporary })}
          />
        )}
      </Stack>
    </FormModal>
  );
};
