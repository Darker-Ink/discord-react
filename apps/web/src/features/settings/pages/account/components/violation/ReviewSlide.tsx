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
import styles from './ReviewSlide.module.css';

interface ReviewSlideProps {
  /** Above the title. */
  picture?: ReactNode;

  title: string;
  subtitle: string;
  footer?: ReactNode;

  /** Something goes above the buttons. */
  isFooterStacked?: boolean;

  onClose?: () => void;
  contentClassName?: string;
  children: ReactNode;
}

/** What the steps have in common. */
export const ReviewSlide = ({
  picture,
  title,
  subtitle,
  footer,
  isFooterStacked = false,
  onClose,
  contentClassName,
  children,
}: ReviewSlideProps) => (
  <>
    <LegacyModalHeader className={styles.header} direction={FlexDirection.VERTICAL} separator={false}>
      {picture}

      <Heading className={styles.title} variant="heading-xl/semibold">
        {title}
      </Heading>

      <Text className={styles.subtitle} variant="body-md/normal" color="text-default">
        {subtitle}
      </Text>

      {onClose && <LegacyModalCloseButton className={styles.close} onClick={onClose} />}
    </LegacyModalHeader>

    <ModalContent className={contentClassName} scrollbarGutter={false}>
      {children}
    </ModalContent>

    {footer && (
      <LegacyModalFooter direction={isFooterStacked ? FlexDirection.VERTICAL : undefined}>{footer}</LegacyModalFooter>
    )}
  </>
);
