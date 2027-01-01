import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { useAccess } from '@/features/server-settings/pages/access/hooks/useAccess';
import styles from './ApplicationSection.module.css';
import { PreviewButton } from './PreviewButton';
import { ProfileApplying } from './ProfileApplying';
import { QuestionList } from './QuestionList';

/** What people answer before someone lets them in. */
export const ApplicationSection = () => {
  const { values } = useAccess();

  return (
    <>
      <Heading variant="heading-sm/semibold" color="text-strong">
        {intl.string(t.JOIN_RULES_APPLICATION_TITLE)}
      </Heading>

      <Text className={styles.body} tag="p" variant="body-sm/medium" color="text-subtle">
        {intl.string(t.JOIN_RULES_APPLICATION_BODY)}
      </Text>

      <PreviewButton fields={values.questions} />

      <div className={styles.form}>
        <QuestionList questions={values.questions} />
      </div>

      <div className={styles.divider} />
      <ProfileApplying />
    </>
  );
};
