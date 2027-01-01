import type { APIGuild, APIRole } from 'discord-api-types/v10';
import {
  Button,
  ButtonGroup,
  GuildIcon,
  Heading,
  LegacyModalFooter,
  ModalContent,
  ModalRoot,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { disableRiskyPermissions } from '@/features/server-settings/lib/communitySetup';
import { splitRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import { PermissionBox } from './PermissionBox';
import styles from './RiskyPermissionsModal.module.css';

interface RiskyPermissionsModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon'>;
  everyoneRole: Pick<APIRole, 'id' | 'permissions'>;
}

/** Takes the risky permissions away from @everyone. */
export const RiskyPermissionsModal = ({
  guild,
  everyoneRole,
  transitionState,
  onClose,
}: RiskyPermissionsModalProps) => {
  const { enabled, disabled } = splitRiskyPermissions(everyoneRole.permissions);
  const { submit, isPending, error } = useSubmit(() => disableRiskyPermissions(everyoneRole), onClose);

  return (
    <ModalRoot transitionState={transitionState} aria-label="Remove risky permissions">
      <header className={styles.header}>
        <GuildIcon className={styles.icon} guild={guild} iconSize={120} active />

        <Heading variant="heading-lg/semibold" color="text-strong">
          Remove risky permissions
        </Heading>

        <Text variant="body-md/normal" color="text-strong">
          With one easy click you can disable risky permissions for the @everyone role
        </Text>

        {error && (
          <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </header>

      <ModalContent>
        <div className={styles.boxes}>
          {enabled.length > 0 && <PermissionBox title="Currently Enabled" permissions={enabled} isWarning />}
          {disabled.length > 0 && <PermissionBox title="Currently Disabled" permissions={disabled} />}
        </div>
      </ModalContent>

      <LegacyModalFooter className={styles.footer}>
        <ButtonGroup fullWidth>
          <Button variant="secondary" text="No, thanks" onClick={onClose} />
          <Button text="Yes, change the default" loading={isPending} onClick={() => void submit()} />
        </ButtonGroup>
      </LegacyModalFooter>
    </ModalRoot>
  );
};
