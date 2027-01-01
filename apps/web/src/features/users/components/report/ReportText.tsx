import { Heading, Text } from 'discord-mana';
import type { TextElement } from '@/features/users/lib/report/reportMenu';
import { ReportMarkdown } from './ReportMarkdown';
import styles from './ReportText.module.css';

interface ReportTextProps {
  element: TextElement;
  isSmall: boolean;
}

/** Texts that aren't in the person's language are left out, like everywhere in a report. */
export const ReportText = ({ element: { data }, isSmall }: ReportTextProps) => {
  if (!data.is_localized || (!data.header && !data.body)) {
    return null;
  }

  return (
    <div>
      {data.header && (
        <Heading className={styles.title} variant="heading-sm/semibold" color="text-default">
          {data.header}
        </Heading>
      )}

      {data.body && (
        <Text className={styles.body} variant={isSmall ? 'body-sm/normal' : 'body-md/normal'} color="text-subtle">
          <ReportMarkdown text={data.body} />
        </Text>
      )}
    </div>
  );
};
