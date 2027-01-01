import { intl, t } from '@discord/i18n';
import { DownloadIcon } from 'discord-mana';
import { useStore } from 'zustand';
import { installUpdate } from '@/features/updates/lib/installUpdate';
import { updateStore } from '@/features/updates/lib/updateStore';
import { TitleBarButton } from '@/shared/components/TitleBarButton';
import styles from './UpdateButton.module.css';

export const UpdateButton = () => {
  const state = useStore(updateStore, (store) => store.state);

  if (state === 'none') {
    return null;
  }

  const isDownloading = state === 'downloading';

  return (
    <TitleBarButton
      icon={DownloadIcon}
      iconClassName={isDownloading ? styles.downloading : styles.ready}
      label={intl.string(isDownloading ? t.UPDATE_AVAILABLE : t.UPDATE_DOWNLOADED)}
      isDisabled={isDownloading}
      onClick={installUpdate}
    />
  );
};
