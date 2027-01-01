import { intl, t } from '@discord/i18n';
import { Text, showToast, type ModalRenderProps } from 'discord-mana';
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
    showToast({ text: intl.string(t.GUILD_ENABLE_COMMUNICATION_SUCCESS), variant: 'success' });
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.GUILD_ENABLE_COMMUNICATION_HEADER)}
      subtitle={intl.format(t.GUILD_ENABLE_COMMUNICATION_TIME_REMAINING, {
        username: user.username,
        countdown: (_text, key) => <TimeLeft key={key} until={until} onEnd={props.onClose} />,
      })}
      focusesSubmit
      submitText={intl.string(t.REMOVE_TIME_OUT)}
      submitVariant="critical-primary"
      onError={showFailure}
      onSubmit={remove}
    >
      <Text variant="body-md/normal" color="interactive-text-default">
        {intl.format(t.GUILD_ENABLE_COMMUNICATION_CTA, { link: helpArticle(TIMEOUT_ARTICLE) })}
      </Text>
    </FormModal>
  );
};
