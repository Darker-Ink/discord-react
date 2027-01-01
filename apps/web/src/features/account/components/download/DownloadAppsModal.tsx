import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BaseModal, Heading, ModalBody, ModalFooter, ModalHeader, Text, type ModalRenderProps } from 'discord-mana';
import { desktopPlatforms, getCurrentPlatform, mobilePlatforms, type Platform } from '@/features/account/lib/downloads';
import styles from './DownloadAppsModal.module.css';
import { DownloadButton } from './DownloadButton';

export const DownloadAppsModal = (props: ModalRenderProps) => {
  const [activeId, setActiveId] = useState(getCurrentPlatform);

  const renderPlatforms = (platforms: Platform[]) => (
    <ul className={styles.platforms}>
      {platforms.map(({ id, name, downloads }) => (
        <li
          key={id}
          className={clsx(styles.platform, { [styles.active]: id === activeId })}
          onMouseEnter={() => setActiveId(id)}
        >
          <div className={clsx(styles.icon, styles[id])} />

          <div>
            <Heading className={styles.name} variant="heading-lg/semibold">
              {intl.string(name)}
            </Heading>

            <DownloadButton downloads={downloads} />
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <BaseModal {...props} size="lg" aria-label={intl.string(t.DOWNLOAD_APP)}>
      <ModalHeader title={intl.string(t.DOWNLOAD_APP)} />

      <ModalBody>
        <div className={styles.content}>
          <section>
            <Heading className={styles.title} variant="heading-sm/medium" color="text-subtle">
              {intl.string(t.DOWNLOAD_DESKTOP_TITLE)}
            </Heading>

            {renderPlatforms(desktopPlatforms)}
          </section>

          <section>
            <Heading className={styles.title} variant="heading-sm/medium" color="text-subtle">
              {intl.string(t.DOWNLOAD_MOBILE_TITLE)}
            </Heading>

            {renderPlatforms(mobilePlatforms)}
          </section>
        </div>
      </ModalBody>

      <ModalFooter>
        <Text variant="body-sm/normal">{intl.format(t.DOWNLOAD_DESKTOP_FOOTER, {})}</Text>
      </ModalFooter>
    </BaseModal>
  );
};
