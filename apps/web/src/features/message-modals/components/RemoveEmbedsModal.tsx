import { intl, t } from '@discord/i18n';
import { Stack, Text, type APIMessage, type ModalRenderProps } from 'discord-mana';
import { LegacyConfirmModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface RemoveEmbedsModalProps extends ModalRenderProps {
  message: APIMessage;
}

export const RemoveEmbedsModal = ({ message, ...props }: RemoveEmbedsModalProps) => (
  <LegacyConfirmModal
    {...props}
    title={intl.string(t.SUPPRESS_EMBED_TITLE)}
    confirmText={intl.string(t.SUPPRESS_EMBED_CONFIRM)}
    onConfirm={() => void client.messages.suppressEmbeds(message)}
  >
    <Stack gap={12}>
      <Text variant="body-md/normal">{intl.string(t.SUPPRESS_EMBED_BODY)}</Text>

      <Text variant="body-md/normal" color="text-muted">
        {intl.string(t.SUPPRESS_EMBED_TIP)}
      </Text>
    </Stack>
  </LegacyConfirmModal>
);
