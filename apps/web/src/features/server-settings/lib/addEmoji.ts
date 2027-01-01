import { IMAGE_TYPES } from '@/shared/components/ImageUpload';

interface AddEmojiOptions {
  /** The server that the editor starts with. */
  guildId?: string | null;

  /** An image was chosen, and its editor opens next. */
  onChoose?: () => void;
}

/** Lets the user choose an image to make an emoji of. */
export const addEmoji = ({ guildId, onChoose }: AddEmojiOptions) => {
  const input = document.createElement('input');

  input.type = 'file';
  input.accept = IMAGE_TYPES;

  input.addEventListener('change', async () => {
    const files = [...(input.files ?? [])];

    if (files.length === 0) {
      return;
    }

    onChoose?.();

    const { editEmojiFiles } = await import('@/features/server-settings/pages/emoji/lib/uploadEmojis');

    editEmojiFiles(guildId ?? null, files);
  });

  input.click();
};
