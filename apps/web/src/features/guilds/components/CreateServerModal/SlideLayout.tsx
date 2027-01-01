import type { FormEvent, ReactNode } from 'react';
import clsx from 'clsx';
import {
  FlexAlign,
  FlexDirection,
  FlexJustify,
  Heading,
  LegacyModalCloseButton,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  Text,
  type TextProps,
} from 'discord-mana';
import styles from './SlideLayout.module.css';

interface SlideLayoutProps {
  title: string;
  subtitle: string;
  subtitleVariant?: TextProps['variant'];
  footer: ReactNode;
  className?: string;
  contentClassName?: string;

  /** Leaves room for the scrollbar. */
  hasScrollbarGutter?: boolean;

  onClose: () => void;

  /** Makes the slide a form. */
  onSubmit?: () => void;

  children: ReactNode;
}

/** A centered title above what the slide is about, with a footer. */
export const SlideLayout = ({
  title,
  subtitle,
  subtitleVariant = 'body-md/normal',
  footer,
  className,
  contentClassName,
  hasScrollbarGutter = true,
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
    <Container className={clsx(styles.slide, className)} onSubmit={onSubmit && handleSubmit}>
      <LegacyModalHeader className={styles.header} direction={FlexDirection.VERTICAL}>
        <Heading className={styles.title} variant="heading-xl/semibold">
          {title}
        </Heading>

        <Text className={styles.subtitle} variant={subtitleVariant} color="text-default">
          {subtitle}
        </Text>

        <LegacyModalCloseButton className={styles.close} onClick={onClose} />
      </LegacyModalHeader>

      <ModalContent className={contentClassName} scrollbarGutter={hasScrollbarGutter ? undefined : false}>
        {children}
      </ModalContent>

      <LegacyModalFooter align={FlexAlign.CENTER} justify={FlexJustify.BETWEEN}>
        {footer}
      </LegacyModalFooter>
    </Container>
  );
};
