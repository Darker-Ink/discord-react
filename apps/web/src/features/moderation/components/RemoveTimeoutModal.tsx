import { Anchor, Text, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { showFailure } from '@/features/moderation/lib/resultToasts';
import { TIMEOUT_ARTICLE } from '@/features/moderation/lib/timeoutDurations';
import { helpArticle } from '@/shared/lib/helpArticle';
import type { Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import { TimeLeft } from './TimeLeft';

interface RemoveTimeoutModalProps extends ModalRenderProps {
  guildId: string;
  user: Person;

  /** `communication_disabled_until` of the member. */
  until: string;
}

export const RemoveTimeoutModal = ({ guildId, user, until, ...props }: RemoveTimeoutModalProps) => {
  const remove = async () => {
    await client.moderation.timeOut(guildId, user.id, null);
    showToast({ text: 'Timeout Removed', variant: 'success' });
  };

  return (
    <FormModal
      {...props}
      title="Remove Timeout"
      subtitle={
        <>
          {user.username} has <TimeLeft until={until} onEnd={props.onClose} /> remaining in timeout.
        </>
      }
      focusesSubmit
      submitText="Remove Timeout"
      submitVariant="critical-primary"
      onError={showFailure}
      onSubmit={remove}
    >
      <Text variant="body-md/normal" color="interactive-text-default">
        Remove it now to let them post and react to messages, and join voice and stage channels.{' '}
        <Anchor href={helpArticle(TIMEOUT_ARTICLE)}>Learn More</Anchor>
      </Text>
    </FormModal>
  );
};
