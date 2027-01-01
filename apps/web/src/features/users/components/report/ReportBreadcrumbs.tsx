import { intl, t } from '@discord/i18n';
import { Heading, Stack, Text } from 'discord-mana';
import type { ReportStep } from '@/features/users/lib/report/reportAnswers';
import styles from './ReportBreadcrumbs.module.css';

/** Everything that was picked so far. */
export const ReportBreadcrumbs = ({ history }: { history: ReportStep[] }) => {
  const picks = history.flatMap(({ choice, answers }) => {
    return [Object.values(answers.checked).join(', '), choice].filter(Boolean);
  });

  if (picks.length === 0) {
    return null;
  }

  return (
    <Stack gap={8}>
      <Heading variant="heading-xs/semibold" color="text-default">
        {intl.string(t.MOBILE_REPORTS_BREADCRUMBS_TITLE)}
      </Heading>

      <ol className={styles.list}>
        {picks.map((pick, index) => (
          <li key={index} className={styles.item}>
            <Text variant="body-md/normal" lineClamp={2}>
              {pick}
            </Text>
          </li>
        ))}
      </ol>
    </Stack>
  );
};
