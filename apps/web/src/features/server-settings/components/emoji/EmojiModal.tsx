import { CloseButton, ModalRoot, Spinner, Text, showToast, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { useCloseGuard } from '@/features/modals';
import { useEmojiSource } from '@/features/server-settings/hooks/useEmojiSource';
import { EMOJI_MODAL_KEY, discardEmoji } from '@/features/server-settings/lib/emojiModal';
import type { ServerEmoji } from '@/features/server-settings/lib/emojiImage';
import { client } from '@/shared/lib/client';
import { EmojiEditor, type EmojiServer, type NewEmoji } from './EmojiEditor';
import styles from './EmojiModal.module.css';

interface EmojiModalProps extends ModalRenderProps {
  /** The image for a new emoji, or the emoji to change. */
  image: File | ServerEmoji;

  /** The server that's selected at first. */
  guildId: string | null;

  /** Where they can upload emoji. */
  servers: EmojiServer[];
}

/** Crops an image and uploads it as an emoji. */
export const EmojiModal = ({ image, guildId, servers, transitionState, onClose }: EmojiModalProps) => {
  const { source, error } = useEmojiSource(image);
  const emoji = image instanceof File ? undefined : image;

  const requestClose = () => {
    if (source) {
      void discardEmoji.open({ onDiscard: onClose });
    } else {
      onClose();
    }
  };

  useCloseGuard(EMOJI_MODAL_KEY, requestClose);

  const save = async (changed: NewEmoji) => {
    const uploaded = await client.expressions.createEmoji(changed.guildId, changed);

    // An emoji's image can't be changed, so a new one takes its place.
    if (emoji) {
      await client.expressions.deleteEmoji(changed.guildId, emoji.id, uploaded?.id ?? undefined);
    }

    const server = servers.find(({ id }) => id === changed.guildId);

    showToast({
      text: intl.formatToPlainString(t.EMOJI_ADDED_TO_GUILD_TOAST, {
        emojiName: changed.name,
        emojiNameHook: (name) => name,
        guildName: server?.name ?? '',
        guildNameHook: (name) => name,
      }),

      variant: 'success',
    });
  };

  return (
    <ModalRoot
      transitionState={transitionState}
      size="dynamic"
      fullscreenOnMobile={false}
      className={styles.modal}
      aria-label={emoji ? intl.string(t.EDIT_EMOJI) : intl.string(t.ADD_EMOJI)}
    >
      {source ? (
        <EmojiEditor
          source={source}
          title={emoji ? intl.string(t.EDIT_EMOJI) : intl.string(t.ADD_EMOJI)}
          name={emoji?.name}
          guildId={guildId}
          servers={emoji ? undefined : servers}
          onSubmit={save}
          onSuccess={onClose}
          onClose={requestClose}
        />
      ) : (
        <div className={styles.loading}>
          <div className={styles.closeButton}>
            <CloseButton size="md" onClick={onClose} />
          </div>

          {error ? (
            <Text variant="body-md/normal" color="text-feedback-critical" role="alert">
              {error}
            </Text>
          ) : (
            <Spinner />
          )}
        </div>
      )}
    </ModalRoot>
  );
};
