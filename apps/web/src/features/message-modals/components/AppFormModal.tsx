import type { CommandApplication, InteractionForm } from '@discord/core';
import {
  InteractionModal,
  renderMessageMarkdown,
  type APIModalInteractionResponseCallbackData,
  type APIModalSubmission,
  type APIResolvedData,
  type InteractionModalDraft,
  type ModalRenderProps,
} from 'discord-mana';
import { useCallback } from 'react';
import { getFormDraft, removeFormDraft, saveFormDraft } from '@/features/message-modals/lib/formDrafts';
import { useChannel, useMember } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getAppIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';

const ICON_SIZE = 48;

/** An app that's in the server goes by the name and the picture that its bot has there. */
const useAppearance = ({ id, name, icon, bot }: CommandApplication, guildId: string | undefined) => {
  const member = useMember(guildId, bot?.id);

  return {
    id,
    name: member?.nick ?? bot?.username ?? name,
    icon_url: bot && member ? getAvatarURL(bot, guildId, { size: ICON_SIZE }) : getAppIconURL({ id, icon }, ICON_SIZE),
  };
};

const submit = async ({ custom_id: customId, components, attachments = [] }: APIModalSubmission) => {
  await client.interactions.submitForm(
    components,
    attachments.map((file) => ({ file })),
  );

  const { form } = client.stores.interactions.getState();

  if (form?.status === 'failed') {
    throw form.error;
  }

  removeFormDraft(customId);
};

interface AppFormModalProps extends ModalRenderProps {
  form: InteractionForm;
}

/** A form that an app answered with. */
export const AppFormModal = ({ form, ...props }: AppFormModalProps) => {
  const guildId = useChannel(form.channel_id)?.guild_id;
  const resolvers = useResolvers(guildId);
  const application = useAppearance(form.application, guildId);

  const saveDraft = useCallback(
    (draft: InteractionModalDraft) => saveFormDraft(form.custom_id, draft),
    [form.custom_id],
  );

  const close = () => {
    // The app may have answered with the next one.
    if (client.stores.interactions.getState().form?.id === form.id) {
      client.interactions.closeForm();
    }

    props.onClose();
  };

  return (
    <InteractionModal
      {...props}
      onClose={close}
      modal={form as APIModalInteractionResponseCallbackData}
      application={application}
      resolved={form.resolved as APIResolvedData | undefined}
      resolvers={resolvers}
      renderMarkdown={renderMessageMarkdown}
      draft={getFormDraft(form.custom_id)}
      onDraftChange={saveDraft}
      onSubmit={submit}
    />
  );
};
