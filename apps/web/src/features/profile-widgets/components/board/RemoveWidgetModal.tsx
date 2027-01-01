import { getProfileWidgetKey, type ProfileWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, ProfileWidget as WidgetCard, Text, type APIProfileWidget, type ModalRenderProps } from 'discord-mana';
import { removeWidget } from '@/features/profile-widgets/lib/editWidgets';
import { WidgetDataProvider } from '@/features/user-profile/components/WidgetDataProvider';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './RemoveWidgetModal.module.css';

interface RemoveWidgetModalProps extends ModalRenderProps {
  widget: ProfileWidget;
}

/** Asks before a widget with everything in it is taken off the user's profile. */
export const RemoveWidgetModal = ({ widget, ...props }: RemoveWidgetModalProps) => {
  const user = useCurrentUser();
  const close = () => void props.onClose();

  const remove = () => {
    removeWidget(getProfileWidgetKey(widget));
    close();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.WIDGETS_REMOVE_WIDGETS)}
      subtitle={intl.string(t.WIDGETS_REMOVE_WIDGETS_MODAL_SUBHEADER)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: close },
        { text: intl.string(t.WIDGETS_REMOVE_WIDGETS), variant: 'critical-primary', onClick: remove },
      ]}
    >
      {user && (
        <WidgetDataProvider userId={user.id}>
          <div className={styles.preview}>
            <WidgetCard widget={widget as APIProfileWidget} user={user} userName="" disableInteraction />
          </div>
        </WidgetDataProvider>
      )}

      <Text variant="body-sm/normal" color="text-subtle">
        {intl.string(t.WIDGETS_REMOVE_BYPASS_CONFIRMATION_HINT)}
      </Text>
    </Modal>
  );
};
