import { useState } from 'react';
import clsx from 'clsx';
import { BaseModal, Heading, ModalBody, ModalFooter, ModalHeader, Text, type ModalRenderProps } from 'discord-mana';
import { desktopPlatforms, getCurrentPlatform, mobilePlatforms, type Platform } from '@/features/account/lib/downloads';
import { ExternalLink } from '@/shared/components/ExternalLink';
import styles from './DownloadAppsModal.module.css';
import { DownloadButton } from './DownloadButton';

const TEST_BUILD_URL = 'https://discord.com/api/download/ptb?platform=win';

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
              {name}
            </Heading>

            <DownloadButton downloads={downloads} />
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <BaseModal {...props} size="lg" aria-label="Download App">
      <ModalHeader title="Download App" />

      <ModalBody>
        <div className={styles.content}>
          <section>
            <Heading className={styles.title} variant="heading-sm/medium" color="text-subtle">
              Get Discord at Home
            </Heading>

            {renderPlatforms(desktopPlatforms)}
          </section>

          <section>
            <Heading className={styles.title} variant="heading-sm/medium" color="text-subtle">
              Or on the go
            </Heading>

            {renderPlatforms(mobilePlatforms)}
          </section>
        </div>
      </ModalBody>

      <ModalFooter>
        <Text variant="body-sm/normal">
          Want some of that fresh off-the-vine Discord?{' '}
          <ExternalLink href={TEST_BUILD_URL}>Get the public test build</ExternalLink>.
        </Text>
      </ModalFooter>
    </BaseModal>
  );
};
