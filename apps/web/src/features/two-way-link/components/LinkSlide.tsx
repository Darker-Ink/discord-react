import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  FlexDirection,
  Heading,
  LegacyModalCloseButton,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  Text,
} from 'discord-mana';
import type { ReactNode } from 'react';
import type { Picture } from '@/features/two-way-link/lib/types';
import styles from './LinkSlide.module.css';

interface LinkSlideProps {
  /** Which of the two steps this is, above everything else. */
  step?: number;

  picture?: Picture;
  title?: string;
  className?: string;
  hasScrollbarGutter?: boolean;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}

const STEP_COUNT = 2;

/** One step of connecting an account: a picture and a title in the middle, with a button below. */
export const LinkSlide = ({
  step,
  picture,
  title,
  className = styles.body,
  hasScrollbarGutter = false,
  onClose,
  footer,
  children,
}: LinkSlideProps) => (
  <div className={styles.slide}>
    <LegacyModalHeader className={styles.header} direction={FlexDirection.VERTICAL} separator={false}>
      {step && (
        <Text className={styles.step} variant="body-xs/semibold" color="text-default">
          {intl.formatToPlainString(t.BIDIRECTIONAL_STEP_HEADER, { number: step, total: STEP_COUNT })}
        </Text>
      )}

      {picture && (
        <div className={styles.picture}>
          <img {...picture} alt="" />
        </div>
      )}

      {title && (
        <Heading className={styles.title} variant="heading-xl/semibold">
          {title}
        </Heading>
      )}

      <LegacyModalCloseButton className={styles.close} onClick={onClose} />
    </LegacyModalHeader>

    <ModalContent className={clsx(className)} scrollbarGutter={hasScrollbarGutter ? undefined : false}>
      {children}
    </ModalContent>

    <LegacyModalFooter className={styles.footer}>{footer}</LegacyModalFooter>
  </div>
);
