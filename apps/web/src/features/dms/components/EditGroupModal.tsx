import { intl, t } from '@discord/i18n';
import { useRef, useState } from 'react';
import { Stack, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { getGroupIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import { discardChanges } from '@/features/dms/lib/confirms';
import { getDefaultGroupName, type GroupSummary } from '@/features/dms/lib/groups';
import { EDIT_GROUP_KEY } from '@/features/dms/lib/editGroup';
import { FormModal, useCloseGuard } from '@/features/modals';
import { GroupIconEditor } from './GroupIconEditor';

const ICON_SIZE = 240;

interface EditGroupModalProps extends ModalRenderProps {
  group: GroupSummary;
}

export const EditGroupModal = ({ group, transitionState, onClose }: EditGroupModalProps) => {
  const [name, setName] = useState(group.name ?? '');
  const isSaved = useRef(false);

  // Undefined until it's changed, null when it's removed.
  const [newIcon, setNewIcon] = useState<string | null>();

  const icon = newIcon === undefined ? getGroupIconURL(group, ICON_SIZE) : newIcon;
  const hasNewName = name !== (group.name ?? '');
  const hasChanges = hasNewName || newIcon !== undefined;

  const save = async () => {
    await client.privateChannels.edit(group.id, {
      ...(hasNewName && { name }),
      ...(newIcon !== undefined && { icon: newIcon }),
    });

    isSaved.current = true;
  };

  const handleClose = () => {
    if (hasChanges && !isSaved.current) {
      void discardChanges.open({ onDiscard: onClose });
    } else {
      onClose();
    }
  };

  useCloseGuard(EDIT_GROUP_KEY, handleClose);

  return (
    <FormModal
      transitionState={transitionState}
      onClose={handleClose}
      title={intl.string(t.EDIT_GDM)}
      submitText={intl.string(t.SAVE)}
      canSubmit={hasChanges}
      onSubmit={save}
    >
      <Stack gap={24}>
        <Stack gap={12} align="center">
          <GroupIconEditor image={icon} onChange={setNewIcon} />

          {icon && (
            <TextButton
              variant="critical"
              textVariant="body-sm/medium"
              text={intl.string(t.REMOVE_ICON)}
              aria-label={intl.string(t.REMOVE_ICON)}
              onClick={() => setNewIcon(null)}
            />
          )}
        </Stack>

        <TextInput
          aria-label={intl.string(t.GROUP_NAME)}
          placeholder={getDefaultGroupName(group.recipients)}
          maxLength={100}
          value={name}
          onChange={setName}
          autoFocus
        />
      </Stack>
    </FormModal>
  );
};
