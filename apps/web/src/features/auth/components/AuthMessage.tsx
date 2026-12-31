import { Button, Heading, Spinner, SpinnerTypes, Text, ThemeProvider, ThemeTypes } from 'discord-mana';
import clsx from 'clsx';
import styles from './AuthMessage.module.css';

interface AuthMessageProps {
  /** The address of a picture. */
  image?: string;

  title: string;
  description?: string;
  isLoading?: boolean;
  buttonText?: string;
  onClick?: () => void;
}

/** Something to know, right on the artwork. */
export const AuthMessage = ({ image, title, description, isLoading, buttonText, onClick }: AuthMessageProps) => (
  <ThemeProvider theme={ThemeTypes.DARK} disableAdaptiveTheme>
    {(themeClassName) => (
      <section className={clsx(themeClassName, styles.message)}>
        <div className={styles.text}>
          {image && <img className={styles.image} src={image} alt={title} />}
          {isLoading && <Spinner className={styles.spinner} type={SpinnerTypes.SPINNING_CIRCLE} />}

          <Heading variant="heading-xl/semibold" color="text-strong">
            {title}
          </Heading>

          {description && (
            <Text variant="body-md/normal" color="text-default">
              {description}
            </Text>
          )}
        </div>

        {buttonText && <Button variant="overlay-primary" text={buttonText} onClick={onClick} />}
      </section>
    )}
  </ThemeProvider>
);
