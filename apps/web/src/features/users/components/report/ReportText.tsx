import { Heading, Stack, Text } from 'discord-mana';
import type { TextElement } from '@/features/users/lib/report/reportMenu';
import { ReportMarkdown } from './ReportMarkdown';

/** Texts that aren't in the person's language are left out, like everywhere in a report. */
export const ReportText = ({ element: { data } }: { element: TextElement }) =>
  data.is_localized && (
    <Stack gap={8}>
      {data.header && (
        <Heading variant="heading-sm/semibold" color="text-default">
          {data.header}
        </Heading>
      )}

      {data.body && (
        <Text variant="body-md/normal" color="text-subtle">
          <ReportMarkdown text={data.body} />
        </Text>
      )}
    </Stack>
  );
