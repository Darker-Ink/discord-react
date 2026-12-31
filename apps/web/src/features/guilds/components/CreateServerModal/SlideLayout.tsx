import type { FormEvent, ReactNode } from 'react';
import clsx from 'clsx';
import {
  CloseButton,
  FlexAlign,
  Heading,
  LegacyModalFooter,
  ModalContent,
  Text,
  type FlexJustifyClass,
} from 'discord-mana';
import styles from './SlideLayout.module.css';

interface SlideLayoutProps {
  title: string;
  subtitle: string;
  footer: ReactNode;
  footerJustify?: FlexJustifyClass;
  contentClassName?: string;
  onClose: () => void;

  /** Makes the slide a form. */
  onSubmit?: () => void;

  children: ReactNode;
}

/** A centered title above what the slide is about, with a footer. */
export const SlideLayout = ({
  title,
  subtitle,
  footer,
  footerJustify,
  contentClassName,
  onClose,
  onSubmit,
  children,
}: SlideLayoutProps) => {
  const Container = onSubmit ? 'form' : 'div';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onSubmit?.();
  };

  return (
    <Container className={styles.slide} onSubmit={onSubmit && handleSubmit}>
      <header className={styles.header}>
        <Heading variant="heading-xl/semibold">{title}</Heading>

        <Text className={styles.subtitle} variant="body-md/normal" color="text-default">
          {subtitle}
        </Text>

        <div className={styles.close}>
          <CloseButton onClick={onClose} />
        </div>
      </header>

      <ModalContent className={clsx(styles.content, contentClassName)}>{children}</ModalContent>

      <LegacyModalFooter align={FlexAlign.CENTER} justify={footerJustify}>
        {footer}
      </LegacyModalFooter>
    </Container>
  );
};
