import { intl, t } from '@discord/i18n';
import { Button, Heading, Text } from 'discord-mana';
import { appsHelpArticle } from '@/shared/lib/helpArticle';
import styles from './HaveQuestions.module.css';

const ARTICLE = '26592957841303-How-to-Discover-and-Add-Apps';

/** Goes to Discord's help about apps. */
export const HaveQuestions = () => {
  const sectionTitle = intl.string(t.APP_LAUNCHER_HOME_LEARN_MORE_SECTION_TITLE);
  const sectionBody = intl.string(t.APP_LAUNCHER_HOME_LEARN_MORE_SECTION_BODY);

  return (
    <div className={styles.card}>
      <div className={styles.texts}>
        <Heading variant="heading-lg/semibold" color="text-strong">
          {sectionTitle}
        </Heading>

        <Text variant="body-xs/normal" color="text-default">
          {sectionBody}
        </Text>
      </div>

      <Button
        text={intl.string(t.APP_LAUNCHER_HOME_LEARN_MORE_SECTION_LEARN_MORE)}
        aria-label={intl.formatToPlainString(t.APP_LAUNCHER_HOME_LEARN_MORE_SECTION_LEARN_MORE_ARIA_LABEL, {
          sectionTitle,
          sectionBody,
        })}
        onClick={() => window.open(appsHelpArticle(ARTICLE), '_blank', 'noopener,noreferrer')}
      />
    </div>
  );
};
