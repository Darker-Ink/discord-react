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
import { intl, t } from '@discord-react/intl';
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
    <ModalRoot transitionState={transitionState} aria-label={intl.string(t.SAFETY_REMOVE_RISKY_PERMS_MODAL_TITLE)}>
      <header className={styles.header}>
        <GuildIcon className={styles.icon} guild={guild} iconSize={120} active />

        <Heading variant="heading-lg/semibold" color="text-strong">
          {intl.string(t.SAFETY_REMOVE_RISKY_PERMS_MODAL_TITLE)}
        </Heading>

        <Text variant="body-md/normal" color="text-strong">
          {intl.string(t.SAFETY_REMOVE_RISKY_PERMS_MODAL_SUBTITLE)}
        </Text>

        {error && (
          <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </header>

      <ModalContent>
        <div className={styles.boxes}>
          {enabled.length > 0 && (
            <PermissionBox
              title={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_ENABLED_PERMISSIONS)}
              permissions={enabled}
              isWarning
            />
          )}

          {disabled.length > 0 && (
            <PermissionBox
              title={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_DISABLED_PERMISSIONS)}
              permissions={disabled}
            />
          )}
        </div>
      </ModalContent>

      <LegacyModalFooter className={styles.footer}>
        <ButtonGroup fullWidth>
          <Button
            variant="secondary"
            text={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_NOTICE_DISMISS)}
            onClick={onClose}
          />

          <Button
            text={intl.string(t.UPDATE_COMMUNICATION_NOTIFICATIONS_CONFIRMATION)}
            loading={isPending}
            onClick={() => void submit()}
          />
        </ButtonGroup>
      </LegacyModalFooter>
    </ModalRoot>
  );
};
