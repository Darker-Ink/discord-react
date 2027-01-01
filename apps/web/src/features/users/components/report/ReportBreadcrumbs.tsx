import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReportStep } from '@/features/users/lib/report/reportAnswers';
import styles from './ReportBreadcrumbs.module.css';
import { ReportSection } from './ReportSection';

/** Everything that was picked so far. */
export const ReportBreadcrumbs = ({ history }: { history: ReportStep[] }) => {
  const picks = history.flatMap(({ choice, answers }) => {
    return [Object.values(answers.checked).join(', '), choice].filter(Boolean);
  });

  if (picks.length === 0) {
    return null;
  }

  return (
    <ReportSection title={intl.string(t.MOBILE_REPORTS_BREADCRUMBS_TITLE)} titleVariant="heading-xs/semibold">
      <ol className={styles.list}>
        {picks.map((pick, index) => (
          <li key={index} className={styles.item}>
            <div className={styles.dot} />

            <Text variant="body-md/normal" lineClamp={2}>
              {pick}
            </Text>
          </li>
        ))}
      </ol>
    </ReportSection>
  );
};
