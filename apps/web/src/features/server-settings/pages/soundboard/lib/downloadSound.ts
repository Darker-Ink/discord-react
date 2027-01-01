import { intl, t } from '@discord/i18n';
import { defineAlert } from '@/features/modals';
import { getSoundURL } from '@/shared/lib/cdn';
import { saveFile } from '@/shared/lib/saveFile';

const EXTENSIONS: Partial<Record<string, string>> = { 'audio/mpeg': 'mp3', 'audio/mpeg3': 'mp3', 'audio/ogg': 'ogg' };

const downloadFailed = defineAlert(() => ({
  title: intl.string(t.SOUNDBOARD_DOWNLOAD_SOUND_FAILED_TITLE),
  subtitle: intl.string(t.SOUNDBOARD_DOWNLOAD_SOUND_FAILED_BODY),
}));

export const downloadSound = async (soundId: string) => {
  try {
    const file = await (await fetch(getSoundURL(soundId))).blob();
    const extension = EXTENSIONS[file.type];

    if (!extension) {
      throw new Error(`Sounds aren't ${file.type}`);
    }

    saveFile(file, `${soundId}.${extension}`);
  } catch {
    void downloadFailed.open();
  }
};
