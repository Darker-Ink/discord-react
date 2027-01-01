import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import { saveFile } from '@/shared/lib/saveFile';

/** Only characters that every system allows in a file name. */
const getSafeName = (fileName: string) => {
  const name = fileName
    .trim()
    .replaceAll(' ', '_')
    .replace(/[^\w.-]/g, '');

  if (/^\.*$/.test(name)) {
    return 'download';
  }

  return name.startsWith('.') && !fileName.trim().startsWith('.') ? `download${name}` : name;
};

export const downloadTextFile = async (url: string, fileName: string) => {
  // The browser asks where to save it. The desktop app would open the address instead.
  if (!window.desktop) {
    Object.assign(document.createElement('a'), {
      href: url,
      download: fileName,
      target: '_blank',
      rel: 'noreferrer noopener',
    }).click();

    return;
  }

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`The file answered with ${response.status}.`);
    }

    saveFile(await response.blob(), getSafeName(fileName));
  } catch {
    showToast({ text: intl.string(t.DOWNLOAD_FAILED), variant: 'critical' });
  }
};
